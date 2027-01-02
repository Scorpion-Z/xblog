import {player} from './identity.js'
import {compareLesson,finishBoard,suggest} from './logic66.js'
import {steps} from './steps.js'
import {casebook,judgeLab,advancedLab} from './workshop.js'
import {bridgeLesson} from './bridge.js'
import bank from './course-bank.js'
import {assignedLesson,findLesson} from './course-engine.js'
import {rulesDemo,routeMap,proveStep,segment,saveProof} from './reasoning.js'
import {milestones,trailCue,firstSteps} from './first-steps.js'
import {warmup,primer} from './warmup.js'
import {school} from './course.js'
import {title as schoolTitle} from './course-words.js'
import {tier,focus as weakSkill,assess,skillName as technique} from './realm-adaptive.js'
import {words as t} from './global.js'
import grids from './realm-grids.js'
import {campaignProgress,finishGrid,kinds as advanced} from './realm-rules.js'
import {nextRealmMove} from './realm-solver.js'
import {station,gridLesson,realmTitle,label as gridLabel} from './realm-lesson.js'
import {journey,activeTrail,recordTrail} from './expedition.js'
import {trailName,story} from './travelogue.js'
import {showAtlas,stamp,seals} from './atlas.js'
import {api,connect} from './platform.js'
import {inferWhole,newWhole,replayWhole,commitWhole,noteWholeHint,wholeHint,wholeReport} from './whole.js'
import {mixPlan,mixedTask,mixedPages,recordMixed} from './mixed.js'
import {assessVariant,migrateNotebook,collect,entries,mastered,dueNow,status,grade,promptFor} from './notebook.js'
import {initializeLog,sawHint,miss,logMove,rewindLog,reportFor,reconstruct,referenceSteps,summarize,skillName,sources} from './review.js'
import {allowed,noteMask,visible,toggle,capture} from './notes.js'
import {boardGuide,guide,followUp} from './guide.js'
import {findExercise,verifyMove,frames,techniques,place,house} from './tutor.js'
import {rearrange,variant,variantNames,attempt,generate,kinds,label,names,nextGoal,profile,questions,reasonFor,recommend,tierFor} from './training.js'
import challenges from './challenges.js'
import originalLevels from './levels.js'
import {campaignBoards} from './trail-boards.js'
import {camp} from './camp.js'
import {mentor,subjects,stages,checkpoints,pendingTests} from './mentor.js'
import {scaffold} from './scaffold.js'
import {cells,digits,peers,row,col,solve,units,candidates} from './engine.js'
import {wardrobeState} from './gear.js'
import {items,wardrobeName} from './gear-words.js'
import {settlement,project,sites} from './settlement.js'
import {collection,changeCompanion,berriesFor} from './companions.js'
import {friends,fruit,albumName,bondLabel} from './familiar-words.js'
import {materials} from './materials.js'
import {createBattle} from './battle.js'
import {bosses} from './battle-words.js'
const $=s=>document.querySelector(s)
const focusMode=()=>document.body.classList.contains('focusBoard')
document.body.classList.toggle('focusBoard',localStorage.getItem('quest.focus')==='1')
const dialog=$('dialog'), article=$('article')
const worlds=['风语草原','翡翠森林','迷雾山谷','暮光高地','天空之城']
const ranks=['入门','初级','进阶','高手','大师']
const monsters=['水滴','青叶','蜜糖','莓果','星光','寒冰','火焰','幽灵','暗影','皇冠']
const skins=['天空蓝','薄荷绿','落日橙','樱花粉','星云紫','湖水青','蜂蜜金','极光绿','蔷薇红']
const skinPrices=[0,30,30,30,30,150,350,750,1500]
const colors=['#85caff','#81e3bf','#ffc388','#ffacc8','#bea6ff','#65e7ee','#ffe167','#bef279','#ff8f97']
const battle=createBattle(modal)
const storage=await connect()
let data={level:0,coins:0,skin:0,owned:[0],best:[],games:{},highlight:true,counts:true}
Object.assign(data,storage.data)
const levels=campaignBoards(originalLevels,data)
document.body.classList.toggle('fullLayout',data.compact64===false)
document.body.classList.toggle('quiet65',!!data.quiet65)
journey(data)
let coach=null,tutorial
let observing=null,cue
const modes={guided:t('手把手','Guided','ガイド'),region:t('半独立','Area','範囲'),solo:t('自主解题','Solo','自力'),cert:t('独立认证','Exam','認定')}
function assistance(){
 if(gridId!==null)return 'solo'
 if(game.guideMode)return game.guideMode
 if(level===0&&Number.isInteger(data.intro)&&data.intro<4)return 'guided'
 if(level>=10)return 'solo'
 // Fade only automatic cues. Explicit choices and the silent exam always win.
 const k=level<3?'last':level<7?'hidden':'single'
 if(data.reasoning?.[k]?.proofs?.length||data.school?.skills?.[k==='hidden'?'house':k]?.found)return 'solo'
 if([0,1,3].includes(level)){
  const count=game.log?.length||0
  return count<5?'guided':count<10?'region':'solo'
 }
 return [5,7].includes(level)?'region':'solo'
}
const chooseFirst=()=>level===0&&gridId===null&&data.intro===3&&!focusMode()&&!cellFirst&&assistance()==='guided'
const showArea=()=>observing||['guided','region'].includes(assistance())
function changeMode(k){
 if(assistance()==='cert'&&k!=='cert')game.withdrawn=true
 game.guideMode=k;observing=null
 if(k!=='guided'&&tutorial)data.intro='skip'
 if(k==='guided'||k==='region'){data.hideTrail=false;data.showTools=false;game.auto=false;setNotes(false)}
 draw();save()
}
function certify(tier=world){
 const l=challenges[tier].map((_,i)=>indexOf(tier,i)).find(i=>!data.games[i]&&data.best[i]==null)
 if(l==null)return modal('本档已全部开过','<p>保留现有存档。可换一档，或在今日训练中做陌生盘面证明。</p>',[['选择难度',()=>catalog()],['今日训练',()=>classroom.plan()]])
 load(l);changeMode('cert')
}
function modeMenu(){
 modal('本局引导 · '+modes[assistance()],'<p>选择会在本盘保留，撤销和刷新也不会改变。独立认证另开一盘未玩过的自由挑战，保留当前进度。可手写笔记。认证不筛选候选，开启辅助会转为练习。</p>',[
  ['手把手 · 观察区域和推理问题',()=>changeMode('guided')],
  ['半独立 · 只标观察区域',()=>changeMode('region')],
  ['自主解题 · 不自动提示',()=>changeMode('solo')],
  ['证明本局一步',boardEvidence],['独立认证 · 选择新盘',chooseExam],['返回本局']])
}
function chooseExam(){
 modal('独立认证 · 陌生整盘','<p>不限时。手写标记不自动筛选。无误填、无辅助完成整盘可记入独立纪录。单项技巧另需证明和复测。</p>',ranks.map((r,i)=>[r+'（'+tierNames[i]+'） · 已通过 '+Object.values(data.certificates||{}).filter(v=>v.tier===i).length+' 盘',()=>certify(i)]))
}
function leaveExam(){
 modal('退出独立认证？','<p>退出后本盘保留，可继续练习和求助，无法再获得本盘认证。</p>',[['继续独立推理',null,true],['退出认证，转为自主解题',()=>changeMode('solo')]])
}
$('#guideMode').onclick=modeMenu
$('#proofNow').textContent=t('举证','Prove','証明')
$('#proofNow').onclick=boardEvidence
$('#rulesDemo').textContent=t('演示','Demo','例')
$('#zoomCell').innerHTML=t('<span>放大</span>候选','Zoom','拡大')
$('#rulesDemo').onclick=()=>rulesDemo(modal)
$('#moreTools').textContent=t('工具','Tools','ツール')
$('#moreTools').onclick=()=>{data.showTools=true;save();draw()}
$('#lookAround').onclick=()=>{
 if(showArea())return changeMode('solo')
 if(wrongCell()>=0)return reviewHelp()
 observing=true;game.peeks=(game.peeks||0)+1;game.assisted=true
 draw()
 if(cue?.m)sawHint(game,{...cue.m,kind:['house','line'].includes(cue.m.kind)?'hidden':cue.m.kind})
 save()
}
function bridgeKind(l){
 return l>=20&&l<25?'claim':l>=25&&l<30?'pair':null
}
function shortLesson(k,back){
 bridgeLesson(k,modal,classroom.evidence,proof=>{
  const rec=data.bridges??={}
  rec[k]={...proof,passed:!!rec[k]?.passed||!proof.help,at:Date.now()}
  save()
 },back||(()=>{if(!health())victory(false)}))
}
// Replay a placement from this very grid. The answer is already known, so
// this is practice only and cannot advance a spaced test or give an exam pass.
function revisit(l,m){
 const x={selected:m.i,digit:m.n,remove:false}
 proveStep(start,x,modal,classroom.evidence,(move,evidence)=>{
  const report=data.reports[l]
  report.explanation={i:m.i,n:m.n,kind:move.kind,evidence,retried:!!x.error}
  save()
  modal('这一步说清楚了','<div class="study">'+classroom.snapshot(start,m.i,[],evidence)+
   '<p>'+place(m.i)+' 可以填 '+m.n+'。'+techniques[move.kind][1]+'</p><p>已记录本局解释。换一盘独立找出一步，才能开始跨日复测。</p></div>',
   [['换盘证明 · '+skillName(move.kind),()=>testProof(move.kind,()=>pathway(l)),true],['返回通关页',()=>victory(false)]])
 })
}
function recommendStep(l){
 const skill=Object.entries(data.school.skills).find(([,r])=>r?.full&&r.score===2&&r.next<=Date.now())
 if(skill)return ['课堂复测 · 新盘找依据',()=>classroom.certification(skill[0])]
 const due=kinds.find(k=>data.reasoning?.[k]?.next<=Date.now())
 if(due)return ['到期复测 · '+skillName(due),()=>testProof(due,()=>pathway(l))]
 const missing=k=>!data.reasoning?.[k]?.proofs?.length&&!data.bridges?.[k]?.passed
 if(l===29){
  for(const k of ['claim','pair'])if(missing(k))return ['进入第 31 关前 · '+skillName(k),()=>shortLesson(k)]
  return ['反证沙盘 · 试着找矛盾',()=>startPractice('trial',null,null,0)]
 }
 const bridge=bridgeKind(l+1)
 if(bridge&&missing(bridge)&&[19,24].includes(l))return ['下一课 · '+skillName(bridge),()=>shortLesson(bridge)]
 if(l===49)return ['九域预练 · X-Wing',()=>classroom.preview('fish')]
 const keys=segment(l).keys
 const k=keys.find(missing)??keys[l%keys.length]
 if(data.reasoning?.[k]?.proofs?.length&&l%2===1)return ['换个方向 · 不指定技巧',()=>startMixed(entries(data),()=>pathway(l))]
 if(l<20&&l%3===1&&!data.reports[l]?.explanation&&!game.proofs?.length){
  const m=findLesson(start,l<5?'house':l<15?'line':'single')||findLesson(start,'house')
  if(m)return ['解释本局一步 · 为什么填 '+m.n+'？',()=>revisit(l,m)]
 }
 if(l<20&&l%3===0){
  const topic=l<4?'house':l<15?'line':'single'
  if(!data.school.skills[topic]?.full)return ['换盘试试 · '+{house:'宫内排除',line:'行列排除',single:'唯一候选'}[topic],()=>classroom.practice(topic)]
 }
 if(l%3===1&&missing(k))return ['看懂这一招 · '+skillName(k),()=>startPractice(k,null,null,0)]
 if(l>=19&&l%3===0)return ['独立找一步 · 混合练习',()=>startMixed(entries(data),()=>pathway(l))]
 return [(missing(k)?'点格证明 · ':'换盘巩固 · ')+skillName(k),()=>testProof(k,()=>pathway(l))]
}
$('#tryLesson').onclick=()=>{
 if(!free&&level>=10&&level<20)return methodLesson()
 if(!free&&bridgeKind(level))return shortLesson(bridgeKind(level))
 if(!free&&level>=10&&level!==30)return pathway(level)
 if(level===30)return crossing()
 if(level===6)return primer(modal,()=>{data.showTools=true;save();draw()})
 if(wrongCell()>=0)return reviewHelp()
 const goal=cue?.m||trailCue(game.a,level,true)?.m
 const topic=goal?.kind,k=['house','line'].includes(topic)?'hidden':topic||segment(level).keys[0]
 function live(){
  if(topic==='last'){
   const move={...goal,c:game.a.map((v,i)=>v?[]:candidates(game.a,i))}
   return beginLesson('board',null,{move,steps:frames(game.a,move)})
  }
  if(!topic||!classroom.targeted(topic,goal))$('#hint').click()
 }
 if(level===0)return live()
 modal(milestones[level]||segment(level).title,'<p>'+techniques[k][1]+'</p>',[
  [t('用当前棋盘学 · 提示 +1','Use this grid · +1 hint','この盤面で学ぶ · +1'),live,true],
  [t('先练例题','Try an example','例題へ'),()=>topic&&topic!=='last'?classroom.practice(topic,true):startPractice(k)], [t('自己试试','Try solo','自力で'),()=>changeMode('solo')]])
}
function methodLesson(){
 const byCell=level>=15
 const k=byCell?'single':'line'
 const method=byCell?'唯一候选':'唯一位置'
 const phase=level%5
 const prompts=['看示范，注意为什么能排除。','在指定范围里找依据。','自己选区，寻找能确定的一步。','换一盘独立找出这一步。','先独立解盘，通关后换题举证。']
 modal(method+' · '+(phase+1)+'/5','<div class="mentorNote"><strong>'+prompts[phase]+'</strong><p>唯一位置　固定一个数，问它能去哪格。</p><p>唯一候选　固定一格，问它还允许哪些数。</p></div>',[
  ['先看示范',()=>startPractice(byCell?'single':'hidden',null,null,0),phase===0],
  ['指定范围跟练',()=>classroom.practice(k,true),phase===1],
  ['观察当前盘面 · 计提示',()=>$('#hint').click(),phase===2],
  ['陌生盘独立举证',()=>testProof(byCell?'single':'hidden',()=>{}),phase===3],
  ['自己试试',()=>changeMode('solo'),phase===4],['分阶段训练',()=>pathway(level)]])
}
function drawTrail(){
 cue=null
 const visible=gridId===null&&!tutorial&&!focusMode()&&!data.hideTrail&&!data.showTools&&!notes&&!game.auto&&game.a.includes(0)&&assistance()!=='cert'&&(!free||game.guideMode)
 document.body.classList.toggle('simplePlay',!!visible)
 $('#trailCue').hidden=!visible
 if(!visible)return
 cue=level===30&&!showArea()?{text:t('删掉一个不可能的小数字，也能推进这一盘。','Remove a candidate to progress.','候補を一つ消して進もう。')}:trailCue(game.a,level,showArea()||(!game.guideMode?null:false),cells.filter(i=>game.a[i]&&game.a[i]!==answer[i]))
 if(!free&&level>=10&&!showArea()&&level!==30){
  const k=bridgeKind(level)
  cue.text=k?(data.bridges?.[k]?.passed?'已验证删数。试试自己发现下一步。':k==='pair'?'两格共用两个数，能从哪里删掉它们？':'一行里的某个数只能落在同一宫，能删掉什么？'):
   level<15?'找一个数，检查每一行、列和宫还剩哪些位置。':level<20?'选一个空格。同行、同列和同宫能排掉哪些数？':level<35?'试试把三格的候选合在一起，还剩几种数字？':level<40?'追踪一个小数字，看看两行有没有用到同样两列。':'先找必然的一步。需要假设时，在沙盘里试推。'
 }
 if(!game.guideMode&&!showArea()&&!free&&level>=20&&level<40&&!data.trail64.legacy.includes(level)){
  cue.text=level<25?'观察哪条线的同数只能放在一宫，再删去宫内其他位置。':level<30?'两格独占两个数。找出可以删掉的候选。':level<35?'找三格合起来只有三种候选的位置。':level<37?'找两行里只出现在相同两列的候选。':'从一个双候选格出发，找两翼共同看见的格子。'
 }
 if(!free&&!showArea()&&[2,5,9].includes(level)&&!game.proofs?.length&&!game.log.length)cue.text='选一格，点「举证」，试着用已知数说明为什么。'
 if(!free&&!game.guideMode&&level>=10&&level<20&&!game.log.length){
  const tag=level<15?'固定数字，看能放哪格。':'固定一格，找剩下的数。'
  cue.text=tag+['点短练看示范。','点短练，在指定区找依据。','自己选区观察。','换盘举证试试。','先独立解完，再举证。'][level%5]
 }
 const recover=game.returnGoal
 if(recover&&showArea()&&!units[recover.k].some(j=>game.a[j]===recover.n)){
  const {k,n}=recover
  const m=findLesson(game.a,k>=18?'house':'line',step=>step.k===k&&step.n===n,false)
  if(m)cue={area:m.area,m,text:(k===20?'回到右上宫':'回到'+house(k))+'，哪格能放 '+n+'？先找挡路的 '+n+'。'}
 }
 const title=cue.m?.kind==='house'?milestones[3]:cue.m?.kind==='line'?milestones[5]:null
 $('#trailTitle').textContent=(title||milestones[level]||segment(level).title)+' · '
 const region=assistance()==='region'
 $('#trailText').textContent=region&&cue.area?t('只看蓝区。自己找限制，能确定再落笔。','Check the blue area for constraints.','青い範囲から手掛かりを探そう。'):cue.text
 $('#proofNow').hidden=showArea()||!!free
 $('#guideMode').textContent=modes[assistance()]+' ▾'
 $('#lookAround').textContent=showArea()?t('自己试','Solo','自力'):t('只看这一步','One clue','一手だけ')
 $('#tryLesson').textContent=!free&&bridgeKind(level)?'练删数':!free&&level>=10&&level!==30?'短练':level===6?t('练标记','Pencil','メモ'):level===30?t('过渡训练','Learn','練習'):level===0?t('分步提示','Hint','ヒント'):t('跟练','Learn','学ぶ')
 if(cue.area)for(const j of cue.area)buttons[j].classList.add('firstArea')
 if(!region&&cue.focus!=null)buttons[cue.focus].classList.add('firstTarget')
}
$('#firstSteps button').textContent=t('跳过','Skip','スキップ')
$('#checkBoard span').textContent=t('已填满，请检查行、列和宫是否重复。','Full grid. Check for duplicates.','全マス記入済み。重複を確認。')
$('#checkBoard button').textContent=t('定位一格 · 提示 +1','Locate · +1 hint','位置確認 +1')
$('#checkBoard button').onclick=()=>$('#hint').click()
let free=false,gridId=null
let game,start,answer,level,world,full,selected,notes=false,toastTimer
document.addEventListener('quest-award',({detail:g})=>{
 const text=g.message+(g.points==null?'':' · +'+g.points+' 积分 · +'+g.stars+' 星币 · +'+g.xp+' XP')
 if(dialog.open){
  const p=document.createElement('p')
  p.textContent=text;p.style.color='#116b54'
  article.querySelector('button')?.before(p)
 }else if(coach?.done){
  coach.done+='　'+text
  renderLesson()
 }else toast(text)
})
function reviewRef(session){
 const {card,l}=session.queue[session.pos]
 const {i,n,targets}=session.item.original
 return {l,puzzle:session.queue[session.pos].report?.puzzle,kind:card.kind,i,n,targets,remove:!!targets}
}
let boardMatch
function openMatch(options,issued){
 if(!storage.uid)return
 const ready=issued?Promise.resolve(issued):api('play',{action:'open',uid:storage.uid,...options}).catch(e=>{
  toast(e.status===409?e.message:'计奖连接不可用，本局可继续练习')
 })
 let queue=ready
 return {ready,flush:()=>queue,send(body){
  queue=queue.then(async match=>{
   if(!match)return
   const request={uid:storage.uid,id:match.id,seq:match.seq,token:crypto.getRandomValues(new Uint32Array(3)).join('-'),...body}
   let result
   for(let retry=0;retry<3;retry++){
    try{result=await api('play',request);break}
    catch(e){
     if(retry===2||e.status&&e.status<500&&e.status!==429)throw e
     await new Promise(resolve=>setTimeout(resolve,500*(retry+1)))
    }
   }
   if(result.award){
    document.dispatchEvent(new CustomEvent('quest-award',{detail:result.award}))
    return
   }
   return {...match,seq:result.seq}
  }).catch(()=>toast('计奖同步中断，请刷新核对进度'))
 }}
}
const hintStep=(match,m)=>match?.send({op:'hint',i:m?.i??m?.targets?.[0]??m?.pattern?.[0]??selected})
async function exercise(options,localTask,ticket){
 const match=openMatch(options,ticket)
 const issued=await match?.ready
 if(!issued)return localTask()
 const a=Array.from(issued.puzzle,Number),move=findExercise(a,options.kind)
 const steps=questions(a,move,options.ref?(options.tier===0?1:2):options.tier)
 return {a,move,steps,source:issued.source,match}
}
function save(passive=false,immediate=false){
 try{storage.save(JSON.stringify(data),passive,immediate)}catch{toast('存档不可用，请检查浏览器存储权限')}
}
function clearBrushPrompt(){
 const t=$('#toast')
 if(t.hasAttribute('data-brush')){
  clearTimeout(toastTimer)
  t.style.opacity=0
  delete t.dataset.brush
 }
}
function toast(message,brushPrompt=false){
 const t=$('#toast')
 t.toggleAttribute('data-brush',brushPrompt)
 t.textContent=message;t.style.opacity=1
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.opacity=0,1800)
}
function apprentice(){
 camp(data,modal,save,()=>{
  if(health()&&gridId===null&&!free&&level===0)return
  const next=levels.findIndex((_,i)=>data.best[i]==null)
  if(next>=0)resume(next);else map()
 },passport,foothills)
}
function foothills(){
 steps({data,save,modal,grid:classroom.evidence,profile:passport,play:()=>{if(!data.best.some(n=>n!=null))data.direct64=true;save(false,true);resume(Math.max(0,levels.findIndex((_,i)=>data.best[i]==null)))}})
}
function act(task=mentor(data).task){
 dialog.close()
 switch(task.mode){
 case 'timed':return classroom.resume()
 case 'field':return classroom.certification(task.key)
 case 'course':return classroom.practice(task.key,true)
 case 'camp':return apprentice()
 case 'intro':return data.best[0]!=null?apprentice():resume(0)
 case 'steps':return foothills()
 case 'diagnostic':return diagnostic()
 case 'exam':return chooseExam()
 case 'test':return checkpoint(task.key,passport,true)
 case 'prove':return testProof(task.key,passport)
 case 'mixed':return startMixed(entries(data),passport)
 case 'report':return graduation()
 default:return lab()
 }
}
const center66=()=>location.assign('growth.html')
function judge66(k){
 compareLesson(data,k,{modal,save,prove:kind=>testProof(kind,center66),back:center66})
}
function graduation(){
 const s=mentor(data)
 const items=[...s.classic,...s.advanced].map(k=>{
  const v=s.course[k]
  const label=({house:'宫内排除',line:'行列排除',block:'区块',combo:'综合',chain:'XY-Chain',sword:'Swordfish',jelly:'Jellyfish'})[k]||subjects[k]
  const state=v?.retry?'需重练':v?.week&&v.score===2?'跨日通过':v?.next?'复测 '+new Date(v.next).toLocaleDateString():v?.found?'待实战':'待举证'
  return '<li>'+label+'　'+state+'</li>'
 }).join('')
 modal('独立推理 · 毕业报告','<section class="passport64"><div class="mentorNote">'+s.title+' · 远征 '+s.campaign+'<p>目标考核 '+Object.keys(checkpoints).filter(l=>data.exams64?.[l]?.kind===checkpoints[l]).length+'/11　混合盲证 '+Math.min(3,data.blindGrids?.length||0)+'/3</p>大师认证 '+(Object.values(data.certificates||{}).some(e=>e.tier===4)?'✓':'待完成')+'　反证 '+(data.reasoning?.trial?.proofs?.some(p=>p.source!=='board')?'✓':'待验证')+'<p>高阶盲测独立通过 '+(data.blind65?.wins||0)+' 题</p></div><ol>'+items+'</ol><p>称号按成长档案六阶段核验。关卡徽章与额外盲练单独记录。</p></section>',[['前往课堂',()=>classroom.open(),true],['高级推理训练',lab],['返回档案',passport]])
}
function diagnostic(){
 dialog.close()
 nextMixed({all:entries(data),back:passport,plan:['hidden','single',data.best[29]!=null?'pair':'claim'],results:[],proofOnly:true,diagnostic:true})
}
function passport(){
 const s=mentor(data)
 const pending=s.tests
 const makeup=pending.length?'<details><summary>未验证的关卡 · '+pending.length+' 项</summary>'+pending.map(l=>'<button data-retake="'+l+'">第 '+(+l+1)+' 关 · '+subjects[checkpoints[l]]+'</button>').join('')+'</details>':''
 const list=s.checks.map(([yes,label],j)=>'<li><b>'+(yes?'✓ ':j===s.missing?'◆ ':'○ ')+stages[j]+'</b>　'+label+'</li>').join('')
 const rows=Object.keys(subjects).map(k=>{
  const r=data.reasoning?.[k]
  const status=r?.week?'跨日掌握':r?.next<=Date.now()?'到期复测':r?.next?'下次 '+new Date(r.next).toLocaleDateString():'待验证'
  return '<button data-probe="'+k+'">'+subjects[k]+' · '+status+'</button>'
 }).join('')
 const proof=s.proofs.map(k=>subjects[k]).join('、')||'尚无独立举证'
 const step=[s.task.label,()=>act(s.task)]
 const medal=s.missing===-1?'✦ 毕业徽章 · 独立推理大师':s.title+' · 成长档案'
 const honours=[...(data.alternates65||[]).map(x=>'第 '+(x.l+1)+' 关 · '+subjects[x.kind]+'（另解）'),data.camp64?.completed?'观察小骑士':'',...Object.keys(checkpoints).filter(l=>data.exams64?.[l]).map(l=>'第 '+(+l+1)+' 关 · '+(subjects[data.exams64[l].kind]||'推理徽章'))].filter(Boolean)
 const note=s.missing===-1?'恭喜毕业！你在陌生棋盘上独立解题、证明了关键步骤，也通过了跨日验证。':'下一步 · '+s.task.label+'　'+s.task.reason
 modal(medal,'<section class="passport64" translate="no"><div class="mentorNote"><strong>'+note+'</strong><p>远征 '+s.campaign+'　独立解盘 '+s.solo+' 个难度</p><p>推理举证 '+s.verified+' 项　跨日掌握 '+s.retained+' 项</p><small>新盘认证 '+s.exams+' 盘。专项举证和课堂验证分别统计。</small></div>'+
  (honours.length?'<p>✦ '+honours.join('　✦ ')+'</p>':'')+
  '<ol>'+list+'</ol>'+makeup+'<details><summary>证明与复测 · '+proof+'</summary><p>在新题选出依据。次日及满七天后再换题验证。看过答案或重试只记练习。</p>'+rows+'</details></section>',[
   [...step,true],['个人成长中心',center66],['对照练习 · 判断依据',()=>judge66(suggest(data).kind)],['毕业报告',graduation],['推理训练室',lab],['五盘过渡训练',foothills],['查看今日训练',()=>classroom.plan()],...(s.task.mode==='diagnostic'?[]:[['3 题摸底',diagnostic]]),...(s.task.mode==='camp'?[]:[['新手训练营',apprentice]]),['过渡训练',crossing],['30 秒规则演示',()=>rulesDemo(modal)],['返回游戏首页',()=>location.assign('./')]])
 for(const b of article.querySelectorAll('[data-retake]'))b.onclick=()=>checkpoint(+b.dataset.retake,passport,true)
 for(const b of article.querySelectorAll('[data-probe]'))b.onclick=()=>testProof(b.dataset.probe,passport)
}
function crossing(){
 const records=data.bridges||{}
 const passed=k=>records[k]?.passed
 const done=i=>data.best[indexOf(2,i)]!=null
 const label=v=>v?'✓ ':'○ '
 const trial=data.trial64
 const tasks=[
  [passed('claim'),'区块 · 找依据、删候选、填数',()=>shortLesson('claim',crossing)],
  [done(0),'过渡盘 A · 区块排除',()=>resume(indexOf(2,0))],
  [passed('pair'),'数对 · 留出两个位置',()=>shortLesson('pair',crossing)],
  [done(8),'过渡盘 B · 显性数对',()=>resume(indexOf(2,8))],
  [data.reasoning?.triple?.proofs?.length,'三数组 · 换盘举证',()=>testProof('triple',crossing)],
  [trial,'反证沙盘 · 假设与撤销',()=>startPractice('trial',null,null,0)]
 ]
 const current=tasks.findIndex(([v])=>!v)
 modal('第 31 关前 · 过渡训练','<div class="mentorNote">先在小局面练习，接着独立解一盘。蓝色空格里的小数字是候选。删去一个候选后，找一找哪一格只剩一个数。<p>已完成 '+tasks.filter(([v])=>v).length+' / 6 · 进度自动保存</p></div>',[
  ...tasks.map(([v,name,fn],i)=>[label(v)+name,fn,current===i]),
  ['分阶段训练与反例',()=>pathway(30)],...(data.best[29]!=null?[['继续第 31 关',()=>resume(30),current<0]]:[]),['回到原局']])
}
function checkpoint(l,advance,retake=false){
 const k=checkpoints[l]
 if(!k||focusMode()&&!retake||data.exams64?.[l]?.kind===k)return advance()
 const next=()=>{if(l===29&&!retake)crossing();else advance()}
 const run=()=>{dialog.close();nextMixed({all:entries(data),back:next,plan:[k],proofOnly:true,results:[],checkpoint:l,retake})}
 modal('第 '+(l+1)+' 关 · 推理考核','<div class="mentorNote"><b>换一盘，自己找一步。</b><p>先选格、选数字，再点出推理依据。填数或排除都可以。用另一种有效方法也会记录。目标为 '+subjects[k]+'，独立证明后获得该项徽章。其他有效解法单独记录。</p>跳过不影响冒险进度，该项标为未验证。</div>',[
  ['接受考核',run,true],['先看条件和反例',()=>pathway(l)],...(l===29?[['过渡训练',crossing]]:[]),[retake?'返回档案':'暂时跳过，继续远征',advance]])
}
function introductionError(i,n){
 rememberCase({i},false,n)
 const conflicts=peers[i].filter(j=>game.a[j]===n)
 const again=()=>{single(i);cellFirst=true;draw()}
 if(!conflicts.length){
  modal('先别急着落笔','<p>只检查有没有重复还不够。看看题目要求的数字在哪些行、列已经出现了，再排除位置。</p>',[['重新观察',again,true],['看规则演示',()=>rulesDemo(modal)]])
  return
 }
 const a=game.a.slice();a[i]=n
 modal('找出重复的 '+n,'<div class="study studyPlay">'+classroom.evidence(a,i,[],[])+'<section><p class="studyTrace" id="duplicate64">金格是刚才想填的位置。点出同行、同列或同宫已经有的 '+n+'。</p></section></div>',[['重新观察',again]])
 for(const b of article.querySelectorAll('[data-square]'))b.onclick=()=>{
  const j=+b.dataset.square
  if(!conflicts.includes(j)){$('#duplicate64').textContent='从金格出发，只看它所在的行、列和宫。';return}
  const shared=units.findIndex(u=>u.includes(i)&&u.includes(j))
  b.classList.add('proof')
  $('#duplicate64').textContent=house(shared)+' 已有 '+n+'。这次没有写入棋盘，回去自己改。'
  const back=article.lastElementChild
  back.className='primary';back.textContent='明白了，我来改'
 }
}

