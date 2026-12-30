// One hour per solar cycle. Seasons change together on Monday at 00:00 UTC+8.
// All outcomes depend on the window, never the order in which pages are visited.
export const span=600000,week=604800000
const spring=Date.parse('2026-03-02T00:00:00+08:00')
export const trails=[[370,290],[520,270],[815,310],[355,465],[830,495],[550,645]]
const mod=(n,b)=>(n%b+b)%b
function roll(slot,salt){
 let x=Math.imul(slot,0x9e3779b1)+salt
 x=Math.imul(x^x>>>16,0x7feb352d)
 x=Math.imul(x^x>>>15,0x846ca68b)
 return (x^x>>>16)>>>0
}
// Clear, wind, showers, mist, snow, sun shower / moon shower.
const climates=['000111222335','000001122225','000011112335','000113344444']
export function skyAt(now){
 const slot=Math.floor(now/span),part=mod(slot,6),hour=mod(now,3600000)/150000
 const season=mod(Math.floor((now-spring)/week),4)
 const phase=[3,0,1,1,2,3][part]
 const weather=+climates[season][roll(slot,76)%12]
 const pick=roll(slot,143)%100
 const event=pick<30?season:pick<65?4+weather:pick<92?10+phase:14+roll(slot,355)%2
 const place=roll(slot,901)%trails.length
 const twilight=Math.min(1,Math.max(0,(Math.abs(hour-12)-4)/4))
 const night=twilight*twilight*(3-2*twilight)
 return {slot,season,phase,weather,event,place,hour,night,end:(slot+1)*span,
  day:1+Math.floor(mod(now-spring,week)/86400000),seasonEnd:now+week-mod(now-spring,week)}
}
export function clock(hour){
 const minutes=Math.floor(hour*60)
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
}
export function blankBook(){
 return {counts:Array(16).fill(0),seasons:[0,0,0,0],started:[],done:[]}
}
// Keep only the two claimable slots. Old discoveries live in bounded counters.
export function record(book,{slot,event,season},finish,current){
 for(const key of ['started','done'])book[key]=book[key].filter(n=>n>=current-1)
 if(!book.started.includes(slot))book.started.push(slot)
 if(finish&&!book.done.includes(slot)){
  book.done.push(slot);book.counts[event]++;book.seasons[season]++
 }
}

// Remove digits only while repeated naked singles can still solve the board.
// Each forced placement preserves uniqueness and gives a short, guess-free puzzle.
export function riddle(slot){
 let seq=470
 const random=n=>roll(slot,seq++)%n
 const n=random(3)?4:6,w=n/2
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   const j=random(i+1),v=list[i];list[i]=list[j];list[j]=v
  }
  return list
 }
 const range=len=>Array.from({length:len},(_,i)=>i)
 const order=size=>shuffle(range(n/size)).flatMap(b=>shuffle(range(size)).map(i=>b*size+i))
 const rows=order(2),cols=order(w),digits=shuffle(range(n)).map(i=>i+1)
 const answer=rows.flatMap(r=>cols.map(c=>digits[(r%2*w+Math.floor(r/2)+c)%n]))
 const cells=range(n*n),given=answer.slice()
 const peers=cells.map(i=>cells.filter(j=>Math.floor(i/n)===Math.floor(j/n)||i%n===j%n||
  Math.floor(i/(n*2))===Math.floor(j/(n*2))&&Math.floor(i%n/w)===Math.floor(j%n/w)))
 function forced(){
  const board=given.slice()
  let step
  do{
   step=false
   for(const i of cells)if(!board[i]){
    const seen=new Set(peers[i].map(j=>board[j]))
    if(seen.size===n){board[i]=answer[i];step=true}
   }
  }while(step)
  return !board.includes(0)
 }
 let missing=n===4?8:19
 for(const i of shuffle(cells)){
  given[i]=0
  if(!forced())given[i]=answer[i]
  else if(!--missing)break
 }
 return {n,answer,given,peers}
}
