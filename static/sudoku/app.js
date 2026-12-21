(() => {
'use strict';
const $=id=>document.getElementById(id);
const SIZE=9, BOX=3, STORE='xblog-sudoku-v1';
const LEVELS={easy:{name:'简单',clues:43},medium:{name:'普通',clues:37},hard:{name:'困难',clues:32},expert:{name:'专家',clues:28}};
let level='easy', puzzle=[],solution=[],values=[],notes=[],selected=-1,notesMode=false,mistakes=0,hints=0,seconds=0,running=false,won=false,history=[],future=[],timerId=null,toastId=null;
let savedStats={played:0,won:0,best:{},last:null,techniques:{},errors:[],practiceDays:{}};
let eliminated=Array.from({length:81},()=>new Set()),showCandidates=false,lastStep=null,gameKey='';
let exercise=null;
try{savedStats={...savedStats,...JSON.parse(localStorage.getItem(STORE)||'{}')};}catch{}
const today=()=>new Date().toLocaleDateString('sv-SE');
function seeded(seed){let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,rng=Math.random){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function candidates(grid,i){const r=Math.floor(i/9),c=i%9,used=new Set();for(let k=0;k<9;k++){used.add(grid[r*9+k]);used.add(grid[k*9+c]);}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=br;y<br+3;y++)for(let x=bc;x<bc+3;x++)used.add(grid[y*9+x]);return[1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n));}

function candidateList(i){return candidates(values,i).filter(n=>!eliminated[i].has(n));}
function cellName(i){return 'R'+(Math.floor(i/9)+1)+'C'+(i%9+1);}
function units(){const out=[];for(let r=0;r<9;r++)out.push({type:'行',name:'第'+(r+1)+'行',cells:Array.from({length:9},(_,c)=>r*9+c)});for(let c=0;c<9;c++)out.push({type:'列',name:'第'+(c+1)+'列',cells:Array.from({length:9},(_,r)=>r*9+c)});for(let b=0;b<9;b++){const br=Math.floor(b/3)*3,bc=b%3*3,cells=[];for(let r=br;r<br+3;r++)for(let c=bc;c<bc+3;c++)cells.push(r*9+c);out.push({type:'宫',name:'第'+(Math.floor(b/3)+1)+'行第'+(b%3+1)+'列宫',cells});}return out;}
function findLogicalStep(){
 const cs=Array.from({length:81},(_,i)=>values[i]?[]:candidateList(i));
 for(let i=0;i<81;i++)if(!values[i]&&cs[i].length===1)return{kind:'place',title:'裸数（唯一候选）',techId:'naked-single',cells:[i],place:{i,n:cs[i][0]},text:cellName(i)+' 的候选数只剩 '+cs[i][0]+'。同行、同列和同宫已经排除了其他数字，因此这里可以确定填入 '+cs[i][0]+'。'};
 for(const u of units())for(let n=1;n<=9;n++){const spots=u.cells.filter(i=>!values[i]&&cs[i].includes(n));if(spots.length===1){const i=spots[0];return{kind:'place',title:'隐性唯一数',techId:'hidden-single',cells:[i],place:{i,n},text:n+' 在'+u.name+'中只出现在 '+cellName(i)+'，因此该格必须填 '+n+'。'};}}
 const us=units();
 for(const u of us){const pairs=new Map();for(const i of u.cells)if(!values[i]&&cs[i].length===2){const key=cs[i].join(',');if(!pairs.has(key))pairs.set(key,[]);pairs.get(key).push(i);}for(const [key,spots] of pairs)if(spots.length===2){const pair=key.split(',').map(Number),remove=[];for(const i of u.cells)if(!spots.includes(i))for(const n of pair)if(cs[i].includes(n))remove.push([i,n]);if(remove.length)return{kind:'eliminate',title:'裸数对',techId:'naked-pair',cells:[...spots,...remove.map(x=>x[0])],remove,text:u.name+'中 '+cellName(spots[0])+' 和 '+cellName(spots[1])+' 的候选数都恰好是 {'+pair.join(', ')+'}。这两个数字必须占据这两个格子，因此可以从该单元其他格中删除 '+pair.join('、')+'。'};}}
 for(const u of us){for(let a=1;a<=9;a++)for(let b=a+1;b<=9;b++){const pa=u.cells.filter(i=>!values[i]&&cs[i].includes(a)),pb=u.cells.filter(i=>!values[i]&&cs[i].includes(b));if(pa.length===2&&pa.join(',')===pb.join(',')){const spots=pa,remove=[];for(const i of spots)for(const n of cs[i])if(n!==a&&n!==b)remove.push([i,n]);if(remove.length)return{kind:'eliminate',title:'隐性数对',techId:'hidden-pair',cells:spots,remove,text:u.name+'中，数字 '+a+' 和 '+b+' 都只能出现在 '+cellName(spots[0])+'、'+cellName(spots[1])+'。这两个格子只能由 '+a+'、'+b+' 占据，可以删除其中其他候选数。'};}}}
 for(let b=0;b<9;b++){const br=Math.floor(b/3)*3,bc=b%3*3,box=[];for(let r=br;r<br+3;r++)for(let c=bc;c<bc+3;c++)box.push(r*9+c);for(let n=1;n<=9;n++){const spots=box.filter(i=>!values[i]&&cs[i].includes(n));if(spots.length<2)continue;const rows=new Set(spots.map(i=>Math.floor(i/9))),cols=new Set(spots.map(i=>i%9));if(rows.size===1){const row=[...rows][0],remove=[];for(let c=0;c<9;c++){const i=row*9+c;if(!box.includes(i)&&!values[i]&&cs[i].includes(n))remove.push([i,n]);}if(remove.length)return{kind:'eliminate',title:'宫内排除（指向数）',techId:'pointing',cells:[...spots,...remove.map(x=>x[0])],remove,text:'某个 3×3 宫中的数字 '+n+' 候选位置全部落在第'+(row+1)+'行。因此该行其他宫格不可能再填 '+n+'。'};}if(cols.size===1){const col=[...cols][0],remove=[];for(let r=0;r<9;r++){const i=r*9+col;if(!box.includes(i)&&!values[i]&&cs[i].includes(n))remove.push([i,n]);}if(remove.length)return{kind:'eliminate',title:'宫内排除（指向数）',cells:[...spots,...remove.map(x=>x[0])],remove,text:'某个 3×3 宫中的数字 '+n+' 候选位置全部落在第'+(col+1)+'列。因此该列其他宫格不可能再填 '+n+'。'};}}}
 for(const u of us.filter(x=>x.type!=='宫')){const boxMap=new Map();for(const i of u.cells)if(!values[i])for(const n of cs[i]){const b=Math.floor(Math.floor(i/9)/3)*3+Math.floor((i%9)/3);if(!boxMap.has(n))boxMap.set(n,new Map());if(!boxMap.get(n).has(b))boxMap.get(n).set(b,[]);boxMap.get(n).get(b).push(i);}for(const [n,groups] of boxMap)if(groups.size===1){const [b,spots]=[...groups.entries()][0];const br=Math.floor(b/3)*3,bc=b%3*3,box=[];for(let r=br;r<br+3;r++)for(let c=bc;c<bc+3;c++)box.push(r*9+c);const remove=box.filter(i=>!u.cells.includes(i)&&!values[i]&&cs[i].includes(n)).map(i=>[i,n]);if(remove.length)return{kind:'eliminate',title:'行列排除（区块摒除）',techId:'claiming',cells:[...spots,...remove.map(x=>x[0])],remove,text:u.name+'中，数字 '+n+' 的候选位置全部位于同一个 3×3 宫。因此可以从该宫内、但不属于'+u.name+'的格子中删除 '+n+'。'};}}
 for(let n=1;n<=9;n++){for(const type of ['row','col']){const lines=[];for(let k=0;k<9;k++){const spots=Array.from({length:9},(_,j)=>type==='row'?k*9+j:j*9+k).filter(i=>!values[i]&&cs[i].includes(n));if(spots.length===2)lines.push({k,spots,positions:spots.map(i=>type==='row'?i%9:Math.floor(i/9)).sort((a,b)=>a-b)});}for(let x=0;x<lines.length;x++)for(let y=x+1;y<lines.length;y++){const p=lines[x].positions;if(p[0]!==lines[y].positions[0]||p[1]!==lines[y].positions[1])continue;const remove=[];for(let k=0;k<9;k++)if(k!==lines[x].k&&k!==lines[y].k)for(const pos of p){const i=type==='row'?k*9+pos:pos*9+k;if(!values[i]&&cs[i].includes(n))remove.push([i,n]);}if(remove.length)return{kind:'eliminate',title:'X-Wing（鱼形技巧）',techId:'x-wing',cells:[...lines[x].spots,...lines[y].spots,...remove.map(x=>x[0])],remove,text:'数字 '+n+' 在两条'+(type==='row'?'行':'列')+'中都恰好只出现在相同的两条'+(type==='row'?'列':'行')+'。四个候选位置构成矩形，数字 '+n+' 必须占据矩形的两条对角线之一，因此可以从矩形外同两条'+(type==='row'?'列':'行')+'的其他格中删除 '+n+'。'};}}}

function combinations(items,k,start=0,prefix=[],out=[]){if(prefix.length===k){out.push(prefix.slice());return out;}for(let i=start;i<=items.length-(k-prefix.length);i++){prefix.push(items[i]);combinations(items,k,i+1,prefix,out);prefix.pop();}return out;}
function findSubsetStep(cs,subsetSize,hidden=false){
 for(const u of units()){
  if(!hidden){
   const eligible=u.cells.filter(i=>!values[i]&&cs[i].length>=2&&cs[i].length<=subsetSize);
   for(const cells of combinations(eligible,subsetSize)){
    const union=[...new Set(cells.flatMap(i=>cs[i]))].sort((a,b)=>a-b);
    if(union.length!==subsetSize)continue;
    const remove=[];for(const i of cells)for(const n of cs[i])if(!union.includes(n))remove.push([i,n]);
    if(remove.length)return{kind:'eliminate',title:subsetSize===3?'裸数三数组':'裸数四数组',techId:subsetSize===3?'naked-triple':'naked-quad',cells,remove,text:u.name+'中这 '+subsetSize+' 个格子的候选数字合计只有 {'+union.join(', ')+'}。这些数字必须由这 '+subsetSize+' 个格子占据，因此可以删除这些格子中的其他候选数。'};
   }
  }else{
   for(const digits of combinations([1,2,3,4,5,6,7,8,9],subsetSize)){
    const spots=[...new Set(digits.flatMap(n=>u.cells.filter(i=>!values[i]&&cs[i].includes(n))))];
    if(spots.length!==subsetSize||digits.some(n=>!spots.some(i=>cs[i].includes(n))))continue;
    const remove=[];for(const i of spots)for(const n of cs[i])if(!digits.includes(n))remove.push([i,n]);
    if(remove.length)return{kind:'eliminate',title:subsetSize===3?'隐性三数组':'隐性四数组',techId:subsetSize===3?'hidden-triple':'hidden-quad',cells:spots,remove,text:u.name+'中，数字 {'+digits.join(', ')+'} 的候选位置合计只有 '+spots.map(cellName).join('、')+' 这 '+subsetSize+' 个格子。因此这几个格子只能填写这些数字，可以删除其他候选数。'};
   }
  }
 }
 return null;
}
function findSwordfish(cs){
 for(let n=1;n<=9;n++)for(const type of ['row','col']){
  const lines=[];
  for(let k=0;k<9;k++){const spots=Array.from({length:9},(_,j)=>type==='row'?k*9+j:j*9+k).filter(i=>!values[i]&&cs[i].includes(n));if(spots.length>=2&&spots.length<=3)lines.push({k,spots,positions:[...new Set(spots.map(i=>type==='row'?i%9:Math.floor(i/9)))].sort((a,b)=>a-b)});}
  for(const selectedLines of combinations(lines,3)){
   const positions=[...new Set(selectedLines.flatMap(x=>x.positions))];
   if(positions.length!==3)continue;
   const remove=[];for(let k=0;k<9;k++)if(!selectedLines.some(x=>x.k===k))for(const pos of positions){const i=type==='row'?k*9+pos:pos*9+k;if(!values[i]&&cs[i].includes(n))remove.push([i,n]);}
   if(remove.length)return{kind:'eliminate',title:'Swordfish（剑鱼）',techId:'swordfish',cells:[...selectedLines.flatMap(x=>x.spots),...remove.map(x=>x[0])],remove,text:'数字 '+n+' 在三条'+(type==='row'?'行':'列')+'中的候选位置，恰好落在相同的三条'+(type==='row'?'列':'行')+'上。这九宫格交叉形成的鱼形结构意味着数字 '+n+' 必须占据这三条线与三条交叉线的交点，因此可以在其他线删除这些候选数。'};
  }
 }
 return null;
}
function peerCells(i){const r=Math.floor(i/9),c=i%9,out=new Set();for(let k=0;k<9;k++){out.add(r*9+k);out.add(k*9+c);}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=br;y<br+3;y++)for(let x=bc;x<bc+3;x++)out.add(y*9+x);out.delete(i);return out;}
function findXYWing(cs){
 for(let p=0;p<81;p++){if(values[p]||cs[p].length!==2)continue;const [x,y]=cs[p],peers=[...peerCells(p)].filter(i=>!values[i]&&cs[i].length===2);
  for(const a of peers){const ca=cs[a];if(!ca.includes(x)||ca.includes(y))continue;const z=ca.find(n=>n!==x);if(!z)continue;
   for(const b of peers){if(b===a||!cs[b].includes(y)||cs[b].includes(x))continue;if(!cs[b].includes(z)||cs[b].length!==2)continue;
    const common=[...peerCells(a)].filter(i=>peerCells(b).has(i)&&i!==p&&i!==a&&i!==b&&!values[i]&&cs[i].includes(z));
    if(common.length)return{kind:'eliminate',title:'XY-Wing（双翼）',techId:'xy-wing',cells:[p,a,b,...common],remove:common.map(i=>[i,z]),text:'枢轴格 '+cellName(p)+' 的候选数为 {'+x+', '+y+'}。两个翼格分别为 {'+x+', '+z+'} 和 {'+y+', '+z+'}。无论枢轴最终取 x 还是 y，两个翼格中必有一个取 z，因此同时看见两个翼格的格子不能再候选 z='+z+'。'};
   }
  }
 }
 return null;
}

 const advanced=findSubsetStep(cs,3,false)||findSubsetStep(cs,4,false)||findSubsetStep(cs,3,true)||findSubsetStep(cs,4,true)||findSwordfish(cs)||findXYWing(cs);if(advanced)return advanced;
 return null;
}


