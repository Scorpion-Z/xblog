import {warmup} from './warmup.js'
import {tier,focus as weakSkill} from './realm-adaptive.js'
import {goal} from './realm-generator.js'
import {routes,landscape} from './realm-art.js'
import {exploration,campaignProgress,kinds,curriculum} from './realm-rules.js'
import {realms,realmTitle,label} from './realm-lesson.js'
import {light as lightGraphics} from './performance.js'
import {atmosphere,scene} from './weather-art.js'
import {island,waypoints} from './islands.js'
import {bosses} from './battle-words.js'
import {slime} from './art.js'
import {words as t,lang} from './global.js'
import {translate} from './locales.js'
import {archipelago,ports,veil} from './seas.js'
import {available,found,clues,lit,light,relicPuzzle,recordTrail,routesFor,trails,unlocked} from './expedition.js'
import {trailName,story,shrine,finale} from './travelogue.js'

const symbols=[
 '<path fill="#ffe369" d="M3 15h4V9h5v6h3V7h6v8h4v6H3z"/><path fill="#63bb52" d="M3 19h22v5H3zM6 10h3v10H6zm11-5h3v16h-3z"/>',
 '<path fill="#33bd78" d="M13 1h3v4h3v5h3v4h-3v2h5v5H5v-5h4v-2H6v-4h3V5h4z"/><path fill="#a9764d" d="M12 21h5v5h-5z"/>',
 '<path fill="#98bdff" d="M2 19h3v-5h3V9h3V4h5v5h3v4h3v4h3v6H2z"/><path fill="white" d="M8 10h3V5h5v4h3v5h-4v-2h-4v3H8z"/>',
 '<path fill="#ff9061" d="M4 10h4V6h4V3h6v3h4v4h3v9H4z"/><path fill="#b13c47" d="M2 15h5v-4h4v4h4v4h5v-5h5v9H2z"/>',
 '<path fill="#accfff" d="M2 14h4V9h4V6h9v4h4v4h4v7H2z"/><path fill="white" d="M3 14h4v-4h4V7h7v4h4v4h4v3H3z"/>',
 '<path fill="#c25b23" d="M1 23 14 4l13 19z"/><path fill="#ffcb41" d="M1 23 14 4v19z"/><path fill="#693440" d="M11 16h6v7h-6z"/>',
 '<path fill="#126559" d="M1 10h5V5h5V2h6v3h6v5h4v7h-9v8h-7v-8H1z"/><path fill="#67edb5" d="M4 11h7v3H4zm8-5h5v4h-5zm7 6h5v3h-5z"/>',
 '<path fill="#4c6db1" d="M3 9h22v14H3z"/><path fill="#f9d053" d="M1 10 14 2l13 8zM1 22h26v3H1z"/><path fill="white" d="M5 11h3v10H5zm7 0h4v10h-4zm8 0h3v10h-3z"/>',
 '<path fill="#7542b5" d="M14 0 25 14 14 28 3 14z"/><path fill="#ffd557" d="M14 2v23L5 14z"/><path fill="white" d="M14 5 16 12 22 14 16 16 14 23 12 16 6 14 12 12z"/>'
]
const icon=shape=>`<svg viewBox="0 0 28 28" aria-hidden="true" shape-rendering="crispEdges">${shape}</svg>`
export const landmarks=[
  '风车小径 麦浪坡 白帆渡口 蜂蜜营地 东岸哨塔 双桥溪畔 古树岗 牧歌山道 云雀吊桥 风语堡',
  '蕨叶小径 萤火河湾 树根桥 松针谷 林中木屋 翡翠水潭 狐狸隘口 巨杉台地 绿荫望台 森灵堡',
  '雾港 低语涧 冰晶台 碎石小径 雪松岗 冷月汀 雾中林道 北风隘口 霜桥 云雾堡',
  '落日坡 琥珀渡口 赤岩小径 金枫台 岩火山口 余晖桥 长风岗 暮色谷 星火哨站 晚霞堡',
  '云下小径 星晶湖 天河渡口 浮光台 云上阶梯 飞羽岗 银翼哨塔 晨星花园 虹光之桥 苍穹堡'
].map(s=>s.split(' '))
export const seals=['风车','古树','冰晶','落日','星云']
export const stamp=j=>icon('<path fill="#bd4035" d="M6 12h16v15l-8-4-8 4z"/><path fill="#694222" d="M6 2h16v3h3v14h-3v3H6v-3H3V5h3z"/><path fill="#ffcf3d" d="M7 4h14v3h2v10h-2v3H7v-3H5V7h2z"/><g transform="translate(5 3) scale(.65)">'+symbols[j]+'</g>')
const flag=icon('<path fill="#233657" d="M4 2h3v24H4zm3 1h18l-4 6 4 6H7z"/><path fill="#ff634d" d="M7 5h14l-3 4 3 4H7z"/>')
const hero=icon(`<path fill="#203754" d="M7 6h4V3h10v3h3v12h-3v3h2v5H7v-4H4v-8h3z"/>
<path fill="#fff6d7" d="M9 8h3V5h8v3h2v8H9z"/><path fill="#75beeb" d="M12 8h10v4H12zM9 10h3v6H9z"/>
<path fill="#203754" d="M13 10h9v5h-9z"/><path fill="#fff" d="M16 11h2v2h-2z"/>
<path fill="#ed4242" d="M8 17h12v3H8zM3 14h5v6H1v-4h2zM13 3V0h5v3z"/>
<path fill="#6dc9ff" d="M10 20h9v3h-9z"/><path fill="#ffca3d" d="M13 20h3v3h-3z"/>`)
const tr=s=>translate(s,lang)
const place=([x,y],w=320,h=216)=>'left:'+x*100/w+'%;top:'+y*100/h+'%'
export function showAtlas({data,startGrid,startStation,worlds,ranks,modal,resume,review,duration,save,startAt}){
 const $=s=>document.querySelector(s)
 const cleared=l=>data.best[l]!=null
 let practice=!!startAt?.practice
 let progress=practice?exploration(data):campaignProgress(data)
 const completed=data.best.slice(0,50).filter(n=>n!=null).length
 const frontier=Array.from({length:50},(_,l)=>l).find(l=>!cleared(l))??49
 const current=Math.floor(frontier/10)
 const count=j=>data.best.slice(j*10,j*10+10).filter(n=>n!=null).length
 const total=j=>routesFor(j).filter(r=>found(data,r)).length
 const open=j=>unlocked(data,j*10)||count(j)>0
 const stars=()=>worlds.filter((_,j)=>lit(data,j)).length
 const worldLabel=t('世界地图','World map','世界地図'),log=t('探索手记','Journal','探検日誌')
 const regionLabel=t('区域地图','Island map','エリア地図')
 const fork=t('岔路','Fork','分岐'),trace=t('线索','Clues','手掛かり')
 const enter=t('探索区域','Explore','探索する')
 const hidden=t('迷雾未散','In the mist','霧の中')
 const next=t('返回前线','To frontier','最前線へ')
 const firstSteps=t('完成第 1 关，揭开第一处岔路。','Clear level 1 to reveal your first fork.','ステージ1をクリアして最初の分岐を発見しよう。')
 const doneLabel=t('已发现','Found','発見済み')
 const worldName=j=>tr(worlds[j])
 const seal=j=>t(seals[j]+'印章',['Windmill','Ancient Tree','Crystal','Sunset','Nebula'][j]+' seal',['風車','古木','氷晶','夕日','星雲'][j]+'の印章')
 const tab=(_,j)=>`<button data-region="${j}" aria-pressed="false">${icon(symbols[j])}<span>${worldName(j)}</span>${cleared(j*10+9)?`<b title="${seal(j)}">${stamp(j)}</b>`:''}</button>`
 modal(worldLabel,`<div id="atlas" translate="no">
 <div class="atlasTop">${flag}<strong>${worldLabel}</strong><span class="sealCount">${t('印章','Seals','印章')} ${worlds.filter((_,i)=>cleared(i*10+9)).length+Math.floor(progress.count/10)}/9</span><span id="starCount">★ ${stars()}/5</span><span>⚑ ${completed+progress.count}/90</span></div>
 <div class="atlasNav"><button id="ocean">${worldLabel}</button><button id="regionView">${regionLabel}</button><button id="realms">${t("九域远征","Nine realms","九域遠征")} · ${progress.count}/40</button><button id="fieldLog">${log} · ${worlds.reduce((n,_,j)=>n+total(j),0)}/20</button></div>
 <div class="realmMode" hidden><button id="gridMode">${t('整盘闯关','Full puzzles','全盤挑戦')}</button><button id="drillMode">${t('技巧练习','Skill drills','技の練習')}</button></div>
 <div class="realmTabs" hidden></div><div class="isleTabs" hidden>${worlds.map(tab).join('')}</div>
 <div class="land"><canvas width="480" height="320" aria-hidden="true"></canvas><div id="stops"></div></div>
 <div id="mission" aria-live="polite"></div>
 <div id="journal" hidden></div></div>`)
 const canvas=$('#atlas canvas'),stops=$('#stops'),mission=$('#mission'),journal=$('#journal')
 const tabs=Array.from(document.querySelectorAll('[data-region]'))
 let selected=startAt?.j??current
 const button=(label,fn,primary=false,id='')=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=fn
  if(primary)b.className='primary'
  if(id)b.id=id
  return b
 }
 // Keep the original fog of war below the weather and route buttons above it.
 const terrain=document.createElement('canvas'),ctx=canvas.getContext('2d')
 function climate(){
  terrain.width=canvas.width;terrain.height=canvas.height
  terrain.getContext('2d').drawImage(canvas,0,0)
  refresh()
 }
 function refresh(){
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('quest.camp.reduce')==='1'
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(terrain,0,0)
  atmosphere(ctx,scene(still),still?0:performance.now()/1000)
  return still
 }
 const interval=lightGraphics()?200:80
 let timer
 function animate(){
  if(!canvas.isConnected||!canvas.closest('dialog[open]'))return
  const still=canvas.offsetWidth&&!document.hidden?refresh():null
  timer=setTimeout(animate,still===null?1000:still?30000:interval)
 }
 timer=setTimeout(animate,80)
 canvas.closest('dialog').addEventListener('close',()=>clearTimeout(timer),{once:true})
 function view(id){
  $('.realmMode').hidden=id!=='realms'
  if(id==='realms')history.replaceState(null,'',practice?'#drills':'#realms')
  else if(['#realms','#drills'].includes(location.hash))history.replaceState(null,'',location.pathname)
  for(const b of document.querySelectorAll('.atlasNav button'))b.setAttribute('aria-pressed',String(b.id===id))
  $('#starCount').textContent=id==='realms'?'★ '+progress.solo+'/40':'★ '+stars()+'/5'
  $('.realmTabs').hidden=id!=='realms'
  $('.isleTabs').hidden=id!=='regionView'
  $('.land').hidden=mission.hidden=id==='fieldLog'
  journal.hidden=id!=='fieldLog'
  journal.scrollTop=0
  if(id!=='fieldLog')journal.replaceChildren()
  $('.land').classList.toggle('ocean',id==='ocean')
  $('#atlas').closest('dialog').scrollTop=0
 }
 function panel(title,description,art,actions){
  mission.innerHTML=`<div class="foe">${art}</div><div class="goalText"><b>${title}</b><div>${description}</div></div><div class="sail"></div>`
  $('.sail').append(...actions)
 }
 function mark(b){
  for(const item of stops.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b))
 }
 function sea(){
  view('ocean')
  canvas.width=480;canvas.height=320;archipelago(canvas,data);climate()
  stops.innerHTML=ports.map(([x,y],j)=>`<button class="port ${open(j)?'':'covered'}" data-port="${j}" style="${place([x,y+23],480,320)}"><b>${lit(data,j)?'★ ':''}${worldName(j)}</b><small>${open(j)?count(j)+'/10　◆ '+total(j)+'/4':hidden}</small></button>`).join('')
  function inspect(j){
   selected=j;mark(stops.children[j])
   const text=open(j)?tr(ranks[j])+' · '+trace+' '+clues(data,j)+'/2　'+(lit(data,j)?'★ '+shrine(j):''):t('通关第 '+j*10+' 关开启航线','Clear level '+j*10+' to sail here','ステージ '+j*10+' クリアで開通')
   const actions=[button(open(j)?enter:next,()=>region(open(j)?j:current),true,'explore')]
   if(j===4&&progress.open)actions.push(button(realms[Math.floor(progress.front/10)]+' →',()=>realmView(),true))
   panel(worldName(j),j===0&&!completed?firstSteps:text,icon(symbols[j]),actions)
  }
  Array.from(stops.children).forEach((b,j)=>b.onclick=()=>selected===j&&open(j)?region(j):inspect(j))
  inspect(selected)
 }
 function selectMain(l,b){
  const i=l%10,j=Math.floor(l/10),boss=i===9,done=cleared(l)
  mark(b)
  const g=data.games[l]
  const ongoing=g?.a?.includes(0)&&!!(g.seconds||g.history?.length||g.hints)
  const status=done?tr('最佳')+' '+duration(data.best[l]):ongoing?tr('已用时')+' '+duration(g.seconds):tr('首通 +'+(boss?50:10)+' 金币')
  const label=tr(ongoing?'继续挑战':done?'再战一局':boss?'挑战首领':'开始挑战')
  const actions=[button(label,()=>resume(l,done&&!ongoing),true,'setSail')]
  if(done)actions.unshift(button(tr('复盘'),()=>review(l),false,'lookBack'))
  if(done&&(i===0||i===4))actions.unshift(button(fork,()=>forks(j,i)))
  const junction=!done&&(i===0||i===4)?' · '+t('解锁岔路','Opens a fork','分岐を開放'):''
  panel(tr('第 '+(l+1)+' 关')+' · '+tr(landmarks[j][i])+(boss?' · '+bosses[j][0]:''),tr(ranks[j])+'　'+status+junction+(boss?' · '+seal(j):''),boss?stamp(j):slime(false),actions)
  if(!boss)$('.foe').style.filter='hue-rotate('+(i*-62+j*24)+'deg)'
 }
 function side(r){
  mark(stops.querySelector('[data-trail="'+r.id+'"]'))
  const done=found(data,r),prior=cleared(r.level)
  const other=routesFor(r.j)[r.k^1]
  const info=tr(['简单','中等','困难','专家','魔鬼'][r.tier])+' #'+r.number
  const actions=[]
  if(done){
   actions.push(button(log,book))
   if(clues(data,r.j)===2)actions.push(button(shrine(r.j),()=>secret(r.j),true,'discover'))
   else actions.push(button(next,()=>region(current),true))
  }else if(prior){
   actions.push(button(t('调查足迹','Investigate','調べる'),()=>{
    if(recordTrail(data,r)){
     save()
     $('#fieldLog').textContent=log+' · '+worlds.reduce((n,_,j)=>n+total(j),0)+'/20'
    }
    region(r.j,r)
   },true,'investigate'))
  }else actions.push(button(data.games[r.level]?.history?.length?tr('继续挑战'):t('走这条路','Take trail','この道へ'),()=>resume(r.level,false,r),true,'takeTrail'))
  if(!done)actions.unshift(button(t('看另一条','Other trail','別の道'),()=>side(other)))
  const clue=clues(data,r.j)
  const desc=done?story(r.id)+' '+trace+' '+clue+'/2':prior?t('已解过这道题，可直接调查。','Already solved. Inspect the site.','クリア済み。すぐ調査できます。'):t('解开自由挑战，调查路尽头的异象。','Solve this Free Play puzzle to investigate.','自由挑戦を解き、道の先を調べよう。')
  panel(trailName(r.id)+' · '+info,desc,icon(symbols[r.j]),actions)
 }
 function region(j,pick){
  selected=j;view('regionView')
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)))
  const points=waypoints(j)
  canvas.width=320;canvas.height=216
  island(canvas,j,points.map((_,i)=>cleared(j*10+i)));veil(canvas,data,j);climate()
  stops.innerHTML=points.map(([x,y],i)=>{
   const l=j*10+i,done=cleared(l),here=l===frontier&&!done
   if(!unlocked(data,l))return ''
   const state=tr(done?'已通关':'可挑战')
   const label=tr('第 '+(l+1)+' 关')+' · '+tr(landmarks[j][i])+' · '+state
   return `<button data-level="${l}" class="stop ${done?'passed':here?'here':'future'} ${i===9?'bossGate':''}" style="${place([x,y])}" aria-label="${label}" title="${label}">
    ${here?'<span class="heroPin '+(i>0?'travelPin':'')+'">'+hero+'</span>':''}
    <span class="number">${l+1}</span>${done?'<span class="tick">✓</span>':''}</button>`
  }).join('')
  for(const b of stops.querySelectorAll('[data-level]'))b.onclick=()=>selectMain(+b.dataset.level,b)
  for(const r of routesFor(j).filter(r=>available(data,r))){
   const b=button(found(data,r)?'✓':r.k%2?'B':'A',()=>side(r))
   b.className='stop detour'+(found(data,r)?' visited':'')
   b.dataset.trail=r.id;b.style.cssText=place(r.point)
   b.title=b.ariaLabel=trailName(r.id)+' · '+tr(['简单','中等','困难','专家','魔鬼'][r.tier])
   stops.append(b)
  }
  if(clues(data,j)===2){
   const b=button(lit(data,j)?'★':'?',()=>secret(j),false,'secret')
   b.className='stop secret';b.style.cssText=place(trails[j][4]);b.title=b.ariaLabel=shrine(j)
   stops.append(b)
  }
  if(open(j)&&count(j)<5&&!lit(data,j)){
   const hint=document.createElement('div')
   hint.className='mistHint'
   hint.textContent=count(j)?t('紫色路标通往支线','Purple signs mark side trails','紫の道標は分岐の印'):t('在迷雾中寻找足迹','Follow the trail through the mist','霧の中の足跡を追おう')
   stops.append(hint)
  }
  if(!open(j)){
   panel(worldName(j),t('先通过第 '+j*10+' 关','Clear level '+j*10+' first','ステージ '+j*10+' をクリアしよう'),icon(symbols[j]),[button(next,()=>region(current),true)])
   return
  }
  const from=pick?.point??points[j===current?frontier%10:0]
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const at=from[0]/3.2+'% '+from[1]/2.16+'%'
   canvas.animate([{clipPath:'circle(3% at '+at+')'},{clipPath:'circle(150% at '+at+')'}],{duration:650,easing:'ease-out'})
  }
  if(pick&&available(data,pick)){side(pick);return}
  const target=stops.querySelector('.here')||stops.querySelector('.future')||stops.querySelector('.bossGate')||stops.querySelector('button')
  if(target)target.click()
 }
 function forks(j,i){
  const items=routesFor(j).filter(r=>r.gate%10===i)
  mark(stops.querySelector('[data-level="'+(10*j+i)+'"]'))
  panel(fork+' · '+tr(landmarks[j][i]),t('任选一条寻线索，另一条随时可回访。','Pick a trail. You can return for the other.','どちらも後で探索できます。'),icon(symbols[j]),items.map(r=>button((r.k%2?'B ':'A ')+trailName(r.id),()=>side(r))))
 }
 function switchMode(drill){
  practice=drill
  progress=practice?exploration(data):campaignProgress(data)
  $('#realms').textContent=t('九域远征','Nine realms','九域遠征')+' · '+progress.count+'/40'
  $('.atlasTop span:last-child').textContent='⚑ '+(completed+progress.count)+'/90'
  $('.sealCount').textContent=t('印章','Seals','印章')+' '+(worlds.filter((_,i)=>cleared(i*10+9)).length+Math.floor(progress.count/10))+'/9'
  realmView()
 }
 $('#gridMode').onclick=()=>switchMode(false)
 $('#drillMode').onclick=()=>switchMode(true)
 function realmView(id=progress.front,sealPage=false){
  $('#gridMode').setAttribute('aria-pressed',String(!practice))
  $('#drillMode').setAttribute('aria-pressed',String(practice))
  view('realms')
  const j=Math.floor(id/10),base=j*10,locked=!progress.open||base>progress.count
  const name=realms[j],clears=Math.max(0,Math.min(progress.count-base,10))
  const solo=progress.marks.slice(base,base+10).filter(v=>v===2).length
  const sealName=t('印章','Seal','印章')
  const achievement=name+' · '+sealName
  const route=routes[j]
  const intro=[
   t('从沙丘的矩形石阵里找出对齐的候选。','Trace aligned candidates in the stone rectangles.','砂丘の石陣で一直線に並ぶ候補を探そう。'),
   t('沿沼泽萤火追踪双值格，串起推理链。','Link the bivalue cells along the firefly trail.','蛍を追い、二値マスの連鎖をつなごう。'),
   t('在浮岛间找出三线与四线鱼形。','Find three- and four-line fish between floating islands.','浮島で3本と4本の魚形を見つけよう。'),
   t('沿星轨独立判断技巧，点亮最后一枚印章。','Identify patterns unaided to light the last seal.','星の軌道で自ら技を見つけ、最後の印章を灯そう。')
  ][j]
  const status=t('独立','Solo','自力')+' ★ '+solo+'/10'
  const tabs=$('.realmTabs')
  tabs.replaceChildren(...realms.map((text,k)=>{
   const b=button('',()=>realmView(k*10+Math.max(0,Math.min(9,progress.front-k*10))))
   b.dataset.realm=k
   b.setAttribute('aria-pressed',String(j===k))
   const n=Math.max(0,Math.min(10,progress.count-10*k))
   b.innerHTML='<small>'+['Ⅵ','Ⅶ','Ⅷ','Ⅸ'][k]+' · '+n+'/10'+(n===10?' ✦':'')+'</small>'+text
   return b
  }))
  canvas.width=320;canvas.height=216
  landscape(canvas,j,locked?-1:clears);climate()
  stops.replaceChildren()
  if(locked){
   const need=progress.open?t('先通过','Clear first','先にクリア')+' · '+realms[j-1]:t('通关第 50 关解锁','Clear level 50 to unlock','ステージ50クリアで解放')
   panel(name+' · '+need,intro,icon(symbols[5+j]),[button(next,()=>progress.open?realmView():region(current),true)])
   return
  }
  function inspect(i){
   const at=base+i,rank=progress.marks[at],draft=data.realms?.drafts?.[at]
   mark(stops.querySelector('[data-station="'+at+'"]'))
   const state=rank===2?'★ '+t('独立通过','Solo clear','自力クリア'):rank?t('引导通过，可重挑战星','Guided clear · Retry for a star','ガイドクリア・再挑戦で星獲得'):status
   const task=realmTitle(at)+' · '+label(at)
   const go=draft?t('继续推理','Resume','続きから'):rank?tr('再战一局'):tr('开始挑战')
   const g=data.realms?.campaign?.games?.[at],best=data.realms?.campaign?.best?.[at]
   const playing=g?.a.includes(0)
   const actions=practice?[button(go,()=>startStation(at),true,'startStation')]:
    [button(playing?tr('继续挑战'):rank?t('同关新题','New puzzle','同じ地点の新問'):tr('开始挑战'),()=>startGrid(at,playing?'resume':'new'),true,'startGrid')]
   if(at<30)actions.push(button(t('图解与反例','Examples','図解と反例'),()=>{
    const dialog=document.querySelector('dialog')
    const restore=()=>showAtlas({data,startGrid,startStation,worlds,ranks,modal,resume,review,duration,save,startAt:{realm:at,practice}})
    function exit(){
     dialog.removeEventListener('cancel',exit)
     dialog.querySelector('form').removeEventListener('submit',exit)
     setTimeout(restore,0)
    }
    dialog.addEventListener('cancel',exit)
    dialog.querySelector('form').addEventListener('submit',exit)
    warmup(curriculum[at],modal,()=>{
     dialog.removeEventListener('cancel',exit)
     dialog.querySelector('form').removeEventListener('submit',exit)
     if(practice)startStation(at);else startGrid(at,playing?'resume':'new')
    })
   },false,'warmup'))
   if(!practice){
    if(playing)actions.unshift(button(t('换新题','New puzzle','新問'),()=>startGrid(at,'replace'),false,'replaceGrid'))
    const level=playing?g.tier??at:tier(data,at)
    const {blanks,min}=goal(level)
    const draftBoost=data.realms?.campaign?.games?.boost
    const resume=draftBoost?.a.includes(0)
    const next=weakSkill(data)
    if(resume||next)actions.unshift(button((resume?t('继续强化','Resume practice','練習再開'):t('强化训练','Practice','強化練習'))+' · '+label(resume?draftBoost.tier:next.id),()=>startGrid(at,'boost'),false,'boostGrid'))
    const adjustment=level===at?'':level<at?t('巩固 · ','Support · ','復習 · '):t('进阶 · ','Stretch · ','発展 · ')
    const target=playing&&!g.puzzle?t('原版题面','Original puzzle','旧問題'):t(blanks+' 空格 · 至少 '+min+' 步高级推理',blanks+' blanks · '+min+'+ advanced steps',blanks+' 空きマス · 上級手筋 '+min+' 回以上')
    const desc=playing?tr('已用时')+' '+duration(g.seconds):best!=null?tr('最佳')+' '+duration(best):t('填完整盘即可通关，可随时开启分步提示。','Complete the grid. Step-by-step hints are available.','全マスを埋めてクリア。ヒントも使えます。')
    if(clears===10)actions.unshift(button(sealName,showSeal))
    panel(task,adjustment+target+'<br>'+state+' · '+desc,icon(symbols[j+5]),actions)
    return
   }
   if(clears===10)actions.unshift(button(sealName,showSeal))
   panel(task,state+' · '+(i===0?intro:t('先找依据，再排除候选。无提示、无错答得星。','Find the pattern, then eliminate. No help or errors earns a star.','根拠を選んで候補を消そう。ヒント・ミスなしで星獲得。')),icon(symbols[j+5]),actions)
  }
  function showSeal(){
   const actions=[button(t('再探索','Revisit','再訪'),()=>inspect(9))]
   if(j<3)actions.push(button(realms[j+1]+' →',()=>realmView(base+10),true,'sailNext'))
   else actions.push(button(log,book,true))
   panel('✦ '+achievement,(j===3?t('九域全通！','Nine realms cleared!','九域制覇！'):intro)+' '+status,stamp(5+j),actions)
  }
  route.forEach((point,i)=>{
   const at=base+i
   if(at>progress.front)return
   const b=button('',()=>inspect(i))
   const rank=progress.marks[at]
   b.dataset.station=at
   b.className='stop '+(rank?'passed':'here')+(i===9?' bossGate':'')
   b.style.cssText=place(point)
   b.innerHTML='<span class="number">'+(i+1)+'</span>'+(rank?'<span class="tick">'+(rank===2?'★':'✓')+'</span>':'')
   b.ariaLabel=realmTitle(at)+' · '+label(at)
   stops.append(b)
  })
  if(sealPage&&clears===10)showSeal()
  else inspect(id%10)
 }
 function realmLog(){
  const section=document.createElement('section')
  section.innerHTML='<h3>'+t('九域远征','Nine realms','九域遠征')+' · '+progress.count+'/40　★ '+progress.solo+'</h3>'
  for(const [j,name] of realms.entries()){
   const rank=progress.marks.slice(10*j,10*j+10),weak=rank.indexOf(1)
   const target=j*10+(weak<0?Math.min(rank.length,9):weak)
   const b=button('',()=>realmView(target,weak<0&&rank.length===10))
   b.innerHTML='<b>'+(rank.length===10?'✦ ':'')+name+' · '+rank.length+'/10</b><small>★ '+rank.filter(v=>v===2).length+'/10　'+(weak<0?enter:t('重练第 '+(weak+1)+' 站','Retry stop '+(weak+1),'地点 '+(weak+1)+' を復習'))+' ›</small>'
   section.append(b)
  }
  const c=data.realms?.campaign?.coaching
  if(!practice&&c){
   const box=document.createElement('div')
   box.style.gridColumn='1/-1'
   box.setAttribute('translate','no')
   box.innerHTML='<h3>'+t('独立掌握','Independent mastery','自力習得')+'</h3><p>'+
    t('连续两盘新题无提示、无错误，第二盘须达到该技巧的中档或以上。用时只影响新题难度。','Clear two fresh boards in a row without hints or errors. The second must be at least intermediate. Time only adjusts difficulty.','ヒント・ミスなしで新問を連続2回クリア。2回目は中級以上が必要です。時間は難易度調整にのみ使用します。')+'</p>'+
    kinds.map(k=>label(curriculum.indexOf(k))+'　'+(c.skills[k]?c.skills[k].streak+'/2'+(c.skills[k].streak===2?' ★':''):'—')).join('<br>')
   section.append(box)
  }
  journal.prepend(section)
 }
 function book(){
  view('fieldLog')
  journal.innerHTML='<p>'+t('每境第 1、5 站通关后出现岔路。两处各调查一条支线，即可定位秘境。支线和自由挑战共享进度与首通奖励。','Forks open after stops 1 and 5 on each island. Investigate one trail at each fork to locate the secret. Free Play shares the same progress and first-clear rewards.','各地の第1・第5地点で道が分岐。両方の分岐で各1本を調べると秘境が出現します。自由挑戦と進行状況・初回報酬を共有します。')+'</p>'
  for(const j of worlds.keys()){
   const section=document.createElement('section')
   section.innerHTML='<h3>'+worldName(j)+'　'+total(j)+'/4 '+(lit(data,j)?'★':'')+'</h3>'
   for(const r of routesFor(j)){
    if(!available(data,r))continue
    const b=button('',()=>region(j,r))
    b.innerHTML='<b>'+fork+' '+(r.k<2?'Ⅰ':'Ⅱ')+' · '+(r.k%2?'B':'A')+'　'+trailName(r.id)+'</b><small>'+(found(data,r)?story(r.id):t('待探索','Unexplored','未探索'))+' ›</small>'
    section.append(b)
   }
   if(clues(data,j)===2)section.append(button('★ '+shrine(j)+(lit(data,j)?' · '+doneLabel:''),()=>secret(j),true))
   else section.append(button(open(j)?trace+' '+clues(data,j)+'/2　→':hidden,()=>region(j)))
   journal.append(section)
  }
  realmLog()
 }
 function secret(j,step=0){
  selected=j;view('fieldLog')
  if(lit(data,j)){
   const all=stars()===5
   journal.innerHTML='<div class="starSeal">'+icon(symbols[j])+'</div><h3>'+shrine(j)+'　★ '+stars()+'/5</h3><p>'+finale(j)+'</p>'+(all?'<p>'+t('五星相连，整片群岛的迷雾已散去。','All five stars shine. Mist has lifted from the archipelago.','五つの星がつながり、群島の霧が晴れました。')+'</p>':'')
   journal.append(button(worldLabel,sea,true),button(regionLabel,()=>region(j)))
   return
  }
  const puzzle=relicPuzzle(j,step)
  const {cells,target,blocked,answer,total,vertical}=puzzle
  const line=vertical?t('列','column','列'):t('行','row','行')
  const aligned=i=>vertical?i%3===target%3:Math.floor(i/3)===Math.floor(target/3)
  journal.innerHTML=`<h3>${shrine(j)}　${step+1} / ${total}</h3>
   <p>${t('九宫里 1–9 各用一次。星格所在'+line+'已有 '+blocked.join('、')+'，星格应填几？','Use 1–9 once in the box. The star’s '+line+' already contains '+blocked.join(', ')+'. Which digit fits the star?','このブロックでは1〜9を1度ずつ使います。星と同じ'+line+'には既に '+blocked.join('、')+' があります。星に入る数字は？')}</p>
   <div class="cipher">${cells.map((n,i)=>'<b class="'+(i===target?'target':aligned(i)?'aligned':'')+'">'+(n||((i===target)?'★':''))+'</b>').join('')}</div>
   <div id="cipherKeys"></div><p id="cipherTip" role="status"></p>`
  for(let n=1;n<=9;n++)if(!cells.includes(n))$('#cipherKeys').append(button(n,()=>{
   if(n!==answer){$('#cipherTip').textContent=t('同一'+line+'不能重复 '+n+'。','That '+line+' already has a '+n+'.','同じ'+line+'に '+n+' があります。');return}
   if(step+1<total)return secret(j,step+1)
   if(light(data,j)){
    save()
    $('#starCount').textContent='★ '+stars()+'/5'
   }
   secret(j)
  }))
  journal.append(button(regionLabel,()=>region(j)))
 }
 $('#ocean').onclick=sea;$('#regionView').onclick=()=>region(selected);$('#fieldLog').onclick=book
 tabs.forEach((b,j)=>b.onclick=()=>region(j))
 $('#realms').onclick=()=>realmView()
 if(startAt?.realm!=null)realmView(startAt.realm==='front'?progress.front:startAt.realm,startAt.seal)
 else if(startAt?.route)region(selected,startAt.route)
 else if(startAt?.fork!=null){region(selected);forks(selected,startAt.fork)}
 else if(startAt?.region)region(selected)
 else sea()
}
