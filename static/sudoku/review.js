import {cells,peers,units,digits,candidates} from './engine.js'
import {boardGuide,guide,followUp} from './guide.js'
import {frames,place,techniques,deduction} from './tutor.js'

export const sources={auto:'自动候选',intro:'入门引导',located:'定位后改正',uncertain:'此前有误填',retry:'重试通过',solo:'独立操作',guided:'教学中完成',seen:'提示后操作',reference:'参考解法'}
export const skillName=k=>techniques[k]?.[0]??({hiddenPair:'数对占位',boxPair:'组合区块排除',sword:'Swordfish',jelly:'Jellyfish',chain:'XY-Chain'})[k]??'未归类'
const zero=()=>Array(81).fill(0)
const packed=a=>a.flatMap((n,i)=>n?[i,n]:[])
const changes=(a,b)=>a.flatMap((v,i)=>v===b[i]?[]:[i,v])
function apply(a,delta){
 for(let j=0;j<delta.length;j+=2)a[delta[j]]=delta[j+1]
}
export function initializeLog(g,start){
 if(g.log)return
 g.log=[]
 if(g.a.some((v,i)=>v!==start[i])||g.excluded.some(Boolean)){
  g.origin=[g.a.join(''),packed(g.excluded)]
 }
}
const keyFor=(i,n)=>n?'x'+i+'-'+n:'v'+i
// Revealing a clue remains relevant even after undo or closing the lesson.
export function sawHint(g,m){
 g.seen??={}
 for(const f of g.incidents||[])if(f.i===m.i&&f.fixed==null)f.help=g.seconds
 for(const i of m.targets||[m.i])g.seen[keyFor(i,m.targets?m.n:0)]=m.kind
}
export function miss(g,i,move){
 const key=move?.targets?keyFor(move.targets[0],move.n):keyFor(i)
 g.misses??={}
 g.misses[key]=(g.misses[key]||0)+1
}

