import {words as t} from './global.js'
import {unitName,name,classic} from './course-engine.js'
import {digits,peers} from './engine.js'

export const title=t('远征课堂','Quest school','遠征教室')
export const names={
 house:t('宫内排除','Box scan','ブロック限定'),line:t('行列排除','Line scan','行列限定'),
 block:t('区块排除','Pointing','ブロックからの除外'),pair:t('隐性数对（数对占位）','Hidden pair','隠れペア'),
 single:t('唯一候选数（唯余）','Naked single','唯一候補'),combo:t('组合区块','Box pairs','ブロックの組合せ'),
 diagonal:t('对角线','Diagonal','対角線'),extra:t('额外区域','Hyper','追加領域'),
 odd:t('奇数','Odd','奇数'),jigsaw:t('不规则','Jigsaw','ジグソー'),
 knight:t('无马','Anti-knight','ナイト禁止'),consecutive:t('连续','Consecutive','連続'),
 product:t('乘积','Product','積'),killer:t('杀手','Killer','キラー'),
 easy:t('初级标准','Basic','初級'),medium:t('中级标准','Intermediate','中級')
}
export const intro=t('每行、每列、每个粗框宫都要填齐 1–9，不能重复。R 是行，C 是列，B 是宫，从左到右、从上到下编号。','Use 1–9 once in each row (R), column (C) and outlined box (B). Count boxes left to right, top to bottom.','各行（R）・列（C）・太枠（B）に1〜9を一度ずつ入れます。枠は左上から横に数えます。')
export const rules={
 house:t('选一个数字，看它在哪些行、列出现过。这些线穿过的空格都不能再填它。宫里只剩一个位置时就能落笔。','Pick a digit and cross out rows and columns that already contain it. The only open spot left in the box must take it.','数字を一つ追い、その数字がある行と列を消します。枠内で残った唯一のマスが答えです。'),
 line:t('把视线移到一整行或一整列。逐格检查交叉线和所在宫，排除已出现目标数的位置。','Scan a whole row or column. Rule out each cell whose box or crossing line already contains the digit.','一行か一列に注目し、交わる列や行、同じ枠に狙う数字があるマスを除きます。'),
 block:t('一个宫里某数的所有位置都在同一条线上，这条线就被占了。即使还不知道填哪格，也能从线上的其他宫排除它。','If all spots for a digit in one box lie on a single line, it is locked there. Remove it from the rest of that line.','枠内の候補が一直線上に集まると、その線の枠外から同じ数字を消せます。'),
 pair:t('宫里两个数字都只能放在同样两格。它们要各占一格，这两格就不能留给第三个数字。','Two digits have exactly the same two possible cells in a box. They reserve both cells, excluding every other digit there.','枠内で二つの数字が同じ二マスにしか入れないなら、他の数字はそこに入れません。'),
 single:t('这次固定一个空格。合并它所在行、列、宫已经出现的数字。去掉重复项，凑齐八种就只缺一个。','Focus on one cell. Combine the digits in its row, column and box. Eight distinct digits leave just one choice.','一マスの行・列・枠にある数字を重複なく集めます。8種類あれば残りの一つで確定です。'),
 combo:t('并排或竖排的两个宫中，某数都只能落在相同的两行或两列。两个宫不能选同一条线，所以第三宫必须用剩下那条线。','Two aligned boxes restrict a digit to the same two lines. They must take different lines, leaving the third line to the last box.','並んだ二枠の候補が同じ二行または二列だけなら、両方の線を使い切ります。三つ目の枠には残りの線しか使えません。'),
 diagonal:t('两条蓝色对角线也各含 1–9。先列普通候选，再划掉同一斜线上的已知数。中心格要检查两条线。','Both blue diagonals also take 1–9 once. Remove digits on the same diagonal. Check both at the center.','青い対角線にも1〜9を一度ずつ。斜めにある数字を除き、中央では両方を確認します。'),
 extra:t('四块蓝色区域各自也要填齐 1–9。先按粗框宫筛选，再检查同一片蓝区里多出来的限制。','Each blue region also needs 1–9 once. After checking the regular box, remove digits already in that blue region.','青い4領域にもそれぞれ1〜9を一度ずつ。太枠に加え、同じ青い領域も確認します。'),
 odd:t('圆圈格只能填 1、3、5、7、9。先去掉偶数，再按行列宫排除。没有圈的格子仍可以填奇数。','Circled cells must be odd. Remove even choices, then check row, column and box. Unmarked cells may still be odd.','丸には奇数だけが入ります。偶数を除いてから行・列・枠を確認。丸がなくても奇数を使えます。'),
 jigsaw:t('按不规则粗边界分宫，每宫仍是九格。只看行、列和这块弯曲的宫，别沿用方形宫。','Follow the thick irregular outlines instead of square boxes. Check the row, column and all nine cells of the irregular region.','太線で囲む変形の9マスが一つの枠です。正方形の枠は使わず、行・列・変形枠を確認します。'),
 knight:t('从目标格横走两格再竖走一格，或竖二横一，能跳到的位置都不能与它同数。别漏掉反方向。','A knight jumps two cells one way and one perpendicular. Exclude all digits a knight’s move away, in every direction.','縦2・横1または横2・縦1離れたマスと同じ数字は禁止。全方向の跳び先を確認します。'),
 consecutive:t('橙点两侧必须相差 1。上下左右没有点的相邻格不能相差 1。比如紧邻 5，有点只留 4、6，无点就删去它们。','Across an orange dot the difference must be 1. Without a dot, orthogonal neighbors cannot differ by 1. Next to 5, keep 4 or 6 with a dot and remove both without one.','橙点を挟むと差は1。点のない上下左右では差1は禁止。5の隣は点があれば4か6、なければ両方を除きます。'),
 product:t('边上的标注是相邻两格的乘积。先列不同的因数对，比如 12 可拆成 2×6 或 3×4，再与候选取交集。','An edge number is the product of its neighbors. For 12 try 2×6 or 3×4. Intersect distinct factor pairs with the candidates.','境界の数は両側の積です。12なら2×6か3×4。異なる因数の組を候補と照合します。'),
 killer:t('每个虚线笼内数字不重复，总和等于角标。先减去已填数字，再找不重复的组合。两格和为 4 只能是 1 和 3。','Digits in a dashed cage are distinct and add to its label. Subtract filled digits and test combinations. Two cells totaling 4 must be 1 and 3.','点線内は重複せず合計は左上の数。記入済みの数を引き、異なる数の組を探します。2マスで4なら1と3です。')
}
const list=a=>a.map(name).join(' · ')
export function explain(m,a){
 const {kind,n,pattern,source,pair,lines,base,area,clue}=m
 if(kind==='single')return t('行、列、宫已占','Already present','使用済み')+' '+digits.filter(d=>d!==n).join(' · ')
 if(!classic.includes(kind)){
  const known=[...new Set(area.filter(j=>a[j]))]
  const used=known.map(j=>name(j)+'='+a[j])
  if(kind==='product'){
   const factors=digits.filter(d=>d*d<clue&&clue%d===0&&clue/d<=9)
   used.unshift(clue+' = '+factors.map(d=>d+'×'+clue/d).join(' / '))
  }
  if(kind==='killer'){
   const rest=clue-known.reduce((sum,j)=>sum+a[j],0)
   used.unshift([clue,...known.map(j=>a[j])].join(' − ')+' = '+rest+' ('+(area.length-known.length)+t(' 格',' cells',' マス')+')')
  }
  return t('初选','Start with','元の候補')+' '+base.join(' / ')+'　'+used.join(' · ')+'　'+
   t('排除','Remove','除外')+' '+base.filter(d=>d!==n).join(' / ')
 }
 const proof=source?.map(b=>'B'+(b+1)).join(' + ')
 const trace=pair?proof+'  →  '+pair.join(' / ')+'  →  '+list(pattern):lines?proof+'  →  '+lines.map(unitName).join(' + '):''
 const blocked=m.blocked.map(j=>name(m.evidence.find(i=>peers[j].includes(i)&&a[i]===n)??peers[j].find(i=>a[i]===n))+' → '+name(j))
 const mark=t('排除','Exclude','除外')+' '+n
 return [trace,blocked.length?t('绿色已知数挡住红格','Green clues block red cells','緑の数字で赤いマスを除外')+' '+blocked.join(' · '):'',m.cuts?unitName(m.k)+' '+mark+' · '+list(m.cuts):''].filter(Boolean).join('　')
}

export function plainUnit(k){
 const number=k%9+1
 if(k<18)return t('第 '+number+(k<9?' 行':' 列'),(k<9?'Row ':'Column ')+number,number+(k<9?'行目':'列目'))
 return t(['左上宫','上排中间宫','右上宫','左边中宫','正中宫','右边中宫','左下宫','下排中间宫','右下宫'][k-18],'Box '+number,number+'番目の枠')
}
