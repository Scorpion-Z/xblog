// The existing best-time ledger identifies a unique first clear across all entrances.
// Only the ordered purchases are persisted. No wallet, claims or timers to reconcile.
export const sites=[
 {id:'mill',x:389,y:232,door:[424,306],unlock:1,cost:[[4,2,1],[14,7,3],[36,21,11]]},
 {id:'forge',x:737,y:270,door:[754,314],unlock:3,cost:[[7,5,2],[13,12,4],[34,32,12]]},
 {id:'spring',x:667,y:580,door:[595,560],unlock:6,cost:[[8,7,4],[16,16,7],[33,30,17]]},
 {id:'garden',x:184,y:601,door:[226,515],unlock:10,cost:[[12,8,4],[23,13,8],[46,24,15]]},
 {id:'beacon',x:966,y:650,door:[878,656],unlock:16,cost:[[16,10,5],[27,20,10],[52,37,19]]}
]
export function drops(l){
 const tier=l<50?Math.floor(l/10):Math.floor((l-50)/60)
 const boss=l<50&&l%10===9
 return [4+tier+(boss?6:0),2+tier+(boss?5:0),1+Math.floor(tier/2)+(boss?4:0)]
}
function bonus(n,levels){
 return [0,1,2].map(i=>Math.floor(n*levels[i]/[4,5,8][i]))
}
export function project(s,i){
 const site=sites[i],level=s.levels[i],cost=site.cost[level]
 const need=site.unlock+[0,4,14,0][level]
 const missing=cost?.map((v,k)=>Math.max(0,v-s.stock[k]))
 const ready=!!cost&&s.clears>=need&&!missing.some(Boolean)
 return {site,level,cost,need,missing,ready}
}
export function settlement(save){
 const s={clears:0,stock:[0,0,0],levels:sites.map(()=>0),orders:'',valid:true}
 for(let l=0;l<350;l++){
  const time=save?.best?.[l]
  if(!Number.isFinite(time)||time<0)continue
  s.clears++
  drops(l).forEach((v,k)=>s.stock[k]+=v)
 }
 s.earned=s.stock.slice()
 const orders=save?.settlement??''
 if(typeof orders!=='string'||!(/^[0-4]{0,15}$/).test(orders))s.valid=false
 else for(const id of orders){
  const {ready,cost}=project(s,+id)
  if(!ready){s.valid=false;break}
  const old=bonus(s.clears,s.levels)
  s.levels[id]++
  s.orders+=id
  bonus(s.clears,s.levels).forEach((v,k)=>s.stock[k]+=v-old[k]-cost[k])
 }
 s.bonus=bonus(s.clears,s.levels)
 s.rank=1+Math.floor(s.orders.length/3)
 return s
}
export function build(save,i,expectedLevel){
 const s=settlement(save)
 if(!s.valid||!Number.isInteger(i)||!sites[i]||s.levels[i]!==expectedLevel||!project(s,i).ready)return
 return {...save,settlement:s.orders+i}
}
