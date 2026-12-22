const challenge=new URLSearchParams(location.search).get('challenge')||''
const valid=/^\d{1,10}\.\d{1,6}\.\d{1,8}$/.test(challenge)
const [seed,wave,kills]=valid?challenge.split('.').map(Number):[]
export const target=wave&&seed<=4294967295?{seed,wave,kills}:null

export async function shareRun(s,status,manual){
 const link=new URL('https://dddzzz123-dz.github.io/')
 link.searchParams.set('challenge',[s.seed,s.wave+1,s.kills].join('.'))
 const text='我打到了第 '+(s.wave+1)+' 波，击退了 '+s.kills+' 只。你能撑多久？'
 status.textContent=''
 manual.hidden=true
 if(navigator.share){
  try{
   await navigator.share({title:'来挑战我的战绩',text,url:link.href})
   return
  }catch(e){if(e.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(text+' '+link.href)
  status.textContent='战绩和挑战链接已复制'
 }catch{
  manual.value=link.href
  manual.hidden=false;manual.focus();manual.select()
 }
}