function modal(title,body,actions=[]){
 article.innerHTML='<h2>'+title+'</h2>'+body
 for(const [label,fn,primary] of actions){
  const b=document.createElement('button')
  b.textContent=label
  if(primary)b.className='primary'
  b.onclick=()=>{dialog.close();fn?.()}
  article.append(b)
 }
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const duration=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
let multi=false,focusDigit=0
const group=new Set()
// An initial keyboard cursor is not a request to mark that cell.
let cellFirst=false
let brush=null // null: ordinary input, 0: waiting for a digit, 1–9: paint
function chooseBrush(n){
 if(!health())return victory(false)
 if(brush===n)return setNotes(false)
 single(selected)
 cellFirst=false
 brush=n
 focusDigit=n
 draw()
 if(!n)toast('请选择要连续标记的数字',true)
 else clearBrushPrompt()
}
function paint(i){
 if(!brush)return toast('先选一个辅助标记数字',true)
 if(game.a[i])return toast('只能标记空格')
 if(!(noteMask(game,i)&(1<<brush)))return toast('同行、同列或同宫已有 '+brush)
 selected=i
 enter(brush,'paint')
}
function select(i,extend=false){
 const check=$('#checkHelp')
 if(!check.hidden&&check.dataset.step==='0'){
  const wrong=wrongCell()
  if(wrong>=0&&i!==wrong&&peers[wrong].includes(i)&&game.a[i]===game.a[wrong]){
   check.querySelector('button').click()
   check.querySelector('button').click()
   return
  }
 }
 if(coach)return respond("cell",i)
 if(tutorial&&data.intro===2&&[33,70].includes(i)){
  single(26);draw()
  const j=i===33?24:25
  buttons[j].classList.add('blockedCell')
  $('#firstSteps span').textContent=place(i)+' 已有 9，挡住第 '+(col(i)+1)+' 列。再看另一列，给金格填数。'
  return
 }
 if(brush!==null)return paint(i)
 cellFirst=true
 if(extend||multi){
  if(game.a[i])return toast('多选只标记空格，点「填数」退出')
  if(!multi){
   group.clear()
   if(extend&&!game.a[selected])group.add(selected)
   game.notes=notes=multi=true
  }
  if(group.has(i))group.delete(i)
  else group.add(i)
  selected=group.has(i)?i:[...group].at(-1)??i
 }else selected=i
 focusDigit=game.a[selected]
 draw()
}
function single(i){
 multi=false;group.clear();selected=i;focusDigit=game.a[i]
}
const buttons=cells.map(i=>{
 const b=document.createElement('button')
 b.onclick=e=>select(i,e.shiftKey||e.ctrlKey||e.metaKey)
 $('#board').append(b);return b
})
function digitFirst(){
 return brush!==null||(!multi&&(!cellFirst||game.a[selected]!==0))
}
$('#brush').onclick=()=>brush===null?chooseBrush(0):setNotes(false)
const quickKeys=digits.map(n=>{
 const b=document.createElement('button')
 b.textContent=n
 b.onclick=()=>digitFirst()?chooseBrush(n):enter(n,'manual')
 $('#quickMarks').append(b)
 return b
})
const keys=digits.map(n=>{
 const b=document.createElement('button')
 let timer,held=false
 b.onpointerdown=e=>{
  held=false
  if(e.button!==0)return
  timer=setTimeout(()=>{held=true;enter(n,'manual')},460)
 }
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(timer)
 b.oncontextmenu=e=>e.preventDefault()
 b.onclick=e=>{
  if(!held||e.detail===0)enter(n,e.shiftKey?'manual':'normal')
  held=false
 }
 $('#pad').append(b);return b
})
const tierNames=['简单','中等','困难','专家','魔鬼']
const tierCopy=[
 '用最后一格和唯一候选数就能完成。',
 '需要观察同一个数字在区域中的唯一位置。',
 '尝试区块排除、显性数对或三数组。',
 '组合使用多种技巧，包括 X-Wing 或 XY-Wing。',
 '至少三类排除技巧，包含翼形技巧，部分题需反证。'
]
const perTier=challenges[0].length
const offset=levels.length
const numberOf=l=>(l-offset)%perTier
const tierOf=l=>Math.floor((l-offset)/perTier)
const indexOf=(t,i)=>offset+t*perTier+i
function stageLabel(){
 if(gridId!==null){
  $('#stage').textContent=game.boost?t('强化训练','Practice','強化練習'):realmTitle(gridId)
  $('#difficulty').textContent=game.boost?gridLabel(game.tier):gridId>=30?'◆ '+(gridId+1):gridLabel(gridId)
  $('#difficulty').dataset.tone=4
  $('#difficulty').disabled=false
  return
 }
 const trip=activeTrail(data)
 $('#stage').textContent=trip?'◆ '+trailName(trip.id):free?'自由挑战 #'+(numberOf(level)+1):(world+1)+'-'+(level%10+1)+' '+worlds[world]
 $('#difficulty').textContent=free?tierNames[world]:ranks[world]
 $('#difficulty').dataset.tone=world
 $('#difficulty').disabled=false
}
function resume(l){
 dialog.close()
 load(l)
 if(!health())victory(false)
}
function miniature(puzzle,g){
 const values=g?.a||puzzle
 return '<span class="mini" aria-hidden="true">'+cells.map(i=>'<span class="'+(puzzle[i]==='0'?'added':'')+'">'+(Number(values[i])||'')+'</span>').join('')+'</span>'
}
function catalog(t=free?world:data.lastTier??0,page){
 const size=12
 const last=data.visited?.[t]??0
 page??=Math.floor(last/size)
 const pages=Math.ceil(perTier/size)
 const pool=challenges[t]
 const first=page*size
 const left=pool.map((_,i)=>indexOf(t,i)).filter(l=>data.best[l]==null)
 const untouched=left.filter(l=>!data.games[l])
 const options=untouched.length?untouched:left
 const tabs=tierNames.map((name,j)=>{
  const done=challenges[j].filter((_,i)=>data.best[indexOf(j,i)]!=null).length
  return `<button data-tier="${j}" aria-pressed="${j===t}">${name}<span>${done} / ${perTier}</span></button>`
 }).join('')
 const tiles=pool.slice(first,first+size).map(([puzzle,types,hidden,count],j)=>{
  const i=j+first,l=indexOf(t,i),g=data.games[l],best=data.best[l]
  const ongoing=g?.a.includes(0)||g?.a.some((d,k)=>d!==0&&peers[k].some(p=>g.a[p]===d))
  const state=ongoing?'继续 '+duration(g.seconds):best!=null?'✓ '+duration(best):'未开始'
  const desc=types.length?types.map(k=>techniques[k][0]).join('、')+' · '+count+' 步排除':hidden?'唯一位置':'唯一候选数'
  return `<button data-puzzle="${l}" class="tile ${level===l?'current':''} ${ongoing?'ongoing':best!=null?'cleared':''}" title="${desc}" aria-label="${tierNames[t]}第${i+1}题 ${state}">
   <span class="tileLabel"><b>#${i+1}</b><span>${state}</span></span>${miniature(puzzle,g)}
  </button>`
 }).join('')
 modal('自由挑战',`<section class="catalog">
 <div class="tabs">${tabs}</div>
 <p>${tierCopy[t]}</p>
 <div class="tiles">${tiles}</div>
 <div class="paging"><button id="prevPage" aria-label="上一页" ${page===0?'disabled':''}>‹</button><b>${page+1} / ${pages}</b><button id="nextPage" aria-label="下一页" ${page===pages-1?'disabled':''}>›</button>
 <button id="randomPuzzle" class="primary">${untouched.length?'随机新题':left.length?'随机续玩':'随机重玩'}</button></div>
 <button id="campaign">返回远征 · 第 ${(data.campaign??0)+1} 关</button></section>`)
 article.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>catalog(+b.dataset.tier))
 article.querySelectorAll('[data-puzzle]').forEach(b=>b.onclick=()=>resume(+b.dataset.puzzle))
 $('#prevPage').onclick=()=>catalog(t,page-1)
 $('#nextPage').onclick=()=>catalog(t,page+1)
 $('#randomPuzzle').onclick=()=>resume(options.length?options[Math.floor(Math.random()*options.length)]:indexOf(t,Math.floor(Math.random()*perTier)))
 $('#campaign').onclick=()=>resume(data.campaign??0)
}
$('#challenge').onclick=()=>catalog()
$('#difficulty').onclick=()=>gridId===null?catalog():map()
function load(l,reset=false,trip=activeTrail(data,l)){
 gridId=null
 if(/^#(grid|boost)\//.test(location.hash))history.replaceState(null,'',location.pathname)
 data.expedition.active=trip?.id??null
 if(coach)closeLesson()
 data.level=level=l
 delete data.realmResume
 free=l>=offset
 world=free?tierOf(l):Math.floor(l/10)
 if(free){
  data.lastTier=world
  data.visited??={}
  data.visited[world]=numberOf(l)
 }else data.campaign=l
 const puzzle=free?challenges[world][numberOf(l)][0]:levels[l]
 start=[...puzzle].map(Number);answer=solve(start,1)[0]
 full=start.filter(n=>!n).length
 if(reset&&l===0&&!data.hideTrail&&data.intro!=='skip')data.intro=0
 if(!data.hideTrail&&!free&&l!==data.trailLevel){data.showTools=false;data.trailLevel=l}
 if(reset||!data.games[l])data.games[l]={a:start.slice(),marks:Array(81).fill(0),history:[],seconds:0,hints:0,errors:0}
 game=data.games[l]
 if(game.guideMode==='cert')game.auto=false
 prepare(l,reset)
 const k=bridgeKind(l)
 if(!reset&&[30,35,37,40].includes(l)&&!game.introduced&&!game.log.length&&!focusMode()&&!data.hideTrail&&!data.trail64.legacy.includes(l)&&(!launch||launch==='campaign')){
  game.introduced=true;save()
  const k=({30:'triple',35:'fish',37:'wing',40:'trial'})[l]
  modal('第 '+(l+1)+' 关 · '+subjects[k],'<div class="mentorNote">'+techniques[k][1]+'<p>先看条件，再辨认一个反例。跟练保留主线进度。</p></div>',[
   ...(l===30?[['过渡训练',crossing]]:[]),
   [k==='trial'?'进入反证沙盘':advanced.includes(k)?'图解与反例':'条件与反例',()=>k==='trial'?startPractice(k,null,null,0):advanced.includes(k)?warmup(k,modal,()=>{},'回到主线',()=>classroom.preview(k)):pathway(l),true],
   ['换盘独立验证',()=>testProof(k,()=>{})],['自己试试']])
 }
 if(!reset&&[20,25].includes(l)&&!game.introduced&&!game.log.length&&!focusMode()&&!data.hideTrail&&!data.bridges?.[k]?.passed&&!data.reasoning?.[k]?.proofs?.length&&(!launch||launch==='campaign')){
  game.introduced=true;save()
  shortLesson(k)
 }
}
function generateStation(id,campaign,boost=false){
 const target=boost?weakSkill(data)?.id:tier(data,id)
 if(target==null)return map({realm:id})
 const recent=Array.isArray(campaign.recent)?campaign.recent.filter(v=>v?.key).slice(-80):[]
 const previous=campaign.games[boost?'boost':id]?.puzzle??grids[id]
 const back=()=>map({realm:id})
 let worker,timer,stopped=false
 function stop(){
  stopped=true
  clearTimeout(timer)
  worker?.terminate()
  dialog.removeEventListener('close',cancel)
 }
 function cancel(){if(!dialog.open)stop()}
 function ready(result){
  if(stopped)return
  stop()
  if(!dialog.open)return
  if(!result)return modal(t('未生成合格新题','No verified puzzle','新しい問題を作成できませんでした'),'',[
   [t('重试','Retry','再試行'),()=>startGrid(id,boost?'boost':'new'),true],['返回地图',back]])
  const {key,source,puzzle}=result
  campaign.recent=[...recent.slice(-79),{key,source}]
  playGrid(id,campaign,puzzle,{boost,tier:target,required:result.required})
 }
 async function local(){
  worker?.terminate()
  try{
   const [{generateGrid},{default:bank}]=await Promise.all([import('./realm-generator.js'),import('./realm-seeds.js')])
   if(!stopped)ready(generateGrid(target,bank,recent,previous))
  }catch{ready()}
 }
 modal(realmTitle(id),'<p translate="no">'+t('正在生成新题，检查唯一解和必需技巧…','Generating a puzzle and checking uniqueness and required skills…','問題を生成し、唯一解と必要な技を確認中…')+'</p>',[['取消',()=>{stop();back()}]])
 dialog.addEventListener('close',cancel)
 timer=setTimeout(()=>ready(),15000)
 try{
  worker=new Worker(new URL('./realm-worker.js',import.meta.url),{type:'module'})
  worker.onmessage=e=>ready(e.data)
  worker.onerror=e=>{e.preventDefault();local()}
  worker.postMessage({id:target,recent,previous})
 }catch{local()}
}
function startGrid(id,mode='resume'){
 const p=campaignProgress(data)
 if(!p.open||!Number.isInteger(id)||id<0||id>p.front)return map({realm:'front'})
 data.realms??={}
 const campaign=data.realms.campaign??={}
 campaign.games??={}
 const boost=mode==='boost'||mode==='retryBoost'
 const saved=campaign.games[boost?'boost':id]
 if(boost){
  if(!saved||(!saved.a.includes(0)&&mode!=='retryBoost'))return generateStation(id,campaign,true)
  id=saved.home
 }
 if(mode==='replace'&&saved?.a.includes(0)){
  return modal(realmTitle(id),'<p translate="no">'+t('换题会替换本站未完成的棋盘和笔记，保留通关星级和最佳纪录。','Replace this unfinished puzzle and its notes? Stars and best times are kept.','途中の盤面とメモを置き換えます。星とベストタイムは残ります。')+'</p>',[
   [t('继续原题','Resume','元の問題'),()=>startGrid(id),true],[t('确认换题','Replace','変更する'),()=>startGrid(id,'new')]])
 }
 if(!saved||mode==='new'||mode==='replace')return generateStation(id,campaign)
 playGrid(id,campaign,mode==='restart'||mode==='retryBoost'?saved.puzzle??grids[id]:null,{boost,tier:saved.tier??id,repeated:true})
}
function playGrid(id,campaign,puzzle,meta){
 dialog.close()
 if(coach)closeLesson()
 gridId=id
 data.realmResume={id,boost:!!meta.boost}
 free=false
 // Reuse one of the five battle scenes, never its save slot or reward ledger.
 level=id+10;world=Math.floor(level/10)
 // Pre-generator saves retain their exact published givens.
 const games=campaign.games,slot=meta.boost?'boost':id
 start=Array.from(puzzle??games[slot].puzzle??grids[id],Number);answer=solve(start,1)[0]
 full=start.filter(n=>!n).length
 if(puzzle)games[slot]={...meta,home:id,puzzle,a:start.slice(),marks:Array(81).fill(0),history:[],seconds:0,hints:0,errors:0,auto:true}
 game=games[slot]
 history.replaceState(null,'',(game.boost?'#boost/':'#grid/')+id)
 prepare(level,!!puzzle)
 if(!health())victory(false)
 else if(!data.lens65&&game.auto&&!focusMode()){
  data.lens65=true;save()
  modal('小数字太多时','<div class="mentorNote">点「放大候选」查看选中格。用「筛选」只突出一个数字，清除筛选可恢复全部。筛选不会删除笔记。</div>',[['我知道了',null,true],['试试筛选',filterMenu]])
 }
}
function topOfGame(){
 if(innerWidth<=600)requestAnimationFrame(()=>window.scrollTo(0,0))
}
function prepare(l,reset){
 lens=0
 $('#toast').style.opacity=0
 topOfGame()
 boardMatch=gridId===null&&health()?openMatch({type:'board',l,board:game.a.join(''),reset}):null
 game.excluded??=Array(81).fill(0)
 initializeLog(game,start)
 game.redo??=[]
 game.auto??=false
 brush=null;cellFirst=false;observing=null
 single(Math.max(0,game.a.indexOf(0)))
 notes=!!game.notes
 stageLabel()
 $('#name').innerHTML='<em>Lv.'+(gridId!==null?51+gridId:free?world*10+l%10+1:l+1)+'</em>'+monsters[l%10]+'史莱姆'
 battle.dress(wardrobeState(data).equipped)
 battle.accompany(collection(data).active)
 battle.reset()
 draw()
 if(tutorial?.focus!=null){single(tutorial.focus);draw()}
 save()
}
// Combat reflects filled cells only. Keep the solution private until validation.
function visibleBoard(){
 return game.a.map(n=>n||-1)
}
function health(){return game.a.filter((n,i)=>n!==answer[i]).length}
let lens=0
function filterMenu(){
 modal('只看一种候选','<div class="study"><p>仅改变显示，不删除笔记。</p><div class="studyPad">'+digits.map(n=>'<button data-lens="'+n+'">'+n+'</button>').join('')+'</div></div>',[['全部候选',()=>{lens=0;draw()}]])
 for(const b of article.querySelectorAll('[data-lens]'))b.onclick=()=>{lens=+b.dataset.lens;dialog.close();draw()}
}
const filter65=document.createElement('button')
filter65.id='filter65';filter65.onclick=filterMenu
$('#zoomCell').after(filter65)
function draw(){
 const {a}=game
 filter65.hidden=!game.auto||assistance()==='cert'
 filter65.textContent=lens?'只看 '+lens:'筛选'
 $('time').textContent=duration(game.seconds)
 $('#coins strong').textContent=data.coins
 const painting=brush!==null
 const first=digitFirst()
 $('#quickMarks').classList.toggle('painting',painting)
 $('#brush').textContent=brush?'连标 '+brush:'连标'
 for(const [id,on] of Object.entries({pen:!painting&&!notes,note:!painting&&notes,brush:painting,multi,auto:game.auto})){
  $('#'+id).setAttribute('aria-pressed',String(on))
 }
 $('#note span').textContent=game.auto?(gridId!==null&&innerWidth<480?t('改候选','Edit','候補編集'):'改候选'):'标记'
 $('#note').title=game.auto?'数字键排除或恢复自动候选 (N)':'数字键添加或移除手写标记 (N)'
 $('#multi').textContent=multi?'多选 '+group.size:'多选'
 $('#undo').disabled=!game.history.length||!health()
 $('#redo').disabled=!game.redo.length||!health()
 battle.sync(level,a,visibleBoard(),world,!health())
 $('#checkBoard').hidden=a.includes(0)||!health()
 const left=a.filter(n=>!n).length
 $('#hp').textContent=left+' / '+full
 $('.track div').style.width=left/full*100+'%'
 const targets=multi?[...group]:[selected]
 const shown=cells.map(i=>visible(game,i))
 const masks=targets.map(i=>noteMask(game,i))
 buttons.forEach((b,i)=>{
  const n=a[i],active=!chooseFirst()&&!painting&&targets.includes(i)
  b.tabIndex=i===selected?0:-1
  b.className=[!start[i]?'mine':'',!chooseFirst()&&!painting&&!multi&&data.highlight&&peers[selected]?.includes(i)?'peer':'',n&&n===focusDigit?'same':'',active?'active':''].join(' ')
  if(brush&&noteMask(game,i)&(1<<brush)){
   b.classList.add(shown[i]&game.marks[i]&(1<<brush)?'painted':'paintTarget')
  }
  b.style.backgroundColor=active?data.skin?colors[data.skin]:'var(--focus, #85caff)':''
  const list=digits.filter(d=>shown[i]&(1<<d))
  b.setAttribute('aria-pressed',String(active))
  b.setAttribute('aria-label',`第${row(i)+1}行第${col(i)+1}列 ${n||(list.length?'候选 '+list.join('、'):'空白')}${start[i]?' 题目':''}`)
  const manual=digits.filter(d=>shown[i]&game.marks[i]&(1<<d))
  if(manual.length)b.setAttribute('aria-label',b.getAttribute('aria-label')+' 手写标记 '+manual.join('、'))
  b.innerHTML=n||(!shown[i]?'':'<span class="notes">'+digits.map(d=>{
   if(!list.includes(d)||game.auto&&lens&&d!==lens)return '<span></span>'
   const style=manual.includes(d)?'written':''
   return '<span class="'+style+(d===focusDigit?' match':'')+'">'+d+'</span>'
  }).join('')+'</span>')
 })
 tutorial=firstSteps(data,game,level===0&&gridId===null&&assistance()==='guided'&&!focusMode()&&health(),single,save,draw)
 drawTrail()
 for(const b of buttons){
  const tag=b.classList.contains('firstTarget')?'目标':b.classList.contains('firstClue')?'依据':b.classList.contains('firstArea')?'观察区':''
  if(tag)b.setAttribute('aria-label',b.getAttribute('aria-label')+' '+tag)
 }
 if(free)$('#stage').textContent=(assistance()==='cert'?'独立认证':'自由挑战')+' #'+(numberOf(level)+1)
 $('#settings').title='本局引导 · '+modes[assistance()]
 $('#hint').title=assistance()==='cert'?'独立认证中 · 求助需先退出':'分步提示'
 $('#checkHelp').hidden=true
 if(document.activeElement?.parentNode===$('#board')&&!multi&&!painting)buttons[selected].focus({preventScroll:true})
 keys.forEach((b,i)=>{
  const d=i+1
  const count=Math.max(0,9-a.filter(n=>n===d).length)
  const valid=targets.filter((_,j)=>masks[j]&(1<<d))
  const quick=quickKeys[i]
  const markedCount=valid.filter(j=>shown[j]&game.marks[j]&(1<<d)).length
  const pressed=markedCount===0?'false':markedCount===valid.length?'true':'mixed'
  quick.setAttribute('aria-pressed',first?String(d===brush):pressed)
  quick.setAttribute('aria-label','手写标记 '+d)
  quick.classList.toggle('unavailable',!first&&!valid.length)
  quick.title=first?(d===brush?'结束连标':'连续标记 '+d):!valid.length?(a[selected]?'请选择空格':'行、列或宫内已有 '+d):pressed==='true'?'取消标记 '+d:'标记 '+d
  const marked=valid.length&&valid.every(j=>shown[j]&(1<<d))
  b.disabled=false
  b.className=painting?(d===brush?'marked':''):[count||assistance()==='cert'?'':'used',notes&&!valid.length?'blocked':'',marked?'marked':'',focusDigit===d?'focused':''].join(' ')
  b.setAttribute('aria-label',painting?'连标数字 '+d:d+(marked?' 已标记':'')+(notes&&!valid.length?' 不可标记':''))
  b.innerHTML=d+(data.counts&&assistance()!=='cert'?'<span>'+count+'</span>':'')
 })
}
function record(prev,lesson){
 const i=prev.selected
 const guided=tutorial&&(tutorial.focus==null?units[20].includes(i):tutorial.focus===i)||cue?.m&&(cue.m.i===i||assistance()==='region'&&cue.area?.includes(i))
 if(guided&&game.a[i]!==prev.a[i]&&game.a[i]){
  if(tutorial&&data.intro===3)prev.goal={k:20,n:7}
  else if(cue?.m?.k!=null)prev.goal={k:cue.m.k,n:cue.m.n}
  game.assisted=true
 }
 logMove(game,prev,answer,lesson)
 if(!lesson&&prev.event&&prev.event[2]==null){
  if(guided&&prev.event[0][1])prev.event[2]=observing?'s':'intro'
  else if(prev.auto)prev.event[2]='auto'
 }
 try{if(game.a.includes(0)||!health())battle.hit(prev,game,visibleBoard());else battle.reset()}catch(error){console.warn("Battle effect skipped",error)}
 game.history.push(prev)
 if(game.history.length>100)game.history.shift()
 game.redo=[]
}
function enter(n,mode='normal',lesson){
 if(coach)return respond('digit',n)
 if(!health())return victory(false)
 if(tutorial&&n&&!lesson){
  const expected=[16,36,26,25][data.intro]
  if(data.intro===3&&(!cellFirst||![24,25].includes(selected)))return toast('先点右上宫的一个空格。')
  if(data.intro<3&&selected!==expected){single(expected);draw();return toast('先试试金格。')}
  if(n!==answer[selected]||selected!==expected){
   game.introRetries=(game.introRetries||0)+1
   game.assisted=true;save()
   if(data.intro===3&&n!==7&&!peers[selected].some(j=>game.a[j]===n))return toast('这次先找 7，看看哪一列还没有 7。')
   return introductionError(selected,n)
  }
 }
 if(chooseFirst()&&!lesson)return toast(t('先点右上宫的一个空格。','Select a blank in the top right box.','右上の枠の空きマスを選びます。'))
 if(brush!==null&&mode!=='paint'){
  if(n)return chooseBrush(n)
  return setNotes(false)
 }
 const i=selected
 const {a}=game
 const prev=capture(game,i)
 const targets=multi?[...group]:[i]
 if(!targets.length)return toast('先选中要标记的空格')
 const manual=mode==='manual'||mode==='paint'
 if(n&&(manual||(notes&&mode!=='fill'))){
  if(!toggle(game,targets,n,manual))return toast(a[i]?'请选择空格':'同行、同列或同宫已有 '+n)
  focusDigit=n
 }else if(!n&&!a[i]){
  if(!targets.some(j=>visible(game,j)))return toast('没有可擦除的笔记')
  for(const j of targets){
   if(game.auto)game.excluded[j]|=allowed(a,j)
   else game.marks[j]=0
  }
  focusDigit=0
 }else{
  if(start[i])return toast('请选择空格或自己填写的数字')
  if(a[i]===n)return
  boardMatch?.send({op:'fill',i,n})
  a[i]=n;focusDigit=n
  if(n&&n!==answer[i]){
   if(tutorial)prev.intro=data.intro
   rememberCase({i},false,n)
   miss(game,i);game.errors++;game.pendingPenalty=(game.pendingPenalty||0)+10
  }
 }
 record(prev,lesson)
 if(a[i]!==prev.a[i])observing=null
 if(n&&a[i]!==prev.a[i]&&tutorial){
  prev.intro=data.intro
  if(a[i]===answer[i])tutorial.placed(i)
  if(data.intro===4&&[16,36,26,25].every(j=>a[j]===answer[j]))data.first64=true
  if(data.intro===3)cellFirst=false
  if(data.intro===4)toast(t('四步完成。点「自己试」，找下一格。','Continue on your own. Tap Hint for reasoning.','ここからは自力で。困ったらヒントを使いましょう。'))
 }
 draw();save()
 if(!health())victory(true)
}
function gridPlan(a,excluded){
 const move=nextRealmMove(a,excluded)
 if(!move)return
 if(advanced.includes(move.kind))return gridLesson(move)
 return {move,steps:frames(a,move),global:true}
}
function gridVictory(fresh){
 const id=gridId
 if(fresh){
  assess(data,game.boost?game.tier:id,game)
  if(!game.boost)finishGrid(data,id,game)
  game.history=[];game.redo=[]
  save(false,true)
 }
 const best=data.realms.campaign.best?.[id]??game.seconds
 const replay=()=>{
  const list=reconstruct(start,answer,reportFor(game),gridPlan)
  if(list.length)playStep({list,grid:true},0)
 }
 const actions=[[t('返回地图','Map','地図へ'),()=>map({realm:id,seal:!game.boost&&id%10===9})],
  ['通关复盘',replay],[t('同关新题','New puzzle','同じ地点の新問'),()=>startGrid(id,'new'),true],[t('重玩原题','Replay this puzzle','同じ問題を再挑戦'),()=>startGrid(id,'restart')]]
 if(game.boost)actions.splice(2)
 const next=weakSkill(data)
 if(next||data.realms.campaign.games.boost?.a.includes(0))actions.push([t('强化训练','Practice','強化練習')+' · '+gridLabel(data.realms.campaign.games.boost?.a.includes(0)?data.realms.campaign.games.boost.tier:next.id),()=>startGrid(id,'boost'),true])
 if(!game.boost&&[9,14,19,25,29,39].includes(id))actions.unshift(['换盘举证 · 九域盲测',()=>classroom.plan(),true])
 if(!game.boost&&id<39)actions.unshift(['挑战下一关',()=>startGrid(id+1,data.realms.campaign.games?.[id+1]?.a.includes(0)?'resume':'new'),true])
 const a=game.assessment
 const summary=a?t('整盘成绩不计作技巧证明。','Proofs are separate from clears.','技法の証明は別に記録。')+'<br>'+t('实耗','Active time','実時間')+' '+duration(a.seconds)+' · '+t('连续无提示通关','Solo streak','連続自力クリア')+'<br>'+a.progress.map(([k,n])=>technique(k)+' '+n+'/2').join(' · '):game.repeated?t('重玩不计入掌握度','Replays do not count toward mastery','再挑戦は習熟度の対象外'):''
 modal((game.boost?gridLabel(game.tier):realmTitle(id))+' · '+t('整盘通关','Puzzle cleared','クリア'),
  '<p class="atlasMedal" translate="no">'+stamp(5+Math.floor(id/10))+(game.hints||game.errors?t('完成挑战','Cleared','クリア'):t('★ 本盘未使用游戏提示','★ Solo clear · no hints','★ 自力クリア'))+'</p>'+
  '<p>用时 '+duration(game.seconds)+'　错误 '+game.errors+'　提示 '+game.hints+'</p>'+(game.boost?'':'<p>最佳纪录 '+duration(best)+'</p>')+'<p translate="no">'+summary+'</p>',actions)
 if(fresh)battle.finish()
}
function victory(fresh){
 if(fresh&&game.pendingPenalty){
  game.seconds+=game.pendingPenalty
  delete game.pendingPenalty
 }
 if(gridId!==null)return gridVictory(fresh)
 const trip=activeTrail(data)
 const first=data.best[level]==null
 const team=fresh?collection(data):null
 const prior=fresh&&first&&!focusMode()&&!$('#lobby').hidden?settlement(data):null
 const previousGear=prior&&wardrobeState(data)
 const reward=free?(world+1)*10:level%10===9?50:10
 if(fresh){
  const independent=!game.errors&&!game.hints&&!game.assisted&&!game.auto&&!game.withdrawn&&game.log.length&&!game.origin&&game.log.every(e=>e[2]==null)
  finishBoard(data,game,!!independent)
  if(independent){
   data.soloBoards??={}
   data.soloBoards[world]=true
   if(assistance()==='cert')(data.certificates??={})[level]={tier:world,at:Date.now()}
  }
  game.history=[]
  collect(data,level,reportFor(game),readReport)
  data.lastReview=level
  game.log=[]
  delete game.origin
  delete game.seen
  delete game.misses
  if(first)data.coins+=reward
  data.best[level]=Math.min(game.seconds,data.best[level]??Infinity)
  if(trip)recordTrail(data,trip)
  if(team.active){
   const next=changeCompanion(data,team.active.id,'trip',level)
   if(next)data.companions=next.companions
   battle.accompany(collection(data).active)
  }
  save(false,true);draw()
 }
 const medal=!free&&first&&fresh&&level%10===9?
  `<div class="atlasMedal">${stamp(world)}<b>获得「${seals[world]}印章」</b>${level===49?'五境远征完成':'已解锁'+worlds[world+1]}</div>`:''
 const remaining=free?challenges[world].map((_,i)=>indexOf(world,(numberOf(level)+i+1)%perTier)).find(l=>data.best[l]==null):null
 const actions=free?[
  ...(remaining!=null?[['同难度下一题',()=>resume(remaining),true]]:[]),
  ['自由选题',()=>catalog(),remaining==null]
 ]:[[level===49?'查看远征地图':'挑战下一关',()=>level===49?map():checkpoint(level,()=>load(level+1)),true]]
 if(level===49)actions.unshift([t('前往黄金沙海','Sail to Golden Dunes','黄金の砂海へ'),()=>map({realm:0}),true])
 if(!free&&[2,5,9,14,19,24,29,34,39,44].includes(level))actions.unshift([level===29?'第 31 关前 · 过渡训练':'下一阶段 · '+segment(level+1).title,()=>level===29?crossing():pathway(level+1),true])
 if(free&&[indexOf(2,0),indexOf(2,8)].includes(level))actions.unshift(['回到过渡训练',crossing,true])
 const fork=!free&&[0,4].includes(level%10)
 if(trip){
  const main=levels.findIndex((_,i)=>data.best[i]==null)
  if(main>=0)actions.unshift([t('继续主线','Resume main quest','本編に戻る'),()=>resume(main)])
 }
 if(fork)actions.unshift([t('探索岔路','Explore fork','分岐を探る'),()=>map({j:world,fork:level%10}),true])
 if(trip)actions.unshift([t('返回支线','Return to trail','分岐へ戻る'),()=>map({j:trip.j,route:trip}),true])
 const discovery=trip?story(trip.id):fork?t('雾中出现两条小径，随时可以回来探索。','Two trails appeared in the mist. You can explore them anytime.','霧の中に道が二本。いつでも戻って探索できます。'):''
 let loot=''
 if(prior){
  const current=settlement(data)
  const earned=current.stock.map((n,i)=>'+'+(n-prior.stock[i]))
  const ready=sites.some((_,i)=>project(current,i).ready)
  const link=ready?t('回营建造','Build at camp','キャンプで建設'):t('查看营地','View camp','キャンプを見る')
  loot='<div class="haul" translate="no">'+materials(earned)+'</div>'
  actions.push([link,()=>location.assign('./#build')])
  const drops=wardrobeState(data).sets.flat().filter(g=>g.owned&&!previousGear.sets[g.id][g.slot].owned)
  if(drops.length){
   const {id,slot}=drops[0]
   const names=drops.map(g=>items[g.id][g.slot]).join(' · ')
   loot+='<a class="gearReward" translate="no" href="./#wardrobe/'+id+'/'+slot+'"><span>✦ '+t('新装备','New gear','新装備')+' · '+names+'</span><b>'+wardrobeName+' ›</b></a>'
  }
 }
 if(fresh&&!focusMode()&&!$('#lobby').hidden){
  const now=collection(data)
  const newPets=now.roster.filter(p=>p.found&&!team.roster[p.id].found)
  const pet=now.active
  const messages=[]
  if(first)messages.push('✦ '+fruit+' +'+berriesFor(level))
  for(const p of newPets)messages.push(t('新伙伴','New friend','新しい仲間')+' · '+friends[p.id][0])
  if(pet){
   messages.push(friends[pet.id][0]+' · '+friends[pet.id][1]+' ✦')
   if(team.active&&pet.trips.length>team.active.trips.length)messages.push(bondLabel+' '+pet.trips.length+'/6 '+'♥'.repeat(pet.bond))
  }
  if(messages.length)loot+='<a class="palReward" translate="no" href="./#companions'+(newPets.length?'/'+newPets[0].id:'')+'"><span>'+messages.join('　')+'</span><b>'+albumName+' ›</b></a>'
 }
 const recent=game.lastLesson
 const barriers=Object.values(game.obstacles||{})
 const frequent=kinds.map(k=>[k,barriers.filter(v=>v===k).length]).sort((a,b)=>b[1]-a[1])[0]
 if(frequent[1]&&fresh){data.lastBarrier={kind:frequent[0],count:frequent[1],at:Date.now()};save()}
 if(frequent[1]&&frequent[0]!==recent)actions.unshift(['常见卡点 · '+skillName(frequent[0])+' × '+frequent[1],()=>startPractice(frequent[0])])
 const practice=game.errors?null:kinds.includes(recent)?recent:!free&&level===29?'claim':null
 const review=!!(game.errors||game.hints)
 const [advice,follow]=!free&&(!practice||level===29)?recommendStep(level):
  practice?[t('练一练','Practice','練習')+' · '+skillName(practice),()=>startPractice(practice)]:
  game.guideMode==='cert'?['证明一步 · '+ranks[world],()=>testProof(['last','hidden','pair','fish','trial'][world],()=>classroom.plan())]:
  [classroom.recommendation(),classroom.recommended]
 const bossVictory=t('击败了','Defeated ','撃破 · ')+(bosses[world][0])+'！'
 modal(assistance()==='cert'&&!data.certificates?.[level]?'整盘已完成 · 本次未获认证':free?tierNames[world]+' #'+(numberOf(level)+1)+' 挑战成功！':level===49?t('五境远征完成','Five realms cleared','五つのエリアを制覇！'):focusMode()?'挑战成功！':level%10===9?bossVictory:'击败了'+monsters[level%10]+'史莱姆！',
 (game.guideMode==='cert'?'<p>'+ (data.certificates?.[level]?'✓ 陌生整盘独立认证通过 · 单项技巧另行验证':'本盘为练习记录，查看首次误填后可换新盘认证。')+'</p>':'')+(discovery?'<p class="atlasMedal" translate="no">◆ '+discovery+'</p>':'')+medal+`<p>用时 ${duration(game.seconds)}　错误 ${game.errors}　提示 ${game.hints}</p><p>最佳纪录 ${duration(data.best[level])}</p>`+(fresh&&first?'<p><i></i> 首通奖励 +'+reward+' 金币</p>':'')+loot,
 [...actions,...(!free&&level<49?[['查看远征地图',map]]:[]),...(review||practice?[[classroom.recommendation(),classroom.recommended]]:[]),...(!review||practice?[['通关复盘',()=>openReview(level)]]:[]),['再玩一次',()=>load(level,true)]])
 if(fresh)battle.finish()
 const insight=document.createElement('button')
 insight.className='primary'
 insight.id='firstAdvice'
 insight.textContent=review&&!practice?t('回看这局的推理','Review this grid','解き方を復習'):advice
 insight.onclick=review&&!practice?()=>openReview(level):()=>{dialog.close();if((practice==='claim'||practice==='point')&&level!==29)warmup(practice,modal,follow);else follow()}
 if(!free&&!focusMode()&&checkpoints[level]&&data.exams64?.[level]?.kind!==checkpoints[level]){
  insight.textContent='换盘考核 · '+subjects[checkpoints[level]]
  insight.onclick=()=>checkpoint(level,()=>level===49?map():resume(level+1))
 }
 if(free&&[indexOf(2,0),indexOf(2,8)].includes(level)){
  insight.textContent='继续过渡训练';insight.onclick=crossing
 }
 if(game.errors&&data.reports[level]?.incidents?.length){
  insight.textContent='回到首次误填 · 找出原因'
  insight.onclick=()=>faultView(level,data.reports[level])
 }
 article.querySelector('h2').after(insight)
 if(!focusMode()){
  const topic=Object.hasOwn(subjects,practice)?practice:checkpoints[level]||suggest(data).kind
  const challenge=document.createElement('button')
  challenge.id='decision66'
  challenge.textContent='判断依据 · '+subjects[topic]+' ›'
  challenge.onclick=()=>{dialog.close();judge66(topic)}
  insight.after(challenge)
  if(first&&fresh&&!player&&level===0){
   const account=document.createElement('a')
   account.className='register66'
   account.href='account.html#register'
   account.textContent='首关完成！注册后可跨设备继续，也可以继续做游客。'
   challenge.after(account)
  }
 }
 if(!free&&!focusMode()&&level%5===4){
  const gaps=pendingTests(data).filter(l=>+l<=level)
  const report=document.createElement('button')
  report.textContent='远征 '+mentor(data).campaign+' · '+(gaps.length?'待验证 '+gaps.length+' 项 · '+subjects[checkpoints[gaps[0]]]:'查看推理进度')
  report.onclick=passport
  insight.after(report)
 }
 const rewards=article.querySelectorAll('.haul,.gearReward,.palReward')
 if(rewards.length){
  const box=document.createElement('details')
  box.innerHTML='<summary>'+t('查看战利品','View rewards','報酬を見る')+'</summary>'
  rewards[0].before(box);box.append(...rewards)
 }
}
function reviewDrill(l,focus){
 dialog.close()
 if(coach)closeLesson()
 const round=[]
 round.focus=focus
 round.reviewLevel=l
 startPractice(focus[0],round)
}
function readReport(l,report){
 if(l===wholeLevel)return wholeReport(report)
 const puzzle=l>=offset?challenges[tierOf(l)][numberOf(l)][0]:levels[l]
 const initial=[...puzzle].map(Number)
 return report?reconstruct(initial,solve(initial,1)[0],report):referenceSteps(initial)
}
function levelName(l){
 if(l===wholeLevel)return "整盘混合"
 return l>=offset?tierNames[tierOf(l)]+' #'+(numberOf(l)+1):'远征第 '+(l+1)+' 关'
}
function lab(){
 modal('推理训练室','<div class="mentorNote">从判断依据开始，再到陌生盘自己选格。<p>判断题独立答对 '+(data.clean65||0)+' / '+(data.judge65||0)+'　混合盲证 '+(data.blindGrids?.length||0)+' 盘</p></div>',[
  ['自主找下一步 · 5 题',()=>startMixed(entries(data),lab),true],
  ['判断推理与反例',()=>judgeLab(data,modal,save,lab)],
  ['高手训练 · 综合盲测',expertLab],
  ['五盘过渡训练',foothills],['我的推理片段',openCases],['毕业报告',graduation],['返回今日训练',()=>classroom.plan()]])
}
function expertLab(){
 advancedLab(data,modal,lab,k=>warmup(k,modal,()=>classroom.preview(k),'独立找图形',()=>classroom.preview(k)),()=>classroom.mystery(expertLab),chooseExam)
}
function rememberCase(m,open=false,wrong=0){
 const i=m.targets?.[0]??m.i
 if(i==null||assistance()==='cert')return
 const a=game.a.slice()
 a[i]=0
 const label=gridId!=null?'九域 '+(gridId+1):free?'自由 '+(level-offset+1):'第 '+(level+1)+' 关'
 const list=data.cases65??=[]
 if(!list.some(c=>c.i===i&&c.label===label&&c.n===wrong&&c.a.join('')===a.join(''))){
  list.unshift({a,i,label,n:wrong,l:level,id:gridId,boost:!!game.boost})
  list.length=Math.min(list.length,30);save(false,true)
 }
 if(open)modal('已保存推理片段','<p>随时可以从错题本回看，原盘已保留。</p>',[['回棋盘',()=>{single(i);cellFirst=true;draw()},true],['查看片段',openCases]])
}
function openCases(){
 function resumeCase(c){
  dialog.close()
  if(c.id!=null)startGrid(c.id,c.boost?'boost':'resume')
  else resume(c.l)
  if(health()&&!dialog.open){single(c.i);cellFirst=true;draw()}
 }
 casebook(data,modal,classroom.evidence,save,()=>notebook(),resumeCase,(k,c)=>testProof(k,()=>resumeCase(c)))
}
function notebook(l,kind='',filter='all',page=0){
 const all=entries(data,l),due=all.filter(e=>dueNow(e.card)),done=all.filter(e=>e.card.verified),pending=all.filter(e=>e.card.stage===mastered&&!e.card.verified)
 const filtered=all.filter(e=>!kind||e.card.kind===kind)
 const list=filtered.filter(({card})=>filter==='all'||(filter==='due'?dueNow(card):filter==='pending'?card.stage===mastered&&!card.verified:card.verified))
 const pages=Math.max(1,Math.ceil(list.length/8))
 page=Math.min(page,pages-1)
 const back=()=>notebook(l,kind,filter,page)
 const run=filtered.filter(e=>dueNow(e.card)).slice(0,5)
 modal('错题本',`<section id="notebook">
  ${l==null&&data.school?.failures?.length?'<button id="examBook">'+t('课堂错题','Exam review','教室の復習')+' · '+data.school.failures.filter(f=>!f.repaired).length+'</button>':''}
  <b>${l==null?'全部关卡':levelName(l)}</b>
  <div class="overview"><span>收录 <b>${all.length}</b></span><span>待复习 <b>${due.length}</b></span><span>已掌握 <b>${done.length}</b></span></div>
  <button id="quickCases">推理片段 · ${data.cases65?.length||0} 条<span>误填与求助即时收录 · 最近 30 条</span></button>
  <button id="wholeStart" class="primary">整盘混合训练<span>${data.whole?'继续第 '+(data.whole.log.length+1)+' 步':'连续推理至通关 · 自动复盘'}</span></button>
  ${data.reports[wholeLevel]?'<button id="wholeLast">上次整盘复盘</button>':''}
  <button id="mixStart">混合训练 · 5 题<span>自主找突破口 · ${pending.length} 条待检验</span></button>
  <div class="filters"><select id="skillFilter" aria-label="筛选技巧"><option value="">全部技巧</option>${[...new Set(all.map(e=>e.card.kind))].map(k=>`<option value="${k}">${skillName(k)}</option>`).join('')}</select>
  <select id="stateFilter" aria-label="筛选进度"><option value="all">全部进度</option><option value="due">待复习</option><option value="pending">待混合检验</option><option value="done">已掌握</option></select></div>
  ${run.length&&['all','due'].includes(filter)?`<button class="primary" id="runDue">到期复习 · 同类新题 · ${run.length} 题</button>`:''}
  <details><summary>如何掌握一道错题？</summary>基础、应用各需一次答对一道新题，独立阶段需连续通过两道不同新题。再到混合训练中独立发现并用对该技巧，才算掌握。混合训练不受下方筛选限制，优先抽取待检验技巧，结合其他技巧随机出题。每次独立通过只认证一条对应错题。基础通过后隔一天，应用通过后按技巧分数隔三天或七天复习。答错或看讲解后回到基础，十分钟后再练。提前加练和原题重练不升级。旧版原题记录单独保留。未归类的步骤只能重练原题。</details>
  ${list.slice(page*8,page*8+8).map(({card,l},j)=>`<div class="entry">
   <span><b>${skillName(card.kind)}</b><small>${levelName(l)} · 第 ${card.turn??card.index+1} 步</small>
   <small>${card.errors?'错答 '+card.errors+' 次 · ':''}${sources[card.source]}</small></span>
   <span><b>${status(card)}</b><small>${card.kind==='other'?'未识别技巧':card.check?'独立检验 1/2':'已过 '+card.stage+'/3 档'}</small>${card.originalStage?'<small>旧版原题 '+card.originalStage+'/3</small>':''}</span>
   <button data-card="${j+page*8}">原题重练</button>
   ${card.kind==='other'?'':`<button data-variant="${j+page*8}">${variantNames[Math.min(card.stage,2)]}新题 →</button>`}</div>`).join('')||'<p>'+(all.length?'没有符合条件的步骤。':'通关后，答错或看过提示的步骤会自动收录在这里。')+'</p>'}
  ${pages>1?`<div class="paging"><button id="older" ${page?'':'disabled'}>‹</button><b>${page+1} / ${pages}</b><button id="newer" ${page+1<pages?'':'disabled'}>›</button></div>`:''}
 </section>`,[[l==null?'返回技巧练习':'返回复盘',()=>l==null?academy():openReview(l)]])
 $('#quickCases').onclick=openCases
 if($('#examBook'))$('#examBook').onclick=classroom.failures
 $('#wholeStart').onclick=()=>wholeMenu(back)
 if($('#wholeLast'))$('#wholeLast').onclick=()=>openReview(wholeLevel)
 $('#mixStart').onclick=()=>startMixed(all,back)
 $('#skillFilter').value=kind
 $('#stateFilter').value=filter
 $('#skillFilter').onchange=e=>notebook(l,e.target.value,filter)
 $('#stateFilter').onchange=e=>notebook(l,kind,e.target.value)
 if($('#older')){
  $('#older').onclick=()=>notebook(l,kind,filter,page-1)
  $('#newer').onclick=()=>notebook(l,kind,filter,page+1)
 }
 if($('#runDue'))$('#runDue').onclick=()=>startVariant({queue:run,back,pos:0})
 article.querySelectorAll('[data-variant]').forEach(b=>b.onclick=()=>startVariant({queue:[list[b.dataset.variant]],back,pos:0}))
 article.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>startRetry([list[b.dataset.card]],back))
}
// Separate from campaign and free-play saves. The latest complete run uses
// the existing replay and notebook pathways with a reserved report key.
const wholeLevel=-1
function wholeMenu(back){
 const current=data.whole
 const actions=[]
 if(current)actions.push(['继续 · '+tierNames[current.tier]+' · 已完成 '+current.log.length+' 步',()=>startWhole(back),true])
 if(data.reports[wholeLevel])actions.push(['上次整盘复盘',()=>openReview(wholeLevel)])
 for(const [tier,name] of tierNames.entries()){
  const begin=()=>{
   const recent=data.wholeRecent??=[]
   const bank=challenges[tier].filter(([s])=>!recent.includes(s))
   const [puzzle]=bank[Math.floor(Math.random()*bank.length)]
   data.wholeRecent=[...recent.slice(-14),puzzle]
   data.whole=newWhole(puzzle,tier)
   save();startWhole(back)
  }
  actions.push(['新开 · '+name,()=>current?modal('替换当前整盘训练？','<p>将清除未完成的整盘进度。已通关的复盘和错题保留。</p>',[['继续原局',()=>startWhole(back)],['新开'+name,begin]]):begin(),!current&&tier===2])
 }
 modal('整盘混合训练','<p>选中空格，按数字键直接填数。想排除候选时，切换到「排除」再按数字。每步自动保存，通关后分析技巧。</p>',[...actions,['返回错题本',back]])
}
function startWhole(back){
 const full=data.whole
 const run={full,back,all:entries(data),state:replayWhole(full),blanks:[...full.puzzle].filter(n=>n==='0').length}
 run.match=openMatch({type:'board',l:-1,puzzle:full.puzzle,board:run.state.a.join('')})
 nextWhole(run)
}
function nextWhole(run,message=''){
 const {full,state}=run
 const mix={run,show:full.show,remove:!!full.remove,selected:null,digit:0,message}
 coach={a:state.a,move:{c:state.c},mix,index:0,steps:[{}],picked:new Set()}
 showCoach()
}
function hintWhole(x){
 const {full,state}=x.run
 const move=wholeHint(state)
 if(!move)return feedback('暂时没有可验证的步骤，请换个区域观察。')
 hintStep(x.run.match,move)
 noteWholeHint(full,move)
 save()
 x.result=true
 coach.move=move
 coach.steps=frames(state.a,move).filter(f=>!f.ask)
 coach.index=0
 renderLesson()
}
function wholeInput(x,n){
 const {full,state}=x.run
 const i=x.selected
 if(!n)return
 if(x.remove&&!state.c[i].includes(n))return feedback('这格已经没有候选 '+n+'，请选择其他数字。')
 x.run.match?.send({op:x.remove?'remove':'fill',i,n})
 const move=inferWhole(state,i,n,x.remove)
 if(!move){
  full.errors++
  save()
  return feedback(x.remove?'这个候选需要保留。请再检查一下。':'这个数字不能填在这里，请再试一次。')
 }
 finishWhole(x,move)
}
function wholeMode(remove){
 const x=coach.mix
 x.remove=x.run.full.remove=remove
 x.message=''
 if(remove)x.show=x.run.full.show=true
 save();renderLesson()
}
function finishWhole(x,move){
 const {full,state,all}=x.run
 const source=commitWhole(full,state,move,x.selected)
 // A single puzzle cannot certify a stack of identical notebook cards.
 const eligible=full.log.slice(0,-1).some(([k,,,,s])=>k===move.kind&&s==='solo')?[]:all
 if(move.kind!=='other')recordMixed(data,eligible,move.kind,source==='solo')
 if(!state.a.includes(0)){
  collect(data,wholeLevel,full,readReport)
  delete data.whole
  save(false,true);closeLesson()
  return openReview(wholeLevel)
 }
 save()
 const change=move.targets?'已从 '+move.targets.length+' 格排除 '+move.n:'已填入 '+move.n
 nextWhole(x.run,change+'。继续找下一步。')
}
function renderWhole(x){
 const {state,full}=x.run
 const left=state.a.filter(n=>!n).length
 const reading=!!x.result
 $('#stage').textContent='整盘混合'
 $('#difficulty').textContent=coach.steps[coach.index].trial?'假设盘':tierNames[full.tier]+' · 剩 '+left+' 格'
 if(reading){
  $('#back').disabled=false
  $('#back').textContent=coach.index?'上一页':'返回作答'
  $('#next').textContent=coach.index===coach.steps.length-1?'自己作答':'下一页'
  return
 }
 $('#coach small').textContent='第 '+(full.log.length+1)+' 步'
 $('#progress').style.setProperty('--progress',(1-left/x.run.blanks)*100+'%')
 $('#explain').textContent='提示'
 for(const [id,label,active] of [['#back','填数',!x.remove],['#next','排除',x.remove]]){
  $(id).textContent=label
  $(id).disabled=false
  $(id).setAttribute('aria-pressed',String(active))
 }
 const action=x.remove?'排除候选':'填入数字'
 $('#reason').textContent=x.selected==null?(x.message||'选中空格，按数字键直接'+action+'。'):(place(x.selected)+' · 按数字键'+action+'。')
}
function boardEvidence(){
 if(assistance()==='cert')return leaveExam()
 if(!health()||gridId!==null)return modal('主线与自由挑战','<p>请先进入一盘未完成的经典数独。</p>',[['回到地图',()=>map()]])
 const i=selected
 if(game.a[i])return toast('先在棋盘选中一个空格。')
 if(chooseFirst())return toast('先点一个空格，再说明依据。')
 const a=game.a.slice()
 let remove=false
 function pick(){
  modal('证明本局一步 · '+place(i),'<p>选择要'+(remove?'排除':'填入')+'的数字，再点格说明依据。只按当前盘面审核，想复查已填数字请点提示。</p><div class="studyPad">'+digits.map(n=>'<button data-prove="'+n+'">'+n+'</button>').join('')+'</div>',[[remove?'改为填数':'改为排除',()=>{remove=!remove;pick()}],['返回选格']])
  for(const b of article.querySelectorAll('[data-prove]'))b.onclick=()=>{
   const n=+b.dataset.prove,x={selected:i,digit:n,remove}
   proveStep(a,x,modal,classroom.evidence,(m,evidence)=>{
    if(wrongCell()>=0)return modal('先检查推理前提','<p>这一步依赖当前盘面。先检查已填数字，再重新提交。</p>',[['自行检查'],['主动求助',()=>reviewHelp()]])
    if(remove&&game.excluded[i]&1<<n)return toast('这个候选已经排除了。')
    const recordProof={i,n,evidence,kind:m.kind,remove,turn:game.log.length+1}
    if(!x.error&&!game.hints&&!game.auto&&!game.peeks&&!game.assisted&&!showArea()){
     saveProof(data,m.kind,{a:a.join(''),i,n,evidence,at:Date.now(),source:'board'})
    }
    ;(game.proofs??=[]).push(recordProof)
    if(remove){
     const prev=capture(game,i)
     game.auto=true;game.assisted=true;game.excluded[i]|=1<<n
     boardMatch?.send({op:'remove',i,n})
     record(prev);draw();save()
    }else{setNotes(false);single(i);enter(n,'fill')}
    if(remove){
     const remaining=candidates(game.a,i).filter(d=>!(game.excluded[i]&1<<d))
     modal('✓ '+skillName(m.kind)+' · 删数之后','<div class="mentorNote">'+place(i)+' 排除了 '+n+'。<p>现在只看这一格，能立刻填数吗？</p></div>',[
      ...[true,false].map(v=>[v?'只剩一个，可以填':'还有选择，先保留',()=>{
       const ok=v===(remaining.length===1)
       modal(ok?'判断正确':'再看候选','<p>这一格还剩 '+remaining.join('、')+'。'+(remaining.length===1?'回去填入这个数。':'看看同一区域中，有没有某个数只剩一个位置。')+'</p>',[['回棋盘',()=>{single(i);draw()},true]])
      }]),['直接回棋盘']])
    }else toast('依据已验证 · '+skillName(m.kind))
   })
  }
 }
 pick()
}
function pathway(l){
 routeMap(l,{
  modal,data,save,pathway,shortLesson,exam:certify,practice:classroom.practice,
  train:(k,tier)=>startPractice(k,null,null,tier),preview:k=>classroom.preview(k),
  board:i=>resume(indexOf(2,i)),
  resume:()=>{const next=levels.findIndex((_,i)=>data.best[i]==null);if(next<0)map();else resume(next)},
  mix:k=>k?testProof(k,()=>pathway(l)):startMixed(entries(data),()=>pathway(l))
 })
}
function testProof(k,back){
 dialog.close()
 nextMixed({all:entries(data),back,plan:[k],results:[],proofOnly:true})
}
function startMixed(all,back){
 const run={all,back,plan:mixPlan(all),results:[]}
 nextMixed(run)
}
async function nextMixed(run){
 const pos=run.results.length
 if(pos===run.plan.length){
  closeLesson()
  const correct=run.results.filter(r=>r.proof)
  if(run.diagnostic){
   data.diagnostic64={at:Date.now(),proved:correct.map(r=>r.kind),pending:run.plan.filter(k=>!correct.some(r=>r.kind===k))}
  }
  const target=run.plan[0]
  const passed=run.checkpoint!=null&&correct[0]?.kind===target
  const other=run.checkpoint!=null&&correct.length&&!passed
  if(other){
   const list=data.alternates65??=[]
   if(!list.some(x=>x.l===run.checkpoint&&x.kind===correct[0].kind))list.push({l:run.checkpoint,kind:correct[0].kind})
  }
  if(passed){
   const old=data.exams64?.[run.checkpoint]
   if(old&&old.kind!==target)(data.alternates65??=[]).push({l:run.checkpoint,kind:old.kind})
   ;(data.exams64??={})[run.checkpoint]={kind:target,at:Date.now()}
  }
  save(false,true)
  const wins=run.results.filter(r=>r.clean).length
  modal(passed?'✦ 获得推理徽章':other?'另解成立 · 目标待验证':run.diagnostic?'摸底报告 · '+correct.length+' / 3 项举证':'混合训练战报',`<p>独立发现 <b>${wins} / ${pos}</b> 个突破口</p>`+
   (other?'<div class="mentorNote">本次推理有效，已记录 '+subjects[correct[0].kind]+'。'+subjects[target]+' 仍待验证。</div>':'')+
   run.results.map((r,i)=>`<p>${i+1}　${skillName(r.kind)} · ${r.proof?'依据已验证':r.verified?'通过混合检验':r.clean?'步骤有效，未提交依据':r.help?'查看讲解':'重试通过'}</p>`).join(''),
   [...(run.diagnostic?[['下一步 · '+mentor(data).task.label,()=>act(),true]]:[]),
    ...(other?[['换盘验证 '+subjects[target],()=>nextMixed({...run,results:[]}),true]]:[]),
    ...(run.checkpoint!=null?[[run.retake?'返回成长档案':run.checkpoint===29?'进入过渡训练':'继续远征',run.back,!other]]:[]),
    ...(run.diagnostic&&data.diagnostic64.pending.length?[['补练 · '+skillName(data.diagnostic64.pending[0]),()=>testProof(data.diagnostic64.pending[0],passport),true]]:[]),
    ['再练一轮',()=>run.diagnostic?diagnostic():run.checkpoint!=null?nextMixed({...run,results:[]}):run.proofOnly?testProof(run.plan[0],run.back):startMixed(run.all,run.back),!passed],
    ...(run.checkpoint!=null?[['成长档案',passport]]:[['返回训练',run.back]])])
  return
 }
 const kind=run.plan[pos],p=profile(book,kind)
 const previous=run.results.at(-1)?.n
 const task=await exercise({type:'mixed',kind,tier:2,previous},()=>mixedTask(kind,p,previous),run.ticket)
 if(!task){
  if(coach)closeLesson()
  return modal('暂时未生成新局面','<p>已保留本轮完成的记录。</p>',[['再试一次',()=>nextMixed(run),true],['返回错题本',run.back]])
 }
 dialog.close()
 rememberPractice(p,task)
 const mix={run,pos,remove:false,show:false,selected:null,digit:0}
 coach={match:task.match,a:task.a,move:task.move,mix,steps:[{}],index:0,picked:new Set()}
 showCoach()
}
function renderMixed(){
 const {mix:x,index,steps,move}=coach
 const reading=!!x.result
 $('#stage').textContent='混合训练'
 if(!x.run.full)$('#difficulty').textContent=(x.pos+1)+' / '+x.run.plan.length
 $('#coach strong').textContent=reading?skillName(move.kind):'寻找突破口'
 $('#coach small').textContent=reading?(index+1)+' / '+steps.length:'全盘观察'
 $('#change').hidden=reading
 $('#change').textContent=x.show?'隐藏候选':'显示候选'
 $('#explain').hidden=reading
 $('#explain').textContent='看讲解'
 $('#back').hidden=false
 $('#back').disabled=reading&&!index
 $('#back').textContent=reading?'上一页':x.remove?'改为填数':'改为排除'
 $('#next').disabled=!reading&&(!x.digit||x.selected==null)
 $('#next').textContent=reading?(index+1<steps.length?'下一页':x.pos+1===x.run.plan?.length?'看战报':'下一题'):'提交推理'
 if(x.run.full){
  return renderWhole(x)
 }else if(reading){
  if(index===steps.length-1)$('#reason').textContent+=' '+x.message
  return
 }
 if(!x.run.full)$('#progress').style.setProperty('--progress',x.pos/x.run.plan.length*100+'%')
 const op=x.remove?'排除':'填入'
 $('#reason').textContent=x.selected==null?'点选任意空格，再按数字键。当前要'+op+'一个数字，也可以切换操作。':place(x.selected)+' · '+op+(x.digit?' '+x.digit+(x.run.ticket?'。系统将自动识别推理。':'。提交后选择推理依据。'):'哪个数字？')
}
function mixedInput(input,value){
 const x=coach.mix
 if(x.result)return
 if(input==='cell'){
  if(coach.a[value])return feedback('请选择空格。')
  x.selected=value;x.digit=0
 }else{
  if(x.selected==null)return feedback('先点选你发现的空格。')
  if(x.run.full)return wholeInput(x,value)
  x.digit=value
 }
 renderLesson()
}
function submitMixed(){
 const {mix:x,a}=coach
 const options=x.remove?kinds.slice(3):kinds.slice(0,3)
 if(x.run.ticket){
  let move
  for(const kind of options){
   move=verifyMove(a,x.selected,x.digit,x.remove,kind)
   if(move)break
  }
  coach.match.send({op:'mixed',i:x.selected,n:x.digit,remove:x.remove,kind:move?.kind||options[0]})
  if(!move){
   x.error=true
   return feedback('暂时无法验证这一步。检查候选和行列宫限制，再试一次。')
  }
  return finishMixed(move,x.selected,false)
 }
 function evidence(){
  proveStep(a,x,modal,classroom.evidence,(m,selected)=>{
   coach.match?.send({op:'mixed',i:x.selected,n:x.digit,remove:x.remove,kind:m.kind})
   x.evidence=selected
   finishMixed(m,x.selected,false)
  })
 }
 if(x.run.proofOnly)return evidence()
 const proof=['用点格说明 · 不确定名称',evidence,true]
 modal('你用的是什么技巧？','<p>'+place(x.selected)+(x.remove?' 排除 ':' 填入 ')+x.digit+'</p>',
  [proof,...options.map(kind=>[skillName(kind),()=>{
   coach.match?.send({op:'mixed',i:x.selected,n:x.digit,remove:x.remove,kind})
   const move=verifyMove(a,x.selected,x.digit,x.remove,kind)
   if(!move){
    x.error=true
    return feedback('用所选技巧无法验证这一步。检查数字、位置和依据后再试，本题记为重试。')
   }
   finishMixed(move,x.selected,false)
  }]),['返回观察']])
}
function finishMixed(move,i,help){
 const {mix:x,a}=coach
 const clean=!x.error&&!help
 const verified=recordMixed(data,x.run.all,move.kind,clean)
 if(clean&&x.evidence){
  const proof={a:a.join(''),i,n:move.n,evidence:x.evidence,at:Date.now(),blind:!x.run.proofOnly}
  saveProof(data,move.kind,proof)
  if(data.diagnostic64)data.diagnostic64.pending=data.diagnostic64.pending.filter(k=>k!==move.kind)
 }
 x.result={kind:move.kind,clean,help,verified,n:move.n,proof:clean&&!!x.evidence}
 x.run.results.push(x.result)
 x.message=x.run.ticket?(clean?'独立发现，返回计划查看评估。':'本次有提示或重试，继续巩固。'):verified?'通过混合检验，已掌握！':clean?'独立发现！':'本次不计独立通过。'
 if(clean&&!x.run.ticket)x.message=x.evidence?'已验证你选出的依据。':'步骤成立，未提交依据，不计推理证明。'
 if(clean&&x.run.proofOnly&&move.kind!==x.run.plan[x.pos])x.message='另一种有效解法。已按实际依据记录，可换题再验证目标技巧。'
 coach.move=move
 coach.steps=mixedPages(a,move,i)
 coach.index=0
 save(false,true);renderLesson()
}
// A missed location question must stay a location question on the new board.
function locationVariant(goal,card){
 const topic=goal.k>=18?'house':'line'
 const seed=bank[topic][Math.floor(Math.random()*bank[topic].length)]
 for(let j=0;j<36;j++){
  const a=rearrange(seed)
  const m=assignedLesson(a,topic,goal.k)
  if(!m||m.k===goal.k||m.n===goal.n||m.n===card.lastDigit)continue
  const move={...m,kind:'hidden',c:a.map((v,i)=>v?[]:candidates(a,i))}
  const steps=[{area:units[m.k],ask:'cell',text:'换个区域，找位置。在'+house(m.k)+'里，哪格能放 '+m.n+'？'}]
  return {a,move,steps}
 }
}
async function startVariant(session){
 const {queue,pos,back}=session
 const {card,l,report}=queue[pos]
 const fault=report.incidents?.find(f=>f.turn===card.turn)
 const prior=fault?.goal
 if(!card.goal&&prior?.n&&prior.k!=null){
  const before=Array.from(fault.a,Number)
  const open=units[prior.k].filter(i=>!before[i])
  if(open.length>1&&open.filter(i=>candidates(before,i).includes(prior.n)).length===1){
   card.goal=prior;card.kind='hidden'
  }
 }
 const tier=Math.min(card.stage,2)
 const p=profile(book,card.kind)
 const original=readReport(l,report)[card.index]
 session.item=original
 const task=(card.goal&&locationVariant(card.goal,card))||await exercise({type:'exercise',kind:card.kind,tier,previous:card.lastDigit,ref:reviewRef(session)},()=>variant(card.kind,tier,original,p,card.lastDigit))
 if(!task){
  if(coach)closeLesson()
  return modal('暂时未生成匹配的新题','<p>已保留复习进度。</p>',[['重新生成',()=>startVariant(session),true],['返回错题本',back]])
 }
 dialog.close()
 card.lastDigit=task.move.n
 rememberPractice(p,task)
 const practice={kind:card.kind,tier,before:p.score,session,card,eligible:dueNow(card),part:card.check?2:1}
 coach={...task,practice,index:0,picked:new Set()}
 showCoach()
}
function startRetry(queue,back,pos=0){
 dialog.close()
 const {card,l,report}=queue[pos]
 const item=readReport(l,report)[card.index]
 const auto=item.original.auto
 const retry={queue,back,pos,item,card,auto,assisted:false,pen:false,selected:item.original.i}
 const match=openMatch({type:'original',ref:reviewRef(retry)})
 coach={match,a:item.a,move:item.move,steps:[promptFor(item,auto)],index:0,picked:new Set(),retry}
 showCoach()
}
function renderRetry(){
 const {retry:r,done,index,steps}=coach
 const reading=steps.length>1
 $('#stage').textContent='原题重练'
 $('#difficulty').textContent=steps[index].trial?'假设盘':(r.pos+1)+' / '+r.queue.length
 if(!reading)$('#progress').style.setProperty('--progress',r.card.stage/mastered*100+'%')
 $('#coach strong').textContent=reading||done?skillName(r.item.kind):'独立推理'
 $('#coach small').textContent=reading?(index+1)+' / '+steps.length:'掌握 '+r.card.stage+'/3'
 $('#change').hidden=reading||!!done&&r.card.kind==='other'
 $('#change').textContent=done?'练同类':r.auto?'手写笔记':'自动候选'
 $('#explain').hidden=reading
 $('#explain').textContent=done?'看解析':'提示'
 $('#back').hidden=false
 $('#back').disabled=false
 $('#back').textContent=reading?(index?'上一页':'返回'):done?'错题本':r.pen?'结束标记':'标记'
 if(r.pen&&!reading&&!done){
  $('#reason').textContent='点空格后按数字键修改'+(r.auto?'候选':'笔记')+'，再按可恢复。结束标记后作答。'
 }
 $('#next').disabled=!done&&!reading
 $('#next').textContent=reading?(index===steps.length-1?'返回':'下一页'):done?(r.pos+1<r.queue.length?'下一题':'完成'):'按数字键'
}
function needHelp(reason='help'){
 const {retry:r}=coach
 r[reason]=true
 if(r.assisted)return
 r.assisted=true
 grade(r.card,false)
 save()
}
function retryAnswer(input,value){
 const {retry:r,a}=coach
 if(coach.steps.length>1)return
 if(r.pen){
  if(input==='cell'){
   if(a[value])return feedback('请选择空格。')
   r.selected=value
  }else{
   if(!value||!(allowed(a,r.selected)&(1<<value)))return feedback('请选择符合行、列、宫限制的数字。')
   const layer=r.auto?r.item.original.excluded:r.item.original.marks
   layer[r.selected]^=1<<value
  }
  coach.steps=[promptFor(r.item,r.auto)]
  return renderLesson()
 }
 if(!value||input!=='digit')return
 coach.match?.send({op:'answer',n:value})
 const {n,targets}=r.item.original
 if(value!==n){
  needHelp('error')
  return feedback(targets?'与原步骤排除的候选不同。再检查金格和相邻区域。':'再检查同行、同列和同宫。需要帮助时可点「提示」。')
 }
 const result=r.assisted?'本次有错答或提示，稍后再练。':r.card.kind==='other'?'原题答对！':'原题答对！通过同类新题才能升级。'
 coach.steps=r.item.steps.slice(-1)
 coach.done=coach.steps[0].text+result
 save(false,true);renderLesson()
}
function retryPages(open){
 const {retry:r,done}=coach
 coach.index=0
 if(open){
  r.pen=false
  if(!done)needHelp()
  const pages=done?r.item.steps:r.item.steps.slice(0,-1)
  coach.steps=[{text:skillName(r.item.kind)+' · '+(techniques[r.item.kind]?.[1]||'对照原盘检查候选。')},...pages]
 }else coach.steps=done?r.item.steps.slice(-1):[promptFor(r.item,r.auto)]
 renderLesson()
}
function faultView(l,report,pos=0){
 const f=report.incidents[pos]
 const before=Array.from(f.a,Number)
 const conflicts=peers[f.i].filter(i=>before[i]===f.n)
 const times=[[f.at,'误填'],[f.located,'定位'],[f.help,'教学'],[f.fixed,'改正']].filter(([v])=>v!=null)
 const original=Array.from(l>=offset?challenges[tierOf(l)][numberOf(l)][0]:levels[l],Number)
 const correct=solve(original,1)[0]
 const entry=entries(data,l).find(e=>e.report===report&&e.card.turn===f.turn&&readReport(l,report)[e.card.index]?.original.i===f.i)
 const common=()=>entry&&kinds.includes(entry.card.kind)?startVariant({queue:[entry],pos:0,back:()=>openReview(l)}):clue?classroom.practice(target.k>=18?'house':'line',false):reviewDrill(l,['hidden'])
 const previous=before.findIndex((v,i)=>v&&i!==f.i&&v!==correct[i])
 const target=f.goal||((l===0&&f.i===24&&f.n===7&&!before[25]&&(f.intro===3||f.turn===4))?{k:20,n:7}:null)
 const choices=target?units[target.k].filter(i=>!before[i]&&candidates(before,i).includes(target.n)):[]
 const clue=target&&choices.length===1&&choices[0]!==f.i&&target.n===f.n
 const effect=report.incidents.filter(g=>g.parent===f.turn)
 const cause=f.parent?'第 '+f.parent+' 步的误填仍在盘上。先修正前一步，本次不单列弱项。':conflicts.length?'漏看了同行、同列或同宫的同数。':'没有直接重复，检查候选依据是否充分。'
 const title='第 '+f.turn+' 步 · '+place(f.i)
 const notes=Array(81).fill(0)
 const layer=f.auto?f.excluded:f.marks
 for(let j=0;j<layer?.length;j+=2)notes[layer[j]]=layer[j+1]
 for(const i of cells)notes[i]=allowed(before,i)&(f.auto?~notes[i]:notes[i])
 const ready=()=>entry?startRetry([entry],()=>openReview(l)):openReview(l)
 let found=false
 function stage(hit=null){
  const first=hit==null&&conflicts.length
  const ask=first?t('点出一个与它重复的数字。','Tap a conflicting clue.','重複する数字を選びましょう。'):
   previous>=0?t('更早的误填仍在盘上，请先检查','Check an earlier entry: ','先の記入を確認 ')+place(previous):
   clue?house(target.k)+' 哪里能放 '+target.n+'？先点出位置，再回练原格。':
   t('回到误填前的盘面，试着重新推理。','Retry from the original position.','元の盤面から推理し直そう。')
  const text=first?'':hit!=null?place(hit)+t(' 已有 ',' already has ',' にある ')+f.n+'。':t('没有直接重复。','No immediate duplicate.','直接の重複なし。')
  const retry=!first&&previous<0&&!entry?'<div class="studyPad">'+Array.from({length:9},(_,i)=>'<button data-rethink="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>':''
  const actions=[]
  if(first)actions.push([t('显示冲突','Show conflict','重複を表示'),()=>stage(conflicts[0])])
  else if(previous>=0)actions.push([t('回到最早误填','Earliest mistake','最初の誤記'),()=>faultView(l,report,Math.max(0,report.incidents.findIndex(g=>g.turn===f.parent)))])
  if(previous<0&&entry&&(!clue||found))actions.push([t('原盘重练','Retry this grid','元の盤面で練習'),ready,!first])
  if(report.incidents.length>1)actions.push(['下一处误填',()=>faultView(l,report,(pos+1)%report.incidents.length)])
  actions.push(['同类新题',common],[t('对照另一条路线 · 盘面会变化','Other solution · different board state','別解・盤面が変わります'),()=>{
   const ref=referenceSteps(original),j=ref.findIndex(x=>x.move.i===f.i)
   if(j>=0)playStep({l,list:ref},j);else stage(hit)
  }],['返回复盘',()=>openReview(l)])
  modal(title,'<div class="study">'+classroom.snapshot(before,f.i,[],hit==null?[]:[hit],notes)+
   '<p>'+cause+(effect.length?' 随后第 '+effect.map(g=>g.turn).join('、')+' 步可能受影响。':'')+'</p><p>'+times.map(([v,k])=>duration(v)+' '+k).join(' · ')+'</p><p translate="no">'+t('当时尝试填 ','Tried ','記入した数字 ')+f.n+'。'+text+'</p><p class="studyTrace" role="status" id="rethink" translate="no">'+ask+'</p>'+retry+'</div>',actions)
  const explain=document.createElement('div')
  explain.className='fault64'
  explain.innerHTML='<strong>当时卡在哪里？</strong><div>'+['手滑','漏看','还不懂'].map((v,i)=>'<button data-cause="'+i+'" aria-pressed="'+(f.cause64===i)+'">'+v+'</button>').join('')+'</div>'
  article.querySelector('.study').after(explain)
  for(const b of explain.querySelectorAll('button'))b.onclick=()=>{
   const reason=+b.dataset.cause
   f.cause64=reason
   if(entry)entry.card.cause64=reason
   data.repair64={reason,l,turn:f.turn,at:Date.now(),kind:entry?.card.kind||'hidden'}
   save(false,true)
   modal(['先确认再落笔','再找一次限制','先学条件，再做新题'][reason],'<p>'+['保留本次误填记录。手滑不优先列作弱项。','先回到误填前，找出相冲突的数字，再换题验证。','看一次同类讲解，然后在新题自行推理。'][reason]+'</p>',[
    [reason===0?'回到复盘':reason===1?'原盘重练':'同类跟练',reason===0?()=>openReview(l):reason===1?ready:()=>startPractice(data.repair64.kind,null,null,0),true],['同类新题',common]])
  }
  for(const b of article.querySelectorAll('[data-rethink]'))b.onclick=()=>{
   const ok=+b.dataset.rethink===correct[f.i]
   $('#rethink').textContent=ok?t('已改正。再试一道同类新题。','Correct. Try a similar task.','正解。類題へ。'):t('再看看金格的行、列和宫。','Check the row, column and box.','行・列・枠を見直そう。')
   if(ok)article.querySelector('.target').textContent=correct[f.i]
  }
  for(const b of article.querySelectorAll('[data-square]'))b.onclick=()=>{
   const i=+b.dataset.square
   if(first){
    if(conflicts.includes(i))return stage(i)
    $('#rethink').textContent=t('再看一遍同一行、列和宫。','Check row, column and box.','行・列・枠を確認。')
   }else if(clue&&previous<0){
    if(i===choices[0]){
     found=true;stage(hit);$('[data-square="'+i+'"]').classList.add('proof')
     $('#rethink').textContent='第 '+(col(i)+1)+' 列、第 '+(row(i)+1)+' 行是唯一位置。现在试试原来的金格。'
    }else $('#rethink').textContent='找出被同数挡住的位置，再看剩余空格。'
   }
  }
 }
 stage()
}
function openReview(l){
 const name=levelName(l),report=data.reports[l]
 const list=readReport(l,report)
 const rows=summarize(list,book)
 const count=k=>list.filter(s=>s.source===k||k==='seen'&&s.source==='located'||k==='intro'&&s.source==='auto').length
 const focus=rows.filter(r=>kinds.includes(r.kind)&&r.total>r.uncertain&&(r.errors||r.guided||r.seen)).slice(0,3).map(r=>r.kind)
 const whole=l===wholeLevel
 const columns=whole?[['solo','独立'],['retry','重试'],['seen','提示后']]:[['solo','自主'],['intro','引导'],['seen','求助'],['guided','跟练']]
 const evidence=report?.proofs||[]
 const summary=report?'<div class="overview">'+columns.map(([key,label])=>`<span>${label}<b>${count(key)}</b></span>`).join('')+'</div>':''
 const weak=rows.filter(r=>r.total>r.solo&&kinds.includes(r.kind))
 const stats=whole?`<p>全程独立 · ${rows.filter(r=>r.solo===r.total&&kinds.includes(r.kind)).map(r=>skillName(r.kind)).join('、')||'暂无'}</p>
  <p>${weak.length?'建议强化 · '+weak.map(r=>skillName(r.kind)).join('、'):'已识别技巧均为独立完成。'}</p>
  <p>技巧按操作前的盘面推断，可能与你的思路不同。多种解法只统计一种，未归类步骤不计入掌握。</p>`:
  report?`<p>${report.origin?'只统计更新后的步骤。':''}主动求助 ${(report.hints||0)+(report.peeks||0)} 次，其中单步观察 ${report.peeks||0} 次。引导含自动候选 ${count('auto')} 步。自主指未使用该步引导或提示。表中技巧仅为盘面推断，只有提交并验证的依据才记为证明。</p>`:
  '<p>旧存档没有步骤记录。以下为引擎生成的参考解法，不计入个人统计。</p>'
 const subtitle=whole?tierNames[report.tier]:report?duration(report.seconds):'参考解法'
 modal(whole?'整盘通关复盘':'通关复盘',`<section id="report">
  <b>${name} · ${list.length} 步 · ${subtitle}</b>
  ${summary}
  ${evidence.length?'<p>已验证的推理 · '+evidence.map(p=>place(p.i)+' '+skillName(p.kind)+'（'+p.evidence.length+' 格依据）').join('、')+'</p>':''}
  ${report?.incidents?.length?'<button id="firstFault" class="primary">'+t('回到首次误填','First mistake','最初の誤記')+' · '+place(report.incidents[0].i)+'</button><p>'+t('定位提示','Location hints','位置ヒント')+' '+(report.locations||0)+' · '+'误填起因 '+report.incidents.filter(f=>!f.parent).length+' · 可能关联 '+report.incidents.filter(f=>f.parent).length+' · 判定保留 '+count('uncertain')+' · '+t('入门引导','Intro','入門')+' '+count('intro')+'</p>':''}
  ${stats}
  <button id="levelBook">${whole?'整盘错题本':'本关错题本'} · ${entries(data,l).length} 题</button>
  <button class="primary" id="watch">逐步回看 →</button>
  ${focus.length?`<button id="targetDrill">弱项强化 · 5 题<span>${focus.map(skillName).join('、')}</span></button>`:''}
  <h3>技巧明细 · 点技巧筛选回看</h3>
  <table><thead><tr><th>技巧</th>${report?columns.map(([,label])=>'<th>'+label+'</th>').join(''):'<th>步数</th>'}<th>专项</th></tr></thead>
  <tbody>${rows.map(r=>`<tr><td><button data-watch="${r.kind}">${skillName(r.kind)}${r.errors?'<small>错答 '+r.errors+' 次</small>':''}</button></td>
   ${report?columns.map(([key])=>'<td>'+(r[key]+(key==='seen'?r.located:key==='intro'?r.auto:0))+'</td>').join(''):`<td>${r.total}</td>`}
   <td>${kinds.includes(r.kind)?`<button data-train="${r.kind}">练习</button>`:'—'}</td></tr>`).join('')}</tbody></table>
  <p>${whole?'独立指未看提示且首次提交正确。重试和提示后完成的步骤已加入错题本。':'统计正确填数和有效候选排除。手写笔记和已撤销的操作不计入。'}${focus.length?'优先练习错答或提示较多的技巧，同等情况下先练掌握度较低的技巧。':''}</p>
 </section>`,whole?[['再练一盘',()=>wholeMenu(()=>notebook())],['返回错题本',()=>notebook()]]:[[health()?'返回游戏':'返回通关页',()=>{if(!health())victory(false)}]])
 if($('#firstFault'))$('#firstFault').onclick=()=>faultView(l,report)
 $('#levelBook').onclick=()=>notebook(l)
 $('#watch').disabled=!list.length
 $('#watch').onclick=()=>playStep({l,list},0)
 if(focus.length)$('#targetDrill').onclick=()=>reviewDrill(l,focus)
 article.querySelectorAll('[data-watch]').forEach(b=>b.onclick=()=>playStep({l,list:list.filter(s=>s.kind===b.dataset.watch),filtered:true},0))
 article.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>reviewDrill(l,[b.dataset.train]))
}
function playStep(view,pos){
 dialog.close()
 view.pos=pos
 const {list,l}=view,item=list[pos]
 coach={a:item.a,move:item.move,steps:item.steps,index:0,picked:new Set(),review:view}
 $('#playSource').textContent=sources[item.source]+(item.errors?' · 错答 '+item.errors+' 次':'')
 $('#jump').replaceChildren(...list.map((s,i)=>new Option((i+1)+' / '+list.length+' · '+s.location+' · '+sources[s.source]+(s.errors?' · 错答 '+s.errors+' 次':''),i)))
 $('#jump').value=pos
 $('#jump').onchange=e=>playStep(view,Number(e.target.value))
 $('#earlier').disabled=!pos
 $('#later').disabled=pos===list.length-1
 $('#earlier').onclick=()=>playStep(view,pos-1)
 $('#later').onclick=()=>playStep(view,pos+1)
 $('#retrain').hidden=!!view.grid||!kinds.includes(item.kind)
 $('#retrain').onclick=()=>reviewDrill(l,[item.kind])
 $('#returnReport').onclick=leaveLesson
 showCoach()
}
function restore(from,to){
 if(!from.length||!health())return
 const state=from.pop()
 const forward=capture(game,selected)
 if(state.intro!=null&&data.intro!=='skip'&&level===0&&gridId===null){
  forward.intro=data.intro;data.intro=state.intro;cellFirst=false
 }
 observing=null
 to.push(forward)
 for(const i of cells)if(game.a[i]!==state.a[i])boardMatch?.send({op:'fill',i,n:state.a[i]})
 game.a=state.a;game.marks=state.marks
 game.excluded=state.excluded??Array(81).fill(0)
 rewindLog(game,state,forward,from===game.history,start)
 battle.reset()
 game.auto=assistance()==='cert'?false:state.auto??false
 single(state.selected)
 if(brush!==null)focusDigit=brush
 draw();save()
}
$('#undo').onclick=()=>restore(game.history,game.redo)
$('#redo').onclick=()=>restore(game.redo,game.history)
$('#erase').onclick=()=>enter(0)
function setNotes(on){
 clearBrushPrompt()
 brush=null;cellFirst=on
 single(selected)
 game.notes=notes=on
 draw();save()
}
$('#pen').onclick=()=>setNotes(false)
$('#note').onclick=()=>setNotes(brush!==null||!notes)
$('#multi').onclick=()=>{
 brush=null;cellFirst=true
 focusDigit=game.a[selected]
 if(multi)return setNotes(true)
 multi=game.notes=notes=true
 if(!game.a[selected])group.add(selected)
 draw();save()
 toast('点选多个空格，再点数字统一标记')
}
$('#auto').onclick=()=>{
 if(assistance()==='cert')return leaveExam()
 if(!health())return victory(false)
 if(!game.auto)game.assisted=true
 record(capture(game,selected))
 game.auto=!game.auto
 draw();save()
 toast(game.auto?'蓝底为手写标记，「改候选」可排除灰色数字':'已恢复手写笔记')
}
function beginLesson(scope='board',session=null,goal=null){
 if(assistance()==='cert')return leaveExam()
 const a=game.a
 const plan=goal||(scope==='board'?((gridId!==null&&gridPlan(a,game.excluded))||boardGuide(a,game.excluded)):guide(a,game.excluded,selected,game.marks))
 if(!plan)return toast('暂时没有找到可验证的推理，请先尝试其他区域')
 if(!session){
  session={continuous:false,completed:0}
  game.hints++;save()
 }
 hintStep(boardMatch,plan.move)
 coach={a,...plan,focus:selected,scope,session,index:0,picked:new Set(),practice:null}
 showCoach()
}
$('#wholeHint').onclick=()=>{if(coach.scope!=='board')beginLesson('board',coach.session)}
$('#cellHint').onclick=()=>{if(coach.scope!=='cell')beginLesson('cell',coach.session)}
function renderRun(){
 const session=coach.session
 $('#run').hidden=!session
 $('#leave').textContent=session?'退出':'×'
 $('#leave').classList.toggle('exitLesson',!!session)
 if(!session)return
 $('#continuous').setAttribute('aria-checked',String(session.continuous))
 $('#runStatus').textContent=session.continuous?
  '已完成 '+session.completed+' 步 · 剩 '+health()+' 格':'开启后自动讲下一步'
}
$('#continuous').onclick=()=>{
 coach.session.continuous=!coach.session.continuous
 renderRun()
}
function showCoach(){
 if(coach.session){
  if(gridId===null&&kinds.includes(coach.move.kind)){
   const m=coach.move
   const key=m.kind+'-'+(m.pattern?.slice().sort((a,b)=>a-b).join('.')||m.i)
   ;(game.obstacles??={})[key]=m.kind
  }
  if(gridId===null&&kinds.includes(coach.move.kind)){
   game.lastLesson=coach.move.kind
   data.lessonFocus={kind:coach.move.kind,at:Date.now(),level}
  }
  if(gridId!==null&&advanced.includes(coach.move.kind)){
   const helped=game.helped??=[]
   if(!helped.includes(coach.move.kind))helped.push(coach.move.kind)
  }
  sawHint(game,coach.move);save()
 }
 document.body.classList.toggle('reviewing',!!coach.review)
 document.body.classList.toggle('retrying',!!coach.mix||!!coach.retry||!!coach.practice?.session)
 $('#playback').hidden=!coach.review
 $('#leave').setAttribute('aria-label',coach.review?'返回复盘':'结束教学')
 renderRun()
 $('#hintScope').hidden=!coach.scope
 $('#wholeHint').setAttribute('aria-pressed',String(coach.scope==='board'))
 $('#cellHint').setAttribute('aria-pressed',String(coach.scope==='cell'))
 $('#cellHint').disabled=!!game.a[selected]
 $('#cellHint').textContent=game.a[selected]?'选中格':'选中格 '+(row(selected)+1)+'行'+(col(selected)+1)+'列'
 brush=null;focusDigit=game.a[selected]
 document.body.classList.add('learning')
 topOfGame()
 $('#coach').hidden=false
 $('#toast').style.opacity=0
 renderLesson()
}
function closeLesson(){
 topOfGame()
 document.body.classList.remove('inRealm')
 $('#realmTrack').hidden=true
 coach=null
 document.body.classList.remove('learning','reviewing','retrying')
 $('#playback').hidden=true
 $('#hintScope').hidden=true
 $('#coach').hidden=true
 stageLabel()
 draw()
}
function lessonPanel(){
 const {move,steps,index,practice,done,mix}=coach
 const f=steps[index]
 if(mix&&!mix.result){
  f.show=mix.show
  f.gold=mix.selected==null?[]:[mix.selected]
 }
 const view=coach.review
 const title=coach.title||(mix&&!mix.result?'寻找突破口':skillName(view?view.list[view.pos].kind:move.kind))
 const round=practice?.round
 $('#stage').textContent=view?(view.filtered?'专项回看':'通关复盘'):round?'强化训练 '+(round.length+(done?0:1))+'/5':practice?'技巧练习':'推理课堂'
 $('#difficulty').disabled=true
 $('#difficulty').textContent=f.trial?'假设盘':view?'第 '+(view.pos+1)+' 步':practice?names[practice.tier]+' · '+book[move.kind].score+'%':'本关'
 $('#change').textContent='换题'
 $('#explain').textContent='看讲解'
 $('#change').hidden=!practice||!!done
 $('#explain').hidden=!practice||!practice.tier||practice.help||!!done
 $('#coach strong').textContent=(f.trial&&coach.scope?'假设盘 · ':'')+title
 $('#reason').scrollTop=0
 $('#coach small').textContent=done?'完成':(index+1)+' / '+steps.length
 $('#progress').style.setProperty('--progress',(index+1)/steps.length*100+'%')
 $('#reason').textContent=done||f.text
 $('#back').removeAttribute('aria-pressed')
 $('#next').removeAttribute('aria-pressed')
 const menu=!!done&&!!practice
 $('#back').textContent=menu?(round?.focus?'返回复盘':'练习目录'):'上一步'
 $('#back').disabled=!menu&&!index
 $('#back').hidden=!!practice&&!menu&&steps.length===1
 $('#next').textContent=done&&practice?.kind==='trial'&&data.trial64&&data.best[29]!=null&&!round?'过渡训练':done?(round?.length===5?'查看战报':'下一题 →'):f.ask?({digit:'按数字键',cell:'请点空格',reject:'按数字键',derive:'按数字键',contradiction:'点选矛盾',remove:'点格排除',pattern:'点选位置',common:'按数字键'})[f.ask]:'下一步 →'
 $('#next').disabled=!!f.ask&&!done
 if(view){
  $('#back').textContent='上一页'
  $('#next').textContent=index===steps.length-1?(view.pos===view.list.length-1?'返回复盘':'下一步 →'):index===steps.length-2?'看结果':'下一页 →'
 }
 if(practice?.session){
  const {session,tier,card}=practice
  $('#stage').textContent='同类新题 '+(session.pos+1)+'/'+session.queue.length
  $('#difficulty').textContent=f.trial?'假设盘':variantNames[tier]+(practice.eligible?(tier===2?' '+practice.part+'/2':' · 复习'):' · 加练')
  $('#explain').hidden=!!practice.help||!!done
  if(done){
   $('#back').textContent='错题本'
   $('#next').textContent=practice.confirm?'继续检验':session.pos+1<session.queue.length?'下一题 →':'再练新题'
   $('#coach small').textContent='通过 '+card.stage+'/3'
  }
 }
 if(mix)renderMixed()
 if(practice?.personal){
  $('#stage').textContent='教练训练'
  $('#difficulty').textContent=names[practice.tier]
  $('#change').hidden=true
  if(done){
   $('#back').hidden=true
   $('#next').textContent='查看新计划 →'
  }
 }
 if(mix?.run.ticket){
  $('#stage').textContent='教练盲测'
  if(mix.result&&index===steps.length-1)$('#next').textContent='查看新计划 →'
 }
 if(coach.retry){
  renderRetry()
  if(steps.length>1)$('#reason').textContent=f.text
 }
}
function renderLesson(){
 const {a,move,steps,index,mix,done}=coach
 if(!coach.realm)lessonPanel()
 else{
  $('#difficulty').disabled=true
  $('#change').hidden=true
  $('#explain').textContent=t('看讲解','Explain','解説')
  coach.realm.draw()
 }
 const {picked}=coach
 const f=steps[index],board=f.board||a,c=f.c||move.c
 buttons.forEach((b,i)=>{
  const n=board[i]
  const state= picked.has(i)?'chosen':f.red?.includes(i)?'blockedCell':f.gold?.includes(i)?'gold':f.green?.includes(i)?'evidence':f.area?.includes(i)?'region':''
  b.className=state+(a[i]!==n?' simulated':'')+(coach.retry?.pen&&coach.retry.selected===i?' scratch':'')
  b.style.backgroundColor=''
  b.tabIndex=i===(buttons.indexOf(document.activeElement)>=0?buttons.indexOf(document.activeElement):f.gold?.[0]??0)?0:-1
  b.setAttribute('aria-pressed',String(picked.has(i)))
  const shown=(f.show||f.scope?.includes(i))&&!n?c[i].filter(d=>f.ask==='pattern'||f.ask==='contradiction'||!picked.has(i)||d!==move.n):[]
  b.innerHTML=n||(!shown.length?'':'<span class="notes">'+digits.map(d=>'<span class="'+(f.strike===d?'strike':f.mark?.includes(d)&&shown.includes(d)?'match':'')+'">'+(shown.includes(d)?d:'')+'</span>').join('')+'</span>')
  b.setAttribute('aria-label',place(i)+' '+(n||shown.join('、')||'空白')+' '+({gold:'金格',region:'观察区域',blockedCell:'被排除',evidence:'依据',chosen:'已选'}[state]||''))
 })
 keys.forEach((b,i)=>{
  b.className=''
  b.textContent=i+1
  b.setAttribute('aria-label',String(i+1))
  if(mix&&!mix.result&&mix.digit===i+1)b.className='marked'
  b.disabled=!!mix?.result||!!done||!!coach.retry&&steps.length>1||['cell','remove','pattern','contradiction'].includes(f.ask)
 })
}
function feedback(text){
 $('#reason').textContent=text
 $('#reason').animate([{background:'#ffe9b7'},{background:'transparent'}],600)
}
function retry(text){
 noteAttempt('error')
 feedback(text)
}
function respond(input,value){
 if(coach.realm)return coach.realm.input(input,value)
 if(coach.done||coach.review)return
 if(coach.mix)return mixedInput(input,value)
 if(coach.retry)return retryAnswer(input,value)
 const {a,move:m,index,steps,practice,picked}=coach
 const {ask}=steps[index]
 if(!ask)return toast('点「下一步」继续推理')
 if(input==='digit'&&value===0)return
 if(ask==='derive'||ask==='contradiction'){
  if(ask==='derive'){
   if(input!=='digit')return feedback('按数字键，试推这一步。')
   if(value!==steps[index].answer)return retry('检查蓝色区域和金格仍可用的数字。')
  }else{
   if(input!=='cell')return feedback('直接点选棋盘里的格子。')
   const {check}=steps[index]
   if(picked.has(value))picked.delete(value);else picked.add(value)
   renderLesson()
   if(picked.size<check.length)return feedback('已选 '+picked.size+' / '+check.length+' 格，再点可取消。')
   if(!check.every(i=>picked.has(i))){picked.clear();renderLesson();return retry('这一组还能满足条件。仔细看没有候选的位置。')}
  }
  picked.clear();coach.index++;renderLesson();return
 }
 if(ask==='digit'||ask==='reject'||ask==='common'){
  if(input!=='digit')return feedback('请用数字键回答。')
  if(practice)coach.match?.send({op:'answer',n:value})
  if(value!==m.n){
   noteAttempt('error')
   if(ask==='common')return feedback('分别假设中心取两个不同的数，检查两翼被迫留下的共同候选。')
   if(ask==='reject')return feedback('分别试推金格的两个候选。哪一个会令其他空格或某个区域无解？')
   const blocker=peers[m.i].find(t=>a[t]===value)
   if(blocker==null)return feedback('这个候选在之前的推理中已经排除，再检查一次。')
   buttons[blocker].className='blockedCell'
   return feedback(place(blocker)+' 已有 '+value+'，它与金格不能重复。再试一次。')
  }
 }else{
  if(input!=='cell')return feedback('请直接点选棋盘上的空格。')
  if(practice)coach.match?.send({op:'answer',i:value})
  if(ask==='cell'&&value!==m.i){
   noteAttempt('error')
   if(a[value]||!units[m.k].includes(value))return feedback('请在'+house(m.k)+'内选一个空格。')
   const blocker=peers[value].find(t=>a[t]===m.n)
   return feedback(blocker==null?'这个位置已经在前面的推理中被排除。':place(blocker)+' 的同数挡住了这个位置。')
  }
  if(ask==='pattern'){
   if(!m.pattern.includes(value))return retry('请检查这个格子的候选是否符合题目中的组合。')
   picked.add(value);renderLesson()
   if(picked.size<m.pattern.length)return feedback('位置正确！还要找 '+(m.pattern.length-picked.size)+' 格。')
  }
  if(ask==='remove'){
   if(!m.targets.includes(value))return retry(m.pattern.includes(value)?'金格是推理依据，需要保留。':'检查这个空格是否还有候选 '+m.n+'，它是否受金格限制？')
   picked.add(value)
   renderLesson()
   if(picked.size<m.targets.length)return feedback('排除正确！再找 '+(m.targets.length-picked.size)+' 个同样受影响的格子。')
  }
 }
 if(ask==='pattern'||ask==='common'){
  coach.index++;picked.clear();renderLesson();return
 }
 if(practice?.card?.goal&&ask==='cell'){
  const current=coach,x={selected:m.i,digit:m.n,remove:false,unit:m.k}
  return proveStep(a,x,modal,classroom.evidence,(proof,evidence)=>{
   if(coach!==current)return
   if(x.error)noteAttempt('error')
   dialog.close()
   finishPractice()
  })
 }
 if(practice)return finishPractice()
 const lesson=coach
 const {follow,target,session}=coach
 if(ask==='cell'&&(target!=null||coach.global||session.continuous)){
  coach.steps.length=coach.index+1
  coach.steps.push({gold:[m.i],area:units[m.k],ask:'digit',text:coach.global||session.continuous?'定位正确！请用数字键在金格填入刚才追踪的数字。':'定位正确！用数字键填入刚才追踪的数字，再看它如何影响下一格。'})
  coach.index++;renderLesson();return
 }
 // Commit only the player's completed deduction. Incomplete picks and
 // hypothetical boards stay inside the lesson and disappear on exit.
 closeLesson()
 if(m.targets){
  const prev=capture(game,selected)
  boardMatch?.send({op:'remove',i:m.targets[0],n:m.n})
  for(const i of m.targets)game.excluded[i]|=1<<m.n
  record(prev,lesson)
  game.auto=true;single(m.targets[0]);draw();save()
 }else{
  single(m.i)
  if(ask==='cell'){
   setNotes(false)
   return toast('定位正确！请自己在选中格填数')
  }
  enter(value,'fill',lesson)
  if(!health())return
 }
 session.completed++
 if(session.continuous)return beginLesson('board',session)
 if(m.targets)return toast('推理正确，已在自动候选中排除。可撤销')
 if(follow?.length){
  const next=followUp(game.a,m.i,follow,target)
  if(next){
   hintStep(boardMatch,next.move)
   coach={a:game.a,...next,session,index:0,picked:new Set(),practice:null}
   showCoach()
   return
  }
 }
 if(target!=null&&target!==m.i&&!game.a[target]){
  single(target);focusDigit=value;draw()
  toast(place(target)+' 现在可以排除 '+value)
 }else toast('推理正确！'+techniques[m.kind][0])
}
async function returnPlan(){
 const id=(await coach.match.ready).id
 await coach.match.flush()
 location.replace('coach.html#result-'+id)
}
function leaveLesson(){
 if(coach.review?.grid){closeLesson();return gridVictory(false)}
 if(coach.realm)return coach.realm.leave()
 if(coach.practice?.personal||coach.mix?.run.ticket)return returnPlan()
 if(coach.mix){const {back}=coach.mix.run;closeLesson();return back()}
 if(coach.practice?.session){const {back}=coach.practice.session;closeLesson();return back()}
 if(coach.retry){const {back}=coach.retry;closeLesson();return back()}
 const l=coach.review?.l??coach.practice?.round?.reviewLevel
 closeLesson()
 if(l!=null)openReview(l)
}
$('#leave').onclick=leaveLesson
$('#change').onclick=()=>{
 if(coach.mix){
  const x=coach.mix
  x.show=!x.show
  if(x.run.full){x.run.full.show=x.show;save()}
  return renderLesson()
 }
 if(coach.practice?.session)return startVariant(coach.practice.session)
 if(coach.retry){
  const r=coach.retry
  if(coach.done)return startVariant({queue:[r.queue[r.pos]],back:r.back,pos:0})
  r.auto=!r.auto
  coach.steps=[promptFor(r.item,r.auto)]
  return renderLesson()
 }
 const {kind,round,tier}=coach.practice
 closeLesson();startPractice(kind,round,null,tier)
}
$('#explain').onclick=()=>{
 if(coach.realm)return coach.realm.explain()
 if(coach.match&&!coach.done)hintStep(coach.match,coach.move)
 if(coach.mix?.run.full)return hintWhole(coach.mix)
 if(coach.mix)return finishMixed(coach.move,coach.move.targets?.[0]??coach.move.i,true)
 if(coach.retry)return retryPages(true)
 noteAttempt('help')
 coach.steps=frames(coach.a,coach.move)
 coach.index=0;coach.picked.clear();renderLesson()
}
$('#back').onclick=()=>{
 if(coach.realm)return coach.realm.back()
 if(coach.mix?.run.full&&coach.mix.result&&!coach.index)return nextWhole(coach.mix.run,'根据提示完成这一步。')
 if(coach.mix?.run.full&&!coach.mix.result)return wholeMode(false)
 if(coach.mix&&!coach.mix.result){
  coach.mix.message=''
  coach.mix.remove=!coach.mix.remove
  return renderLesson()
 }
 if(coach.retry){
  if(coach.index){coach.index--;return renderLesson()}
  if(coach.steps.length>1)return retryPages(false)
  if(coach.done)return leaveLesson()
  coach.retry.pen=!coach.retry.pen
  return renderLesson()
 }
 if(coach.done){
  if(coach.practice.personal)return returnPlan()
  if(coach.practice.session||coach.practice.round?.focus)return leaveLesson()
  closeLesson();return academy()
 }
 coach.index--;coach.picked.clear();renderLesson()
}
$('#next').onclick=()=>{
 if(coach.realm)return coach.realm.next()
 if((coach.practice?.personal&&coach.done)||(coach.mix?.run.ticket&&coach.mix.result&&coach.index===coach.steps.length-1))return returnPlan()
 if(coach.mix){
  if(!coach.mix.result)return coach.mix.run.full?wholeMode(true):submitMixed()
  if(coach.index===coach.steps.length-1)return coach.mix.run.full?nextWhole(coach.mix.run,'根据提示完成这一步。'):nextMixed(coach.mix.run)
 }
 if(coach.retry){
  if(coach.steps.length>1){
   if(coach.index===coach.steps.length-1)return retryPages(false)
   coach.index++;return renderLesson()
  }
  const {queue,back,pos}=coach.retry
  return pos+1<queue.length?startRetry(queue,back,pos+1):leaveLesson()
 }
 if(coach.done&&coach.practice?.session){
  const s=coach.practice.session
  if(coach.practice.confirm)return startVariant(s)
  return startVariant({...s,pos:Math.min(s.pos+1,s.queue.length-1)})
 }
 if(coach.done)return continuePractice()
 const v=coach.review
 if(v&&coach.index===coach.steps.length-1)return v.pos+1<v.list.length?playStep(v,v.pos+1):leaveLesson()
 coach.index++;renderLesson()
}
function wrongCell(){
 const f=game.incidents?.find(f=>f.fixed==null&&game.a[f.i]===f.n)
 return f?.i??game.a.findIndex((n,i)=>n&&n!==answer[i])
}
function reviewHelp(locate=false){
 if(!$('#checkHelp').hidden&&$('#checkHelp').dataset.step!=='2')return $('#checkHelp button').click()
 const i=wrongCell()
 if(i<0)return
 const n=game.a[i],clue=peers[i].find(j=>game.a[j]===n)
 const possible=candidates(game.a,i)
 const panel=$('#checkHelp')
 $('#toast').style.opacity=0
 for(const key of keys)key.classList.remove('focused')
 const root=game.incidents?.find(f=>f.i===i&&f.n===n&&!f.parent&&f.goal)
 if(root)game.returnGoal=root.goal
 function step(stage){
  if(stage===1){
   game.locations=(game.locations||0)+1
   for(const f of game.incidents||[])if(f.i===i&&f.fixed==null)f.located=game.seconds
   single(i);draw();save()
  }
  const area=clue==null?'第 '+(row(i)+1)+' 行':house(units.findIndex(u=>u.includes(i)&&u.includes(clue)))
  const messages=[clue==null?'先查'+area+'，逐格对照已有数字。':'找一找，'+area+' 是否有两个 '+n+'？点出已有的同数。',place(i)+' 需要复查。可以自己改，或再看依据。',
   clue==null?'仅看行列宫可选 '+possible.join('、')+'。'+(possible.length>1?'还不能只凭这格确定。先标记，再找别处。':'检查此前的依据。'):place(clue)+' 已经有 '+n+'，'+area+' 内不能重复。先擦除，再找唯一位置。']
  const zone=clue==null?row(i):units.findIndex(u=>u.includes(i)&&u.includes(clue))
  for(const [j,b] of buttons.entries()){
   b.classList.remove('same','peer','firstArea','firstTarget','firstClue')
   if(stage===0){b.classList.remove('active');b.style.backgroundColor='';b.setAttribute('aria-pressed','false')}
   b.setAttribute('aria-label',b.getAttribute('aria-label').replace(/ (目标|依据|观察区)$/,''))
   if(units[zone].includes(j)){
    b.classList.add('firstArea')
    b.setAttribute('aria-label',b.getAttribute('aria-label')+' 观察区')
   }
  }
  panel.hidden=false;panel.dataset.step=stage
  panel.innerHTML='<span role="status">'+messages[stage]+'</span><button>'+['定位一格','看依据','擦除此格'][stage]+'</button>'
  panel.querySelector('button').onclick=()=>stage===2?(single(i),enter(0)):step(stage+1)
  if(stage===2&&clue==null&&possible.length>1){
   const note=document.createElement('button')
   note.textContent='改成候选'
   note.onclick=()=>{
    single(i);enter(0)
    if(!game.auto)game.marks[i]=possible.reduce((mask,d)=>mask|1<<d,0)
    else game.excluded[i]=0
    draw();save();toast('先找别处的确定数，稍后再回来看。')
   }
   panel.append(note)
  }
  if(stage===2&&clue!=null){
   buttons[clue].classList.add('firstClue')
   buttons[clue].setAttribute('aria-label',buttons[clue].getAttribute('aria-label')+' 冲突依据')
  }
 }
 game.hints++;game.assisted=true;hintStep(boardMatch,{i});save()
 step(locate?1:0)
}
$('#hint').onclick=()=>{
 if(assistance()==='cert')return leaveExam()
 if(brush!==null)setNotes(false)
 if(!health())return victory(false)
 if(wrongCell()>=0)return reviewHelp(!game.a.includes(0))
 if(tutorial||focusMode()||data.classicHints64||data.school?.coach){if(!classroom.hint())beginLesson();return}
 const plan=(gridId!==null&&gridPlan(game.a,game.excluded))||boardGuide(game.a,game.excluded)
 if(!plan)return beginLesson()
 const move=plan.move
 const session={continuous:false,completed:0}
 let counted=false
 scaffold({modal,a:game.a,plan,grid:classroom.evidence,
  focusCell:i=>{if(i!=null){single(i);cellFirst=true;draw()}},bookmark:m=>rememberCase(m,true),
  full:p=>beginLesson('board',session,p),cell:game.a[selected]?null:()=>beginLesson('cell',session),
  transfer:m=>gridId!==null&&advanced.includes(m.kind)?classroom.preview(m.kind):testProof(m.kind,()=>{}),
  bridge:!free&&gridId===null&&level>=20&&level<=34?crossing:null,
  remember:step=>{
   if(!counted){
    rememberCase(move)
    counted=true;game.hints++;game.assisted=true
    hintStep(boardMatch,move);sawHint(game,move)
    data.lessonFocus={kind:move.kind,at:Date.now(),level}
   }
   game.hintDepth=Math.max(game.hintDepth||0,step);save()
  }})
}
function zoomCell(){
 const i=selected
 if(!health()||game.a[i])return toast('先选一个空格，再放大候选。')
 const mask=visible(game,i)
 modal(place(i)+' · '+(game.auto?'编辑候选':'手写标记'),'<div class="zoomDigits">'+digits.map(n=>'<button data-zoom="'+n+'" aria-pressed="'+!!(mask&1<<n)+'" '+(noteMask(game,i)&1<<n?'':'disabled')+'>'+n+'</button>').join('')+'</div><p>'+(assistance()==='cert'?'独立认证中。只显示你的手写标记，点数字可添加或取消。':'点数字切换。灰色数字已在行、列或宫内出现。')+'</p>',[['回到棋盘',null,true]])
 for(const b of article.querySelectorAll('[data-zoom]'))b.onclick=()=>{
  const n=+b.dataset.zoom,prev=capture(game,i)
  if(toggle(game,[i],n,!game.auto)){record(prev);save();draw();b.setAttribute('aria-pressed',!!(visible(game,i)&1<<n))}
 }
}
$('#zoomCell').onclick=zoomCell
$('#zoomCell').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();zoomCell()}}
const book=data.training??={}
let mode='auto'
function rememberPractice(p,task){
 p.recent=[...p.recent.slice(-15),task.a.join('')]
 if(task.source)p.seeds=[...(p.seeds||[]).slice(-5),task.source]
 save()
}
async function personalLesson(route=launch){
 try{
  const [,kind,track]=route.split('/')
  const lesson=await api('coach',{uid:storage.uid,action:'start',kind:kind||undefined,track})
  if(lesson.blind)return await nextMixed({all:entries(data),back:returnPlan,plan:[lesson.kind],results:[],ticket:lesson.issued})
  await startPractice(lesson.kind,null,lesson)
 }catch(e){
  modal('训练暂未开始','<p>请检查登录和网络状态，也可以返回计划选择其他练习。</p>',[['返回计划',()=>location.replace('coach.html'),true]])
 }
}
// The sandbox only edits frames. No assumptions enter the live solution.
function trialLab(steps,m){
 const lab=steps.slice()
 const fail=lab.at(-2)
 if(!fail.trial)return lab
 const {empty,k}=m.fail
 lab.splice(-2,0,{...fail,red:[],ask:'contradiction',check:empty!=null?[empty]:units[k],
  text:empty!=null?'假设下有一个空格没有候选。找出它，再撤回假设。':'哪一'+(k<9?'行':k<18?'列':'宫')+'没有位置放 '+m.fail.n+'？点齐这一组的九格。'})
 const step=m.trace[1]
 if(step&&!step.targets){
  const prior=lab[0]
  lab.splice(1,0,{...prior,gold:[step.i],ask:'derive',answer:step.n,
   area:step.k>=0?units[step.k]:peers[step.i],text:'假设成立时，金格必须填几？按数字键继续推演。'})
 }
 return lab
}
async function startPractice(kind,round=null,lesson=null,forcedTier){
 const p=profile(book,kind)
 const tier=forcedTier??lesson?.tier??((round||mode==='auto')?tierFor(p):Number(mode))
 const task=await exercise({type:'exercise',kind,tier},()=>generate(kind,tier,p.recent,p.seeds),lesson?.issued)
 if(!task){toast('暂时没有生成合适的题目，请再试一次');return}
 rememberPractice(p,task)
 const practice={kind,tier,before:p.score,round,personal:!!lesson}
 let steps=questions(task.a,task.move,tier)
 if(!tier&&kind==='trial'&&!lesson)steps=trialLab(steps,task.move)
 if(tier===1&&kind==='wing'){
  const [center]=task.move.pattern
  steps[0]={...steps[0],gold:[center],area:[],mark:[],text:'只给中心格。自己找出两翼，点齐能排除候选 '+task.move.n+' 的格子。'}
 }
 coach={...task,practice,steps,index:0,picked:new Set()}
 showCoach()
}
function noteAttempt(event){
 const task=coach.practice
 if(!task){
  if(coach.session&&event==='error'){miss(game,coach.move.i,coach.move);save()}
  return
 }
 if(event==='finish'&&!task.finished){
  const day=new Date().toDateString()
  if(data.practiceToday?.day!==day)data.practiceToday={day,count:0}
  data.practiceToday.count++
  if(task.session)data.practiceToday.review=(data.practiceToday.review||0)+1
  if(data.lessonFocus?.kind===task.kind&&!task.error&&!task.help)delete data.lessonFocus
 }
 if(task.session)assessVariant(task,event)
 else attempt(profile(book,task.kind),task,event)
 save()
}
function finishPractice(){
 const {practice:task,move:m,picked}=coach
 if(task.kind==='trial'&&task.tier===0&&!task.session)data.trial64=true
 noteAttempt('finish')
 const p=profile(book,m.kind)
 const clean=!task.error&&!task.help
 const result=task.error?'重试通过':task.help?'讲解后通过':task.tier===2?'指定目标答对':task.tier===1?'应用通过':'跟练完成'
 const delta=p.score-task.before
 const progress=delta?'（'+(delta>0?'+':'')+delta+'）':''
 const next=tierFor(p)
 let advice=clean?techniques[m.kind][1]:'已安排同类题强化。'
 if(clean&&p.need)advice=nextGoal(p)
 else if(clean&&next>task.tier)advice='推荐进入「'+names[next]+'」阶段。'
 if(p.score>=90&&task.before<90)advice='专项达标。可到混合盲测证明，两周后复习。'
 coach.done=result+' · 专项进度 '+p.score+progress+'。'+advice
 if(task.personal)coach.done=result+'。'+techniques[m.kind][1]+' 返回计划查看评估。'
 if(task.session){
  coach.done=(task.assisted?'本次有错答或讲解，回到基础。':'新题一次答对！')+task.message+'。'
 }
 save(false,true)
 if(task.round)task.round.push({kind:m.kind,clean})
 if(!m.targets)picked.add(m.i)
 if(m.kind==='trial')picked.add(m.pattern[0])
 renderLesson()
}
function continuePractice(){
 const {round,kind}=coach.practice
 closeLesson()
 if(!round&&kind==='trial'&&data.trial64&&data.best[29]!=null)return crossing()
 if(!round)return startPractice(kind)
 if(round.length<5){
  const next=round.focus?(round.at(-1).clean?round.focus[round.length%round.focus.length]:kind):recommend(book,round.map(r=>r.kind))
  return startPractice(next,round)
 }
 const weak=[...new Set(round.filter(r=>!r.clean).map(r=>techniques[r.kind][0]))]
 modal('强化训练完成','<p>5 题中有 <b>'+round.filter(r=>r.clean).length+'</b> 题一次通过</p><p>'+
  (weak.length?'下次优先巩固 '+weak.join('、'):'本轮全部一次通过！')+'</p>',
  [['再练 5 题',()=>round.focus?reviewDrill(round.reviewLevel,round.focus):startPractice(recommend(book),[]),true],
   ...(round.focus?[['返回复盘',()=>openReview(round.reviewLevel)]]:[]),['查看掌握度',academy]])
}
function relatedSkills(){
 if(!free)return ''
 const [,types,hidden,count]=challenges[world][numberOf(level)]
 const skills=[...(hidden?['hidden']:[]),...types]
 if(!skills.length)skills.push('last','single')
 return '<div class="related"><b>本题参考解法'+(count?' · '+count+' 步排除':'')+'</b><div>'+skills.map(k=>'<button data-kind="'+k+'">'+techniques[k][0]+'</button>').join('')+'</div></div>'
}
// Opening the syllabus is free. Starting a live step follows the normal hint and review path.
const liveMove=m=>({...m,kind:({house:'hidden',line:'hidden',block:'point',pair:'hiddenPair',combo:'boxPair'})[m.kind]||m.kind})
const classroom=school(data,save,modal,
 ()=>assistance()!=='cert'&&!coach&&health()&&game.a.every((v,i)=>!v||v===answer[i])?game.a.slice():null,
 m=>{
  game.hints++
  hintStep(boardMatch,m)
  game.lastLesson=liveMove(m).kind
  if(kinds.includes(game.lastLesson))data.lessonFocus={kind:game.lastLesson,topic:m.kind,at:Date.now(),level}
  sawHint(game,liveMove(m))
  save()
 },
 m=>{
  if(game.a[m.i]||answer[m.i]!==m.n)return
  setNotes(false);single(m.i)
  enter(m.n,'fill',{move:liveMove(m),scope:'board'})
 },{
  coachLesson:k=>{dialog.close();personalLesson('coach/'+k)},
  coach:()=>api('coach',{uid:storage.uid,action:'read'}),
  uid:storage.uid,online:!$('#lobby').hidden,academy,notebook:()=>notebook(),
  due:()=>startVariant({queue:entries(data).filter(e=>dueNow(e.card)&&e.card.cause64!==0).slice(0,5),pos:0,back:()=>classroom.plan()}),
  mix:()=>startMixed(entries(data),()=>classroom.plan()),
  train:k=>{dialog.close();startPractice(k)},
  act,lab,graduation,boardEvidence,testProof:k=>testProof(k,()=>classroom.plan()),pathway:()=>pathway(gridId!==null?50:free?data.campaign||0:level),certify:chooseExam,bridge:crossing,passport,diagnostic,apprentice,
  preview:k=>classroom.preview(k),
  warmup:k=>campaignProgress(data).open?warmup(k,modal,()=>map({realm:'front',practice:true}),null,()=>classroom.preview(k)):
   warmup(k,modal,()=>classroom.plan(),t('回到今日训练','Return to plan','今日の練習へ'),()=>classroom.preview(k)),
  boost:id=>{dialog.close();startGrid(id,'boost')},
  realm:()=>map({realm:'front',practice:true}),map:()=>map(),resume:()=>{dialog.close();if(!health()){if(gridId!=null||level>=49)map();else resume(level+1)}}
 })
