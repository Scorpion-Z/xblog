import {units,digits} from './engine.js'
import {reconstruct} from './review.js'

// Board state is the complete source of truth, including on undo, erase and reload.
export function battleState(level,a,answer){
 const boss=level>=0&&level<50&&level%10===9?Math.floor(level/10):null
 const correct=a.map((v,i)=>v===answer[i])
 const left=correct.filter(v=>!v).length
 const complete=units.map(u=>u.every(i=>correct[i]))
 const groups=boss===null?[]:boss===3?digits.map(d=>a.filter((v,i)=>v===d&&correct[i]).length===9)
   :boss===4?complete:complete.slice(boss*9,boss*9+9)
 const count=groups.filter(Boolean).length
 const phase=!left?3:boss===null?0:Math.min(2,Math.floor(3*count/groups.length))
 return {left,boss,complete,groups,count,phase}
}

// Reuse exactly one review delta. Only corroborated deductions can name a skill.
// A wrong guess, erased mark or batch clearing multiple candidates produces no spell.
export function strike(level,prev,game,answer){
 if(!prev.event)return
 const [values,excluded]=prev.event
 if(values.length&&(!values[1]||values[1]!==answer[values[0]]))return
 if(!values.length&&!excluded.length)return
 const prior=prev.excluded?.flatMap((mask,i)=>mask?[i,mask]:[])||[]
 const origin=prior.length?[prev.a.join(''),prior]:undefined
 const [proof]=reconstruct(prev.a,answer,{log:[prev.event],origin})
 if(!proof||(!values.length&&proof.kind==='other'))return
 const before=battleState(level,prev.a,answer),after=battleState(level,game.a,answer)
 const completed=after.complete.flatMap((done,i)=>done&&!before.complete[i]?[i]:[])
 const broken=after.boss===4?after.phase-before.phase:after.count-before.count
 const kind=proof.kind
 const skill=!values.length?kind:!after.left?'finish':broken?'break':completed.length>1?'combo':
  completed.length?['row','column','box'][Math.floor(completed[0]/9)]:kind
 return {kind,skill,completed,broken,after,source:proof.source,damage:before.left-after.left,
  targets:proof.original.targets??[proof.original.i],pattern:proof.move.pattern||[]}
}
