// Relate a hint to the player's chosen square without treating pencil marks as facts.
import {cells,units,digits,peers,candidates,row,col,box} from './engine.js'
import {lesson,frames,techniques,house,place,deduction} from './tutor.js'

const shared=(i,j)=>units.findIndex(u=>u.includes(i)&&u.includes(j))
const join=nums=>nums.join('、')

// Start with every independently justified placement. Follow only edges where
// one placement removes a candidate from a two-candidate peer.
function routeTo(a,c,target){
 const queue=[],seen=new Set()
 function add(root,path,i,n){
  if(seen.has(i))return
  seen.add(i)
  queue.push({root,path,i,n})
 }
 for(const i of cells)if(c[i].length===1){
  const k=units.findIndex(u=>u.includes(i)&&u.filter(j=>!a[j]).length===1)
  add({kind:k<0?'single':'last',i,n:c[i][0],k,c},[],i,c[i][0])
 }
 for(const [k,u] of units.entries())for(const n of digits){
  const spots=u.filter(i=>c[i].includes(n))
  if(spots.length===1)add({kind:'hidden',i:spots[0],k,n,c},[],spots[0],n)
 }
 for(const node of queue){
  const {root,path,i,n}=node
  if(i===target)return node
  for(const j of peers[i]){
   if(c[j].length!==2||!c[j].includes(n))continue
   add(root,[...path,j],j,c[j].find(d=>d!==n))
  }
 }
 // A placement may still narrow a square with three or more candidates.
 return queue.find(({i,n})=>peers[target].includes(i)&&c[target].includes(n))
}

function diagnosis(a,c,target,mask){
 const options=c[target]
 const marks=digits.filter(n=>mask&(1<<n))
 const exact=marks.length===options.length&&marks.every(n=>options.includes(n))
 const text=exact?'你的标记与行、列、宫的检查结果一致。':'按行、列、宫重新核对，不能只凭笔记排除数字。'
 const k=units.findIndex(u=>u.includes(target)&&u.filter(i=>!a[i]).length===3)
 const area=k<0?peers[target]:units[k]
 const group=area.filter(i=>c[i].length>1)
 const steps=[{gold:[target],area,scope:k<0?[target]:group,
  text:`${place(target)}还可填 ${join(options)}。${text}`}]
 if(k>=0&&group.length===3&&new Set(group.flatMap(i=>c[i])).size===3){
  steps.push({area,gold:group,scope:group,
   text:`${house(k)}的三个空格合起来只有 ${join(digits.filter(n=>group.some(i=>c[i].includes(n))))}。三个数占满三格，单看这里还分不出各自的位置。`})
 }
 return steps
}

function explainHidden(a,m){
 const area=units[m.k],left=new Set(area.filter(i=>!a[i]&&i!==m.i))
 const result=[{area,text:`用「唯一位置」检查${house(m.k)}。数字 ${m.n} 必须在这里出现一次，哪些空格已被其他区域的同数挡住？`}]
 while(left.size){
  const blockers=cells.filter(j=>a[j]===m.n).map(j=>({j,red:[...left].filter(i=>peers[j].includes(i))}))
  const best=blockers.sort((x,y)=>y.red.length-x.red.length)[0]
  if(!best?.red.length)break
  const {j,red}=best
  for(const i of red)left.delete(i)
  const k=units.findIndex(u=>u.includes(j)&&red.every(i=>u.includes(i)))
  const reason=k>=0?`它与红框同在${house(k)}`:'它与每个红框同行、同列或同宫'
  result.push({area,green:[j],red,text:`看${place(j)}的 ${m.n}。${reason}，所以红框里不能再放 ${m.n}。`})
 }
 result.push({area,ask:'cell',text:`现在回看${house(m.k)}。请点出数字 ${m.n} 唯一能放的空格。`})
 return result
}

