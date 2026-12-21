(() => {
'use strict';
const $=id=>document.getElementById(id);
const SIZE=9, BOX=3, STORE='xblog-sudoku-v1';
const LEVELS={easy:{name:'简单',clues:43},medium:{name:'普通',clues:37},hard:{name:'困难',clues:32},expert:{name:'专家',clues:28}};
let level='easy', puzzle=[],solution=[],values=[],notes=[],selected=-1,notesMode=false,mistakes=0,hints=0,seconds=0,running=false,won=false,history=[],future=[],timerId=null,toastId=null;
let savedStats={played:0,won:0,best:{},last:null,techniques:{}};
let eliminated=Array.from({length:81},()=>new Set()),showCandidates=false,lastStep=null;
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
    if(spots.length!==subsetSize)continue;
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

function solveCount(grid,limit=2){let count=0;function visit(){if(count>=limit)return;let best=-1,opts=null;for(let i=0;i<81;i++)if(!grid[i]){const cs=candidates(grid,i);if(!opts||cs.length<opts.length){best=i;opts=cs;if(cs.length<2)break;}}if(best<0){count++;return;}for(const n of opts){grid[best]=n;visit();grid[best]=0;if(count>=limit)return;}}visit();return count;}
function fillGrid(grid,rng){let best=-1,opts=null;for(let i=0;i<81;i++)if(!grid[i]){const cs=candidates(grid,i);if(!opts||cs.length<opts.length){best=i;opts=cs;if(cs.length===1)break;}}if(best<0)return true;for(const n of shuffle(opts,rng)){grid[best]=n;if(fillGrid(grid,rng))return true;grid[best]=0;}return false;}
function generate(levelName,seedValue){const rng=seedValue?seeded(seedValue):Math.random;const solved=Array(81).fill(0);fillGrid(solved,rng);const puz=solved.slice();const order=shuffle(Array.from({length:81},(_,i)=>i),rng);const target=LEVELS[levelName].clues;let remaining=81;for(const i of order){if(remaining<=target)break;if(!puz[i])continue;const old=puz[i];puz[i]=0;if(solveCount(puz.slice(),2)===1)remaining--;else puz[i]=old;}return{puzzle:puz,solution:solved};}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>el.classList.remove('show'),2500);}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function startClock(){if(timerId)clearInterval(timerId);timerId=setInterval(()=>{if(running&&!won){seconds++;$('timer').textContent=formatTime(seconds);}},1000);}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(savedStats));}catch{}}
function recordTechnique(id){if(!id)return;savedStats.techniques=savedStats.techniques||{};savedStats.techniques[id]=(savedStats.techniques[id]||0)+1;persist();renderLearningStats();}
function snapshot(){return{values:values.slice(),notes:notes.map(s=>[...s]),eliminated:eliminated.map(s=>[...s]),showCandidates,lastStep:selected>=0&&lastStep?{...lastStep,cells:[...lastStep.cells],remove:lastStep.remove?.map(x=>[...x])}:lastStep,selected,mistakes,hints,lessonTitle:$('lessonTitle').textContent,lessonBody:$('lessonBody').textContent};}
function pushHistory(){history.push(snapshot());if(history.length>120)history.shift();future=[];updateUndoRedo();}
function restore(s){values=s.values.slice();notes=s.notes.map(a=>[...a]);eliminated=(s.eliminated||Array.from({length:81},()=>[])).map(a=>new Set(a));showCandidates=!!s.showCandidates;lastStep=s.lastStep||null;selected=s.selected;mistakes=s.mistakes;hints=s.hints;$('lessonTitle').textContent=s.lessonTitle||'推理状态已恢复';$('lessonBody').textContent=s.lessonBody||'可以继续下一步推理。';render();}
function updateUndoRedo(){$('undoBtn').disabled=!history.length;$('redoBtn').disabled=!future.length;}
function conflictMap(){const out=new Set();for(let i=0;i<81;i++){if(!values[i])continue;const r=Math.floor(i/9),c=i%9;for(let k=0;k<9;k++){const a=r*9+k,b=k*9+c;if(a!==i&&values[a]===values[i]){out.add(i);out.add(a);}if(b!==i&&values[b]===values[i]){out.add(i);out.add(b);}}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=br;y<br+3;y++)for(let x=bc;x<bc+3;x++){const j=y*9+x;if(j!==i&&values[j]===values[i]){out.add(i);out.add(j);}}}return out;}
function renderLearningStats(){const data=savedStats.techniques||{};const used=Object.values(data).filter(v=>v>0).length;$('techniqueCount').textContent=used+' / 13';$('techniqueProgress').style.width=(used/13*100)+'%';$('techniqueUsage').textContent=Object.entries(data).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,n])=>(TECHNIQUES.find(t=>t.id===id)?.name||id)+' '+n+'次').join(' · ')||'完成推理步骤后，这里会记录你使用过的技巧。';}
const TECHNIQUES=[{id:'naked-single',name:'裸数',tier:'基础',desc:'一个空格经过同行、同列和同宫排除后，只剩一个候选数。'},{id:'hidden-single',name:'隐性唯一数',tier:'基础',desc:'某个数字在一行、一列或一个宫中只剩一个可放位置。'},{id:'naked-pair',name:'裸数对',tier:'进阶',desc:'同一单元内两个格子拥有完全相同的两个候选数，这两个数字可从其他格排除。'},{id:'hidden-pair',name:'隐性数对',tier:'进阶',desc:'同一单元内两个数字只出现在相同的两个格子，这两个格子只能保留这两个数字。'},{id:'pointing',name:'宫内排除',tier:'进阶',desc:'一个宫内某数字的候选位置全部位于同一行或同一列，可从该行列的宫外格排除该数字。'},{id:'claiming',name:'区块摒除',tier:'进阶',desc:'一行或一列中某数字的候选位置全部落在同一个宫，可从该宫其他格排除该数字。'},{id:'naked-triple',name:'裸数三数组',tier:'高级',desc:'同一单元三个格子的候选数并集恰好是三个数字，这三个数字可从单元其他格排除。'},{id:'hidden-triple',name:'隐性三数组',tier:'高级',desc:'同一单元三个数字只出现在相同的三个格子，这些格子可删除其他候选数。'},{id:'naked-quad',name:'裸数四数组',tier:'高级',desc:'同一单元四个格子的候选数并集恰好是四个数字，可从这四格排除其他候选数。'},{id:'hidden-quad',name:'隐性四数组',tier:'高级',desc:'同一单元四个数字只出现在相同的四个格子，这四格可排除其他候选数。'},{id:'x-wing',name:'X-Wing',tier:'高级',desc:'同一数字在两行中都只出现在相同的两列，形成矩形，可从其他行的这两列排除该数字。'},{id:'swordfish',name:'Swordfish',tier:'专家',desc:'X-Wing 的三线扩展：某数字在三条行（或列）中的候选位置仅落在相同的三条交叉线上。'},{id:'xy-wing',name:'XY-Wing',tier:'专家',desc:'由一个双候选枢轴和两个双候选翼格构成，无论枢轴取哪一个候选数，总有一个翼格取共同候选 z。'}];
function render(){const board=$('board');board.innerHTML='';const conflicts=conflictMap();const selVal=selected>=0?values[selected]:0;for(let i=0;i<81;i++){const r=Math.floor(i/9),c=i%9,cell=document.createElement('button');cell.type='button';cell.className='cell';cell.setAttribute('role','gridcell');cell.setAttribute('aria-label',`第${r+1}行第${c+1}列，${values[i]||'空格'}`);if(puzzle[i])cell.classList.add('given');if(selected===i)cell.classList.add('selected');else if(selected>=0&&(Math.floor(selected/9)===r||selected%9===c||Math.floor(Math.floor(selected/27))===Math.floor(r/3)&&Math.floor(selected%9/3)===Math.floor(c/3)))cell.classList.add('peer');if(selVal&&values[i]===selVal)cell.classList.add('same-number');if(conflicts.has(i))cell.classList.add('conflict');if(values[i]){cell.textContent=values[i];}else if(notes[i].size||showCandidates&&!values[i]){const wrap=document.createElement('span');wrap.className='notes'+(showCandidates?' auto-notes':'');const shown=showCandidates&&!values[i]?candidateList(i):[...notes[i]];for(let n=1;n<=9;n++){const s=document.createElement('span');s.textContent=shown.includes(n)?n:'';wrap.append(s);}cell.append(wrap);}if(lastStep&&lastStep.cells.includes(i))cell.classList.add('logic-focus');cell.addEventListener('click',()=>{selected=i;render();});board.append(cell);}
const pad=$('numberPad');pad.innerHTML='';for(let n=1;n<=9;n++){const count=values.filter(v=>v===n).length,b=document.createElement('button');b.className='number-key';b.type='button';b.disabled=count===9||won;b.innerHTML=String(n)+'<small>'+count+'/9</small>';b.addEventListener('click',()=>inputNumber(n));pad.append(b);}
const filled=values.filter(Boolean).length,empty=81-filled,pct=Math.round(filled/81*100);$('filledCount').textContent='已填写 '+filled+' / 81';$('remaining').textContent=empty;$('progressPct').textContent=pct+'%';$('progressBar').style.width=pct+'%';$('mistakes').textContent=mistakes;$('hints').textContent=hints;$('notesBtn').classList.toggle('active',notesMode);$('candidatesBtn').classList.toggle('active',showCandidates);$('notesBtn').setAttribute('aria-pressed',String(notesMode));$('candidatesBtn').setAttribute('aria-pressed',String(showCandidates));updateUndoRedo();}
function setStatus(t){$('statusText').textContent=t;}
function inputNumber(n){if(won||selected<0){toast('请先选择一个空格');return;}if(puzzle[selected]){toast('题目给定的数字不能修改');return;}pushHistory();if(notesMode){if(values[selected]){toast('请先擦除格子中的数字');return;}if(notes[selected].has(n))notes[selected].delete(n);else notes[selected].add(n);setStatus('候选数已更新');render();return;}if(values[selected]===n){values[selected]=0;}else{values[selected]=n;notes[selected].clear();}eliminated=Array.from({length:81},()=>new Set());lastStep=null;const conflicts=conflictMap();if(conflicts.has(selected)){mistakes++;setStatus('这个数字与同行、同列或同宫数字冲突');}else{setStatus('数字已填写');}render();if(values.every((v,i)=>v===solution[i]))finish();}
function erase(){if(won||selected<0||puzzle[selected])return;if(!values[selected]&&!notes[selected].size)return;pushHistory();values[selected]=0;notes[selected].clear();eliminated=Array.from({length:81},()=>new Set());lastStep=null;render();setStatus('已擦除');}
function undo(){if(!history.length)return;future.push(snapshot());restore(history.pop());}
function redo(){if(!future.length)return;history.push(snapshot());restore(future.pop());}
function getHint(){if(won)return;if(conflictMap().size){toast('棋盘存在重复数字，请先修正冲突再进行逻辑推理');setStatus('请先修正棋盘中的冲突');return;}const found=findLogicalStep();if(!found){$('lessonTitle').textContent='暂未找到可识别的下一步';$('lessonBody').textContent='当前局面可能需要尚未实现的高级技巧，或需要先补充候选数。可以尝试显示候选数，检查前面的推理。';lastStep=null;setStatus('当前技巧库暂未找到下一步');render();return;}pushHistory();hints++;lastStep=found;recordTechnique(found.techId);if(found.kind==='place'){values[found.place.i]=found.place.n;notes[found.place.i].clear();selected=found.place.i;eliminated[found.place.i].clear();$('lessonTitle').textContent=found.title+' · '+cellName(found.place.i)+' = '+found.place.n;$('lessonBody').textContent=found.text+' 已按这一步推理填入棋盘。';setStatus('已应用一步逻辑推理');}else{for(const [i,n] of found.remove)eliminated[i].add(n);selected=found.cells[0];$('lessonTitle').textContent=found.title+' · 排除 '+found.remove.length+' 个候选数';$('lessonBody').textContent=found.text+' 已从候选数中排除：'+found.remove.map(([i,n])=>cellName(i)+' 的 '+n).join('、')+'。';setStatus('已应用候选数排除，继续下一步');}render();if(values.every((v,i)=>v===solution[i]))finish();}
function checkBoard(){const conflicts=conflictMap();let wrong=[];for(let i=0;i<81;i++)if(values[i]&&values[i]!==solution[i])wrong.push(i);if(conflicts.size){setStatus('发现 '+conflicts.size+' 个冲突格，请检查红色标记');toast('有数字违反行、列或宫的规则');}else if(wrong.length){setStatus('当前无重复数字，但有 '+wrong.length+' 个数字不正确');toast('部分数字不正确，继续推理');}else{const empty=values.filter(v=>!v).length;setStatus(empty?'目前填写正确，还剩 '+empty+' 格':'全部正确');toast(empty?'当前已填数字正确':'全部正确，完成挑战');}render();if(!values.includes(0)&&values.every((v,i)=>v===solution[i]))finish();}
function finish(){if(won)return;won=true;running=false;clearInterval(timerId);savedStats.played++;savedStats.won++;savedStats.best[level]=Math.min(savedStats.best[level]||Infinity,seconds);savedStats.last={date:today(),level,time:seconds};persist();$('winSummary').textContent='难度：'+LEVELS[level].name+' · 用时：'+formatTime(seconds)+' · 提示：'+hints+' 次';$('winModal').hidden=false;setStatus('完成！本局所有数字正确。');render();}
function solveAll(){if(won)return;if(!confirm('确定展示完整答案？当前进度将结束。'))return;values=solution.slice();notes=Array.from({length:81},()=>new Set());won=true;running=false;clearInterval(timerId);render();setStatus('已展示完整答案');toast('答案已展示，本局不计入完成成绩');}
function newGame(levelName=level,daily=false){level=levelName;const seed=daily?Number(today().replaceAll('-',''))+Object.keys(LEVELS).indexOf(level)*1009:null;const data=generate(level,seed);puzzle=data.puzzle;solution=data.solution;values=puzzle.slice();notes=Array.from({length:81},()=>new Set());selected=-1;notesMode=false;showCandidates=false;eliminated=Array.from({length:81},()=>new Set());lastStep=null;mistakes=0;hints=0;seconds=0;won=false;running=true;history=[];future=[];$('timer').textContent='00:00';$('levelTitle').textContent=LEVELS[level].name;document.querySelectorAll('.difficulty').forEach(b=>b.classList.toggle('active',b.dataset.level===level));$('winModal').hidden=true;setStatus(daily?'每日挑战已开始':'新游戏已开始');render();startClock();}
function moveSelection(delta){if(selected<0){selected=0;}else selected=Math.max(0,Math.min(80,selected+delta));render();}
function toggleTheme(){document.body.classList.toggle('dark');localStorage.setItem('sudoku-theme',document.body.classList.contains('dark')?'dark':'light');}
document.querySelectorAll('.difficulty').forEach(b=>b.addEventListener('click',()=>{level=b.dataset.level;document.querySelectorAll('.difficulty').forEach(x=>x.classList.toggle('active',x===b));}));
$('newGameBtn').addEventListener('click',()=>newGame(level));$('dailyBtn').addEventListener('click',()=>newGame(level,true));
$('nextGameBtn').addEventListener('click',()=>newGame(level));
$('closeModalBtn').addEventListener('click',()=>$('winModal').hidden=true);
$('notesBtn').addEventListener('click',()=>{notesMode=!notesMode;render();setStatus(notesMode?'笔记模式：选择数字记录候选数':'普通填写模式');});
$('eraseBtn').addEventListener('click',erase);$('undoBtn').addEventListener('click',undo);$('redoBtn').addEventListener('click',redo);
$('hintBtn').addEventListener('click',getHint);$('candidatesBtn').addEventListener('click',()=>{showCandidates=!showCandidates;render();setStatus(showCandidates?'正在显示逻辑候选数':'已隐藏逻辑候选数');});$('checkBtn').addEventListener('click',checkBoard);$('solveBtn').addEventListener('click',solveAll);$('themeBtn').addEventListener('click',toggleTheme);
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key>='1'&&e.key<='9'){e.preventDefault();inputNumber(Number(e.key));}else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();erase();}else if(e.key.toLowerCase()==='n'){notesMode=!notesMode;render();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}else if(e.key==='ArrowUp'){e.preventDefault();moveSelection(-9);}else if(e.key==='ArrowDown'){e.preventDefault();moveSelection(9);}else if(e.key==='ArrowLeft'){e.preventDefault();moveSelection(-1);}else if(e.key==='ArrowRight'){e.preventDefault();moveSelection(1);}});
$('dateLabel').textContent='每日挑战 · '+today();
if(localStorage.getItem('sudoku-theme')==='dark')document.body.classList.add('dark');
$('lessonTitle').textContent='等待开始推理';$('lessonBody').textContent='点击“下一步推理”，系统会按逻辑顺序识别唯一候选、唯一位置、数对、区块摒除和 X-Wing，并解释每一步的依据。';
renderLearningStats();newGame('easy',false);
})();