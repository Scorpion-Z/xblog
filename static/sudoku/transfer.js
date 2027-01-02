import {player,trackIdentity} from './identity.js'
import {raw,read,key,config,backup,base,parseCode,makeCode,setupId,exchange,summary,fingerprint,replace,pack,unpack} from './progress.js?v=6.6'
import {linked,anchor,reconcile} from './sync.js?v=6.6'

// Pairing credentials stay in the URL fragment only until this page opens.
if(player)location.replace('account.html')
trackIdentity()
const incoming=location.hash.startsWith('#pair=')?location.hash.slice(6):''
if(incoming)history.replaceState(null,'',location.pathname+location.search)
const $=id=>document.getElementById(id)
const draft=key+':draft'
const date=value=>new Date(value).toLocaleString('zh-CN',{hour12:false})
let busy=false,pending,preview
function notice(s){
 $('notice').textContent=s
 if(s)$('notice').scrollIntoView({block:'nearest'})
}
function render(){
 const bound=!!linked()
 $('setup').hidden=bound||!!pending
 $('connected').hidden=!bound||!!pending
 $('choose').hidden=!pending
 try{$('here').textContent=summary(raw())}catch{$('here').textContent='存档读取失败，请检查备份。'}
 $('state').textContent=pending?'同步暂停':bound?'已连接 · 本机进度':'本机存档'
 $('time').textContent=read(base)?.time?'最近同步的云端版本 · '+date(read(base).time):''
 $('restore').hidden=!localStorage.getItem(backup)
 $('download').disabled=!raw()
 $('manual').hidden=true
 $('text').value=''
}
async function run(fn){
 if(busy)return
 busy=true
 const controls=[...document.querySelectorAll('button:not(:disabled)')]
 for(const b of controls)b.disabled=true
 notice('')
 try{await fn()}catch(e){
  notice(e.name==='QuotaExceededError'?'本机空间不足，请先导出备份并释放空间。':e.name==='AbortError'||e instanceof TypeError?'连接失败，请检查网络后重试。本机进度仍在。':e instanceof SyntaxError?'存档格式不正确，请重新选择。':e.message)
 }finally{
  busy=false
  for(const b of controls)b.disabled=false
  $('download').disabled=!raw()
 }
}
const on=(id,fn)=>$(id).onclick=()=>run(fn)
async function copy(text){
 try{await navigator.clipboard.writeText(text);notice('已复制，请妥善保管。')}
 catch{
  $('manual').hidden=false
  $('text').value=text
  $('text').focus()
  $('text').select()
 }
}
on('hide',()=>{$('manual').hidden=true;$('text').value=''})
on('copy',()=>copy(linked()))
const pairLabel=async c=>'配对编号 '+(await setupId(c)).slice(0,8).toUpperCase()
let expiry
function hideQR(){
 clearTimeout(expiry)
 $('qrDialog').close()
 $('qr').width=0
}
$('qrDialog').onclose=()=>{clearTimeout(expiry);$('qr').width=0}
$('closeQR').onclick=hideQR
window.addEventListener('pagehide',hideQR)
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideQR()})
on('showQR',async()=>{
 const {qrcode}=await import('./qr-2.0.4.js')
 const c=parseCode(linked())
 const qr=qrcode(0,'M')
 qr.addData(new URL('sync.html?v=2',location.href).href+'#pair='+c.code)
 qr.make()
 const n=qr.getModuleCount(),canvas=$('qr'),scale=7
 canvas.width=canvas.height=(n+8)*scale
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle='#111827'
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(qr.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)
 }
 $('tag').textContent=await pairLabel(c)
 if(document.hidden||linked()!==c.code)return hideQR()
 $('qrDialog').showModal()
 expiry=setTimeout(hideQR,120000)
})
on('copySql',()=>copy($('script').value))
function disconnect(){
 localStorage.removeItem(config)
 localStorage.removeItem(base)
 pending=null
}
on('disconnect',()=>{
 if(!confirm('确认断开此设备？请确保已保存配对码。'))return
 disconnect()
 render()
 notice('已断开，本机存档保留。')
})
async function prepare(c){
 const r=await fetch('cloud.sql',{cache:'no-store'})
 const sql=await r.text()
 if(!r.ok||!sql.includes('PAIR_DIGEST'))throw Error('脚本加载失败，请刷新页面重试。')
 $('script').value=sql.replace('PAIR_DIGEST',await setupId(c))
 $('editor').href='https://supabase.com/dashboard/project/'+c.project+'/sql/new'
 $('scriptBox').hidden=false
 $('project').value=c.project
 $('api').value=c.api
 localStorage.setItem(draft,c.code)
}
on('generate',async()=>{
 const existing=localStorage.getItem(draft)
 const c=makeCode($('project').value,$('api').value)
 const old=existing&&parseCode(existing)
 if(old&&old.project===c.project)c.secret=old.secret
 c.code=['SQ1',c.project,c.api,c.secret].join('.')
 await prepare(c)
 $('scriptBox').scrollIntoView({block:'start'})
})
for(const id of ['project','api'])$(id).oninput=()=>{$('scriptBox').hidden=true}
function guard(p){
 if(raw()!==p.local||linked()!==p.bound||localStorage.getItem(base)!==p.anchor)
  throw Error('本机进度或连接已变化，请刷新后重新比较。')
}
async function compare(c){
 const p={c,local:raw(),bound:linked(),anchor:localStorage.getItem(base)}
 if(p.bound&&c.code!==p.bound)throw Error('当前设备已配对，请刷新页面。')
 p.remote=await exchange(c)
 guard(p)
 if(p.remote.rev&&!p.remote.text)throw Error('云端存档不完整，已停止同步。')
 if(p.local&&p.remote.text&&await fingerprint(p.local)!==await fingerprint(p.remote.text)){
  pending=p
  $('mine').textContent=summary(p.local)
  $('theirs').textContent=summary(p.remote.text)
  $('when').textContent='云端 · '+date(p.remote.time)
  render()
  $('choose').scrollIntoView({block:'start'})
  return
 }
 await finish(p,!p.remote.text&&!!p.local)
}
async function finish(p,push){
 const {c,local,remote}=p
 const text=push?local:remote.text
 const hash=await fingerprint(text)
 guard(p)
 if(push&&remote.text)localStorage.setItem(backup,remote.text)
 const r=await exchange(c,remote.rev,push?local:null)
 guard(p)
 if(push?!r.saved:r.rev!==remote.rev){
  await compare(c)
  notice('云端刚刚更新，已重新检查进度。')
  return
 }
 if(!push&&text&&hash!==await fingerprint(local)){
  guard(p)
  replace(local,text)
 }
 anchor(c,r,hash)
 localStorage.setItem(config,JSON.stringify({code:c.code}))
 localStorage.removeItem(draft)
 $('code').value=''
 $('guide').hidden=false
 $('scanned').hidden=true
 $('scriptBox').hidden=true
 $('create').open=false
 pending=null
 render()
 notice(text?'已同步，可以回到游戏首页继续。':'已连接。请在有进度的设备上输入同一配对码。')
}
on('pair',()=>compare(parseCode($('code').value)))
on('enable',()=>compare(parseCode(localStorage.getItem(draft)||'')))
on('push',()=>finish(pending,true))
on('pull',()=>finish(pending,false))
on('cancel',()=>{pending=null;render();notice('未替换存档。')})
async function check(){
 const state=await reconcile()
 if(state==='conflict')return compare(parseCode(linked()))
 render()
 if(state==='done')notice('已同步，可以回到游戏首页继续。')
 else if(state==='retry')notice('进度刚有变化，请再次同步。')
}
on('check',check)
on('download',async()=>{
 const blob=new Blob([await pack(raw())],{type:'application/json'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download='数独远征-'+new Date().toISOString().slice(0,10)+'.json'
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
})
function offer(text){
 preview={local:raw(),bound:linked(),anchor:localStorage.getItem(base),text}
 $('target').textContent='将恢复到 '+summary(text)
 $('preview').hidden=false
 $('preview').scrollIntoView({block:'nearest'})
}
on('restore',()=>offer(localStorage.getItem(backup)))
on('upload',()=>{$('preview').hidden=true;$('file').click()})
$('file').onchange=()=>run(async()=>{
 const file=$('file').files[0]
 $('file').value=''
 if(!file)return
 if(file.size>12000000)throw Error('文件过大，请选择游戏导出的存档。')
 offer(await unpack(await file.text()))
})
on('dismiss',()=>{$('preview').hidden=true})
on('accept',()=>{
 guard(preview)
 replace(preview.local,preview.text)
 disconnect()
 $('preview').hidden=true
 render()
 notice('已恢复本机存档。自动同步已关闭。')
})
$('code').oninput=()=>{$('scanned').hidden=true;$('guide').hidden=false}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('storage',e=>{
 if([key,config,base].includes(e.key)&&!busy){
  hideQR()
  pending=null
  $('preview').hidden=true
  render()
  notice('其他页面更新了进度，请重新检查。')
 }
})
render()
if(incoming)run(async()=>{
 const c=parseCode(incoming)
 if(linked()){
  if(linked()===c.code)return check()
  return notice('此浏览器已连接其他存档。请先核对进度，原有连接已保留。')
 }
 $('guide').hidden=true
 $('scanned').textContent=await pairLabel(c)+'。请确认这是你自己设备上显示的编号。连接后，两台设备都能读取和修改进度。'
 $('scanned').hidden=false
 $('code').value=c.code
})
else if(linked())run(check)
else if(localStorage.getItem(draft))run(async()=>{
 await prepare(parseCode(localStorage.getItem(draft)))
 $('create').open=true
})
