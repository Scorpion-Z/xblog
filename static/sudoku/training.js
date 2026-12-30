import {cells,digits,solve,units} from './engine.js'
import {findExercise,techniques,frames,house} from './tutor.js'
import trials from './trials.js'

export const names=['跟练','应用','独立']
export const kinds=Object.keys(techniques)
export function shuffle(source){
 const a=source.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export function rearrange(s){
 const axis=()=>shuffle([0,1,2]).flatMap(b=>shuffle([0,1,2]).map(i=>b*3+i))
 const r=axis(),c=axis(),transpose=Math.random()<.5
 const map=[0,...shuffle(digits)]
 return r.flatMap(i=>c.map(j=>map[s[transpose?j*9+i:i*9+j]]))
}
export const bands={
 last:[13,27,40],single:[22,33,44],hidden:[27,36,45],
 point:[31,38,45],claim:[31,38,45],pair:[35,41,47],
 triple:[36,42,48],wing:[36,42,48],fish:[34,41,47]
}
function carve(kind,tier){
 const a=solve(Array(81).fill(0),1,shuffle)[0]
 const minimum=bands[kind][tier]
 let blanks=0
 for(const i of shuffle(cells)){
  const n=a[i];a[i]=0
  if(solve(a).length!==1){a[i]=n;continue}
  if(++blanks<minimum)continue
  const move=findExercise(a,kind)
  if(move)return {a,move}
  if(blanks>=minimum+4)break
 }
}
export const trialTier=m=>m.trace.length<5?0:m.trace.length<10?1:2
export function generate(kind,tier,recent=[],recentSeeds=[]){
 for(let attempt=0;attempt<100;attempt++){
  let task
  if(kind==='trial'){
   const source=shuffle(trials[tier]).find(s=>!recentSeeds.includes(s))
   const a=rearrange(source)
   const move=findExercise(a,kind)
   if(move&&trialTier(move)===tier)task={a,move,source}
  }else task=carve(kind,tier)
  if(task&&!recent.includes(task.a.join('')))return task
 }
}

// Mastery measures demonstrated performance. A guided step cannot earn
// independent credit, even if a player repeats it at a high score.
export function profile(book,kind){
 return book[kind]??={score:0,finished:0,clean:0,solo:0,errors:0,helps:0,streak:0,need:0,due:0,recent:[]}
}
export const tierFor=p=>p.score<30?0:p.score<60?1:2
export function nextGoal(p,now=Date.now()){
 if(p.need)return '还需在'+names[tierFor(p)]+'或更高阶段连续答对 '+p.need+' 题'
 if(!p.finished)return ''
 if(p.due<=now)return '已到复习时间'
 const days=Math.ceil((p.due-now)/86400000)
 const goal=p.score<30?'距应用 '+(30-p.score)+' 分':p.score<60?'距独立 '+(60-p.score)+' 分':p.score<90?'距掌握 '+(90-p.score)+' 分':'已掌握'
 return goal+' · '+days+' 天后复习'
}
export const label=p=>p.score>=90?'已掌握':!p.finished&&!p.need?'未练习':names[tierFor(p)]
export function recommend(book,previous=[],now=Date.now()){
 const priority=k=>{
  const p=profile(book,k)
  const weight=p.need?500+p.need*20:p.due&&p.due<=now?400:p.finished&&p.score<90?300:!p.finished?200:100
  const repeat=previous.at(-1)===k&&previous.at(-2)===k
  return weight-p.score-(repeat?360:previous.at(-1)===k?35:0)
 }
 return kinds.slice().sort((a,b)=>priority(b)-priority(a))[0]
}
export function reasonFor(p,now=Date.now()){
 if(p.need)return '需要巩固 · 再连续答对 '+p.need+' 题'
 if(p.due&&p.due<=now)return '已到复习时间'
 if(!p.finished)return '从基础开始'
 return p.score>=90?'保持熟练':'继续进阶'
}
export function attempt(p,task,event,now=Date.now()){
 if(task.finished)return
 if(event==='error'||event==='help'){
  if(task[event])return
  const clean=!task.error&&!task.help
  task[event]=true
  if(event==='error')p.errors++
  else p.helps++
  // Charge once per question, with a larger penalty for a wrong answer.
  const cost=event==='error'?(task.help?8:12):(clean?4:0)
  p.score=Math.max(0,p.score-cost)
  p.streak=0;p.need=2;p.due=now
  return
 }
 if(event!=='finish')return
 task.finished=true
 p.finished++
 if(task.error||task.help)return
 p.clean++
 p.streak++
 const t=task.tier
 if(t===2)p.solo++
 const cap=[30,60,100][t]
 p.score=Math.max(p.score,Math.min(cap,p.score+[15,15,10][t]))
 if(t>=tierFor({score:task.before}))p.need=Math.max(0,p.need-1)
 else if(p.need)p.need=2
 p.due=now+86400000*(p.score>=90?14:p.score>=60?7:p.score>=30?3:1)
}

export function questions(a,m,tier){
 const guided=frames(a,m)
 if(!tier)return guided
 const {kind,n,k,pattern,base}=m
 const last=guided.at(-1)
 if(kind==='last'||kind==='single')return [{
  gold:[m.i],area:tier===1?last.area:[],
  ask:'digit',text:kind==='last'?`${house(k)}只缺一个数字。请填入金格。`:'结合金格所在的行、列和宫，用数字键填入唯一候选。'
 }]
 if(kind==='hidden')return [{
  area:units[k],green:tier===1?guided[1].green:[],
  ask:'cell',text:`请在${house(k)}中找出数字 ${n} 唯一能放的位置。`
 }]
 if(kind==='trial')return [{
  show:true,gold:pattern,area:tier===1?guided[0].area:[],
  ask:'reject',text:'金格有两个候选。分别假设、推演，按数字键选出会导致矛盾的候选。需要演示可以点「看讲解」。'
 }]
 const finish={...last,mark:[],area:tier===1?last.area:[],
  text:`根据金格的关系，逐个点出金格以外可以排除候选 ${n} 的所有位置。`}
 if(tier===1)return [finish]
 if(kind==='wing')return [
  {gold:[pattern[0]],green:pattern.slice(1),show:true,ask:'common',text:'金格是中心，两翼为绿色。无论中心取哪个数，两翼至少有一个会取哪个数字？用数字键作答。'},finish
 ]
 const area=base?base.flatMap(j=>units[j]):units[k]
 const desc=base?base.map(house).join('、'):house(k)
 const text=m.nums?`在${desc}找出仅由 ${m.nums.join('、')} 组成的${techniques[kind][0]}，点选全部 ${pattern.length} 格。`:
  `在${desc}中找到所有包含候选 ${n} 的空格，点出构成${techniques[kind][0]}的 ${pattern.length} 个位置。`
 return [{area,show:true,ask:'pattern',text},finish]
}

// Match the deduction, not its answer. Require a different board, digit and
// location from the original, even when the original has left recent history.
export const variantNames=['基础','应用','独立']
export function variant(kind,tier,original,p,previous){
 const location=m=>m.targets?.join(',')??String(m.i)
 const recent=[...p.recent,original.a.join('')]
 const first=original.original
 for(let i=0;i<12;i++){
  const task=generate(kind,tier,recent,p.seeds)
  if(!task)continue
  const m=task.move
  if(m.n===first.n||m.n===previous||location(m)===location(first))continue
  // Start with a focused question. Full walkthroughs are opt-in at every level.
  const steps=questions(task.a,m,tier===0?1:2)
  return {...task,steps}
 }
}
