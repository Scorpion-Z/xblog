import {units,peers,candidates,cells,digits} from './engine.js'
import {words as t} from './global.js'

// The opening sequence records ink, never correctness.
const steps=[
 [16,1,[],t('横着看蓝色的一行。1 到 9 各用一次，还缺几？按数字键填入金格。','Use 1–9 once per row. Tap the missing digit.','青い横一列で1〜9を一度ずつ使います。足りない数字をタップ。')],
 [36,9,[],t('竖着看第一列。每个数字也只能用一次，哪一个还没出现？','Scan column 1. Which digit is missing?','次は左端の縦一列。まだない数字は？')],
 [26,20,[33,70],t('粗框里的九格叫一宫。两个绿色的 9 挡住了左边两列。右上宫的 9 放哪儿？','Boxes need 1–9. Green 9s block two columns. Fill gold.','太枠にも1〜9を一度ずつ。緑の9が左の2列を使います。')],
 [null,20,[],t('右上宫还要放 7。看看哪列已有 7。先点你选的空格，再按 7。','Find 7 in this box. Select a blank first, then tap 7.','右上の枠で7の位置を探し、空きマスを選んでから7を押そう。')]
]
export function firstSteps(data,game,active,select,save,draw){
 const panel=document.querySelector('#firstSteps')
 const step=active&&steps[data.intro]
 panel.hidden=!step
 document.body.classList.toggle('beginner',!!step)
 if(!step)return
 const [i,k,clues,text]=step
 panel.querySelector('b').textContent=(data.intro+1)+' / 4'
 panel.querySelector('span').textContent=text
 panel.querySelector('button').onclick=()=>{
  data.intro='skip';data.hideTrail=true
  save();draw()
 }
 const buttons=document.querySelector('#board').children
 for(const j of units[k])buttons[j].classList.add('firstArea')
 for(const j of clues)buttons[j].classList.add('firstClue')
 if(i!=null)buttons[i].classList.add('firstTarget')
 return {
  focus:i,
  placed(j){
   if(i!=null?j!==i:!units[k].includes(j))return
   data.intro++
   const next=steps[data.intro]
   if(next)select(next[0]??j)
  }
 }
}

export const milestones=[
 ['最后一格','Last blank','最後のマス'],['寻找空格','Scan for gaps','空きマス探し'],['找缺数','Missing digits','不足数字'],
 ['宫内排除','Box scan','枠の限定'],['独立扫宫','Solo box scan','枠を自力で'],['行列排除','Line scan','行と列'],
 ['手写候选','Pencil marks','メモ'],['唯一候选数','Naked single','唯一候補'],['综合运用','Mixed practice','総合練習'],['独立挑战','Solo challenge','自力挑戦']
].map(v=>t(...v))
const tasks=[
 '右上宫还差几个数？填完后，找另一个只缺一格的区域。',
 '看蓝色区域。数一数空格，找出还没出现的数字。',
 '从空格少的地方开始。把已有数字从 1 到 9 里划掉。',
 '看蓝色宫。找一个数字，用其他宫的同数挡住不可能的位置。',
 '自己选一宫，追踪同一个数。只剩一个位置再落笔。',
 '选一行或一列。交叉方向或同宫已有的同数会挡住空格。',
 '点「练标记」试一行，或展开「工具」，选空格再点小数字。',
 '选一格，划掉同行、同列、同宫出现的数。只剩一个就能填。',
 '先扫缺数，再看唯一位置。试试自己找到三步。',
 '首领挑战！先独立试一盘。需要时仍可求助。'
]
const en=['Finish the top right box. Find another gap.','Find the missing digit in blue.','Start where gaps are few.','Use matching clues outside the blue box.','Choose a box and track one digit.','Scan a line. Check crossing clues.','Try Pencil, or open Tools to add small digits.','Remove digits seen in the row, column and box.','Try three moves on your own.','Try a solo win. Help is still available.']
const ja=['右上の枠から始めよう。','青い範囲の不足数字を探そう。','空きが少ない場所から。','他の枠の同じ数字を確認。','一つの枠で数字を追おう。','行と列の交点を見よう。','「メモ」で練習。「ツール」から小さな数字で記入。','行・列・枠で消して残った数字は？','自力で三手進めよう。','自力で挑戦。ヒントも使えます。']
// Use only visible clues. Never consult the solution when choosing a region.
export function trailCue(a,l,requested){
 const blanks=u=>u.filter(j=>!a[j])
 const zone=units.map((u,k)=>({u,k,left:blanks(u)})).filter(z=>z.left.length).sort((a,b)=>a.left.length-b.left.length)
 if(!zone.length)return
 const first=zone[0]
 const plain=t(tasks[l],en[l],ja[l])
 if(requested===false)return {text:t('自己寻找下一步。需要引导时点「看哪里」。','Try on your own. Tap Where for help.','自力で挑戦。困ったら「どこ？」を押そう。')}
 if(requested==null&&![0,1,3,5,7].includes(l))return {text:plain}
 const name=k=>t('第'+(k%9+1)+['行','列','宫'][Math.floor(k/9)],'RCB'[Math.floor(k/9)]+(k%9+1),(k%9+1)+['行','列','枠'][Math.floor(k/9)])
 if((l===0||l===1||requested)&&first.left.length===1){
  const z=l===0&&blanks(units[20]).length===1?zone.find(z=>z.k===20):first
  return {area:z.u,text:t(name(z.k)+'只剩一格。按 1 到 9 数一遍，漏掉了谁？','One gap in '+name(z.k)+'. Which digit is missing?',name(z.k)+'の最後の数字は？')}
 }
 if(l===7||requested){
  const i=cells.find(j=>!a[j]&&candidates(a,j).length===1)
  if(i!=null)return {area:peers[i],focus:i,text:t('金格的行、列和宫一共出现了八种数。还差几？','Eight digits surround gold. Which one is missing?','金のマスの行・列・枠にない数字は？')}
 }
 for(const z of zone){
  if(!requested&&(l===3&&z.k<18||l===5&&z.k>=18))continue
  for(const n of digits){
   const valid=z.left.filter(j=>!peers[j].some(i=>a[i]===n))
   if(valid.length===1)return {area:z.u,text:t('在'+name(z.k)+'找 '+n+'。看看哪些空格已被别处的 '+n+' 挡住。','Find '+n+' in '+name(z.k)+'. Look for matching clues.',name(z.k)+'で '+n+' の位置を探そう。')}
  }
 }
 return {area:first.u,text:t('先观察蓝色区域。需要逐步讲解时点「提示」。','Look in blue. Tap Hint for a walkthrough.','青い範囲を観察。困ったらヒント。')}
}
