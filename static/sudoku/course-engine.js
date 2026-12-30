import {cells,digits,units,peers,row,col,box,candidates} from './engine.js'

export const stages=[
 [['house'],['easy'],30],
 [['line','block'],['easy','easy'],30],
 [[],['easy','easy','easy'],30],
 [['pair','single'],['easy','medium','medium'],30],
 [['combo'],['easy','medium','medium','medium'],30],
 [['diagonal','extra'],['diagonal','extra'],30],
 [['odd','jigsaw'],['odd','diagonal','jigsaw'],40],
 [['knight','consecutive'],['diagonal','jigsaw','knight','consecutive'],40],
 [['product','killer'],['extra','jigsaw','knight','consecutive','product','killer'],60]
]
export const lessons=stages.flatMap(s=>s[0])
export const classic=lessons.slice(0,6)
const unique=a=>[...new Set(a)]
const boxes=units.slice(18)
const range=(n,from=0)=>Array.from({length:n},(_,i)=>i+from)
const ids=range(9)
const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i))
export const name=i=>'R'+(row(i)+1)+'C'+(col(i)+1)
export const unitName=k=>'RCB'[Math.floor(k/9)]+(k%9+1)

// Choose among all valid units. Alternate orientations when both are available.
export function assignedLesson(a,kind,previous){
 if(!['house','line'].includes(kind))return findLesson(a,kind)
 const groups=new Map()
 findLesson(a,kind,m=>{
  if(!groups.has(m.k))groups.set(m.k,[])
  groups.get(m.k).push(m)
  return false
 })
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 const all=[...groups.keys()]
 const column=previous==null?Math.random()<.5:previous<9
 const wanted=all.filter(k=>kind==='line'?(k>=9)===column:k!==previous)
 const choices=groups.get(pick(wanted.length?wanted:all))
 return choices&&pick(choices)
}

// Require a concrete placement that wasn't unique in the target house before elimination.
export function findLesson(a,kind,accept=()=>true,strict=true){
 const c=a.map((v,i)=>v?[]:candidates(a,i))
 const spots=(u,n)=>u.filter(i=>c[i].includes(n))
 if(kind==='single'){
  for(const i of cells)if(c[i].length===1&&(!strict||[row(i),col(i)+9,box(i)+18].every(k=>units[k].filter(j=>!a[j]).length>1)))
   {
    const m={kind,i,n:c[i][0],area:peers[i],evidence:peers[i].filter(j=>a[j])}
    if(accept(m))return m
   }
  return
 }
 function place(k,n,proof){
  const area=units[k],open=area.filter(i=>!a[i]),options=spots(area,n)
  const left=options.filter(i=>!proof?.cuts.includes(i))
  if(left.length!==1||open.length<(strict?3:2)||proof&&options.length<2)return
  const i=left[0]
  if(strict&&!proof&&c[i].length<2)return
  const blocked=open.filter(j=>!options.includes(j))
  const evidence=unique(blocked.map(j=>peers[j].find(t=>a[t]===n)))
  const m={kind,i,n,k,area,blocked,evidence,...proof}
  if(accept(m))return m
 }
 if(kind==='line'||kind==='house'){
  for(const k of (kind==='line'?range(18):range(9,18)))for(const n of digits){
   const result=place(k,n)
   if(result)return result
  }
  return
 }
 for(const b of ids)for(const n of digits){
  const pattern=spots(boxes[b],n)
  if(pattern.length<2)continue
  if(kind==='pair'&&pattern.length===2){
   for(const d of digits)if(d>n&&same(pattern,spots(boxes[b],d))){
    for(const z of unique(pattern.flatMap(i=>c[i])))if(z!==n&&z!==d){
     const result=place(18+b,z,{pattern,source:[b],pair:[n,d],cuts:spots(pattern,z)})
     if(result)return result
    }
   }
  }
  for(const axis of [row,col]){
   const lines=unique(pattern.map(axis))
   const other=ids.filter(t=>t!==b&&boxes[t].some(i=>lines.includes(axis(i))))
   if(kind==='block'&&lines.length===1){
    for(const t of other){
     const cuts=spots(boxes[t],n).filter(i=>lines.includes(axis(i)))
     const result=place(18+t,n,{pattern,source:[b],cuts,lines:lines.map(l=>l+(axis===row?0:9))})
     if(result)return result
    }
   }
   if(kind==='combo'&&lines.length===2){
    for(const t of other.filter(t=>t>b)){
     const second=spots(boxes[t],n)
     if(!same(lines,unique(second.map(axis))))continue
     const dest=other.find(j=>j!==t)
     const cuts=spots(boxes[dest],n).filter(i=>lines.includes(axis(i)))
     const result=place(18+dest,n,{pattern:[...pattern,...second],source:[b,t],cuts,lines:lines.map(l=>l+(axis===row?0:9))})
     if(result)return result
    }
   }
  }
 }
}

