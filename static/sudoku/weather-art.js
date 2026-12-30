import {skyAt,span} from './weather.js'
import {worldTime} from './global.js'

let enabled=localStorage.getItem('quest.weather')!=='0'
export const effects=()=>enabled
export function setEffects(on){
 localStorage.setItem('quest.weather',on?'1':'0')
 enabled=on
}
export function scene(quiet,override){
 const now=worldTime(),sky=skyAt(quiet?Math.floor(now/30000)*30000:now)
 if(override!=null)sky.night=Number(override)
 sky.mix=quiet?1:Math.min(1,(now+span-sky.end)/30000)
 if(sky.mix<1)sky.prior=skyAt(sky.end-span-1).weather
 return sky
}

// Cache one foliage pass per map. Leave masonry, paths, water and UI untouched.
const textures=new WeakMap()
export function landscape(c,map,season){
 if(season===1)return
 let layer=textures.get(map)
 if(layer?.season!==season){
  layer=document.createElement('canvas');layer.width=1200;layer.height=800;layer.season=season
  const g=layer.getContext('2d')
  g.drawImage(map,0,0,1200,800)
  const pixels=g.getImageData(0,0,1200,800),p=pixels.data
  for(let i=0;i<p.length;i+=4){
   const r=p[i],v=p[i+1],b=p[i+2]
   if(v<r*.93||v<b+15||v<55)continue
   const d=v-r
   if(season===2){
    p[i]=v*1.23;p[i+1]=v*.77-d*.38;p[i+2]=v*.16
   }else if(season===3){
    const frost=Math.max(0,Math.min(1,(v-73)/91))
    p[i]=v*.21+frost*177;p[i+1]=v*.6+frost*108;p[i+2]=v*.94+frost*97
   }else if(d>45&&v>128){
    p[i]=v+63;p[i+1]=v*.8;p[i+2]=v*.88+29
   }else{p[i]=r*1.05;p[i+2]=b+26}
  }
  g.putImageData(pixels,0,0);textures.set(map,layer)
 }
 c.drawImage(layer,0,0)
}
function particles(c,t,kind,season,camp,night){
 const wind=kind===1,rain=kind===2||kind===5,snow=kind===4
 if(kind===3||rain||snow){
  c.fillStyle=kind===3?'#bbd9f139':kind===2?'#14285344':snow?'#dcf3ff25':'#ffcf7821'
  c.fillRect(0,0,1200,800)
 }
 if(kind===3){
  for(let i=0;i<7;i++){
   const x=(i*467+t*19)%2000-400,y=i*151%800
   const g=c.createRadialGradient(x,y,0,x,y,405)
   g.addColorStop(0,'#deefff70');g.addColorStop(1,'#cfebff00')
   c.fillStyle=g;c.fillRect(x-406,y-406,812,812)
  }
 }
 if(kind===5){
  c.lineWidth=9
  for(const [i,color] of ['#ff717f70','#ffd46b70','#9dffbf70','#73dfff70','#ad9fff70'].entries()){
   c.strokeStyle=color;c.beginPath();c.arc(720,531,510-i*9,3.9,5.75);c.stroke()
  }
 }
 const count=rain?(kind===2?240:93):snow?210:wind?92:season===0||season===2?36:14
 for(let i=0;i<count;i++){
  const speed=1+i%5*.12
  const x=(i*419.7+Math.sin(i+t*1.7)*18+t*speed*(rain?117:wind?188:25)+50)%1260-30
  const y=(i*173.4+t*speed*(rain?460:snow?62:wind?15:31)+Math.sin(i+t*2)*10+30)%854-24
  if(rain){
   c.fillStyle=i%2?'#d6f4ff99':'#efffff99'
   for(let j=0;j<4;j++)c.fillRect(x+j,y+j*4,2,4)
   if(i%6===0&&y>330){c.fillRect(x-4,y+14,3,2);c.fillRect(x+7,y+14,3,2)}
  }else{
   const s=snow?2+i%5:4
   c.fillStyle=snow?'#ffffffde':['#ffe3ef','#feff9e','#ffc747','#d7f5ff'][season]
   c.fillRect(x,y,s,s)
   if(season!==3&&!snow){
    c.fillStyle=['#ff96bc','#adf874','#ed5924'][season]
    c.fillRect(x-4,y+Math.sin(i+t*6)*3,5,3)
   }
   if(wind&&i%4===0){c.fillStyle='#fffbe487';c.fillRect(x-34,y,29,2)}
  }
 }
 if(camp&&rain){
  const eaves=[[208,201],[291,202],[863,153],[1063,153],[112,405],[267,407],[888,400],[1098,399],[330,606],[480,610]]
  for(const [x,y] of eaves){
   const d=(t*1.8+x*.13)%1
   c.fillStyle='#baf7ff';c.fillRect(x,y+72*d*d,3,6)
   if(d>.81)c.fillRect(x-6,y+74,15,2)
  }
 }
 if(night>.55&&kind===0){
  for(let i=0;i<32;i++){
   const x=i*773%1200,y=i*131%390,r=2+Math.sin(i+t*3)*2
   c.fillStyle='#fff6c5dc';c.fillRect(x-r,y,2*r,2);c.fillRect(x,y-r,2,2*r)
  }
 }
}
export function atmosphere(c,sky,t,camp=false){
 const {night,season,weather,mix}=sky
 c.save()
 if(!camp){
  c.scale(c.canvas.width/1200,c.canvas.height/800)
  c.fillStyle=['#ff7aab18','#fff1800c','#ff892626','#8ed8ff33'][season];c.fillRect(0,0,1200,800)
  c.fillStyle='rgba(7,18,73,'+night*.41+')';c.fillRect(0,0,1200,800)
 }
 if(night>0&&night<1){
  const glow=c.createLinearGradient(0,0,900,650)
  glow.addColorStop(0,sky.phase===0?'#ffae7c':'#ff7230');glow.addColorStop(1,'#cb419300')
  c.globalAlpha=night*(1-night)*2.2;c.fillStyle=glow;c.fillRect(0,0,1200,800)
 }
 if(enabled){
  if(mix<1){
   c.globalAlpha=1-mix;particles(c,t,sky.prior,season,camp,night)
  }
  c.globalAlpha=Math.min(1,mix);particles(c,t,weather,season,camp,night)
 }
 c.restore()
}
// A pulsing eight-pointed waystone, with a larger transparent hit area.
export function waystone(c,[x,y],t){
 c.save();c.translate(x,y)
 c.fillStyle='#17214080';c.beginPath();c.ellipse(0,0,23,7,0,0,Math.PI*2);c.fill()
 c.translate(0,-29+Math.sin(t*3)*4)
 const halo=c.createRadialGradient(0,0,9,0,0,46)
 halo.addColorStop(0,'#fff69bf0');halo.addColorStop(1,'#ffb71d00')
 c.fillStyle=halo;c.fillRect(-46,-46,92,92)
 for(const [r,color] of [[24,'#35234d'],[19,'#ffc138'],[11,'#fffdda']]){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,d=i%2?r*.48:r
   c.lineTo(Math.cos(a)*d,Math.sin(a)*d*1.22)
  }
  c.fill()
 }
 c.restore()
}
