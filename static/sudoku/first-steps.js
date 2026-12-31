import {findLesson} from './course-engine.js'
import {units,peers,candidates} from './engine.js'
import {words as t} from './global.js'

// The guided opening advances only on the intended deduction.
const steps=[
 [16,1,[],t('横着看，蓝色这一排叫行。1–9 各一次，金格缺几？','Use 1–9 once per row. Tap the missing digit.','青い横一列で1〜9を一度ずつ使います。足りない数字をタップ。')],
 [36,9,[],t('竖着看，蓝色这一排叫列。1–9 各一次，还差几？','Scan column 1. Which digit is missing?','次は左端の縦一列。まだない数字は？')],
 [26,20,[33,70],t('粗框里的九格叫宫。点绿色 9 看它挡住哪列，再填右上宫的 9。','Boxes need 1–9. Green 9s block two columns. Fill gold.','太枠にも1〜9を一度ずつ。緑の9が左の2列を使います。')],
 [null,20,[],t('右上宫（第3宫）还缺两个数。哪列已有 7？点另一个空格，再按 7。','Find 7 in this box. Select a blank first, then tap 7.','右上の枠で7の位置を探し、空きマスを選んでから7を押そう。')]
]
export function firstSteps(data,game,active,select,save,draw){
 const panel=document.querySelector('#firstSteps')
 const step=active&&steps[data.intro]
 panel.hidden=!step
 document.body.classList.toggle('beginner',!!step)
 if(!step)return
 const [i,k,clues,text]=step
 const blocked=data.intro>=2&&[16,36,26].slice(0,data.intro).some((j,p)=>game.a[j]!==[1,9,9][p])
 panel.querySelector('b').textContent=(data.intro+1)+' / 4'
 panel.querySelector('span').textContent=blocked?t('观察右上宫，先用题面给出的同数排除位置。需要时可点提示。','Check the top right box using the printed clues.','右上の枠を元の数字から確認。'):text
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
   if(j!==(i??25)||game.a[j]!==[1,9,9,7][data.intro])return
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
// Only offer a deduction if all of its visible conditions still hold.
export function trailCue(a,l,requested,untrusted=[]){
 const plain=t(tasks[l]||'先扫行列和宫，再试候选排除。',en[l]||'Scan for singles, then eliminate.',ja[l]||'行・列・枠を確認。')
 if(!requested)return {text:requested==null?plain:t('自己推理。卡住时可只看一步。','Try a move. Ask for one clue if needed.','自力で挑戦。困ったら一手だけ。')}
 const name=k=>t((k>=18?['左上','上中','右上','左中','正中','右中','左下','下中','右下'][k-18]+'的':'')+'第'+(k%9+1)+['行','列','宫'][Math.floor(k/9)],'RCB'[Math.floor(k/9)]+(k%9+1),(k%9+1)+['行','列','枠'][Math.floor(k/9)])
 const open=u=>u.filter(i=>!a[i])
 const valid=u=>!u.some(i=>untrusted.includes(i))&&new Set(u.map(i=>a[i]).filter(Boolean)).size+open(u).length===9
 const zone=units.map((u,k)=>({u,k,left:open(u)})).filter(z=>z.left.length&&valid(z.u)).sort((a,b)=>a.left.length-b.left.length)
 const safe=m=>!m.evidence?.some(i=>untrusted.includes(i))&&[...(m.kind==='single'?[]:[m.area]),...(m.blocked||[]).flatMap(j=>units.filter(u=>u.includes(j))),...units.filter(u=>u.includes(m.i))].every(valid)
 const scan=kind=>findLesson(a,kind,safe)||findLesson(a,kind,safe,false)
 function explain(m){
  if(m.kind==='single')return {m,area:m.area,focus:m.i,text:t('金格的行、列和宫出现了八种数。还差几？','Which digit is missing around gold?','金のマスにない数字は？')}
  return {m,area:m.area,text:t('在'+name(m.k)+'找 '+m.n+'。哪几个空位被外面的 '+m.n+' 挡住了？','Find '+m.n+' in '+name(m.k)+'. Check blockers.',name(m.k)+'で '+m.n+' の位置を探そう。')}
 }
 const topic=({3:'house',4:'house',5:'line',7:'single'})[l]
 const match=topic&&scan(topic)
 if(match)return explain(match)
 const z=zone.find(z=>z.left.length===1&&candidates(a,z.left[0]).length===1&&safe({i:z.left[0],area:z.u}))
 if(z)return {area:z.u,m:{kind:'last',k:z.k,i:z.left[0],n:candidates(a,z.left[0])[0]},text:t(name(z.k)+'只剩一格。按 1 到 9 数一遍，漏掉了谁？','One gap in '+name(z.k)+'. Which digit is missing?',name(z.k)+'の最後の数字は？')}
 const m=scan('house')||scan('line')||scan('single')
 return m?explain(m):{text:untrusted.length?'从题面给出的数开始，重新扫行、列和宫。':plain}
}