function findNextPlacement(){
 const originalValues=values,originalEliminated=eliminated;
 values=originalValues.slice();eliminated=originalEliminated.map(s=>new Set(s));
 let skipped=0,result=null;
 for(let pass=0;pass<100;pass++){
  const step=findLogicalStep();
  if(!step)break;
  if(step.kind==='place'){result={...step,skipped};break;}
  for(const [i,n] of step.remove)eliminated[i].add(n);
  skipped++;
 }
 values=originalValues;eliminated=originalEliminated;
 return result;
}
function beginExercise(){
 if(won)return;
 if(conflictMap().size){toast('请先修正棋盘冲突');return;}
 const step=findNextPlacement();
 if(!step){$('exerciseTitle').textContent='暂时没有可用练习';$('exerciseBody').textContent='当前局面没有找到可由已支持技巧推导的填数步骤。可以继续完成棋盘，或开始新题。';exercise=null;return;}
 exercise={step,level:0};
 $('exerciseTitle').textContent='轮到你推理';
 $('exerciseBody').textContent='请观察棋盘，判断下一步应该在哪个格子填写什么数字。可以先独立思考，再逐级获取提示。';
 $('exerciseAnswer').value='';
 $('exerciseHint').textContent='提示尚未 раскры';$('exerciseHint').textContent='提示尚未显示';
 $('exerciseSubmit').disabled=false;
 setStatus('自主练习已开始');
}
function revealExerciseHint(){
 if(!exercise){toast('请先开始自主练习');return;}
 exercise.level=Math.min(3,exercise.level+1);
 const s=exercise.step,cell=cellName(s.place.i),n=s.place.n;
 const messages=[
  '技巧方向：'+s.title+'。先检查每个空格的候选数，以及数字在行、列、宫中的可放位置。',
  '重点位置：'+cell+'。请检查这个格子所在的行、列和 3×3 宫。',
  '完整提示：'+cell+' 应填写 '+n+'。'+s.text
 ];
 $('exerciseHint').textContent=messages[exercise.level-1];
 if(exercise.level===3)$('exerciseAnswer').value=String(n);
}
function submitExercise(){
 if(!exercise){toast('请先开始自主练习');return;}
 const raw=$('exerciseAnswer').value.trim(),n=Number(raw),s=exercise.step;
 if(!/^[1-9]$/.test(raw)){toast('请输入 1 到 9 的数字');return;}
 if(n!==s.place.n){recordExerciseError(s,n);toast('答案不正确，再检查候选数');$('exerciseBody').textContent='这个数字与当前逻辑推导不符。可以重新检查，也可以获取下一等级提示。';return;}
 pushHistory();recordDailyPractice();values[s.place.i]=n;notes[s.place.i].clear();eliminated[s.place.i].clear();selected=s.place.i;hints+=exercise.level>0?1:0;recordTechnique(s.techId);
 $('exerciseTitle').textContent='判断正确';
 $('exerciseBody').textContent='正确。'+s.text+(s.skipped?' 在此之前，推理引擎还进行了 '+s.skipped+' 次候选数排除。':'');
 $('exerciseHint').textContent='本步使用技巧：'+s.title;
 $('exerciseSubmit').disabled=true;
 exercise=null;render();if(values.every((v,i)=>v===solution[i]))finish();else setStatus('自主练习完成，继续下一步');
}
function clearExercise(){
 exercise=null;$('exerciseTitle').textContent='准备开始';$('exerciseBody').textContent='系统会从当前棋盘中寻找一个可通过逻辑推理确定的数字。你需要先独立判断，再提交答案。';$('exerciseHint').textContent='提示尚未显示';$('exerciseAnswer').value='';$('exerciseSubmit').disabled=false;
}


