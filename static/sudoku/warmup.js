// Isolated, unscored diagrams. Only the candidates needed for the proof are shown.
import {words as t} from './global.js'
import {shuffle} from './training.js'
import {cells} from './engine.js'
const $=s=>document.querySelector(s)
const names={fish:'X-Wing',wing:'XY-Wing',chain:'XY-Chain',sword:'Swordfish',jelly:'Jellyfish',
 claim:t('行列区块排除','Claiming','行・列の限定'),point:t('宫内区块排除','Pointing','枠の限定')}
const more=t('下一步','Next','次へ')
export function primer(modal,done){
 const digits=new Set()
 modal(t('小数字是备选项','Pencil in possibilities','候補をメモ'),'<div class="study" translate="no"><p>'+
  t('这一行还缺两个数字。暂时不能确定顺序，先把两个可能的数都记在金格里。','Two digits are missing. Mark both possibilities for gold.','足りない数字を両方メモしよう。')+
  '</p><div class="miniLine">1 2 <b>?</b> 4 5 6 7 □ 9</div><div class="studyPad">'+
  Array.from({length:9},(_,i)=>'<button aria-pressed="false">'+(i+1)+'</button>').join('')+'</div><p role="status" id="penTry"></p></div>',
  [[t('回棋盘试试','Try on the board','盤面で試す'),done,true]])
 const next=$('#penTry').parentElement.nextElementSibling
 next.disabled=true
 for(const b of document.querySelectorAll('.studyPad button'))b.onclick=()=>{
  const n=Number(b.textContent)
  if(digits.has(n))digits.delete(n);else digits.add(n)
  b.setAttribute('aria-pressed',digits.has(n))
  next.disabled=!(digits.size===2&&digits.has(3)&&digits.has(8))
  $('.miniLine b').textContent=[...digits].sort().join('·')||'?'
  $('#penTry').textContent=next.disabled?t('看看这一行已经有哪些数。再点一次可取消。','Check the existing digits. Tap again to remove.','入っている数字を確認。再タップで解除。'):t('3 和 8 都有可能。回棋盘后先选空格，再点辅助标记里的小数字。','Both 3 and 8 fit. Select a blank, then tap the small digits.','3と8が候補。空きマスを選んで小さな数字を押そう。')
 }
}
export function warmup(kind,modal,done,finishLabel,preview){
 const size={fish:2,sword:3,jelly:4}[kind]
 const chain=kind==='chain'||kind==='wing'
 const lines=[0,3,6,1],cols=[0,4,8,2]
 const sources=size?lines.slice(0,size).flatMap((r,j)=>[9*r+cols[j],9*r+cols[(j+1)%size]]):
  chain?(kind==='wing'?[0,4,40]:[0,4,40,43,70]):[0,1]
 const target=size?72:chain?(kind==='wing'?36:63):kind==='claim'?11:5
 const extra=size?7:kind==='claim'?5:11
 const reason=size?t('蓝色的 '+size+' 行都要放 1。它们只能用这 '+size+' 列，每列恰好一次。其他行在这些列不能再放 1。','The highlighted rows use all '+size+' columns once each. Remove 1 in those columns outside the rows.','青い行で '+size+' 列を使い切り、他の行から1を消せます。'):
 chain?t('假如左上不是 1，就只能填 2。沿绿色格依次推下去，末端就必须是 1。两个端点至少有一个是 1。','If the first cell is not 1 it is 2. Follow the chain to force 1 at the end. At least one end must be 1.','左上が1以外なら2。順に追うと最後が1なので、両端の少なくとも片方が1です。'):
 kind==='claim'?t('第一行的 1 只能在左上宫。这个宫的其他两行不能再放 1。','Row one needs a 1 in the top left box. Remove it from other rows in this box.','1行目の1は左上の枠に限定。他の行から消せます。'):
 t('左上宫的 1 只能在第一行。第一行的宫外格就不能再放 1。','The box needs a 1 in row one. Eliminate 1 elsewhere in the row.','左上の枠の1は1行目に限定。枠外から消せます。')
 const whyNot=chain?t('中间多了一个选择，前一格不再能逼出下一格。','An extra choice breaks the forced chain.','途中に別の候補があり、次が確定しません。'):
 size?t('多出的候选让这些行可以用到另一列，原先的列不一定全部被占满。','Another column is possible. The old columns need not all be used.','別の列も使えるため、元の列が全て埋まるとは限りません。'):
 t('多出的 1 在交叉区域以外，不能再断定数字一定落在交叉处。','The extra 1 is outside the intersection. The lock is gone.','交点の外にも1の候補があり、限定できません。')
 const badFirst=Math.random()<.5
 const digit=2+Math.floor(Math.random()*8)
 // Permute whole bands/stacks and their members so boxes and peers survive.
 const axis=()=>shuffle([0,1,2]).flatMap(b=>shuffle([0,1,2]).map(j=>3*b+j))
 const rows=axis(),columns=axis(),swap=Math.random()<.5
 const shifted=i=>{
  const r=rows[Math.floor(i/9)],c=columns[i%9]
  return swap?9*c+r:9*r+c
 }
 const selected=new Set()
 let proved=false
 const displayDigit=n=>1+(n+digit-2)%9
 function screen(stage,msg='',answered=false,flip=false){
  const quiz=stage===2||stage===3,invalid=quiz&&(((stage===2)===badFirst)!==flip)
  const transfer=stage===4
  const view=cells.map(pos=>{
   const i=transfer?cells.find(j=>shifted(j)===pos):pos
   const j=sources.indexOf(i),source=j>=0
   const base=size?lines.slice(0,size).includes(Math.floor(i/9)):chain?false:kind==='claim'?i<9:i%9<3&&i<27
   const noise=i===50||i===68
   const value=source&&chain?(j+1)+'·'+(j===sources.length-1?1:j+2)+(invalid&&j===1?'·9':''):source||noise||i===target||invalid&&!chain&&i===extra?'1':''
   const v=transfer?value.replace(/[1-9]/g,n=>displayDigit(+n)):value
   const state=transfer&&!answered?(selected.has(pos)?'markedStep':''):source?(chain?'source chainCell':'source'):i===target&&(quiz||answered)?'query':base?'base':''
   const label=state==='markedStep'?'已选':state.startsWith('source')?'依据 '+(j+1):state==='query'?'目标':state==='base'?'观察区':''
   const name='第'+(Math.floor(pos/9)+1)+'行第'+(pos%9+1)+'列 '+label+(v?' 候选 '+v:' 空白')
   return '<button data-mini="'+pos+'" aria-label="'+name+'" class="'+state+'" style="--delay:'+Math.max(0,j)*.16+'s" '+((stage===1||transfer&&!answered)&&v?'':'disabled')+'>'+v+'</button>'
  }).join('')
  const label=stage===0?reason:stage===1?t('点一个依据格以外，可以删掉 1 的位置。带下划线的是依据。','Tap a cell outside the underlined pattern to remove 1.','下線以外で1を消せる場所を選ぼう。'):quiz?
   '只凭这组条件，目标格里的 1 一定可以删吗？':answered?'新图验证完成。现在试试完整棋盘。':proved?'依据成立。点出能删掉 '+digit+' 的位置。':'换一张图。选出 '+sources.length+' 个依据格，再找能删掉 '+digit+' 的位置。'
  const actions=transfer&&!answered&&!proved?[['确认依据 · '+selected.size+'/'+sources.length,()=>{
   proved=selected.size===sources.length&&sources.every(j=>selected.has(shifted(j)))
   screen(stage,proved?'':chain?'检查首尾和中间每一组双候选。':size?'沿行或列看，同一组线能否占满交叉线？':'检查候选是否全在同一行或列与宫的交叉处。')
  },true],['重选',()=>{selected.clear();screen(stage)}]]:quiz?answered?[[more,()=>screen(stage+1),true],['对照另一幅',()=>screen(stage,'',true,!flip)]]:
   [true,false].map(yes=>[yes?'可以删':'依据不足',()=>{
    const right=yes!==invalid
    screen(stage,(right?'判断成立。':'再想想。')+(invalid?whyNot:reason),right)
   }]):stage===0?[[more,()=>screen(1),true]]:transfer&&answered?[...(preview?[['去陌生盘预练',preview,true]]:[]),[finishLabel||'进入实战',done,!preview],['重看图解',()=>screen(0)]]:[]
  modal(names[kind]+' · '+(stage+1)+'/5','<div class="study" translate="no"><p>候选示意图 · 只显示相关小数字</p><div class="miniProof">'+view+'</div><p>'+label+'</p><p class="studyTrace" role="status">'+(flip?invalid?whyNot:reason:msg)+'</p></div>',actions)
  for(const b of document.querySelectorAll('[data-mini]:enabled'))b.onclick=()=>{
   const pos=+b.dataset.mini
   if(transfer&&!proved){
    if(selected.has(pos))selected.delete(pos);else selected.add(pos)
    screen(4);$('[data-mini="'+pos+'"]').focus({preventScroll:true});return
   }
   if(+b.dataset.mini===(transfer?shifted(target):target))return transfer?screen(4,'已找出排除格。下划线表示依据，双框表示排除目标。',true):screen(2,'找到排除格了。接下来检查条件是否仍然成立。')
   $('.studyTrace').textContent=transfer?'再检查这个格子与依据格之间的限制。':reason
  }
 }
 screen(0)
}
