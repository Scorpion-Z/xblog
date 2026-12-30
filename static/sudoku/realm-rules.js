import {cells,candidates,digits,units,peers,row,col} from './engine.js'

// A station asks for a complete elimination, not a guessed solution digit.
export const kinds=['fish','wing','chain','sword','jelly']
export const curriculum=[
 ...Array(10).fill('fish'),...Array(5).fill('wing'),...Array(5).fill('chain'),
 ...Array(6).fill('sword'),...Array(4).fill('jelly'),
 'wing','fish','sword','chain','jelly','fish','chain','wing','sword','jelly'
]
const fishSize={fish:2,sword:3,jelly:4}
function groups(list,n){
 if(!n)return [[]]
 return list.flatMap((v,i)=>groups(list.slice(i+1),n-1).map(t=>[v,...t]))
}
function nets(c,kind,n){
 const size=fishSize[kind],results=[]
 for(const off of [0,9]){
  const cross=off?row:col
  const lines=digits.map(d=>d-1+off).map(k=>({k,spots:units[k].filter(i=>c[i].includes(n))}))
  for(const group of groups(lines.filter(l=>l.spots.length>=2&&l.spots.length<=size),size)){
   const pattern=group.flatMap(l=>l.spots)
   const lanes=[...new Set(pattern.map(cross))]
   if(lanes.length!==size||lanes.some(v=>pattern.filter(i=>cross(i)===v).length<2))continue
   // Exclude reducible 4-line shapes made from two independent rectangles.
   if(size===4&&groups(group,2).some(pair=>new Set(pair.flatMap(l=>l.spots.map(cross))).size===2))continue
   const other=lanes.map(v=>9-off+v)
   const targets=other.flatMap(k=>units[k]).filter(i=>!pattern.includes(i)&&c[i].includes(n))
   if(targets.length)results.push({kind,n,pattern,targets,base:group.map(l=>l.k),other})
  }
 }
 return results
}
function links(c,kind,n){
 const results=[],length=kind==='wing'?3:5
 // If the first cell is not n, each pair forces the following pair.
 // Therefore the final cell must be n. Any common peer loses n.
 function extend(path,d){
  const end=path.at(-1)
  if(path.length===length){
   if(d!==n||path[0]>=end||peers[end].includes(path[0]))return
   const targets=peers[end].filter(i=>!path.includes(i)&&peers[path[0]].includes(i)&&c[i].includes(n))
   if(targets.length)results.push({kind,n,pattern:path,targets})
   return
  }
  if(d===n)return
  for(const j of peers[end]){
   if(c[j].length!==2||!c[j].includes(d)||path.includes(j))continue
   const next=c[j].find(v=>v!==d)
   if(next===n&&path.length+1!==length)continue
   extend([...path,j],next)
  }
 }
 for(const i of cells)if(c[i].length===2&&c[i].includes(n))extend([i],c[i].find(v=>v!==n))
 return results
}
export const pencil=a=>a.map((v,i)=>v?[]:candidates(a,i))
export function proofs(c,kind,n){
 return fishSize[kind]?nets(c,kind,n):links(c,kind,n)
}

export function exploration(data){
 const raw=data?.realms
 const open=data?.best?.[49]!=null
 const marks=[]
 if(open&&Array.isArray(raw?.marks)){
  for(const v of raw.marks.slice(0,curriculum.length)){
   if(v!==1&&v!==2)break
   marks.push(v)
  }
 }
 const count=marks.length
 return {open,marks,count,solo:marks.filter(v=>v===2).length,front:Math.min(count,curriculum.length-1)}
}
export function clearStation(data,id,solo){
 const {open,marks,count}=exploration(data)
 if(!open||!Number.isInteger(id)||id<0||id>count||id>=curriculum.length)return false
 marks[id]=Math.max(marks[id]||0,solo?2:1)
 data.realms={...data.realms,marks}
 return true
}

// Full puzzles and one-move exercises have independent ledgers.
export function campaignProgress(data){
 return exploration({best:data?.best,realms:data?.realms?.campaign})
}
export function finishGrid(data,id,game){
 const copy={best:data.best,realms:data.realms.campaign}
 if(!clearStation(copy,id,!game.hints&&!game.errors))return false
 const best=copy.realms.best??=[]
 best[id]=Math.min(best[id]??Infinity,game.seconds)
 data.realms.campaign=copy.realms
 return true
}
