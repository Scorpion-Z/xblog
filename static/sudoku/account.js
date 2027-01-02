import {auth,session,register,label,activeKey,player,current,slot,guestKey,trackIdentity,accountRPC,tokenKey} from './identity.js'
import {raw,summary,pack,unpack,replace,parseSave,fingerprint,key,base,backup,read} from './progress.js?v=6.6'
import {reconcile} from './sync.js?v=6.6'
const $=id=>document.getElementById(id)
const date=s=>new Date(s).toLocaleString('zh-CN',{hour12:false})
const local=k=>localStorage.getItem(k)
const saved=s=>s?summary(s):'尚未开始'
const alias=name=>name+'@players.sudoku.invalid'
const nickname=()=>$('name').value.trim().toLowerCase()
let busy=false,user=null,creating=false,choice=null
const wantRegister=location.hash==="#register"
const callback=new URLSearchParams(location.search)
if(callback.has('code')||callback.has('error')||location.hash)history.replaceState(null,'',location.pathname)
trackIdentity()
function say(s){
 $('notice').textContent=s
 if(s)$('notice').scrollIntoView({block:'nearest'})
}
function screen(id){
 for(const k of ['member','compare','login','retry'])$(k).hidden=k!==id
 $('files').hidden=id==='compare'||id==='retry'
 $('expired').hidden=!player
 $('legacy').hidden=$('guest').hidden=!!player||id!=='login'
 $('who').textContent=player&&user?'远征者 · '+label(user):player?'账号存档':'本机游客存档'
 $('summary').textContent=saved(raw())
 $('stamp').textContent=read(base)?.time?'最近的云端存档 · '+date(read(base).time):''
 $('change').hidden=!user?.email?.endsWith('@players.sudoku.invalid')
 $('importGuest').hidden=!local(guestKey)
 $('last').hidden=!local(backup)
 $('download').disabled=!raw()
}
function credentials(){
 const name=nickname(),password=$('password').value
 if(!/^[a-z][a-z0-9_]{3,23}$/.test(name))throw Error('请用英文字母开头，输入 4–24 位字母、数字或下划线。')
 return {email:alias(name),password}
}
function validate(p){
 if(!/[0-9]/.test(p)||!/[a-zA-Z]/.test(p)||p.length<10||new TextEncoder().encode(p).length>72)throw Error('请使用至少 10 位的密码，包含字母和数字，最多 72 字节。')
}
function message(e){
 if(e.name==='AbortError'||e instanceof TypeError)return '连接不稳定，请稍后重试。本机进度已保留。'
 if(e instanceof SyntaxError)return '存档格式不正确。'
 if(e.name==='QuotaExceededError')return '浏览器空间不足，请先导出存档并释放空间。'
 if(e.status===429)return '尝试次数过多，请稍后重试。'
 if(e.code==='invalid_credentials')return '用户名或密码不正确，请重新输入。'
 return /[一-龥]/.test(e.message)?e.message:'操作未完成，请检查网络或重新登录。'
}
async function run(fn){
 if(busy)return
 busy=true
 const buttons=[...document.querySelectorAll('button:not(:disabled)')]
 buttons.forEach(b=>b.disabled=true)
 say('正在处理，请稍候…')
 try{await fn()}catch(e){
  if(['login','member','compare'].every(k=>$(k).hidden))screen('retry')
  say(message(e))
 }finally{
  busy=false
  buttons.forEach(b=>b.disabled=false)
  $('download').disabled=!raw()
 }
}
const on=(id,fn)=>$(id).onclick=()=>run(fn)
function mode(create){
 creating=create
 $('newUser').hidden=!create
 $('repeat').required=create
 $('password').autocomplete=create?'new-password':'current-password'
 $('password').value=$('repeat').value=''
 $('signup').setAttribute('aria-pressed',create)
 $('signin').setAttribute('aria-pressed',!create)
 $('submit').textContent=create?'注册并登录':'登录并继续'
 say('')
}
$('signin').onclick=()=>mode(false)
$('signup').onclick=()=>mode(true)
$('form').onsubmit=e=>{
 e.preventDefault()
 run(async()=>{
  const info=credentials()
  if(creating){
   validate(info.password)
   if(info.password!==$('repeat').value)throw Error('两次输入的密码不一致。')
   await register(nickname(),info.password)
  }
  const {data,error}=await (await auth()).signInWithPassword(info)
  if(error)throw error
  $('form').reset()
  user=data.user
  screen('retry')
  await enter()
 })
}
on('github',async()=>{
 const {error}=await (await auth()).signInWithOAuth({provider:'github',options:{redirectTo:new URL('account.html',location.href).href}})
 if(error)throw error
})
function choices(title,explain,a,b){
 choice=[a[3],b[3]]
 $('why').textContent=title
 $('explain').textContent=explain
 for(const [id,button,item] of [['local','push',a],['remote','pull',b]]){
  $(id+'Title').textContent=item[0]
  $(id).textContent=saved(item[1])
  $(button).textContent=item[2]
 }
 screen('compare')
 say('')
 $('compare').scrollIntoView({block:'nearest'})
}
function unchanged(uid,k,original){
 if(user?.id!==uid||current()!==player||local(k)!==original)
  throw Error('此设备的进度或账号刚刚变化，请刷新后重新比较。')
}
async function apply(uid,remote,before,next,upload=false){
 const k=slot(uid)
 const hash=await fingerprint(next)
 if(next)parseSave(next)
 unchanged(uid,k,before)
 const updated=await accountRPC(uid,remote.rev,upload?next:null,upload?'replace':'save')
 unchanged(uid,k,before)
 if(upload?!updated.saved:updated.rev!==remote.rev){
  choice=null
  screen('retry')
  throw Error('云端刚刚更新，请重新检查。')
 }
 if(before&&before!==next)localStorage.setItem(k+':previous',before)
 if(next)localStorage.setItem(k,next)
 localStorage.setItem(k+':anchor',JSON.stringify({id:uid,hash,rev:updated.rev,time:updated.time}))
 localStorage.setItem(k+':started','1')
 localStorage.setItem(activeKey,uid)
 if(player!==uid)return location.replace('account.html')
 choice=null
 screen('member')
 $('history').open=false
 say('已同步，可返回首页继续。')
}
async function enter(){
 const uid=user.id,k=slot(uid),before=local(k),remote=await accountRPC(uid)
 if(remote.rev)parseSave(remote.text)
 unchanged(uid,k,before)
 const guest=local(guestKey)
 const localHash=await fingerprint(before),remoteHash=await fingerprint(remote.text)
 const anchor=read(k+':anchor')
 if(before&&localHash!==remoteHash&&localHash!==anchor?.hash){
  if(remote.rev===anchor?.rev&&anchor.id===uid)return apply(uid,remote,before,before,true)
  if(!remote.text)return apply(uid,remote,before,before,true)
  return choices('两边都有新进度','选择要保留的整份存档。未选的进度会保留在本机备份或云端历史中。',
   ['此设备',before,'保留本机并更新云端',()=>apply(uid,remote,before,before,true)],
   ['云端 · '+date(remote.time),remote.text,'保留云端并更新本机',()=>apply(uid,remote,before,remote.text)])
 }
 if(!before&&!local(k+':started')&&guest&&await fingerprint(guest)!==remoteHash){
  return choices('要带上本机的游戏进度吗？','仅导入属于你的进度。原来的游客和扫码存档会独立保留，之后请用同一账号登录。',
   ['本机游客或旧版配对',guest,remote.text?'用这份更新账号':'带上这份进度',()=>{
    if(local(guestKey)!==guest)throw Error('旧进度已变化，请刷新后重试。')
    return apply(uid,remote,before,guest,true)
   }],
   ['账号 · '+label(user),remote.text,remote.text?'继续云端进度':'从第一格开始',()=>apply(uid,remote,before,remote.text)])
 }
 return apply(uid,remote,before,remote.text||before)
}
async function sync(){
 const state=await reconcile()
 if(state==='conflict')return enter()
 if(state!=='done')throw Error('尚未完成同步，请稍后重试。')
 screen('member')
 say('已同步，可返回首页继续。')
}
async function start(){
 const s=await session()
 user=s?.user
 if(!user||player&&user.id!==player){
  screen('login')
  if(player)say('登录已失效。请登录原账号以同步离线进度。')
  else say('')
  return
 }
 if(player&&read(base)?.id===player){screen('member');await sync()}
 else await enter()
}
on('check',sync)
on('again',start)
on('push',()=>choice[0]())
on('pull',()=>choice[1]())
on('cancel',async()=>{
 choice=null
 if(user&&user.id!==player)await logout()
 else{screen(player?'member':'login');say('未替换存档。')}
})
async function logout(){
 if(player&&raw()&&await fingerprint(raw())!==read(base)?.hash&&!confirm('本机还有待同步进度，退出后将暂存在这个浏览器中，重新登录原账号才能继续。确定退出吗？')){say('未退出。');return}
 try{await (await auth()).signOut({scope:'local'})}catch{}
 localStorage.removeItem(tokenKey)
 localStorage.removeItem(activeKey)
 location.replace('./')
}
on('logout',logout)
on('back',logout)
on('expired',logout)
$('change').onsubmit=e=>{
 e.preventDefault()
 run(async()=>{
  const p=$('fresh').value
  validate(p)
  const client=await auth()
  const check=await client.signInWithPassword({email:user.email,password:$('old').value})
  if(check.error)throw check.error
  const changed=await client.updateUser({password:p})
  if(changed.error)throw changed.error
  $('change').reset();say('密码已更新，请妥善保管。')
 })
}
async function offer(text,label){
 parseSave(text)
 const before=raw(),uid=player
 const remote=uid?await accountRPC(uid):null
 if(uid&&(remote.rev!==read(base)?.rev||await fingerprint(before)!==read(base)?.hash))throw Error('请先同步当前进度，再恢复备份。')
 choices('确认恢复存档','恢复后会备份本机原进度。'+(uid?'其他设备也将收到更新。':'将断开本机旧版配对。'),
  [label,text,'确认恢复',async()=>{
   if(uid)return apply(uid,remote,before,text,true)
   if(current()!==player)throw Error('账号已变化，请刷新。')
   replace(before,text);localStorage.removeItem(key+':cloud1');localStorage.removeItem(base)
   location.reload()
  }],['当前进度',before,'保留当前进度',()=>{screen(uid?'member':'login');say('未替换存档。')}])
}
$('history').ontoggle=()=>{
 if(!$('history').open)return
 const list=$('versions')
 list.textContent='正在读取…'
 accountRPC(player,-1,null,'list').then(items=>{
  list.textContent=items.length?'':'尚无云端历史。'
  for(const item of items){
   const b=document.createElement('button')
   b.textContent=date(item.stamp)+' · 版本 '+item.rev+' ›'
   b.onclick=()=>run(async()=>{
    const v=await accountRPC(player,-1,null,'preview',item.rev)
    if(!v)throw Error('这份备份已更新，请重新打开历史记录。')
    await offer(v.content,b.textContent)
   })
   list.append(b)
  }
 }).catch(()=>{list.textContent='暂时无法读取云端历史。'})
}
on('last',()=>offer(local(backup),'上份本机存档'))
on('importGuest',()=>offer(local(guestKey),'游客或旧版配对存档'))
on('download',async()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([await pack(raw())],{type:'application/json'}))
 link.download='数独远征-'+new Date().toISOString().slice(0,10)+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 say('已生成备份文件。')
})
on('upload',()=>{say('');$('file').click()})
$('file').onchange=()=>run(async()=>{
 const file=$('file').files[0]
 $('file').value=''
 if(!file){say('');return}
 if(file.size>12000000)throw Error('文件过大。')
 await offer(await unpack(await file.text()),'存档文件')
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('storage',e=>{if(e.key===key&&!busy&&!choice)screen(player?'member':'login')})
if(!player){
 screen('login')
 mode(wantRegister)
}
if(callback.has('code')||callback.has('error')||player||local(tokenKey))run(async()=>{
 if(callback.has('error'))throw Error('GitHub 登录未完成，请重试。')
 if(callback.has('code')){
  const res=await (await auth()).exchangeCodeForSession(callback.get('code'))
  if(res.error)throw res.error
 }
 await start()
})
