// Shared by the lightweight home page and the game. Never infer proofs from clears.
export const subjects={last:'最后一格',hidden:'唯一位置',single:'唯一候选',claim:'行列区块',point:'宫内区块',pair:'显性数对',triple:'三数组',fish:'X-Wing',wing:'XY-Wing',trial:'反证'}
export const stages=['数独新人','数独学徒','初级冒险者','中级推理者','高级推理者','数独大师']
export function mentor(d,now=Date.now()){
 const course=d.school?.skills||{},notes=d.reasoning||{}
 const fresh=k=>!!notes[k]?.proofs?.some(p=>p.source!=='board')
 const proof=k=>!!notes[k]?.proofs?.length
 const rule=!!(d.camp64?.completed||d.first64||course.house?.full||fresh('last'))
 const solo=Object.keys(d.soloBoards||{}).filter(k=>d.soloBoards[k]).map(Number)
 const cleared=(d.best||[]).slice(0,50).filter(v=>v!=null).length+(d.realms?.campaign?.marks?.filter(Boolean).length||0)
 const exams=Object.values(d.certificates||{})
 const repeat=Object.keys(notes).filter(k=>notes[k].week)
 const retained=Object.keys(course).filter(k=>course[k].week&&!course[k].retry&&course[k].score===2)
 const can=k=>fresh(k)||!!course[k]?.full
 const classic=['house','line','single','block','pair','combo']
 const advanced=['fish','wing','chain','sword','jelly']
 const checks=[
  [rule,'完成训练营或正确走完四步入门'],
  [solo.length>0||course.house?.full,'不用提示独立解完一盘'],
  [(fresh('hidden')||course.line?.found||course.house?.found)&&can('single'),'在新盘证明唯一位置和唯一候选'],
  [(fresh('point')||fresh('claim')||course.block?.full)&&can('pair')&&fresh('triple')&&solo.some(t=>t>=2),'证明区块、数对、三数组，独立解完进阶或更难的一盘'],
  [can('fish')&&can('wing')&&solo.some(t=>t>=3),'在新题证明两种翼形技巧，独立解完高手或更难的一盘'],
  [exams.some(e=>e.tier===4)&&fresh('trial')&&advanced.every(k=>retained.includes(k))&&classic.every(k=>retained.includes(k))&&d.blindGrids?.length>=3,'大师新盘认证、反证、3 次混合盲证及经典六课与九域五技的跨日复测']
 ]
 const missing=checks.findIndex(([yes])=>!yes)
 const index=missing<0?5:Math.max(0,missing-1)
 const due=Object.keys(notes).filter(k=>notes[k].next<=now)
 const reviews=Object.values(course).filter(v=>v.retry||v.next<=now).length+due.length
 const proofs=Object.keys(subjects).filter(proof)
 const learned=Object.values(course).filter(v=>v.found||v.proofs?.length).length
 const verified=proofs.length+learned
 const diagnostic=cleared>=10&&!verified&&!d.diagnostic64
 const pending=d.diagnostic64?.pending?.find(k=>!fresh(k))
 const short=missing===2&&!fresh('hidden')&&!course.line?.found&&!course.house?.found?'hidden':
  missing===2?'single':missing===3&&!fresh('point')&&!fresh('claim')&&!course.block?.full?'claim':
  missing===3&&!can('pair')?'pair':missing===3&&!fresh('triple')?'triple':
  missing===4&&!can('fish')?'fish':missing===4&&!can('wing')?'wing':
  missing===5&&!fresh('trial')?'trial':null
 const topic=pending||short
 const campaign=cleared+' / 90'
 const next=reviews?'复测 '+reviews+' 项':diagnostic?'先做 3 题摸底':d.camp64?.skipped&&!rule?'补练基础规则':!rule?'完成新手训练':missing===-1?'毕业后继续挑战':checks[missing][1]
 return {topic,index,title:stages[index],checks,missing,diagnostic,due,reviews,next,cleared,campaign,verified,proofs,retained:retained.length+repeat.length,exams:exams.length,solo:solo.length}
}
