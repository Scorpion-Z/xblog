export const digits = [1,2,3,4,5,6,7,8,9]
export const cells = Array.from({length:81},(_,i)=>i)
export const row=i=>Math.floor(i/9), col=i=>i%9, box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3)
export const units=[row,col,box].flatMap(f=>digits.map(n=>cells.filter(i=>f(i)===n-1)))
export const peers=cells.map(i=>cells.filter(j=>i!==j && (row(i)===row(j)||col(i)===col(j)||box(i)===box(j))))
export function candidates(a,i){
 let mask=0
 for(const j of peers[i]) mask |= 1<<a[j]
 return digits.filter(n=>!(mask & (1<<n)))
}
export function solve(a,limit=2,shuffle=x=>x){
 let best,options
 for(const i of cells) if(!a[i]){
  const c=candidates(a,i)
  if(!c.length)return []
  if(!options||c.length<options.length){best=i;options=c}
  if(options.length===1)break
 }
 if(!options)return [a.slice()]
 const result=[]
 for(const n of shuffle(options)){
  a[best]=n
  result.push(...solve(a,limit-result.length,shuffle))
  a[best]=0
  if(result.length>=limit)break
 }
 return result
}
export function step(a,preferred){
 const c=a.map((n,i)=>n?[]:candidates(a,i))
 const order=preferred==null?cells:[preferred,...cells]
 const forced=stepWithoutGuess(c,order)
 if(forced)return forced
 let i=order.find(i=>c[i].length===2)??order.find(i=>c[i].length)
 if(i==null)return
 return {i,n:solve(a,1)[0][i],type:2,options:c[i]}
}

// Follow forced moves after a false assumption until a unit or cell fails.
export function contradiction(board,index,value){
 const a=board.slice()
 a[index]=value
 const moves=[]
 while(true){
  const c=a.map((n,i)=>n?[]:candidates(a,i))
  const empty=cells.find(i=>!a[i]&&!c[i].length)
  if(empty!==undefined)return {moves,empty}
  for(const [k,u] of units.entries()){
   const missing=digits.find(n=>!u.some(i=>a[i]===n||c[i].includes(n)))
   if(missing)return {moves,k,missing}
  }
  const s=stepWithoutGuess(c)
  if(!s)return {moves}
  a[s.i]=s.n
  moves.push(s)
 }
}

function stepWithoutGuess(c,order=cells){
 for(const i of order)if(c[i].length===1)return {i,n:c[i][0],type:0}
 for(const [k,u] of units.entries())for(const n of digits){
  const matches=u.filter(i=>c[i].includes(n))
  if(matches.length===1)return {i:matches[0],n,type:1,k}
 }
}
