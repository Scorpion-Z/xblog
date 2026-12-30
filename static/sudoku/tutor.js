import {cells,digits,units,peers,row,col,candidates} from './engine.js'

export const place=i=>`第${row(i)+1}行第${col(i)+1}列`
export const house=k=>`第${k%9+1}${['行','列','宫'][Math.floor(k/9)]}`
const has=(c,n)=>i=>c[i].includes(n)
const unique=a=>[...new Set(a)]
const sees=(i,j)=>peers[i].includes(j)
const without=(a,b)=>a.filter(i=>!b.includes(i))
const initial=a=>a.map((n,i)=>n?[]:candidates(a,i))
export function forced(a,c,preferred){
 const order=preferred==null?cells:[preferred,...cells]
 for(const i of order)if(c[i].length===1){
  const k=units.findIndex(u=>u.includes(i)&&u.filter(j=>!a[j]).length===1)
  return {kind:k>=0?'last':'single',i,n:c[i][0],k}
 }
 for(const [k,u] of units.entries())for(const n of digits){
  const spots=u.filter(has(c,n))
  if(spots.length===1)return {kind:'hidden',i:spots[0],n,k}
 }
}
export function locked(c,kind,accept){
 for(const [k,u] of units.entries())for(const n of digits){
  if(kind&&kind!==(k>=18?'point':'claim'))continue
  const pattern=u.filter(has(c,n))
  if(pattern.length<2||pattern.length>3)continue
  for(const [other,v] of units.entries()){
   if(k===other||!pattern.every(i=>v.includes(i)))continue
   const targets=without(v,pattern).filter(has(c,n))
   if(targets.length&&(!accept||accept(targets,n,pattern)))return {kind:k>=18?'point':'claim',pattern,k,other,targets,n}
  }
 }
}
export function subset(c,size,accept){
 for(const [k,u] of units.entries()){
  const pool=u.filter(i=>c[i].length>=2&&c[i].length<=size)
  for(const [p,i] of pool.entries())for(const [q,j] of pool.entries()){
   if(q<=p)continue
   for(const pattern of size===2?[[i,j]]:pool.slice(q+1).map(t=>[i,j,t])){
    const nums=unique(pattern.flatMap(t=>c[t]))
    if(nums.length!==size)continue
    for(const n of nums){
     const targets=without(u,pattern).filter(has(c,n))
     if(targets.length&&(!accept||accept(targets,n,pattern)))return {kind:size===2?'pair':'triple',pattern,k,nums,targets,n}
    }
   }
  }
 }
}
function fish(c,accept){
 for(const n of digits)for(const off of [0,9]){
  const cross=off?row:col
  const lines=units.slice(off,off+9).map(u=>u.filter(has(c,n)))
  for(const [p,a] of lines.entries())for(const [q,b] of lines.entries()){
   if(q<=p||a.length!==2||b.length!==2||!a.every((i,t)=>cross(i)===cross(b[t])))continue
   const pattern=[...a,...b],base=[off+p,off+q],other=a.map(i=>9-off+cross(i))
   const targets=without(other.flatMap(k=>units[k]),pattern).filter(has(c,n))
   if(targets.length&&(!accept||accept(targets,n,pattern)))return {kind:'fish',base,other,pattern,n,targets}
  }
 }
}
function wing(c,accept){
 const pairs=cells.filter(i=>c[i].length===2)
 for(const i of pairs){
  const [x,y]=c[i]
  const arms=pairs.filter(j=>sees(i,j))
  for(const j of arms.filter(has(c,x))){
   const z=c[j].find(d=>d!==x)
   if(z===y)continue
   for(const t of arms.filter(k=>c[k].includes(y)&&c[k].includes(z))){
    const targets=peers[j].filter(k=>sees(k,t)&&c[k].includes(z))
    if(targets.length&&(!accept||accept(targets,z,[i,j,t])))return {kind:'wing',pattern:[i,j,t],targets,n:z,x,y}
   }
  }
 }
}
function conflict(a,c){
 const empty=cells.find(i=>!a[i]&&!c[i].length)
 if(empty!=null)return {empty}
 for(const [k,u] of units.entries())for(const n of digits){
  if(!u.some(i=>a[i]===n||c[i].includes(n)))return {k,n}
 }
}
function reduce(c,{targets,n}){
 for(const i of targets)c[i]=c[i].filter(d=>d!==n)
}
export function deduction(c,accept){
 return locked(c,undefined,accept)||subset(c,2,accept)||subset(c,3,accept)||fish(c,accept)||wing(c,accept)
}
// Trial boards are private copies. Only a witnessed contradiction permits an exclusion.
function trial(board,c,accept){
 let best
 for(const i of cells.filter(j=>c[j].length===2))for(const n of c[i]){
  if(accept&&!accept([i],n))continue
  const a=board.slice(),temp=c.slice(),trace=[]
  let move={i,n,kind:'assume'}
  while(!best||trace.length<best.trace.length){
   trace.push(move)
   if(move.targets)reduce(temp,move)
   else{
    a[move.i]=move.n;temp[move.i]=[]
    reduce(temp,{targets:peers[move.i],n:move.n})
   }
   const fail=conflict(a,temp)
   if(fail){best={kind:'trial',pattern:[i],targets:[i],n,trace,fail};break}
   move=forced(a,temp)||deduction(temp)
   if(!move)break
  }
 }
 return best
}
// Re-derive every exclusion from the board. User marks never count as evidence.
export function lesson(a,excluded=[],preferred){
 const c=initial(a),prior=[]
 while(true){
  const move=forced(a,c,preferred)||deduction(c)||trial(a,c)
  if(!move)return
  if(!move.targets||move.targets.some(i=>!(excluded[i]&(1<<move.n)))){
   return {...move,c,prior}
  }
  prior.push(move)
  reduce(c,move)
 }
}

