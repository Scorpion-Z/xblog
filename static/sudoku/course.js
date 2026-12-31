import {trials,challenge} from './advanced-check.js'
import {skillName} from './realm-adaptive.js'
import {blind,expert} from './blind.js'
import {trace,available,finishField,stationFor,remaining,earned,reviewDue,day} from './mastery.js'
import {planView} from './study-plan.js'
import {comboCut} from './combo.js'
import {pencil} from './realm-rules.js'
import {reduce} from './realm-solver.js'
import {forced} from './tutor.js'
import {words as t} from './global.js'
import {cells,digits,units,col,box,peers,solve} from './engine.js'
import {rearrange,shuffle} from './training.js'
import bank from './course-bank.js'
import {stages,classic,lessons,findLesson,assignedLesson,variantLesson,extras,prove,name,unitName} from './course-engine.js'
import {title,names,intro,rules,explain,plainUnit} from './course-words.js'

const $=s=>document.querySelector(s)
const today=t('今日训练','Today','今日の練習')
const test=t('独立辨认','Spot a move','自力判別')
const repair=t('课堂错题','Exam review','教室の復習')
const fieldTitle=t('实战验证','Field test','実戦確認')
function clueFor(p,i){
 const group=p.groups?.find(([path])=>path.includes(i))
 if(group)return (p.kind==='killer'?t('笼和','Sum','合計'):t('乘积','Product','積'))+' '+group[1]+' · '+group[0].map(name).join(' ')
 if(p.odd?.includes(i))return t('奇数','Odd','奇数')
 if(p.regions)return t('区域','Region','区画')+' '+(+p.regions[i]+1)
 if(extras[p.kind]?.some(u=>u.includes(i)))return names[p.kind]
 return p.edges?.filter(e=>e.includes(i)).map(e=>'±1 '+name(e.find(j=>j!==i))).join(' ')||''
}
const back=t('课程表','Course','コース')
const solo=t('指定练习','Targeted','指定練習')
const guide=t('跟练','Guided','ガイド')
const retry=t('再练一题','Another puzzle','もう一問')
const check=t('整盘挑战','Full grids','全盤挑戦')
const time=s=>[Math.floor(s/60),s%60].map(v=>String(v).padStart(2,'0')).join(':')
const btn=(id,text,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'
const level=i=>t('第 '+(i+1)+' 站','Stop '+(i+1),'第 '+(i+1)+' 駅')
const stagesFor=i=>stages.slice(0,i+1).flatMap(s=>s[0])
const examList=i=>stages[i][1].map(k=>names[k]).join(' · ')
const pad=()=>'<div class="studyPad">'+digits.map(n=>'<button data-digit="'+n+'">'+n+'</button>').join('')+'</div>'
const coords=i=>[i-9,col(i)===8?-1:i+1,i+9,col(i)===0?-1:i-1]
function grid(p,a,{focus,area=[],good=[],bad=[],picked=[],notes=[]}={}){
 const {kind}=p
 const region=i=>kind==='jigsaw'?p.regions[i]:box(i)
 return '<div class="studyGrid">'+cells.map(i=>{
  const sides=coords(i)
  const edge=sides.map((j,s)=>j>=0&&j<81&&region(j)!==region(i)&&[1,2].includes(s)?' thick'+s:'').join('')
  const fill=i===focus?'target':picked.includes(i)?'pick':bad.includes(i)?'cut':good.includes(i)?'proof':area.includes(i)?'scope':''
  const extra=extras[kind]?.some(u=>u.includes(i))?' extra':p.odd?.includes(i)?' odd':''
  let marks=''
  if(kind==='killer'){
   const [path,sum]=p.groups.find(([path])=>path.includes(i))
   const lines=sides.map(j=>path.includes(j)?0:'1px').join(' ')
   marks='<em style="border-width:'+lines+'">'+(path[0]===i?sum:'')+'</em>'
  }
  if(kind==='consecutive'||kind==='product'){
   for(const j of sides.slice(1,3)){
    const clue=kind==='product'?p.groups.find(([path])=>path[0]===i&&path[1]===j)?.[1]:p.edges.some(([x,y])=>x===i&&y===j)?'•':null
    if(clue)marks+='<small class="'+(j===i+1?'right':'below')+'">'+clue+'</small>'
   }
  }
  const pencil=notes[i]?'<span>'+digits.map(d=>'<b>'+(notes[i]&(1<<d)?d:'')+'</b>').join('')+'</span>':''
  const label=({target:t('目标','Target','対象'),proof:t('依据','Evidence','根拠'),cut:t('排除','Excluded','除外'),scope:t('观察区','Region','範囲'),pick:t('已选','Selected','選択中')})[fill]||''
  return '<button tabindex="'+(i===(focus??0)?0:-1)+'" data-square="'+i+'" aria-label="'+name(i)+' '+(a[i]||'·')+' '+label+' '+clueFor(p,i)+' '+(notes[i]?digits.filter(d=>notes[i]&(1<<d)).join(' '):'')+'" class="'+fill+edge+extra+(!Number(p.given[i])?' penciled':'')+'">'+(a[i]||pencil)+marks+'</button>'
 }).join('')+'</div>'
}
function sample(key,history,avoid=[]){
 const pool=bank[key]
 const order=shuffle(pool.map((_,i)=>i)).filter(i=>!avoid.includes(i))
 const index=order.find(i=>!history.includes(i))??order[0]
 history.push(index)
 if(history.length>Math.min(8,pool.length-1))history.shift()
 const seed=pool[index]
 return typeof seed==='string'?{kind:key,given:rearrange(seed).join(''),seed:index}:{...seed,seed:index}
}
export function school(data,save,modal,current,useHint,commit,links){
 const progress=data.school??={skills:{},passed:[],recent:{}}
 const {skills,passed}=progress
 const history=progress.failures??=[]
 let selected=progress.selected
 const remember=k=>{progress.last=k;progress.lastAt=Date.now()}
 const record=k=>skills[k]??={score:0}
 const fresh=(k,avoid)=>sample(k,progress.recent[k]??=[],avoid)
 const due=k=>!skills[k]?.full&&skills[k]?.due<=Date.now()
 const ready=k=>skills[k]?.score===2
 const pending=k=>!ready(k)||due(k)
 const frontier=()=>stages.findIndex((_,i)=>!passed[i]||stagesFor(i).some(pending))
 const dialog=$('dialog')
 let timer,activePaper
 const banner=$('#todayPlan')
 function reflect(){
  const run=progress.run
  banner.textContent=run?'◷ '+level(run.index)+' · '+time(remaining(run)):'✦ '+today
  banner.onclick=run?()=>exam():plan
 }
 reflect()
 setInterval(()=>{if(progress.run)reflect()},1000)
 dialog.addEventListener('close',reflect)
 dialog.addEventListener('close',()=>{if(!dialog.open)clearInterval(timer)})
 function display(heading,html){
  clearInterval(timer)
  activePaper=null
  modal(heading,'<div class="study" translate="no">'+html+'</div>')
  if(document.documentElement.lang==='zh-CN'){
   const walker=document.createTreeWalker(document.querySelector('dialog article .study'),NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const node=walker.currentNode
    if(!node.parentElement.closest('.studyGrid')&&/R[1-9]C[1-9]/.test(node.data))node.data=node.data.replace(/R([1-9])C([1-9])/g,'第$1行第$2列')
   }
  }
  if($('#syllabus'))$('#syllabus').onclick=()=>menu(selected)
  const play=$('.studyPlay')
  if(play&&$('.studyGrid')){
   const info=document.createElement('div')
   info.id='clueText';info.setAttribute('role','status')
   play.querySelector('section').prepend(info)
  }
 }
 function liveStep(a,order=[]){
  if(!a)return
  const ranked=[...new Set([...order,...classic.filter(pending),...classic])]
  for(const k of ranked)if(classic.includes(k)){
   const m=findLesson(a,k)
   if(m)return m
  }
 }
 function teach(a,m){
  useHint(m)
  play({kind:m.kind,given:a.join('')},m,true,true)
 }
 function menu(index=selected??frontier(),message=''){
  if(index<0)index=8
  if(!stages[index])index=0
  progress.selected=selected=index
  save()
  const [keys,,minutes]=stages[index],dueList=lessons.filter(k=>due(k)||reviewDue(skills[k]))
  const count=lessons.filter(ready).length
  const need=stagesFor(index).filter(pending)
  const missing=need.find(k=>!keys.includes(k))
  const target=keys.find(pending)
  const focus=keys
  const certify=keys.find(k=>available(skills[k]))
  const a=current()
  const live=keys.some(k=>classic.includes(k))?liveStep(a,[...keys.filter(pending),target,...keys]):null
  const run=progress.run
  const resume=run?btn('resumeSet',level(run.index)+' · '+t('继续挑战','Resume','再開')+' '+(run.pos+1)+'/'+stages[run.index][1].length+' · '+time(remaining(run)),true):''
  const done=frontier()<0
  display(title,`
   <div class="studyProgress"><b>✦ ${t('技巧','Skills','技法')} ${count}/14 · ★ ${lessons.filter(k=>earned(skills[k])).length}</b><span>${t('印章','Seals','印章')} ${passed.filter(Boolean).length}/9</span><span>${t('待复习','Due','要復習')} ${dueList.length+history.filter(f=>!f.repaired).length}</span></div>
   ${message?'<p role="status">'+message+'</p>':''}
   ${done?'<p>★ '+t('九站全部通过！可重练任意一站。','All nine cleared! Replay any stop.','全9駅クリア！自由に復習できます。')+'</p>':''}
   ${resume}
   <div class="studyRow">${btn('openPlan',today)}${history.length?btn('examHistory',repair+' · '+history.filter(f=>!f.repaired).length):''}</div>
   ${live?btn('fromBoard','✧ '+t('用当前棋盘学','Learn on this board','今の盤面で学ぶ')+' · '+names[live.kind]+'  (+1 '+t('提示','hint','ヒント')+')'):''}
   <label class="studyToggle"><input type="checkbox" id="prioritizeLessons" ${progress.coach?'checked':''}> ${t('点「提示」时优先用课堂解法','Use school lessons first when I tap Hint','ヒントで教室の解法を優先する')}</label>
   <div class="studyMap">${stages.map(([ks],i)=>`<button data-stop="${i}" aria-pressed="${index===i}"><b>${passed[i]?'★ ':''}${i+1}</b>${names[ks[0]]||t('综合','Mix','総合')}</button>`).join('')}</div>
   <div class="studyStage"><strong>${level(index)}　${index===2?t('综合提速','Speed round','速度練習'):keys.map(k=>names[k]).join(' + ')}</strong>
    ${index===0?'<p>'+intro+'</p>':''}
    ${focus.map(k=>`<button data-learn="${k}"><b>${names[k]}</b><span>${due(k)?t('复习','Review','復習'):skills[k]?.missed?t('再巩固','Retry','再練習'):ready(k)?'✓':skills[k]?.seen?solo:guide} · ${skills[k]?.score||0}/2 ›</span></button>`).join('')}
    <p>${minutes} min · ${examList(index)}${passed[index]?'　★ '+time(passed[index].seconds):''}</p>
    ${index===4?btn('cutLesson',t('实战示范 · 先删候选','Example · eliminate first','実例・候補を消す')):''}
    ${certify&&!progress.field&&certify==='house'?btn('tryProof',t('先练一次 · 点出挡路的数字','Learn to select clues','根拠選びの練習')):''}
    ${certify?btn('certify',progress.field?fieldTitle:test+' ›',true):''}
    ${missing?btn('catchUp',t('考前补课','Prerequisite','先に練習')+' · '+names[missing]):''}
    ${target?btn('nextSkill',t('继续学习','Continue','続ける')+' · '+names[target]+' ›',true):run||missing?'':btn('startSet',check+' ›',true)}
    ${passed[4]&&index===4?btn('advanced',t('进阶路线','Advanced path','上級へ')):''}
   </div>
   <details><summary>${t('怎样获得印章？ · 教学依据','How to earn seals · Sources','印章の条件・参考資料')}</summary>
    <p>${intro}</p><p>${t('每招先跟练，再连续独立答对两道新题。看讲解或答错后重新计数。独立辨认并完成整盘后，次日和满七天后用新题复测。累积技巧达标即可挑战本站整盘，限时内全部正确获得印章。','Follow a lesson, then solve two new tasks unaided in a row. Help or errors reset the streak. Review after one day, then weekly. Qualify on all skills so far and finish every grid in time to earn a seal.','ガイド後、新しい問題に自力で2連続正解。解説や誤答でリセット。翌日、その後は毎週復習。ここまでの技法を習得し、時間内に全問正解で印章を獲得。')}</p>
    <p>${t('依据全国数独运动段位标准自编。游戏练习不授予段位。','Original practice based on Chinese Sudoku standards. No official ranking.','中国の数独段位基準に基づく独自練習。公式認定はありません。')} <a href="https://www.sport.gov.cn/stzx/n5439/c29191025/content.html" target="_blank" rel="noopener">${t('公开标准与附件','Standards','基準')}</a> · <a href="https://hodoku.sourceforge.net/en/docs_play.php" target="_blank" rel="noopener">HoDoKu</a></p>
   </details>`)
  $('#openPlan').onclick=plan
  if($('#examHistory'))$('#examHistory').onclick=failures
  if($('#advanced'))$('#advanced').onclick=plan
  if(missing)$('#catchUp').onclick=()=>practice(missing)
  if($('#cutLesson'))$('#cutLesson').onclick=cutLesson
  if($('#tryProof'))$('#tryProof').onclick=proofPractice
  if(certify)$('#certify').onclick=()=>certification(certify)
  for(const b of document.querySelectorAll('[data-stop]'))b.onclick=()=>menu(+b.dataset.stop)
  for(const b of document.querySelectorAll('[data-learn]'))b.onclick=()=>practice(b.dataset.learn)
  if(target)$('#nextSkill').onclick=()=>practice(target)
  $('#prioritizeLessons').onchange=e=>{progress.coach=e.target.checked;save()}
  if(live)$('#fromBoard').onclick=()=>teach(a,live)
  if(run)$('#resumeSet').onclick=()=>exam()
  if($('#startSet'))$('#startSet').onclick=()=>brief(index)
 }
 function practice(k,show=!skills[k]?.seen){
  progress.selected=selected=stationFor(k)
  const p=fresh(k),a=Array.from(p.given,Number)
  const m=classic.includes(k)?assignedLesson(a,k,skills[k]?.lastUnit):variantLesson(p,a)
  if(k==='house'||k==='line')record(k).lastUnit=m.k
  save()
  play(p,m,show,false)
 }
 function play(p,m,guided,live){
  const a=Array.from(p.given,Number),k=m.kind,r=record(k)
  const locate=m.k!=null,source=m.source?.flatMap(b=>units[18+b])
  const picks=[]
  let phase=guided?'look':source?'pick':'answer',feedback='',missed=false
  const zone=locate?plainUnit(m.k)+' ('+unitName(m.k)+')':''
  const ask=locate?t('点出唯一能填的位置','Tap the only spot for','唯一の位置を選ぶ')+' · '+zone+' → '+m.n:t('金格该填几？','Which digit goes in gold?','金色のマスに入る数字は？')+' '+name(m.i)
  const pattern=source?t('在蓝色宫内，点齐下列数字的所有可能位置','In the blue boxes, tap every possible spot for','青い枠内で候補を全て選ぶ')+' · '+(m.pair||[m.n]).join(' / '):''
  function render(){
   const look=phase==='look',picking=phase==='pick',done=phase==='done'
   const reveal=done||guided&&!look&&!!feedback
   const fading=!guided&&!done&&r.score===1&&['house','line'].includes(k)
   const area=fading?[]:(look||picking)&&source?source:m.area
   const good=reveal?[...m.evidence,...(m.pattern||[])]:[]
   const bad=reveal?[...(m.blocked||[]),...(m.cuts||[])]:[]
   const focus=locate&&!done?undefined:m.i
   const label=live?t('随局跟练','On this board','盤面練習'):guided?guide:solo
   const text=fading?t('只给数字 '+m.n+'。自己找一个'+(k==='house'?'宫':'行或列')+'，点出它的唯一位置。','Choose a '+(k==='house'?'box':'line')+' with one spot for '+m.n+'.',m.n+' の唯一の位置を探そう。'):done?name(m.i)+' = '+m.n:look?t('先观察','Look first','観察')+' · '+(m.source?.map(b=>'B'+(b+1)).join(' + ')|| (locate?zone:name(m.i)))+(locate?' → '+(m.pair||[m.n]).join(' / '):''):picking?pattern+'　'+picks.length+'/'+m.pattern.length:ask
   if(done)a[m.i]=m.n
   display(names[k]+' · '+label,`
   <div class="studyPlay">${grid(p,a,{area,focus,good,bad,picked:picking?picks:[]})}
    <section><strong>${done?'✓ ':''}${text}</strong>
    ${locate&&!done&&!fading?btn('flashUnit',t('看位置','Locate','位置')+' · '+zone):''}
    ${phase==='answer'&&!locate?pad():''}
    <p class="studyFeedback" role="status">${feedback}</p>
    ${guided||done?'<p>'+rules[k]+'</p>':''}
    ${guided&&!look&&!reveal?btn('showBasis',t('看示范 · 标出依据','Show evidence','根拠を表示')):''}
    ${reveal?'<p class="studyTrace">'+explain(m,Array.from(p.given,Number))+'</p>':''}
    ${done?'<p>'+solo+' · '+r.score+'/2 '+(ready(k)?'★':'')+'</p>'+btn('again',live?t('填回本局','Apply to game','盤面へ記入'):k==='house'&&ready(k)&&!r.found&&!progress.field?t('练习点选依据','Try evidence','根拠を練習'):ready(k)?t('返回课程表','Back to lessons','教室へ'):retry,true):
      look?btn('showProof',t('试着找一步','Try it','一手を探す'),true):
      !guided?btn('studyHelp',t('看讲解 · 本题转跟练','Get help · reset streak','解説・連続記録をリセット')):''}
    ${btn('syllabus',back)}
    </section>
   </div>`)
   if($('#clueText'))$('#clueText').textContent=clueFor(p,m.i)
   if(locate&&!fading){$('.studyGrid').dataset.unit=m.k;$('.studyGrid').dataset.number=m.n}
   if($('#showBasis'))$('#showBasis').onclick=()=>{feedback='先看依据，再逐个排除。';render()}
   if($('#flashUnit'))$('#flashUnit').onclick=()=>{
    for(const j of units[m.k]){
     const b=$('[data-square="'+j+'"]')
     b.classList.remove('hereUnit')
     void b.offsetWidth
     b.classList.add('hereUnit')
    }
   }
   if(look)$('#showProof').onclick=()=>{phase='answer';render()}
   if($('#studyHelp'))$('#studyHelp').onclick=()=>{fail();guided=true;phase='look';render()}
   if(done){
    $('#again').onclick=()=>{
     if(live){dialog.close();commit(m)}
     else if(k==='house'&&ready(k)&&!r.found&&!progress.field)proofPractice()
     else if(ready(k))menu(selected)
     else practice(k,false)
    }
    return
   }
   for(const b of document.querySelectorAll('.studyGrid button'))b.onclick=()=>{
    const i=+b.dataset.square
    if(look)return $('#showProof').click()
    if(!locate&&!picking)return
    if(picking){
     if(picks.includes(i))return
     if(!m.pattern.includes(i))return wrong(i)
     picks.push(i);feedback=''
     if(picks.length===m.pattern.length)phase='answer'
     return render()
    }
    if(fading){
     const other=findLesson(a,k,v=>v.i===i&&v.n===m.n,false)
     if(other){m=other;return success()}
    }
    if(i===m.i)success()
    else wrong(i)
   }
   for(const b of document.querySelectorAll('.studyPad button'))b.onclick=()=>+b.dataset.digit===m.n?success():wrong(m.i,+b.dataset.digit)
  }
  function fail(){
   if(!guided&&!missed){if(r.full)r.retry=true;r.score=0;r.missed=true;delete r.due;save()}
   missed=true
  }
  function wrong(i,d){
   fail()
   guided=true
   if(phase==='pick')phase='look'
   const n=d||m.n
   const j=k==='jigsaw'?null:peers[i].find(j=>a[j]===n)
   feedback=phase==='look'||a[i]||locate&&!m.area.includes(i)?t('检查目标区域和数字，再选空格。','Check the region and digit, then pick an empty cell.','対象の領域と数字を確認し、空きマスを選んでください。'):j!=null?t('已被占用','Already used','使用済み')+' · '+name(j)+' = '+n:rules[k]
   render()
  }
  function success(){
   phase='done'
   r.seen=true
   if(guided)r.guidedAt??=Date.now()
   remember(k)
   if(!guided&&!missed){
    if(k==='line'){
     const axis=m.k<9?'rows':'columns'
     r[axis]=(r[axis]||0)+1
    }
    const review=ready(k)
    r.score=Math.min(2,r.score+1)
    delete r.missed
    if(ready(k)){
     r.soloAt??=Date.now()
     if(!review||due(k))r.due=Date.now()+(review?7:1)*day
    }
   }
   feedback=guided||missed?t('跟练完成。用新题独立验证。','Guided step complete. Try a fresh task solo.','ガイド完了。新しい問題に自力で挑戦。'):t('独立答对！','Solved unaided!','自力で正解！')
   save(false,true);render()
  }
  render()
 }
 function brief(index){
  display(level(index)+' · '+check,`<h3>${stages[index][2]} min</h3>
  <p>${examList(index)}</p>
  <p>${t('每盘填满后交卷。没有提示，交卷前可改答案。退出后计时继续，超时或交错需重新挑战本组。练习不消耗金币。','Fill each grid and submit. No hints. Edit before submitting. Time runs while away. A wrong submission or timeout restarts the set. No coins required.','全マスを埋めて提出してください。ヒントなし、提出前の修正は自由です。退出中も時間が進み、誤答や時間切れで組の最初から再挑戦です。無料です。')}</p>
  ${btn('beginSet',t('开始计时','Start timer','計測開始'),true)}${btn('syllabus',back)}`)
  $('#beginSet').onclick=()=>{
   progress.run={index,pos:0,start:Date.now()}
   nextBoard()
  }
 }
 function nextBoard(){
  const r=progress.run
  const set=stages[r.index][1],k=set[r.pos]
  const combined=r.index===4&&r.pos===set.length-1
  r.p=fresh(combined?'combined':k==='easy'&&r.index>0?'basic':k)
  r.a=Array.from(r.p.given,Number)
  r.notes=Array(81).fill(0)
  r.focus=r.a.indexOf(0)
  save(false,true)
  exam()
 }
 function cutLesson(){
  const p=fresh('combined'),a=Array.from(p.given,Number),c=pencil(a)
  let m
  while((m=forced(a,c)))reduce(a,c,m)
  const cut=comboCut(c)
  const notes=()=>c.map(v=>v.reduce((mask,d)=>mask|1<<d,0))
  function show(after){
   const help=t('绿色候选在两个宫中占用相同两条线。红格不能再留这个候选，即使暂时没有唯一填数，也可以先删。','Two boxes use the same two lines. Remove this candidate from the red cells, even without a placement.','2枠が同じ2列を使うので、赤の候補を消せます。')
   display(names.combo,'<div class="studyPlay">'+grid(p,a,{notes:notes(),good:cut.pattern,bad:after?[]:cut.targets})+
    '<section><strong>'+cut.source.map(x=>'B'+(x+1)).join(' + ')+' · '+cut.n+'</strong><p>'+help+'</p><p>− '+cut.n+' · '+cut.targets.map(name).join(' ')+
    '</p>'+(after?'<p>'+t('继续寻找唯余和唯一位置。','Check for singles again.','唯一候補を探しましょう。')+'</p>':btn('doCut',t('排除候选','Eliminate','候補を消す'),true))+btn('syllabus',back)+'</section></div>')
   if(!after)$('#doCut').onclick=()=>{reduce(a,c,cut);show(true)}
  }
  show(false)
 }
 function plan(message){
  planView(data,{message:typeof message==='string'?message:'',links,btn,display,practice,certification,failures,menu,exam:()=>exam(),frontier:frontier(),pending})
 }
 function proofPractice(){
  const p=fresh('house'),a=Array.from(p.given,Number),m=findLesson(a,'house')
  const chosen=new Set()
  function render(msg=''){
   const blocked=m.blocked.filter(i=>peers[i].some(j=>chosen.has(j)))
   const done=blocked.length===m.blocked.length
   const cause=[...chosen].map(j=>'<button data-locate="'+j+'">第'+(Math.floor(j/9)+1)+'行第'+(j%9+1)+'列 → 挡住 '+m.blocked.filter(i=>peers[i].includes(j)).map(name).join('、')+'</button>').join('')
   display(t('点选依据 · 不计分','Proof practice','根拠の練習'),'<div class="studyPlay">'+grid(p,a,{focus:m.i,area:m.area,picked:[...chosen],bad:blocked})+
    '<section><b>'+plainUnit(m.k)+' · '+m.n+'</b><p>'+t('金格要填这个数。点选宫外已有的同数，划掉宫里其他空位。','Select matching clues outside the box to block all other blanks.','枠外の同じ数字を選び他の空きマスを消します。')+'</p><p class="studyTrace" role="status">'+(done?t('所有其他位置都被挡住了。这就是宫内排除。','Only gold remains. This is a box scan.','金色のみ残りました。'):msg||blocked.length+' / '+m.blocked.length)+'</p>'+
    cause+(done?btn('blindNow',test,true):btn('proofHint',t('示范一个','Show one','一つ見る')))+btn('syllabus',back)+'</section></div>')
   function pick(i){
    if(a[i]!==m.n||!m.blocked.some(j=>peers[j].includes(i)))return render(t('找一个和空位同行或同列的同数。','Look along a blank’s row or column.','空きマスと同じ行や列を確認。'))
    if(chosen.has(i))chosen.delete(i);else chosen.add(i)
    render()
   }
   for(const b of document.querySelectorAll('[data-square]'))b.onclick=()=>pick(+b.dataset.square)
   for(const b of document.querySelectorAll('[data-locate]'))b.onclick=()=>{
    const j=+b.dataset.locate
    for(const i of [j,...m.blocked.filter(i=>peers[i].includes(j))])$('[data-square="'+i+'"]').classList.add('hereUnit')
    $('[data-square="'+j+'"]').focus()
   }
   if(done)$('#blindNow').onclick=()=>certification('house')
   else $('#proofHint').onclick=()=>pick(m.evidence.find(i=>!chosen.has(i)&&m.blocked.some(j=>!blocked.includes(j)&&peers[j].includes(i))))
  }
  render()
 }
 function certification(k){
  if(progress.field)return exam(progress.field)
  const r=record(k),advanced=!lessons.includes(k)
  if(advanced&&trials(data).some(v=>v.kind===k&&v.count>=2))r.score=2
  if(!available(r))return plan()
  const avoid=[...new Set([...(r.proofs?.map(p=>p.seed)||[]),r.lastTest])]
  const task=advanced?challenge(k,avoid):null
  const p=task?.p||fresh(k,avoid)
  r.lastTest=p.seed
  save()
  const controls={display,grid,pad,btn,back,plan,again:()=>certification(k),field:()=>exam(progress.field),
   finish(proof){
    if(proof==='alternate')return
    const outcome=trace(r,proof&&{...proof,seed:p.seed})
    if(outcome&&proof&&k==='line'){
     const m=findLesson(Array.from(p.given,Number),k,v=>v.i===proof.i&&v.n===proof.n&&v.blocked.every(j=>proof.evidence.some(i=>peers[j].includes(i))),false)
     if(m){
      const axis=m.k<9?'rowProofs':'columnProofs'
      r[axis]=(r[axis]||0)+1
     }
    }
    remember(k)
    if(outcome==='field'){
     const a=Array.from(p.given,Number)
     if(!advanced)a[proof.i]=proof.n
     const notes=advanced?task.c.map((list,i)=>list.reduce((v,d)=>proof.n===d&&proof.targets.includes(i)?v:v|1<<d,0)):Array(81).fill(0)
     progress.field={p,a,index:stationFor(k),pos:0,proof:proof.i,focus:a.indexOf(0),notes}
    }
    save(false,true)
    return outcome
   }
  }
  if(advanced)expert(task,controls,skillName(k))
  else blind(p,controls)
 }
 function failures(){
  display(repair,history.map((f,j)=>'<button data-fail="'+j+'">'+level(f.index)+' · '+(names[f.p.kind]||names.medium)+' · '+(f.timeout?t('超时','Timeout','時間切れ'):name(f.wrong))+(f.repaired?' ✓':'')+'</button>').join('')+btn('syllabus',back))
  for(const b of document.querySelectorAll('[data-fail]'))b.onclick=()=>recover(history[b.dataset.fail])
 }
 function recover(f){
  const {p,index,a,wrong,notes}=f
  const answer=answerFor(p)
  const errors=cells.filter(i=>a[i]&&a[i]!==answer[i])
  let focus=errors[0]??wrong
  function render(){
   const duplicate=p.kind==='jigsaw'?[]:peers[focus].filter(j=>a[j]&&a[focus]===a[j])
   const part=clueFor(p,focus)
   const reason=duplicate.length?t('重复','Duplicate','重複')+' · '+duplicate.map(name).join(' '):rules[p.kind]||intro
   display(repair+' · '+level(index),'<div class="studyPlay">'+grid(p,a,{focus,notes,bad:errors,good:duplicate})+
    '<section><strong>'+name(focus)+' · '+(a[focus]||'—')+' → '+answer[focus]+'</strong><p>'+part+'</p><p>'+reason+'</p>'+
    (errors.length>1?btn('moreErrors',t('下一处','Next','次へ')+' · '+errors.length):'')+
    btn('fixPaper',t('修正原盘 · 不计印章','Repair · no seal','解き直す・印章なし'),true)+
    btn('newPaper',t('同类新题','Fresh grid','同じ種類の新問'))+
    (!progress.run?btn('reExam',t('重新测评','Retake','再受験')):'')+btn('syllabus',back)+'</section></div>')
   if($('#moreErrors'))$('#moreErrors').onclick=()=>{focus=errors[(errors.indexOf(focus)+1)%errors.length];render()}
   $('#fixPaper').onclick=()=>exam({...f,focus,a:a.slice(),notes:notes.slice(),fix:f})
   $('#newPaper').onclick=()=>{
    const freshPaper=fresh(p.kind,[p.seed]),board=Array.from(freshPaper.given,Number)
    exam({p:freshPaper,index,pos:f.pos,a:board,notes:Array(81).fill(0),focus:board.indexOf(0),fix:f})
   }
   if($('#reExam'))$('#reExam').onclick=()=>brief(index)
  }
  render()
 }
 const answerFor=p=>rules[p.kind]&&!classic.includes(p.kind)?prove(p):solve(Array.from(p.given,Number),1)[0]
 function exam(r=progress.run){
  if(!r)return menu()
  const {p,a,index,pos,fix}=r
  const field=r===progress.field,timed=!field&&!fix
  const set=timed?stages[index][1]:[],k=timed?set[pos]:p.kind
  const finish=(message,next=index)=>{
   clearInterval(timer)
   delete progress.run
   save(false,true);menu(next,message)
  }
  function failed(timeout,wrong){
   history.unshift({p,index,pos,wrong,timeout,a:a.slice(),notes:r.notes.slice(),at:Date.now()})
   if(history.length>30)history.pop()
   if(rules[k]&&!classic.includes(k))record(k).due=Date.now()
   finish((timeout?t('时间到','Time up','時間切れ'):name(wrong)+' · '+t('本组未通过','Set incomplete','未クリア'))+' · '+t('已保留原盘，可在课堂错题中修正。','Saved for exam review.','復習用に保存しました。'))
  }
  function tick(){
   if(!dialog.open||!$('#studyClock')){clearInterval(timer);return}
   if(!remaining(r))return failed(true,a.indexOf(0)>=0?a.indexOf(0):r.focus)
   $('#studyClock').textContent=time(remaining(r))
  }
  const heading=timed?level(index)+' · '+names[k]+' '+(pos+1)+'/'+set.length:field?fieldTitle:repair
  display(heading,'<div class="studyPlay"><div id="paper"></div><section><strong>'+
   (timed?'◷ <span id="studyClock"></span>　':'')+'<span id="toFill"></span></strong><div id="paperClue" role="status"></div>'+
   pad()+'<div class="studyRow">'+btn('pencil',t('标记','Notes','メモ'))+btn('clearDigit',t('擦除','Clear','消す'))+'</div>'+
   '<p id="paperMessage" role="status">'+(rules[k]||intro)+'</p>'+
   btn('submitGrid',t('交卷','Submit','提出'),true)+
   (field?btn('fieldHelp',t('改为跟练 · 放弃本次验证','Practice instead · no credit','練習に切替・記録外')):'')+btn('syllabus',back)+
   (timed?'<p>'+t('离开后计时继续。回到棋盘，点底部倒计时继续。','Timer runs while away. Tap the countdown below the board to resume.','退出中も計測。盤面下のタイマーで再開。')+'</p>':'')+'</section></div>')
  function paint(focus=false){
   $('#paper').innerHTML=grid(p,a,r)
   $('#pencil').setAttribute('aria-pressed',!!r.pen)
   const blanks=a.filter(v=>!v).length
   $('#toFill').textContent=t('剩余 ','Left ','残り ')+blanks
   $('#paperClue').textContent=clueFor(p,r.focus)
   $('#submitGrid').disabled=!!blanks
   if(focus)$('[data-square="'+r.focus+'"]').focus({preventScroll:true})
  }
  $('#paper').onclick=e=>{
   const b=e.target.closest('[data-square]')
   if(!b)return
   r.focus=+b.dataset.square;paint(true)
  }
  function write(n){
   const i=r.focus
   if(timed&&!remaining(r))return tick()
   if(+p.given[i]||i===r.proof)return
   if(n&&r.pen){
    if(!a[i])r.notes[i]^=1<<n
   }else{a[i]=n;r.notes[i]=0}
   paint(true);save()
  }
  $('#pencil').onclick=()=>{r.pen=!r.pen;paint(true);save()}
  $('#clearDigit').onclick=()=>write(0)
  for(const b of document.querySelectorAll('.studyPad button'))b.onclick=()=>write(+b.dataset.digit)
  if(field)$('#fieldHelp').onclick=()=>{
   display(fieldTitle,'<p>'+t('保留已学进度，放弃当前实战盘并重新练习。','Leave this grid and practice. Past achievements are kept.','現在の盤面を終了して練習に戻ります。記録は保持。')+'</p>'+btn('keepField',fieldTitle,true)+btn('dropField',guide))
   $('#keepField').onclick=()=>exam(r)
   $('#dropField').onclick=()=>{
    delete progress.field
    record(k).retry=true
    save(false,true)
    if(lessons.includes(k)){
     const a=Array.from(p.given,Number)
     play(p,classic.includes(k)?findLesson(a,k):variantLesson(p,a),true,false)
    }else links.realm()
   }
  }
  $('#submitGrid').onclick=()=>{
   if(timed&&!remaining(r))return tick()
   const answer=answerFor(p)
   const wrong=a.findIndex((d,i)=>d!==answer[i])
   if(!timed){
    if(wrong>=0){
     $('#paperMessage').textContent=t('请复查后再交卷。','Please check and resubmit.','見直して再提出。')
     if(field){r.retried=true;save()}
     return
    }
    if(fix){
     fix.repaired=Date.now()
     save(false,true)
     return menu(index,t('修正完成。可用新题重新测评。','Repaired. Try another exam.','修正完了。再受験できます。'))
    }
    const skill=record(p.kind)
    if(!r.retried)finishField(skill)
    else skill.retry=true
    delete progress.field
    save(false,true)
    const proof=skill.proofs?.at(-1)
    const summary=proof?'已验证 '+(names[p.kind]||skillName(p.kind))+' · '+proof.evidence.map(name).join('、')+'。其余落笔未逐一验证。'+(skill.next?'下次复测 '+new Date(skill.next).toLocaleDateString():''):''
    if(index<0)return plan(summary)
    return menu(index,r.retried?t('已修正。换一盘独立验证。','Repaired. Verify on another grid.','修正完了。新問で確認。'):t('实战通过，明天用新题再试。','Grid passed. Review tomorrow.','実戦合格。明日復習。')+summary)
   }
   if(wrong>=0)return failed(false,wrong)
   if(++r.pos<set.length)return nextBoard()
   const seconds=stages[index][2]*60-remaining(r)
   if(!passed[index]||seconds<passed[index].seconds)passed[index]={seconds}
   finish('★ '+level(index)+' '+t('获得课堂印章','Seal earned','印章獲得')+' · '+time(seconds),frontier())
  }
  activePaper=index=>{r.focus=index;paint(true)}
  paint(true)
  if(timed){timer=setInterval(tick,500);tick()}
 }
 dialog.addEventListener('keydown',e=>{
  if(!dialog.open||!$('.studyGrid')||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(e.target.tagName==='SELECT')return
  const cell=e.target.closest('[data-square]')
  if(cell&&e.key.startsWith('Arrow')){
   e.preventDefault()
   const i=+cell.dataset.square,j=coords(i)[['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)]
   if(!(j>=0&&j<81))return
   if(activePaper)return activePaper(j)
   for(const b of document.querySelectorAll('[data-square]'))b.tabIndex=-1
   const b=$('[data-square="'+j+'"]')
   b.tabIndex=0;b.focus()
   return
  }
  if(/^[1-9]$/.test(e.key))$('.studyPad [data-digit="'+e.key+'"]')?.click()
  if(['Delete','Backspace','0'].includes(e.key))$('#clearDigit')?.click()
  if(e.key.toLowerCase()==='n')$('#pencil')?.click()
 })
 return {
  mystery(returnTo){
   const score=data.blind65??={wins:0,attempts:0}
   const pool=['fish','wing','chain','sword','jelly'].filter(k=>k!==score.last)
   const kind=pool[Math.floor(Math.random()*pool.length)]
   const task=challenge(kind,[score.seed])
   score.seed=task.p.seed;score.last=kind;save()
   expert(task,{display,grid,pad,btn,back:'返回训练室',plan:returnTo,again:()=>this.mystery(returnTo),mystery:true,finish:proof=>{
    score.attempts++
    if(proof)score.wins++
    save(false,true)
   }},skillName(kind))
  },
  preview(k){
   const task=challenge(k,[progress.lastPreview])
   progress.lastPreview=task.p.seed
   save()
   expert(task,{display,grid,pad,btn,back,plan,again:()=>this.preview(k),finish:()=>null},skillName(k)+' · 预练，不计认证')
  },
  evidence:(a,focus,picked,notes)=>grid({kind:'easy',given:a},a,{focus,picked,notes}),
  targeted(k,goal){
   const a=current(),m=a&&(goal||findLesson(a,k,()=>true,false))
   if(!m)return false
   teach(a,m)
   return true
  },
  practice,certification,open:()=>menu(),plan,failures,proofPractice,resume:()=>exam(),recommended:()=>progress.run?exam():menu(frontier()),
  snapshot:(a,focus,bad,good=[],notes=[])=>grid({kind:'easy',given:a},a,{focus,bad,good,notes}),
  hint(){
   if(!progress.coach)return false
   const a=current(),m=liveStep(a)
   if(!m)return false
   teach(a,m)
   return true
  },
  recommendation(){
   const index=frontier()
   if(progress.run)return title+' · '+level(progress.run.index)
   if(index<0)return title+' ★ 9/9'
   const next=stagesFor(index).find(pending)
   return title+' · '+(next?names[next]:level(index)+' '+check)
  }
 }
}
