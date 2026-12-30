import {growth} from './growth.js'
import {trials} from './advanced-check.js'
import {words as t,lang} from './global.js'
import {names,title} from './course-words.js'
import {lessons,stages} from './course-engine.js'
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
export function planView(data,{links,display,practice,certification,failures,menu,exam,frontier,pending}){
 const {skills,run,field,passed}=data.school
 const queue=[]
 const next=(label,reason,action)=>queue.push({label,reason,action})
 const open=campaignProgress(data),weak=focus(data)
 const due=entries(data).filter(e=>dueNow(e.card))
 const missed=data.school.failures.filter(f=>!f.repaired)
 const advancedSkills=trials(data)
 const expert=advancedSkills.find(v=>v.ready)
 const review=lessons.filter(k=>available(skills[k])).sort((a,b)=>Number(reviewDue(skills[b]))-Number(reviewDue(skills[a])))
 const index=frontier<0?8:frontier
 const key=stages.slice(0,index+1).flatMap(s=>s[0]).find(pending)
 const pick=recommend(data.training),p=data.training[pick]
 const minutes=t(' 分钟',' min','分')
 if(run)next(t('继续计时挑战','Resume exam','試験再開'),t('离开也计时 · 课堂印章','Timer running · seal','計測中・印章'),exam)
 if(field)next(t('继续实战','Finish grid','実戦の続き'),(names[field.p.kind]||skillName(field.p.kind))+' · 10'+minutes,()=>certification(field.p.kind))
 if(document.body.classList.contains('beginner'))next(t('四步入门','First steps','入門'),t('行、列、宫','Rows, columns, boxes','行・列・枠')+' · 2'+minutes,links.resume)
 if(missed.length)next(t('修正课堂错题','Repair exam','教室の復習')+' × '+missed.length,t('保留原盘与笔记','Grid and notes saved','盤面とメモを保存')+' · 3'+minutes,failures)
 if(due.length)next(t('错题换新练','Review mistakes','間違いの復習'),academy(due[0].card.kind)+' · 3'+minutes,links.due)
 if(!field&&review.length){
  const k=review[0]
  next(reviewDue(skills[k])?t('跨日复测','Delayed check','復習'):t('独立辨认','Identify a move','自力判別'),(skills[k].retry?t('上次需要帮助','Retry','再挑戦'):t('陌生棋盘 · 选一步并证明','Fresh proof','新問で証明'))+' · 3'+minutes,()=>certification(k))
 }
 const asked=data.lessonFocus
 if(asked&&kinds.includes(asked.kind)&&Date.now()-asked.at<7*86400000)next(academy(asked.kind),t('本周求助过','Recent hint','最近のヒント')+' · 3'+minutes,()=>links.train(asked.kind))
 if(key)next(names[key],(skills[key]?.missed?t('上次未通过','Retry','再挑戦'):labels[skills[key]?.seen?2:1])+' · 3'+minutes,()=>practice(key))
 else if(!run&&frontier>=0)next(title+' · '+(index+1),t('计时 · 课堂印章','Timed · seal','計測・印章')+' · '+stages[index][2]+minutes,()=>menu(index))
 if(expert&&!field)next(t('九域盲测','Realm test','初見の試練'),t('选出依据和排除格','Prove an elimination','除外を証明')+' · 5'+minutes,()=>certification(expert.kind))
 if(weak&&open.open)next(skillName(weak.k),t('九域强化','Realm practice','特訓')+' · 12'+minutes,()=>links.boost(weak.id))
 if(p.need||p.due&&p.due<=Date.now()||passed[4])next(academy(pick),t('学院专项','Academy','学院')+' · 3'+minutes,()=>links.train(pick))
 next(t('继续远征','Quest','冒険'),t('自由解题 · 约 8 分钟','Free solve · ~8 min','自由に解く・約8分'),links.resume)
 const pet=collection(data).active
 const guide=pet&&!document.body.classList.contains('focusBoard')?friends[pet.id][0]+' · '+t('建议先练','Start with','おすすめ')+' '+queue[0].label+'。 ':''
 const rows=lessons.map(k=>{
  const r=skills[k],link=counterpart[k]
  const status=reviewDue(r)?t('待巩固','Review','復習'):labels[phase(r)]
  const detail=[link?academy(link):'',r?.next?date(r.next):''].filter(Boolean).join(' · ')
  return '<button data-skill="'+k+'"><span>'+names[k]+'<small>'+detail+'</small></span><b>'+status+' ›</b></button>'
 }).join('')
 const done=lessons.filter(k=>earned(skills[k])).length
 const master=k=>earned(skills[k])?'★ ':''
 const score=k=>data.training[k]?.score||0
 const plus=t('十项专项','Academy','学院')
 const realm=t('九域远征','Nine realms','九域遠征')
 const html='<div class="road">'+growth(data)+'<div class="studyStage">'+queue.slice(0,3).map(({label,reason},j)=>'<button data-task="'+j+'" class="'+(!j?'primary':'')+'"><b>'+label+'</b><span>'+reason+' ›</span></button>').join('')+'</div>'+
  (queue.slice(0,3).some(q=>q.action===links.resume)?'':'<button id="backToBoard">'+t('继续远征','Resume quest','冒険に戻る')+' ›</button>')+
  '<div class="studyRow"><button id="syllabus">'+title+'</button><button id="planAcademy">'+plus+'</button><button id="planBook">'+t('错题本','Mistakes','復習帳')+'</button></div>'+
  '<div class="studyProgress"><b>★ '+done+' / 14</b><span>'+plus+' '+kinds.filter(k=>score(k)>=90).length+'/10</span><span>'+realm+' '+open.count+'/40</span></div>'+
  (guide?'<p>'+guide+'</p>':'')+
  '<p>'+t('练习不限时，计时挑战需单独确认。','Practice is untimed. Exams require confirmation.','練習は時間無制限。試験は開始前に確認。')+'</p>'+
  (links.uid?'<div id="syncCoach"></div>':'')+
  '<h3>'+t('技巧成长档案','Skill record','習得状況')+'</h3><p>'+t('跟练后独立答对两题，再自己找出一步、选齐依据并完成整盘。次日和满七天后用新题复测。课堂印章只记录限时通关。','Two solo tasks, one proof and a full grid. Retest after one and seven days. Seals mark timed clears.','自力2問、根拠の特定と全盤、翌日と7日後の復習で習得。印章は試験の記録。')+'</p>'+
  '<div class="skillRows">'+rows+'</div><h3>'+plus+'</h3><p>'+t('宫内、行列排除都练唯一位置。学院分数和课堂证明分别记录。','Box and line scans both train hidden singles. Academy scores are separate.','枠・行列はともに隠れシングル。学院の点数は別集計。')+'</p>'+
  '<div class="skillRows">'+kinds.map(k=>'<button data-train-now="'+k+'">'+academy(k)+' <b>'+score(k)+'%</b></button>').join('')+'</div>'+
  '<button id="mixNow">'+t('混合盲测 · 5 题','5 mixed tasks','混合5問')+'</button>'+
  '<h3>'+realm+'</h3><p>'+advanced.map(k=>master(k)+skillName(k)+' '+(data.realms?.campaign?.coaching?.skills?.[k]?.streak||0)+'/2').join(' · ')+'</p>'+
  '<p>'+t('每招在九域专项独立通过两站，开放无提示辨认与跨日验证。上方数字为整盘连续独立通关次数。','Two solo drills unlock proof and spaced tests. Counts show full-grid streaks.','各技法で自力2駅クリアすると初見試験へ。数字は全盤の連続自力クリア数。')+'</p>'+
  (expert&&!field?'<button id="expert">'+t('九域盲测','Realm test','初見の試練')+' ›</button>':'')+
  '<div class="exampleList">'+advanced.map(k=>'<button data-example="'+k+'">'+skillName(k)+' · '+t('图解','Demo','図解')+'</button>').join('')+'</div>'+
  (open.open?'<button id="drillMap">'+t('九域专项','Realm drills','技法練習')+'</button>':'')+
  '<button id="advancedNow">'+(open.open?realm:t('通关主线 50 关后开启 · 查看地图','After 50 levels · map','50面で解放・地図'))+'</button>'+
  '<div class="planLinks">'+['diagonal','killer'].map(k=>'<a href="variants.html#'+k+'">'+names[k]+' ›</a>').join('')+
  (links.uid?'<a href="coach.html">'+t('智能教练','Coach','コーチ')+' ›</a><a href="climb.html?skill='+pick+'">'+academy(pick)+' · '+t('塔内专项','Tower','塔')+' ›</a>':'')+
  (links.online?'<a href="studio.html">'+t('创作工坊','Workshop','工房')+' ›</a>':'')+'</div></div>'
 display(t('今日训练','Today','今日の練習'),html)
 const $=s=>document.querySelector(s)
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
 $('#mixNow').onclick=links.mix
 $('#planBook').onclick=links.notebook
 $('#planAcademy').onclick=links.academy
 if($('#expert'))$('#expert').onclick=()=>certification(expert.kind)
 if($('#drillMap'))$('#drillMap').onclick=links.realm
 $('#advancedNow').onclick=links.map
}
