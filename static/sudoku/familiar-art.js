import {tools} from './battle-art.js'
import {form} from './companions.js'

const ink='#231e3d',white='#fff9e0',gold='#ffca38',pink='#ff758a'
const colors=[
 ['#f88429','#ac3421','#ffe766'],['#e7faff','#4775b9','#80edff'],
 ['#a7ec70','#279473','#feec60'],['#da7950','#98474a','#ff9fc0'],
 ['#e4f6ff','#6284bd','#c1fcff'],['#71dbff','#3261c6','#b3fff9'],
 ['#594569','#352944','#ff6641'],['#b24d44','#672c40','#ffac43'],
 ['#6862dc','#342e8e','#66faff'],['#fb4e4a','#ab2964','#ffe86e']
]
const tau=Math.PI*2
// A common 56x52 space keeps feet, portrait and spell origins consistent.
export function familiar(c,pet,x,y,size,t,walk=false,face=1,jump=0){
 const {id,bond}=pet,stage=form(pet.level)
 const [fur,shade,light]=colors[id],{rect,blob,shape,sparkle}=tools(c)
 const flap=Math.sin(6*t),float=[1,4,8,9].includes(id)
 const step=walk?Math.sin(15*t):0
 const pair=fn=>{for(const d of [-1,1]){c.save();c.scale(d,1);fn();c.restore()}}
 function ball(u,v,w,h,color){
  blob(u,v,w+1,h+1,ink);blob(u,v,w,h,color)
 }
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(size/52*face,size/52)
 blob(0,0,15,3,'#16133455')
 if(bond===3){
  c.fillStyle=light+'49';c.beginPath();c.ellipse(0,-2,20,5,0,0,tau);c.fill()
  for(let k=0;k<5;k++)sparkle(Math.round(19*Math.cos(t+k*tau/5)),Math.round(-2+5*Math.sin(t+k*tau/5)),1,light)
 }
 c.translate(0,-Math.round((float?5+Math.sin(t*3)*2:Math.abs(step)*4)+jump*9))
 if(stage===3||bond>0)for(let i=0;i<bond+(stage===3?3:0);i++){
  const k=i*2.4+t
  sparkle(Math.round(Math.cos(k)*21),Math.round(-19+15*Math.sin(k)),1+i%2,light)
 }
 if(id===0||id===6||id===5){
  c.save();c.translate(-7,-6);c.rotate(.15*Math.sin(4*t))
  if(id===6){
   shape([3,1,-9,2,-14,-3,-12,-15,-18,-18,-14,-24,-8,-18,-8,-5,1,-4],fur)
   shape([-14,-16,-20,-21,-16,-29,-15,-24,-10,-27,-9,-20],light)
  }else if(id===5){
   shape([0,3,-11,1,-16,-9,-19,-15,-12,-12,-11,-7,-6,-5,2,-6],shade)
  }else{
   shape([2,1,-10,0,-17,-6,-18,-21,-8,-16,-6,-9,3,-5],fur)
   shape([-17,-19,-8,-15,-8,-10,-13,-12,-16,-8],white,null)
  }
  c.restore()
 }
 if(float&&id!==8||id===5){
  pair(()=>{
   c.save();c.translate(7,-12);c.rotate(flap*.36-.16-jump*.5)
   if(id===5)shape([0,-2,11,-15,17,-11,20,2,12,-2,7,3,2,1],shade)
   else shape([0,3,4,-7,20,-12,16,-4,19,-4,12,3,7,6],shade)
   shape([1,1,8,-5,16,-8,12,-2,5,2],id===9?gold:fur,null)
   c.restore()
  })
 }
 if(id===8){
  c.save();c.translate(-11,-8);c.rotate(.23*flap)
  shape([2,3,-9,1,-12,-5,-18,-10,-13,-11,-9,-8,-6,-16,-3,-12,-6,-3,2,-5],shade)
  c.restore()
  ball(1,-13,17,12,fur);blob(2,-8,14,6,white)
  shape([-5,-8,-10,-2,-2,-3,1,-8],shade,ink,1)
  shape([7,-24,8,-31,14,-34,17,-30],shade)
  ball(17,-30,3,3,light);sparkle(17,-30,2,white)
  for(const a of [-11,-6,-1])rect(a,-19,2,2,light)
  ball(9,-14,2,3,ink);rect(8,-16,2,2,white);rect(12,-10,4,2,pink)
 }else{
  ball(0,-10,id===7?13:10,9,shade)
  blob(0,-9,7,7,id===6?light:white)
  for(const d of [-1,1])ball(d*6,-3+Math.round(step*d*2),4,2,fur)
  c.translate(0,Math.round(Math.sin(3*t)))
  if([0,2,6].includes(id))pair(()=>{
   c.save();c.translate(8,-26);c.rotate(.1*flap)
   if(id===2){
    ball(2,-8,4,11,fur);blob(2,-8,2,8,'#ffab93')
   }else{
    shape([-6,0,5,-13,7,4],fur);shape([-2,0,4,-8,5,2],id===0?shade:pink,null)
   }
   c.restore()
  })
  if(id===3)pair(()=>{
   shape([6,-27,5,-37,8,-40,9,-33,14,-35,15,-40,18,-38,16,-31,10,-29,10,-24],gold)
   shape([10,-23,19,-30,17,-22,10,-19],fur)
  })
  if(id===7)pair(()=>{ball(11,-29,5,5,shade);blob(11,-29,3,3,light)})
  if(id===5)pair(()=>shape([4,-26,12,-39,14,-34,10,-26,18,-28,12,-19],light))
  if(id===4){
   pair(()=>shape([2,-26,14,-35,12,-24],shade))
   blob(0,-10,6,4,white)
   for(const u of [-4,0,4])rect(u,-9,2,2,fur)
  }
  if(id===1||id===9){
   shape([-9,-25,-15,-33,-4,-31,0,-36,4,-30,13,-33,9,-23],id===9?gold:fur)
  }
  ball(0,-21,14,11,fur)
  blob(-4,-28,6,2,'#ffffff55')
  if([0,1,3,7].includes(id))blob(0,-16,8,5,white)
  if(id===0||id===5)pair(()=>shape([3,-17,16,-22,11,-14,4,-13],white,null))
  if(id===3||id===2){
   for(const d of [-1,1])blob(-7+d*3,-30,2,2,id===3?pink:white)
   blob(-7,-30,2,2,gold)
  }
  pair(()=>{
   if(id===4){ball(6,-21,6,6,shade);blob(6,-21,5,5,gold)}
   if(id===1||id===9)shape([1,-23,12,-27,10,-20,3,-18],shade,null)
   if((t+id*.19)%4.8>4.63)rect(3,-21,6,2,ink)
   else{
    blob(6,-21,3,4,id===6?gold:ink);rect(5,-24,2,3,white)
    rect(6,-19,2,1,id===6?ink:light)
   }
   rect(8,-17,4,2,pink)
  })
  if([1,4,9].includes(id))shape([-3,-19,3,-19,0,-14],gold,ink,1)
  else{rect(-2,-18,4,2,ink);rect(0,-16,1,2,ink)}
 }
 if(stage>=2){
  shape([-9,-11,-19,-12+2*flap,-14,-8,-19,-5,-7,-7,0,-6,10,-10,9,-13,1,-10],id===6?gold:id===9?'#57ecff':'#fe4866',ink,1)
  ball(2,-9,2,2,gold);rect(1,-10,2,2,white)
 }
 if(stage===3){
  const h=id===8?-23:-31
  shape([-6,h,-7,h-8,-3,h-5,0,h-10,3,h-5,7,h-8,6,h],gold,ink,1)
  rect(-5,h-2,10,2,'#ffe986');blob(0,h-4,1,2,'#f34d62')
 }
 c.restore()
}