export function guide(a,excluded,target,marks=[]){
 const base=lesson(a,excluded,target)
 if(!base)return
 const ordinary={move:base,steps:frames(a,base),follow:[]}
 if(target==null||a[target]||base.i===target||base.targets?.includes(target))return ordinary
 const c=a.map((n,i)=>n?[]:candidates(a,i))
 if(c[target].length<2)return ordinary
 const path=routeTo(a,c,target)
 const local=!path&&deduction(c,(targets,n)=>targets.includes(target)&&!(excluded[target]&(1<<n)))
 const move=path?.root||(local?{...local,c}:base)
 if(move.i===target)return {move,steps:frames(a,move),follow:[]}
 const intro=diagnosis(a,c,target,marks[target])
 const follow=path?.path||[]
 if(path){
  // Work backwards from the selected square to the useful starting point.
  const chain=[move.i,...follow]
  if(chain.at(-1)!==target)chain.push(target)
  for(let t=chain.length-1;t>0;t--){
   const i=chain[t],j=chain[t-1],k=shared(i,j)
   if(t===1&&move.kind==='hidden'){
    intro.push({area:units[move.k],gold:[i],scope:[i],
     text:`金格还受${house(k)}限制。先找${house(move.k)}中数字 ${move.n} 的唯一位置，看看它能否排除金格的一个候选。`})
    continue
   }
   const overlap=c[i].filter(n=>c[j].includes(n))
   const reason=c[j].length===1?'绿格只剩一种可能。':overlap.length===1?'共同候选是 '+overlap[0]+'。':'两个格子的候选有重合。'
   intro.push({area:units[k],gold:[i],green:[j],scope:[i,j].filter(v=>c[v].length>1),
    text:`沿${house(k)}看${place(j)}的绿格。${reason}先确定绿格，就能缩小金格的范围。`})
  }
 }else if(local){
  intro.push({gold:[target],green:move.pattern,scope:[target,...move.pattern],text:`绿色格子构成「${techniques[move.kind][0]}」，会影响金格。接下来检查这组候选的限制。`})
 }else{
  intro.push({gold:[target],scope:[target],area:peers[target],
   text:`暂未找到直达该格的短推理。先用「${techniques[move.kind][0]}」推进当前盘面，再回来看这里。`})
 }
 const detail=path&&move.kind==='hidden'?explainHidden(a,move):frames(a,move)
 return {move,steps:[...intro,...detail],follow,target:path?target:undefined}
}

// Verify each follow-up against the live board after the learner's input.
export function followUp(a,previous,follow,target){
 const [i,...rest]=follow
 if(i==null||a[i])return
 const c=a.map((n,j)=>n?[]:candidates(a,j))
 if(c[i].length!==1)return
 const n=a[previous],k=shared(previous,i)
 const before=a.slice()
 before[previous]=0
 const old=candidates(before,i)
 if(k<0||old.length!==2||!old.includes(n))return
 const move={kind:'single',i,n:c[i][0],c}
 return {move,follow:rest,target,steps:[
  {area:units[k],green:[previous],gold:[i],scope:[i],c:{[i]:old},strike:n,
   text:`${i===target?'回到你最初选的格子。':''}${place(i)}原有 ${join(old)} 两个候选。刚填的绿格与它同在${house(k)}，现在可以划掉 ${n}。`},
  {area:units[k],green:[previous],gold:[i],ask:'digit',
   text:`排除 ${n} 后，金格只剩一种可能。请自己用数字键填入。`}
 ]}
}

// Compare all direct placements using only the verified candidate sets.
// A simpler technique wins; ties favor moves that unlock neighboring cells.
function bestPlacement(a,base){
 const {c,prior}=base
 let best,score=-Infinity
 function consider(kind,i,n,k){
  const affected=peers[i].filter(j=>c[j].includes(n))
  const unlocks=affected.filter(j=>c[j].length===2).length
  const rank=({last:2,single:1,hidden:0})[kind]
  const value=rank*10000+unlocks*100+affected.length
  if(value>score){
   score=value
   best={kind,i,n,k,c,prior,unlocks}
  }
 }
 for(const [k,u] of units.entries()){
  const empty=u.filter(i=>!a[i])
  if(empty.length===1)consider('last',empty[0],c[empty[0]][0],k)
  if(empty.length>1)for(const n of digits){
   const spots=empty.filter(i=>c[i].includes(n))
   if(spots.length===1)consider('hidden',spots[0],n,k)
  }
 }
 for(const i of cells)if(c[i].length===1)consider('single',i,c[i][0],-1)
 return best
}

