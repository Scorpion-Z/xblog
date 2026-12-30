import {brush,mist} from './seas.js'

export const routes=[
 [[38,174],[112,155],[188,175],[277,163],[255,103],[179,115],[103,93],[45,51],[148,40],[244,47]],
 [[53,159],[117,180],[169,128],[247,171],[283,110],[219,78],[119,110],[42,82],[104,39],[200,37]],
 [[42,173],[110,125],[181,172],[267,155],[237,99],[166,81],[70,86],[106,31],[206,36],[281,46]],
 [[158,182],[77,165],[37,111],[58,48],[141,32],[228,36],[281,89],[246,156],[192,115],[128,94]]
]
// Each route has its own skyline, ground, landmark and light source.
const palettes=[
 ['#833f4d','#cd6241','#ffb344','#ffdf86','#eda34a','#aa512c','#944534','#ffef9f'],
 ['#141948','#275075','#147379','#8dd693','#47a074','#1c5263','#342f5a','#97ffce'],
 ['#4571b6','#71c5ef','#e1fbff','#fffbd4','#88dcca','#4284ab','#48578c','#ffcf5c'],
 ['#17133f','#383269','#6550a2','#f9cdff','#9374d7','#614eac','#393770','#ffda78']
]
export function landscape(canvas,j,count){
 const c=canvas.getContext('2d'),{block,oval,cloud}=brush(c)
 const [night,sky,middle,top,land,edge,base,shine]=palettes[j],path=routes[j]
 let seed=125+j
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<12;i++){
  block(0,i*18,320,18,i<4?night:i<8?sky:middle)
  block(0,i*18,320,18,'#ffffff'+(i%4*12).toString(16).padStart(2,'0'))
 }
 const sun=[44,265,43,170][j]
 oval(sun,37,31,31,shine+'31');oval(sun,37,25,25,shine+'54');oval(sun,37,20,20,shine)
 if(j===1||j===3)oval(sun-7,32,18,18,night)
 if(j===0){
  for(let r=0;r<6;r++)for(let x=0;x<320;x+=2){
   const y=60+r*29+13*Math.sin(.033*x+r*4)+4*Math.sin(.078*x+.5*r)
   block(x,y,2,55,[base,edge,land,middle,land,middle][r]);block(x,y,2,2,top)
  }
 }else if(j===2){
  for(let i=0;i<35;i++)cloud(rand()*320,rand()*203+21,6+Math.floor(rand()*12))
 }else{
  for(let i=0;i<460;i++)block(rand()*320,rand()*216,j===1?rand()*12:1,1,i%4?top+'55':shine)
  if(j===3)for(let i=0;i<22;i++){
   const x=rand()*320,y=rand()*216
   block(x-2,y,5,1,top);block(x,y-2,1,5,shine)
  }
 }
 function monument(x,y){
  if(!j){
   for(let k=0;k<31;k++){
    block(x-k,y-30+k,k+1,1,k%5?top:shine)
    block(x+1,y-30+k,k,1,k%5?edge:land)
   }
   block(x-5,y-9,10,10,base);block(x-3,y-6,6,7,night)
  }else if(j===1){
   for(const d of [-12,0,14]){
    const h=d?21:35
    block(x+d-2,y-h,6,h,base);block(x+d-1,y-h,2,h,land)
    for(const [u,v] of [[-5,2],[6,3],[0,-5]]){
     oval(x+d+u,y-h+v,10,8,base);oval(x+d+u,y-h+v-3,9,7,edge)
     oval(x+d+u-1,y-h+v-5,7,5,land)
     block(x+d+u-3,y-h+v-8,5,1,shine)
    }
   }
  }else if(j===2){
   for(const d of [-16,0,16]){
    block(x+d-4,y-30,9,30,base);block(x+d-3,y-30,6,30,top)
    block(x+d-6,y-32,13,5,shine)
   }
   for(let k=0;k<=24;k++)block(x-k,y-44+Math.floor(k/2),k*2+1,2,k%3?top:shine)
  }else{
   for(let i=0;i<70;i++){
    const v=i*Math.PI/35
    block(x+Math.cos(v)*24,y-18+Math.sin(v)*16,2,2,shine)
   }
   for(let i=-27;i<=27;i++){
    const w=11-Math.floor(Math.abs(i)*.4)
    block(x-w,y-22+i,w+1,1,shine);block(x+1,y-22+i,w,1,top)
   }
  }
 }
 const [mx,my]=[[69,139],[257,77],[43,115],[79,108]][j]
 monument(mx,my)
 for(const [x,y] of path){
  for(let i=0;i<19;i++){
   const w=10+i
   oval(x,y+24-i,w,Math.floor(w*.48),i<13?base:edge)
  }
  oval(x,y,29,14,top);oval(x,y,26,12,land)
  for(let k=0;k<13;k++)block(x+rand()*42-21,y+rand()*13-6,3,1,k%4?top:shine)
  if(j===2||j===3)for(const dx of [-13,13])block(x+dx,y+20,2,rand()*16,top+'99')
 }
 for(let i=1;i<10;i++){
  const [x,y]=path[i-1],[u,v]=path[i]
  for(let k=0;k<=24;k++){
   const a=x+(u-x)*k/24,b=y+(v-y)*k/24+Math.sin(k*Math.PI/24)*6
   oval(a,b,3,3,base);oval(a,b,2,2,i<=count?shine:top)
   if(k%3===0)block(a-1,b-1,2,2,edge)
  }
 }
 if(count<10){
  const window=path.slice(0,count+1).map(([x,y],i)=>[x,y,i===count?65:72])
  window.push([mx,my-19,45],[sun,37,36])
  mist(c,path,window)
 }
}
