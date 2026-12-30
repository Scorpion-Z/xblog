// Isolated, unscored diagrams. Only the candidates needed for the proof are shown.
import {words as t} from './global.js'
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
export function warmup(kind,modal,done,finishLabel){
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
 function screen(stage,msg=''){
  const quiz=stage===2||stage===3,invalid=quiz&&(stage===2)===badFirst
  const view=cells.map(i=>{
   const j=sources.indexOf(i),source=j>=0
   const base=size?lines.slice(0,size).includes(Math.floor(i/9)):chain?false:kind==='claim'?i<9:i%9<3&&i<27
   const v=source&&chain?(j+1)+'·'+(j===sources.length-1?1:j+2)+(invalid&&j===1?'·9':''):source||i===target||invalid&&!chain&&i===extra?'1':''
   return '<button data-mini="'+i+'" class="'+(source?(chain?'source chainCell':'source'):i===target&&quiz?'query':base?'base':'')+'" style="--delay:'+Math.max(0,j)*.23+'s" '+(stage===1&&v?'':'disabled')+'>'+v+'</button>'
  }).join('')
  const label=stage===0?reason:stage===1?t('点一个绿色以外、可以删掉 1 的格子。只删小数字，不填答案。','Tap the non-green cell where 1 can be removed.','緑以外で1を消せるマスを選ぼう。'):quiz?
   t('只凭这组条件，金格里的 1 一定可以删吗？','Can you definitely remove 1 in gold?','金色の1を必ず消せますか？'):t('先找到限制，再确认没有例外。回到整盘也要检查这个条件。','Look for constraints and check exceptions. Try the puzzle.','条件と例外を確認して盤面へ。')
  const actions=quiz?[true,false].map(yes=>[yes?t('可以删','Remove','消せる'):t('依据不足','Not proven','根拠不足'),()=>{
   const right=yes!==invalid
   screen(right?stage+1:stage,t(right?'上一幅判断正确。':'再想想。',right?'Previous case correct. ':'Try again. ',right?'前の図は正解。':'再確認。')+(invalid?whyNot:reason))
  }]):stage===1?[]:[[stage===4?finishLabel||t('进入实战','Play','実戦へ'):more,stage===4?done:()=>screen(1),true]]
  modal(names[kind]+' · '+(stage+1)+'/5','<div class="study" translate="no"><p>'+t('候选示意图 · 只显示相关小数字','Diagram · relevant candidates only','関連候補のみの模式図')+'</p><div class="miniProof">'+view+'</div><p>'+label+'</p><p class="studyTrace" role="status">'+msg+'</p></div>',actions)
  if(stage===1)for(const b of document.querySelectorAll('[data-mini]:enabled'))b.onclick=()=>{
   if(+b.dataset.mini===target)screen(2,t('已找到排除格。对照两幅图，留意条件变化。','Found it. Compare the next two cases.','正解。次の二例を比較。'))
   else $('.studyTrace').textContent=reason
  }
 }
 screen(0)
}
