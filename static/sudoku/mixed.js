import pools from './mixed-boards.js'
import {generate,kinds,rearrange,shuffle} from './training.js'
import {findExercise,frames,place} from './tutor.js'
import {dueNow,mastered} from './notebook.js'

// Prioritize pending checks, then due mistakes. Keep the order and the
// non-target questions unpredictable even with a single notebook skill.
export function mixPlan(all){
 const pending=all.filter(({card:c})=>c.stage===mastered&&!c.verified)
 const due=all.filter(({card})=>dueNow(card))
 const order=[...shuffle(pending),...shuffle(due),...shuffle(all)]
 const focus=[...new Set(order.map(e=>e.card.kind).filter(k=>kinds.includes(k)))].slice(0,4)
 return shuffle([...focus,...shuffle(kinds.filter(k=>!focus.includes(k)))].slice(0,5))
}
export function mixedTask(kind,p,previous){
 let task
 if(pools[kind]){
  for(const source of shuffle(pools[kind])){
   if(p.seeds?.includes(source))continue
   const a=rearrange(source)
   if(p.recent.includes(a.join('')))continue
   const move=findExercise(a,kind)
   if(move&&move.n!==previous){task={a,move,source};break}
  }
 }else{
  for(let j=0;j<12;j++){
   const next=generate(kind,2,p.recent,p.seeds)
   if(next&&next.move.n!==previous){task=next;break}
  }
 }
 return task
}
export function mixedPages(a,m,i){
 const steps=frames(a,m).filter(f=>!f.ask)
 const board=a.slice()
 if(!m.targets)board[i]=m.n
 steps.push({board,gold:[i],scope:[i],strike:m.targets?m.n:null,
  text:place(i)+(m.targets?' 可以排除候选 ':' 可以填入 ')+m.n+'。'})
 return steps
}
export function recordMixed(data,all,kind,clean){
 const scores=data.discovery??={}
 const score=scores[kind]??={attempts:0,clean:0}
 score.attempts++
 if(!clean)return
 score.clean++
 const match=all.find(e=>e.card.kind===kind&&e.card.stage===mastered&&!e.card.verified)
 if(match)match.card.verified=true
 return !!match
}
