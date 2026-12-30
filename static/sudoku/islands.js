// Pixel tiles and the navigable route share the same 320 × 216 coordinate system.
export const themes=[
 ['#209ace','#48d4de','#9cf6e9','#87cf49','#b9e85e','#529c3f','#19714c','#2e9b4a','#79ce45','#c3ed59','#fa6841'],
 ['#136e87','#1ca6a4','#89f3cb','#51bf82','#83d886','#299c68','#14574d','#0b8157','#37c365','#9dec79','#ffae45'],
 ['#386fac','#6399d9','#c0f6fd','#89b1cf','#b4d8e6','#5b8db1','#40487e','#575bac','#7b8ddd','#b9bfee','#8674f8'],
 ['#a94167','#e87066','#ffbe72','#df853f','#ffbb52','#c96037','#792f46','#b33e3c','#ef6837','#ffbc3e','#b43243'],
 ['#588cd4','#89ccfa','#f0feff','#b9e9ef','#edffff','#87badb','#465893','#5871bd','#8da8ef','#edffff','#8460db']
]
const routes=[
 [[43,173],[109,155],[195,177],[265,151],[239,105],[162,123],[78,103],[100,52],[179,63],[259,53]],
 [[52,161],[119,177],[170,137],[244,168],[272,111],[200,83],[119,109],[56,77],[114,43],[231,55]],
 [[46,167],[117,134],[185,171],[262,159],[230,101],[149,81],[79,109],[48,54],[125,41],[247,55]],
 [[48,157],[123,175],[199,142],[273,165],[251,91],[170,113],[92,104],[59,50],[149,54],[250,55]],
 [[49,169],[113,142],[182,176],[261,152],[210,111],[137,94],[64,112],[95,46],[172,57],[263,56]]
]
export const waypoints=j=>routes[j]
export function island(canvas,j,done){
 const ctx=canvas.getContext('2d')
 const [sea,water,surf,grass,light,moss,dark,leaf,mid,top,roof]=themes[j]
 const ink='#253653',stone=j===3?'#823c44':'#725347',sand=j===4?'#c6d5ff':'#ffdf8a'
 let seed=527+387*j
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function box(x,y,w,h,c){
  ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function oval(x,y,w,h,c){
  for(let b=-h;b<=h;b++){
   const dx=Math.round(w*Math.sqrt(1-(b/h)**2))
   box(x-dx,y+b,dx*2+1,1,c)
  }
 }
 const path=routes[j]
 const track=[]
 for(let k=1;k<10;k++){
  const [x,y]=path[k-1],[u,v]=path[k]
  for(let t=0;t<1;t+=.01){
   const bend=Math.sin(Math.PI*t)*(k%2?8:-9)
   track.push([x+(u-x)*t+(Math.abs(u-x)<45?bend:0),y+(v-y)*t+(Math.abs(u-x)>=45?bend:0),k])
  }
 }
 const land=(x,y)=>Math.min(...path.map(([u,v],k)=>Math.hypot(x-u,(y-v)*1.24)-(k===9?48:39)),
 Math.hypot((x-154)*.7,y-111)-89,Math.hypot((x-167)*.46,y-110)-62)+3*Math.sin(x*.21+y*.14)+2*Math.cos(x*.31-y*.23)+3*Math.sin(y*.41)
 const stream=y=>145+24*Math.sin((y-57)*.033+j*.6)+13*Math.sin(y*.051+j)
 box(0,0,320,216,sea)
 // Shallow shelves, white foam and stepped cliff faces.
 const coast=[]
 for(let y=0;y<216;y+=2)for(let x=0;x<320;x+=2){
  const d=land(x,y)
  if(d<10)box(x,y,2,2,water)
  if(d<4)box(x,y,2,2,surf)
  if(d<=0)coast.push([x,y,d])
  if(d>3&&rand()<.054)box(x,y,2+rand()*5,1,rand()<.36?'#ffffffaa':water)
 }
 for(const [x,y] of coast){
  box(x,y+2,2,10,surf)
  box(x,y+1,2,9,ink)
  box(x,y+1,2,7,[stone,'#98624a','#b57755','#875341'][Math.floor(x/5)%4])
  box(x,y+1,2,4,'#df9f64')
 }
 for(const [x,y,d] of coast){
  box(x,y,2,2,d>-2?dark:d>-5?light:grass)
  if(d<-7&&Math.sin(x*.14+y*.09)+Math.sin(y*.26)+Math.sin(x*.07)>1.4)box(x,y,2,2,light+'93')
  if(d<-5&&rand()<.21)box(x,y,2+rand()*3,1,rand()<.5?light:moss+'88')
 }
 for(let y=0;y<216;y++){
  const x=stream(y),w=6+Math.sin(y*.12)*1.5
  if(land(x,y)>0)continue
  box(x-w-3,y,w*2+7,1,dark);box(x-w-2,y,w*2+5,1,surf)
  box(x-w,y,w*2+1,1,sea)
  box(x-w+1,y,w*2-1,1,water)
  if(rand()<.4)box(x+rand()*6-4,y,3,1,'#fff')
  if(land(x,y+1)>0&&y>140){
   for(let k=-6;k<7;k+=2)box(x+k,y,2,13,k%4?surf:'#fff')
   oval(x,y+12,10,3,'#fff');oval(x,y+13,8,2,surf)
  }
 }
 for(const [r,c] of [[5,stone],[4,'#da9652'],[3,sand]])for(const [x,y] of track)oval(x,y,r,r,c)
 for(let i=0;i<track.length;i+=7){
  const [x,y,k]=track[i]
  if(Math.abs(x-stream(y))<11){
   box(x-3,y-5,6,11,'#714538');box(x-2,y-4,4,9,'#df974b');box(x-2,y-4,4,2,sand)
  }else if(i%28===0)box(x,y,2,1,'#cc8b48')
  if(done[k-1]&&i%14===0)box(x-1,y-1,3,3,dark)
 }
 function tree(x,y,pine){
  oval(x,y,7,2,moss)
  box(x-2,y-9,5,10,stone);box(x-1,y-6,2,6,'#cf9156')
  if(pine){
   for(let a=0;a<3;a++){
    const w=8-a*2
    for(let k=0;k<w;k++){
     box(x-w+k,y-4-a*5-k,2*(w-k)+1,1,k===0?dark:leaf)
     if(k>1)box(x-w+k+1,y-4-a*5-k,w-k,1,k>4?top:mid)
    }
   }
  }else for(const [dx,dy,r] of [[-3,-9,6],[3,-9,6],[0,-14,6]]){
   oval(x+dx,y+dy,r,r,dark);oval(x+dx,y+dy-1,r-1,r-1,leaf)
   oval(x+dx-1,y+dy-2,r-2,r-2,mid);box(x+dx-3,y+dy-4,4,2,top)
  }
 }
 function peak(x,y,h){
  for(let k=0;k<h;k++){
   const w=Math.floor((h-k)*.72)
   const snow=k>h*.62+Math.sin(k)*1.5
   box(x-w,y-k,w*2+1,1,ink)
   box(x-w+1,y-k,w,1,snow?'#fff9ed':'#bbc2bf')
   box(x+1,y-k,w-1,1,snow?'#b2dbe8':'#697696')
   if(k%5<3)box(x+w*.45,y-k,2,1,snow?'white':'#8f98a4')
  }
 }
 function tower(x,y,w,h){
  box(x-w,y-h,w*2+1,h,ink);box(x-w+2,y-h,w*2-3,h-2,'#fff4ce')
  box(x+2,y-h,w-3,h-2,'#c2aec1')
  box(x-1,y-h+3,3,5,ink)
  for(let i=0;i<=w+2;i++){
   const v=w+2-i
   box(x-v,y-h-i,v*2+1,1,ink)
   if(v>0)box(x-v+1,y-h-i,v*2-1,1,roof)
   if(v>2)box(x-v+1,y-h-i,2,1,'#ffcf75')
  }
 }
 function castle(x,y){
  oval(x,y,25,5,moss)
  box(x-16,y-15,32,16,ink);box(x-15,y-14,30,12,'#e8dfcb')
  tower(x,y,9,23);tower(x-14,y+1,6,15);tower(x+14,y+1,6,15)
  box(x-4,y-7,9,7,ink);box(x-3,y-9,7,3,ink)
  box(x,y-42,1,10,ink);box(x+1,y-42,11,5,roof);box(x+10,y-41,3,2,roof)
  box(x+2,y-41,4,1,'#ffda68')
 }
 function mill(x,y){
  oval(x,y,12,3,moss)
  tower(x,y,6,14)
  for(const a of [-1,1])for(const b of [-1,1])for(let t=0;t<11;t++){
   box(x+t*a-1,y-12+t*b-1,3,3,stone)
   if(t>3)box(x+t*a-1,y-12+t*b-1,3,2,'#fff4d9')
  }
  box(x-2,y-14,5,5,ink);box(x-1,y-13,3,3,sand)
 }
 const objects=[]
 const villages=[[46,74],[78,137],[115,87],[47,109],[44,76]]
 const [vx,vy]=villages[j]
 const [bx,by]=path[9]
 const road=track.filter((_,i)=>i%5===0)
 const nearRoad=(x,y,r)=>road.some(([u,v])=>Math.hypot(x-u,y-v)<r)
 for(let i=0;i<950;i++){
  const x=rand()*320,y=rand()*216
  if(land(x,y)>-5||Math.abs(x-stream(y))<12||nearRoad(x,y,10))continue
  if(i<260&&y>21&&Math.hypot(x-bx,y-by+18)>32&&Math.hypot(x-vx,y-vy+14)>18&&
     !path.some(([u,v])=>Math.abs(u-x)<20&&y>v-22&&y<v+32)&&
     !objects.some(([u,v])=>Math.hypot(x-u,y-v)<10)){
   const mountain=rand()<[.15,.08,.45,.22,.2][j]&&!nearRoad(x,y-9,21)
   if(!nearRoad(x,y-11,14))objects.push([x,y,mountain?peak:tree])
  }else{
   const c=rand()<.36?'#fffdf2':rand()<.36?'#ffda43':light
   box(x,y,1,2,moss);box(x-1,y,3,1,c);box(x,y-1,1,3,c)
  }
 }
 objects.push([bx,by-8,castle])
 objects.push([vx,vy,mill])
 objects.sort((a,b)=>a[1]-b[1]).forEach(([x,y,draw])=>draw(x,y,draw===peak?16+Math.floor(rand()*12):rand()<[.18,.65,.93,.4,.55][j]))
 // Tiny sailboat in the coastal waters.
 const x=15,y=41
 box(x-10,y,20,2,ink);box(x-7,y+2,14,2,stone);box(x,y-16,1,17,ink)
 for(let t=1;t<12;t++){
  box(x+1,y-14+t,Math.ceil(t*.6),1,'#fff')
  box(x-1-Math.ceil(t*.65),y-14+t,Math.ceil(t*.65),1,roof)
 }
 box(x-10,y+5,21,1,surf)
 // A little settlement at each waypoint, from field tents to crystal spires.
 function landmark(x,y){
  oval(x,y,11,3,moss)
  if(j===1){
   box(x-7,y-10,15,10,stone);box(x-4,y-7,5,7,ink)
   box(x+3,y-7,3,3,sand)
   for(let i=0;i<11;i++)box(x-11+i,y-9-i,23-i*2,1,i%3?roof:stone)
  }else if(j===2||j===4){
   for(const [dx,h] of [[-5,11],[4,16],[0,21]]){
    for(let i=0;i<h;i++){
     const w=Math.min(4,Math.ceil((h-i)*.5))
     box(x+dx-w,y-i,2*w+1,1,dark);box(x+dx-w+1,y-i,w,1,'#a0ffff')
     box(x+dx+1,y-i,w-1,1,roof)
    }
   }
  }else if(j===3){
   peak(x,y,18)
   box(x-4,y-16,9,3,roof);box(x-3,y-17,7,2,'#ffec80')
   box(x-2,y-22,4,3,'#f6d2ba');box(x+2,y-28,6,4,'#fffae8')
  }else{
   for(let i=0;i<=12;i++){
    box(x-12+i,y-i,25-i*2,1,ink)
    if(i<12)box(x-11+i,y-i,23-i*2,1,i%4===0?'#ffb356':'#ffe6a6')
    if(i<7)box(x-6+i,y-i,13-i*2,1,stone)
   }
   box(x,y-21,1,10,ink);box(x+1,y-21,7,4,roof)
  }
 }
 const [lx,ly]=[[115,96],[160,70],[198,137],[198,82],[121,133]][j]
 landmark(lx,ly)
}
