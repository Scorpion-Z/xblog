// Only the public project key belongs in the browser.
export const url='https://dwmltforzgvptqtcfrdd.supabase.co',apiKey='sb_publishable_eetD3tyI4PPFKh_Ve0myvg_xGuh63ab'
export const guestKey='sudoku-quest-v1',activeKey=guestKey+':active66'
export const tokenKey=guestKey+':session66'
export function current(){
 try{
  const uid=localStorage.getItem(activeKey)
  return /^[a-f0-9-]{36}$/.test(uid)?uid:''
 }catch{return ''}
}
// Each tab retains its original namespace, even while another tab switches accounts.
export const player=current()
export const slot=uid=>uid?guestKey+':user:'+uid:guestKey
export const saveKey=slot(player)
export const accountLink=player?'account.html':'sync.html'
export function trackIdentity(){
 const reload=()=>{if(current()!==player)location.reload()}
 window.addEventListener('storage',e=>{if(!e.key||e.key===activeKey)reload()})
 window.addEventListener('pageshow',reload)
}
let instance
export function auth(){
 return instance??=import('./auth-2.121.js').then(({AuthClient})=>new AuthClient({
  url:url+'/auth/v1',headers:{apikey:apiKey,Authorization:'Bearer '+apiKey},
  storageKey:tokenKey,persistSession:true,autoRefreshToken:true,
  detectSessionInUrl:false,flowType:'pkce'
 }))
}
export async function session(){
 const {data,error}=await (await auth()).getSession()
 if(error)throw error
 return data.session
}
export function label(user){
 const mail=user.email||''
 return mail.endsWith('@players.sudoku.invalid')?mail.split('@')[0]:user.user_metadata?.user_name||'GitHub 玩家'
}
export async function register(name,password){
 const res=await fetch(url+'/functions/v1/sudoku-signup',{method:'POST',credentials:'omit',redirect:'error',
  headers:{apikey:apiKey,Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
  body:JSON.stringify({name,password})})
 if(!res.ok){
  const code=(await res.json()).code
  throw Error(({taken:'用户名已使用，请换一个，或直接登录。',weak:'请换一个更强的密码。',format:'请核对用户名和密码格式。',slow_down:'注册尝试较多，请稍后重试。'})[code]||'暂时无法注册，请稍后再试。')
 }
}
export async function accountRPC(uid,expected=-1,body=null,action='save',version_id=null){
 const s=await session()
 if(!s||s.user.id!==uid)throw Error('需要重新登录。进度仍在此浏览器。')
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),15000)
 try{
  const res=await fetch(url+'/rest/v1/rpc/sudoku_account_v1',{
   method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
   headers:{apikey:apiKey,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},
   signal:controller.signal,body:JSON.stringify({expected,body,action,version_id}),
   keepalive:document.hidden&&body!=null&&new Blob([JSON.stringify(body)]).size<58000})
  if(!res.ok)throw Error(res.status===401?'登录已失效，请重新登录。':'云端未完成同步，请稍后重试。')
  const r=await res.json()
  if(action==='list'||action==='preview')return r
  if(r?.owner!==uid||!Number.isSafeInteger(r.rev)||r.rev<0)throw Error('无法核实云存档，已暂停。')
  return {time:r.stamp,rev:r.rev,text:r.accepted?body:r.content,saved:r.accepted}
 }finally{clearTimeout(timer)}
}
