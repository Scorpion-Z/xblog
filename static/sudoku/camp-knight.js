import {dye,trim} from './gear-art.js'
import {slots} from './gear.js'
// Reuse the game's vector art at native pixel resolution. Each part has its own pivot.
export async function knight(){
 const res=await fetch('knight.svg')
 const svg=new DOMParser().parseFromString(await res.text(),'image/svg+xml')
 const parts={}
 for(const g of svg.querySelectorAll('g[id]')){
  parts[g.id]=Array.from(g.children,p=>[p.getAttribute('fill'),new Path2D(p.getAttribute('d'))])
 }
 const sprite=document.createElement('canvas')
 sprite.width=108;sprite.height=94
 const c=sprite.getContext('2d')
 let look
 function paint(id,start=0,end){
  const set=look?.[slots.indexOf(id==='boots'?'chest':id)]
  if(id==='plume'&&look?.[0])return
  for(let i=start;i<(end??parts[id].length);i++){
   const [color,path]=parts[id][i]
   c.fillStyle=dye(set,id,i,color)
   c.fill(path)
  }
  trim(c,set,id)
 }
 function joint(id,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);paint(id);c.restore()
 }
 function boot(x,lift){
  c.save();c.beginPath();c.rect(x,45,21,24);c.clip()
  c.translate(0,-lift);paint('boots');c.restore()
 }
 function draw(ctx,x,y,height,hero,t,action,gear){
  look=gear
  const {stride,walking,face,back}=hero
  const swing=walking?Math.sin(stride):0
  const bounce=walking?Math.abs(swing)*4:Math.round(Math.sin(t*3))
  const wave=Math.sin(action*Math.PI)
  c.clearRect(0,0,108,94)
  c.save();c.translate(19,18)
  boot(13,Math.max(0,swing*7));boot(34,Math.max(0,-swing*7))
  c.translate(0,-bounce)
  const wind=Math.sin(t*5)*.08
  if(!back)joint('cape',36,37,wind-.22*Math.abs(swing))
  paint('chest')
  joint('plume',35,16,wind+swing*.12)
  paint('helmet',0,back?5:undefined)
  joint('sword',15,50,-swing*.28+wave*.92)
  if(back){
   c.fillStyle='#172645';c.fillRect(16,39,37,21)
   c.fillStyle=dye(look?.[2],'cape',1,'#ad2742');c.fillRect(19,41,31,17)
   c.fillStyle=dye(look?.[2],'cape',2,'#ff5845');c.fillRect(19,41,27,14)
   c.fillStyle=dye(look?.[2],'cape',3,'#ffdc64');c.fillRect(31,45,5,6)
  }else joint('shield',45,48,swing*.12-wave*.35)
  c.restore()
  ctx.save();ctx.translate(x,y);ctx.scale(height/68,height/68)
  ctx.fillStyle='#2c263b58';ctx.beginPath();ctx.ellipse(0,0,29,6,0,0,Math.PI*2);ctx.fill()
  ctx.scale(face,1)
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(sprite,-54,-86-wave*6)
  ctx.restore()
 }
 // Thumbnails share the sprite layers, including outlines and highlights.
 draw.icon=(canvas,slot,id)=>{
  look=slots.map(()=>id)
  c.clearRect(0,0,108,94)
  c.save();c.translate(19,18)
  if(slot===0)paint('plume')
  if(slot===1)paint('boots')
  paint(slots[slot])
  c.restore()
  const [x,y,size]=[[37,21,66],[32,53,46],[58,49,52],[6,32,56],[49,54,36]][slot]
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(sprite,x+19-size/2,y+18-size/2,size,size,0,0,canvas.width,canvas.height)
 }
 return draw
}
