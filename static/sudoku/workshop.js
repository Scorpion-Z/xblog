import {candidates,peers,digits,row,col} from './engine.js'
import {place} from './tutor.js'
import {kinds} from './realm-rules.js'

const causes=['漏看行','漏看列','漏看宫','候选漏写','过早确定','误删候选','没有依据','手滑']
const practice=['hidden','hidden','hidden','single','single','claim','last',null]
export function casebook(data,modal,grid,save,back,resume,train){
 const list=data.cases65||[]
 function show(){
  modal('推理片段 · 最近 30 条','<p>这里只回看当时的条件，试填不会改动存档。</p>',[
   ...list.map(c=>[(c.done?'✓ ':'')+c.label+' · '+place(c.i)+' · '+(causes[c.cause]||'找依据'),()=>inspect(c)]),['返回错题本',back]])
 }
 function inspect(c){
  const {i,a,n}=c
  const allowed=candidates(a,i)
  const hit=n&&peers[i].find(j=>a[j]===n)
  const pick=new Set()
  function study(msg=''){
   modal('重看 · '+place(i),'<section class="study step65">'+grid(a,i,[],[])+'<strong>'+(n?'当时想填 '+n+'。':'')+'只按行、列、宫，选齐仍可能的数。</strong><div class="choices64" style="--choices:9">'+digits.map(d=>'<button data-option="'+d+'" aria-pressed="'+pick.has(d)+'">'+d+'</button>').join('')+'</div><div role="status" class="explain64">'+msg+'</div></section>',[
    ['核对候选',()=>{
     const bad=[...pick].find(d=>!allowed.includes(d))
     if(bad)return study(place(peers[i].find(j=>a[j]===bad))+' 已有 '+bad+'。')
     if(pick.size!==allowed.length)return study('还漏了 '+(allowed.length-pick.size)+' 种可能。')
     c.done=true;save(false,true)
     modal('✓ 已核对候选','<div class="mentorNote">候选 '+allowed.join('、')+'。'+(allowed.length>1?'仅凭这格还不能确定。再看每个数在同一区域有没有别的位置。':allowed.length?'只剩一种可能。':'无可用数字，请回查更早的一步。')+'<p>当时卡在哪里？</p></div>',causes.map((name,j)=>[name,()=>{
      c.cause=j;save(false,true)
      const why=j<3?'沿高亮的'+['行','列','宫'][j]+'逐格检查，遇到同数先停下。':j===3?'按 1 到 9 逐个排除，不漏写。':j===4?'有多个候选时先找别处能确定的格。':j===5?'先圈出依据，再删除其他位置的候选。':j===6?'试着说明其他位置为什么不行。':'回原盘确认选中格。'
      modal(name,'<section class="study step65">'+grid(a,i,[],[])+'<div class="mentorNote">'+why+'</div></section>',[...(practice[j]?[['同类短练',()=>train(practice[j],c),true]]:[]),['回原盘',()=>resume(c)],['返回片段',show]])
      if(j<3)for(const b of document.querySelectorAll('.step65 [data-square]')){
       const k=+b.dataset.square
       if([row(k)===row(i),col(k)===col(i),Math.floor(row(k)/3)===Math.floor(row(i)/3)&&Math.floor(col(k)/3)===Math.floor(col(i)/3)][j])b.classList.add('scope')
      }
     }]))
    },true],['回原盘',()=>resume(c)],['返回片段',show]])
   for(const b of document.querySelectorAll('[data-option]'))b.onclick=()=>{
    const d=+b.dataset.option
    if(pick.has(d))pick.delete(d);else pick.add(d)
    b.setAttribute('aria-pressed',pick.has(d))
   }
  }
  study(n&&hit!=null?place(hit)+' 已有同数。':'先保留所有局部可能，再寻找确定性。')
 }
 show()
}

// Judge a conclusion and then its reason. A correct guess alone gets no credit.
export function judgeLab(data,modal,save,back){
 const cases=[
  ['同一行只剩两个空格，都允许 3、8。','左边一定填 3。',false,'两个位置还可以互换','3 比 8 小'],
  ['一个空格在同行、同列、同宫共看到 1 到 8。','这格必须填 9。',true,'其余八种数字均与已知数冲突','行里每个数字都要从小到大排'],
  ['同一宫仅有两个空位，左格所在列已有 6，宫内还没有 6。','右格一定是 6。',true,'左格被同列的 6 排除了','右边的空格优先填'],
  ['同行两格的候选分别是 2、7 和 2、7、9。','这两格已经独占 2、7。',false,'第二格还可能是 9','相邻两格必然是数对'],
  ['某宫所有候选 5 都在第 2 行。','第 2 行宫外的候选 5 都可以删除。',true,'这个宫的 5 必占第 2 行一个位置','每行只能有一个候选 5'],
  ['第 2 行的 4 只在第 1、5 列，第 6 行的 4 还可能在第 9 列。','仅凭这两行就能用矩形删去其他行第 1、5 列的 4。',false,'第 6 行还有第三个位置能放 4','只要有四个角就一定成立'],
  ['在沙盘里假设某格填 8，推了几步暂时无法继续。','可以排除这个 8。',false,'没有推出矛盾，卡住不能说明假设错误','不能继续就表示假设有误']
 ]
 const pos=(data.judge65||0)%cases.length
 const [info,guess,right,why,wrong]=cases[pos]
 let clean=true
 function ask(extra=''){
  modal('推理判断 · '+(pos+1)+' / '+cases.length,'<div class="mentorNote">'+info+'<p><b>'+guess+'</b></p>'+extra+'</div>',[...[true,false].map(v=>[v?'能推出':'证据不足',()=>{
   if(v!==right){clean=false;return ask('再检查“必须成立”所需的条件。')}
   const options=[why,wrong].sort(()=>Math.random()-.5)
   modal('选出理由','<p>'+info+'</p><strong>'+guess+'</strong>',options.map(o=>[o,()=>{
    if(o!==why){clean=false;return ask('这个理由不成立，重新判断。')}
    data.judge65=(data.judge65||0)+1
    if(clean)data.clean65=(data.clean65||0)+1
    save(false,true)
    modal('✓ '+(clean?'独立判断正确':'复练完成'),'<div class="mentorNote">'+why+'。</div>',[['下一题',()=>judgeLab(data,modal,save,back),true],['返回训练室',back]])
   }]))
  }]),['返回训练室',back]])
 }
 ask()
}
export function advancedLab(data,modal,back,lesson,blind,exam){
 const score=data.blind65||{}
 modal('高手训练 · 五步进阶','<div class="mentorNote">先看例子，逐步撤去技巧名和候选。盲测要求选齐依据和排除位置。<p>独立通过 '+(score.wins||0)+' / '+(score.attempts||0)+' 次</p></div>',[
  ['1–3　图解、模仿、独立找图形',()=>modal('选择技巧','<p>先在示意图练习，再去陌生盘预练。</p>',[...kinds.map((k,i)=>[['X-Wing','XY-Wing','XY-Chain','Swordfish','Jellyfish'][i],()=>lesson(k)]),['返回',back]])],
  ['4　隐藏招式 · 混合盲测',blind,true],['5　无辅助整盘认证',exam],['返回训练室',back]])
}
