import {saveKey,player,current as currentId,accountLink} from './identity.js'
import {startSync,schedule,linked,labels} from './sync.js?v=6.6'
import {translate} from './locales.js'
function message(s){
 const lang=globalThis.document?.documentElement?.lang
 if(!['en','ja'].includes(lang))return s
 if(/[一-龥]/.test(translate(s,'en')))return lang==='ja'?'処理に失敗しました。内容を確認して再試行してください。':'Request failed. Check your input and try again.'
 return translate(s,lang)
}
export const tiers=['简单','中等','困难','专家','魔鬼']
export const guest=saveKey
export const accountKey=id=>guest+':player:'+id
export const time=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')
export const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// GitHub Pages has no account API. Keep saves local and never probe the blog for credentials.
export async function api(){
 throw Object.assign(Error(message('当前为单机版')),{status:404})
}
export function local(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function changedSave(){
 const dialog=document.createElement('dialog')
 dialog.innerHTML='<article><h2>存档已暂停</h2><p>另一台设备或标签页已更新存档，请载入最新进度。</p><button>重新载入</button></article>'
 dialog.querySelector('button').onclick=()=>location.reload()
 dialog.oncancel=e=>e.preventDefault()
 document.body.append(dialog)
 dialog.showModal()
}
function visitor(){
 const data=local(guest)
 let last=localStorage.getItem(guest),camp={},stopped=false
 function stale(){
  if(stopped)return
  stopped=true
  changedSave()
 }
 window.addEventListener('progress-updated',stale)
 window.addEventListener('pageshow',e=>{if(e.persisted&&last!==localStorage.getItem(guest))stale()})
 return {data,save(raw,passive){
  if(stopped||currentId()!==player)return
  // Keep camp edits from other tabs. Conflicting board or bond progress requires a reload.
  const value=localStorage.getItem(guest)
  const current=value&&value!==last?local(guest):null
  if(value!==last&&!current)return stale()
  if(current){
   const previous=JSON.parse(last),edits={}
   for(const k of ['settlement','companions','wardrobe']){
    if(JSON.stringify(current[k])!==JSON.stringify(previous?.[k]))edits[k]=current[k]
   }
   if(!Object.keys(edits).length||JSON.stringify({...previous,...edits})!==value)return stale()
   Object.assign(camp,edits)
  }
  if(Object.keys(camp).length){
   const next=JSON.parse(raw)
   if(camp.companions&&JSON.stringify(data?.companions)!==JSON.stringify(next.companions))return stale()
   raw=JSON.stringify({...next,...camp})
  }
  localStorage.setItem(guest,raw)
  last=raw
  if(!passive)schedule()
 }}
}
export async function connect(){
 const pending=startSync(state=>{
  const lang=['zh-CN','en','ja'].indexOf(document.documentElement.lang)
  const label=labels[state][Math.max(0,lang)]
  const status=document.querySelector('#sync')
  if(status)status.textContent=state==='local'?(document.documentElement.dataset.page==='variants'?'本机存档':''):label
  let link=document.querySelector('#syncAlert')
  if(state==='conflict'||state==='retry'){
   if(!link){
    link=document.createElement('a')
    link.id='syncAlert'
    link.href=accountLink
    link.style.cssText='position:fixed;z-index:2000;top:max(5px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:#192f4d;color:#fff09d;padding:9px 14px;border-radius:20px;font:bold 13px system-ui;white-space:nowrap'
    document.body.append(link)
   }
   link.textContent=label
  }else if(state!=='busy')link?.remove()
 })
 if(linked())await Promise.race([pending,new Promise(resolve=>setTimeout(resolve,3500))])
 return visitor()
}
