import {peers,units,candidates} from './engine.js'
import {place,house,techniques} from './tutor.js'

// Prompt for an observation before exposing the next step. Use the same
// verified move as the existing tutor, never the puzzle's final answer.
export function scaffold({modal,a,plan,grid,full,cell,transfer,bridge,remember}){
 const m=plan.move,{kind,k,n}=m
 const i=m.targets?.[0]??m.i
 const line=k>=0?units[k]:null
 const area=line||m.pattern||[i,...peers[i]]
 const scope=line?house(k):m.pattern?'蓝色图形和它们共同影响的格子':place(i)+' 周围'
 const title=techniques[kind]?.[0]||plan.title||kind
 const indirect=m.prior?.length||kind==='trial'||(!m.targets&&kind==='single'&&candidates(a,i).length>1)
 const blocked=kind==='hidden'&&line?line.filter(j=>j!==i&&!a[j]):[]
 const pattern=m.pattern||m.base||[]
 const selected=new Set()
 const possible=m.c||a.map((v,j)=>v?[]:candidates(a,j))
 const masks=m.targets?possible.map(ns=>ns.reduce((v,d)=>v|1<<d,0)):[]
 const guide=kind==='last'?'数一数出现过的八个数字。':kind==='single'?'检查同行、同列和同宫，能划掉几种数字？':
  kind==='hidden'?'找 '+n+'。外面的同数挡住了哪些空格？':(techniques[kind]?.[1]||'沿候选的行列找出完整图形。')
 const describe=kind==='last'?'选齐这一组里的八个已知数。':kind==='single'?'选出八种不同的已知数字，每种选一格。':
  kind==='hidden'?'点出挡住其他空格的 '+n+'，不必选目标格。':'点齐这组依据格。'
 function check(){
  const ids=[...selected]
  if(kind==='last')return ids.length===8&&ids.every(j=>a[j]&&area.includes(j))
  if(kind==='single')return ids.every(j=>a[j]&&peers[i].includes(j))&&new Set(ids.map(j=>a[j])).size===8
  if(kind==='hidden')return ids.every(j=>a[j]===n&&blocked.some(b=>peers[b].includes(j)))&&blocked.every(b=>ids.some(j=>peers[b].includes(j)))
  return ids.length===pattern.length&&pattern.every(j=>selected.has(j))
 }
 const describeMove=m.targets?'可以从 '+place(i)+' 的候选里删去 '+n+'。':place(i)+' 可以填 '+n+'。'
 function show(step,msg=''){
  remember(step)
  const focus=step>=3&&(kind==='single'||kind==='trial')?i:null
  const ask=step===1?'先选一个观察方向。哪里空格最少？哪个数字出现得最多？':
   step===2?'先看 '+scope+'。'+(line?'这里还有 '+line.filter(j=>!a[j]).length+' 个空格。':'从行、列、宫分别寻找限制。'):
   step===3?title+' · '+guide:step===4?indirect?'本步需要先推演，请在分步讲解中验证每次排除。':describe:describeMove+' '+guide
  const back=['回棋盘自己试']
  const actions=step===1?['从一行开始','从一列开始','从一宫开始'].map((v,j)=>[v,()=>show(2,'你选了'+['横行','竖列','宫'][j]+'。看它和蓝色区域怎样相交。')]):
   step===4&&!indirect?[['验证依据',()=>check()?modal('✓ 找到了依据','<p>现在回棋盘，试着完成这一步。</p>',[back,['再看讲解',()=>show(5)],['换盘独立验证',transfer]]):show(4,'再检查每个可能位置，已选 '+selected.size+' 格。'),true],['再帮一步',()=>show(5)]]:
   step===5?[['分步讲解 · 跟着做',full,true],['换盘独立验证',transfer]]:[['再帮一步',()=>show(step+1),true]]
  if(step!==1&&step!==4)actions.push(['上一步',()=>show(step-1)])
  actions.push(back)
  if(step===1)actions.push(['直接分步讲解',full],...(cell?[['分析选中格',cell]]:[]))
  if(bridge)actions.push(['回到过渡训练',bridge])
  modal('推理提示 '+step+' / 5','<div class="study studyPlay scaffold64">'+grid(a,focus,[...selected],step>=3?masks:[])+'<section><strong>'+ask+'</strong><div class="explain64" role="status">'+msg+'</div></section></div>',actions)
  for(const b of document.querySelectorAll('.scaffold64 [data-square]')){
   const j=+b.dataset.square
   if(step>=2&&area.includes(j)&&!selected.has(j))b.classList.add('scope')
   if(step===4&&!indirect)b.onclick=()=>{
    if(selected.has(j))selected.delete(j);else selected.add(j)
    b.classList.toggle('pick',selected.has(j))
    b.classList.toggle('scope',!selected.has(j)&&area.includes(j))
    document.querySelector('.scaffold64 .explain64').textContent='已选 '+selected.size+' 格'
   }
  }
 }
 show(1)
}
