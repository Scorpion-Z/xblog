import {skillName} from './realm-adaptive.js'
import {gridLesson} from './realm-lesson.js'
import {kinds,proofs} from './realm-rules.js'
import {matches} from './advanced-check.js'
import {words as t} from './global.js'
import {classic,name,findLesson,variantLesson} from './course-engine.js'
import {names,rules,explain} from './course-words.js'
import {digits,candidates} from './engine.js'
import {verify} from './mastery.js'

const prompts={
 house:t('点选盘中挡住该宫其他空格的同数。每个其他空格都要有依据。','Select matching clues that block every other blank in the box.','枠の他の空きマスを全て消せる同じ数字を選ぶ。'),
 line:t('点选同数，排除该行或该列内其余全部空位。','Select matching clues blocking the other blanks in that row or column.','行か列の他の空きマスを消す同じ数字を選ぶ。'),
 single:t('选出同行、同列或同宫里已出现的另外八种数字。','Select the eight other digits among the peers.','同じ行・列・枠にある他の8種類を選ぶ。'),
 pair:t('选出被一对数字占据的两个空格。','Select the two reserved cells.','ペアの2マスを選ぶ。'),
 block:t('选出来源宫里该数的所有可能位置。','Select all possible spots in the source box.','根拠の枠にある候補を全て選ぶ。'),
 combo:t('选齐另外两宫里该数所有可能位置。','Select all possible spots in both source boxes.','他の2枠の候補を全て選ぶ。')
}
const $=s=>document.querySelector(s)
export function blind(p,{display,grid,pad,btn,back,finish,field,plan,again}){
 const standard=classic.includes(p.kind),a=Array.from(p.given,Number)
 const task={i:null,n:0,kind:standard?'':p.kind,evidence:[]}
 const notes=a.map((d,i)=>d||!standard?0:candidates(a,i).reduce((m,n)=>m|1<<n,0))
 const heading=t('陌生盘面 · 独立辨认','New grid · Spot a move','初見の盤面')
 let proof=false,showNotes=false
 function render(){
  const {i,n,kind,evidence}=task
  const ask=t('在任意空格找出一步能证明的填数。选格、选数字，再说明理由。','Find a provable placement. Choose a cell, digit and reason.','根拠のある一手を探し、マスと数字、理由を選んでください。')
  const choices=classic.map(k=>'<option value="'+k+'" '+(kind===k?'selected':'')+'>'+names[k]+'</option>').join('')
  const prompt=standard?(prompts[kind]||t('点出能证明这一步的已知数或一组候选位置。','Pick the clues or pattern cells that prove your move.','根拠になる数字や候補マスを選びます。')):t('先忽略附加条件，点齐目标格的所有初选数字。不规则宫只按行列初选。','Choose every candidate before extra rules. For jigsaw use rows and columns only.','追加条件を除いた候補を全て選ぶ。変形は行列だけ。')
  display(heading,'<div class="studyPlay">'+grid(p,a,{focus:i,picked:evidence,notes:showNotes?notes:[]})+
   '<section><strong>'+(i==null?'—':name(i))+' = '+(n||'?')+'</strong><p>'+(proof?prompt:ask)+'</p>'+
   (!proof?pad()+(standard?'<select id="why"><option value="">'+t('选择推理方法','Choose the reasoning','解法を選択')+'</option><option value="infer" '+(kind==='infer'?'selected':'')+'>'+t('用点格说明，不确定名称','Prove by selecting cells','名前なしで根拠を示す')+'</option>'+choices+'</select>':'<p>'+rules[kind]+'</p>'):
   (standard?'':pad())+'<p>'+evidence.map(standard?name:String).join(' · ')+'</p>'+btn('editMove',t('重新选格','Edit move','選び直す')))+
   btn('verifyMove',proof?t('提交推理','Submit proof','提出'):t('选择依据','Add evidence','根拠を選ぶ'),true)+
   (standard?btn('showNotes',showNotes?t('收起小数字','Hide pencil marks','メモを隠す'):t('显示候选 · 每格还可能填的数','Show possible digits','候補を表示')):'')+
   btn('revealMove',t('看示范 · 转为练习','Show example · practice','例を見る・練習へ'))+btn('syllabus',back)+'</section></div>')
  if($('#showNotes'))$('#showNotes').onclick=()=>{showNotes=!showNotes;render()}
  const submit=$('#verifyMove')
  submit.disabled=i==null||!n||!kind||proof&&!evidence.length
  function toggle(v){
   task.evidence=evidence.includes(v)?evidence.filter(x=>x!==v):[...evidence,v]
  }
  if($('#why'))$('#why').onchange=e=>{task.kind=e.target.value;submit.disabled=i==null||!n||!task.kind}
  if($('#editMove'))$('#editMove').onclick=()=>{proof=false;task.evidence=[];render()}
  for(const b of document.querySelectorAll('[data-square]'))b.onclick=()=>{
   const j=+b.dataset.square
   if(!proof&&!a[j])task.i=j
   else if(proof&&standard&&i!==j)toggle(j)
   else return
   render()
   $('[data-square="'+j+'"]').focus({preventScroll:true})
  }
  for(const b of document.querySelectorAll('[data-digit]')){
   const d=+b.dataset.digit
   b.setAttribute('aria-pressed',proof?evidence.includes(d):n===d)
   b.onclick=()=>{if(proof)toggle(d);else task.n=d;render()}
  }
  submit.onclick=()=>{
   if(!proof){proof=true;return render()}
   if(task.kind!=='infer')return result(verify(p,task))
   for(const kind of new Set([p.kind,...classic])){
    const m=verify(p,{...task,kind})
    if(m)return result(m)
   }
   result(null)
  }
  $('#revealMove').onclick=()=>result(null,true)
 }
 function result(m,help=false){
  const alt=m&&m.kind!==p.kind
  const outcome=finish(alt?'alternate':m?task:null)
  const demo=m||(standard?findLesson(a,p.kind):variantLesson(p,a))
  const message=alt?t('这一步成立，原专项待验证。','Valid alternative. Target still open.','別解成立。目標は未検証。'):m?t('推理成立','Proof verified','根拠を確認'):help?t('示范 · 不计独立通过','Example · no credit','例・記録外'):
   t('这组依据尚未通过。对照下面的示范，再换新题。','Proof not verified. Compare this example and try a new grid.','未確認。例を見て次の問題に挑戦。')
  const own=m&&standard&&!m.pattern?task.evidence:null
  const differs=own&&(own.length!==demo.evidence.length||own.some(i=>!demo.evidence.includes(i)))
  const view=evidence=>grid(p,a,{focus:demo.i,good:demo.pattern||evidence,bad:[...(demo.cuts||[]),...(demo.blocked||[])]})
  display(message,'<div class="studyPlay"><div id="proofGrid">'+view(own||demo.evidence)+'</div>'+
   '<section><strong>'+names[demo.kind]+' · '+name(demo.i)+' = '+demo.n+'</strong><p>'+rules[demo.kind]+'</p><p class="studyTrace" id="proofTrace">'+explain({...demo,evidence:own||demo.evidence},a)+'</p>'+
   (differs?btn('compareProof',t('对照另一种证法','Compare another proof','別の証明を見る')):'')+
   (outcome==='field'?btn('takeField',t('继续这盘 · 不限时','Finish grid · untimed','時間無制限で続ける'),true):!m||alt?btn('newProof',t('换新题','Fresh task','新しい問題'),true):'')+
   btn('returnPlan',t('今日训练','Today','今日の練習'))+'</section></div>')
  if(differs){
   let other=false
   $('#compareProof').onclick=()=>{
    other=!other
    const evidence=other?demo.evidence:own
    $('#proofGrid').innerHTML=view(evidence)
    $('#proofTrace').textContent=explain({...demo,evidence},a)
    $('#compareProof').textContent=other?t('回到我的依据','My evidence','自分の根拠へ'):t('对照另一种证法','Compare another proof','別の証明を見る')
   }
  }
  if($('#takeField'))$('#takeField').onclick=field
  if($('#newProof'))$('#newProof').onclick=again
  $('#returnPlan').onclick=plan
 }
 render()
}

