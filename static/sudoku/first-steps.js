import {units} from './engine.js'
import {words as t} from './global.js'

// The first four moves belong to the fixed opening of campaign level one.
// Advance on ink alone, even after a mistake. No solution checks during play.
const steps=[
 [16,1,[],t('横着看蓝色的一行。1 到 9 各出现一次，还缺几？点下方数字填入金格。','Use 1–9 once per row. Tap the missing digit.','青い横一列で1〜9を一度ずつ使います。足りない数字をタップ。')],
 [36,9,[],t('竖着看第一列。每个数字也只能用一次，哪一个还没出现？','Scan column 1. Which digit is missing?','次は左端の縦一列。まだない数字は？')],
 [26,20,[33,70],t('粗框里的九格叫一宫。右上宫还要放 9，绿色的两个 9 已占了左边两列。试着填金格。','Boxes need 1–9. Green 9s block two columns. Fill gold.','太枠にも1〜9を入れます。緑の9が左の2列を使うので、金のマスを埋めます。')],
 [null,20,[],t('自己试试。在右上宫里找出 7 的位置。先看哪一列已经有 7，再点空格、点数字。','Find 7 in this box. Tap a cell, then a digit.','右上の枠で7の場所を探しましょう。縦の列を確認し、空きマスと数字をタップ。')]
]
export function firstSteps(data,game,active,select,save,draw){
 const panel=document.querySelector('#firstSteps')
 const stop=()=>{
  data.intro='skip'
  panel.hidden=true
  document.body.classList.remove('beginner')
  save();draw()
 }
 const step=active&&steps[data.intro]
 panel.hidden=!step
 document.body.classList.toggle('beginner',!!step)
 if(!step)return
 const [i,k,clues,text]=step
 panel.querySelector('b').textContent=(data.intro+1)+' / 4'
 panel.querySelector('span').textContent=text
 panel.querySelector('button').onclick=stop
 const buttons=document.querySelector('#board').children
 for(const j of units[k])buttons[j].classList.add('firstArea')
 for(const j of clues)buttons[j].classList.add('firstClue')
 if(i!=null)buttons[i].classList.add('firstTarget')
 return {
  focus:i??units[k].find(j=>!game.a[j]),
  placed(j){
   if(i!=null?j!==i:!units[k].includes(j))return
   data.intro++
   const next=steps[data.intro]
   if(next)select(next[0]??units[next[1]].find(z=>!game.a[z])??j)
  }
 }
}
