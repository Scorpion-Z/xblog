import {mentor} from './mentor.js'
import {growth} from './growth.js'
import {trials} from './advanced-check.js'
import {words as t,lang} from './global.js'
import {names,title} from './course-words.js'
import {classic,lessons} from './course-engine.js'
import {phase,available,earned,reviewDue,counterpart,stationFor} from './mastery.js'
import {techniques} from './tutor.js'
import {translate} from './locales.js'
import {collection} from './companions.js'
import {friends} from './familiar-words.js'
import {campaignProgress,kinds as advanced} from './realm-rules.js'
import {skillName,focus} from './realm-adaptive.js'
import {recommend,kinds} from './training.js'
import {entries,dueNow} from './notebook.js'

const labels=[
 t('认识','Learn','知る'),t('跟练','Guided','ガイド'),t('独立','Solo','自力'),
 t('辨认','Identify','判別'),t('实战','Full grid','実戦'),t('次日通过','Day 1','翌日'),t('跨日掌握','Retained','習得')]
const academy=k=>translate(techniques[k][0],lang)
const date=at=>new Date(at).toLocaleDateString(lang,{month:'numeric',day:'numeric'})
export function planView(data,{message,links,display,practice,certification,failures,menu,exam,frontier,pending}){
 const {skills,run,field,passed}=data.school
 const queue=[]
 const next=(label,reason,action)=>queue.push({label,reason,action})
 const open=campaignProgress(data),weak=focus(data)
 const due=entries(data).filter(e=>dueNow(e.card)&&e.card.cause64!==0)
 const missed=data.school.failures.filter(f=>!f.repaired)
 const advancedSkills=trials(data)
 const expert=advancedSkills.find(v=>v.ready)
 const review=classic.filter(k=>available(skills[k])).sort((a,b)=>Number(reviewDue(skills[b]))-Number(reviewDue(skills[a])))
 const key=['house','line','single','block','pair','combo'].find(k=>!skills[k]?.full&&!available(skills[k]))
 const current=data.campaign??data.level
 const ridge=current===30||data.best[29]!=null&&data.best[30]==null
 const pick=recommend(data.training),p=data.training[pick]
 const minutes=t(' 分钟',' min','分')
 const s=mentor(data)
 if(!field&&s.diagnostic&&!s.reviews)next('3 题摸底','按实际推理推荐 · 5 分钟',links.diagnostic)
 if(!field&&data.camp64&&!data.camp64.completed&&!data.camp64.skipped&&!s.cleared)next('继续训练营','我的下一站',links.apprentice)
 if(field&&classic.includes(field.p.kind))next(t('继续实战','Finish grid','実戦の続き'),(names[field.p.kind]||skillName(field.p.kind))+' · 10'+minutes,()=>certification(field.p.kind))
 if(document.body.classList.contains('beginner'))next(t('四步入门','First steps','入門'),t('行、列、宫','Rows, columns, boxes','行・列・枠')+' · 2'+minutes,links.resume)
 if(due.length)next(t('错题换新练','Review mistakes','間違いの復習'),academy(due[0].card.kind)+' · 3'+minutes,links.due)
 if(!field&&review.length){
  const k=review[0]
  next(reviewDue(skills[k])?t('跨日复测','Delayed check','復習'):t('独立辨认','Identify a move','自力判別'),(skills[k].retry?t('上次需要帮助','Retry','再挑戦'):t('陌生棋盘 · 选一步并证明','Fresh proof','新問で証明'))+' · 3'+minutes,()=>certification(k))
 }
 const retest=kinds.find(k=>data.reasoning?.[k]?.next<=Date.now())
 if(retest)next(academy(retest),'点格复测 · 3'+minutes,()=>links.testProof(retest))
 const asked=data.lessonFocus
 const active=asked&&!(skills[asked.topic]?.full>=asked.at)&&!(data.reasoning?.[asked.kind]?.proofs?.at(-1)?.at>=asked.at)&&kinds.includes(asked.kind)&&Date.now()-asked.at<7*86400000
 const barrier=data.lastBarrier
 const freq=barrier&&Date.now()-barrier.at<7*86400000?[barrier.kind,barrier.count]:kinds.map(k=>[k,(data.training[k]?.errors||0)+(data.training[k]?.helps||0)+entries(data).filter(e=>e.card.kind===k&&e.card.stage<3).length]).sort((a,b)=>b[1]-a[1])[0]
 const pendingProof=data.diagnostic64?.pending?.[0]
 if(pendingProof)next('摸底补练 · '+academy(pendingProof),'换一盘证明 · 3 分钟',()=>links.testProof(pendingProof))
 if(s.cleared>=10&&data.diagnostic64&&!pendingProof&&!s.reviews){
  if(s.topic)next('补齐依据 · '+academy(s.topic),'按摸底推荐 · 3 分钟',()=>links.testProof(s.topic))
  else if(s.missing>=1&&s.missing<=4)next('独立认证','验证陌生整盘',links.certify)
 }
 if(ridge)next('第 31 关前 · 过渡训练','先练删数和反证 · 5'+minutes,links.bridge)
 if(key&&['line','single'].includes(key))next(names[key],'下一项目标 · 3'+minutes,()=>practice(key))
 if(active)next(asked.topic&&classic.includes(asked.topic)?names[asked.topic]:academy(asked.kind),t('本周求助过','Recent hint','最近のヒント')+' · 3'+minutes,()=>classic.includes(asked.topic)?practice(asked.topic):links.train(asked.kind))
 if(freq[1]&&(!active||freq[0]!==asked.kind))next(academy(freq[0]),'常见卡点 · 3'+minutes,()=>links.train(freq[0]))
 if(key&&!['line','single'].includes(key))next(names[key],(skills[key]?.missed?t('上次未通过','Retry','再挑戦'):(skills[key]?.seen?'指定练习':labels[1]))+' · 3'+minutes,()=>practice(key))
 if(current>=10&&current<50&&!ridge)next('本阶段短练','随主线学习 · 3'+minutes,links.pathway)
 if(expert&&!field)next(t('九域盲测','Realm test','初見の試練'),t('选出依据和排除格','Prove an elimination','除外を証明')+' · 5'+minutes,()=>certification(expert.kind))
 if(weak&&open.open)next(skillName(weak.k),t('九域强化','Realm practice','特訓')+' · 12'+minutes,()=>links.boost(weak.id))
 if(p.need||p.due&&p.due<=Date.now()||passed[4])next(academy(pick),t('学院专项','Academy','学院')+' · 3'+minutes,()=>links.train(pick))
 next(t('继续远征','Quest','冒険'),t('自由解题 · 约 8 分钟','Free solve · ~8 min','自由に解く・約8分'),links.resume)
 const pet=collection(data).active
 const guide=pet&&!document.body.classList.contains('focusBoard')?friends[pet.id][0]+' · '+t('建议先练','Start with','おすすめ')+' '+queue[0].label+'。 ':''
 const rows=lessons.map(k=>{
  const r=skills[k],link=counterpart[k]
  const status=reviewDue(r)?t('待巩固','Review','復習'):phase(r)===2?'指定目标练习完成':labels[phase(r)]
  const detail=[k==='line'?'定位 行 '+(r?.rows||0)+' · 列 '+(r?.columns||0)+' ｜ 证明 行 '+(r?.rowProofs||0)+' · 列 '+(r?.columnProofs||0):'',link?academy(link):'',r?.next?date(r.next):''].filter(Boolean).join(' · ')
  return '<button data-skill="'+k+'"><span>'+names[k]+'<small>'+detail+'</small></span><b>'+status+' ›</b></button>'
 }).join('')
 const done=lessons.filter(k=>earned(skills[k])).length
 const master=k=>earned(skills[k])?'★ ':''
 const score=k=>data.training[k]?.score||0
 const plus=t('十项专项','Academy','学院')
 const realm=t('九域远征','Nine realms','九域遠征')
 const match=queue.findIndex(v=>v.label===s.task.label)
 if(match>=0)queue.splice(match,1)
 queue.unshift({label:s.task.label,reason:s.task.reason,action:()=>links.act(s.task)})
 const planned=queue.slice(0,1)
 const estimate=({diagnostic:5,exam:15,field:10,steps:5,mixed:8,advanced:8})[s.task.mode]||3
 const optional=(run?'<button id="timedResume">继续计时挑战 · 计时中</button>':'')+(missed.length?'<button id="repairNow">课堂错题 × '+missed.length+'</button>':'')+(field&&!classic.includes(field.p.kind)?'<button id="fieldResume">继续实战 · '+(names[field.p.kind]||skillName(field.p.kind))+'</button>':'')
 const taskRow=({label,reason},j)=>'<button data-task="'+j+'" class="'+(!j?'primary':'')+'"><b>'+label+'</b><span>'+reason+' ›</span></button>'
 const html='<div class="road">'+growth(data)+(message?'<p>'+message+'</p>':'')+'<p>'+t('先做这一项 · 约 '+estimate+' 分钟','Today · ~'+estimate+' min','今日の目安 '+estimate+' 分')+'</p><div class="studyStage">'+taskRow(queue[0],0)+(queue.length>1?'<details><summary>其他练习建议</summary>'+queue.slice(1,3).map((q,j)=>taskRow(q,j+1)).join('')+'</details>':'')+'</div>'+
  '<div class="studyRow"><button id="pathway">'+t('分阶段训练','Skill path','段階練習')+'</button><button id="soloExam">'+t('独立认证','Solo exam','自力認定')+'</button></div>'+optional+
  '<div class="studyRow"><button id="lab65">推理训练室</button><button id="graduate65">毕业报告</button></div>'+
  '<button id="proveLive">'+t('证明本局一步 · 先在棋盘选空格','Prove a move · select a blank first','空きマスを選び一手を証明')+'</button>'+
  (planned.some(q=>q.action===links.resume)?'':'<button id="backToBoard">'+t('继续远征','Resume quest','冒険に戻る')+' ›</button>')+
  '<div class="studyRow"><button id="syllabus">'+title+'</button><button id="planAcademy">'+plus+'</button><button id="planBook">'+t('错题本','Mistakes','復習帳')+'</button></div>'+
  '<div class="studyProgress"><b>★ '+done+' / 14</b><span>'+plus+' '+kinds.filter(k=>score(k)>=90).length+'/10</span><span>'+realm+' '+open.count+'/40</span></div>'+
  (guide?'<p>'+guide+'</p>':'')+
  '<p>'+t('练习不限时，计时挑战需单独确认。','Practice is untimed. Exams require confirmation.','練習は時間無制限。試験は開始前に確認。')+'</p>'+
  (links.uid?'<div id="syncCoach"></div>':'')+
  '<h3>'+t('技巧成长档案','Skill record','習得状況')+'</h3><p>'+t('跟练后独立答对两题，再自己找出一步、选齐依据并完成整盘。次日和满七天后用新题复测。课堂印章只记录限时通关。','Two solo tasks, one proof and a full grid. Retest after one and seven days. Seals mark timed clears.','自力2問、根拠の特定と全盤、翌日と7日後の復習で習得。印章は試験の記録。')+'</p>'+
  '<details><summary>查看课程与专项进度</summary><div class="skillRows">'+rows+'</div><h3>'+plus+'</h3><p>'+t('宫内、行列排除都练唯一位置。学院分数和课堂证明分别记录。','Box and line scans both train hidden singles. Academy scores are separate.','枠・行列はともに隠れシングル。学院の点数は別集計。')+'</p>'+
  '<div class="skillRows">'+kinds.map(k=>'<button data-train-now="'+k+'">'+academy(k)+' <b>'+score(k)+'%</b></button>').join('')+'</div>'+
  '<details><summary>十项推理证明与复测</summary><div class="skillRows">'+kinds.map(k=>{
   const r=data.reasoning?.[k]
   const status=r?.week?'七日通过':r?.next?(r.next<=Date.now()?'现在复测':date(r.next)+' 复测'):'提交依据'
   return '<button data-retest="'+k+'">'+academy(k)+'<b>'+status+'</b></button>'
  }).join('')+'</div></details></details>'+
  '<button id="mixNow">'+t('混合盲测 · 5 题','5 mixed tasks','混合5問')+'</button>'+
  '<h3>'+realm+'</h3><p>'+advanced.map(k=>master(k)+skillName(k)+' '+(data.realms?.campaign?.coaching?.skills?.[k]?.streak||0)+'/2').join(' · ')+'</p>'+
  '<p>'+t('每招在九域专项独立通过两站，开放无提示辨认与跨日验证。上方数字为整盘连续独立通关次数。','Two solo drills unlock proof and spaced tests. Counts show full-grid streaks.','各技法で自力2駅クリアすると初見試験へ。数字は全盤の連続自力クリア数。')+'</p>'+
  (expert&&!field?'<button id="expert">'+t('九域盲测','Realm test','初見の試練')+' ›</button>':'')+
  '<div class="exampleList">'+advanced.map(k=>'<button data-example="'+k+'">'+skillName(k)+' · '+t('图解','Demo','図解')+'</button>').join('')+'</div>'+
  '<div class="exampleList">'+advanced.map(k=>'<button data-preview="'+k+'">'+skillName(k)+t(' · 预练',' · Try','・練習')+'</button>').join('')+'</div>'+
  (open.open?'<button id="drillMap">'+t('九域专项','Realm drills','技法練習')+'</button>':'')+
  '<button id="advancedNow">'+(open.open?realm:t('通关主线 50 关后开启 · 查看地图','After 50 levels · map','50面で解放・地図'))+'</button>'+
  '<div class="planLinks">'+['diagonal','killer'].map(k=>'<a href="variants.html#'+k+'">'+names[k]+' ›</a>').join('')+
  (links.uid?'<a href="coach.html">'+t('智能教练','Coach','コーチ')+' ›</a><a href="climb.html?skill='+pick+'">'+academy(pick)+' · '+t('塔内专项','Tower','塔')+' ›</a>':'')+
  (links.online?'<a href="studio.html">'+t('创作工坊','Workshop','工房')+' ›</a>':'')+'</div></div>'
 display(t('今日训练','Today','今日の練習'),html)
 const $=s=>document.querySelector(s)
 $('#lab65').onclick=links.lab
 $('#graduate65').onclick=links.graduation
 $('#passport64').onclick=links.passport
 $('#pathway').onclick=links.pathway
 $('#proveLive').onclick=()=>{document.querySelector('dialog').close();links.boardEvidence()}
 $('#soloExam').onclick=links.certify
 if($('#repairNow'))$('#repairNow').onclick=failures
 if($('#timedResume'))$('#timedResume').onclick=exam
 if($('#fieldResume'))$('#fieldResume').onclick=()=>certification(field.p.kind)
 for(const b of document.querySelectorAll('[data-preview]'))b.onclick=()=>links.preview(b.dataset.preview)
 if($('#backToBoard'))$('#backToBoard').onclick=links.resume
 for(const b of document.querySelectorAll('[data-task]'))b.onclick=queue[b.dataset.task].action
 for(const b of document.querySelectorAll('[data-skill]'))b.onclick=()=>{
  const k=b.dataset.skill
  if(available(skills[k])&&!field)certification(k)
  else if(field?.p.kind===k)certification(k)
  else menu(stationFor(k))
 }
 for(const b of document.querySelectorAll('[data-train-now]'))b.onclick=()=>links.train(b.dataset.trainNow)
 if(links.uid){
  const slot=$('#syncCoach')
  links.coach().then(result=>{
   const k=result.order[0]
   if(!slot.isConnected||!kinds.includes(k))return
   const skill=result.skills.find(s=>s.kind===k)
   const a=document.createElement('a')
   a.href='index.html#coach/'+k
   a.onclick=e=>{e.preventDefault();links.coachLesson(k)}
   a.textContent=t('教练计划','Coach','コーチ')+' '+result.done+'/'+result.goal+' · '+(skill.level===3?t('混合盲测','Blind test','初見問題'):academy(k))+' ›'
   slot.append(a)
  }).catch(()=>{slot.textContent=t('教练暂时离线，可继续本机练习。','Coach offline. Local practice available.','オフライン練習可能。')})
 }
 for(const b of document.querySelectorAll('[data-example]'))b.onclick=()=>links.warmup(b.dataset.example)
 for(const b of document.querySelectorAll('[data-retest]'))b.onclick=()=>links.testProof(b.dataset.retest)
 $('#mixNow').onclick=links.mix
 $('#planBook').onclick=links.notebook
 $('#planAcademy').onclick=links.academy
 if($('#expert'))$('#expert').onclick=()=>certification(expert.kind)
 if($('#drillMap'))$('#drillMap').onclick=links.realm
 $('#advancedNow').onclick=links.map
}