export const techniques={
 last:['最后一格','先数空格，再找缺少的数。'],
 single:['唯一候选数','合并行、列、宫的限制，逐一排除。'],
 hidden:['唯一位置','换个角度，找一个数字能放在哪里。'],
 point:['宫内区块排除','宫内候选只在一条线上，排除这条线在宫外的同数。'],
 claim:['行列区块排除','一条线的候选都在同一宫，排除宫内其余位置的同数。'],
 pair:['显性数对','两个格子独占两个数字，其他格子不能再用它们。'],
 triple:['显性三数组','三个格子合计只有三个候选，它们必须占满这三个数。'],
 fish:['X-Wing 矩形','两条平行线上的候选正好对齐，锁定两条交叉线。'],
 wing:['XY-Wing 双翼','从中心格的两种选择，找出两翼必有的数字。'],
 trial:['反证法','在临时棋盘做假设，沿必然步骤推到矛盾。']
}
const join=a=>a.join('、')
const union=ks=>unique(ks.flatMap(k=>units[k]))
const around=i=>[row(i),9+col(i),18+Math.floor(row(i)/3)*3+Math.floor(col(i)/3)]
function patternFrames(m){
 const {kind,k,n,pattern,nums,other,base,x,y}=m
 const start={area:units[k],gold:pattern,show:true,mark:[n]}
 if(kind==='claim'||kind==='point')return [
  {...start,text:`在${house(k)}找候选 ${n}。它只出现在金色格，这些格子还同属哪个区域？`},
  {...start,area:units[other],text:`${house(k)}必须放一个 ${n}，无论放在哪个金格，都会占用${house(other)}的 ${n}。`}
 ]
 if(nums)return [
  {...start,mark:[],text:`比较${house(k)}的 ${pattern.length} 个金格。把它们的候选合在一起，一共有几种数字？`},
  {...start,mark:nums,text:`只有 ${join(nums)}。同一区域内不能重复，所以这些数字必须全部留给金格。`}
 ]
 if(kind==='fish')return [
  {...start,area:union(base),text:`看${join(base.map(house))}。候选 ${n} 各有两个位置，四个金格是否正好组成矩形？`},
  {...start,area:union(other),text:`选任意一个角放 ${n}，另一条线只能选对角。因此${join(other.map(house))}都要用掉一个 ${n}。`}
 ]
 const [pivot,b,c]=pattern
 return [
  {...start,mark:[],area:peers[pivot],gold:[pivot],green:[b,c],text:`金格是中心，两个绿格是翼，各与中心同行、同列或同宫。中心只有 ${x}、${y} 两种选择。`},
  {...start,gold:[pivot],green:[b],text:`如果中心取 ${x}，绿格就不能取 ${x}，只剩 ${n}。`},
  {...start,gold:[pivot],green:[c],text:`如果中心取 ${y}，另一翼就只能取 ${n}。所以两翼至少一格是 ${n}。`}
 ]
}
function trialFrames(a,m){
 const board=a.slice(),c=m.c.slice(),frames=[]
 for(const [index,s] of m.trace.entries()){
  const gold=s.targets||[s.i]
  let text=`只在演练盘假设金格为 ${s.n}，看看会不会产生矛盾。原盘不变。`
  if(s.targets){
   frames.push(...patternFrames(s).map(f=>({...f,board:board.slice(),c:c.slice(),trial:true})))
   text=`按${techniques[s.kind][0]}，金格排除 ${s.n}。`
   reduce(c,s)
  }else{
   if(index)text=s.kind==='hidden'?`在假设下，${house(s.k)}只有金格能放 ${s.n}。`:`在假设下，金格排除其他数字后只能取 ${s.n}。`
   board[s.i]=s.n;c[s.i]=[]
   reduce(c,{targets:peers[s.i],n:s.n})
  }
  frames.push({text,gold,area:s.pattern||units[s.k]||peers[s.i],board:board.slice(),c:c.slice(),trial:true,show:true})
 }
 const {empty,k,n}=m.fail
 frames.push({board,c,show:true,trial:true,red:empty!=null?[empty]:units[k],text:empty!=null?'矛盾出现了。红框中的空格已经没有任何候选，最初的假设无法成立。':`矛盾出现了。红框中的${house(k)}没有位置放 ${n}，最初的假设无法成立。`})
 return frames
}
export function frames(a,m){
 const {kind,k,i,n,pattern,other}=m
 if(kind==='last')return [
  {area:units[k],text:`观察蓝色的${house(k)}。它有几个空格？同一区域的数字能重复吗？`},
  {area:units[k],green:units[k].filter(j=>a[j]),gold:[i],text:'按 1 到 9 的顺序检查绿色数字，每看到一个就划掉一个。'},
  {area:units[k],gold:[i],text:'哪个数字还没有出现？用下方数字键填入金格。',ask:'digit'}
 ]
 if(kind==='single'){
  const ks=around(i),result=[{gold:[i],area:peers[i],text:'先看金格。蓝色是与它同行、同列或同宫的格子，里面的数字都不能再用。'}]
  const seen=new Set()
  for(const key of ks){
   const green=units[key].filter(j=>a[j]&&!seen.has(a[j]))
   if(!green.length)continue
   green.forEach(j=>seen.add(a[j]))
   result.push({area:units[key],gold:[i],green,text:`检查${house(key)}。绿色数字 ${join(green.map(j=>a[j]))} 不能放进金格。记住已经排除的数。`})
  }
  const extra=without(candidates(a,i),[n])
  if(extra.length)result.push({gold:[i],area:peers[i],text:`还要结合前面已证明的排除。金格中 ${join(extra)} 已被排除，别把它们算回去。`})
  result.push({gold:[i],area:peers[i],text:'综合行、列、宫和已证明的排除，哪个数字仍然可用？请用数字键作答。',ask:'digit'})
  return result
 }
 if(kind==='hidden'){
  const area=units[k],others=area.filter(j=>!a[j]&&j!==i)
  const green=unique(others.flatMap(j=>peers[j].filter(t=>a[t]===n)))
  const red=others.filter(j=>green.some(t=>sees(j,t)))
  return [
   {area,text:`在蓝色的${house(k)}寻找数字 ${n} 的位置。先看看哪些格子还是空的。`},
   {area,green,text:green.length?`绿色的 ${n} 会沿行、列和宫排除位置。沿这些数字看过去，哪些空格被挡住了？`:'回顾本区域之前被排除的候选。哪些空格已经不能再考虑？'},
   ...(red.length<others.length?[{area,green,red,gold:without(others,red),text:`金格已通过之前的技巧排除了 ${n}，即使没有同数直接挡住，也要跳过。`}]:[]),
   {area,green,red:others,text:`跳过红框中的位置。请点选${house(k)}中唯一可以放 ${n} 的空格。`,ask:'cell'}
  ]
 }
 const result=kind==='trial'?trialFrames(a,m):patternFrames(m)
 const area=kind==='fish'?union(other):kind==='wing'?peers[pattern[1]].filter(j=>sees(j,pattern[2])):units[other??k]
 result.push(kind==='trial'?{gold:pattern,show:true,text:'回到原盘。刚才哪个假设导致矛盾？用数字键选出要排除的候选。',ask:'reject'}:
 {area,gold:pattern,show:true,mark:[n],text:`金格以外，蓝色区域里哪些格可以排除候选 ${n}？请逐个点选。`,ask:'remove'})
 return result
}

