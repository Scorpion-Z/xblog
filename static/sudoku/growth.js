import {mentor} from './mentor.js'
import {earned} from './mastery.js'
import {kinds} from './realm-rules.js'
import {classic,lessons} from './course-engine.js'
import {names} from './course-words.js'
import {skillName} from './realm-adaptive.js'
import {words as t,lang} from './global.js'

function progress(data){
 const proofs=Object.values(data.reasoning||{}).flatMap(v=>v.proofs||[])
 return {blind:data.blindGrids?.length??new Set(proofs.filter(p=>p.blind).map(p=>p.a)).size,master:Object.values(data.certificates||{}).filter(v=>v.tier===4).length}
}
export function rankOf(data){
 const {skills,passed}=data.school
 const full=k=>!!skills[k]?.full
 const trained=k=>data.reasoning?.[k]?.proofs?.length>0
 const {master,blind}=progress(data)
 const goals=[
  [data.intro===4||data.best[0]!=null||full('house'),t('完成四步入门或第一关','Finish the intro or first level','入門か第1面を完了')],
  [full('house')||data.soloBoards?.[0],t('独立通过宫内排除实战或入门盘','Finish box practice or an easy grid solo','枠の実戦か入門盤を自力で')],
  [full('line')&&full('single')||data.soloBoards?.[1],t('通过行列与唯余实战，或独立通过初级盘','Complete line and single proofs or a solo basic grid','行列と唯一候補の実戦か初級盤を自力で')],
  [(full('block')||trained('point'))&&(full('pair')||trained('pair'))&&data.soloBoards?.[2],t('完成区块、数对训练并独立通过进阶盘','Learn locks and pairs, clear an intermediate grid solo','限定とペアを学び中級盤を自力で')],
  [full('combo')&&data.soloBoards?.[3],t('完成组合区块实战并独立通过高手盘','Complete box pairs and a hard grid solo','複合限定の実戦と上級盤を自力で')],
  [full('fish')&&full('wing'),t('独立验证 X-Wing 和 XY-Wing 并完成实战','Prove X-Wing and XY-Wing and finish both grids','X-Wing と XY-Wing の証明と実戦')],
  [kinds.every(full)&&data.soloBoards?.[4],t('完成五种九域实战，独立通过大师盘','Finish five advanced proof grids and a master grid solo','上級5技法の実戦と達人盤を自力で')],
  [[...classic,...kinds].every(k=>earned(skills[k]))&&master>=3&&blind>=5,t('经典六课与九域五技跨日通过，独立认证 3 盘大师题，混合盲测点格证明 5 题','Retain classic and advanced skills, 3 master grids and 5 mixed proofs','標準と上級の復習、達人3盤、混合証明5問')]
 ]
 const titles=t('数独新人|数独学徒|初级冒险者|中级冒险者|高级骑士|数独专家|数独大师|数独宗师','Rookie|Apprentice|Explorer|Adventurer|Knight|Expert|Master|Grandmaster','新人|見習い|探検家|冒険者|騎士|上級者|達人|名人').split('|')
 const pending=goals.findIndex(([done])=>!done)
 const index=pending<0?7:Math.max(0,pending-1)
 return {goals,titles,index,pending}
}
export function growth(data){
 const {goals,titles,index,pending}=rankOf(data)
 const m=mentor(data)
 const {skills,passed,last}=data.school
 const completed=data.best.slice(0,50).filter(v=>v!=null).length
 const total=Object.values(data.training||{}).reduce((sum,r)=>sum+(r.finished||0),0)
 const records=[...lessons,...kinds].filter(k=>skills[k]?.full)
 const recent=records.includes(last)?last:records.sort((a,b)=>skills[b].full-skills[a].full)[0]
 const r=skills[recent]
 const stage=r?(r.retry?t('待巩固','Review','復習'):earned(r)?t('已跨日掌握','Retained','習得済'):r.nextDay?t('已通过次日复测','Day 1 passed','翌日合格'):t('已独立完成整盘','Full grid passed','全盤合格')):''
 const when=r?.next?new Date(r.next).toLocaleString(lang,{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):''
 const status=r?(names[recent]||skillName(recent))+' · '+stage+(when?' · '+(r.retry||r.next<=Date.now()?t('现在可复测','Review now','復習可能'):when+t(' 复测',' retest',' 復習')):''):data.first64?t('四步推理已通过','Intro completed','入門完了'):t(data.camp64?.completed?'训练营毕业 · 观察小骑士':data.intro==='skip'||data.intro===4?'入门推理待验证':'学会观察一行、一列和一宫','Start with rows, columns and boxes','行・列・枠から始めよう')
 const today=data.practiceToday?.day===new Date().toDateString()?data.practiceToday.count:0
 const {master,blind}=progress(data)
 const legacy=[...lessons,...kinds].every(k=>earned(skills[k]))&&passed.filter(Boolean).length>=9&&data.soloBoards?.[4]
 const stats=[today?t('今日练题','Exercises today','本日の練習')+' '+today+'（含复习 '+(data.practiceToday.review||0)+'）':'',completed?t('主线','Levels','冒険')+' '+completed+'/50':'',passed.some(Boolean)?t('印章','Seals','印')+' '+passed.filter(Boolean).length+'/9':'',total?t('累计专项','Exercises','練習')+' '+total:''].filter(Boolean)
 return '<div class="growth"><b>✦ '+t(m.title,titles[index],titles[index])+'</b><p>'+status+'</p>'+(stats.length?'<strong>'+stats.join('　')+'</strong>':'')+
 '<button id="passport64">成长档案 · 举证 '+m.verified+' 项 · 跨日 '+m.retained+' 项 ›</button><details><summary>'+t('历代称号与目标','Next goal','目標')+' · '+(goals[pending]?.[1]||titles[7])+'</summary>'+goals.map(([ok,goal],i)=>'<p>'+(ok?'✓ ':'○ ')+titles[i]+' · '+goal+'</p>').join('')+
 '<p>大师新盘 '+master+'/3 · 混合点格证明 '+blind+'/5 · 跨日 '+[...classic,...kinds].filter(k=>earned(skills[k])).length+'/11</p>'+
 (legacy?'<p>保留荣誉 · V6.1 数独宗师</p>':'')+
 '<p>'+t('游戏称号。独立盘要求无误填、无提示、无引导和自动候选。大师认证选自由挑战最高档。','Game titles. Solo grids require no mistakes, guidance or hints. Free play counts too.','ゲーム内称号。自力は誤答・ガイド・ヒントなし。自由挑戦も対象。')+'</p></details></div>'
}
