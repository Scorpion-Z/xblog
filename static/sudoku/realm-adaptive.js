import {curriculum,kinds} from './realm-rules.js'
import {signature,goal} from './realm-generator.js'

const ledger=data=>data.realms?.campaign?.coaching??{}
const levels=(key,mixed=false)=>curriculum.flatMap((k,i)=>k===key&&(i>=30)===mixed?[i]:[])
export const skillName=k=>({fish:'X-Wing',wing:'XY-Wing',chain:'XY-Chain',sword:'Swordfish',jelly:'Jellyfish'})[k]
function prior(data,k){
 const p=data.training?.[k]
 if(p?.need)return -2
 if(p?.finished)return p.score>=90?1:p.score<55?-1:0
 const marks=levels(k).map(i=>data.realms?.marks?.[i]).filter(Boolean)
 return marks.length>=2&&marks.every(n=>n===2)?1:marks.includes(1)&&!marks.includes(2)?-1:0
}
export function tier(data,id){
 const k=curriculum[id],list=levels(k,id>=30),c=ledger(data)
 const offset=c.skills?.[k]?.offset??(prior(data,k)||Math.sign(c.last?.offset||0))
 return list[Math.max(0,Math.min(list.length-1,list.indexOf(id)+offset))]
}
export function focus(data){
 const c=ledger(data)
 const queue=kinds.map(k=>{
  const s=c.skills?.[k]
  const weight=s?s.streak>=2?0:s.pressure+1:Math.max(0,-prior(data,k))
  return {k,weight,streak:s?.streak||0,at:s?.at||0}
 }).filter(v=>v.weight).sort((a,b)=>b.weight-a.weight||a.at-b.at)
 const next=queue[0]
 if(!next)return
 const list=levels(next.k)
 return {...next,id:list[next.streak?Math.floor(list.length/2):0]}
}
export function assess(data,id,g){
 if(g.repeated||g.assessment||!g.puzzle)return
 const c=data.realms.campaign.coaching??={skills:{},history:[]}
 const key=signature(g.puzzle)
 if(c.history.some(v=>v.key===key))return
 const k=curriculum[id],level=g.tier??id
 const seconds=Math.max(0,g.seconds-10*g.errors)
 const pace=seconds/goal(level).blanks
 const baseline=c.pace??12
 const clean=!g.errors&&!g.hints
 const pressure=Math.min(5,g.errors+2*g.hints)
 const speed=pace>baseline*1.35?-1:clean&&pace>=1&&pace<baseline*.8?1:0
 // Compare only complete, unassisted boards. A slow clean solve still counts.
 if(clean&&pace>=1)c.pace=baseline*.75+pace*.25
 const targets=clean?(g.required??[k]):g.helped?.length?g.helped:[k]
 const at=c.count=(c.count||0)+1
 for(const skill of new Set(targets)){
  if(!kinds.includes(skill))continue
  const old=c.skills[skill]
  const track=levels(skill)
  const regular=level>=30||track.indexOf(level)>=Math.floor(track.length/2)
  const streak=clean?Math.min(regular||old?.streak===2?2:1,(old?.streak||0)+1):0
  const offset=Math.max(-2,Math.min(2,speed-pressure+(streak===2?1:0)))
  c.skills[skill]={at,offset,pressure,streak}
 }
 const record={key,id,level,seconds,errors:g.errors,hints:g.hints,boost:!!g.boost,targets,offset:c.skills[k]?.at===at?c.skills[k].offset:Math.max(-2,speed-pressure)}
 c.last=record
 c.history=[...c.history.slice(-79),record]
 g.assessment={seconds,progress:targets.map(skill=>[skill,c.skills[skill]?.streak??0])}
}
