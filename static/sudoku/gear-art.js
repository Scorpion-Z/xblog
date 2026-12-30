// Hand-pixelled overlays in knight.svg coordinates. Each layer rotates with its own joint.
// shadow, body, rim, accent, highlight
const dyes=[null,
 ['#8b4122','#e78921','#ffcf48','#126bb0','#fff8a4'],
 ['#135043','#119669','#79d64e','#ef932b','#ecff96'],
 ['#303e93','#3879d1','#58e5fa','#baefff','#f2ffff'],
 ['#4f2039','#a92a3d','#ff5520','#ffb11d','#fff083'],
 ['#371c69','#733ac8','#bc82ff','#ffb72d','#fff68e']]
const outline='#172442'
export function dye(id,part,i,original){
 if(!id)return original
 const map={
  boots:[,0,2],chest:[,0,1,2,0,3,4],cape:[,0,1,2],
  helmet:[,1,2,4,0,,4,4,4,,3,4,0,2],
  shield:[,2,0,4],sword:[,2,4,3,1]
 }
 const index=map[part]?.[i]
 return dyes[id][index]??original
}
const cache=new Map()
export function trim(c,id,part){
 if(!id)return
 const [dark,mid,light,gold,snow]=dyes[id]
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function shape(color,d){
  if(!cache.has(d))cache.set(d,new Path2D(d))
  c.fillStyle=color;c.fill(cache.get(d))
 }
 function gem(x,y,size,a,b){
  for(let i=1-size;i<size;i++)box(x-size+1+Math.abs(i),y+i,(size-Math.abs(i))*2-1,1,i<0?a:b)
 }
 function star(x,y,r,color){
  box(x-1,y-r,3,2*r+1,color);box(x-r,y-1,2*r+1,3,color);box(x-2,y-2,5,5,color)
 }
 if(part==='helmet'){
  for(const side of [1,-1]){
   c.save()
   if(side===-1){c.translate(69,0);c.scale(-1,1)}
   if(id===1){
    shape(outline,'M11 4h5v4h5v3h6v4h5v8H18v-4h-4v-5h-3z')
    shape(snow,'M14 9h3v3h5v3h5v3h2v2h-8v-3h-4v-3h-3z')
    box(20,16,5,2,light)
   }else if(id===2){
    shape(outline,'M12 0h6v9h4V4h6v11h3v7H20v-6h-5v-5h-3z')
    shape('#ffd16c','M14 2h2v9h8V6h2v9h3v4h-6v-5h-6v-5h-3z')
    box(10,4,5,3,light)
   }else if(id===3){
    shape(outline,'M13 5h4v4h5V2h5v5h4v6h4v9H19v-4h-3v-6h-3z')
    shape(light,'M17 11h3v3h5V7h2v4h3v6h4v3H22v-4h-3z')
    box(25,9,2,7,snow)
   }else if(id===4){
    shape(outline,'M7 0h5v5h4v4h6v4h7v9H17v-4h-5v-5H9V9H7z')
    shape(light,'M11 6h2v4h5v3h4v3h4v3h-7v-3h-4v-3h-3z')
    box(13,10,3,3,snow)
   }else{
    shape(outline,'M11 5h6v4h7V5h5v5h6v13H16v-6h-3v-6h-2z')
    shape(gold,'M15 9h2v3h9V9h2v4h7v7H18v-5h-3z')
    box(19,16,15,2,snow)
   }
   c.restore()
  }
  if(id===5){star(34,7,7,outline);star(34,7,5,snow)}
  gem(34,17,7,outline,outline);gem(34,17,5,snow,gold);box(33,15,3,4,mid)
 }else if(part==='chest'){
  box(17,43,8,4,light);box(15,46,8,3,dark)
  box(24,46,14,2,gold);box(25,49,11,2,light)
  gem(30,47,5,dark,dark);gem(30,47,3,snow,gold)
  box(26,53,10,3,mid);box(29,53,4,3,snow)
 }else if(part==='cape'){
  shape(outline,'M54 42h12v-4h10v-4h7v10h-3v6h-6v4h5v5h-7v4H58v-5h-4z')
  shape(mid,'M57 44h11v-4h8v-2h4v5h-3v5h-6v5h-7v2h9v3h-6v2H55z')
  box(58,45,12,3,light);box(69,42,7,3,light)
  gem(65,51,4,snow,gold);box(63,57,6,2,snow)
 }else if(part==='sword'){
  if(id===1||id===4){
   shape(outline,'M-7 15h6v4h5v5h4v4h4v6h3v6h3v6h-6v5H8v-6H4v-6H0v-5h-4v-8h-3z')
   shape(light,'M-4 20h3v4h5v5h4v6h4v5h3v5h-4v-3H7v-5H3v-5H0v-5h-4z')
   shape(snow,'M-3 22h2v6h4v6h4v5h4v5H9v-3H5v-5H1v-5h-4z')
   if(id===4){box(9,25,3,6,gold);box(-7,32,4,8,light);box(0,40,3,4,gold)}
  }else{
   for(let i=0;i<10;i++){box(2+i*2,25+i*3,6,7,outline);box(3+i*2,26+i*3,3,4,gold)}
   if(id===2){
    shape(outline,'M-12 26h6v-4h7v-4h12v4h4v8H8v5H3v6h-13v-5h-2z')
    shape(mid,'M-9 28h5v-4h7v-3h8v3h3v3H5v6H0v5h-7v-4h-2z')
    box(-8,31,3,5,snow);box(5,21,6,3,light);gem(1,28,4,snow,gold)
   }else if(id===3){
    shape(outline,'M-10 6h5v4h5v5h4v4h5v13H4v5H0v-4h-5v-7h-3v-9h-2z')
    shape(light,'M-7 12h2v4h5v4h4v3h2v7H1v-3h-5v-6h-3z')
    box(-5,17,3,7,snow);box(-2,23,3,5,snow)
   }else{
    star(1,25,12,outline);gem(1,25,10,outline,outline);star(1,25,10,gold)
    gem(1,25,7,snow,snow);gem(1,25,4,light,mid)
   }
  }
  gem(15,50,4,gold,snow)
 }else if(part==='shield'){
  if(id===1||id===5){
   for(const [r,col] of [[15,outline],[12,light],[10,dark],[8,mid]]){
    for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(r*r-y*y));box(49-w,54+y,2*w+1,1,col)}
   }
   if(id===1){star(49,54,9,snow);gem(49,54,6,light,gold)}
   else{gem(49,54,8,snow,gold);gem(52,52,6,mid,mid);star(55,50,3,snow)}
  }else{
   gem(49,55,10,dark,dark)
   if(id===2){
    box(48,52,3,10,gold);gem(49,51,6,snow,light);box(44,55,4,3,mid);box(51,55,4,3,mid)
   }else if(id===3){star(49,54,9,snow);gem(49,54,5,light,mid)}
   else{gem(49,55,8,light,gold);gem(49,57,4,snow,snow);box(43,48,3,5,gold);box(53,48,3,5,gold)}
  }
 }
}
