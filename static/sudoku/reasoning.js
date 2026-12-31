import {feedback65} from './observer.js'
import {digits,units,peers,candidates} from './engine.js'
import {techniques,verifyMove,place,frames} from './tutor.js'
import {warmup,primer} from './warmup.js'

const $=s=>document.querySelector(s)
const route=[
 [3,'规则与补缺',['last']],
 [6,'先扫宫，再扫行列',['hidden']],
 [10,'行列与手写标记',['hidden','single']],
 [15,'在行列宫找唯一位置',['single']],
 [20,'唯一候选与标记',['last','hidden','single']],
 [25,'学会只删不填',['point','claim']],
 [30,'显性与隐性数对',['pair']],
 [35,'三数组与过渡实战',['triple']],
 [40,'矩形和双翼',['fish','wing']],
 [45,'链式推理与反证',['trial']],
 [50,'综合独立推理',['claim','pair','triple','fish','wing','trial']],
 [90,'九域实战',['fish','wing']]
]
export function segment(level){
 const [end,title,keys]=route.find(([end])=>level<end)||route.at(-1)
 return {end,title,keys}
}
export function rulesDemo(modal,stage=0){
 const [name,ask,answer]=[
  ['行','横着看。这一行还能再放一个 2 吗？',false],
  ['列','竖着看。1 到 9 各出现一次，空格能填 7 吗？',true],
  ['宫','粗框里的九格叫一宫。这里还能再填一个 6 吗？',false]
 ][stage]
 const list=[[8,2,1,7,0,3,6,9,5],[6,8,5,0,2,4,1,9,3],[2,0,4,1,9,5,7,6,8]][stage]
 modal('30 秒学规则 · '+(stage+1)+'/3','<div class="study"><div class="ruleDemo rule'+stage+'">'+list.map(n=>'<b>'+(n||'？')+'</b>').join('')+'</div><p>'+ask+'</p><p class="studyTrace" id="ruleResult" role="status">行、列、宫都要填齐 1 到 9，每个数只出现一次。</p></div>',
  [[ '可以',()=>judge(true)],['不可以',()=>judge(false)],['跳过，回棋盘']])
 function judge(v){
  if(v!==answer){rulesDemo(modal,stage);$('#ruleResult').textContent=['这行第 2 格已有 2，同一行不能重复。','这一列只有 7 没出现。','下排中间已有 6，一宫内不能重复。'][stage];return}
  if(stage<2)return rulesDemo(modal,stage+1)
  modal('规则学会了，试试第一格','<p>蓝色区域是观察范围，金框是目标，绿色标出依据。大数字是落笔，小数字只是可能性。入门四步会帮你纠错。自主解题时可主动求助，填满后统一验盘。</p>',[['自己试试',null,true],['练习小数字',()=>primer(modal)]])
 }
}
const examples={
 last:['这一行只空一格，已经有 1 到 8，能填 9 吗？','这一行还空两格，缺 3 和 8。能直接把 3 填在左边吗？'],
 single:['同行、同列、同宫合起来已出现 1 到 8，能确定填 9 吗？','一格还可以填 2 和 5，仅凭这点能确定填 5 吗？'],
 hidden:['宫里有三个空格，两个所在列已有 7。能在第三格放 7 吗？','宫里还剩两格都能放 7，可以任选一格吗？'],
 pair:['同行两格都只有 2 和 7。该行第三格能删掉 2 吗？','一格是 2、7，另一格还有 9。能从同行其他格删掉 7 吗？'],
 triple:['同行三格分别为 12、23、13，其他格可以删 3 吗？','同行三格分别为 12、23、14，能从本行其他格删 1 吗？'],
 trial:['假设后每一步都是必然推论，最后一格无数可放。可以撤销假设并排除它吗？','假设后找不到下一步，可以把卡住当成矛盾吗？']
}
// Only successful evidence on a different puzzle can advance spaced recall.
const day=86400000
export function saveProof(data,kind,proof){
 const info=(data.reasoning??={})[kind]??={}
 if(info.proofs?.some(p=>p.a===proof.a)||info.checkpoints?.includes(proof.a))return
 // A different partial position of the same board is not a fresh test.
 if(proof.source==='board'&&info.first&&info.next<=proof.at)return
 if(!info.first||info.next<=proof.at)(info.checkpoints??=[]).push(proof.a)
 info.proofs=[...(info.proofs||[]).slice(-11),proof]
 if(proof.blind){
  const grids=data.blindGrids??=[]
  if(grids.length<5&&!grids.includes(proof.a))grids.push(proof.a)
 }
 if(!info.first){
  info.first=proof.at;info.next=proof.at+day
 }else if(info.next&&proof.at>=info.next){
  if(!info.day){info.day=proof.at;info.next=Math.max(info.first+7*day,proof.at+day)}
  else{info.week=proof.at;delete info.next}
 }
}
export function routeMap(level,links){
 const {modal,practice,train,mix,preview,board,data,save}=links
 const {title,keys,end}=segment(level)
 function open(k){
  const [label,tip]=techniques[k],info=data.reasoning?.[k]
  const proof=info?.proofs||[]
  const tier={last:0,single:0,hidden:1,point:2,claim:2,pair:2,triple:2,fish:3,wing:3,trial:4}[k]
  const full=Object.values(data.certificates||{}).some(v=>v.tier>=tier)
  const status=info?.week?'该技巧跨日复测已通过':info?.next?(info.next<=Date.now()?'现在可以复测':'新题复测 '+new Date(info.next).toLocaleDateString()):'首次证明后安排次日和满七天复测'
  modal(label+' · 五阶段','<p>'+tip+'</p><p>已提交有效依据 '+proof.length+' 次。独立题允许其他有效解法，按实际证明的技巧记录。整盘成绩单独记录。</p><p>'+status+'。</p>',[
   ['① 认识 · 看例子',()=>examples[k]?train(k,0):warmup(k,modal,()=>open(k))],
   ['② 理解 · 判断条件'+(info?.concept?' ✓':''),()=>examples[k]?quiz(k):warmup(k,modal,()=>{understood(k);open(k)})],
   ['③ 跟练 · 少一点提示',()=>train(k,1)],
   ['④ 独立 · 自选一步并点出依据',()=>mix(k)],
   ['⑤ 精通 · '+(info?.week&&proof.length?'跨日证明 ✓':info?.day?'等待七日复测':proof.length?'换盘复测':'先证明一步'),()=>mix(k)],
   ['整盘 · '+['入门','初级','进阶','高手','大师'][tier]+'新盘认证'+(full?' ✓':''),()=>links.exam(tier)],['回到阶段路线',()=>routeMap(level,links)]])
 }
 function understood(k){
  const r=(data.reasoning??={})[k]??={}
  r.concept=true;save()
 }
 function quiz(k){
  const yesFirst=Math.random()<.5
  const order=yesFirst?[0,1]:[1,0]
  function ask(ix){
   modal(techniques[k][0]+' · 判断 '+(ix+1)+'/2','<p>'+examples[k][order[ix]]+'</p>',[true,false].map(v=>[v?'可以':'依据不足',()=>{
    const ok=v===(order[ix]===0)
    if(ok&&ix===1)understood(k)
    modal(ok?'判断成立':'还缺一个条件','<p>'+examples[k][order[ix]]+'</p><p>'+techniques[k][1]+(k==='trial'?' 卡住时先换方向。只有出现空格无候选或某个数无处可放，才能撤销假设并排除。':'')+'</p>',[[ok?ix?'跟练新题':'下一题':'重新判断',()=>ok?ix?train(k,1):ask(1):ask(ix),true],['返回',()=>open(k)]])
   }]))
  }
  ask(0)
 }
 const bridge=end===35
 const items=bridge?['claim','pair','triple','trial']:keys
 const first=route.findIndex(([n])=>n===end)
 const titles=route.map(([to,label],i)=>'<button data-route="'+i+'" '+(first===i?'aria-current="step"':'')+'>'+(i?route[i-1][0]+1:1)+'–'+to+' '+label+'</button>').join('')
 const skill=k=>[techniques[k][0]+' · 五阶段',()=>open(k)]
 const extras=bridge?[
  ['先看区块 · 练删数',()=>warmup('claim',modal,()=>train('claim',1)),true],
  ['过渡盘 A · 只需区块和基础法',()=>board(0)],
  ['过渡盘 B · 显性数对和基础法',()=>board(8)],
  ['反证沙盘 · 假设、推演、撤销、排除',()=>train('trial',0)]
 ]:[]
 if(end===3)extras.push(['30 秒规则演示',()=>rulesDemo(modal)])
 if(end===6)extras.push(['宫内排除',()=>practice('house')])
 if(end===10)extras.push(['练习标记',()=>primer(modal)],['行列排除',()=>practice('line')])
 if(end===25||end===30)extras.push(['实战短练 · 找依据、删数、填回',()=>links.shortLesson(end===25?'claim':'pair'),true])
 if(end===30)extras.push(['隐性数对 · 数对占位',()=>practice('pair')])
 if(end===45)extras.push(['XY-Chain · 链式排除',()=>preview('chain')])
 if(end===90)for(const k of ['fish','wing','chain','sword','jelly'])extras.push([k+' · 预练',()=>preview(k)])
 modal(bridge?'第 31 关前 · 过渡训练':title,'<div class="study"><p>'+(bridge?'先学删数，再用两盘验证。新题从三数组开始。旧存档保留原盘，可随时回主线。':'短练可选，原关卡和存档保留。')+'</p><details><summary>选择阶段 · 1–90 关</summary><div class="routeList">'+titles+'</div></details></div>',[...extras,...items.map(skill),['不指定技巧 · 混合盲测',()=>mix()],['返回主线',links.resume]])
 for(const b of document.querySelectorAll('[data-route]'))b.onclick=()=>links.pathway(route[+b.dataset.route][0]-1)
}
const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i))
export function evidenceFor(a,i,n,remove,selected,preferred,unit){
 const c=a.map((v,j)=>v?[]:candidates(a,j))
 if(!c[i]?.includes(n)||!selected.length)return
 if(remove){
  const kinds=['point','claim','pair','triple','fish','wing']
  if(kinds.includes(preferred))kinds.unshift(...kinds.splice(kinds.indexOf(preferred),1))
  for(const k of kinds){
   const m=verifyMove(a,i,n,true,k,c,pattern=>same(pattern,selected))
   if(m)return m
  }
  return
 }
 const single=selected.length===8&&selected.every(j=>a[j]&&peers[i].includes(j))&&new Set(selected.map(j=>a[j])).size===8
 if(single&&preferred==='single')return {kind:'single',i,n,c}
 for(const [k,u] of units.entries()){
  if(!u.includes(i)||unit!=null&&unit!==k)continue
  const others=u.filter(j=>j!==i&&!a[j])
  if(!others.length&&same(selected,u.filter(j=>j!==i)))return {kind:'last',k,i,n,c}
  if(others.length&&selected.every(j=>a[j]===n&&others.some(b=>peers[b].includes(j)))&&others.every(b=>selected.some(j=>peers[b].includes(j))))return {kind:'hidden',k,i,n,c}
 }
 if(single&&unit==null)return {kind:'single',i,n,c}
}
// A trial is checked against the actual last position in the temporary branch.
export function proveStep(a,x,modal,grid,finish){
 const {selected:i,digit:n,remove}=x
 let failures=0
 const picked=new Set()
 const notes=a.map((v,j)=>v?0:candidates(a,j).reduce((b,d)=>b|1<<d,0))
 const title=place(i)+(remove?' 排除 ':' 填入 ')+n
 function render(msg=''){
  modal('点格说明 · '+title,'<div class="study studyPlay proof65">'+grid(a,i,[...picked],notes)+'<section><p>'+(x.unit!=null?'点出区域外挡住其他空格的同数。':remove?'选出组成推理图形的所有依据格，不含排除格。':'点出挡住其余空格的同数，或选出八种已知数字，证明只差这一个数。')+'</p><p class="studyTrace" role="status">'+(msg||'已选 '+picked.size+' 格')+'</p></section></div>',
   [['验证依据',()=>{
    const move=evidenceFor(a,i,n,remove,[...picked],x.run?.proofOnly?x.run.plan[x.pos??0]:null,x.unit)
    if(move)return finish(move,[...picked])
    x.error=true
    const known=new Set([...picked].filter(j=>peers[i].includes(j)&&a[j]).map(j=>a[j])).size
    if(!remove&&known>=3)return render(feedback65(a,i,[...picked],++failures))
    render('依据还不能证明这一步。检查有无漏掉的位置或多选的格子。')
   },true],...(remove?[['用反证说明',trial]]:[]),['返回棋盘']])
  if(!remove&&new Set([...picked].map(j=>a[j])).size>=3){
   const note=feedback65(a,i,[...picked],failures)
   if(!msg)document.querySelector('.proof65 .studyTrace').textContent=note
  }
  for(const b of document.querySelectorAll('[data-square]'))b.onclick=()=>{
   const j=+b.dataset.square
   if(j===i)return
   if(picked.has(j))picked.delete(j);else picked.add(j)
   render();$('[data-square="'+j+'"]').focus({preventScroll:true})
  }
 }
 function trial(){
  const m=verifyMove(a,i,n,true,'trial')
  if(!m){x.error=true;return render('这项假设未能推出矛盾。卡住不等于矛盾。')}
  const steps=frames(a,m),last=steps.findLast(f=>f.trial)
  const end=last.c.map(list=>list.reduce((b,d)=>b|1<<d,0))
  const contradicts=ids=>ids.length===1?!last.board[ids[0]]&&!end[ids[0]]:
   units.some(u=>same(u,ids)&&digits.some(d=>u.every(j=>last.board[j]!==d&&!(end[j]&1<<d))))
  const chosen=new Set()
  function inspect(msg=''){
   modal('在副本中假设 '+place(i)+' = '+n,'<div class="study studyPlay">'+grid(last.board,null,[...chosen],end)+'<section><p>沿必然步骤推演后，点出一个无候选空格，或选齐缺少某数且无处放它的整行、列、宫。</p><p role="status">'+msg+'</p></section></div>',
    [['撤销假设，提交排除',()=>{
     if(contradicts([...chosen]))return finish(m,[...chosen])
     x.error=true;inspect('检查所有空格的候选和每个区域的缺数。')
    },true],['返回原盘',()=>render()]])
   for(const b of document.querySelectorAll('[data-square]'))b.onclick=()=>{
    const j=+b.dataset.square
    if(chosen.has(j))chosen.delete(j);else chosen.add(j)
    inspect();$('[data-square="'+j+'"]').focus({preventScroll:true})
   }
  }
  inspect()
 }
 render()
}
