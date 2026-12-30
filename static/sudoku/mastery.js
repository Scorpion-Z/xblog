import {peers} from './engine.js'
import {classic,findLesson,variantLesson,stages} from './course-engine.js'

export const day=86400000
export const counterpart={house:'hidden',line:'hidden',block:'point',single:'single'}
export const stationFor=k=>stages.findIndex(([keys])=>keys.includes(k))
export const earned=r=>!!r?.week&&!r.retry&&r.score===2
export const reviewDue=(r,now=Date.now())=>!!r?.retry||r?.next<=now
export const available=(r,now=Date.now())=>r?.score===2&&(!r.full||reviewDue(r,now))
export const phase=r=>!r?.seen?0:r.score<2?1:!r.found?2:!r.full?3:!r.nextDay?4:!earned(r)?5:6
export const remaining=(run,now=Date.now())=>Math.max(0,stages[run.index][2]*60-Math.floor((now-run.start)/1000))

// Credit any qualifying proof on the chosen square, including equivalent blockers.
export function verify(p,{i,n,kind,evidence}){
 const a=Array.from(p.given,Number)
 const accept=m=>{
  if(i!==m.i||n!==m.n||kind!==m.kind)return false
  if(m.pattern||m.base){
   const set=m.pattern||m.base
   return set.length===evidence.length&&set.every(j=>evidence.includes(j))
  }
  if(kind==='single')return evidence.every(j=>a[j]&&peers[i].includes(j))&&new Set(evidence.map(j=>a[j])).size===8
  return evidence.every(j=>a[j]===n&&m.blocked.some(b=>peers[b].includes(j)))&&
   m.blocked.every(b=>evidence.some(j=>peers[b].includes(j)))
 }
 if(classic.includes(p.kind))return classic.includes(kind)&&findLesson(a,kind,accept,false)
 return variantLesson(p,a,accept)
}

// The first proof leads into a full, untimed board. A score or a seal alone
// cannot create a certificate. Practice ahead of schedule never advances it.
export function trace(r,proof,now=Date.now()){
 if(!available(r,now))return
 if(proof&&r.proofs?.some(p=>p.seed===proof.seed))return
 const weekly=r.nextDay&&now>=r.full+7*day&&now>=r.next
 if(weekly&&!r.weekAttempt)r.weekAttempt={at:now,clean:!!proof}
 if(!proof){
  r.retry=true
  r.slips=(r.slips||0)+1
  return
 }
 const {seed,i,n,evidence,targets}=proof
 r.proofs=[...(r.proofs||[]).slice(-3),{seed,i,n,evidence,targets,at:now}]
 delete r.retry
 if(!r.full){r.found=now;return 'field'}
 if(!r.nextDay&&now>=r.full+day){
  r.nextDay=now
  r.next=Math.max(r.full+7*day,now+day)
 }else if(r.nextDay&&weekly&&now>=r.next){
  r.week??=now
  r.next=now+14*day
 }
 return 'review'
}
export function finishField(r,now=Date.now()){
 if(!r.found||r.full)return
 r.full=now
 r.next=now+day
 delete r.retry
}
