import {subjects,mentor,checkpoints} from './mentor.js'
import {entries,dueNow} from './notebook.js'

export function localDay(date=new Date()){
 return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(v=>String(v).padStart(2,'0')).join('-')
}
function record(d){
 const study=d.study66??={days:{},skills:{}}
 const day=localDay()
 const record=study.days[day]??={solved:0,solo:0,decisions:0,correct:0,minutes:0}
 for(const k of Object.keys(study.days).sort().slice(0,-90))delete study.days[k]
 return record
}
export function finishBoard(d,game,solo){
 const today=record(d)
 today.solved++
 if(solo)today.solo++
 today.minutes+=Math.round((game.seconds||0)/6)/10
}
export function suggest(d){
 const m=mentor(d),s=d.study66?.skills||{}
 const target=Object.keys(subjects).find(k=>s[k]?.retry)
 const cards=entries({...d,notebook:d.notebook||{},training:d.training||{}}).filter(({card})=>dueNow(card))
 const weak=cards.find(({card})=>Object.hasOwn(subjects,card.kind))?.card.kind
 const next=Object.keys(subjects).find(k=>!d.reasoning?.[k]?.proofs?.length)
 const chosen=target||m.due[0]||weak||checkpoints[m.tests[0]]||m.topic||next||'trial'
 return {m,kind:chosen,why:target?'上次判断需要再练':m.due.length?'到了换题复测的时间':weak?'错题里出现过这一步':'先看条件，再去新盘找依据',due:cards.length}
}
function remember(d,k,ok,complete){
 const today=record(d)
 today.decisions++
 if(ok)today.correct++
 const r=d.study66.skills[k]??={tries:0,correct:0}
 r.tries++
 if(ok)r.correct++
 if(!ok)r.retry=true
 if(complete){r.passed=true;r.retry=false}
}
// Change the digits and reverse the order of each example/counterexample pair.
export function scenario(k,valid,digits){
 const [a,b,c,e]=digits
 const opts={
  last:[valid?'这一行只剩一个空格。':'这一行还剩两个空格。',digits.map((v,i)=>i===0||i===4&&!valid?'□':v).join(' '),'仅看这一行，能在第一个空格填 '+a+' 吗？','另外八种数字都已出现。','这行还缺 '+a+' 和 '+digits[4]+'，位置还不能确定。','只要这个数没出现，就能填在第一个空格。'],
  hidden:['一个宫缺 '+a+'、'+b+'、'+c+'。三个空格所在的列里，哪些已有 '+a+'？',valid?'甲列有　乙列有　丙列无':'甲列有　乙列无　丙列无','只看这些条件，能确定丙格填 '+a+' 吗？','甲乙两格被挡住，这个宫只有丙格能放。','乙和丙都没有被排除，必须再找依据。','丙格所在列没有这个数，已经足够。'],
  single:['金格的同行、同列和同宫合起来，已经出现了以下不同的数。',digits.slice(valid?1:2).join(' '),'能确定金格填 '+a+' 吗？','八种数都被排除，只剩一种。','合并三个区域后，仍有两种可能。','只要金格所在行缺这个数就够了。'],
  point:['左上宫内，数字 '+a+' 所有可能的位置如下。',valid?'第 1 行的甲、乙两格':'第 1 行的甲格和第 2 行的乙格','能从第 1 行这个宫以外删掉候选 '+a+' 吗？','这个宫必须放一个，且它一定在第 1 行。','宫里的这个数还可能在第 2 行。','同一个宫里只有两个位置，就能向外删。'],
  claim:['第 2 行中，数字 '+a+' 只剩以下两列可以放。',valid?'第 1 列 和 第 3 列':'第 1 列 和 第 4 列','左上宫其他两行可以删去候选 '+a+' 吗？','这行的两个位置同在左上宫。','两个位置分属不同的宫，无法锁定左上宫。','行里有两个位置就可以从宫中删除。'],
  pair:['同一行的两个空格，完整候选如下。','甲 {'+a+','+b+'}　乙 {'+a+','+b+(valid?'':','+c)+'}','能从这行其他格删去 '+a+' 和 '+b+' 吗？','两个格子合起来只有两种数，必然各用一个。','乙还有第三种选择，这两种数未必都被占用。','只要两格有两种相同候选就能删。'],
  triple:['同一列三个空格的完整候选如下。','{'+a+','+b+'} {'+b+','+c+'} {'+a+','+(valid?c:e)+'}','能从这列其他格删除 '+a+'、'+b+'、'+c+' 吗？','三个格的所有候选合起来正好是三种。','合起来有四种数，三个格无法占满四种。','只要每个格有两种候选就行。'],
  fish:['数字 '+a+' 在两行里所有可能的列如下。','第 2 行：2、7　 第 6 行：2、'+(valid?7:8),'能从第 2、7 列的其他行删去 '+a+' 吗？','两行都只能用相同两列，这两列各占一个。','两行一共涉及三列，没有形成矩形。','两行都只有两个位置就够了。'],
  wing:['中心格与两翼都在同行、同列或同宫的可见范围内。以下为完整候选。','中心 {'+a+','+b+'}　两翼 {'+a+','+c+'} {'+b+','+(valid?c:e)+'}','另有一格同时看得见两翼。能从它删掉候选 '+c+' 吗？','中心取任一数，都有一翼被迫填 '+c+'。','中心填 '+b+' 时，第二翼只能填 '+e+'，并不能保证有一翼填 '+c+'。','两翼都能看到中心，所以任何候选都能删。'],
  trial:['假设目标格填 '+a+'，接下来每一步都只用了必然推论。',valid?'同一行必须出现两个 '+b:'没有找到下一步','可以排除目标格的 '+a+' 吗？','这会违反同行不重复的规则，假设不能成立。','暂时找不到解法，还没有推出矛盾。','难以继续就说明起初的假设错了。']
 }
 const [intro,board,question,yes,no,guess]=opts[k]
 return {intro,board,question,reason:valid?yes:no,wrong:[valid?no:yes,guess]}
}
const shuffle=a=>{
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export function compareLesson(d,k,{modal,save,prove,back}){
 const first=Math.random()<.5
 let clean=true
 function next(i){
  const valid=i===0?first:!first
  const s=scenario(k,valid,shuffle([1,2,3,4,5,6,7,8,9]))
  const title=subjects[k]+' · '+(i+1)+'/2'
  const body='<section class="logic66" translate="no"><p>'+s.intro+'</p><b>'+s.board+'</b><p>'+s.question+'</p></section>'
  function decide(answer){
   const choices=shuffle([s.reason,...s.wrong]).map(reason=>[reason,()=>{
    const ok=valid===answer&&reason===s.reason
    clean&&=ok
    remember(d,k,ok,i===1&&clean);save(false,true)
    const feedback=ok?'判断和依据都正确':answer===valid?'判断正确，再看依据':'看看哪里还缺条件'
    const message=i===0?'下一题会改变条件，重新检查一次。':clean?'两题都能解释。现在去陌生棋盘，自己找格子并指出依据。':'看懂了解释，可以先换数字重练，再去新棋盘举证。'
    modal(feedback,body+'<div class="mentorNote" translate="no">'+(valid?'可以。':'还不能。')+s.reason+'<p>'+message+'</p></div>',
     i===0?[['再判断一题',()=>next(1),true],['返回成长中心',back]]:
     [['换新盘，自己举证',()=>prove(k),clean],['重练这组判断',()=>compareLesson(d,k,{modal,save,prove,back}),!clean],['返回成长中心',back]])
   }])
   modal('你依据的条件是什么？',body+'<p>你的判断 · '+(answer?'可以':'还不能')+'</p>',[...choices,['重新观察',ask]])
  }
  function ask(){modal(title,body,[['可以确定',()=>decide(true)],['依据还不够',()=>decide(false)],['返回成长中心',back]])}
  ask()
 }
 next(0)
}
