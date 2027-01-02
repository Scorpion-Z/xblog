// The public blog never receives the pairing code. This module runs on the device.
import {saveKey} from './identity.js'
export const key=saveKey
export const config=key+':cloud1', backup=key+':previous',base=key+':anchor'
export const raw=()=>localStorage.getItem(key)
export function read(k){
 try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
const utf=new TextEncoder()
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
const bytes=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',utf.encode(s)))
const random=n=>crypto.getRandomValues(new Uint8Array(n))
function requireValid(ok,msg='无法识别这份存档，请使用游戏导出的文件。'){
 if(!ok)throw Error(msg)
}
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
function safeTree(v,depth=0){
 requireValid(depth<50)
 if(typeof v==='string')requireValid(!/[<>"']/.test(v))
 if(v&&typeof v==='object')for(const [k,item] of Object.entries(v)){
  requireValid(!['__proto__','prototype','constructor'].includes(k)&&!/[<>"']/.test(k))
  safeTree(item,depth+1)
 }
}
export function parseSave(text){
 requireValid(typeof text==='string'&&text.length<5000000)
 const d=JSON.parse(text)
 requireValid(object(d)&&Number.isInteger(d.level)&&d.level>=0&&d.level<350&&Array.isArray(d.best)&&object(d.games))
 safeTree(d)
 const board=a=>Array.isArray(a)&&a.length===81&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=9)
 for(const g of [...Object.values(d.games),...Object.values(d.realms?.campaign?.games||{})]){
  if(!g)continue
  requireValid(object(g)&&board(g.a)&&Array.isArray(g.marks)&&g.marks.length===81&&Array.isArray(g.history))
 }
 if(d.steps65?.a)requireValid(board(d.steps65.a))
 if(d.coins!=null)requireValid(Number.isFinite(d.coins))
 return d
}
export function summary(s){
 if(!s)return '还没有本地进度'
 const d=JSON.parse(s),r=d.realmResume
 const g=r?d.realms?.campaign?.games?.[r.boost?'boost':r.id]:d.games?.[d.level]
 const count=d.best.slice(0,50).filter(v=>v!=null).length+(d.realms?.campaign?.marks?.filter(Boolean).length||0)
 const title=r?'九域第 '+(r.id+1)+' 关':d.level>=50?(g?.guideMode==='cert'?'独立认证':'自由挑战')+' #'+((d.level-50)%60+1):'第 '+(d.level+1)+' 关'
 const current=d.steps65?.a&&!d.steps65.skipped?'过渡训练 '+(d.steps65.index+1)+'/5':d.camp64&&!d.camp64.completed&&!d.camp64.skipped?'训练营 '+(d.camp64.stage+1)+'/9 · 第 '+(d.camp64.q+1)+' 题':title+(g?' · 剩 '+g.a.filter(v=>!v).length+' 格':'')
 return current+'　已通关 '+count+'/90　金币 '+(d.coins||0)
}
export async function pack(text){
 parseSave(text)
 return JSON.stringify({format:'SudokuQuest/1',at:new Date().toISOString(),checksum:await hash(text),text})
}
export async function unpack(file){
 const data=JSON.parse(file)
 requireValid(data?.format==='SudokuQuest/1'&&typeof data.text==='string')
 requireValid(await hash(data.text)===data.checksum,'存档校验失败，原进度未改动。')
 parseSave(data.text)
 return data.text
}
export function replace(current,next){
 parseSave(next)
 requireValid(raw()===current,'本机进度刚刚有变化，请重新比较。')
 if(current===next)return
 if(current)localStorage.setItem(backup,current)
 localStorage.setItem(key,next)
 window.dispatchEvent(new Event('progress-updated'))
}
// Ignore elapsed time alone, including idle tabs. Sort fields for stable comparisons.
function normalize(k,v){
 if(k==='seconds')return
 if(object(v))return Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]]))
 return v
}
export const fingerprint=s=>s?hash(JSON.stringify(JSON.parse(s),normalize)):''
export function parseCode(value){
 const code=value.trim().replace(/\s/g,'')
 const [version,project,api,secret,...extra]=code.split('.')
 requireValid(version==='SQ1'&&/^[a-z0-9]{20}$/.test(project)&&/^sb_publishable_[a-zA-Z0-9_-]{12,150}$/.test(api)&&/^[a-f0-9]{64}$/.test(secret)&&!extra.length,'配对码不完整。请从已连接设备复制完整配对码。')
 return {project,api,secret,code}
}
export function makeCode(url,api){
 const project=url.trim().replace(/^https:\/\//,'').replace(/\.supabase\.co\/?$/,'')
 requireValid(/^[a-z0-9]{20}$/.test(project),'请填写项目网址或 20 位项目 ID。')
 requireValid(/^sb_publishable_[a-zA-Z0-9_-]{12,150}$/.test(api.trim()),'仅接受 sb_publishable_ 开头的公开密钥。不要使用管理密钥。')
 return parseCode(['SQ1',project,api.trim(),hex(random(32))].join('.'))
}
const proof=c=>hash('sudoku-quest-sync-v1:'+c.secret)
export const setupId=async c=>hash(await proof(c))
async function cipher(c){
 return crypto.subtle.importKey('raw',bytes(c.secret),'AES-GCM',false,['encrypt','decrypt'])
}
function to64(a){
 let s=''
 for(let i=0;i<a.length;i+=16000)s+=String.fromCharCode(...a.subarray(i,i+16000))
 return btoa(s)
}
async function seal(c,text,revision){
 parseSave(text)
 const iv=random(12),algorithm={name:'AES-GCM',iv,additionalData:utf.encode('SQ1:'+revision)}
 const box=await crypto.subtle.encrypt(algorithm,await cipher(c),utf.encode(text))
 return hex(iv)+'.'+to64(new Uint8Array(box))
}
async function open(c,box,revision){
 const [iv,value]=box.split('.')
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv),additionalData:utf.encode('SQ1:'+revision)},await cipher(c),Uint8Array.from(atob(value),v=>v.charCodeAt(0)))
 const text=new TextDecoder('utf-8',{fatal:true}).decode(data)
 parseSave(text)
 return text
}
// Compare-and-swap in one database statement. Unchanged reads carry no board.
export async function exchange(c,rev=-1,text=null){
 const input={ticket:await proof(c),expected:rev,body:text==null?null:await seal(c,text,rev+1)}
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),8500)
 try{
  const r=await fetch('https://'+c.project+'.supabase.co/rest/v1/rpc/sudoku_exchange_v1',{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
   headers:{apikey:c.api,'Content-Type':'application/json'},body:JSON.stringify(input),signal:controller.signal,
   keepalive:document.hidden&&!!input.body&&input.body.length<60000})
  if(!r.ok)throw Error(r.status===404?'尚未初始化云存档，请先运行建表脚本。':r.status===401||r.status===403?'云端拒绝访问，请核对项目和配对码。':'云端暂不可用，请稍后重试。')
  const remote=await r.json()
  requireValid(remote&&Number.isSafeInteger(remote.rev)&&remote.rev>=0,'未找到配对的存档，请核对配对码。')
  const saved=remote.accepted===true
  return {rev:remote.rev,time:remote.stamp,saved,text:saved?text:remote.content?await open(c,remote.content,remote.rev):null}
 }finally{clearTimeout(timer)}
}
