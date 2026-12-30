// Slot order and set numbers are persistent save IDs. Only the chosen looks are stored.
export const slots=['helmet','chest','cape','sword','shield']
export const starter=()=>slots.map(()=>0)
export const milestones=[10,5,1,3,7]
const thresholds=[[0,0,0,0,0],[10,5,1,3,7],[25,18,12,15,21],[45,34,28,31,39],[75,60,50,55,67],[120,100,82,90,110]]
export function wardrobeState(save){
 const cleared=i=>Number.isFinite(save?.best?.[i])&&save.best[i]>=0
 let clears=0
 for(let i=0;i<350;i++)if(cleared(i))clears++
 const sets=thresholds.map((needs,id)=>needs.map((need,slot)=>{
  const stage=id?(id-1)*10+milestones[slot]:0
  return {id,slot,need,stage,owned:clears>=need||cleared(stage-1)}
 }))
 const owns=look=>Array.isArray(look)&&look.length===slots.length&&slots.every((_,i)=>Number.isInteger(look[i])&&sets[look[i]]?.[i].owned)
 const book=save?.wardrobe
 const valid=book===undefined||!!(book&&owns(book.equipped)&&Array.isArray(book.presets)&&book.presets.length===3&&book.presets.every(p=>p===null||owns(p)))
 const equipped=valid&&book?book.equipped:starter()
 const presets=valid&&book?book.presets:[null,null,null]
 return {equipped,presets,clears,sets,owns,valid,count:sets.flat().filter(item=>item.owned).length}
}
