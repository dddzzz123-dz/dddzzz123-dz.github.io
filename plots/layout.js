export const capacity=28
// Reserve pinned addresses first. Saved flowers never block a new work.
export function arrange(projects,flowers){
 const beds=new Map()
 let next=1
 function insert(record,preferred){
  while(beds.has(next))next++
  const slot=Number.isSafeInteger(preferred)&&preferred>0&&!beds.has(preferred)?preferred:next
  beds.set(slot,record)
 }
 const works=projects.map((p,i)=>({...p,kind:p.kind??i%10}))
 for(const p of works)if(p.slot)insert(p,p.slot)
 for(const p of works)if(!p.slot)insert(p)
 for(const [code,slot] of Object.entries(flowers)){
  insert({code},slot)
 }
 for(const [slot,p] of beds)if(p.code)flowers[p.code]=slot
 return beds
}
export function coords(index,portrait){
 const x=index%7,y=Math.floor(index/7)
 return portrait?[y,x]:[x,y]
}
