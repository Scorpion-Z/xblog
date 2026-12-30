// Battle stage in a fixed 240 × 112 pixel space. Keep the horizon below faces.
const ink='#161d3d',white='#fffbe4',gold='#ffcf50'
const palettes=[
 ['#3ba9e4','#b3f9ff','#599cbd','#267781','#246250','#7bc547','#ceef64','#ffc853'],
 ['#154363','#70d8b7','#228479','#1b645f','#113f4b','#39a84c','#99df59','#ffe16a'],
 ['#5066bd','#a2ecff','#7c90cf','#5067ac','#32477b','#8bceed','#defcff','#79fbff'],
 ['#902f61','#ffbf65','#c05146','#843548','#3e2844','#8c4850','#ff9453','#ffbc30'],
 ['#221c59','#aa7adc','#5546ab','#353782','#221e56','#8063c0','#dfacff','#fff18b']
]
export const energy=['#ffdc62','#95ff88','#72faff','#ff8445','#e791ff']
const tau=Math.PI*2
export function tools(c){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function blob(x,y,w,h,color){
  for(let i=-h;i<=h;i++){
   const r=Math.round(w*Math.sqrt(1-(i/h)**2))
   rect(x-r,y+i,2*r+1,1,color)
  }
 }
 function shape(points,color,edge=ink,width=2){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath()
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.lineJoin='round';c.stroke()}
  c.fillStyle=color;c.fill()
 }
 function sparkle(x,y,s,color){
  rect(x-s,y,s*2+1,1,color);rect(x,y-s,1,s*2+1,color);rect(x,y,1,1,white)
 }
 return {rect,blob,shape,sparkle}
}
export function landscape(j){
 const canvas=document.createElement('canvas')
 canvas.width=240;canvas.height=112
 const c=canvas.getContext('2d'),{rect,blob,shape,sparkle}=tools(c)
 const [sky,mist,far,near,low,grass,rim,light]=palettes[j]
 let seed=8143+j
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const wash=c.createLinearGradient(0,0,0,75)
 wash.addColorStop(0,sky);wash.addColorStop(1,mist)
 rect(0,0,240,112,wash)
 blob(107,26,15,15,'#fff7af44');blob(107,26,10,10,j===4?'#ffecae':'#fffdda')
 if(j===4)for(let i=0;i<60;i++)sparkle(240*rand(),52*rand(),i%12?0:1,'#fcffe4')
 for(const [x,y] of [[15,24],[75,13],[150,30],[226,17]]){
  for(let i=0;i<6;i++)blob(x+i*6,y-Math.round(Math.sin(i*.63)*5),6+i%4,2+i%4,j===3?'#ff9f6599':'#f4fffe99')
 }
 for(let k=0;k<2;k++)for(let i=0;i<9;i++){
  const x=34*i-rand()*32,y=26+k*22+rand()*24
  shape([x-40,83,x-17,y+14,x-10,y+11,x,y,x+25,y+23,x+36,83],k?near:far,null)
  shape([x,y,x+25,y+23,x+36,83,x+4,y+28,x+7,y+23],'#18244f44',null)
  if(j===2||(!k&&j===0))shape([x-11,y+12,x,y,x+15,y+14,x+5,y+10,x+6,y+15,x-3,y+8],white,null)
 }
 if(j===0||j===4){
  for(const [x,h] of [[107,25],[119,33],[129,22],[144,14]]){
   rect(x,69-h,11,h,far);rect(x,69-h,7,h,'#d3ebed')
   shape([x-2,69-h,x+5,58-h,x+13,69-h],j===4?'#a778fd':'#2861c1',null)
   rect(x+3,73-h,2,5,near);rect(x+5,52-h,1,8,near);rect(x+6,52-h,6,3,'#ff6549')
  }
 }
 for(let i=0;i<60;i++){
  const x=rand()*240,y=65+rand()*11
  const col=i<30?near:low
  if(j===2||j===4){
   for(let k=0;k<3;k++)shape([x-4-k,y+k*4,x,y-13+k*3,x+4+k,y+k*4],col,null)
  }else blob(x,y,9,7,col)
 }
 if(j===1||j===0)for(const side of [0,1]){
  c.save();if(side){c.translate(240,0);c.scale(-1,1)}
  const w=j===1?29:10
  shape([0,0,w,0,w-7,35,w+4,24,w+2,36,w-10,49,w+2,78,0,83],low,null)
  for(let i=0;i<33;i++)blob(rand()*(w+22),rand()*24-(j?1:11),9,7,[low,near,grass][i%3])
  c.restore()
 }
 rect(0,76,240,36,low);rect(0,76,240,7,grass);rect(0,82,240,2,rim)
 for(let i=0;i<390;i++){
  const x=240*rand(),y=84+rand()*27
  rect(x,y,1+Math.floor(rand()*6),1,i%3?'#131a3f27':grass)
  if(i%4===1)rect(x,74+rand()*6,2,3,i%3?rim:near)
 }
 for(const x of [0,226,9,208,37,175,120]){
  for(let i=0;i<10;i++){
   const u=x+rand()*21,v=108+rand()*6
   rect(u,v-4,2,6,grass);rect(u+1,v-6,1,3,rim)
   if(i%4===0)sparkle(u,v-6,1,light)
  }
 }
 return canvas
}