const DRILLS=[
{id:'naked-single',tier:'基础',difficulty:'入门',title:'唯一候选数',question:'R2C3 的候选数经过同行、同列和同宫排除后只剩下 {4}。下一步应当怎样处理？',choices:['在 R2C3 填入 4','在 R2C3 填入 7','删除 R2C3 的候选数 4','暂时不能确定'],answer:0,solution:'R2C3 只有一个候选数 4。一个空格若只剩一个合法候选数，该数字就是此格的确定值。',standard:'R2C3 = 4',why:'其他数字均已被同行、同列或同宫中的已知数字排除。'},
{id:'hidden-single',tier:'基础',difficulty:'入门',title:'隐性唯一数',question:'检查第4行时，数字 7 只可能出现在 C2。该行其他空格都不能放入 7。应得出什么结论？',choices:['R4C2 必须填 7','R4C2 必须填 2','第4行可以暂时不放 7','把第4行其他格的 7 全部删除即可'],answer:0,solution:'一个数字在某个单元（行、列或宫）中只剩一个可放位置，这个位置就必须使用该数字。',standard:'R4C2 = 7',why:'判断依据是数字 7 在整行中的位置唯一，不要求该格自身只有一个候选数。'},
{id:'naked-pair',tier:'进阶',difficulty:'进阶',title:'裸数对',question:'第1行中，R1C2 和 R1C6 的候选数都恰好是 {2,8}。R1C4 的候选数为 {2,5,8}。可以进行哪项排除？',choices:['从 R1C4 删除 2 和 8','从 R1C4 删除 5','在 R1C2 填 2，R1C6 填 8','从第1列所有格删除 2 和 8'],answer:0,solution:'两个格子只能由 2 和 8 占据，且这两个格子位于同一行。因此第1行其他格不能再使用 2 或 8。',standard:'R1C4 删除候选数 2、8',why:'裸数对只对共同所属的单元产生排除作用，不能扩展到整列或其他宫。'},
{id:'hidden-pair',tier:'进阶',difficulty:'进阶',title:'隐性数对',question:'第2行中，数字 3 和 9 都只出现在 C1、C5。R2C1 候选数为 {1,3,6,9}，R2C5 为 {3,4,7,9}。应如何处理？',choices:['R2C1、R2C5 都只保留 {3,9}','从 R2C1 删除 3、9','把 3 和 9 从第2行其他格全部删除，但不调整这两格','在 R2C1 填 3，R2C5 填 9'],answer:0,solution:'数字 3 和 9 在这一行仅能放入同样的两个格子，因此这两个格子必须由 3、9 占据。',standard:'R2C1、R2C5 候选数均缩减为 {3,9}',why:'隐性数对的关键是两个数字的候选位置集合相同且恰好只有两个位置。'},
{id:'pointing',tier:'进阶',difficulty:'进阶',title:'宫内排除（指向数）',question:'左上角 3×3 宫内，数字 6 的候选位置只有 R1C1 和 R2C1，全部落在第1列。可以排除哪里？',choices:['从第1列、宫外的格子删除候选数 6','从左上角宫内删除候选数 6','从第1行所有格删除候选数 6','从第1列所有格删除候选数 6，包括宫内格'],answer:0,solution:'左上宫中的 6 必须落在第1列，因此第1列其他宫的格子不能再放 6。',standard:'删除第4至9行 C1 的候选数 6（仅针对仍为空且含6的格子）',why:'排除范围是同一行或列中、位于该宫之外的格子。'},
{id:'claiming',tier:'进阶',difficulty:'进阶',title:'区块摒除',question:'第5行中，数字 4 的候选位置只有 C2、C3，两格都位于中左宫（R4–R6、C1–C3）。可以得出什么结论？',choices:['从该宫内第5行以外的格子删除候选数 4','从第5行删除候选数 4','从中左宫所有格删除候选数 4','从第2、3列所有格删除候选数 4'],answer:0,solution:'第5行的 4 必须落在中左宫，因此这个宫中不属于第5行的其他格不能放 4。',standard:'从 R4C1、R4C2、R4C3、R6C1、R6C2、R6C3 中符合条件的空格排除 4',why:'区块摒除与宫内排除方向相反：先由行或列锁定宫，再在宫内排除。'},
{id:'naked-triple',tier:'高级',difficulty:'高级',title:'裸数三数组',question:'第3行中，R3C1={1,2}、R3C4={2,3}、R3C8={1,3}。R3C6={1,4}。可以排除什么？',choices:['从 R3C6 删除候选数 1','从 R3C6 删除候选数 4','从第3行其他格删除候选数 4','在三个格中分别确定 1、2、3 的位置'],answer:0,solution:'三个格子的候选数并集恰好为 {1,2,3}，这三个数字必然占据这三个格子。因此第3行其他格不能再出现 1、2、3。',standard:'R3C6 删除候选数 1',why:'裸数三数组不要求三个格子各自都是两个候选数；关键是候选数并集恰好包含三个数字。'},
{id:'hidden-triple',tier:'高级',difficulty:'高级',title:'隐性三数组',question:'第5行中，数字 2、5、8 的候选位置都只在 C1、C4、C7。三个格子的其他候选数分别为：C1 还有 1，C4 还有 3，C7 还有 9。应怎样处理？',choices:['R5C1、R5C4、R5C7 分别删除 1、3、9','从第5行其他格删除 2、5、8','只保留 R5C1 的 2、5、8','把 1、3、9 从整个棋盘删除'],answer:0,solution:'数字 2、5、8 只能由这三个格子容纳，所以这三个格子只能保留 2、5、8，其他候选数都可以删除。',standard:'R5C1 删除1；R5C4 删除3；R5C7 删除9',why:'隐性三数组关注三个数字的候选位置集合，而不是三个格子的候选数并集。'},
{id:'naked-quad',tier:'高级',difficulty:'高级',title:'裸数四数组',question:'第8行中，C1={1,2}、C3={2,3}、C5={3,4}、C9={1,4}。R8C6={2,7}。可以排除什么？',choices:['从 R8C6 删除候选数 2','从 R8C6 删除候选数 7','从第8行其他格删除候选数 7','无法形成四数组'],answer:0,solution:'四个格子的候选数并集恰好是 {1,2,3,4}，这四个数字必然占据这四格。因此第8行其他格不能再出现这四个数字。',standard:'R8C6 删除候选数 2',why:'四数组的判断依据是四个格子的候选数并集恰好为四个数字。'},
{id:'hidden-quad',tier:'高级',difficulty:'高级',title:'隐性四数组',question:'第7行中，数字 1、3、6、8 的候选位置都只出现在 C1、C3、C5、C9。四格还分别含有其他候选数。应如何处理？',choices:['这四个格子只保留 {1,3,6,8}，删除其他候选数','从第7行其他格删除 1、3、6、8','将四个数字直接填入 C1、C3、C5、C9','只删除四格中重复最多的候选数'],answer:0,solution:'四个数字只能出现在这四个格子，因此这四格必然由这四个数字占据，可以删除它们的其他候选数。',standard:'R7C1、C3、C5、C9 仅保留 {1,3,6,8}',why:'隐性四数组要求四个数字的候选位置并集恰好为四个格子。'},
{id:'x-wing',tier:'高级',difficulty:'高级',title:'X-Wing（鱼形技巧）',question:'数字 9 在第2行和第7行都只出现在第3列、第8列，形成矩形。R5C3 也有候选数 9。应如何处理？',choices:['从 R5C3 删除候选数 9','从 R5C8 删除候选数 9，但保留 R5C3','从第2行和第7行删除 9','从第3列所有格删除 9'],answer:0,solution:'两行中的 9 必须分别占据第3列和第8列，两个列位置被这两行锁定。因此其他行的这两列不能再放 9。',standard:'R5C3 删除候选数 9（同理可检查其他非第2、7行的第3、8列）',why:'X-Wing 是两条行与两条列形成的候选数矩形，排除方向落在交叉列（或交叉行）的其他位置。'},
{id:'swordfish',tier:'专家',difficulty:'专家',title:'Swordfish（剑鱼）',question:'数字 6 在第1、4、8行中的候选列分别为：第1行 C2、C5；第4行 C2、C5、C9；第8行 C5、C9。R6C5 有候选数 6。可以排除什么？',choices:['从 R6C5 删除候选数 6','从第1行 C2 删除候选数 6','从第4行 C5 删除候选数 6','从第8行 C9 删除候选数 6'],answer:0,solution:'三条行中的数字 6 只能落在 C2、C5、C9 这三列。三行必须分别占据这三列，因此其他行在这三列上的候选 6 均可排除。',standard:'R6C5 删除候选数 6',why:'剑鱼是 X-Wing 的三线扩展。三条基准线的候选位置并集必须恰好落在三条交叉线上。'},
{id:'xy-wing',tier:'专家',difficulty:'专家',title:'XY-Wing（双翼）',question:'枢轴 R5C5={2,7}；翼格 R5C2={2,9}；翼格 R2C5={7,9}。目标格 R2C2={1,9} 同时看见两个翼格。应如何处理？',choices:['从 R2C2 删除候选数 9','从 R2C2 删除候选数 1','从枢轴 R5C5 删除候选数 2、7','从两个翼格都删除候选数 9'],answer:0,solution:'枢轴若取 2，则 R5C2 只能取 9；枢轴若取 7，则 R2C5 只能取 9。无论哪种情况，两个翼格中必有一个取 9。R2C2 同时看见两个翼格，因此不能取 9。',standard:'R2C2 删除候选数 9',why:'XY-Wing 需要三个双候选格构成枢轴与两个翼格，且目标格必须同时看见两个翼格。'}
];
let drillState={id:null,selected:-1,answered:false};
function renderDrill(){
 const select=$('drillTechnique');select.innerHTML='';
 const all=document.createElement('option');all.value='all';all.textContent='全部技巧（随机抽题）';select.append(all);
 for(const t of TECHNIQUES){const o=document.createElement('option');o.value=t.id;o.textContent=t.tier+' · '+t.name;select.append(o);}
 const data=savedStats.drillProgress||{};
 $('drillCompleted').textContent=Object.values(data).filter(x=>x&&x.correct).length+' / 13';
 $('drillAttempts').textContent=Object.values(data).reduce((sum,x)=>sum+(x?.attempts||0),0)+' 次';
 const grid=$('drillProgressList');grid.innerHTML='';
 for(const t of TECHNIQUES){const p=data[t.id]||{attempts:0,correct:0};const row=document.createElement('div');row.className='drill-progress-row';const name=document.createElement('span');name.textContent=t.name;const count=document.createElement('b');count.textContent=p.correct?'已掌握':'未完成';const small=document.createElement('small');small.textContent=p.attempts+' 次作答';row.append(name,count,small);grid.append(row);}
}
function startDrill(){
 const selected=$('drillTechnique').value;
 const pool=DRILLS.filter(d=>selected==='all'||d.id===selected);
 const item=pool[Math.floor(Math.random()*pool.length)];
 drillState={id:item.id,selected:-1,answered:false,item};
 $('drillTier').textContent=item.tier+' · '+item.difficulty;
 $('drillTitle').textContent=item.title;
 $('drillQuestion').textContent=item.question;
 $('drillFeedback').textContent='选择你认为正确的结论，再提交答案。';
 $('drillOptions').innerHTML='';
 item.choices.forEach((choice,index)=>{const b=document.createElement('button');b.type='button';b.className='drill-option';b.textContent=String.fromCharCode(65+index)+'．'+choice;b.addEventListener('click',()=>{if(drillState.answered)return;drillState.selected=index;$('drillOptions').querySelectorAll('.drill-option').forEach((x,i)=>x.classList.toggle('chosen',i===index));});$('drillOptions').append(b);});
 $('drillSolution').hidden=true;$('drillSubmit').disabled=false;
}
function submitDrill(){
 if(!drillState.item||drillState.answered||drillState.selected<0){toast('请先选择一个答案');return;}
 const d=drillState.item,ok=drillState.selected===d.answer;
 savedStats.drillProgress=savedStats.drillProgress||{};
 const p=savedStats.drillProgress[d.id]||{attempts:0,correct:0};
 p.attempts++;if(ok)p.correct++;savedStats.drillProgress[d.id]=p;
 if(!ok){savedStats.errors=savedStats.errors||[];savedStats.errors.unshift({date:today(),level:d.id,cell:d.title,entered:'选项 '+String.fromCharCode(65+drillState.selected),answer:'选项 '+String.fromCharCode(65+d.answer),exercise:true,techId:d.id});savedStats.errors=savedStats.errors.slice(0,30);}
 else {recordDailyPractice();}
 persist();drillState.answered=true;
 $('drillFeedback').textContent=ok?'回答正确。'+d.why:'回答不正确。正确答案是 '+String.fromCharCode(65+d.answer)+'。'+d.why;
 $('drillSolution').hidden=false;
 $('drillStandard').textContent='标准答案：'+d.standard;
 $('drillExplanation').textContent=d.solution;
 $('drillSubmit').disabled=true;
 renderDrill();renderDailyGoal();renderMistakeLog();
}