function byFewestBlanks(a,i){
 const blanks=k=>units[k].filter(j=>!a[j]).length
 return [row(i),9+col(i),18+box(i)].sort((x,y)=>blanks(x)-blanks(y))
}
function overview(a,m){
 const {kind,i,k,n,pattern,base,other}=m
 const empty=u=>u.filter(j=>!a[j]).length
 if(kind==='last')return {
  area:units[k],text:`先看${house(k)}。这里已有 8 个数字，只差一格。按 1 到 9 找缺少的数就够了。`
 }
 if(kind==='single'){
  const count=new Set(peers[i].map(j=>a[j]).filter(Boolean)).size
  const first=byFewestBlanks(a,i)[0]
  const why=count===8?'行、列、宫合起来能排除 8 个数':'结合此前的排除，只剩一种可能'
  return {gold:[i],area:units[first],text:`先看${house(first)}，还有 ${empty(units[first])} 个空格。重点看${place(i)}的金格，${why}。`}
 }
 if(kind==='hidden')return {
  area:units[k],text:`先看${house(k)}的 ${empty(units[k])} 个空格。每格都有多个候选，但有一个数字只能放在一处。换个角度，找数字能去哪里。`
 }
 if(kind==='point'||kind==='claim')return {
  area:units[k],text:`先看${house(k)}。候选 ${n} 的 ${pattern.length} 个位置都在${house(other)}内，能限制两个区域重叠处以外的格子。`
 }
 if(kind==='pair'||kind==='triple')return {
  area:units[k],text:`先看${house(k)}。这里有 ${pattern.length} 个格子合起来只有 ${pattern.length} 种候选，它们会占满这些数字。找出这组格子就能做排除。`
 }
 if(kind==='fish')return {
  area:base.flatMap(j=>units[j]),text:`先看${join(base.map(house))}。数字 ${n} 在两条线上各有两个落点，位置正好对齐，可以利用矩形排除其他候选。`
 }
 if(kind==='wing')return {
  gold:[pattern[0]],area:peers[pattern[0]],text:`先看${place(pattern[0])}。它只有两个候选，分别与两侧的格子共享一个。比较两种选择，看它们会迫使哪一翼取同一个数。`
 }
 return {gold:pattern,area:peers[pattern[0]],text:`先看${place(pattern[0])}。常用排除法暂时没有进展，这格只有两种可能。用临时棋盘检验假设，找出矛盾。`}
}

export function boardGuide(a,excluded=[]){
 const base=lesson(a,excluded)
 if(!base)return
 const move=base.targets?base:bestPlacement(a,base)
 const start=overview(a,move)
 const {kind,i,k,prior}=move
 const steps=[start]
 if(kind==='single'||kind==='last'){
  // Show one source of constraints at a time. Do not show the singleton.
  const remaining=new Set(digits)
  const groups=kind==='last'?[k]:byFewestBlanks(a,i)
  for(const key of groups){
   const green=units[key].filter(j=>remaining.has(a[j]))
   if(!green.length)continue
   const removed=green.map(j=>a[j]).sort()
   for(const d of removed)remaining.delete(d)
   steps.push({gold:[i],area:units[key],green,
    text:`看${house(key)}的绿格。排除 ${join(removed)}，金格不能与它们重复。${remaining.size===1?'现在还缺哪个数字？':'暂时还剩 '+remaining.size+' 种可能。'}`})
  }
  for(const p of prior)if(p.targets.includes(i)&&remaining.delete(p.n)){
   steps.push({area:p.pattern,gold:[i],green:p.pattern,
    text:`别忘了之前的「${techniques[p.kind][0]}」。绿色格子限制了金格，还能排除 ${p.n}。`})
  }
  steps.push({area:kind==='last'?units[k]:peers[i],gold:[i],ask:'digit',
   text:'把刚才排除的数字合起来。请用数字键填入金格唯一可用的数字。'})
 }else if(kind==='hidden'){
  const detail=explainHidden(a,move)
  const ask=detail.pop()
  steps.push(...detail)
  for(const p of prior)if(p.n===move.n){
   const red=p.targets.filter(j=>units[k].includes(j)&&candidates(a,j).includes(p.n))
   if(red.length)steps.push({area:units[k],green:p.pattern,red,text:`根据已验证的「${techniques[p.kind][0]}」，红框也不能放 ${p.n}。`})
  }
  steps.push(ask)
 }else{
  const detail=frames(a,move)
  // Restrict candidate display to the pattern and its affected region.
  for(const f of detail){
   if(kind!=='trial'&&f.show){
    f.show=false
    f.scope=[...(f.area||[]),...move.pattern]
   }
   steps.push(f)
  }
 }
 return {move,steps,follow:[],global:true}
}
