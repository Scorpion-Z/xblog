import {cells,digits,row,col,units,peers,solve} from './engine.js'
export const types={
 killer:['杀手数独','虚线围成的笼内数字不能重复，所有数字之和等于左上角标注。','先找两格小和或大和。两格和为 3 只能是 1、2，和为 17 只能是 8、9。','每行、列、宫合计 45。扣去完整笼，若只剩一个格，就能直接求出它。'],
 diagonal:['对角线数独','两条彩色长对角线也要各填 1 至 9，数字不能重复。','先看中心格。它同时受两条对角线限制，任意一条上出现过的数字都不能再用。','沿一条对角线追踪缺数。即使每格都有多个候选，也可能只有一个位置能放入该数。'],
 thermo:['温度计数独','从圆形球泡到尖端，数字必须严格递增，可以跳数。','四格温度计的球泡最大为 6，尖端最小为 4。先给前后位置留出足够的数字。','若四格的第二格是 6，后两格只能从 7、8、9 中递增选取，再检查行列宫限制。']
}
const shuffle=a=>{
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
const sum=a=>a.reduce((s,n)=>s+n,0)
const near=cells.map(i=>cells.filter(j=>Math.abs(row(i)-row(j))+Math.abs(col(i)-col(j))===1))
const diagonals=[cells.filter(i=>row(i)===col(i)),cells.filter(i=>row(i)+col(i)===8)]
const bit=n=>1<<n
const values=Array.from({length:1024},(_,m)=>digits.filter(n=>m&bit(n)))
const mask=(a,u)=>u.reduce((m,j)=>m|bit(a[j]),0)
const ALL=1022
export const where=i=>`第${row(i)+1}行第${col(i)+1}列`
const house=k=>k>=27?['主对角线','副对角线'][k-27]:`第${k%9+1}${['行','列','宫'][Math.floor(k/9)]}`
function solution(kind){
 if(kind!=='diagonal')return solve(Array(81).fill(0),1,shuffle)[0]
 const a=Array(81).fill(0)
 const links=cells.map(i=>[...peers[i],...diagonals.filter(u=>u.includes(i)).flat()])
 function search(){
  let best,opts
  for(const i of cells)if(!a[i]){
   const c=values[ALL&~mask(a,links[i])]
   if(!c.length)return false
   if(!opts||opts.length>c.length){best=i;opts=c}
  }
  if(!opts)return true
  for(const n of shuffle(opts)){
   a[best]=n
   if(search())return true
  }
  a[best]=0
  return false
 }
 if(search())return a
}
function groups(kind,a,tier){
 if(kind==='diagonal')return diagonals.map(path=>({path}))
 const free=new Set(shuffle(cells)),out=[]
 const killer=kind==='killer'
 while(free.size){
  const start=killer?[...free].sort((i,j)=>near[i].filter(n=>free.has(n)).length-near[j].filter(n=>free.has(n)).length)[0]:free.values().next().value
  const path=[start]
  free.delete(start)
  const size=killer?2+Number(Math.random()<.5+tier*.07)+Number(Math.random()<tier*.1):5
  while(path.length<size){
   const j=shuffle(killer?path.flatMap(i=>near[i]):near[path.at(-1)]).find(j=>free.has(j)&&(killer?!path.some(i=>a[i]===a[j]):a[j]>a[path.at(-1)]))
   if(j==null)break
   path.push(j);free.delete(j)
  }
  if(killer){
   path.sort((i,j)=>i-j)
   out.push({path,total:sum(path.map(i=>a[i]))})
  }else if(path.length>=2){
   out.push({path})
   if(out.length===7+tier*2)break
  }
 }
 return out
}
// Keep all supported digits at each position, not just the first feasible tuple.
function support(g,a,base){
 const {path,total}=g,allow=path.map(()=>0),tuple=[],sets=new Set()
 function visit(k,left,used,prev){
  if(k===path.length){
   if(total&&left!==0)return
   sets.add(used)
   for(let j=0;j<k;j++)allow[j]|=bit(tuple[j])
   return
  }
  const i=path[k]
  for(const n of values[(a[i]?bit(a[i]):base[i])&~used]){
   if(total?n>left:n<=prev)continue
   tuple[k]=n
   visit(k+1,left-n,used|bit(n),n)
  }
 }
 visit(0,total||0,0,0)
 return {allow,sets:[...sets]}
}
function borders(p){
 if(p.kind!=='killer')return []
 const result=[]
 for(const [k,u] of units.entries()){
  const touch=p.groups.filter(g=>g.path.some(i=>u.includes(i)))
  for(const outside of [false,true]){
   const cages=outside?touch:touch.filter(g=>g.path.every(i=>u.includes(i)))
   const cover=cages.flatMap(g=>g.path)
   const rest=outside?cover.filter(i=>!u.includes(i)):u.filter(i=>!cover.includes(i))
   if(rest.length&&rest.length<=4)result.push({k,u,cover,rest,outside,total:sum(cages.map(g=>g.total))})
  }
 }
 return result
}
function scan(p,a){
 const base=cells.map(i=>a[i]?0:ALL&~mask(a,peers[i]))
 const c=base.slice(),data=[]
 for(const g of p.groups){
  const {path}=g
  if(p.kind==='diagonal'){
   const used=mask(a,path)
   for(const i of path)c[i]&=~used
  }else{
   const r=support(g,a,base)
   data.push(r)
   path.forEach((i,j)=>{c[i]&=r.allow[j]})
  }
 }
 return {base,c,data}
}
export const candidatesFor=(p,a)=>scan(p,a).c.map(m=>values[m])
export function step(p,a,edges=borders(p),prefer,technique){
 const {base,c,data}=scan(p,a)
 const order=prefer==null?cells:[prefer,...cells.filter(i=>i!==prefer)]
 const moves=[]
 const add=(i,n,tech,area,why,detail)=>moves.push({i,n,tech,area,why,detail})
 for(const i of order)if(values[c[i]].length===1&&base[i]!==c[i]){
  const n=values[c[i]][0],options=values[base[i]].join('、')
  const index=p.groups.findIndex(g=>g.path.includes(i))
  const {path,total}=p.groups[index]
  if(p.kind==='diagonal'){
   const area=[...new Set(p.groups.filter(g=>g.path.includes(i)).flatMap(g=>g.path))]
   add(i,n,'对角线排除',area,'先列出金格在行、列、宫内的候选，再检查经过它的长对角线。',`普通候选为 ${options}。对角线上已有 ${values[mask(a,area)&base[i]].join('、')}，划掉这些数后只剩一种选择。`)
  }else if(total){
   const left=path.filter(j=>!a[j]),known=total-sum(path.map(j=>a[j]))
   const combos=data[index].sets.map(m=>values[m].filter(d=>!path.some(j=>a[j]===d)).join('+'))
   add(i,n,left.length===1?'笼内余数':'笼和组合',path,`观察和为 ${total} 的虚线笼。扣除已填数字，余下 ${left.length} 格要凑出多少？`,
    `剩余和为 ${known}。${left.length===1?'从总和减去已填数即可。':`可行组合有 ${combos.slice(0,5).join('、')}${combos.length>5?' 等':''}。金格候选 ${options}。同笼其余空格的候选为 ${left.filter(j=>j!==i).map(j=>'['+values[base[j]].join('')+']').join('、')}，试着分配这些数字。`}`)
  }else{
   const j=path.indexOf(i)
   add(i,n,'温度计递增',path,'从圆球出发沿温度计走向尖端。每往前一格，至少增加 1。',`金格在第 ${j+1} 位，范围 ${j+1} 至 ${10-path.length+j}。原候选 ${options}。按顺序核对各格候选 ${path.map(t=>a[t]||'['+values[base[t]].join('')+']').join(' ‹ ')}，保留严格递增的排列。`)
  }
 }
 for(const {k,u,cover,rest,total,outside} of edges){
  const empty=rest.filter(i=>!a[i])
  if(empty.length!==1)continue
  const spent=sum(rest.map(i=>a[i]))
  add(empty[0],(outside?total-45:45-total)-spent,'45 法则',[...new Set([...u,...cover])],`${house(k)}合计 45。先把${outside?'所有接触它的':'完全在里面的'}笼的标注加起来。`,`笼和合计 ${total}。${outside?'区域外多出的':'区域内剩下的'}部分为 ${outside?total+' − 45':'45 − '+total}，再减去这部分已填的 ${spent}。`)
 }
 const all=p.kind==='diagonal'?[...units,...diagonals]:units
 for(const [k,u] of all.entries())for(const n of digits){
  const spots=u.filter(i=>c[i]&bit(n))
  if(spots.length!==1)continue
  const i=spots[0],extra=u.filter(j=>base[j]&bit(n)&&!(c[j]&bit(n)))
  const tech=k>=27?'对角线唯一位置':extra.length?'变体唯一位置':'唯一位置'
  const area=[...new Set([...u,...p.groups.filter(g=>g.path.some(t=>extra.includes(t))).flatMap(g=>g.path)])]
  add(i,n,tech,area,`在${house(k)}中，检查每个空格能否容纳同一个缺数。`,
   `追踪数字 ${n}，排除同行、列、宫已有该数的位置。${extra.length?'再按'+({killer:'笼和与不重复限制',thermo:'从球泡到尖端的递增顺序',diagonal:'对角线不重复规则'})[p.kind]+'排除 '+extra.map(where).join('、')+'。':''}只有一格可以放。`)
 }
 for(const i of order)if(values[base[i]].length===1)add(i,values[base[i]][0],'唯一候选',[...peers[i],i],'检查金格所在的行、列和宫。',`三处合起来已经出现 ${values[mask(a,peers[i])].join('、')}。缺少哪个数？`)
 return (technique&&moves.find(m=>m.tech===technique))||moves.find(m=>m.i===prefer)||moves.find(m=>!['唯一位置','唯一候选'].includes(m.tech))||moves.at(-1)
}
export function generate(kind,tier){
 if(!Object.hasOwn(types,kind)||!Number.isInteger(tier)||tier<0||tier>4)throw Error('无效题型')
 const goal=({killer:[30,21,12,5,0],thermo:[42,35,29,24,20],diagonal:[42,35,30,26,23]})[kind][tier]
 for(let attempt=0;attempt<80;attempt++){
  const answer=solution(kind),p={kind,tier,groups:groups(kind,answer,tier),given:Array(81).fill(0)}
  const edges=borders(p),order=shuffle(cells)
  if(kind==='thermo'&&p.groups.length<6)continue
  for(const i of order.slice(0,Math.max(0,goal-9)))p.given[i]=answer[i]
  const a=p.given.slice()
  let left=goal-a.filter(Boolean).length
  // Each stall adds one clue. Previously forced placements remain valid.
  while(a.includes(0)){
   const move=step(p,a,edges)
   if(move){
    if(answer[move.i]!==move.n)throw Error('推理校验失败')
    a[move.i]=move.n
   }else{
    if(!left){
     if(kind!=='killer'||p.groups.filter(g=>g.path.length===1).length>=9)break
     // Peel a leaf, keeping the remainder connected and exposing a one-cell sum.
     const g=p.groups.find(g=>g.path.length>2&&g.path.some(i=>!a[i]&&near[i].filter(j=>g.path.includes(j)).length===1))
     if(!g)break
     const i=g.path.find(i=>!a[i]&&near[i].filter(j=>g.path.includes(j)).length===1)
     g.path=g.path.filter(j=>j!==i)
     g.total-=answer[i]
     p.groups.push({path:[i],total:answer[i]})
     edges.splice(0,edges.length,...borders(p))
     continue
    }
    const i=order.find(j=>!a[j])
    p.given[i]=a[i]=answer[i]
    left--
   }
  }
  if(a.includes(0))continue
  for(const i of order.filter(i=>!p.given[i]).slice(0,left))p.given[i]=answer[i]
  const b=p.given.slice()
  let special=0
  while(b.includes(0)){
   const m=step(p,b,edges)
   if(!m||answer[m.i]!==m.n)break
   if(!['唯一位置','唯一候选'].includes(m.tech))special++
   b[m.i]=m.n
  }
  if(!b.includes(0)&&special>=[2,3,4,5,6][tier])return {...p,answer,special}
 }
 throw Error('未生成符合难度的题，请重试')
}

export const lessons={
 killer:['笼内余数','笼和组合','45 法则'],
 diagonal:['对角线排除','对角线唯一位置'],
 thermo:['温度计递增','变体唯一位置']
}
// Find an actual proof in a fresh puzzle, without giving away the active board.
export function example(kind,tech){
 if(!lessons[kind]?.includes(tech))throw Error('无效技巧')
 for(let attempt=0;attempt<10;attempt++){
  const p=generate(kind,2),a=p.given.slice(),edges=borders(p)
  while(a.includes(0)){
   const m=step(p,a,edges,undefined,tech)
   if(m.tech===tech)return {p,a,move:m}
   a[m.i]=m.n
  }
 }
 throw Error('暂时没有匹配的例题，请重试。')
}