function solveCount(grid,limit=2){let count=0;function visit(){if(count>=limit)return;let best=-1,opts=null;for(let i=0;i<81;i++)if(!grid[i]){const cs=candidates(grid,i);if(!opts||cs.length<opts.length){best=i;opts=cs;if(cs.length<2)break;}}if(best<0){count++;return;}for(const n of opts){grid[best]=n;visit();grid[best]=0;if(count>=limit)return;}}visit();return count;}
function fillGrid(grid,rng){let best=-1,opts=null;for(let i=0;i<81;i++)if(!grid[i]){const cs=candidates(grid,i);if(!opts||cs.length<opts.length){best=i;opts=cs;if(cs.length===1)break;}}if(best<0)return true;for(const n of shuffle(opts,rng)){grid[best]=n;if(fillGrid(grid,rng))return true;grid[best]=0;}return false;}
function generate(levelName,seedValue){const rng=seedValue?seeded(seedValue):Math.random;const solved=Array(81).fill(0);fillGrid(solved,rng);const puz=solved.slice();const order=shuffle(Array.from({length:81},(_,i)=>i),rng);const target=LEVELS[levelName].clues;let remaining=81;for(const i of order){if(remaining<=target)break;if(!puz[i])continue;const old=puz[i];puz[i]=0;if(solveCount(puz.slice(),2)===1)remaining--;else puz[i]=old;}return{puzzle:puz,solution:solved};}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>el.classList.remove('show'),2500);}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function startClock(){if(timerId)clearInterval(timerId);timerId=setInterval(()=>{if(running&&!won){seconds++;$('timer').textContent=formatTime(seconds);}},1000);}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(savedStats));}catch{}}
function recordTechnique(id){if(!id)return;savedStats.techniques=savedStats.techniques||{};savedStats.techniques[id]=(savedStats.techniques[id]||0)+1;persist();renderLearningStats();}
function recordError(i,n){savedStats.errors=savedStats.errors||[];if(savedStats.errors.some(e=>e.game===gameKey&&e.index===i&&e.entered===n))return;savedStats.errors.unshift({game:gameKey,date:today(),level,cell:cellName(i),index:i,entered:n,answer:solution[i]});savedStats.errors=savedStats.errors.slice(0,30);persist();renderMistakeLog();}
function renderMistakeLog(){const list=$('mistakeList');if(!list)return;list.innerHTML='';const items=(savedStats.errors||[]).slice(0,6);if(!items.length){const p=document.createElement('p');p.className='empty-mistakes';p.textContent='目前没有错题记录。做题时出现的错误会保存在这里。';list.append(p);return;}for(const e of items){const row=document.createElement('div');row.className='mistake-row';const left=document.createElement('span');left.textContent=e.date+' · '+(LEVELS[e.level]?.name||'专项训练')+' · '+e.cell;const right=document.createElement('b');right.textContent=e.entered+' → '+e.answer;row.append(left,right);list.append(row);}}

