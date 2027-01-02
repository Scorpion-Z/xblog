// Run with Node 22+ from the blog root. Requires no cloud access or player data.
import assert from 'node:assert/strict'
import {scenario,compareLesson,suggest,finishBoard,localDay} from '../../static/sudoku/logic66.js'
import {subjects} from '../../static/sudoku/mentor.js'

assert.equal(suggest({}).m.task.mode,'camp')
assert.equal(Object.keys(subjects).length,10)
for(const kind of Object.keys(subjects)){
 for(const valid of [true,false]){
  const a=scenario(kind,valid,[1,2,3,4,5,6,7,8,9])
  assert(!JSON.stringify(a).includes('undefined'))
  assert.equal(new Set([a.reason,...a.wrong]).size,3)
 }
 const real=Math.random
 try{
  // Keep the negative case first and the correct reason in position zero.
  Math.random=()=>0.999
  const d={}
  let screen
  const lesson=()=>compareLesson(d,kind,{
   modal:(title,body,buttons)=>screen={title,body,buttons},save(){},prove(){},back(){}
  })
  const click=i=>screen.buttons[i][1]()
  lesson()
  click(1);click(1)
  assert.equal(d.study66.skills[kind].retry,true)
  assert.equal(suggest(d).kind,kind)
  lesson()
  for(let i=0;i<2;i++){
   click(1-i);click(0)
   assert(screen.title.includes('正确'))
   if(!i)click(0)
  }
  assert.equal(d.study66.skills[kind].passed,true)
  assert.equal(d.study66.skills[kind].retry,false)
  assert.equal(suggest(d).m.verified,0)
  assert.equal(suggest(d).m.retained,0)
  finishBoard(d,{seconds:120},false)
  finishBoard(d,{seconds:60},true)
  assert.deepEqual(d.study66.days[localDay()],{solved:2,solo:1,decisions:3,correct:2,minutes:3})
 }finally{Math.random=real}
}
console.log('V6.6 learning checks passed')
