import {light} from './performance.js'
import {atmosphere,scene} from './weather-art.js'
import {assist} from './companions.js'
import {friends,talent,shared} from './familiar-words.js'
import {tandem} from './familiar-art.js'
import {cells,units} from './engine.js'
import {words as t,lang} from './global.js'
import {translate} from './locales.js'
import {techniques} from './tutor.js'
import {battleState,strike} from './battle-rules.js'
import {knight} from './camp-knight.js'
import {landscape,creature,cast,energy} from './battle-art.js'
import {bosses,attacks,breaks,objectives} from './battle-words.js'

const $=s=>document.querySelector(s)
const media=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>localStorage.getItem('quest.camp.reduce')==='1'||localStorage.getItem('quest.battle.reduce')==='1'
const pure=()=>document.body.classList.contains('focusBoard')
const label=kind=>translate(techniques[kind][0],lang)
export function createBattle(modal){
 const field=$('#duel'),info=$('#battleInfo'),caption=$('#battleCaption'),stage=$('.enemy')
 const low=light()
 let outfit,returning,tracked,board,still=reduced()
 const quiet=()=>media.matches||still
 let pet
 let validated=false,level,world,state,background,actor,move,lastHit,start=0,frame,lastTime=0,shown=false
 const enemyName=()=>state.boss===null?$('#name').textContent:bosses[world][0]
 function description(event){
  if(event.damage&&event.after.left)return t('已落笔 · 待填 ','Remaining · ','残り ')+event.after.left
  const skill=event.kind==='other'?'':label(event.kind)
  const spell=event.skill==='break'?breaks[event.after.boss]:attacks[event.skill]
  const assisted=event.source==='solo'?'':t('引导','Guided','ヒント')
  return [assisted,skill,spell].filter(Boolean).join(' · ')
 }
 function track(){
  const j=state.boss
  if(state.groups[tracked])tracked=null
  const group=tracked==null?[]:j===3?cells.filter(i=>board[i]===tracked+1):units[j===4?tracked:j*9+tracked]
  $('#seals').dataset.target=tracked==null?'':objectives[j===4?Math.floor(tracked/9):j]+' '+(tracked%9+1)
  const buttons=$('#board').children
  for(const i of cells)buttons[i].toggleAttribute('data-ward',group.includes(i))
 }
 function status(){
  if(!state)return
  const j=state.boss
  const tag=$('#teamSkill')
  const skill=pet&&move?.joint?friends[pet.id][1]:''
  tag.hidden=!skill
  if(skill)tag.textContent='✦ '+skill
  stage.dataset.phase=state.phase
  stage.dataset.boss=j??''
  stage.dataset.seals=state.count
  stage.dataset.move=move?.skill||''
  stage.dataset.proof=move?.kind||''
  const objective=j===null?t('战斗指南','Battle guide','戦闘ガイド'):bosses[j][1]+' '+state.count+'/'+state.groups.length
  info.ariaLabel=objective+' · '+t('查看战斗规则','Battle rules','戦闘ルール')
  const goal=$('#battleGoal')
  if(goal.textContent!==objective)goal.textContent=objective
  const chips=$('#seals')
  const mask=state.groups.map(Number).join('')
  if(chips.dataset.mask!==mask){
   chips.dataset.mask=mask
   chips.innerHTML=Array.from({length:j===null?0:9},(_,i)=>{
    const n=j===4?Math.max(0,Math.min(3,state.count-3*i)):state.groups[i]?3:0
    return '<span style="--charge:'+n*100/3+'%"></span>'
   }).join('')
  }
  const text=!state.left&&!validated?t('已填满 · 请检查','Full · check grid','盤面を確認'):move?description(move):validated?t('胜利','Victory','勝利'):
   j==null?t('填满后统一验证','Checked when full','全マス記入後に判定'):t('第 '+(state.phase+1)+' 阶段','Phase '+(state.phase+1),'第 '+(state.phase+1)+' 段階')
  if(caption.textContent!==text)caption.textContent=text
 }
 function paint(now){
  frame=0
  const final=$('dialog[open] #finisher')
  const canvas=final||field
  if(!state||pure()||document.hidden||!final&&(!shown||$('dialog[open]')))return
  const staticScene=quiet()
  const p=move&&!staticScene?Math.min(1,Math.max(0,now-start)/(move.skill==='finish'?1400:760)):1
  const live=p<1&&!staticScene
  if(!staticScene&&lastTime&&now-lastTime<(live?(low?32:15):(low?125:42))){wake();return}
  lastTime=now
  const t=staticScene?0:now*.001
  const c=canvas.getContext('2d')
  if(!c||!background)return
  c.drawImage(background,0,0)
  atmosphere(c,scene(staticScene),t)
  const won=validated
  if(world===1&&state.boss!=null){
   c.fillStyle='rgba(8,17,52,'+(.32*(9-state.count)/9)+')';c.fillRect(0,0,240,112)
  }
  for(let i=0;i<20;i++){
   const x=(i*89+Math.sin(t+i)*6+240)%240,y=88-(i*61+t*(world===2?-8:9)+2000000)%88
   c.fillStyle=i%2?'#fffec6cb':energy[world];c.fillRect(Math.round(x),Math.round(y),2,2)
  }
  const impact=live?Math.max(0,1-Math.abs(p-.43)*7):0
  if(!won||live&&p<.8){
   c.save()
   if(won)c.globalAlpha=Math.min(1,(.8-p)*3)
   creature(c,state,level,t,impact)
   c.restore()
  }
  const swing=live?Math.sin(Math.PI*Math.min(1,p*1.65)):0
  const lunge=live?Math.sin(Math.PI*Math.min(1,p*1.28)):0
  const x=50+lunge*26+(won?Math.max(0,p-.58)*150:0)
  if(actor)actor(c,x,94,won?62:54,{stride:p*8,walking:!!lunge,face:-1,back:false},t,swing*.54,outfit)
  if(live)cast(c,move,p,world)
  if(pet)tandem(c,pet,move?.joint?p:1,t,won)
  if(won&&p>.68){
   for(let i=0;i<22;i++){
    c.fillStyle=[energy[world],'#fffbea','#ffa633'][i%3]
    c.fillRect((i*57)%240,Math.floor((t*31+i*37)%80),2,4)
   }
  }
  if(actor&&canvas===field)stage.dataset.ready='1'
  if(!staticScene)wake()
 }
 function wake(){if(!frame)frame=requestAnimationFrame(paint)}
 knight().then(paintKnight=>{actor=paintKnight;wake()}).catch(()=>{stage.classList.add('noKnight')})
 new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;wake()}).observe(field)
 new MutationObserver(wake).observe($('dialog'),{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',wake)
 media.addEventListener('change',wake)
 function reset(){
  clearTimeout(returning)
  move=null;lastHit=null
  status();wake()
 }
 function sync(l,a,answer,tier,won){
  validated=won
  board=a
  if(level!==l){
   level=l
   tracked=null
   world=tier
   background=field.getContext('2d')?landscape(world):null
   stage.classList.toggle('noCanvas',!background)
   move=null;lastHit=null
  }
  state=battleState(l,a,answer)
  if(state.boss!==null&&$('#name').textContent!==bosses[world][0])$('#name').textContent=bosses[world][0]
  if(tracked!=null||$('#seals').dataset.target)track()
  stage.classList.toggle('still',quiet())
  status();wake()
 }
 function hit(prev,g,answer){
  if(pure())return
  const event=strike(level,prev,g,answer)
  if(event?.damage&&event.after.left&&!event.completed.length&&!event.broken){
   reset()
   if(!quiet())$('#board').children[event.targets[0]].animate?.([{opacity:.6},{opacity:1}],{duration:180})
   return
  }
  if(!event){
   if(prev.event)reset()
   return
  }
  clearTimeout(returning)
  if(event.after.left)returning=setTimeout(()=>{move=null;status();wake()},1800)
  event.joint=assist(pet,event)
  move=lastHit=event
  start=performance.now();lastTime=0
  if(!quiet()&&Element.prototype.animate){
   const nodes=$('#board').children
   const burst=new Set(event.completed.flatMap(k=>units[k]))
   for(const i of [...event.targets,...event.pattern])burst.add(i)
   for(const i of burst){
    const target=event.targets.includes(i)
    const color=event.pattern.includes(i)?'#35b78d':event.damage?'#f8aa29':'#8f73fc'
    nodes[i].animate([{boxShadow:'inset 0 0 0 0 transparent'},{boxShadow:'inset 0 0 0 '+(target?4:2)+'px '+color,offset:.25},{boxShadow:'inset 0 0 0 0 transparent'}],{duration:450,delay:target?0:(i%9)*12})
   }
  }
  wake()
 }
 function targets(j){
  if(j===null||!state.left)return ''
  const groups=j===4?[0,1,2]:[j]
  return '<p>'+t('选择一个目标在棋盘上追踪，再次点选可取消。','Select a target to track it on the board. Select it again to clear.','目標を選ぶと盤面に表示。再選択で解除。')+'</p>'+groups.map(k=>
   '<section class="wardGrid"><b>'+objectives[k]+'</b>'+Array.from({length:9},(_,i)=>{
    const id=j===4?k*9+i:i
    return '<button data-target="'+id+'" aria-label="'+objectives[k]+' '+(i+1)+'" aria-pressed="'+(tracked===id)+'" '+(state.groups[id]?'disabled':'')+'>'+(state.groups[id]?'✓':i+1)+'</button>'
   }).join('')+'</section>').join('')
 }
 function guide(){
  const j=state.boss
  const rules=t('进度条表示待填格数。落笔和收集印记只记录填写进度，填满后统一验证。全部正确才会击败对手。','The bar counts blanks. Marks track progress. Only a verified complete grid wins.','バーは空きマスの数。印は記入の進み具合を示し、全マス正解で勝利です。')
  const proof=t('只有能在当前盘面验证的推理才显示技巧名。排除候选会触发法术，不扣血。手写笔记不触发攻击。','Only verified deductions show a technique. Proven eliminations cast spells without reducing HP. Pencil marks do not attack.','検証できた推論だけに技名が表示されます。候補の除外は魔法を発動し、HPは減りません。メモでは攻撃しません。')
  const phase=state.phase+1
  const phaseName=!state.left&&!validated?t('待检查','Check','要確認'):state.left?t('阶段 '+phase+'/3','Phase '+phase+'/3','第 '+phase+' 段階 / 3'):t('胜利','Victory','勝利')
  const objective=j===null?'':'<p><b>'+phaseName+' · '+$('#battleGoal').textContent+'</b><br>'+bosses[j][2]+'</p>'+targets(j)
  const team=pet?'<p><b>'+friends[pet.id][0]+' Lv. '+pet.level+'</b> · '+talent(pet)+'<br>'+shared+'</p>':''
  const last=lastHit?'<strong>'+description(lastHit)+(lastHit.joint?' + '+friends[pet.id][1]:'')+'</strong>':''
  const key='quest.battle.reduce'
  const actions=media.matches||localStorage.getItem('quest.camp.reduce')==='1'?[]:[
   [quiet()?t('开启动画','Enable motion','アニメーションを有効にする'):t('关闭动画','Disable motion','アニメーションを無効にする'),()=>{still=!still;localStorage.setItem(key,still?'1':'0');stage.classList.toggle('still',still);wake();guide()}]]
  modal(enemyName(),'<div id="fieldManual" translate="no">'+objective+team+'<p>'+rules+'</p><p>'+proof+'</p>'+last+'<div>'+Object.keys(techniques).map(k=>'<span>'+label(k)+' · '+attacks[k]+'</span>').join('')+'</div></div>',actions)
  for(const button of document.querySelectorAll('.wardGrid button'))button.onclick=()=>{
   const id=Number(button.dataset.target)
   tracked=id===tracked?null:id
   track()
   $('dialog').close()
  }
 }
 info.onclick=guide
 function finish(){
  if(pure()||!background)return
  const canvas=document.createElement('canvas')
  canvas.width=240;canvas.height=112;canvas.id='finisher';canvas.ariaHidden='true'
  $('article h2').after(canvas)
  if(move?.skill==='finish')start=performance.now()
  wake()
 }
 return {sync,hit,reset,finish,dress(next){outfit=next;wake()},accompany(p){
  pet=p
  field.dataset.partner=p?.id??''
  wake()
 }}
}
