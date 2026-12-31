// Shared by the lightweight home page and the game. Never infer proofs from clears.
export const subjects={last:'最后一格',hidden:'唯一位置',single:'唯一候选',claim:'行列区块',point:'宫内区块',pair:'显性数对',triple:'三数组',fish:'X-Wing',wing:'XY-Wing',trial:'反证'}
export const stages=['数独新人','数独学徒','初级冒险者','中级推理者','高级推理者','数独大师']
export const checkpoints={2:'last',5:'hidden',9:'single',14:'hidden',19:'single',24:'claim',29:'pair',34:'triple',39:'wing',44:'trial',49:'fish'}
export function pendingTests(d){
 return Object.keys(checkpoints).filter(l=>d.best?.[l]!=null&&d.exams64?.[l]?.kind!==checkpoints[l])
}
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
 const tests=pendingTests(d)
 const gap=tests[0],camp=d.camp64
 const steps=!d.steps65?.skipped&&(d.steps65?.index<5||(!d.steps65&&camp?.completed&&!cleared&&!d.first64&&!d.direct64))
 const courseDue=Object.keys(course).find(k=>course[k].retry||course[k].next<=now)
 const action=(label,reason,mode,key)=>({label,reason,mode,key})
 const task=d.school?.run?action('继续计时挑战','挑战还在计时','timed'):
  d.school?.field?action('继续实战验证','接着上次的盘面','field',d.school.field.p.kind):
  due.length?action('复测 · '+subjects[due[0]],'到期换盘举证','prove',due[0]):
  courseDue&&course[courseDue].score!==2&&classic.includes(courseDue)?action('课堂补练','先巩固基础','course',courseDue):
  courseDue?action('课堂复测','用新盘巩固','field',courseDue):
  steps?action('过渡训练 '+((d.steps65?.index??0)+1)+'/5','从补缺到独立解盘','steps'):
  !rule&&!cleared&&!d.direct64&&!camp?.skipped&&!d.intro?action(camp?'继续训练营':'先学行列宫','从第一格开始','camp'):
  diagnostic?action('3 题摸底','看看还缺哪一步','diagnostic'):
  pending?action('补练 · '+subjects[pending],'摸底后换盘再试','prove',pending):
  gap!=null?action('第 '+(+gap+1)+' 关举证',subjects[checkpoints[gap]]+' 待验证','test',+gap):
  !rule?action('四步入门','回第一关找依据','intro'):
  missing===1&&!cleared&&d.games?.[0]?.a?.includes(0)?action('继续第 1 关','先试着完成一盘','intro'):
  missing===1?action('独立解一盘','尝试无提示完成','exam'):
  topic?action('证明 · '+subjects[topic],'换题验证一步','prove',topic):
  missing===3||missing===4?action('独立认证','选择对应难度','exam'):
  missing===5&&!exams.some(e=>e.tier===4)?action('大师认证','独立完成陌生盘','exam'):
  missing===5&&!(d.blindGrids?.length>=3)?action('混合盲测','不提示技巧名称','mixed'):
  missing===5?action('核对毕业要求','查看尚未完成的课程','report'):
  action('高阶盲测','自己决定用哪一招','advanced')
 const next=reviews?'复测 '+reviews+' 项':diagnostic?'先做 3 题摸底':d.camp64?.skipped&&!rule?'补练基础规则':!rule?'完成新手训练':missing===-1?'毕业后继续挑战':checks[missing][1]
 return {tests,task,classic,advanced,course,topic,index,title:stages[index],checks,missing,diagnostic,due,reviews,next,cleared,campaign,verified,proofs,retained:retained.length+repeat.length,exams:exams.length,solo:solo.length}
}
