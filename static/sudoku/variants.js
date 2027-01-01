import {lang,words} from './global.js'
import {translate} from './locales.js'
const tr=text=>translate(text,lang)
function conclusion(m){
 const cell=tr(where(m.i))
 return words('因此'+cell+'可填 '+m.n+'。','So '+cell+' can take '+m.n+'.','したがって'+cell+'に'+m.n+'が入ります。')
}
import {cells,digits,peers,row,col} from './engine.js'
import {lessons,example,generate,types,where,candidatesFor,step} from './variant-engine.js'
import {connect,tiers,time,escapeText as esc} from './platform.js?v=6.5.1'
const $=id=>document.getElementById(id)
const store=await connect()
const data=store.data||{level:0,games:{},best:[]}
const book=data.variants??={runs:{},history:[],wins:{}}
const save=()=>{try{store.save(JSON.stringify(data))}catch{$('sync').textContent='存储空间不足'}}
const icons=[
 '<path d="M5 6H48V25H26V47H5Z" stroke-dasharray="4 3"/><text x="10" y="21">12</text>',
 '<path d="M5 5L47 47M5 47L47 5"/><circle cx="26" cy="26" r="6"/>',
 '<path d="M11 40H39V9" stroke-width="8"/><circle cx="11" cy="40" r="9"/>'
]
$('types').innerHTML=Object.entries(types).map(([key,[name]],i)=>`<button data-type="${key}"><svg viewBox="0 0 52 52">${icons[i]}</svg><span>${name}<small>${['分笼求和','双线交汇','逐格递增'][i]}</small></span></button>`).join('')
$('tier').innerHTML=tiers.map((n,i)=>`<option value="${i}">${n}</option>`).join('')
$('keys').innerHTML=digits.map(n=>`<button>${n}</button>`).join('')
const buttons=cells.map(i=>{
 const b=document.createElement('button')
 b.onclick=()=>select(i)
 $('cells').append(b)
 return b
})
let lab,g,selected,brush=0,pen=false,hint,follow=false,review,msg='',auto=false
const current=()=>review?.game||g
const board=()=>review?.event.a||g.a
const key=(kind,tier)=>kind+'-'+tier
function reset(){
 review=null;hint=null;brush=0;pen=false;follow=false;msg=''
 selected=g.a.indexOf(0)
}
function run(p,a=p.given.slice()){
 return {p,a,marks:Array(81).fill(0),excluded:Array(81).fill(0),seconds:0,events:[],undo:[],seen:[],errors:0}
}
function open(kind,tier,fresh=false){
 lab=null
 const id=key(kind,tier)
 if(!book.runs[id]||fresh){
  let p
  try{p=generate(kind,tier)}catch(e){$('reason').textContent=e.message;if(g)$('tier').value=g.p.tier;return}
  book.runs[id]=run(p)
 }
 book.active=id;g=book.runs[id]
 reset();save();render()
}
function drawArt(p){
 const x=i=>col(i)*100+50,y=i=>row(i)*100+50
 $('art').innerHTML=p.groups.map(({path,total})=>{
  const i=path[0]
  if(total){
   const edges=path.map(t=>{
    const l=col(t)>0&&path.includes(t-1),r=col(t)<8&&path.includes(t+1),u=path.includes(t-9),d=path.includes(t+9)
    const a=l?0:6,b=r?100:94,c=u?0:6,e=d?100:94
    const line=(x,y,X,Y)=>`M${x} ${y}L${X} ${Y}`
    const border=[!l&&line(a,c,a,e),!r&&line(b,c,b,e),!u&&line(a,c,b,c),!d&&line(a,e,b,e)].filter(Boolean).join('')
    return `<path transform="translate(${x(t)-50} ${y(t)-50})" d="${border}"/>`
   }).join('')
   return `<g class="cage">${edges}<text x="${x(i)-39}" y="${y(i)-19}">${Number(total)}</text></g>`
  }
  return `<g class="${esc(p.kind)}"><polyline points="${path.map(j=>x(j)+','+y(j)).join(' ')}"/>${p.kind==='thermo'?`<circle cx="${x(i)}" cy="${y(i)}" r="35"/>`:''}</g>`
 }).join('')
}
function inspect(p,a,i){
 const groups=p.groups.filter(g=>g.path.includes(i))
 if(i<0)return ''
 const label=where(i)+' · '
 if(!groups.length)return label+'按行、列和九宫格规则检查候选。'
 if(p.kind==='diagonal')return label+(groups.length===2?'中心格要同时检查两条对角线。':'同一条对角线上的数字不能重复。')
 const {path,total}=groups[0]
 if(!total){
  const j=path.indexOf(i)
  return label+`从球泡起第 ${j+1} / ${path.length} 格，基础范围 ${j+1}～${10-path.length+j}。沿线严格递增。`
 }
 const left=path.filter(j=>!a[j]).length
 return label+`笼和 ${total}，剩 ${left} 格，剩余和 ${total-path.reduce((s,j)=>s+a[j],0)}。同笼不能重复。`
}
const combined=(game,i,opts)=>opts.filter(n=>auto?!(game.excluded[i]&(1<<n)):game.marks[i]&(1<<n))
function render(){
 const game=current(),{p}=game,a=board(),done=!!g.done,locked=done||!!review
 const opts=candidatesFor(p,a),move=review?.proof||hint?.move
 const focus=review?.event.i??(hint?(hint.page?move.i:-1):selected)
 const area=move?.area||p.groups.filter(z=>z.path.includes(focus)).flatMap(z=>z.path)
 $('name').textContent=types[p.kind][0]
 $('tier').value=p.tier
 $('clock').textContent=time(game.seconds*1000)
 $('lab').hidden=!lab
 $('new').hidden=!!lab
 $('tier').hidden=!!lab
 $('new').disabled=!!review
 $('tier').disabled=!!review
 for(const b of $('types').children)b.setAttribute('aria-pressed',b.dataset.type===p.kind)
 $('board').className=p.kind
 drawArt(p)
 const sumCells=new Set(p.groups.filter(g=>g.total).map(g=>g.path[0]))
 for(const i of cells){
  const b=buttons[i],n=a[i],marks=review?opts[i]:combined(game,i,opts[i])
  const same=!hint&&!review&&n&&(n===brush||!brush&&n===a[focus])
  b.className=[i===focus?'focus':area.includes(i)?'area':same?'same':!move&&peers[focus]?.includes(i)?'peer':'',p.given[i]?'given':'',sumCells.has(i)?'label':''].join(' ')
  b.innerHTML=n?String(Number(n)):marks.length?`<span>${digits.map(d=>`<i class="${brush===d?'mark':''}">${marks.includes(d)?d:''}</i>`).join('')}</span>`:''
  b.tabIndex=i===(focus>=0?focus:0)?0:-1
  b.setAttribute('aria-label',where(i)+(n?' 数字 '+n:' 候选 '+marks.join('、'))+' '+inspect(p,a,i))
 }
 for(const id of ['pen','auto','undo','erase','hint','follow'])$(id).disabled=locked
 $('undo').disabled=locked||!g.undo.length
 $('pen').setAttribute('aria-pressed',pen)
 $('auto').setAttribute('aria-pressed',auto)
 $('follow').setAttribute('aria-pressed',follow)
 $('follow').textContent=follow?'停止教学':'连续教学'
 for(const [i,b] of [...$('keys').children].entries()){
  b.disabled=locked
  b.setAttribute('aria-pressed',brush===i+1)
 }
 $('lesson').hidden=!hint
 $('hint').textContent=hint?(hint.page===2?'填写':'继续'):'提示'
 $('replay').hidden=!review
 $('follow').hidden=locked||!!lab
 const title=$('title'),reason=$('reason')
 if(review){
  const {event:e,idx,proof}=review
  title.textContent=`推理复盘 · ${idx+1} / ${game.events.length}`
  const action=tr(e.wrong?'误填':e.erase?'擦除':'填入')
  const proofText=proof?[tr(proof.tech),tr(proof.why),tr(proof.detail),conclusion(proof)].join(' '):tr('此处没有识别到直接推理依据。')
  reason.textContent=`${tr(where(e.i))} · ${action} ${e.n} · ${e.wrong?(e.ink?words('误填后已修正。','Corrected later.','修正済み。'):tr('本次尝试未写入棋盘。')):''}${e.erase?tr('回到此前的局面。'):proofText}`
  $('jump').value=idx
  $('before').disabled=idx===0
  $('after').disabled=idx===game.events.length-1
 }else if(lab&&done){
  title.textContent='例题通过 · '+lab.move.tech
  reason.textContent=tr(lab.move.detail)+' '+conclusion(lab.move)
 }else if(done){
  title.textContent='通关成功！'
  reason.textContent='全部 81 格均满足规则。回看关键步骤，或换题再次挑战。'
 }else if(hint){
  title.textContent=move.tech+' · '+(hint.page+1)+' / 3'
  reason.textContent=[move.why.replaceAll('金格','这个区域的空格'),tr(where(move.i))+' · '+tr(move.detail),`${where(move.i)} 可以填 ${move.n}。请亲自填入，完成验证。`][hint.page]
  $('prev').disabled=hint.page===0
  $('next').textContent=['定位分析','查看结论','自己填写'][hint.page]
 }else{
  title.textContent=pen?'辅助标记':'推理向导'
  reason.textContent=msg||(pen?brush?`连续点击空格标记 ${brush}，再点一次取消。`:'先选择数字，再连续点击要标记的空格。':inspect(p,a,selected))
 }
 if(msg&&hint)reason.textContent=msg
 const [,rule,...tips]=types[p.kind]
 $('rule').textContent=rule
 $('tips').innerHTML=tips.map((t,i)=>`<p><b>${i?'进阶':'入门'}</b>　${t}</p>`).join('')
 $('practice').innerHTML=lessons[p.kind].map(t=>`<button data-tech="${t}">练习 · ${t}</button>`).join('')
 $('stats').hidden=!!lab
 renderStats(game,a)
}
function renderStats(game,a){
 const stats=$('stats'),left=a.filter(n=>!n).length
 stats.innerHTML=`<div class="line"><h2>${review?'当时的棋盘':'本局进度'}</h2><strong>剩余 ${left} 格</strong></div><progress max="81" value="${81-left}"></progress><div class="line">${game.done?'<span>错答 '+Number(game.errors)+'</span>':''}<span>提示 ${game.seen.length} 格</span><span>本档通关 ${Number(book.wins[key(game.p.kind,game.p.tier)]||0)} 次</span></div>`
 if(game.done&&!lab){
  const counts=new Map()
  for(const e of game.events)if(!e.wrong&&!e.erase&&!e.undone){
   const r=counts.get(e.tech)||[0,0,0]
   r[e.help?2:e.retry?1:0]++
   counts.set(e.tech,r)
  }
  stats.innerHTML+=`<p>推理记录 · 一次通过 / 重试 / 提示</p>`+[...counts].map(([tech,r])=>`<div class="line"><b>${esc(tech)}</b><span>${r.join(' / ')}</span></div>`).join('')+'<button id="watch" class="primary">逐步复盘</button>'
  $('watch').onclick=()=>{replay(game,0);$('game').scrollIntoView({block:'start'})}
 }
 $('history').innerHTML=book.history.map((r,i)=>`<button data-index="${i}">${types[r.p.kind][0]} · ${tiers[r.p.tier]}　${time(r.seconds*1000)}　›</button>`).join('')||'<p>通关后可回看最近 10 局。</p>'
}
function replay(game,idx){
 const event=game.events[idx]
 const proof=event.erase?null:step(game.p,event.a,undefined,event.i)
 review={game,idx,event,proof:proof?.i===event.i?proof:null}
 hint=null;follow=false
 $('jump').innerHTML=game.events.map((e,i)=>`<option value="${i}">${i+1} · ${e.wrong?'错答':e.erase?'擦除':e.undone?'已撤销':e.help?'提示':e.retry?'重试':'自主'} · ${esc(e.tech)}</option>`).join('')
 render()
}
function guide(){
 const wrong=g.a.findIndex((d,i)=>d&&d!==g.p.answer[i])
 if(wrong>=0){
  selected=wrong;hint=null;follow=false
  if(!g.seen.includes(wrong))g.seen.push(wrong)
  msg=words('请先复查选中的数字。','Review this entry first.','選択した数字を確認してください。')
  save();render();return
 }
 const move=lab?.move||step(g.p,g.a)
 if(!move)return
 if(!g.seen.includes(move.i))g.seen.push(move.i)
 hint={move,page:0};brush=0;pen=false;msg=''
 save();render()
}
function select(i){
 if(review||g.done)return
 selected=i;msg=''
 if(brush&&!g.a[i]){
  if(!candidatesFor(g.p,g.a)[i].includes(brush))msg='这个候选已经被规则排除。'
  else{
   const layer=auto?'excluded':'marks'
   remember(i)
   g[layer][i]^=1<<brush
   save()
  }
 }
 if(hint&&i!==hint.move.i){hint=null;follow=false}
 else if(hint)hint.page=Math.max(1,hint.page)
 render()
}
function remember(i){
 g.undo.push([i,g.a[i],g.marks[i],g.excluded[i]])
 if(g.undo.length>150)g.undo.shift()
}
function enter(n){
 if(review||g.done)return
 msg=''
 if(pen){brush=brush===n?0:n;render();return}
 const i=hint&&hint.page?hint.move.i:selected
 if(hint&&!hint.page){msg='先点「定位分析」，或在棋盘上选出你找到的位置。';render();return}
 if(i<0||g.p.given[i]||lab&&g.a[i]){msg='请先选择一个空格。';render();return}
 if(lab&&lab.move.i!==i){msg='请先点选例题目标 '+where(lab.move.i)+'。';render();return}
 if(g.a[i]===n)return
 const before=g.a.slice()
 before[i]=0
 const consistent=before.every((d,j)=>!d||d===g.p.answer[j])
 const m=lab?.move||(consistent&&step(g.p,before,undefined,i)),wrong=g.p.answer[i]!==n
 const tech=m?.i===i?m.tech:'其他推理'
 g.events.push({a:before,i,n,wrong,ink:!lab,tech,help:g.seen.includes(i),retry:g.events.some(e=>e.i===i&&e.wrong)})
 if(!lab){
  remember(i)
  if(wrong)g.errors++
  g.a[i]=n;selected=i;hint=null
  if(!g.a.includes(0)){
   if(g.a.some((d,j)=>d!==g.p.answer[j]))msg=words('已填满，请复查或点提示。','Full grid. Check entries or use Hint.','全マスを見直すかヒントを使用。')
   else{
    g.done=true;follow=false
    const id=key(g.p.kind,g.p.tier)
    book.wins[id]=(book.wins[id]||0)+1
    book.history.unshift(g);book.history.length=Math.min(book.history.length,10)
   }
  }else if(follow)return guide()
 }else if(wrong){
  g.errors++
  msg=candidatesFor(g.p,g.a)[i].includes(n)?'这个数会在后续推理中产生矛盾，请换个思路。':'这个数与已知条件冲突，请检查行、列、宫和变体规则。'
 }else{
  remember(i)
  g.a[i]=n;selected=i;hint=null
  g.done=true
 }
 save();render()
}
function edit(undo){
 if(g.done||review)return
 if(undo&&!g.undo.length)return
 const [i,n,m,x]=undo?g.undo.pop():[selected,0,0,0]
 if(i<0||g.p.given[i])return
 if(!undo)remember(i)
 if(g.a[i]!==n){
  if(!n){
   const previous=g.events.findLast(e=>e.i===i&&!e.wrong&&!e.erase&&!e.undone)
   if(previous)previous.undone=true
  }
  g.events.push({a:g.a.slice(),i,n:n||g.a[i],tech:n?'恢复填数':'擦除数字',erase:!n,help:g.seen.includes(i)})
 }
 g.a[i]=n;g.marks[i]=m;g.excluded[i]=x;selected=i;hint=null;follow=false;msg=''
 save();render()
}
function startExample(tech){
 const kind=current().p.kind
 let task
 try{task=example(kind,tech)}catch(e){$('reason').textContent=e.message;return}
 lab=task
 g=run(task.p,task.a)
 reset()
 selected=task.move.i
 $('labName').textContent=tech
 hint={move:task.move,page:1}
 render()
 $('game').scrollIntoView({block:'start'})
}
$('practice').onclick=e=>{if(e.target.tagName==='BUTTON')startExample(e.target.dataset.tech)}
$('again').onclick=()=>startExample(lab.move.tech)
$('return').onclick=()=>{lab=null;g=book.runs[book.active];reset();render()}
$('types').onclick=e=>{
 const kind=e.target.closest('button')?.dataset.type
 if(kind)open(kind,book.runs[book.active].p.tier)
}
$('tier').onchange=e=>{e.target.blur();open(g.p.kind,+e.target.value)}
$('new').onclick=()=>{
 if(!g.done&&(g.events.length||g.undo.length))$('confirm').showModal()
 else open(g.p.kind,g.p.tier,true)
}
$('confirm').onclose=()=>{if($('confirm').returnValue==='yes')open(g.p.kind,g.p.tier,true);$('confirm').returnValue=''}
$('keys').onclick=e=>{if(e.target.tagName==='BUTTON')enter(+e.target.textContent)}
$('pen').onclick=()=>{pen=!pen;brush=0;hint=null;follow=false;msg='';render()}
$('auto').onclick=()=>{auto=!auto;msg='';render()}
$('undo').onclick=()=>edit(true)
$('erase').onclick=()=>edit(false)
$('hint').onclick=()=>{if(hint)$('next').click();else guide()}
$('follow').onclick=()=>{follow=!follow;if(follow)guide();else{hint=null;render()}}
$('prev').onclick=()=>{msg='';hint.page--;render()}
$('next').onclick=()=>{
 msg=''
 if(hint.page===2){selected=hint.move.i;hint=null}else hint.page++
 render()
}
$('quit').onclick=()=>{follow=false;hint=null;msg='';render()}
$('history').onclick=e=>{
 if(e.target.dataset.index==null)return
 lab=null;g=book.runs[book.active]
 replay(book.history[e.target.dataset.index],0)
 $('game').scrollIntoView({block:'start'})
}
$('jump').onchange=e=>replay(review.game,+e.target.value)
$('before').onclick=()=>replay(review.game,review.idx-1)
$('after').onclick=()=>replay(review.game,review.idx+1)
$('close').onclick=()=>{reset();render()}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||review||g.done||$('confirm').open||e.target.tagName==='SELECT')return
 if(e.key.startsWith('Arrow')){
  e.preventDefault()
  const next=selected+({ArrowLeft:-1,ArrowRight:1,ArrowDown:9,ArrowUp:-9}[e.key]||0)
  if(buttons[next]){selected=next;hint=null;render();buttons[next].focus()}
  return
 }
 if(/^[1-9]$/.test(e.key))enter(+e.key)
 if(['Backspace','Delete'].includes(e.key))edit(false)
 if(e.key==='Escape')$('quit').click()
})
setInterval(()=>{if(!review&&!g.done&&!document.hidden&&!$('confirm').open)$('clock').textContent=time(++g.seconds*1000)},1000)
const active=book.runs[book.active]?.p
const route=location.hash.slice(1)
if(['killer','diagonal'].includes(route))open(route,0)
else open(active?.kind||'killer',active?.tier||0)
