import {candidates,units} from './engine.js'

const day=86400000
export const mastered=3
export function migrateNotebook(data){
 if(data.variantReviews)return
 for(const batches of Object.values(data.notebook))for(const batch of batches)for(const c of batch.cards){
  if(c.stage)c.originalStage=c.stage
  c.stage=0
  c.due=0
 }
 data.variantReviews=true
}
export const dueNow=(card,now=Date.now())=>card.kind!=='other'&&card.stage<mastered&&card.due<=now
export function status(card,now=Date.now()){
 if(card.kind==='other')return '仅原题'
 if(card.stage===mastered)return card.verified?'已掌握':'待混合检验'
 const delta=card.due-now
 if(delta<=0)return '待复习'
 if(delta<3600000)return Math.ceil(delta/60000)+' 分钟后'
 if(delta<day)return Math.ceil(delta/3600000)+' 小时后'
 return Math.ceil(delta/day)+' 天后'
}
export function grade(card,clean,score,now=Date.now()){
 if(!clean){
  delete card.check
  delete card.verified
  card.stage=0
  card.failures++
  card.due=now+600000
  return '10 分钟后再试'
 }
 if(!dueNow(card,now))return '自主加练，不改变复习进度'
 card.stage++
 if(card.stage===mastered){card.due=0;return '专项已通过，请到混合训练中自主找出突破口'}
 const days=card.stage===1?1:score>=60?7:3
 card.due=now+days*day
 return days+' 天后复习'
}

// A single correct guess on a two-candidate exercise is insufficient.
export function assessVariant(task,event,now=Date.now()){
 if(task.finished)return
 const card=task.card
 if(event!=='finish'){
  task[event]=true
  if(!task.assisted){
   task.assisted=true
   task.message=grade(card,false,task.before,now)
  }
  return
 }
 task.finished=true
 if(task.assisted)return
 if(!task.eligible||!dueNow(card,now)||card.stage!==task.tier){
  task.message='自主加练，不改变复习进度'
 }else if(task.tier===2&&!card.check){
  card.check=true
  task.confirm=true
  task.message='独立检验已通过 1/2，再独立完成一道新题'
 }else{
  delete card.check
  task.message=grade(card,true,task.before,now)
 }
}

// Keep a single copy of each log. Only archive a prior run when it still
// owns cards after a replay. Identical positions share a single card.
function identity(item){
 const {i,n,targets,excluded}=item.original
 return JSON.stringify([item.a,excluded,targets||i,n])
}
export function collect(data,l,report,read){
 const batches=data.notebook[l]??=[]
 const incoming=new Map()
 read(l,report).forEach((item,index)=>{
  if(item.cascade)return
  if(item.errors||item.source==='guided'||item.source==='seen'){
   const goal=report.incidents?.find(f=>f.turn===item.turn)?.goal
   const locate=goal&&goal.k!=null&&goal.n&&units[goal.k].filter(i=>!item.a[i]).length>1&&item.a.filter((v,j)=>!v&&units[goal.k].includes(j)&&candidates(item.a,j).includes(goal.n)).length===1
   incoming.set(identity(item),{index,turn:item.turn,kind:locate?'hidden':item.kind,...(locate?{goal}:{}),errors:item.errors,source:item.source,stage:0,due:0,failures:0})
  }
 })
 for(const batch of batches){
  batch.archive??=data.reports[l]
  if(!incoming.size)continue
  const old=read(l,batch.archive)
  batch.cards=batch.cards.filter(card=>{
   const fresh=incoming.get(identity(old[card.index]))
   if(!fresh)return true
   fresh.failures=card.failures
   fresh.lastDigit=card.lastDigit
   fresh.originalStage=card.originalStage
   return false
  })
 }
 if(incoming.size)batches.push({cards:[...incoming.values()]})
 data.notebook[l]=batches.filter(b=>b.cards.length)
 data.reports[l]=report
}
export function entries(data,level,now=Date.now()){
 const result=[]
 for(const [l,batches] of Object.entries(data.notebook)){
  if(level!=null&&+l!==level)continue
  for(const batch of batches)for(const card of batch.cards){
   result.push({card,l:+l,report:batch.archive??data.reports[l]})
  }
 }
 const score=c=>data.training[c.kind]?.score||0
 const rank=c=>dueNow(c,now)?0:c.stage===mastered?2:1
 return result.sort(({card:a},{card:b})=>rank(a)-rank(b)||
  (rank(a)===0?b.failures-a.failures||b.errors-a.errors||score(a)-score(b):a.due-b.due))
}
export function promptFor(item,auto){
 const {i,targets,excluded,marks}=item.original
 const c=item.a.map((v,j)=>v?[]:candidates(item.a,j).filter(n=>auto?!(excluded[j]&(1<<n)):marks[j]&(1<<n)))
 return {c,show:true,gold:targets||[i],ask:'digit',
  text:targets?'请找出原步骤从金格中共同排除的一个候选数，用数字键作答。':'请独立推理，金格应该填入哪个数字？'}
}
