import {player,current,trackIdentity,accountRPC} from './identity.js'
import {parseSave,key,raw,read,base,config,parseCode,exchange,replace,fingerprint} from './progress.js?v=6.6'

export const labels={
 local:['跨设备同步','Sync devices','端末間同期'],
 busy:['正在同步…','Syncing…','同期中…'],
 done:['已同步 · 管理设备','Synced · Manage','同期済み · 設定'],
 retry:['待同步 · 重试','Pending · Retry','未同期 · 再試行'],
 conflict:['进度不同 · 选择存档','Choose a save','セーブを選択']
}
export function anchor(c,remote,hash){
 localStorage.setItem(base,JSON.stringify({id:player||c.project+c.secret.slice(-10),rev:remote.rev,hash,time:remote.time}))
}
export function linked(){
 return player||read(config)?.code
}
// Only advance the anchor for the snapshot sent, even if another move arrived in flight.
export async function reconcile(){
 const code=linked()
 if(!code)return 'local'
 const c=player?null:parseCode(code),b=read(base)
 if(b?.id!==(player||c.project+c.secret.slice(-10))||!Number.isSafeInteger(b.rev)||typeof b.hash!=='string')return 'conflict'
 const before=raw(),hash=await fingerprint(before)
 const valid=()=>current()===player&&linked()===code&&JSON.stringify(read(base))===JSON.stringify(b)
 if(!valid())return 'retry'
 const dirty=hash!==b.hash
 if(dirty&&!before)return 'conflict'
 if(dirty)parseSave(before)
 const r=player?await accountRPC(player,b.rev,dirty?before:null):await exchange(c,b.rev,dirty?before:null)
 if(!valid())return 'retry'
 if(r.saved){
  anchor(c,r,hash)
 }else if(r.rev!==b.rev){
  if(!r.text||r.rev<b.rev)return 'conflict'
  const other=await fingerprint(r.text)
  if(!valid())return 'retry'
  if(other!==hash){
   if(dirty)return 'conflict'
   if(raw()!==before)return 'retry'
   replace(before,r.text)
  }
  anchor(c,r,other)
 }else if(dirty)return 'retry'
 return await fingerprint(raw())===read(base)?.hash?'done':'retry'
}
let timer,running,again,report
export function schedule(){
 if(!linked())return
 clearTimeout(timer)
 report?.('busy')
 timer=setTimeout(()=>{timer=null;check()},650)
}
function check(){
 if(running){again=true;return running}
 if(linked())report('busy')
 running=reconcile().catch(()=> 'retry').then(state=>{
  running=null
  report(state)
  if(again){again=false;schedule()}
  return state
 })
 return running
}
export function startSync(update){
 trackIdentity()
 report=update
 window.addEventListener('online',check)
 window.addEventListener('focus',()=>{if(linked()&&!document.hidden&&!running)check()})
 window.addEventListener('pageshow',e=>{if(e.persisted)check()})
 window.addEventListener('storage',e=>{if(e.key===config||e.key===base||e.key===key)scheduleCheck()})
 function scheduleCheck(){
  if(linked())schedule()
  else report('local')
 }
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden||timer){clearTimeout(timer);timer=null;check()}
 })
 setInterval(()=>{if(!document.hidden&&linked())check()},25000)
 return check()
}
