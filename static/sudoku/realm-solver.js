import {peers,digits} from './engine.js'
import {pencil,proofs,kinds} from './realm-rules.js'
import {forced,locked,subset} from './tutor.js'

export function logic(a,c,skills=kinds){
 const basic=forced(a,c)||locked(c)||subset(c,2)||subset(c,3)
 if(basic)return basic
 for(const kind of skills)for(const n of digits){
  const move=proofs(c,kind,n)[0]
  if(move)return move
 }
}
export function reduce(a,c,m){
 if(!m.targets){a[m.i]=m.n;c[m.i]=[]}
 for(const i of m.targets||peers[m.i])if(c[i].includes(m.n))c[i]=c[i].filter(d=>d!==m.n)
}
export function path(s,skills=kinds){
 const a=Array.from(s,Number),c=pencil(a),moves=[]
 while(a.includes(0)){
  const m=logic(a,c,skills)
  if(!m)return
  moves.push(m.kind)
  reduce(a,c,m)
 }
 return moves
}

// Reprove every removal from the current grid before applying pencil marks.
export function nextRealmMove(a,excluded){
 const c=pencil(a)
 for(;;){
  const m=logic(a,c)
  if(!m)return
  if(!m.targets||m.targets.some(i=>!(excluded[i]&(1<<m.n))))return {...m,c}
  reduce(a,c,m)
 }
}