function recordDailyPractice(){
 savedStats.practiceDays=savedStats.practiceDays||{};
 const day=today();savedStats.practiceDays[day]=(savedStats.practiceDays[day]||0)+1;
 persist();renderDailyGoal();
}
function recordExerciseError(step,entered){
 savedStats.errors=savedStats.errors||[];
 savedStats.errors.unshift({game:gameKey,date:today(),level,cell:cellName(step.place.i),index:step.place.i,entered,answer:step.place.n,techId:step.techId,exercise:true});
 savedStats.errors=savedStats.errors.slice(0,30);persist();renderMistakeLog();renderDailyGoal();
}
function renderDailyGoal(){
 const days=savedStats.practiceDays||{},day=today(),count=days[day]||0,goal=3;
 $('dailyGoalCount').textContent=Math.min(count,goal)+' / '+goal;
 $('dailyGoalBar').style.width=Math.min(100,count/goal*100)+'%';
 let streak=0,d=new Date(day+'T12:00:00');
 for(let i=0;i<365;i++){const key=d.toLocaleDateString('sv-SE');if(!days[key])break;streak++;d.setDate(d.getDate()-1);}
 $('dailyStreak').textContent=streak+' 天';
 const errors=(savedStats.errors||[]).filter(e=>e.exercise&&e.techId);
 const counts={};for(const e of errors)counts[e.techId]=(counts[e.techId]||0)+1;
 const weak=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
 const tech=weak&&TECHNIQUES.find(t=>t.id===weak[0]);
 $('learningRecommendation').textContent=tech?'近期在「'+tech.name+'」练习中出现过 '+weak[1]+' 次错误，建议回看该技巧课程，再做几道针对性练习。':'目前还没有足够的练习错题数据。完成自主练习后，系统会根据错误情况推荐需要复习的技巧。';
}