const openSchool=classroom.open
$('#school').textContent='✦ '+schoolTitle
$('#school').onclick=openSchool
function academy(){
 const pick=recommend(book)
 const cards=entries(data)
 const pending=cards.filter(e=>e.card.stage===mastered&&!e.card.verified).length
 const done=kinds.filter(k=>book[k].score>=90).length
 const finished=kinds.reduce((n,k)=>n+book[k].finished,0)
 const need=kinds.filter(k=>book[k].need).length
 modal('技巧练习',`
  <div class="courseIntro">
  <button id="toPlan" translate="no">✦ ${t('今日训练 · 技巧成长档案','Today · Skill record','今日の練習・習得状況')}</button>
  <button id="toSchool" translate="no">✦ ${schoolTitle} · 14 ${t('课','lessons','レッスン')} →</button>
  <a href="variants.html">变体秘境 · 杀手、对角线、温度计 →</a>
  ${storage.uid?'<a href="coach.html">智能教练 · 查看个人学习计划 →</a>':''}
  <div class="overview"><span>已掌握 <b>${done}/10</b></span><span>已完成 <b>${finished}</b></span><span>待巩固 <b>${need}</b></span></div>
  <button id="allBook">错题本 · ${cards.filter(e=>dueNow(e.card)).length} 待复习${pending?" · "+pending+" 待混合检验":""}</button>
  <button id="drill" class="primary"><b>强化训练 · 5 题 →</b><span>先练${techniques[pick][0]} · ${reasonFor(book[pick])}</span></button>
  ${data.lastReview!=null?'<button id="lastReview">上次通关复盘</button>':''}
  ${relatedSkills()}
  <div class="tier"><b>专项练习</b><select aria-label="练习阶段" id="tier">
  <option value="auto">自动分级</option>${names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></div>
  <details><summary>掌握度如何计算？</summary>跟练有分步引导，应用减少高亮，独立需要自行推理。首次答对分别加 15、15、10 分，最高可达 30、60、100 分。90 分算专项掌握。错题本另需通过混合检验。每题答错扣 12 分，只看讲解扣 4 分，重试完成不加分。连续两题在推荐或更高阶段一次通过可解除巩固。强化训练按弱项、到期复习与进度自动选题。数据保存在本浏览器。</details>
  </div><div class="courseGrid">`+kinds.map((k,i)=>{
   const p=book[k]
   const [title,desc]=techniques[k]
   const discovery=data.discovery?.[k]
   const due=p.due&&p.due<=Date.now()
   const state=p.need?'待巩固':due?'待复习':label(p)
   return `<button class="course" data-kind="${k}">
   <strong>${String(i+1).padStart(2,'0')}　${title}<small class="${p.need||due?'review':''}">${state} · ${p.score}%</small></strong>
   <span>${desc}</span>
   ${discovery?`<span>混合训练 · 独立发现 ${discovery.clean} / ${discovery.attempts} 次</span>`:""}
   <progress max="100" value="${p.score}"></progress>
   ${p.finished||p.need?`<span>完成 ${p.finished} · 一次通过 ${p.clean} · 独立答对 ${p.solo} · 连对 ${p.streak}</span>`:''}
   ${p.finished||p.need?'<span class="goal">'+nextGoal(p)+'</span>': ""}
   </button>`
  }).join('')+'</div>')
 $('#toPlan').onclick=classroom.plan
 $('#toSchool').onclick=openSchool
 $('#allBook').onclick=()=>notebook()
 if($('#lastReview'))$('#lastReview').onclick=()=>openReview(data.lastReview)
 $('#tier').value=mode
 $('#tier').onchange=e=>mode=e.target.value
 $('#drill').onclick=()=>{dialog.close();startPractice(pick,[])}
 article.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{dialog.close();startPractice(b.dataset.kind)})
}
$('#academy').onclick=academy
dialog.addEventListener('close',()=>{
 if(!dialog.open)topOfGame()
 if(!dialog.open&&!coach?.realm&&['#realms','#drills'].includes(location.hash))history.replaceState(null,'',gridId===null?location.pathname:(game.boost?'#boost/':'#grid/')+gridId)
})
function startStation(id){
 const task=station(data,id,immediate=>save(false,immediate),renderLesson,(realm,seal)=>{
  closeLesson();map({realm,seal,practice:true})
 },startStation)
 if(!task)return map({realm:'front',practice:true})
 dialog.close()
 history.replaceState(null,'','#realms/'+id)
 document.body.classList.add('inRealm')
 coach=task
 showCoach()
}
function map(options){
 const r=activeTrail(data)
 const startAt=options?.j!=null||options?.realm!=null?options:gridId!==null?{realm:gridId}:r?{j:r.j,route:r}:undefined
 showAtlas({data,startGrid,startStation,worlds,ranks,modal,duration,review:openReview,startAt,save:()=>save(false,true),
  resume(l,again,trip){dialog.close();load(l,again,trip??null);if(!health())victory(false)}})
}
$('#map').onclick=map
$('#coins').onclick=()=>{
 modal('棋盘配色 · '+data.coins+' 金币','<p>远征首通获得 10 金币，首领关 50 金币。自由挑战首通按难度奖励 10 至 50 金币。选择喜欢的选中格颜色。</p>',skins.map((s,i)=>[s+(data.skin===i?' ✓':data.owned.includes(i)?' · 已拥有':' · '+skinPrices[i]+' 金币'),()=>{
  if(!data.owned.includes(i)){
   if(data.coins<skinPrices[i])return toast('金币不足，继续闯关吧')
   if(!confirm(t('兑换配色？','Unlock this color?','この色と交換しますか？')+' '+data.coins+' − '+skinPrices[i]+' → '+(data.coins-skinPrices[i])))return
   data.owned.push(i);data.coins-=skinPrices[i]
  }
  data.skin=i;save();draw()
 }]))
 article.querySelectorAll('button').forEach((b,i)=>b.style.background=colors[i])
}
$('#settings').onclick=function settings(){
 modal('游戏设置','<p translate="no">'+t('进度会自动保存在本机。换设备前，请确认同步完成或导出存档。','Saved locally. Check sync or export before changing devices.','端末を替える前に同期を確認するか、保存データを書き出してください。')+'</p>',[['focus','纯净数独'],['highlight','高亮同行、同列和同宫'],['counts','显示数字剩余数量'],['classicHints64','直接分步讲解（跳过五级提示）']].map(([key,name])=>[name+' · '+((key==='focus'?focusMode():data[key])?'开':'关'),()=>{
  if(key==='focus')localStorage.setItem('quest.focus',document.body.classList.toggle('focusBoard')?'1':'0')
  else{data[key]=!data[key];save()}
  battle.reset();draw();settings()
 }]).concat([[t('我的账号与云存档','Account & cloud saves','アカウント'),()=>{save(false,true);location.assign('account.html')}],['个人成长中心',center66],[t('跨设备同步与备份','Sync & backup','同期とバックアップ'),()=>{save(false,true);location.assign('sync.html')}],['外屏专注模式 · '+(data.quiet65?'开':'关'),()=>{data.quiet65=!data.quiet65;document.body.classList.toggle('quiet65',data.quiet65);save();settings()}],['外屏紧凑布局 · '+(data.compact64===false?'关':'开'),()=>{
  data.compact64=data.compact64===false;document.body.classList.toggle('fullLayout',!data.compact64);save();settings()
 }],['成长档案',passport],['新手训练营',apprentice],['引导强度 · '+modes[assistance()],modeMenu],['证明本局一步',boardEvidence],['30 秒规则演示',()=>rulesDemo(modal)],['分阶段训练',()=>pathway(level)],[t('入门指引','Beginner guide','入門案内')+' · '+(data.hideTrail||data.showTools?t('恢复','Restore','再開'):t('收起','Hide','閉じる')),()=>{
  const on=data.hideTrail||data.showTools
  data.hideTrail=!on;data.showTools=false
  if(level===0&&gridId===null&&data.intro!==4){
   data.intro=on&&!game.log.length?0:'skip'
   if(data.intro===0)single(16)
  }
  if(on){game.auto=false;setNotes(false)}
  save();draw()
 }]]))
}
$('#pause').onclick=()=>modal('远征暂停','<p>当前用时 '+duration(game.seconds)+'</p>',[['继续游戏',null,true],['游戏首页',()=>location.assign('./')]])
$('#restart').onclick=()=>modal('重新开始？','<p>本关填写的数字、笔记和计时将清空。<br>保留金币和通关纪录。</p>',[['重新开始',()=>gridId===null?load(level,true):startGrid(gridId,game.boost?'retryBoost':'restart'),true],['取消']])
$('#help').onclick=()=>modal('玩法指南',
 '<div class="study"><div class="rulesIntro" translate="no">'+
 ['▰','▮','▦'].map((v,i)=>'<b>'+v+' '+[t('横行','Row','行'),t('竖列','Column','列'),t('九宫格','Box','枠')][i]+'</b>').join('')+'</div>'+
 '<p>每行、每列和每个粗线九宫格都要填入 1 到 9，每个数字只出现一次。</p><p>选中空格后点击数字。填数时不提示对错。填满后若未通关，请自行检查或点「提示」。每次错填在通关时加计 10 秒。</p>'+
 '<details><summary translate="no">'+t('地图与挑战','Map and challenges','マップと挑戦')+'</summary><p>「自由挑战」可任选难度和题号，每题独立存档。打开「关卡地图」跟着骑士找下一关。点击路标查看关卡，攻下城堡可获得区域印章。自由挑战中点「技巧练习」可专项练习本题涉及的技巧。</p></details>'+
 '<details><summary translate="no">'+t('提示与复盘','Hints and review','ヒントと復習')+'</summary><p>点「提示」会分析全盘，先说明从哪里入手和原因，再逐步高亮。想专门研究某一格，先点空格，再点「提示」切换到「选中格」。切换不重复计次。打开「连续教学」后，每完成一次填数或排除，系统都会重新分析全盘并自动开始下一步，直到通关。左右方向键翻页，点「退出」或按 Esc 随时回到游戏。教学期间暂停计时，答错不扣时。通关后可打开「通关复盘」，按技巧回看高亮推理，或直接练习本关弱项。在「技巧练习」中也能打开上次通关复盘和全部错题。错题本会收录通关时有错答或提示的步骤，通过三档新题后，再到混合训练里自行找出突破口，完成掌握检验。整盘混合训练会保留已经证明的候选排除，通关后可逐步回看、强化弱项。</p></details>'+
 '<details><summary translate="no">'+t('标记与快捷键','Notes and shortcuts','メモとショートカット')+'</summary><p>先点辅助数字，再连续点不同空格，再点同一格会取消。点同一个数字、点「填数」或按 Esc 结束连标。已选空格时，可先点「连标」再选数字。</p><p>选中空格后，在棋盘下的「辅助标记」一排点几个可能的数字，再点可单独取消。蓝底小数字是手写标记。长按大数字或按 Shift 加数字也能标记。点已填数字可高亮全盘相同数字和候选。</p><p>「自动候选」根据行、列、宫计算，不读取答案。点「改候选」后用大数字键逐个排除，再点恢复。关闭自动候选可回到独立保存的手写笔记。</p><p>「多选」可同时编辑多个空格。点数字补齐所有允许的位置，全部已有时再点就移除。点「填数」结束多选。</p><p>方向键移动，N 切换大键盘的输入方式，A 切换自动候选，Shift + 数字临时标记，Shift + 点击多选，退格擦除，Ctrl / ⌘ + Z 撤销，加 Shift 重做。</p></details></div>',
 [['30 秒规则演示',()=>rulesDemo(modal)],[t('练习标记','Try pencil marks','メモ練習'),()=>primer(modal,()=>{data.showTools=true;draw()})],['开始挑战',null,true]])
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(coach){
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
  if(e.key==='Escape')return leaveLesson()
  if(e.target.tagName==='SELECT')return
  if(e.target.parentNode===$('#board')&&e.key.startsWith('Arrow')){
   const i=buttons.indexOf(e.target),j=i+({ArrowLeft:-1,ArrowRight:1,ArrowDown:9,ArrowUp:-9}[e.key]||0)
   e.preventDefault()
   if(buttons[j]){e.target.tabIndex=-1;buttons[j].tabIndex=0;buttons[j].focus()}
   return
  }
  if(e.key==='ArrowRight')return $('#next').click()
  if(e.key==='ArrowLeft'&&!$('#back').hidden)return $('#back').click()
  if(/^[1-9]$/.test(e.key))return respond('digit',+e.key)
  return
 }
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();return $(e.shiftKey?'#redo':'#undo').click()}
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.repeat&&!e.key.startsWith('Arrow'))return
 if(tutorial&&['a','n'].includes(e.key.toLowerCase()))$('#firstSteps button').click()
 if(e.key.toLowerCase()==='a')return $('#auto').click()
 if(e.key==='Escape')return setNotes(false)
 if(e.shiftKey&&/^(Digit|Numpad)[1-9]$/.test(e.code))return enter(+e.code.at(-1),'manual')
 if(/^[1-9]$/.test(e.key))enter(+e.key)
 if(['Backspace','Delete','0'].includes(e.key))enter(0)
 if(e.key.toLowerCase()==='n')$('#note').click()
 const delta={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key]
 if(delta){e.preventDefault()
  if(brush!==null)return
  const next=(selected+delta+81)%81
  if(multi&&!e.shiftKey)single(next)
  select(next,e.shiftKey);buttons[next].focus({preventScroll:true})}
})
data.reports??={}
data.notebook??={}
migrateNotebook(data)
for(const [l,report] of Object.entries(data.reports)){
 if(!data.notebook[l])collect(data,+l,report,readReport)
}
// Direct bookmarks also work when the player is already on play.html.
window.addEventListener('hashchange',()=>{
 if(/^#(grid|boost)\/\d{1,2}$/.test(location.hash)){
  const [type,id]=location.hash.slice(1).split('/')
  if(gridId!==+id||!!game.boost!==(type==='boost'))startGrid(+id,type==='boost'?'boost':'resume')
 }
})
const launch=location.hash.slice(1)
const [intent66,kind66]=launch.split('/')
const lesson66=['prove','judge'].includes(intent66)&&Object.hasOwn(subjects,kind66)
const frontier=levels.findIndex((_,i)=>data.best[i]==null)
if(!focusMode()&&data.intro==null&&(!launch||launch==='campaign'||['steps','camp','profile','intro'].includes(launch)||launch==='rules'||launch==='plan')&&!data.best.some(n=>n!=null)&&!data.games[0]?.log?.length&&!data.level)data.intro=0
if(launch==='campaign'&&!data.best.some(n=>n!=null)){
 data.direct64=true
 if(data.steps65&&data.steps65.index<5)data.steps65.skipped=true
}
const previousRealm=data.realmResume
load(launch==='campaign'&&frontier>=0?frontier:data.level)
// Opening a study menu must not discard the last active realm.
if(previousRealm&&(lesson66||launch==='next'||['steps','camp','profile','map','realms','challenge','help','rules','settings','plan','resume','school','academy','notebook'].includes(launch))){
 data.realmResume=previousRealm
 save()
}
if(launch)history.replaceState(null,'',location.pathname)
if(/^realms\/\d{1,2}$/.test(launch))startStation(Number(launch.split('/')[1]))
else if(/^boost\/\d{1,2}$/.test(launch))startGrid(Number(launch.split('/')[1]),'boost')
else if(/^grid\/\d{1,2}$/.test(launch))startGrid(Number(launch.split('/')[1]))
else if(launch==='realms'||launch==='drills')map({realm:'front',practice:launch==='drills'})
else if(launch==='map')map({j:activeTrail(data)?.j??(frontier<0?4:Math.floor(frontier/10))})
else if(launch==='challenge')catalog()
else if(launch==='help')$('#help').click()
else if(launch==='camp')apprentice()
else if(launch==='steps')foothills()
else if(launch==='next')act()
else if(lesson66&&intent66==='judge')judge66(kind66)
else if(lesson66)testProof(kind66,center66)
else if(launch==='profile')passport()
else if(launch==='rules')rulesDemo(modal)
else if(launch==='settings')$('#settings').click()
else if(launch.split('/')[0]==='coach')classroom.plan()
else if(launch==='plan')classroom.plan()
else if(launch==='resume')classroom.resume()
else if(launch==='school')openSchool()
else if(launch==='academy')academy()
else if(launch==='notebook')notebook()
else if(!health())victory(false)
setInterval(()=>{
 if(!coach&&!dialog.open&&!document.hidden&&health()){
  $('time').textContent=duration(++game.seconds)
  if(game.seconds%(gridId===null?5:15)===0)save(gridId===null)
 }
},1000)
window.addEventListener('pagehide',()=>save(gridId===null))
