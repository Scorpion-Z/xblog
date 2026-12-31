import {mentor} from './mentor.js'
const $=s=>document.querySelector(s)
const languages=['zh-CN','en','ja']
function get(key){
 try{return localStorage.getItem(key)}catch{return null}
}
const strings={
 blog:['返回博客','Back to blog','ブログへ'],sudoku:['数独','Sudoku','数独'],quest:['远征','Quest','遠征'],
 map:['关卡地图','Quest map','マップ'],free:['自由挑战','Free play','自由挑戦'],choose:['自选难度和题目','Choose a puzzle','難易度を選ぶ'],
 school:['远征课堂','Lessons','遠征教室'],learn:['从基础到高阶','Basics to advanced','基礎から上級まで'],
 today:['今日训练','Daily training','今日の練習'],rules:['训练营','Boot camp','入門'],practice:['技巧练习','Techniques','技法練習'],
 notes:['错题本','Mistakes','復習帳'],variants:['变体秘境','Variants','変形数独']
}
function show(){
 const lang=get('quest.language')||languages.find(k=>navigator.language.startsWith(k.slice(0,2)))
 const index=Math.max(0,languages.indexOf(lang))
 const t=(...values)=>values[index]
 document.documentElement.lang=$('#language').value=languages[index]
 for(const el of document.querySelectorAll('[data-label]'))el.textContent=t(...strings[el.dataset.label])
 let d={}
 try{d=JSON.parse(get('sudoku-quest-v1'))||{}}catch{}
 const stats=mentor(d)
 $('#myProfile').setAttribute('aria-label',t('成长档案','My progress','成長記録'))
 $('#rank').textContent=t(stats.title,'My progress','成長記録')
 $('#record').textContent=t('成长档案 · 举证 '+stats.verified+' · 掌握 '+stats.retained,'Proofs '+stats.verified+' · Retained '+stats.retained,'証明 '+stats.verified+' · 定着 '+stats.retained)
 const best=Array.from({length:50},(_,i)=>d.best?.[i]!=null)
 const realm=d.realms?.campaign
 const count=best.filter(Boolean).length+(realm?.marks?.filter(Boolean).length||0)
 $('#coins').textContent=Number(d.coins)||0
 $('.money').title=t('金币','Coins','コイン')
 $('#progress').textContent=t('已通过 '+count+' / 90 关',count+' / 90 cleared',count+' / 90 クリア')
 $('#local').textContent=t('进度保存在当前浏览器','Progress saved in this browser','このブラウザに保存')
 $('#training').textContent=d.school?.run?t('继续计时挑战','Resume exam','試験を続ける'):t(stats.reviews?'到期复测 '+stats.reviews+' 项':stats.diagnostic?'先做 3 题摸底':d.school?.field?'继续实战验证':stats.missing===0?'先学行、列、宫':stats.missing===1?'独立解一盘':stats.missing===2?'练习点格举证':stats.missing===3?'练区块和数对':stats.missing===4?'练翼形排除':'混合盲测','Practice & review','おすすめと復習')
 const info=d.realmResume
 const g=info&&realm?.games?.[info.boost?'boost':info.id]
 const l=d.level??0
 const current=d.games?.[l]
 const minutes=g?.a?.includes(0)?g.seconds:current?.seconds
 const clock=[Math.floor((minutes||0)/60),(minutes||0)%60].map(n=>String(n).padStart(2,'0')).join(':')
 const stage=n=>t('第 '+n+' 关','Level '+n,'第 '+n+' 面')
 const play=(action,detail,route)=>{
  $('#primary').textContent=action
  $('#detail').textContent=detail
  $('#play').href='play.html'+route
 }
 const starter=$('#starter')
 starter.href='play.html#camp'
 if(!count&&!d.direct64&&!d.camp64?.completed&&!d.camp64?.skipped&&!d.intro&&!l&&!current?.seconds&&!current?.log?.length&&!current?.history?.length){
  starter.textContent=t('直接闯关','Skip intro','すぐ遊ぶ')
  starter.href='play.html#campaign'
  const stage=(d.camp64?.stage||0)+1
  return play(d.camp64?t('继续训练营','Resume intro','入門を再開'):t('跟我学第一格','Learn Sudoku','入門を始める'),t('新手训练营 · 第 '+stage+' / 9 站','Boot camp · '+stage+' / 9','入門 · '+stage+' / 9'),'#camp')
 }
 const resume=t('继续游戏','Continue','続きから')
 if(g?.a?.includes(0))return play(resume,(info.boost?t('强化训练','Practice','強化練習'):stage(51+info.id))+' · '+clock,(info.boost?'#boost/':'#grid/')+info.id)
 if(current?.a&&(current.a.includes(0)||d.best?.[l]==null)&&(l||count||d.direct64||current.history?.length||current.log?.length||current.seconds||d.intro)){
  const name=l<50?stage(l+1):t('自由挑战','Free play','自由挑戦')+' #'+((l-50)%60+1)
  return play(resume,name+' · '+clock,'')
 }
 const next=best.indexOf(false)
 if(next<0)return play(t('九域远征','Nine realms','九域遠征'),$('#progress').textContent,'#realms')
 if(next===0)return play(t('开始远征','Start quest','遠征を始める'),t('第 1 关 · 跟着提示学数独','Level 1 · Learn step by step','第 1 面 · はじめの一歩'),'#campaign')
 play(t('继续远征','Next level','遠征を続ける'),stage(next+1),'#campaign')
}
$('#language').onchange=e=>{
 try{localStorage.setItem('quest.language',e.target.value);show()}catch{location.reload()}
}
show()
window.addEventListener('pageshow',show)
window.addEventListener('storage',show)
