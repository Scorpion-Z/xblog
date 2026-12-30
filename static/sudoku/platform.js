import {translate} from './locales.js'
function message(s){
 const lang=globalThis.document?.documentElement?.lang
 if(!['en','ja'].includes(lang))return s
 if(/[一-龥]/.test(translate(s,'en')))return lang==='ja'?'処理に失敗しました。内容を確認して再試行してください。':'Request failed. Check your input and try again.'
 return translate(s,lang)
}
export const tiers=['简单','中等','困难','专家','魔鬼']
export const guest='sudoku-quest-v1'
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
 dialog.innerHTML='<article><h2>存档已暂停</h2><p>其他标签页已更新存档，请重新载入最新进度。</p><button>重新载入</button></article>'
 dialog.querySelector('button').onclick=()=>location.reload()
 dialog.oncancel=e=>e.preventDefault()
 document.body.append(dialog)
 dialog.showModal()
}
function visitor(){
 const data=local(guest)
 let last=JSON.stringify(data),camp={},stopped=false
 return {data,save(raw){
  if(stopped)return
  // Keep camp edits from other tabs. Conflicting board or bond progress requires a reload.
  const value=localStorage.getItem(guest)
  const current=value&&value!==last?local(guest):null
  if(current){
   const previous=JSON.parse(last),edits={}
   for(const k of ['settlement','companions','wardrobe']){
    if(JSON.stringify(current[k])!==JSON.stringify(previous?.[k]))edits[k]=current[k]
   }
   if(Object.keys(edits).length){
    if(JSON.stringify({...previous,...edits})!==value){
     stopped=true
     return changedSave()
    }
    Object.assign(camp,edits)
   }
  }
  if(Object.keys(camp).length){
   const next=JSON.parse(raw)
   if(camp.companions&&JSON.stringify(data?.companions)!==JSON.stringify(next.companions)){
    stopped=true
    return changedSave()
   }
   raw=JSON.stringify({...next,...camp})
  }
  localStorage.setItem(guest,raw)
  last=raw
 }}
}
export async function connect(){
 return visitor()
}
