import {cells,units} from './engine.js'

// A structural signature invariant to digit renaming, legal row/column swaps and transposition.
export function fingerprint(p){
 const a=Array.from(p,Number)
 const degree=units.map(u=>u.filter(i=>a[i]).length)
 const freq=Array(10).fill(0)
 for(const n of a)freq[n]++
 return cells.filter(i=>a[i]).map(i=>{
  const r=Math.floor(i/9),c=i%9,b=Math.floor(r/3)*3+Math.floor(c/3)
  return [Math.min(degree[r],degree[9+c]),Math.max(degree[r],degree[9+c]),degree[18+b],freq[a[i]]].join('')
 }).sort().join('.')
}