export function creature(c,state,level,t,hit){
 const {boss:j,phase}=state
 const {rect,blob,shape,sparkle}=tools(c)
 const pulse=Math.sin(t*3.4)
 const wave=Math.sin(t*4)
 const rear=phase===2
 const eye=rear?'#ff5746':gold
 function gem(x,y,r,color){
  shape([x,y-r,x+r,y,x,y+r,x-r,y],color)
  rect(x-1,y-r+2,2,r-1,white)
 }
 function both(draw){
  for(const d of [-1,1]){c.save();c.scale(d,1);draw(d);c.restore()}
 }
 function wing(color,trim){
  c.save();c.translate(11,-32);c.rotate(wave*.16+(rear?-.42:0))
  shape([0,0,10,-18,29,-24,23,-16,36,-18,23,-6,32,-7,22,2,15,2,21,6,10,9,0,7],color,ink,3)
  shape([3,1,12,-13,23,-18,15,-9,26,-12,15,-2,23,-3,6,5],trim,null)
  c.restore()
 }
 c.save()
 c.translate(177+Math.round(hit*8),93)
 blob(0,0,26,4,'#0d163580')
 c.translate(0,-Math.round(pulse*1.5)-Math.round(hit*6))
 if(j===null){
  // A rounded slime with a sprung silhouette, independent eyes and crest.
  const colors=['#22b8ff','#66d548','#ffae27','#f56ca6','#9e8af5','#61e9eb','#fa5141','#de9af9','#7469ca','#ffc13e']
  const col=colors[level%10]
  c.scale(1+.035*wave,1-.04*wave)
  if(level%10===9)shape([-13,-36,-15,-50,-6,-44,0,-53,7,-44,15,-50,13,-36],gold)
  else shape([-2,-33,-3,-40,-11,-43,-11,-48,-4,-47,0,-43,5,-48,12,-48,10,-43,4,-41,2,-34],'#88e33c')
  blob(0,-18,25,21,ink);blob(0,-10,30,13,ink)
  blob(0,-18,23,19,col);blob(0,-10,28,11,col)
  rect(-19,-5,39,4,'#1a2c7e55');rect(-13,-1,27,2,'#22377666')
  rect(-16,-29,6,4,white);rect(-10,-32,8,3,'#fffce6aa')
  for(const x of [-13,4]){
   rect(x,-21,5,9,ink);rect(x,-21,3,3,white);rect(x-2,-11,8,2,'#ff94a9')
  }
  rect(-6,-14,7,2,ink)
 }else if(j===0){
  both(()=>wing('#fff1bc','#d6822c'))
  blob(0,-20,16,18,ink);blob(0,-21,14,16,'#d87c32')
  both(()=>{shape([5,-10,12,-12,20,-2,5,-2],gold);rect(10,-6,2,4,ink)})
  shape([-19,-33,-16,-48,-9,-51,-12,-59,0,-54,15,-57,10,-48,21,-46,15,-37,19,-31,10,-31,7,-20,0,-24,-5,-18,-11,-27,-18,-26],white,ink,3)
  both(()=>{shape([3,-40,15,-45,10,-35,4,-35],ink);rect(5,-39,4,3,eye)})
  shape([-7,-32,0,-37,6,-32,-2,-24],gold)
  gem(0,-46,5,'#30c8ed')
 }else if(j===1){
  both(()=>{
   shape([8,-37,12,-59,17,-48,29,-55,27,-43,17,-34], '#a75c32')
   shape([12,-32,30,-37,35,-22,28,-8,18,-12], '#6e392c')
   blob(27,-15+Math.round(wave*3),10,9,ink);blob(27,-15+Math.round(wave*3),8,7,'#995132')
  })
  shape([-22,0,-15,-15,-20,-43,20,-43,15,-16,24,0,8,-4,3,0,-6,-6], '#884931',ink,3)
  for(let i=-12;i<=12;i+=6)rect(i,-31,2,21,'#bf7041')
  for(const [x,y,r] of [[-22,-39,12],[21,-38,11],[0,-48,15],[-11,-45,11],[11,-45,12]]){
   blob(x,y,r,r,ink);blob(x,y-1,r-2,r-2,'#318848');blob(x-1,y-5,r-4,5,'#81ca38');rect(x-4,y-9,6,2,'#e6f970')
  }
  both(()=>{shape([3,-29,15,-35,12,-25,5,-25],ink);rect(6,-30,5,4,eye)})
  gem(0,-14,6,'#65fab0')
 }else if(j===2){
  both(()=>wing('#579bde','#b3fbff'))
  shape([-15,-33,-6,-45,9,-42,18,-19,24,-14,38,-22,28,-5,10,-1,-10,-3], '#4488d0',ink,3)
  blob(0,-18,10,14,'#a3e8f7')
  both(()=>{
   shape([4,-43,23,-63,18,-37,27,-41,16,-23,6,-30],'#aafcff')
   shape([8,-14,14,-18,21,-1,7,-2],'#637ed7')
  })
  shape([-20,-39,-10,-48,11,-47,19,-36,12,-25,-4,-17,-23,-22,-25,-30,-17,-31],'#65cffa',ink,3)
  shape([-22,-26,-8,-23,3,-26,-6,-19,-19,-21],white)
  shape([-16,-39,-5,-32,-15,-32],ink);rect(-14,-36,4,3,eye)
  gem(0,-42,6,white)
 }else if(j===3){
  both(()=>{
   shape([4,-19,17,-21,22,0,5,0],'#55456a')
   shape([10,-23,6,-44,24,-55,36,-39,32,-18],'#634669',ink,3)
   shape([13,-39,24,-50,30,-41,21,-44,25,-32], '#ff6a28',null)
   c.translate(0,Math.round(wave*3))
   shape([20,-27,39,-32,44,-19,40,-6,23,-4,17,-15],'#383254',ink,3)
   rect(25,-19,15,4,'#f14a33');rect(26,-18,10,2,gold)
  })
  shape([-16,-45,0,-55,17,-44,19,-27,12,-12,0,-7,-15,-14,-20,-28],'#413353',ink,3)
  shape([-13,-40,0,-36,14,-40,8,-32,-8,-32],eye)
  gem(0,-21,9,'#ff5425');gem(0,-21,5,gold)
 }else{
  c.translate(0,-6+Math.round(pulse*3))
  both(()=>{
   shape([0,-37,23,-36,33,-13,25,-16,29,-3,16,-9,6,-1,0,-4],'#5b368c',ink,3)
   shape([0,-32,16,-28,24,-11,7,-22],'#bb64ed',null)
   gem(34,-30+Math.round(wave*4),6,'#84fff9')
  })
  shape([-19,-27,-18,-42,-9,-52,9,-52,19,-42,19,-28,0,-13],'#7954c9',ink,3)
  shape([-13,-31,-7,-40,8,-40,14,-30,0,-20],ink)
  both(()=>rect(3,-33,7,3,eye))
  shape([-14,-42,-20,-58,-8,-51,0,-63,8,-51,20,-58,14,-42],gold)
  gem(0,-45,5,'#fb63c4');gem(0,-12,6,'#68efff')
 }
 if(j!=null){
  const hue=energy[j]
  for(let i=0;i<9;i++){
   if(j===4?state.count>=3*(i+1):state.groups[i])continue
   const a=i*tau/9+t*.5
   if(j===0) sparkle(42*Math.cos(a),-24+14*Math.sin(a),2,hue)
   if(j===1){const x=(i-4)*9;rect(x,-14,3,14,'#194036');rect(x,-16,2,13,hue);rect(x+2,-11,3,2,hue)}
   if(j===2) shape([i*8-36,1,i*8-32,-14-i%3*4,i*8-28,1],'#99eefa','#3b68aa',1)
   if(j===3) gem(38*Math.sin(a),-30+32*Math.cos(a),3,hue)
   if(j===4) sparkle(43*Math.cos(a),-29+36*Math.sin(a),3,hue)
  }
  if(j===4)for(let i=0;i<3-phase;i++){
   c.strokeStyle=['#fff6b8','#9bffff','#fdbbff'][i];c.lineWidth=1
   c.beginPath();c.ellipse(0,-32,46,18,(i-1)*.85+t*.24,0,tau);c.stroke()
  }
 }
 c.restore()
}

