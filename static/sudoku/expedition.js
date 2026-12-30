// Side trips share the free-play board, report and first-clear ledger.
// Only discoveries and the selected trail need new save data.
export const trails=[
 [[30,112],[84,194],[296,82],[198,100],[144,28]],
 [[26,120],[80,193],[286,64],[152,74],[160,26]],
 [[30,110],[88,192],[294,68],[190,90],[172,26]],
 [[32,110],[78,192],[296,66],[200,74],[188,24]],
 [[22,86],[92,192],[296,88],[176,94],[138,24]]
]
export function trail(id){
 if(!Number.isInteger(id)||id<0||id>=20)return null
 const j=id>>2,k=id%4,gate=j*10+(k<2?0:4)
 const tier=Math.min(4,j+(k%2)),number=11+2*id
 return {id,j,k,gate,tier,number,level:50+tier*60+number-1,point:trails[j][k]}
}
export const routesFor=j=>[0,1,2,3].map(k=>trail(4*j+k))
export const unlocked=(data,l)=>l===0||data.best[l]!=null||data.best[l-1]!=null
export const available=(data,r)=>!!r&&data.best[r.gate]!=null
export const found=(data,r)=>available(data,r)&&data.best[r.level]!=null&&Array.isArray(data.expedition?.found)&&data.expedition.found.includes(r.id)
export const activeTrail=(data,l=data.level)=>{
 const r=trail(data.expedition?.active)
 return available(data,r)&&r.level===l?r:null
}
export function recordTrail(data,r){
 if(!available(data,r)||data.best[r.level]==null||found(data,r))return false
 data.expedition.found.push(r.id)
 return true
}
export function journey(data){
 const old=data.expedition
 const ids=(list,max)=>Array.isArray(list)?[...new Set(list.filter(n=>Number.isInteger(n)&&n>=0&&n<max))]:[]
 data.expedition={active:activeTrail(data)?.id??null,found:ids(old?.found,20),stars:ids(old?.stars,5)}
}
export function clues(data,j){
 const paths=routesFor(j)
 return [0,2].map(k=>paths.slice(k,k+2).some(r=>found(data,r))).filter(Boolean).length
}
export const lit=(data,j)=>clues(data,j)===2&&data.expedition.stars.includes(j)
export function light(data,j){
 if(!Number.isInteger(j)||j<0||j>4||clues(data,j)!==2||lit(data,j))return false
 data.expedition.stars.push(j)
 return true
}
// A nine-cell relic with a changing set of missing symbols. The star marks
// one cell. Its row rules out all but one of the missing digits.
export function relicPuzzle(j,step){
 const vertical=(j+step)%2===1
 const unit=i=>vertical?i%3:Math.floor(i/3)
 const digits=Array.from({length:9},(_,i)=>1+(j*4+i*5+step*2)%9)
 const target=(j*2+step*4)%9
 const others=digits.filter((_,i)=>unit(i)!==unit(target))
 const blocked=others.slice(0,1+Math.floor(j/2))
 const cells=digits.map((v,i)=>i===target||blocked.includes(v)?0:v)
 return {cells,blocked,target,vertical,answer:digits[target],total:1+Math.floor(j/2)}
}
