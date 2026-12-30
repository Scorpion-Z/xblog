import {words as t} from './global.js'
import {units,row,col,peers} from './engine.js'
import {curriculum,proofs,pencil,exploration,clearStation} from './realm-rules.js'
import {landscape,routes} from './realm-art.js'
import boards from './realm-boards.js'

export const realms=[
 t('黄金沙海','Golden Dunes','黄金の砂海'),t('幽影沼泽','Shadow Fen','幽影の沼'),
 t('天空群岛','Sky Isles','天空諸島'),t('星辰神域','Star Sanctum','星の神域')
]
const skills={fish:'X-Wing',wing:'XY-Wing',chain:'XY-Chain',sword:'Swordfish',jelly:'Jellyfish'}
export const label=id=>id>=30?t('混合试炼','Mixed trial','総合試練'):skills[curriculum[id]]
export const realmTitle=id=>realms[Math.floor(id/10)]+' · '+(id%10+1)
const lines=ks=>(ks[0]<9?'R':'C')+ks.map(k=>1+k%9).join(', ')
const cell=i=>'R'+(row(i)+1)+'C'+(col(i)+1)
const area=ks=>ks.flatMap(k=>units[k])

function hints({base,other,pattern,n},c){
 if(base){
  const a=lines(base),b=lines(other),k=base.length
  return [
   {area:area(base),text:t('观察 '+a+'。逐线找出 '+n+' 的所有位置，它们落在几条交叉线上？','Scan '+a+' for '+n+'. How many perpendicular lines contain all its candidates?',a+' で '+n+' の候補を探そう。交差する何本の線に収まる？')},
   {gold:pattern,area:area(other),text:t(a+' 各需要一个 '+n+'，金格恰好占用 '+b+' 这 '+k+' 条线。线内不能重复，哪些候选可以排除？','Each line in '+a+' needs one '+n+'. The gold cells must use all '+k+' lines in '+b+'. Where else is '+n+' impossible?',a+' には各1個の '+n+' が必要。金色のマスが '+b+' の全'+k+'本を使う。他のどこから消せる？')}
  ]
 }
 const first=pattern[0],last=pattern.at(-1)
 const trace=[]
 let d=n
 for(const i of pattern){d=c[i].find(x=>x!==d);trace.push(cell(i)+'='+d)}
 return [
  {area:pattern,text:t('蓝格各有两个候选。假设 '+cell(first)+' 不填 '+n+'，相邻格会被迫选哪个数？','Each blue cell has two candidates. If '+cell(first)+' is not '+n+', which digit must its neighbor take?','青いマスはすべて2候補。'+cell(first)+' が '+n+' でなければ隣はどうなる？')},
  {gold:pattern,text:trace.join(' → ')},
  {gold:pattern,area:peers[first].filter(i=>peers[last].includes(i)),text:t('两端至少一格是 '+n+'。找出能同时看到 '+cell(first)+' 和 '+cell(last)+' 的其他空格。','At least one end is '+n+'. Look for cells seeing both '+cell(first)+' and '+cell(last)+'.','両端のどちらかが必ず '+n+'。'+cell(first)+' と '+cell(last)+' の両方が見えるマスを探そう。')}
 ]
}
const $=s=>document.querySelector(s)
export function station(data,id,save,render,exit,start){
 const progress=exploration(data)
 if(!progress.open||!Number.isInteger(id)||id<0||id>progress.front)return
 const [s,n]=boards[id],a=Array.from(s,Number),c=pencil(a)
 const kind=curriculum[id],move={...proofs(c,kind,n)[0],c}
 const pages=hints(move,c)
 const draft=data.realms?.drafts?.[id]
 const valid=list=>Array.isArray(list)?list.filter(i=>Number.isInteger(i)&&a[i]===0):[]
 const selected=new Set(valid(draft?.selected))
 const same=arr=>arr.length===selected.size&&arr.every(i=>selected.has(i))
 let phase=draft?.phase===1?1:0
 let aided=!!draft?.aided,page=-1,result=''
 const track=$('#realmTrack'),chart=track.querySelector('canvas')
 const j=Math.floor(id/10)
 function traceRoute(){
  const state=exploration(data)
  landscape(chart,j,Math.min(10,state.count-10*j))
  const ctx=chart.getContext('2d')
  for(const [i,[x,y]] of routes[j].entries()){
   const step=10*j+i
   if(step>state.front)break
   ctx.beginPath();ctx.arc(x,y,step===id?14:10,0,Math.PI*2)
   ctx.fillStyle=step===id?'#ffda64':state.marks[step]?'#10644f':'#294f7a';ctx.fill()
   ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke()
   ctx.fillStyle=step===id?'#172f56':'white';ctx.font='bold 13px sans-serif';ctx.textAlign='center'
   ctx.fillText(i+1,x,y+5)
  }
 }
 traceRoute()
 const lesson={a,move,picked:selected,index:0,steps:[{}],realm:{draw,input,next,back,explain,leave:()=>exit(id)}}
 function persist(){
  const drafts={...data.realms?.drafts}
  if(result)delete drafts[id]
  else drafts[id]={phase,aided,selected:[...selected]}
  data.realms={...data.realms,drafts}
  save(!!result)
 }
 function input(type,i){
  if(result||page>=0||type!=='cell'||a[i]||phase&&move.pattern.includes(i))return
  if(selected.has(i))selected.delete(i)
  else selected.add(i)
  persist();render()
 }
 function explain(){
  aided=true;page=0;persist();render()
 }
 function back(){
  if(result)return exit(id)
  if(page>=0){page--;return render()}
  selected.clear();persist();render()
 }
 function next(){
  if(result)return id===39||id%10===9?exit(id,true):start(id+1)
  if(page>=0){
   if(++page===pages.length)page=-1
   return render()
  }
  if(!same(phase?move.targets:move.pattern)){
   aided=true;persist();render()
   $('#reason').textContent=phase?t('只选能排除 '+n+' 的全部空格，保留金格。再检查一次。','Select every cell that loses '+n+'. Keep the gold cells. Check again.','金色のマスを残し、'+n+' を消せる空きマスをすべて選ぼう。'):t('组合还不完整或包含多余的格子。再次点击可取消，也可以查看讲解。','Some cells are missing or extra. Tap again to deselect or view the reasoning.','足りないマスか余分なマスがあります。再タップで解除、解説も使えます。')
   return
  }
  if(!phase){phase=1;selected.clear();persist();return render()}
  if(!clearStation(data,id,!aided))return
  history.replaceState(null,'','#drills')
  traceRoute()
  const p=exploration(data)
  result=(aided?t('引导通过','Guided clear','ガイドクリア'):t('独立通过','Solo clear','自力クリア'))+' · '+skills[kind]+' · '+p.count+'/40　★ '+p.solo
  if(id%10===9)result+='　'+(id===39?t('九域全通！','All nine realms cleared!','九域制覇！'):t('解锁','Unlocked','解放')+' '+realms[Math.floor(id/10)+1])
  persist();render()
 }
 function draw(){
  const help=page>=0
  const state=exploration(data)
  track.hidden=false
  track.querySelector('b').textContent=result?realms[j]:aided?t('引导中','Guided','ガイド中'):t('独立挑战','Solo attempt','自力挑戦')
  track.querySelector('span').textContent='◆ '+state.count+'/40　★ '+state.solo
  $('#reason').scrollTop=0
  const size=move.pattern.length
  const prompt=id>=30?t('找出能消去候选 '+n+' 的鱼形或双值链，选中所有依据格后确认。','Find a fish or bivalue chain that eliminates '+n+'. Select all proof cells and confirm.','候補 '+n+' を消せる魚形か二値連鎖を見つけ、根拠のマスをすべて選ぼう。'):
   t('找出能排除 '+n+' 的 '+skills[kind]+'，点选全部 '+size+' 个依据格。再次点击可取消。','Select all '+size+' cells forming a '+skills[kind]+' that eliminates '+n+'. Tap again to deselect.','候補 '+n+' を消せる '+skills[kind]+' の根拠を'+size+'マス選択。再タップで解除。')
  const remove=t('金格已锁定。点选其他所有能排除 '+n+' 的空格，再确认。','Gold cells are fixed. Select all other cells where '+n+' can be eliminated, then confirm.','金色のマスは根拠です。他のマスで '+n+' を消せる位置をすべて選び、確認しよう。')
  lesson.steps[0]={show:true,mark:[n],ask:phase?'remove':'pattern',gold:phase?move.pattern:[],...(help?pages[page]:{})}
  lesson.picked=help?new Set():selected
  $('#stage').textContent=realmTitle(id)
  $('#difficulty').textContent='◆ '+(id+1)+'/40'
  $('#coach strong').textContent=(help||phase?skills[kind]:label(id))+' · '+n
  $('#coach small').textContent=result?'✓':help?(page+1)+'/'+pages.length:(phase+1)+'/2'
  $('#reason').textContent=result||(help?pages[page].text:phase?remove:prompt)
  $('#progress').style.setProperty('--progress',result?'100%':phase?'66%':'33%')
  $('#explain').hidden=!!result||help
  $('#back').hidden=false
  $('#back').disabled=!result&&!help&&!selected.size
  $('#back').textContent=result?t('地图','Map','地図'):help?t('返回','Back','戻る'):t('清空','Clear','クリア')
  $('#next').disabled=!result&&!help&&!selected.size
  $('#next').textContent=result?(id%10===9?t('查看印章','View seal','印章を見る'):t('下一站','Next stop','次の地点')):help?(page===pages.length-1?t('试一试','Try it','挑戦'):t('下一步','Next','次へ')):t('确认','Check','確認')+' ('+selected.size+')'
 }
 return lesson
}

export function gridLesson(move){
 const {kind,n,c}=move
 const pages=hints(move,c).map(f=>({...f,mark:[n],show:true}))
 const last=pages.at(-1)
 pages.push({...last,ask:'remove',text:t('保留金格，逐个点选其他能排除 '+n+' 的空格。','Keep the gold cells. Tap every other cell that loses '+n+'.','金色のマスを残し、他の '+n+' を消せるマスをすべて選ぼう。')})
 return {move,steps:pages,global:true,title:skills[kind]}
}
