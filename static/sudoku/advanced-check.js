import {curriculum,kinds,proofs,pencil,exploration} from './realm-rules.js'
import boards from './realm-boards.js'
import {digits} from './engine.js'
import {shuffle,rearrange} from './training.js'
import {available} from './mastery.js'

export function trials(data){
 const {marks}=exploration(data)
 return kinds.map(kind=>{
  const count=marks.filter((m,i)=>m===2&&curriculum[i]===kind).length
  const r=data.school.skills[kind]
  return {kind,count,ready:count>=2&&available(r||{score:2})}
 })
}
export function challenge(kind,avoid){
 const pool=shuffle(boards.map((_,j)=>j)).filter(j=>curriculum[j]===kind)
 const seed=pool.find(j=>!avoid.includes(j))??pool.find(j=>j!==avoid.at(-1))
 const a=rearrange(boards[seed][0]),c=pencil(a)
 const solutions=digits.flatMap(n=>proofs(c,kind,n))
 return {p:{kind,seed,given:a.join('')},c,a,solutions}
}
const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i))
export const matches=(m,n,pattern,targets)=>m.n===n&&same(m.pattern,pattern)&&same(m.targets,targets)
