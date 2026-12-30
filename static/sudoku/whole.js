import {candidates,solve} from './engine.js'
import {verifyMove,nextProof,place,techniques} from './tutor.js'
import {mixedPages} from './mixed.js'

// Store the puzzle and verified moves. Replay each against the previous
// candidates so deductions survive both a later placement and a reload.
export function newWhole(puzzle,tier){
 return {puzzle,tier,log:[],errors:0,hints:{},show:true}
}
function options(a,excluded){
 return a.map((v,j)=>v?[]:candidates(a,j).filter(n=>!(excluded[j]&(1<<n))))
}
function initial(run){
 const a=Array.from(run.puzzle,Number),excluded=run.initial?.slice()||Array(81).fill(0)
 return {a,excluded,c:options(a,excluded)}
}
function apply(state,m){
 const {a,excluded}=state
 if(m.targets)for(const j of m.targets)excluded[j]|=1<<m.n
 else a[m.i]=m.n
 state.c=options(a,excluded)
}
// Only a matching proof earns technique credit. A correct move made by a
// longer chain can still advance the board without inventing a technique.
const placements=['last','single','hidden']
const eliminations=['point','claim','pair','triple','fish','wing','trial']
function unclassified(c,i,n,remove){
 return {kind:'other',c,n,...(remove?{targets:[i]}:{i})}
}
export function inferWhole(state,i,n,remove=false){
 const {a,c}=state
 if(!c[i]?.includes(n))return
 const proofs=[]
 for(const kind of remove?eliminations:placements){
  if(kind==='trial'&&proofs.length)break
  const proof=verifyMove(a,i,n,remove,kind,c)
  if(proof)proofs.push(proof)
 }
 if(proofs.length){
  const [move,...rest]=proofs
  move.alternatives=rest.map(m=>m.kind)
  return move
 }
 // Training boards have exactly one solution. Never use it to name a rule.
 const solution=solve(a,1)[0]
 if(solution&&(remove?solution[i]!==n:solution[i]===n))return unclassified(c,i,n,remove)
}
export function wholeHint(state){
 return nextProof(state.a,state.c)
}
// A clue is tied to the deduction it exposed, not the next click.
const clueKeys=m=>m.targets?m.targets.map(i=>'x'+i+'-'+m.n):['v'+m.i]
export function noteWholeHint(run,m){
 run.hints??={}
 for(const key of clueKeys(m))run.hints[key]=true
}
export function consumeWholeHint(run,m){
 const keys=clueKeys(m)
 const helped=keys.some(key=>run.hints?.[key])
 if(run.hints)for(const key of keys)delete run.hints[key]
 return helped
}
export function commitWhole(run,state,m,i){
 const source=consumeWholeHint(run,m)?'seen':run.errors?'retry':'solo'
 run.log.push([m.kind,i,m.n,!!m.targets,source,run.errors,run.show,m.alternatives||[]])
 apply(state,m)
 run.errors=0
 return source
}
export function replayWhole(run,items){
 const state=initial(run)
 for(const [kind,i,n,remove,source,errors,show=run.show,alternatives=[]] of run.log){
  const {a,c,excluded}=state
  const move=kind==='other'?unclassified(c,i,n,remove):verifyMove(a,i,n,remove,kind,c)
  if(!move)throw Error('无法还原已验证步骤 '+kind)
  if(items){
   const before=a.slice(),targets=move.targets
   const steps=kind==='other'?[
    {show:true,gold:[i],text:'这是操作前的候选。该步符合唯一解，但无法用现有的单步技巧说明，因此不计入技巧掌握。'},
    {board:remove?before:before.map((v,j)=>j===i?n:v),gold:[i],strike:remove?n:null,text:place(i)+' 填入 '+n+'。'}
   ]:mixedPages(before,move,i)
   if(targets){
    const last=steps.at(-1)
    last.gold=last.scope=targets
    last.text=targets.map(place).join('、')+' 排除候选 '+n+'。'
   }
   if(alternatives.length)steps.at(-1).text+=' 这一步也可用'+alternatives.map(k=>'「'+techniques[k][0]+'」').join('、')+'解释，复盘只统计一次。'
   items.push({a:before,move,kind,source,errors,steps,
    location:targets?'排除 '+targets.length+' 格':place(i),
    original:{i,n,targets,excluded:excluded.slice(),marks:Array(81).fill(0),auto:show}})
  }
  apply(state,move)
 }
 return state
}
export function wholeReport(run){
 const items=[]
 replayWhole(run,items)
 return items
}
