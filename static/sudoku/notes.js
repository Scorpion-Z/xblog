import {candidates} from './engine.js'

// Keep a player's edits independent of temporary constraints from placed values.
export function allowed(board,i){
 return board[i]?0:candidates(board,i).reduce((mask,n)=>mask|(1<<n),0)
}
// In a solo exam, even conflicting notes belong to the player.
export function noteMask(game,i){
 if(game.guideMode==='cert')return game.a[i]?0:0x3fe
 return allowed(game.a,i)
}
export function visible(game,i){
 return noteMask(game,i) & (game.auto&&game.guideMode!=='cert' ? ~game.excluded[i] : game.marks[i])
}
export function toggle(game,indices,n,manual=false){
 const bit=1<<n
 const targets=indices.filter(i=>noteMask(game,i)&bit)
 if(!targets.length)return false
 const auto=game.auto&&!manual&&game.guideMode!=='cert'
 const remove=targets.every(i=>(visible(game,i)&bit)&&(!manual||(game.marks[i]&bit)))
 const layer=auto?game.excluded:game.marks
 for(const i of targets){
  if(remove===!!auto)layer[i]|=bit
  else layer[i]&=~bit
  // Explicitly adding a hand mark restores a previously excluded candidate.
  if(manual&&!remove&&game.auto)game.excluded[i]&=~bit
 }
 return true
}
export function capture(game,selected){
 return {a:game.a.slice(),marks:game.marks.slice(),excluded:game.excluded.slice(),auto:game.auto,selected}
}