// No named technique, highlighted digit or source cells before submission.
export function expert({p,a,c,solutions},{display,grid,pad,btn,back,finish,field,plan,again,mystery},label){
 const notes=c.map(list=>list.reduce((v,d)=>v|1<<d,0))
 let n=0,removing=false,filter=false,inspect=false,zoom=-1
 const pattern=[],targets=[]
 const choose=t('选择依据格和待排除数字','Select pattern cells and a digit','根拠のマスと消す数字を選ぶ')
 const eliminate=t('选齐可排除该数的其他空格','Select all elimination cells','除外できるマスを全て選ぶ')
 function show(){
  const selected=removing?targets:pattern
  const scroll=$('dialog').scrollTop
  const masks=filter&&n?notes.map(mask=>mask&(1<<n)):notes
  display((label.includes('预练')?'九域预练 · 不计认证':t('九域盲测','Realm test','初見の試練')),'<div class="studyPlay expertGrid'+(filter&&n?' oneDigit':'')+'">'+grid(p,a,{notes:masks,good:removing?pattern:[],picked:selected})+
   '<section><div class="lensRow"><button id="filterDigit" aria-pressed="'+filter+'" '+(n?'':'disabled')+'>'+(filter?'全部候选':n?'只看 '+n:'先选数字')+'</button><button id="zoomProof" aria-pressed="'+inspect+'">'+(inspect?'结束放大':'放大看格')+'</button></div>'+
   (inspect?'<div class="lensRead" role="status">'+(zoom<0?'点格放大，保留已选依据':name(zoom)+'　'+(a[zoom]||c[zoom].join(' · ')))+'</div>':'')+
   '<div class="proofChoices"><strong>'+(removing?eliminate:choose)+' · '+(n||'?')+'</strong><span>已选 '+selected.length+' 格</span><button id="undoProof" '+(selected.length?'':'disabled')+'>撤销</button></div>'+
   (removing?btn('revise',choose):pad())+btn('verifyMove',removing?t('提交推理','Submit','提出'):eliminate,true)+
   btn('revealMove',t('看示范 · 转练习','Show example','例を見る'))+btn('syllabus',back)+'</section></div>')
  if(mystery)$('#syllabus').onclick=plan
  if(zoom>=0)$('[data-square="'+zoom+'"]').classList.add('examined')
  $('#filterDigit').onclick=()=>{filter=!filter;show()}
  $('#zoomProof').onclick=()=>{inspect=!inspect;zoom=-1;show()}
  $('#undoProof').onclick=()=>{selected.pop();show()}
  if(n||selected.length||inspect)$('dialog').scrollTop=scroll
  for(const b of document.querySelectorAll('[data-square]'))b.onclick=()=>{
   const i=+b.dataset.square
   if(inspect){zoom=i;return show()}
   if(a[i]||removing&&pattern.includes(i))return
   if(selected.includes(i))selected.splice(selected.indexOf(i),1)
   else selected.push(i)
   show();$('[data-square="'+i+'"]').focus({preventScroll:true})
  }
  for(const b of document.querySelectorAll('[data-digit]')){
   b.setAttribute('aria-pressed',+b.dataset.digit===n)
   b.onclick=()=>{n=+b.dataset.digit;show()}
  }
  if(removing)$('#revise').onclick=()=>{removing=false;targets.length=0;show()}
  $('#verifyMove').disabled=!n||!selected.length
  $('#verifyMove').onclick=()=>{
   if(!removing){removing=true;return show()}
   const matched=solutions.find(m=>matches(m,n,pattern,targets))
   const alternate=!matched&&kinds.flatMap(kind=>proofs(c,kind,n)).find(m=>matches(m,n,pattern,targets))
   result(matched,alternate)
  }
  $('#revealMove').onclick=()=>result()
 }
 function result(match,alternate){
  const m=match||alternate||solutions[0]
  const outcome=finish(match?{n,evidence:pattern,targets}:alternate?'alternate':null)
  const status=match?t('独立通过','Verified','合格'):alternate?t('其他有效解法','Valid alternative','別解'):t('示范','Example','例')
  display(status+' · '+(alternate?skillName(m.kind):label),'<div class="studyPlay">'+grid(p,a,{notes,good:m.pattern,bad:m.targets})+
   '<section><strong>− '+m.n+' · '+m.targets.map(name).join(' ')+'</strong><p>'+gridLesson({...m,c}).steps.slice(0,-1).map(s=>s.text.replaceAll('金格','绿格').replaceAll('gold cells','green cells').replaceAll('金色','緑色')).join(' ')+'</p>'+
   (outcome==='field'?btn('takeField',t('继续整盘','Finish grid','全盤へ'),true):!match||mystery?btn('newProof',t('换新题','Try again','再挑戦')):'')+
   btn('returnPlan',mystery?'返回高手训练':t('今日训练','Today','今日の練習'))+'</section></div>')
  if($('#takeField'))$('#takeField').onclick=field
  if($('#newProof'))$('#newProof').onclick=again
  $('#returnPlan').onclick=plan
 }
 show()
}
