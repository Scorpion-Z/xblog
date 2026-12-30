import {candidates} from './engine.js'

// Keep a player's edits independent of temporary constraints from placed values.
export function allowed(board,i){
 return board[i]?0:candidates(board,i).reduce((mask,n)=>mask|(1<<n),0)
}
export function visible(game,i){
 return allowed(game.a,i) & (game.auto ? ~game.excluded[i] : game.marks[i])
}
export function toggle(game,indices,n,manual=false){
 const bit=1<<n
 const targets=indices.filter(i=>allowed(game.a,i)&bit)
 if(!targets.length)return false
 const auto=game.auto&&!manual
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