export const adjacent=cells.map(i=>cells.filter(j=>Math.abs(row(i)-row(j))+Math.abs(col(i)-col(j))===1))
const knights=cells.map(i=>cells.filter(j=>Math.abs(row(i)-row(j))*Math.abs(col(i)-col(j))===2))
export const extras={
 diagonal:[cells.filter(i=>row(i)===col(i)),cells.filter(i=>row(i)+col(i)===8)],
 extra:[10,14,46,50].map(i=>boxes[0].map(j=>i+j))
}
export function geometry(p){
 const groups=p.kind==='jigsaw'?ids.map(b=>cells.filter(i=>+p.regions[i]===b)):boxes
 const houses=[...units.slice(0,18),...groups,...(extras[p.kind]||[])]
 const links=cells.map(i=>unique(houses.filter(g=>g.includes(i)).flat()).filter(j=>j!==i))
 return {houses,links}
}
// Narrow a single cell by the printed variant clues, independently of the solution.
export function options(p,a,i,g){
 const {kind}=p
 const base=digits.filter(d=>!g.links[i].some(j=>a[j]===d))
 let valid=base,area=[],clue
 if(kind==='knight'||extras[kind]||kind==='jigsaw'){
  area=kind==='knight'?knights[i]:kind==='jigsaw'?g.houses[18+Number(p.regions[i])]:extras[kind].filter(u=>u.includes(i)).flat()
  valid=base.filter(d=>!area.some(j=>j!==i&&a[j]===d))
 }else if(kind==='odd'&&p.odd.includes(i)){
  valid=base.filter(d=>d%2)
 }else if(kind==='consecutive'){
  area=adjacent[i].filter(j=>a[j])
  valid=base.filter(d=>area.every(j=>(Math.abs(a[j]-d)===1)===p.edges.some(e=>e.includes(i)&&e.includes(j))))
 }else if(kind==='product'||kind==='killer'){
  const group=p.groups.find(([path])=>path.includes(i))
  if(group){
   ;[area,clue]=group
   const rest=area.filter(j=>i!==j)
   if(kind==='product'){
    valid=base.filter(d=>digits.some(z=>d!==z&&z*d===clue&&(!a[rest[0]]||a[rest[0]]===z)))
   }else{
    function fits(index,sum,used){
     if(index===rest.length)return sum===0
     const n=a[rest[index]]
     return (n?[n]:digits).some(d=>!used.includes(d)&&d<=sum&&fits(index+1,sum-d,[...used,d]))
    }
    valid=base.filter(d=>fits(0,clue-d,[d]))
   }
  }
 }
 return {valid,area,clue}
}
export function variantLesson(p,a,accept=()=>true){
 const g=geometry(p)
 for(const i of cells)if(!a[i]){
  const base=p.kind==='jigsaw'?digits.filter(d=>![...units[row(i)],...units[col(i)+9]].some(j=>a[j]===d)):candidates(a,i)
  if(base.length<2)continue
  const {valid,area,clue}=options(p,a,i,g)
  if(valid.length!==1||p.kind==='killer'&&area.length===1)continue
  if(p.kind==='jigsaw'&&!area.some(j=>box(j)!==box(i)&&base.includes(a[j])))continue
  if(p.kind==='consecutive'&&!area.some(j=>Math.abs(a[j]-valid[0])===1))continue
  const m={kind:p.kind,i,n:valid[0],area,base,clue,evidence:area.filter(j=>a[j])}
  if(accept(m))return m
 }
}

// A complete chain of forced moves certifies uniqueness without trial and error.
export function prove(p){
 const a=Array.from(p.given,Number),g=geometry(p)
 while(a.includes(0)){
  const c=a.map((d,i)=>d?[]:options(p,a,i,g).valid)
  if(c.some((v,i)=>!a[i]&&!v.length))return
  let i=c.findIndex(v=>v.length===1)
  if(i>=0){a[i]=c[i][0];continue}
  outer:for(const u of g.houses)for(const n of digits){
   const spots=u.filter(j=>c[j].includes(n))
   if(spots.length===1){i=spots[0];a[i]=n;break outer}
  }
  if(i<0)return
 }
 if(g.houses.some(u=>unique(u.map(i=>a[i])).length!==9))return
 if(cells.some(i=>!options(p,a,i,g).valid.includes(a[i])))return
 return a
}
