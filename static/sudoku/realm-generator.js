import {fingerprint} from './grid-shape.js'
import {units,solve} from './engine.js'
import {kinds,curriculum,pencil} from './realm-rules.js'
import {logic,reduce,path,nextRealmMove} from './realm-solver.js'
import {shuffle,rearrange} from './training.js'

export function goal(id){
 const i=id%10
 const blanks=[40,42,44,46,48,49,50,51,52,54][i]+(id>=30?1:0)
 const min=id>=30?2+(i>=5?1:0):i>=6?2:1
 const max=id>=30?(i<5?3:Infinity):i<3?1:i<6?2:Infinity
 return {blanks,min,max,skill:curriculum[id]}
}

// Test the actual order used by continuous teaching, including re-derivation
// of prior eliminations after a placement. No search is allowed in this path.
export function certify(s,id){
 const {skill,min,max,blanks}=goal(id)
 if(!/^[0-9]{81}$/.test(s)||s.split('0').length!==blanks+1)return
 const a=Array.from(s,Number)
 const solutions=solve(a)
 if(solutions.length!==1||!units.every(u=>new Set(u.map(i=>solutions[0][i])).size===9))return
 const route=path(s)
 if(!route||!route.includes(skill)||path(s,kinds.filter(k=>k!==skill)))return
 const ex=[],moves=[]
 while(a.includes(0)){
  const move=nextRealmMove(a,ex)
  if(!move)return
  const {kind,i,n,targets}=move
  if(kinds.includes(kind))moves.push(kind)
  if(targets){
   for(const j of targets){
    if(solutions[0][j]===n)return
    ex[j]|=1<<n
   }
  }else{
   if(solutions[0][i]!==n)return
   a[i]=n
  }
 }
 if(moves.length<min||moves.length>max||!moves.includes(skill))return
 const required=[skill,...kinds.filter(k=>k!==skill&&moves.includes(k)&&route.includes(k)&&!path(s,kinds.filter(x=>x!==k)))]
 if(id>=30&&required.length<2)return
 return {puzzle:s,steps:moves.length,required}
}

// Add a random subset of provable placements before the first advanced
// deduction. This changes the givens, not just the symbols and orientation.
export function carve(source,id){
 const a=Array.from(source,Number),c=pencil(a),pool=[]
 const extra=a.filter(n=>!n).length-goal(id).blanks
 if(extra<1)return
 while(true){
  const m=logic(a,c,[])
  if(!m)break
  if(!m.targets)pool.push(m.i)
  reduce(a,c,m)
 }
 if(pool.length<extra)return
 const grid=Array.from(source,Number)
 for(const i of shuffle(pool).slice(0,extra))grid[i]=a[i]
 return grid.join('')
}

// Same clue structure after renaming digits, swapping axes or transposing
// gets the same key. Collisions discard a candidate, never skip validation.
export function signature(s){
 let hash=2166136261
 for(const ch of fingerprint(s))hash=Math.imul(hash^ch.charCodeAt(0),16777619)
 return (hash>>>0).toString(36)
}
export function generateGrid(id,bank,recent=[],previous=''){
 const order=shuffle(bank[id]).map(([source,checked])=>{
  const code=signature(source)
  return {source,checked,code,age:recent.findLastIndex(v=>v.source===code)}
 }).sort((a,b)=>a.age-b.age)
 const used=new Set(recent.map(v=>v.key))
 if(previous)used.add(signature(previous))
 // Try new clue masks before the prechecked variants. Transformed boards
 // are rechecked: a different scanning order can change the proof.
 for(let pass=0;pass<12;pass++){
  for(const {source,checked,code} of order){
   const base=pass===2||pass===11?checked:carve(source,id)
   if(!base)continue
   const key=signature(base)
   if(used.has(key))continue
   const s=pass===11?base:rearrange(base).join('')
   const result=certify(s,id)
   if(result)return {...result,key,source:code}
  }
 }
}
