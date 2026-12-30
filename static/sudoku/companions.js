// Stable collection order. Each region has a traveller and a boss companion.
export const gates=[1,15,4,30,8,50,13,80,19,120]
export const growth=[0,3,8,16,29,48]
export const hearts=[1,3,6]
export const bossFor=id=>id%2?Math.floor(id/2)*10+9:null
export const berriesFor=l=>3+(l<50?Math.floor(l/10):Math.floor((l-50)/60))+(l<50&&l%10===9?3:0)
export const form=level=>level>=6?3:level>=3?2:1
export function collection(save){
 const cleared=l=>Number.isFinite(save?.best?.[l])&&save.best[l]>=0
 let clears=0,berries=0
 for(let l=0;l<350;l++)if(cleared(l)){clears++;berries+=berriesFor(l)}
 const book=save?.companions
 const validId=id=>Number.isInteger(id)&&id>=0&&id<gates.length
 const array=a=>Array.isArray(a)&&a.length===gates.length
 let valid=book===undefined||!!(book&&array(book.fed)&&array(book.bonds)&&(book.active===null||validId(book.active)))
 const roster=gates.map((need,id)=>{
  const boss=bossFor(id)
  const found=clears>=need||boss!==null&&cleared(boss)
  let fed=book===undefined?0:book?.fed?.[id],trips=book===undefined?[]:book?.bonds?.[id]
  if(!Number.isInteger(fed)||fed<0||fed>growth.at(-1)||!Array.isArray(trips)||trips.length>hearts.at(-1)||
   new Set(trips).size!==trips.length||trips.some(l=>!Number.isInteger(l)||l<0||l>=350||!cleared(l))||!found&&(fed||trips.length)){
   valid=false;fed=0;trips=[]
  }
  berries-=fed
  const level=growth.filter(n=>n<=fed).length
  return {id,found,need,boss,level,fed,trips,bond:hearts.filter(n=>n<=trips.length).length}
 })
 const active=validId(book?.active)?roster[book.active]:null
 if(berries<0||active&&!active.found)valid=false
 return {clears,berries,roster,valid,active:valid?active:null,found:roster.filter(p=>p.found).length}
}
export function portion(stock,pet){
 return Math.min(stock,(growth[pet.level]??pet.fed)-pet.fed)
}
// The camp and the board both use these transitions. Only a fresh victory adds a trip.
export function changeCompanion(save,id,action,puzzle){
 const s=collection(save),p=s.roster[id]
 if(!s.valid||!Number.isInteger(id)||!p?.found)return
 const book={active:s.active?.id??null,fed:s.roster.map(a=>a.fed),bonds:s.roster.map(a=>a.trips)}
 if(action==='join'&&book.active!==id)book.active=id
 else if(action==='rest'&&book.active===id)book.active=null
 else if(action==='feed'&&portion(s.berries,p)>0)book.fed[id]+=portion(s.berries,p)
 else if(action==='trip'&&book.active===id&&p.bond<hearts.length&&Number.isInteger(puzzle)&&puzzle>=0&&puzzle<350&&
  Number.isFinite(save.best[puzzle])&&!p.trips.includes(puzzle))book.bonds[id]=[...p.trips,puzzle]
 else return
 return {...save,companions:book}
}
// Signature trigger, then shared upgrades. Never affects HP, candidates, time or awards.
export function assist(p,e){
 if(!p||!e)return false
 if(e.skill==='finish'||e.broken)return true
 if(p.level>=3&&!e.damage||p.level>=6&&e.completed.length)return true
 const type=k=>e.completed.some(n=>Math.floor(n/9)===k)
 return [e.kind==='single',type(0),e.kind==='hidden',type(1),e.kind==='last',type(2),
  e.kind==='point'||e.kind==='claim',e.completed.length>=2,e.kind==='pair'||e.kind==='triple',!e.damage][p.id]
}