// Look for a specific training pattern even when other moves are available.
export function findExercise(a,kind){
 const c=initial(a)
 let m
 if(kind==='last'||kind==='single'){
  for(const i of cells)if(c[i].length===1){
   const candidate=forced(a,c,i)
   if(candidate.kind===kind){m=candidate;break}
  }
 }else if(kind==='hidden'){
  for(const [k,u] of units.entries()){
   if(u.filter(i=>!a[i]).length<3)continue
   for(const n of digits){
    const spots=u.filter(has(c,n))
    if(spots.length===1&&c[spots[0]].length>1){
     return {kind,i:spots[0],n,k,c}
    }
   }
  }
 }else if(kind==='trial'){
  if(!forced(a,c)&&!deduction(c))m=trial(a,c)
 }else{
  if(kind==='point'||kind==='claim')m=locked(c,kind)
  if(kind==='pair'||kind==='triple')m=subset(c,kind==='pair'?2:3)
  if(kind==='fish')m=fish(c)
  if(kind==='wing')m=wing(c)
  if(m&&[...m.pattern,...m.targets].some(i=>c[i].length<2))return
 }
 if(m)return {...m,c}
}

// Validate the player's chosen deduction, including moves other than the
// generator's example. A matching final solution digit alone isn't a proof.
export function nextProof(a,c){
 const m=forced(a,c)||deduction(c)||trial(a,c)
 if(m)return {...m,c}
}
export function verifyMove(a,i,n,remove,kind,c=initial(a),matchesPattern=()=>true){
 if(!c[i]?.includes(n))return
 if(!remove){
  if(kind==='single'&&c[i].length===1)return {kind,c,i,n}
  if(kind==='last'||kind==='hidden'){
   const k=units.findIndex(u=>u.includes(i)&&u.filter(j=>kind==='last'?!a[j]:c[j].includes(n)).length===1)
   if(k>=0)return {kind,k,c,i,n}
  }
  return
 }
 const accept=(targets,d,pattern)=>d===n&&targets.includes(i)&&matchesPattern(pattern)
 let m
 if(kind==='point'||kind==='claim')m=locked(c,kind,accept)
 if(kind==='pair'||kind==='triple')m=subset(c,kind==='pair'?2:3,accept)
 if(kind==='fish')m=fish(c,accept)
 if(kind==='wing')m=wing(c,accept)
 if(kind==='trial')m=trial(a,c,accept)
 if(m)return {...m,c}
}
