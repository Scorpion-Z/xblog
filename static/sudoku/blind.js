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
 let proof=false
 function render(){
  const {i,n,kind,evidence}=task
  const ask=t('在任意空格找出一步能证明的填数。选格、选数字，再说明理由。','Find a provable placement. Choose a cell, digit and reason.','根拠のある一手を探し、マスと数字、理由を選んでください。')
  const choices=classic.map(k=>'<option value="'+k+'" '+(kind===k?'selected':'')+'>'+names[k]+'</option>').join('')
  const prompt=standard?prompts[kind]:t('先忽略附加条件，点齐目标格的所有初选数字。不规则宫只按行列初选。','Choose every candidate before extra rules. For jigsaw use rows and columns only.','追加条件を除いた候補を全て選ぶ。変形は行列だけ。')
  display(heading,'<div class="studyPlay">'+grid(p,a,{focus:i,picked:evidence,notes})+
   '<section><strong>'+(i==null?'—':name(i))+' = '+(n||'?')+'</strong><p>'+(proof?prompt:ask)+'</p>'+
   (!proof?pad()+(standard?'<select id="why"><option value="">'+t('选择推理方法','Choose the reasoning','解法を選択')+'</option>'+choices+'</select>':'<p>'+rules[kind]+'</p>'):
   (standard?'':pad())+'<p>'+evidence.map(standard?name:String).join(' · ')+'</p>'+btn('editMove',t('重新选格','Edit move','選び直す')))+
   btn('verifyMove',proof?t('提交推理','Submit proof','提出'):t('选择依据','Add evidence','根拠を選ぶ'),true)+
   btn('revealMove',t('看示范 · 转为练习','Show example · practice','例を見る・練習へ'))+btn('syllabus',back)+'</section></div>')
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
  submit.onclick=()=>{if(proof)result(verify(p,task));else{proof=true;render()}}
  $('#revealMove').onclick=()=>result(null,true)
 }
 function result(m,help=false){
  const alt=m&&m.kind!==p.kind
  const outcome=finish(alt?'alternate':m?task:null)
  const demo=m||(standard?findLesson(a,p.kind):variantLesson(p,a))
  const message=alt?t('这一步成立，原专项待验证。','Valid alternative. Target still open.','別解成立。目標は未検証。'):m?t('推理成立','Proof verified','根拠を確認'):help?t('示范 · 不计独立通过','Example · no credit','例・記録外'):
   t('这组依据尚未通过。对照下面的示范，再换新题。','Proof not verified. Compare this example and try a new grid.','未確認。例を見て次の問題に挑戦。')
  display(message,'<div class="studyPlay">'+grid(p,a,{focus:demo.i,good:[...demo.evidence,...(demo.pattern||[])],bad:[...(demo.cuts||[]),...(demo.blocked||[])]})+
   '<section><strong>'+names[demo.kind]+' · '+name(demo.i)+' = '+demo.n+'</strong><p>'+rules[demo.kind]+'</p><p class="studyTrace">'+explain(demo,a)+'</p>'+
   (outcome==='field'?btn('takeField',t('继续这盘 · 不限时','Finish grid · untimed','時間無制限で続ける'),true):!m||alt?btn('newProof',t('换新题','Fresh task','新しい問題'),true):'')+
   btn('returnPlan',t('今日训练','Today','今日の練習'))+'</section></div>')
  if($('#takeField'))$('#takeField').onclick=field
  if($('#newProof'))$('#newProof').onclick=again
  $('#returnPlan').onclick=plan
 }
 render()
}

// No named technique, highlighted digit or source cells before submission.
export function expert({p,a,c,solutions},{display,grid,pad,btn,back,finish,field,plan,again},label){
 const notes=c.map(list=>list.reduce((v,d)=>v|1<<d,0))
 let n=0,removing=false
 const pattern=[],targets=[]
 const choose=t('选择依据格和待排除数字','Select pattern cells and a digit','根拠のマスと消す数字を選ぶ')
 const eliminate=t('选齐可排除该数的其他空格','Select all elimination cells','除外できるマスを全て選ぶ')
 function show(){
  const selected=removing?targets:pattern
  display(t('九域盲测','Realm test','初見の試練'),'<div class="studyPlay">'+grid(p,a,{notes,good:removing?pattern:[],picked:selected})+
   '<section><strong>'+(removing?eliminate:choose)+' · '+(n||'?')+'</strong><p>'+selected.map(name).join(' ')+'</p>'+
   (removing?btn('revise',choose):pad())+btn('verifyMove',removing?t('提交推理','Submit','提出'):eliminate,true)+
   btn('revealMove',t('看示范 · 转练习','Show example','例を見る'))+btn('syllabus',back)+'</section></div>')
  for(const b of document.querySelectorAll('[data-square]'))b.onclick=()=>{
   const i=+b.dataset.square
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
   const alternate=!matched&&kinds.some(kind=>proofs(c,kind,n).some(m=>matches(m,n,pattern,targets)))
   result(matched,alternate)
  }
  $('#revealMove').onclick=()=>result()
 }
 function result(match,alternate){
  const m=match||solutions[0]
  const outcome=finish(match?{n,evidence:pattern,targets}:alternate?'alternate':null)
  const status=match?t('独立通过','Verified','合格'):alternate?t('其他有效解法','Valid alternative','別解'):t('示范','Example','例')
  display(status+' · '+label,'<div class="studyPlay">'+grid(p,a,{notes,good:m.pattern,bad:m.targets})+
   '<section><strong>− '+m.n+' · '+m.targets.map(name).join(' ')+'</strong><p>'+gridLesson({...m,c}).steps.slice(0,-1).map(s=>s.text).join(' ')+'</p>'+
   (outcome==='field'?btn('takeField',t('继续整盘','Finish grid','全盤へ'),true):!match?btn('newProof',t('换新题','Try again','再挑戦')):'')+
   btn('returnPlan',t('今日训练','Today','今日の練習'))+'</section></div>')
  if($('#takeField'))$('#takeField').onclick=field
  if($('#newProof'))$('#newProof').onclick=again
  $('#returnPlan').onclick=plan
 }
 show()
}
