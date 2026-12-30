// Only actions with a matching deduction can count toward the elite and boss goals.
export function feat(floor,log){
 if(!floor||floor%10)return null
 let chain=0,best=0,removed=false
 const types=new Set()
 for(const [kind,,,remove,source] of log){
  if(source!=='solo'||kind==='other'){chain=0;continue}
  best=Math.max(best,++chain)
  if(remove)removed=true
  types.add(kind)
 }
 return floor%50?
  {key:'elite',title:'连击先锋',text:'精英目标 · 最长连续独立推理 '+best+' / 5 步',won:best>=5}:
  {key:'boss',title:'破阵贤者',text:'首领目标 · 独立使用 '+types.size+' / 3 种技巧，含候选排除 '+(removed?'✓':'○'),won:types.size>=3&&removed}
}