// Composite effects with short lifetimes. Projectiles stay entirely inside the stage.
export function cast(c,e,p,j){
 const {rect,blob,shape,sparkle}=tools(c)
 const {skill,kind,completed}=e
 const finished=k=>completed.some(u=>Math.floor(u/9)===k)
 const x=176,y=63,hit=Math.max(0,(p-.32)/.68)
 const light=skill==='break'?energy[j]:e.damage?'#ffe063':'#84fffa'
 const dest=82+Math.min(1,p/.38)*94
 function beam(ax,ay,bx,by,color=light){
  c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()
  c.strokeStyle=white;c.lineWidth=2;c.stroke()
 }
 c.save()
 c.globalAlpha=Math.min(1,(1-p)*4)
 if(p<.4){
  beam(75,60,dest,61)
  sparkle(dest,60,5,light)
 }
 if(hit>0){
  const radius=Math.sin(hit*Math.PI)*34
  if(finished(1)||kind==='fish'){
   for(const d of kind==='fish'?[-1,1]:[1]){
    if(kind==='fish')beam(x-35*d,24,x+35*d,93,'#9bdfff')
    else{
     beam(x+4,0,x-9,41,'#96cdff')
     beam(x-9,41,x+8,35,'#96cdff')
     beam(x+8,35,x-7,83,'#96cdff')
    }
   }
  }
  if(finished(0))beam(x-65,y,x+50,y)
  if(finished(2)||skill==='break'||kind==='trial'){
   for(let k=0;k<2;k++){
    c.strokeStyle=k?white:light;c.lineWidth=k?2:5
    c.beginPath();c.arc(x,y,(k?40:49)*hit,0,tau);c.stroke()
   }
  }
  if(e.broken){
   // Each ward falls apart differently. The board itself stays interactive.
   for(let k=0;k<8;k++){
    const a=k*tau/8+hit,d=52*hit
    const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d
    if(j===0)shape([u,v,u+10,v-8,u+6,v+1],white,light,1)
    if(j===1)shape([u,v,u+4,v-10,u+8,v-8,u+6,v-1],'#8bf471','#205d44',1)
    if(j===2)shape([u-4,v,u,v-11,u+4,v+3],'#a2fff8',white,1)
    if(j===3)blob(u,v-16*hit,4,6,k%2?'#ff5723':gold)
    if(j===4)beam(u,v,u+Math.cos(a)*15,v+Math.sin(a)*15,energy[4])
   }
  }
  if(kind==='claim'){
   // A closing chain confines the candidate to one box.
   const edge=40-25*hit
   for(const d of [-1,1]){
    beam(x-edge,y+d*edge,x+edge,y+d*edge)
    beam(x+d*edge,y-edge,x+d*edge,y+edge)
   }
  }else if(kind==='point'){
   for(const dy of [-26,0,26])beam(97,y+dy,x,y)
   beam(x,y,x+51,y)
  }else if(kind==='wing'){
   for(const d of [-1,1]){
    c.strokeStyle=light;c.lineWidth=3;c.beginPath()
    c.ellipse(x+d*11,y,33,10,d*(.75+hit),0,tau);c.stroke()
   }
  }else if(kind==='hidden'||kind==='single'){
   beam(x-49,y+8,x+25,y-7)
   if(kind==='hidden')shape([x+40,y-10,x+19,y-14,x+23,y+1],white,light)
  }else{
   const n=kind==='pair'?2:kind==='triple'?3:1
   for(let k=0;k<n;k++){
    const u=x+(k-(n-1)/2)*17
    beam(u-radius*.6,y+radius,u+radius*.6,y-radius)
   }
  }
  for(let i=0;i<(e.broken||!e.after.left?30:13);i++){
   const a=i*2.4,d=hit*(32+i%7*5)
   const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d-16*hit+21*hit*hit
   if(i%4)sparkle(u,v,i%3+1,light)
   else rect(u,v,3,3,white)
  }
  if(e.damage===1){
   const v=Math.round(28-18*hit)
   rect(197,v-2,24,15,ink)
   rect(201,v+4,6,2,white)
   rect(212,v,3,10,white);rect(210,v+1,2,2,white);rect(209,v+9,9,2,white)
  }
  if(hit<.25)blob(x,y,Math.ceil(12-hit*40),Math.ceil(12-hit*40),white)
 }
 c.restore()
}