// Compact deltas keep replay independent of the bounded undo stack.
export function logMove(g,prev,answer,lesson){
 const values=changes(g.a,prev.a),ex=changes(g.excluded,prev.excluded)
 if(!values.length&&!ex.length)return
 const [i,n]=values
 if(n&&answer[i]!==n){
  const records=g.incidents??=[]
  const parent=records.find(f=>f.i!==i&&f.fixed==null&&prev.a[f.i]===f.n)
  if(records.length<81)records.push({i,n,parent:parent?.turn,goal:prev.goal,at:g.seconds,turn:g.log.length+1,intro:prev.intro,a:prev.a.join(''),marks:packed(prev.marks),excluded:packed(prev.excluded),auto:prev.auto})
 }else if(n&&g.incidents){
  for(const f of g.incidents)if(f.i===i&&f.fixed==null){f.fixed=g.seconds;f.end=g.log.length+1}
 }
 let key
 if(n&&answer[i]===n){
  key=keyFor(i)
 }else if(ex.length){
  for(let j=0;j<ex.length;j+=2){
   const cell=ex[j],added=ex[j+1]&~prev.excluded[cell]
   const d=digits.find(d=>added&(1<<d)&&g.seen?.[keyFor(cell,d)])
   if(d){key=keyFor(cell,d);break}
  }
 }
 if(lesson?.move.targets)key=keyFor(lesson.move.targets[0],lesson.move.n)
 const errors=g.misses?.[key]||0
 if(errors)delete g.misses[key]
 const hint=lesson?.move.kind??g.seen?.[key]
 const mode=lesson?(lesson.scope==='cell'?lesson.focus:lesson.scope==='board'?'b':'f'):hint?'s':null
 const event=[values,ex]
 if(hint||errors){
  event.push(mode,hint||null,errors)
  const marks=packed(prev.marks)
  if(marks.length||prev.auto)event.push([marks,!!prev.auto])
 }
 g.log.push(event)
 prev.event=event
}
export function rewindLog(g,state,forward,undo,start){
 if(state.event){
  if(undo)g.log.pop()
  else g.log.push(state.event)
  forward.event=state.event
 }else if(!g.log.length){
  // An undo from a save created before replay tracking began.
  delete g.log;delete g.origin
  initializeLog(g,start)
 }
}
export function reportFor(g){
 return {proofs:g.proofs,incidents:g.incidents,locations:g.locations,peeks:g.peeks,log:g.log,origin:g.origin,seconds:g.seconds,hints:g.hints,errors:g.errors}
}
function matches(m,i,n,targets){
 return m&&m.n===n&&(targets?targets.every(j=>m.targets?.includes(j)):m.i===i)
}
function describe(a,ex,i,n,targets,mode,hint){
 const plan=Number.isInteger(mode)?guide(a,ex,mode):mode||targets?boardGuide(a,ex):null
 if(plan&&matches(plan.move,i,n,targets)&&(!hint||plan.move.kind===hint))return plan
 if(!targets){
  const direct=guide(a,ex,i)
  if(direct&&matches(direct.move,i,n))return direct
  const c=a.map((v,j)=>v?[]:candidates(a,j))
  if(c[i].length===1){
   const move={kind:'single',i,n,c}
   return {move,steps:frames(a,move)}
  }
  for(const [k,u] of units.entries())if(u.includes(i)&&u.filter(j=>c[j].includes(n)).length===1){
   const move={kind:'hidden',i,n,k,c}
   return {move,steps:frames(a,move)}
  }
 }else{
  const c=a.map((v,j)=>v?[]:candidates(a,j))
  const m=deduction(c,(affected,d)=>matches({targets:affected,n:d},i,n,targets))
  if(m)return {move:{...m,c},steps:frames(a,{...m,c})}
 }
}
function resultFrame(after,targets,i,n){
 return targets?{area:targets,gold:targets,scope:targets,strike:n,text:'在 '+targets.map(place).join('、')+' 排除了候选 '+n+'。'}:
  {board:after,gold:[i],area:peers[i],text:place(i)+' 填入了 '+n+'。'}
}
function step(a,after,i,n,targets,errors,plan,source,hint){
 const move=plan?.move??{c:a.map((v,j)=>v?[]:candidates(a,j))}
 const kind=move.kind||'other'
 const result=resultFrame(after,targets,i,n)
 const parts=plan?plan.steps.filter(f=>!f.ask):[{
  gold:targets||[i],scope:targets||[i],area:targets||peers[i],
  text:'这是操作前的候选。当前记录不足以确认具体推理，可对照行、列和宫自行检查。'
 }]
 if(hint&&hint!==kind)parts.unshift({gold:targets||[i],text:'此前看过「'+skillName(hint)+'」提示。下面按实际操作时的盘面回看。'})
 return {a,move,kind,source,errors,steps:[...parts,result],
  location:targets?'排除 '+targets.length+' 格':place(i)}
}
export function reconstruct(start,answer,report,planner){
 const a=report.origin?[...report.origin[0]].map(Number):start.slice(),ex=zero()
 if(report.origin)apply(ex,report.origin[1])
 const list=[]
 let previous
 for(const [values,excluded,mode,hint,errors=0,notes] of report.log){
  const before=a.slice(),old=ex.slice()
  apply(a,values);apply(ex,excluded)
  let [i,n]=values,targets
  if(values.length){
   if(!n||n!==answer[i])continue
   before[i]=0
  }else{
   const added=digits.filter(d=>cells.some(j=>ex[j]&~old[j]&(1<<d)))
   if(added.length!==1)continue
   n=added[0]
   targets=cells.filter(j=>ex[j]&~old[j]&(1<<n))
   if(targets.some(j=>answer[j]===n))continue
   i=targets[0]
  }
  const consistent=before.every((v,j)=>!v||v===answer[j])
  let plan
  if(consistent&&planner){
   const candidate=planner(before,old)
   if(candidate&&matches(candidate.move,i,n,targets))plan=candidate
  }
  if(consistent&&mode==='f'&&previous!=null)plan=followUp(before,previous,[i],i)
  if(consistent&&!plan)plan=describe(before,old,i,n,targets,mode,hint)
  const fault=values.length&&errors&&report.incidents?.find(f=>f.i===i)
  const source=fault?.located!=null?'located':!consistent?'uncertain':mode==='auto'?'auto':mode==='intro'?'intro':mode==='s'?'seen':mode!=null?'guided':'solo'
  const item=step(before,a.slice(),i,n,targets,errors,plan,source,hint)
  const marks=zero()
  if(notes)apply(marks,notes[0])
  item.original={i,n,targets,excluded:old,marks,auto:notes?.[1]??old.some(Boolean)}
  if(!consistent)item.steps[0].text='此前有误填，无法可靠判断这一步的推理。请先回看最早的误填。'
  if(fault){
   const original=Array.from(fault.a,Number),masks=zero(),notes=zero()
   original[i]=0
   apply(masks,fault.excluded);apply(notes,fault.marks)
   const valid=original.every((v,j)=>!v||v===answer[j])
   const demo=valid?describe(original,masks,i,n):null
   const first=step(original,original.map((v,j)=>j===i?n:v),i,n,null,errors,demo,source)
   const clashes=peers[i].filter(j=>original[j]===fault.n)
   const text=place(i)+' 曾填 '+fault.n+'。'+(clashes.length?'与 '+clashes.map(place).join('、')+' 重复。':'当时没有直接重复，先检查候选和其他格的限制。')+(demo?'下面是可行的示范。':'可查看整盘参考推理。')
   first.steps.unshift({text,gold:[i],red:clashes,scope:[i],show:true})
   Object.assign(item,first,{cascade:!!fault.parent,turn:fault.turn,original:{i,n,excluded:masks,marks:notes,auto:fault.auto}})
  }
  list.push(item)
  previous=targets?undefined:i
 }
 return list
}
export function referenceSteps(start){
 const a=start.slice(),ex=zero(),list=[]
 while(a.includes(0)){
  const plan=boardGuide(a,ex)
  if(!plan)break
  const {i,n,targets}=plan.move
  const before=a.slice()
  if(targets)for(const j of targets)ex[j]|=1<<n
  else a[i]=n
  list.push(step(before,a.slice(),i,n,targets,0,plan,'reference'))
 }
 return list
}
export function summarize(list,book={}){
 const counts={}
 for(const {kind,source,errors} of list){
  const row=counts[kind]??={kind,total:0,auto:0,intro:0,uncertain:0,located:0,solo:0,retry:0,guided:0,seen:0,reference:0,errors:0}
  row.total++;row[source]++;row.errors+=errors
 }
 const priority=r=>r.errors*4+(r.guided+r.seen)/r.total*3+Math.min(3,r.guided+r.seen)
 const mastery=r=>book[r.kind]?.score||0
 const order=Object.keys(techniques)
 return Object.values(counts).sort((a,b)=>priority(b)-priority(a)||mastery(a)-mastery(b)||order.indexOf(b.kind)-order.indexOf(a.kind))
}
