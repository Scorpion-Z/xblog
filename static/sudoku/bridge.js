// Stop where neither singles nor a last gap can progress. Use a copy so
// players can return to the campaign with their ink and timer untouched.
import bank from './challenges.js'
import {candidates,digits,units} from './engine.js'
import {forced,locked,subset,house,place,techniques} from './tutor.js'
import {rearrange} from './training.js'

export function bridgePuzzle(kind){
 const a=rearrange(bank[2][kind==='claim'?0:8][0])
 for(;;){
  const c=a.map((v,i)=>v?[]:candidates(a,i))
  const step=forced(a,c)
  if(step){a[step.i]=step.n;continue}
  const unlock=targets=>targets.some(i=>c[i].length===2)
  const m=kind==='claim'?locked(c,kind,unlock):subset(c,2,unlock)
  if(!m)throw Error('Missing practice deduction for '+kind)
  const i=m.targets.find(i=>c[i].length===2)
  return {a,c,m,i,value:c[i].find(n=>n!==m.n)}
 }
}

export function bridgeLesson(kind,modal,grid,finish,back){
 const {a,c,m,i,value}=bridgePuzzle(kind)
 const pair=kind==='pair',area=units[m.k],dest=units[m.other??m.k]
 const title=techniques[kind][0]
 const why=pair?house(m.k)+'里有两格都只能填 '+m.nums.join(' 或 ')+'，这两个数要留给它们。':
  house(m.k)+'里，'+m.n+' 只能落在'+house(m.other)+'内。这个宫里的其他格都不能再放 '+m.n+'。'
 const picked=new Set()
 let page=0,help=false
 function render(msg=''){
  const source=page===0,ink=page===2
  const prompt=source?pair?'在'+house(m.k)+'找两格，候选都只有 '+m.nums.join('、')+'。':'点齐'+house(m.k)+'里所有能放 '+m.n+' 的格子。':
   ink?place(i)+' 删去 '+m.n+' 后，只剩哪个数字？':why+' 点齐'+house(m.other??m.k)+'里可删 '+m.n+' 的其他格子。'
  const masks=c.map((ns,j)=>ns.reduce((v,n)=>ink&&m.targets.includes(j)&&n===m.n?v:v|1<<n,0))
  const html=grid(a,ink?i:null,[...picked],masks)
  const options=ink?'<div class="studyPad">'+digits.map(n=>'<button data-answer="'+n+'">'+n+'</button>').join('')+'</div>':''
  modal(title+' · '+(page+1)+'/3','<div class="study studyPlay bridge">'+html+'<section><strong>'+prompt+'</strong>'+options+'<p class="studyTrace" role="status">'+(msg||(ink?'回到填数，完成这一小步。':'再点一次可取消。已选 '+picked.size+' 格。'))+'</p></section></div>',[
   ...(!ink?[[source?'确认依据':'确认排除',()=>{
    const expected=source?m.pattern:m.targets
    if(expected.length!==picked.size||!expected.every(j=>picked.has(j))){
     help=true;return render(source?'看看有没有别的可能位置，检查每个小数字。':'保留绿色依据格，检查同一区域其余的候选。')
    }
    page++;picked.clear();render()
   },true]]:[]),
   ['看示范',()=>{help=true;render(ink?'删掉以后只剩 '+value+'。':why+' 蓝色框标出本步要选的格子。');for(const j of source?m.pattern:m.targets)cell(j).classList.add('showStep')}],
   ['返回主线',back]])
  const cell=j=>document.querySelector('.bridge [data-square="'+j+'"]')
  if(!ink)for(const j of source?area:dest)cell(j).classList.add('scope')
  if(!source)for(const j of m.pattern)cell(j).classList.add('proof')
  if(!ink)for(const j of source?area:dest){
   if(a[j]||!source&&m.pattern.includes(j))continue
   cell(j).onclick=()=>{
    if(picked.has(j))picked.delete(j);else picked.add(j)
    render();cell(j).focus({preventScroll:true})
   }
  }
  for(const b of document.querySelectorAll('.bridge [data-answer]'))b.onclick=()=>{
   if(+b.dataset.answer!==value){help=true;return render('检查金格里剩下的小数字。')}
   finish({help,n:m.n,evidence:m.pattern,targets:m.targets,a:a.join(''),i,value})
   a[i]=value
   modal(help?'跟练完成':'已验证这一步','<div class="study studyPlay">'+grid(a,i,[],[])+'<section><strong>'+place(i)+' = '+value+'</strong><p>'+why+'</p><p>'+(help?'本次有讲解或重试。再换一张盘试试。':'已完成找依据、删候选和落笔。可在阶段训练中继续盲测。')+'</p></section></div>',[['继续主线',back,true],['换盘再练',()=>bridgeLesson(kind,modal,grid,finish,back)]])
  }
 }
 render()
}
