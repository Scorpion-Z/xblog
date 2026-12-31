import {units,peers,digits,candidates} from './engine.js'
import {house,frames} from './tutor.js'

export function observe(a,k){
 const open=units[k].filter(j=>!a[j])
 const c=a.map((v,j)=>v?[]:candidates(a,j))
 if(open.length===1)return {kind:'last',i:open[0],n:c[open[0]][0],k,c}
 for(const n of digits){
  const slots=open.filter(j=>c[j].includes(n))
  if(slots.length===1)return {kind:'hidden',i:slots[0],n,k,c}
 }
 const i=open.find(j=>c[j].length===1)
 if(i!=null)return {kind:'single',i,n:c[i][0],k:-1,c}
}
export function region(a,axis,grid,modal,follow,change,other){
 const name=['行','列','宫'][axis]
 const ranges=digits.map(n=>axis*9+n-1)
 function draw(k){
  const open=units[k].filter(j=>!a[j]),m=observe(a,k)
  const sample=open[0]
  const msg=!open.length?'这里已经填满，换一区试试。':m?'有 '+open.length+' 个空格。逐个检查缺数能放在哪，也可以检查某格只剩几种可能。':
   '这里还没有能直接填的数。例如第 '+(Math.floor(sample/9)+1)+' 行第 '+(sample%9+1)+' 列仍有 '+candidates(a,sample).join('、')+'。换区或学习删候选。'
  modal('观察 · '+house(k),'<section class="study step65"><div class="choices64" style="--choices:9">'+ranges.map((u,j)=>'<button data-zone="'+u+'" aria-pressed="'+(k===u)+'">'+(j+1)+'</button>').join('')+'</div>'+grid(a,null,[],[])+'<strong>点格换'+name+'，或点上方编号。</strong><div class="explain64">'+msg+'</div></section>',[
   ...(m?[['继续推理 · '+house(k),()=>follow({move:m,steps:frames(a,m)},k),true]]:[]),
   ['改观察方向',change],['看看全盘思路',other],['回棋盘自己试']])
  for(const b of document.querySelectorAll('.step65 [data-square]')){
   const i=+b.dataset.square
   if(units[k].includes(i))b.classList.add('scope')
   b.onclick=()=>draw(ranges.find(j=>units[j].includes(i)))
  }
  for(const b of document.querySelectorAll('[data-zone]'))b.onclick=()=>draw(+b.dataset.zone)
 }
 draw(ranges.find(k=>observe(a,k))??ranges.find(k=>units[k].some(j=>!a[j]))??ranges[0])
}
export function feedback65(a,i,ids,step=0){
 const valid=ids.filter(j=>peers[i].includes(j)&&a[j])
 const values=valid.map(j=>a[j]),set=new Set(values)
 const same=[...new Set(values.filter((n,j)=>values.indexOf(n)!==j))]
 const missing=digits.filter(n=>!set.has(n)&&peers[i].some(j=>a[j]===n))
 const msg=['已选 '+ids.length+' 格，共 '+set.size+' 种相关数字']
 if(valid.length<ids.length)msg.push('去掉空格或无关位置')
 if(same.length)msg.push(same.join('、')+' 重复，各留一个')
 if(step>0&&missing.length)msg.push('还缺 '+missing.length+' 种'+(step>1?'，再找 '+missing[0]:''))
 for(const b of document.querySelectorAll('.proof65 [data-square]')){
  const j=+b.dataset.square
  b.classList.toggle('extra65',ids.includes(j)&&(!valid.includes(j)||same.includes(a[j])))
 }
 return msg.join('。')
}