function snapshot(){return{values:values.slice(),notes:notes.map(s=>[...s]),eliminated:eliminated.map(s=>[...s]),showCandidates,lastStep:selected>=0&&lastStep?{...lastStep,cells:[...lastStep.cells],remove:lastStep.remove?.map(x=>[...x])}:lastStep,selected,mistakes,hints,lessonTitle:$('lessonTitle').textContent,lessonBody:$('lessonBody').textContent};}
function pushHistory(){history.push(snapshot());if(history.length>120)history.shift();future=[];updateUndoRedo();}
function restore(s){values=s.values.slice();notes=s.notes.map(a=>[...a]);eliminated=(s.eliminated||Array.from({length:81},()=>[])).map(a=>new Set(a));showCandidates=!!s.showCandidates;lastStep=s.lastStep||null;selected=s.selected;mistakes=s.mistakes;hints=s.hints;$('lessonTitle').textContent=s.lessonTitle||'推理状态已恢复';$('lessonBody').textContent=s.lessonBody||'可以继续下一步推理。';render();}
function updateUndoRedo(){$('undoBtn').disabled=!history.length;$('redoBtn').disabled=!future.length;}
function conflictMap(){const out=new Set();for(let i=0;i<81;i++){if(!values[i])continue;const r=Math.floor(i/9),c=i%9;for(let k=0;k<9;k++){const a=r*9+k,b=k*9+c;if(a!==i&&values[a]===values[i]){out.add(i);out.add(a);}if(b!==i&&values[b]===values[i]){out.add(i);out.add(b);}}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=br;y<br+3;y++)for(let x=bc;x<bc+3;x++){const j=y*9+x;if(j!==i&&values[j]===values[i]){out.add(i);out.add(j);}}}return out;}
function renderLearningStats(){const data=savedStats.techniques||{};const used=Object.values(data).filter(v=>v>0).length;$('techniqueCount').textContent=used+' / 13';$('techniqueProgress').style.width=(used/13*100)+'%';$('techniqueUsage').textContent=Object.entries(data).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,n])=>(TECHNIQUES.find(t=>t.id===id)?.name||id)+' '+n+'次').join(' · ')||'完成推理步骤后，这里会记录你使用过的技巧。';const grid=$('courseGrid');grid.innerHTML='';for(const t of TECHNIQUES){const row=document.createElement('div');row.className='technique-row';const label=document.createElement('span');label.className='technique-label';label.textContent=t.name;const tier=document.createElement('small');tier.textContent=t.tier;const count=document.createElement('b');count.textContent=(data[t.id]||0)+' 次';row.append(label,tier,count);grid.append(row);}}
const TECHNIQUES=[{id:'naked-single',name:'裸数',tier:'基础',desc:'一个空格经过同行、同列和同宫排除后，只剩一个候选数。'},{id:'hidden-single',name:'隐性唯一数',tier:'基础',desc:'某个数字在一行、一列或一个宫中只剩一个可放位置。'},{id:'naked-pair',name:'裸数对',tier:'进阶',desc:'同一单元内两个格子拥有完全相同的两个候选数，这两个数字可从其他格排除。'},{id:'hidden-pair',name:'隐性数对',tier:'进阶',desc:'同一单元内两个数字只出现在相同的两个格子，这两个格子只能保留这两个数字。'},{id:'pointing',name:'宫内排除',tier:'进阶',desc:'一个宫内某数字的候选位置全部位于同一行或同一列，可从该行列的宫外格排除该数字。'},{id:'claiming',name:'区块摒除',tier:'进阶',desc:'一行或一列中某数字的候选位置全部落在同一个宫，可从该宫其他格排除该数字。'},{id:'naked-triple',name:'裸数三数组',tier:'高级',desc:'同一单元三个格子的候选数并集恰好是三个数字，这三个数字可从单元其他格排除。'},{id:'hidden-triple',name:'隐性三数组',tier:'高级',desc:'同一单元三个数字只出现在相同的三个格子，这些格子可删除其他候选数。'},{id:'naked-quad',name:'裸数四数组',tier:'高级',desc:'同一单元四个格子的候选数并集恰好是四个数字，可从这四格排除其他候选数。'},{id:'hidden-quad',name:'隐性四数组',tier:'高级',desc:'同一单元四个数字只出现在相同的四个格子，这四格可排除其他候选数。'},{id:'x-wing',name:'X-Wing',tier:'高级',desc:'同一数字在两行中都只出现在相同的两列，形成矩形，可从其他行的这两列排除该数字。'},{id:'swordfish',name:'Swordfish',tier:'专家',desc:'X-Wing 的三线扩展：某数字在三条行（或列）中的候选位置仅落在相同的三条交叉线上。'},{id:'xy-wing',name:'XY-Wing',tier:'专家',desc:'由一个双候选枢轴和两个双候选翼格构成，无论枢轴取哪一个候选数，总有一个翼格取共同候选 z。'}];
function render(){const board=$('board');board.innerHTML='';const conflicts=conflictMap();const selVal=selected>=0?values[selected]:0;for(let i=0;i<81;i++){const r=Math.floor(i/9),c=i%9,cell=document.createElement('button');cell.type='button';cell.className='cell';cell.setAttribute('role','gridcell');cell.setAttribute('aria-label',`第${r+1}行第${c+1}列，${values[i]||'空格'}`);if(puzzle[i])cell.classList.add('given');if(selected===i)cell.classList.add('selected');else if(selected>=0&&(Math.floor(selected/9)===r||selected%9===c||Math.floor(Math.floor(selected/27))===Math.floor(r/3)&&Math.floor(selected%9/3)===Math.floor(c/3)))cell.classList.add('peer');if(selVal&&values[i]===selVal)cell.classList.add('same-number');if(conflicts.has(i))cell.classList.add('conflict');if(values[i]){cell.textContent=values[i];}else if(notes[i].size||showCandidates&&!values[i]){const wrap=document.createElement('span');wrap.className='notes'+(showCandidates?' auto-notes':'');const shown=showCandidates&&!values[i]?candidateList(i):[...notes[i]];for(let n=1;n<=9;n++){const s=document.createElement('span');s.textContent=shown.includes(n)?n:'';wrap.append(s);}cell.append(wrap);}if(lastStep&&lastStep.cells.includes(i))cell.classList.add('logic-focus');cell.addEventListener('click',()=>{selected=i;render();});board.append(cell);}
const pad=$('numberPad');pad.innerHTML='';for(let n=1;n<=9;n++){const count=values.filter(v=>v===n).length,b=document.createElement('button');b.className='number-key';b.type='button';b.disabled=count===9||won;b.innerHTML=String(n)+'<small>'+count+'/9</small>';b.addEventListener('click',()=>inputNumber(n));pad.append(b);}
const filled=values.filter(Boolean).length,empty=81-filled,pct=Math.round(filled/81*100);$('filledCount').textContent='已填写 '+filled+' / 81';$('remaining').textContent=empty;$('progressPct').textContent=pct+'%';$('progressBar').style.width=pct+'%';$('mistakes').textContent=mistakes;$('hints').textContent=hints;$('notesBtn').classList.toggle('active',notesMode);$('candidatesBtn').classList.toggle('active',showCandidates);$('notesBtn').setAttribute('aria-pressed',String(notesMode));$('candidatesBtn').setAttribute('aria-pressed',String(showCandidates));updateUndoRedo();}
function setStatus(t){$('statusText').textContent=t;}
function inputNumber(n){if(won||selected<0){toast('请先选择一个空格');return;}if(puzzle[selected]){toast('题目给定的数字不能修改');return;}pushHistory();if(notesMode){if(values[selected]){toast('请先擦除格子中的数字');return;}if(notes[selected].has(n))notes[selected].delete(n);else notes[selected].add(n);setStatus('候选数已更新');render();return;}if(values[selected]===n){values[selected]=0;}else{values[selected]=n;notes[selected].clear();}if(values[selected]&&values[selected]!==solution[selected]){mistakes++;recordError(selected,values[selected]);setStatus('这个数字不正确，已加入错题复盘');}eliminated=Array.from({length:81},()=>new Set());lastStep=null;const conflicts=conflictMap();if(conflicts.has(selected)){if(values[selected]===solution[selected])mistakes++;setStatus('这个数字与同行、同列或同宫数字冲突');}else if(values[selected]===solution[selected]){setStatus('数字已填写');}render();if(values.every((v,i)=>v===solution[i]))finish();}
function erase(){if(won||selected<0||puzzle[selected])return;if(!values[selected]&&!notes[selected].size)return;pushHistory();values[selected]=0;notes[selected].clear();eliminated=Array.from({length:81},()=>new Set());lastStep=null;render();setStatus('已擦除');}
function undo(){if(!history.length)return;future.push(snapshot());restore(history.pop());}
function redo(){if(!future.length)return;history.push(snapshot());restore(future.pop());}
function getHint(){if(won)return;if(conflictMap().size){toast('棋盘存在重复数字，请先修正冲突再进行逻辑推理');setStatus('请先修正棋盘中的冲突');return;}const found=findLogicalStep();if(!found){$('lessonTitle').textContent='暂未找到可识别的下一步';$('lessonBody').textContent='当前局面可能需要尚未实现的高级技巧，或需要先补充候选数。可以尝试显示候选数，检查前面的推理。';lastStep=null;setStatus('当前技巧库暂未找到下一步');render();return;}pushHistory();hints++;lastStep=found;recordTechnique(found.techId);if(found.kind==='place'){values[found.place.i]=found.place.n;notes[found.place.i].clear();selected=found.place.i;eliminated[found.place.i].clear();$('lessonTitle').textContent=found.title+' · '+cellName(found.place.i)+' = '+found.place.n;$('lessonBody').textContent=found.text+' 已按这一步推理填入棋盘。';setStatus('已应用一步逻辑推理');}else{for(const [i,n] of found.remove)eliminated[i].add(n);selected=found.cells[0];$('lessonTitle').textContent=found.title+' · 排除 '+found.remove.length+' 个候选数';$('lessonBody').textContent=found.text+' 已从候选数中排除：'+found.remove.map(([i,n])=>cellName(i)+' 的 '+n).join('、')+'。';setStatus('已应用候选数排除，继续下一步');}render();if(values.every((v,i)=>v===solution[i]))finish();}
function checkBoard(){const conflicts=conflictMap();let wrong=[];for(let i=0;i<81;i++)if(values[i]&&values[i]!==solution[i]){wrong.push(i);recordError(i,values[i]);}if(conflicts.size){setStatus('发现 '+conflicts.size+' 个冲突格，请检查红色标记');toast('有数字违反行、列或宫的规则');}else if(wrong.length){setStatus('当前无重复数字，但有 '+wrong.length+' 个数字不正确');toast('部分数字不正确，继续推理');}else{const empty=values.filter(v=>!v).length;setStatus(empty?'目前填写正确，还剩 '+empty+' 格':'全部正确');toast(empty?'当前已填数字正确':'全部正确，完成挑战');}render();if(!values.includes(0)&&values.every((v,i)=>v===solution[i]))finish();}
function finish(){if(won)return;won=true;running=false;clearInterval(timerId);savedStats.played++;savedStats.won++;savedStats.best[level]=Math.min(savedStats.best[level]||Infinity,seconds);savedStats.last={date:today(),level,time:seconds};persist();$('winSummary').textContent='难度：'+LEVELS[level].name+' · 用时：'+formatTime(seconds)+' · 提示：'+hints+' 次';$('winModal').hidden=false;setStatus('完成！本局所有数字正确。');render();}
function solveAll(){if(won)return;if(!confirm('确定展示完整答案？当前进度将结束。'))return;values=solution.slice();notes=Array.from({length:81},()=>new Set());won=true;running=false;clearInterval(timerId);render();setStatus('已展示完整答案');toast('答案已展示，本局不计入完成成绩');}
function newGame(levelName=level,daily=false){level=levelName;exercise=null;const seed=daily?Number(today().replaceAll('-',''))+Object.keys(LEVELS).indexOf(level)*1009:null;const data=generate(level,seed);puzzle=data.puzzle;solution=data.solution;gameKey=puzzle.join('')+'-'+today()+'-'+level+'-'+Date.now();values=puzzle.slice();notes=Array.from({length:81},()=>new Set());selected=-1;notesMode=false;showCandidates=false;eliminated=Array.from({length:81},()=>new Set());lastStep=null;mistakes=0;hints=0;seconds=0;won=false;running=true;history=[];future=[];$('timer').textContent='00:00';$('levelTitle').textContent=LEVELS[level].name;document.querySelectorAll('.difficulty').forEach(b=>b.classList.toggle('active',b.dataset.level===level));$('winModal').hidden=true;setStatus(daily?'每日挑战已开始':'新游戏已开始');render();startClock();}
function moveSelection(delta){if(selected<0){selected=0;}else selected=Math.max(0,Math.min(80,selected+delta));render();}
function toggleTheme(){document.body.classList.toggle('dark');localStorage.setItem('sudoku-theme',document.body.classList.contains('dark')?'dark':'light');}
document.querySelectorAll('.difficulty').forEach(b=>b.addEventListener('click',()=>{level=b.dataset.level;document.querySelectorAll('.difficulty').forEach(x=>x.classList.toggle('active',x===b));}));
$('newGameBtn').addEventListener('click',()=>newGame(level));$('dailyBtn').addEventListener('click',()=>newGame(level,true));
$('nextGameBtn').addEventListener('click',()=>newGame(level));
$('closeModalBtn').addEventListener('click',()=>$('winModal').hidden=true);
$('notesBtn').addEventListener('click',()=>{notesMode=!notesMode;render();setStatus(notesMode?'笔记模式：选择数字记录候选数':'普通填写模式');});
$('eraseBtn').addEventListener('click',erase);$('undoBtn').addEventListener('click',undo);$('redoBtn').addEventListener('click',redo);
$('hintBtn').addEventListener('click',getHint);$('exerciseStart').addEventListener('click',beginExercise);$('exerciseHintBtn').addEventListener('click',revealExerciseHint);$('exerciseSubmit').addEventListener('click',submitExercise);$('exerciseReset').addEventListener('click',clearExercise);$('drillStart').addEventListener('click',startDrill);$('drillSubmit').addEventListener('click',submitDrill);$('drillTechnique').addEventListener('change',startDrill);$('candidatesBtn').addEventListener('click',()=>{showCandidates=!showCandidates;render();setStatus(showCandidates?'正在显示逻辑候选数':'已隐藏逻辑候选数');});$('checkBtn').addEventListener('click',checkBoard);$('solveBtn').addEventListener('click',solveAll);$('themeBtn').addEventListener('click',toggleTheme);
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key>='1'&&e.key<='9'){e.preventDefault();inputNumber(Number(e.key));}else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();erase();}else if(e.key.toLowerCase()==='n'){notesMode=!notesMode;render();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}else if(e.key==='ArrowUp'){e.preventDefault();moveSelection(-9);}else if(e.key==='ArrowDown'){e.preventDefault();moveSelection(9);}else if(e.key==='ArrowLeft'){e.preventDefault();moveSelection(-1);}else if(e.key==='ArrowRight'){e.preventDefault();moveSelection(1);}});
$('dateLabel').textContent='每日挑战 · '+today();
if(localStorage.getItem('sudoku-theme')==='dark')document.body.classList.add('dark');
$('lessonTitle').textContent='等待开始推理';$('lessonBody').textContent='点击“下一步推理”，系统会按逻辑顺序识别唯一候选、唯一位置、数对、区块摒除和 X-Wing，并解释每一步的依据。';
renderLearningStats();renderMistakeLog();renderDailyGoal();renderDrill();newGame('easy',false);startDrill();
})();