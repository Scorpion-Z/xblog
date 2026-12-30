const key='quest.graphics'
export function quality(){
 const mode=localStorage.getItem(key)
 return ['full','light'].includes(mode)?mode:'auto'
}
export function light(){
 return quality()==='auto'?!!(navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=4):quality()==='light'
}
export function setQuality(mode){localStorage.setItem(key,mode)}
