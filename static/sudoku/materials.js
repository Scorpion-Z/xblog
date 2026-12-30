import {words as t} from './global.js'

const names=[t('木材','Timber','木材'),t('石料','Stone','石材'),t('星晶','Crystal','星晶')]
const paths=[
 '<path fill="#aa572b" d="M2 9 16 2l5 3 1 7-13 9-6-3z"/><path fill="#ffbf60" d="m2 9 6 1 3 6-2 5-6-3z"/><path d="m6 13 1 3m4-4 9-6m-8 10 9-6"/>',
 '<path fill="#8196b0" d="M2 15 7 5l9-2 6 9-2 6-9 3z"/><path fill="#dce9ff" d="m2 15 5-10 9-2-3 9z"/><path d="m13 12 9 0m-9 0-2 9"/>',
 '<path fill="#9558ff" d="m4 8 8-7 8 7-2 8-6 7-6-7z"/><path fill="#edceff" d="m4 8 8-7-3 9 3 13-6-7z"/><path d="m9 10 11-2m-8 15 3-14-3-8"/>'
]
export function materials(values,available,omitZero=false){
 return values.map((n,i)=>omitZero&&!n?'':'<span class="material'+(available&&available[i]<n?' short':'')+'" title="'+names[i]+'"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="#322341" stroke-linejoin="round" stroke-width="1.5">'+paths[i]+'</svg><span>'+names[i]+'</span> <b>'+n+'</b></span>').join('')
}
