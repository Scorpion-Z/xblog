import {units,peers,candidates,digits} from './engine.js'
import {foothills} from './trail-boards.js'
import {forced,house,place} from './tutor.js'
import {evidenceFor} from './reasoning.js'

// Only deductions justified by the current position can advance a practice board.
export function reasons(a,i,n){
 if(a[i]||!candidates(a,i).includes(n))return []
 const options=[]
 for(const [k,u] of units.entries()){
  if(!u.includes(i))continue
  const rest=u.filter(j=>j!==i&&!a[j])
  if(!rest.length)options.push({k,kind:'last',e:u.filter(j=>j!==i)})
  else if(rest.every(j=>peers[j].some(z=>a[z]===n)))
   options.push({k,kind:'hidden',e:[...new Set(rest.map(j=>peers[j].find(z=>a[z]===n)))]})
 }
 if(candidates(a,i).length===1)options.push({kind:'single',e:digits.filter(d=>d!==n).map(d=>peers[i].find(j=>a[j]===d))})
 return options
}
const names=['补齐最后一格','观察交叉限制','找宫内唯一位置','自己选观察区','独立完成整盘']
export function steps({data,save,modal,grid,play,profile}){
 const state=data.steps65??={index:0}
 const commit=()=>save(false,true)
 const pause=()=>location.assign('./')
 function finish(){
  const j=state.index
  state.index++
  delete state.a
  state.stars??=[]
  state.stars[j]=!state.help
  state.help=false;state.proved=false
  if(state.index===5)state.done=true
  commit()
  const report=state.stars[j]?'这盘没有求助，试着说说第一步的依据。':'这盘已完成。下一盘先自己找一步。'
  modal('✓ '+names[j],'<div class="mentorNote">'+report+'<p>过渡训练 '+(j+1)+' / 5　独立完成 '+state.stars.filter(Boolean).length+' 盘</p></div>',
   [...(j<4?[['下一盘 · '+names[j+1],render,true]]:[]),['进入远征',()=>{if(j<4){state.skipped=true;commit()}play()},j===4],['成长档案',profile],['保存并回首页',pause]])
 }
 function render(){
  if(state.index===5)return modal('五盘过渡训练已完成','<p>可以正式闯关，或再练一次。保留通关记录。</p>',[['进入远征',play,true],['再练五盘',()=>{state.index=0;state.stars=[];render()}],['成长档案',profile]])
  const j=state.index,a=state.a??=Array.from(foothills[j],Number)
  state.skipped=false;commit()
  let i=null,shown,confirm=false
  const left=()=>a.filter(n=>!n).length
  function pad(msg=''){
   const simple=j===0?'找一行、一列或一宫，只缺一个数就能填。':j===1?'看看同一个数还能放在哪，再用交叉的行或列排除。':j===2?'选一个宫，找只能放在一处的数字。':'任选空格。先找依据，再落笔。'
   modal('过渡 '+(j+1)+'/5 · '+names[j],'<div class="study step65"><strong>剩 '+left()+' 格　'+(i==null?simple:place(i)+' 能确定填几？')+'</strong>'+grid(a,i,[],[])+'<div class="choices64" style="--choices:9">'+digits.map(n=>'<button data-put="'+n+'">'+n+'</button>').join('')+'</div><div role="status" class="explain64">'+msg+'</div></div>',[
    ['给我一个观察方向',help],['保存并回首页',pause],['跳过，进入远征',()=>{state.skipped=true;commit();play()}]])
   for(const b of document.querySelectorAll('.step65 [data-square]')){
    const k=+b.dataset.square
    if(shown?.includes(k))b.classList.add('scope')
    b.onclick=()=>{if(!a[k]){i=k;pad()}}
   }
   for(const b of document.querySelectorAll('[data-put]'))b.onclick=()=>put(+b.dataset.put)
  }
  function help(){
   const m=forced(a,a.map((v,k)=>v?[]:candidates(a,k)))
   state.help=true;commit()
   const r=reasons(a,m.i,m.n)[0]
   shown=r.k==null?peers[m.i]:units[r.k]
   if(confirm){i=m.i;pad('试试 '+m.n+'。'+(r.kind==='hidden'?'找拦住其他空格的同数。':'检查周围已知的八种数字。'));return}
   confirm=true
   pad(r.kind==='last'?'蓝区只差一格。':r.kind==='hidden'?'蓝区哪里能放 '+m.n+'？':'合并蓝区内的数字，看看缺哪种。')
  }
  function put(n){
   if(i==null)return pad('先点空格，再选数字。')
   const opts=reasons(a,i,n)
   if(!opts.length){
    state.help=true;commit()
    const clash=peers[i].find(z=>a[z]===n)
    return pad(clash!=null?place(clash)+' 已有 '+n+'。':'仅凭这一步还不能确定。先换一格，或请求观察方向。')
   }
   const r=opts.find(v=>v.kind==='hidden'&&(j!==2||v.k>=18))||opts[0]
   if(j&&!state.proved&&!opts.some(v=>v.kind==='last')&&(r.kind==='hidden'||j>=3)){
    const hit=new Set()
    function proof(msg=''){
     const hidden=r.kind==='hidden'
     modal('说明这一步','<section class="study step65 proof65"><strong>'+place(i)+' 填 '+n+'。'+(hidden?'点出挡住'+house(r.k)+'其余空格的同数。':'选出八种不同的相关数字。')+'</strong>'+grid(a,i,[...hit],[])+'<div class="explain64" role="status">'+msg+'</div></section>',[
      ['验证依据',()=>{
       const m=evidenceFor(a,i,n,false,[...hit],r.kind,r.k)
       if(!m){state.help=true;commit();return proof(hidden?'检查蓝区每个其他空格，哪一个还没有被同数挡住？':'只选相关数字，八种各选一次。')}
       state.proved=true;apply()
      },true],['看一次示范',()=>{state.help=true;commit();hit.clear();r.e.forEach(x=>hit.add(x));proof('看蓝框里的依据。换一盘再独立试。')}],['返回选格',()=>pad()]])
     for(const b of document.querySelectorAll('.step65 [data-square]')){
      const k=+b.dataset.square
      if(hidden&&units[r.k].includes(k))b.classList.add('scope')
      if(a[k])b.onclick=()=>{if(hit.has(k))hit.delete(k);else hit.add(k);proof('已选 '+hit.size+' 格')}
     }
    }
    return proof()
   }
   function apply(){
    a[i]=n
    if(!left())return finish()
    render()
   }
   apply()
  }
  pad()
 }
 render()
}