export function tandem(c,pet,p,t,won){
 const {id}=pet,light=colors[id][2],{sparkle,blob,shape}=tools(c)
 const leap=p<1?Math.sin(p*Math.PI):0
 const x=22+leap*72+(won?Math.max(0,p-.58)*132:0)
 const y=96-leap*46
 if(p>.18&&p<.94){
  c.save()
  c.globalAlpha=Math.min(1,(.94-p)*5)
  for(let k=0;k<(pet.bond===3?7:4);k++){
   const a=Math.max(0,Math.min(1,(p-.18)*2.8-k*.064))
   const u=x+(177-x)*a,v=y+(55-y)*a-Math.sin(a*Math.PI)*(id%2?28:11)
   sparkle(u,v,5-k*.55,light)
  }
  if(p>.45)for(let n=0;n<6+pet.bond*2;n++){
   const a=n*tau/(6+pet.bond*2)+p*2,r=12+(p-.45)*82,u=177+r*Math.cos(a),v=56+r*Math.sin(a)
   if(id<2)shape([u-6,v-5,u+7,v+1,u+2,v+3],white,light,1)
   else if(id<4)shape([u-4,v+5,u-3,v-2,u+5,v-5,u+2,v+3],light,'#227952',1)
   else if(id<6)sparkle(u,v,5,light)
   else if(id<8)blob(u,v,3,5,light)
   else sparkle(u,v,3+n%4,n%2?gold:light)
  }
  c.restore()
 }
 familiar(c,pet,x,y,34,t,false,1,leap)
}
