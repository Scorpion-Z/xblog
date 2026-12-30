const icons={
 map:'<path fill="#ffdf94" d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3z"/><path d="M9 2v17m6-14v17"/><path stroke="#ec6650" d="m4 10 3 3m0-3-3 3"/>',
 settings:'<path d="m10 2 4 0 .7 2.5 2 .9 2.4-1.2 2.5 3.5L20 10v4l1.6 2.3-2.5 3.5-2.4-1.2-2 .9L14 22h-4l-.7-2.5-2-.9-2.4 1.2-2.5-3.5L4 14v-4L2.4 7.7l2.5-3.5 2.4 1.2 2-.9z" fill="#aecae3"/><circle cx="12" cy="12" r="3.5"/>',
 flag:'<path fill="#ff644d" d="M4 3h17l-4 5 4 5H4z"/><path d="M4 2v20"/>',
 pause:'<path stroke-width="4" d="M8 6v12M16 6v12"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 undo:'<path stroke-width="2.6" d="M4 9h10a6 6 0 0 1 0 12h-4M9 3 3 9l6 6"/>',
 erase:'<path fill="#ff979b" d="m3 13 10-11 9 8-10 11H9l-6-5z"/><path fill="white" d="m3 13 4-4 9 8-4 4H9l-6-5z"/><path d="M12 21h10"/>',
 note:'<path fill="#ffcd56" d="m3 21 1-6L17 2l5 5L9 20z"/><path fill="#ff9280" d="m14 5 3-3 5 5-3 3z"/><path d="m4 15 5 5"/>',
 hint:'<path fill="#ffe45b" d="M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z"/><path d="M10 21h4m-2-4v-5l2-2m-2 2-2-2"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3l-1 2m0 3v.3"/>',
 restart:'<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[el.dataset.icon]}</svg>`))
export function slime(boss){
return `<svg viewBox="0 0 36 32" shape-rendering="crispEdges">
<g stroke="#15334e" stroke-linejoin="round" stroke-width="1.4">
${boss?'<path fill="#ffcf33" d="M10 10 8 1l7 4 3-5 4 5 6-4-2 9z"/>':'<path fill="#56c634" d="M18 10V6h-5V5h-2V2h5v1h2v2h1V3h2V2h5v3h-2v1h-4v4z"/>'}
<path fill="#22adfa" d="M13 9V8h10v1h3v2h2v2h2v3h2v4h1v3h1v4h-2v2h-3v1H7v-1H4v-2H2v-4h1v-3h1v-4h2v-3h2v-2h2V9z"/>
</g>
<path fill="#0876dd" d="M3 24h2v2h4v1h17v-1h3v-2h2v-6h1v6h1v2h-2v2h-3v1H8v-1H5v-2H3z"/>
<path fill="#53e4ff" d="M5 20v-3h2v-3h2v-2h2v-2h4V9h7v1h3v2h2v2h2v4h-3v-2H14v2H9v2z"/>
<path fill="white" d="M9 15v-2h2v-1h4v2h-3v2H9zM7 17h2v2H7z"/>
<path fill="#142845" d="M11 19h3v5h-3zM22 19h3v5h-3zM16 23h1v1h2v-1h1v2h-4z"/>
<path fill="white" d="M11 19h1v2h-1zM22 19h1v2h-1z"/>
<path fill="#fc92aa" d="M7 23h3v2H7zM26 23h3v2h-3z"/></svg>`
}
