const day=86400000, offset=8*3600000
export function seasonAt(now){
 const d=new Date(now+offset)
 const md=(d.getUTCMonth()+1)*100+d.getUTCDate()
 if(md>=1224&&md<=1230)return 'christmas'
 if(md===1231||md<=103)return 'newyear'
 return 'classic'
}

export function followSeason(apply){
 const preview=new URLSearchParams(location.search).get('skin')
 let previous,timer,pending
 function check(){
  const now=Date.now()
  const name=['christmas','newyear','classic'].includes(preview)?preview:seasonAt(now)
  if(name!==previous){
   previous=name
   document.documentElement.dataset.skin=name
   pending=apply(name,name==='classic'?'':'skins/'+name+'/')
  }
  clearTimeout(timer)
  if(!document.hidden)timer=setTimeout(check,day-(now+offset)%day+50)
 }
 document.addEventListener('visibilitychange',check)
 window.addEventListener('pageshow',check)
 check()
 return pending
}
