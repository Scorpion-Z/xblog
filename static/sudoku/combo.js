import {digits,units,row,col} from './engine.js'

// Two boxes consume the same two lines. The third box may still have several
// possible placements after the removal, so carry the candidates forward.
export function comboCut(c){
 for(const axis of [row,col])for(const start of [0,1,2])for(const n of digits){
  const boxes=[0,1,2].map(i=>axis===row?3*start+i:3*i+start)
  const spots=boxes.map(b=>units[18+b].filter(i=>c[i].includes(n)))
  for(const d of [0,1,2]){
   const [x,y]=spots.filter((_,i)=>i!==d)
   const lines=[...new Set(x.map(axis))]
   if(lines.length!==2||new Set(y.map(axis)).size!==2||!y.every(i=>lines.includes(axis(i))))continue
   const targets=spots[d].filter(i=>lines.includes(axis(i)))
   if(targets.length)return {kind:'combo',n,pattern:[...x,...y],targets,source:boxes.filter((_,i)=>i!==d)}
  }
 }
}
