// Lifetime XP depends on the type of an earned grant, not the season's pricing.
export const xpRates={race:60,campaign:35,challenge:35,practice:10,review:15,task:5,badge:30}
export const source=code=>code.startsWith('play:')?code.split(':')[2]:code.split(':')[0]
export const xpFor=code=>xpRates[source(code)]||0
export const titles=[[1,'初行旅人'],[3,'见习骑士'],[6,'探索先锋'],[10,'解谜游侠'],[15,'秘境守卫'],[25,'星辰骑士'],[40,'逻辑贤者'],[60,'远征传奇']]
export function levelOf(xp){
 let level=1,need=100,progress=xp
 while(progress>=need){
  progress-=need
  need+=25
  level++
 }
 return {xp,level,progress,need}
}
