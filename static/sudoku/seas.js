import {themes,waypoints} from './islands.js'
import {trails,routesFor,found,available,lit,clues,unlocked} from './expedition.js'

export const ports=[[80,215],[102,71],[241,153],[384,220],[370,66]]
const seedStream=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function brush(ctx){
 const block=(x,y,w,h,color)=>{
  ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
 }
 function oval(x,y,w,h,color){
  for(let v=-h;v<=h;v++){
   const r=Math.round(w*Math.sqrt(1-v*v/(h*h)))
   block(x-r,y+v,r*2+1,1,color)
  }
 }
 function cloud(x,y,n){
  for(const [off,col] of [[4,'#366d9a88'],[2,'#99d9ef'],[0,'#f1ffff']]){
   oval(x,y+off,n*2,Math.round(n*.4),col)
   oval(x-3,y+off-3,n,n,col)
   oval(x+n,y+off-1,n,Math.ceil(n*.6),col)
  }
 }
 return {block,oval,cloud}
}
export function archipelago(canvas,data){
 const c=canvas.getContext('2d'),rng=seedStream(841),{block,oval,cloud}=brush(c)
 const deep='#15376a',gold='#ffdc74',snow='#faffee'
 for(let y=0;y<320;y+=2)for(let x=0;x<480;x+=2){
  const v=Math.sin(.046*x+.015*y)+Math.cos(y*.084+.016*x)+.32*Math.sin(.111*x-.16*y)
  block(x,y,2,2,['#124c83','#17598e','#176696','#19739f','#207fa6'][Math.floor(v+2.5)])
 }
 for(let i=0;i<780;i++)block(480*rng(),320*rng(),rng()*7,1,i%9?'#45aed266':'#91edff99')
 for(let i=1;i<5;i++){
  const [a,b]=ports[i-1],[x,y]=ports[i]
  for(let k=0;k<28;k++){
   const t=k/28
   const u=a+(x-a)*t+Math.sin(t*Math.PI)*(i===1?-35:i===4?36:0)
   const v=b+(y-b)*t+Math.sin(t*Math.PI)*(i%2?-24:29)
   oval(u,v,2,2,deep);oval(u,v,1,1,unlocked(data,i*10)?gold:'#b5ddeb')
  }
 }
 for(const [j,[x,y]] of ports.entries()){
  const [,water,surf,grass,light,moss,dark,leaf,mid,top,roof]=themes[j]
  const open=unlocked(data,j*10)
  // Irregular stepped shore, shaded basalt under the grass and bands of surf.
  const parts=Array.from({length:14},(_,i)=>{
   const a=i*Math.PI/7
   return [x+Math.cos(a)*(36+rng()*19),y+Math.sin(a)*(18+rng()*9),14+rng()*10|0]
  })
  for(const [d,dy,col] of [[8,3,'#32bada'],[5,5,surf],[2,6,deep],[1,5,dark],[0,3,moss],[0,0,grass]]){
   for(const [u,v,w] of parts)oval(u,v+dy,w+d,Math.floor(w*.64)+d,col)
   oval(x,y+dy,56,27,col)
  }
  for(let k=0;k<120;k++){
   const a=rng()*6.28,r=Math.sqrt(rng())
   block(x+52*r*Math.cos(a),y+27*r*Math.sin(a),rng()*5,1,k%3?light:moss)
  }
  function pine(u,v,h){
   oval(u,v,5,2,dark);block(u-1,v-6,3,6,'#563848')
   for(let k=0;k<h;k++){
    const w=Math.floor(k*.37)+1
    block(u-w,v-h+k-3,w*2,1,dark)
    block(u-w,v-h+k-4,w,1,k%4?mid:top)
    block(u,v-h+k-4,w-1,1,leaf)
   }
  }
  for(let k=0;k<36;k++){
   const dx=(rng()*37+19)*(k%2?1:-1)
   pine(x+dx,y+Math.round(rng()*24)-9,7+Math.floor(rng()*13))
  }
  if(j===0||j===4){
   for(const dx of [-17,16,0]){
    const u=x+dx,h=(dx?17:29)+(j?6:0)
    block(u-8,y-h,17,h+4,deep);block(u-7,y-h,14,h+2,'#dbc6a3');block(u-6,y-h,9,h+2,snow)
    for(let k=0;k<16;k++){
     const r=Math.floor(k*.66)+1
     block(u-r,y-h+k-15,r*2,2,deep);block(u-r+1,y-h+k-15,r,1,j?'#739aff':'#ff8147')
     block(u+1,y-h+k-15,r-1,1,j?'#2a4ab4':'#a03532')
    }
    block(u-3,y-6,6,10,deep);block(u-2,y-h+5,3,5,deep)
   }
   if(!j)for(let k=-13;k<=13;k++){block(x+k,y-19+k,3,3,'#654532');block(x+k,y-19-k,3,3,'#654532');block(x+k,y-20+k,2,2,snow);block(x+k,y-20-k,2,2,snow)}
   else{block(x,y-56,2,13,gold);block(x+2,y-56,11,6,'#f85c4b')}
  }else if(j===1){
   block(x-5,y-29,12,32,'#814833');block(x-2,y-24,4,26,'#f1b150')
   for(const [u,v,r] of [[-14,-21,16],[17,-23,17],[0,-32,21]]){
    oval(x+u,y+v,r,r-4,dark);oval(x+u,y+v-4,r-2,r-6,leaf);oval(x+u-3,y+v-7,r-5,r-8,mid);oval(x+u-4,y+v-12,r-8,5,top)
   }
   for(let k=0;k<26;k++)block(x-23+rng()*47,y-8-rng()*32,2,2,gold)
  }else{
   for(const dx of [-19,19,0]){
    const h=dx?32:52
    for(let k=0;k<h;k++){
     const w=2+Math.floor(k*.56)
     block(x+dx-w,y+5-h+k,w*2,2,deep)
     block(x+dx-w+1,y+4-h+k,w,1,k<h*.35+Math.sin(k)*3?(j===2?snow:gold):light)
     block(x+dx,y+4-h+k,w-1,1,k<h*.27?mid:dark)
     if(j===3&&k<38)block(x+dx+Math.sin(k*.32)*k*.17,y+4-h+k,3,1,k%3?'#ff562d':gold)
    }
   }
  }
  if(!open){
   oval(x,y,76,42,'#18345c87')
   for(let k=0;k<5;k++)cloud(x+25*(k-2),y-(k%2?8:17),13)
  }
  if(lit(data,j))for(let k=0;k<6;k++){
   const u=x+47*Math.cos(k*1.04),v=y-27+11*Math.sin(k*1.04)
   block(u-3,v,7,1,gold);block(u,v-3,1,7,snow)
  }
 }
 for(const [x,y,n] of [[9,113,15],[206,15,13],[288,31,8],[451,141,12],[254,279,17],[302,296,8],[12,310,16],[463,290,13]])cloud(x,y,n)
 // Compass rose and a single sail at sea.
 for(let i=-17;i<=17;i++){
  const w=Math.floor((17-Math.abs(i))*.24)
  block(236+i,68-w,1,w*2+1,gold);block(236-w,68+i,w*2+1,1,i<0?'#ff7758':snow)
 }
 for(let k=0;k<15;k++)block(161-k*.74,239+k,1+k*.74,1,snow)
 block(162,239,1,18,deep);block(147,255,23,3,'#c27a49');block(150,258,18,2,deep)
}
export function veil(canvas,data,j){
 const c=canvas.getContext('2d'),points=waypoints(j),visible=[]
 for(const [i,[x,y]] of points.entries()){
  const l=10*j+i
  if(unlocked(data,l))visible.push([x,y,data.best[l]!=null?58:42])
 }
 const routes=routesFor(j)
 for(const r of routes)if(available(data,r)){
  const [a,b]=points[r.gate%10],[x,y]=r.point
  const done=found(data,r)
  visible.push([x,y,done?46:26])
  c.lineWidth=4;c.strokeStyle='#193957';c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
  c.lineWidth=2;c.setLineDash([3,3]);c.strokeStyle=done?'#75ffe1':'#ffd75a';c.stroke();c.setLineDash([])
 }
 if(clues(data,j)===2)visible.push([...trails[j][4],40])
 if(lit(data,j)||points.every((_,i)=>data.best[10*j+i]!=null)&&routes.every(r=>found(data,r)))return
 mist(c,points,visible)
}
export function mist(c,points,visible){
 const {block,cloud}=brush(c)
 for(let y=0;y<216;y+=3)for(let x=0;x<320;x+=3){
  const wave=Math.cos(.09*x+.18*y)*3+Math.sin(.16*x-.06*y)*5+Math.sin(y*.35+x*.03)*1.6
  const d=visible.reduce((m,[u,v,r])=>Math.min(m,Math.hypot(x-u,y-v)-r),180)+wave
  if(d<-4)continue
  const color=d<0?'#e5ffff63':d<5?'#b6effaca':d<11?'#83b7deed':d<19?'#527bab':wave>4?'#355886':wave>0?'#2f507e':'#2b4976'
  block(x,y,3,3,color)
 }
 c.save()
 c.globalAlpha=.22
 for(const [x,y,n] of [[50,61,14],[140,82,10],[252,43,19],[284,116,12],[188,173,21],[45,184,14]]){
  if(visible.every(([u,v,r])=>Math.hypot(x-u,y-v)>r+26))cloud(x,y,n)
 }
 c.restore()
 for(const [x,y] of points)if(visible.every(([u,v,r])=>Math.hypot(x-u,y-v)>r+15)){
  block(x-3,y,7,1,'#729ac6');block(x,y-3,1,7,'#729ac6')
 }
}
