// Each item is a playable position. Only the current item and the earned
// checkpoints are saved. Replaying the camp never rewinds campaign progress.
const lengths=[3,3,3,3,5,5,5,2,1]
const titles=['认识行','认识列','认识宫','找重复','补最后一格','交叉排除','扫宫','迷你数独','毕业盘']
const shuffle=xs=>{
 const a=xs.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const range=n=>Array.from({length:n},(_,i)=>i)
const pattern=size=>{
 const step=Math.sqrt(size),digits=shuffle(range(size).map(i=>i+1))
 return range(size*size).map(i=>{
  const r=Math.floor(i/size)
  return digits[(i%size+r*step+Math.floor(r/step))%size]
 })
}
export function makeItem(stage,q){
 if(stage<=4){
  const unit=stage<3?stage:q%3
  const a=shuffle(range(9).map(i=>i+1))
  const [i,j]=shuffle(range(9)),expected=a[i]
  if(stage===3)a[i]=a[j]
  else a[i]=0
  return {a,unit,i,j,expected}
 }
 if(stage<7){
  // Two blanks share a row. An outside clue forbids the digit in one column.
  const a=pattern(9),r=shuffle(range(9))[0],box=shuffle([0,3,6])[0]
  const [u,v]=shuffle([0,1,2])
  const i=9*r+box+u,j=9*r+(stage===6?box:(box+3)%9)+v
  const n=a[i],block=a.findIndex((x,k)=>x===n&&k%9===j%9)
  const counter=q===3
  a[i]=a[j]=0
  const same=k=>stage===5?Math.floor(k/9)===r:Math.floor(k/27)===Math.floor(i/27)&&Math.floor(k%9/3)===Math.floor(box/3)
  return {i,j,n,block,counter,area:range(81).filter(same),a:a.map((x,k)=>same(k)||(!counter&&k===block)?x:0)}
 }
 const size=stage===7?4:9,solution=pattern(size),a=solution.slice()
 const order=shuffle(range(size))
 for(let r=0;r<size;r++)a[size*r+order[r]]=0
 // Add a second gap in some rows. Its column still has a single after
 // filling the corresponding single-gap row.
 if(size===9||q)for(let r=0;r<size-1;r+=2)a[size*r+order[r+1]]=0
 return {a,size}
}
const $=s=>document.querySelector(s)
export function camp(data,modal,save,play,profile,steps){
 const c=data.camp64??={stage:0,q:0}
 const saveNow=()=>save(false,true)
 function skip(){
  c.skipped=true;data.direct64=true;saveNow();play()
 }
 function finish(){
  if(++c.q===lengths[c.stage]){
   c.q=0;c.stage++
   c.best=Math.max(c.best||0,c.stage)
  }
  delete c.item;saveNow()
  if(!c.q&&c.stage<9)return modal('✓ '+titles[c.stage-1]+' 过关','<div class="mentorNote">已完成 '+c.stage+' / 9 站。下一站，'+titles[c.stage]+'。</div>',[
   ['继续 · '+titles[c.stage],render,true],['查看成长档案',profile],['直接闯关',skip]])
  render()
 }
 function render(){
  if(c.stage===9){
   c.completed=true;saveNow()
   return modal('✦ 训练营毕业','<div class="mentorNote"><b>获得徽章 · 观察小骑士</b><p>你已完成两盘迷你数独和一盘九宫格。下一步，从 16 个空格练到 33 个，自己选位置、找依据。</p></div>',[
    ['五盘过渡训练 · 从 16 格开始',steps,true],['进入远征',skip],['我的成长档案',profile],['换题再练',()=>{c.stage=c.q=0;render()}]])
  }
  const s=c.stage,q=c.q
  const x=c.item??=makeItem(s,q)
  const {a,unit,i,j,n,area,size}=x
  saveNow()
  const name=['行','列','宫'][unit],span=['横着看，一排是行','竖着看，一排是列','粗框内的九格叫宫'][unit]
  const axis=s===5?'行':'宫'
  const fmt=k=>'第'+(Math.floor(k/9)+1)+'行第'+(k%9+1)+'列'
  let question,desc,choices=[],target=x.pick,sub=''
  if(s<=4){
   desc=s===3?'同一'+name+'不能出现两个相同的数。':span+'。1 到 9 各出现一次。'
   question=s===3?'点出两个重复数字。':s===4&&q===3?'假如再盖住一格，还能只靠这一'+name+'确定答案吗？':'金格缺几？点下面的大数字。'
   if(s===4&&q===3){choices=['能','不能'];a[j]=0}
   else if(s!==3){target=i;choices=range(9).map(i=>i+1)}
  }else if(s<7){
   desc='灰格已遮住。蓝色这'+axis+'有两个空位，只用可见的数字推理。'
   question=x.counter?'只看蓝区，能确定 '+n+' 在哪个空位吗？':x.blocked?'另一个空位可以填 '+n+'。点出它。':q===4?'独立试试。点出蓝区中唯一能填 '+n+' 的空格。':'看蓝区外的 '+n+'，点出同列不能填 '+n+' 的空格。'
   if(x.counter)choices=['能确定','依据不足']
   if(x.blocked)sub=fmt(x.block)+' 已有 '+n+'，挡住了同列的空格。'
  }else{
   desc='每行、每列和每个粗框内，1 到 '+size+' 各一次。'
   question='剩 '+a.filter(v=>!v).length+' 格。'+(target==null?'找一行或一列只缺一格，点它。':'先检查行、列和宫，缺哪个数？')
   choices=range(size).map(i=>i+1)
  }
  const cols=size||(s>4?9:[9,1,3][unit])
  const box=Math.sqrt(cols)
  const board=a.map((v,k)=>{
   const active=s===3||s>4&&(!area||area.includes(k))
   const cls=[area?.includes(k)?'zone':'',x.blocked&&k===j?'barred':'',k===target||x.first===k?'gold':'',s>4&&cols>1&&k%box===0&&k%cols?'leftLine':'',s>4&&k>=cols&&Math.floor(k/cols)%box===0?'topLine':'',area&&!area.includes(k)&&!v?'fog':''].join(' ')
   return '<button data-tile="'+k+'" class="'+cls+'" '+(!active||s>4&&v?'disabled':'')+' aria-label="'+(s>4?'第'+(Math.floor(k/cols)+1)+'行第'+(k%cols+1)+'列 ':'')+(v||'空格')+'">'+(v||(s<5?'?':''))+'</button>'
  }).join('')
  modal('训练营 '+(s+1)+'/9 · '+titles[s],`<section class="camp64" translate="no">
  <div class="campMeta"><progress value="${q+1}" max="${lengths[s]}"></progress> ${q+1} / ${lengths[s]}</div>
  <p>${desc}</p><div class="mini64 cols${cols}" style="--cols:${cols}">${board}</div>
  <strong role="status">${question}</strong>
  <div class="choices64" style="--choices:${choices.length}">${choices.map(v=>'<button data-response="'+v+'">'+v+'</button>').join('')}</div>
  <div class="explain64" aria-live="polite">${sub}</div></section>`,[['我会规则，直接闯关',skip],['保存并回首页',()=>location.assign('./')]])
  const tell=msg=>{
   const help=$('.explain64')
   help.textContent=msg
   if(msg)help.scrollIntoView({block:'nearest'})
  }
  const done=why=>{
   $('.camp64 strong').textContent='✓ '+why
   $('.choices64').innerHTML='<button class="primary" id="campNext">继续 ›</button>'
   $('.choices64').style.setProperty('--choices',1)
   for(const b of document.querySelectorAll('[data-tile]'))b.disabled=true
   tell('');$('#campNext').onclick=finish
  }
  for(const b of document.querySelectorAll('[data-tile]'))b.onclick=()=>{
   const k=+b.dataset.tile
   if(s===3){
    if(x.first==null){x.first=k;render();return tell('再点一个相同的数字。')}
    if(k===x.first||a[k]!==a[x.first]){delete x.first;render();return tell('要选两个不同位置，数字相同。再试。')}
    b.classList.add('gold');return done('这两个 '+a[k]+' 在同一'+name+'，不能重复。')
   }
   if(s<7){
    if(x.counter)return tell('看不到其他依据，两个位置都要考虑。')
    if(!x.blocked&&q!==4){
     if(k!==j)return tell('从蓝区外的 '+n+' 沿竖线找同列空格。')
     x.blocked=true;render();return
    }
    if(k!==i)return tell(fmt(x.block)+' 已经有 '+n+'，不能再填在同列。')
    b.textContent=n;b.classList.add('gold')
    return done(fmt(x.block)+' 挡住了另一个位置。')
   }
   x.pick=k;render()
  }
  for(const b of document.querySelectorAll('[data-response]'))b.onclick=()=>{
   const v=b.dataset.response
   if(choices.length===2){
    if(v!==choices[1])return tell('还有两个空位。没有别的限制，两个数可以交换位置。')
    return done('证据不够时，先不填。')
   }
   if(s<=4){
    if(+v!==x.expected){
     $('[data-tile="'+a.indexOf(+v)+'"]').classList.add('barred')
     return tell('这一'+name+'已经有 '+v+'。把出现过的数字划掉。')
    }
    $('[data-tile="'+i+'"]').textContent=v
    return done('其余八个数都出现了，只缺 '+v+'。')
   }
   if(target==null)return tell('先点一个空格。')
   const row=k=>Math.floor(k/cols),col=k=>k%cols,region=k=>Math.floor(row(k)/box)*box+Math.floor(col(k)/box)
   const sees=k=>[row,col,region].some(f=>f(k)===f(target))
   const clash=a.findIndex((val,k)=>val===+v&&sees(k))
   if(clash>=0){
    $('[data-tile="'+clash+'"]').classList.add('barred')
    return tell('高亮格已经有 '+v+'。换一个不会重复的数字。')
   }
   if(choices.some(d=>d!==+v&&!a.some((val,k)=>val===d&&sees(k))))return tell('这里还不止一种可能。先换一格试试。')
   a[target]=+v;delete x.pick
   if(a.includes(0))render()
   else finish()
  }
 }
 delete c.skipped
 delete data.direct64
 render()
}
