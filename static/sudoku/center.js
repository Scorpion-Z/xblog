import {read,key} from './progress.js?v=6.6'
import {startSync,labels} from './sync.js?v=6.6'
import {player} from './identity.js'
import {suggest,localDay} from './logic66.js'
import {stages,subjects} from './mentor.js'
const $=id=>document.getElementById(id)
function node(parent,tag,text,href){
 const e=document.createElement(tag)
 e.textContent=text
 if(href)e.href=href
 parent.append(e)
 return e
}
let selected=localDay()
function show(){
 const d=read(key)||{}
 const {m,kind,why,due}=suggest(d)
 const days=d.study66?.days||{}
 const cutoff=new Date();cutoff.setDate(cutoff.getDate()-89)
 const recent=Object.keys(days).filter(t=>t>=localDay(cutoff)&&t<=localDay()).map(t=>days[t])
 const solved=recent.reduce((s,v)=>s+v.solved,0)
 const solo=recent.reduce((s,v)=>s+v.solo,0)
 $('rank').textContent=m.title
 $('counts').textContent=m.cleared+'/90 关 · '+(d.coins||0)+' 金币'
 $('verified').textContent=m.verified
 $('retained').textContent=m.retained
 $('solo').textContent=solved?Math.round(100*solo/solved)+'%':'—'
 $('next').textContent=m.task.mode==='camp'?'先学会检查一行、一列和一个宫。每个区域里的数字都不能重复。':m.task.reason+'。'+(m.task.reason!==m.next?'目标 · '+m.next:'')
 $('goal').textContent=m.task.label+' ›'
 $('review').textContent=due?'错题本 · '+due+' 道待巩固 ›':'错题本与复盘 ›'
 const skill=d.study66?.skills?.[kind]
 const ready=skill?.passed&&!skill.retry&&!d.reasoning?.[kind]?.proofs?.length
 $('reason').textContent=ready?'两种情况都判断对了。去陌生棋盘试一次，自己找出依据。':why+'。'
 $('contrast').href='play.html#'+(ready?'prove/':'judge/')+kind
 $('contrast').textContent=subjects[kind]+(ready?' · 新盘举证 ›':' · 对照练习 ›')
 $('route').replaceChildren()
 m.checks.forEach(([ok,desc],i)=>{
  const p=node($('route'),'p',(ok?'✓ ':m.missing===i?'◆ ':'○ ')+stages[i]+' · '+desc)
  p.className=ok?'passed':m.missing===i?'now':''
 })
 $('skills').replaceChildren()
 for(const [k,name] of Object.entries(subjects)){
  const row=node($('skills'),'div','')
  row.className='skillRow'
  node(row,'a',name,'play.html#judge/'+k)
  const r=d.reasoning?.[k],j=d.study66?.skills?.[k]
  const stage=r?.week?'跨日通过':r?.next<=Date.now()?'到期复测':r?.next?new Date(r.next).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})+' 复测':j?.passed?'待实战举证':r?.proofs?.length?'已有举证':'待练习'
  node(row,'span',j?.retry?'判断需补练':stage)
  node(row,'a','新题 ›','play.html#prove/'+k).setAttribute('aria-label',name+'新题举证')
 }
 const days7=Array.from({length:7},(_,i)=>{const day=new Date();day.setDate(day.getDate()+i-6);return localDay(day)})
 if(!days7.includes(selected))selected=days7[6]
 const total=t=>(days[t]?.solved||0)+(days[t]?.decisions||0)
 const max=Math.max(1,...days7.map(total))
 $('bars').replaceChildren()
 for(const t of days7){
  const button=node($('bars'),'button',total(t))
  button.setAttribute('aria-pressed',String(t===selected))
  node(button,'i','').style.height=Math.max(2,42*total(t)/max)+'px'
  node(button,'span',t===days7[6]?'今天':+t.slice(-2)+'日')
  button.onclick=()=>{selected=t;show();$('bars').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 }
 const v=days[selected]
 $('detail66').textContent=selected.slice(5)+' · '+(v?'完成 '+v.solved+' 盘，独立 '+v.solo+' 盘，用时 '+Math.round(v.minutes)+' 分钟。判断和依据都正确 '+v.correct+'/'+v.decisions+' 题。':'还没有完盘或判断练习记录。')
 $('totals').textContent='近 90 天 · 完盘 '+solved+' 盘，其中独立完成 '+solo+' 盘。'
}
show()
window.addEventListener('progress-updated',show)
window.addEventListener('storage',show)
window.addEventListener('pageshow',show)
startSync(state=>{
 $('cloud').textContent=state==='local'?'登录 / 注册 ›':labels[state][0]
 $('cloud').href=!player&&state!=='local'?'sync.html':'account.html'
})
