import {translate} from './locales.js'
import {api} from './platform.js'
const root=document.documentElement
const languages={'zh-CN':'简体中文',en:'English',ja:'日本語'}
const saved=localStorage.getItem('quest.language')
const pref={},online=false
let offset=0
export function syncWorld(ms){if(Number.isFinite(ms))offset=ms-Date.now()}
syncWorld(pref.worldNow)
export const worldTime=()=>Date.now()+offset
const detected=navigator.language.startsWith('ja')?'ja':navigator.language.startsWith('en')?'en':'zh-CN'
export const lang=pref.language||(Object.hasOwn(languages,saved)?saved:detected)
export const words=(zh,en,ja)=>lang==='en'?en:lang==='ja'?ja:zh
root.lang=lang
document.querySelector('.blogHome').textContent=root.dataset.page==='index'?words('‹ 游戏首页','‹ Home','‹ ホーム'):words('‹ 返回博客','‹ Blog','‹ ブログ')
export function applyTheme(id){
 root.dataset.theme=['dawn','lagoon','aurora'].includes(id)?id:'classic'
}
applyTheme(pref.theme)
const selector=document.createElement('select')
selector.className='locale'
selector.setAttribute('aria-label',words('语言','Language','言語'))
for(const [key,label] of Object.entries(languages))selector.add(new Option(label,key,false,key===lang))
if(root.dataset.shell==='portal'&&(online||root.dataset.page!=='variants')){
 const header=document.querySelector('header .wide')||document.querySelector('header')
 const nav=header.querySelector('nav')||document.createElement('nav')
 const page=root.dataset.page
 const items=[['lobby','游戏大厅'],['profile','个人主页'],['social','竞技场'],['guild','公会'],['season','赛季中心']]
 const original=[...nav.querySelectorAll('a')]
 nav.className='hubNav'
 for(const [key,label] of items){
  const href=key==='lobby'?'./':key+'.html'
  const link=original.find(a=>a.getAttribute('href')===href)||document.createElement('a')
  if(!link.hasAttribute('href'))link.href=href
  link.textContent=label
  if(key===page||key==='social'&&page==='live')link.setAttribute('aria-current','page')
  nav.append(link)
 }
 const extras=original.filter(a=>!items.some(([k])=>a.getAttribute('href')===(k==='lobby'?'./':k+'.html')))

 if(!nav.parentNode)header.firstElementChild.after(nav)
 if(extras.length){
  const extra=document.createElement('div')
  extra.className='contextLinks'
  extra.append(...extras)
  if(extras.length===1&&extras[0].getAttribute('href')===page+'.html')extra.hidden=true
  document.querySelector('main').before(extra)
 }
}
const host=document.querySelector('.utilities')||document.querySelector('header .wide')||document.querySelector('header')
if(document.querySelector('.gameBrand'))document.querySelector('footer').append(selector)
else host?.append(selector)
selector.onchange=async()=>{
 selector.disabled=true
 try{
  if(pref.uid)await api('store',{uid:pref.uid,action:'language',language:selector.value})
  localStorage.setItem('quest.language',selector.value)
  location.reload()
 }catch(e){alert(translate(e.message,lang));selector.value=lang;selector.disabled=false}
}
if(lang!=='zh-CN'){
 const skip='script,style,code,textarea,.locale,[translate=no],#scores .score a,.person,.who,#self,.playerName strong[translate=no],#account:not([data-guest]),.playerName #name[translate=no],#notice[data-post]'
 const applied=new WeakMap()
 function localize(n){
  if(n.nodeType===3){
   if(!n.parentElement||n.parentElement.closest(skip))return
   if(applied.get(n)===n.data)return
   const next=translate(n.data,lang)
   if(next!==n.data){n.data=next;applied.set(n,next)}
  }else if(n.nodeType===1&&!n.matches(skip)){
   for(const attr of ['aria-label','placeholder','title']){
    const s=n.getAttribute(attr)
    if(s){const t=translate(s,lang);if(t!==s)n.setAttribute(attr,t)}
   }
   for(const child of n.childNodes)localize(child)
  }
 }
 localize(root)
 new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='childList')for(const n of r.addedNodes)localize(n)
   else localize(r.target)
  }
 }).observe(root,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-label','placeholder','title']})
}
