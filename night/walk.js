// The walking strip is sampled by simulation time, so it stops on pause and
// survives a re-layout without restarting the hatch.
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
export function openCapsule(el,figure){
 el.ariaLabel=figure.name
 el.innerHTML='<i></i><b></b><b></b>'
 el.firstElementChild.style.backgroundImage='url(gacha/walk-'+figure.art+'.webp)'
}
export function walkFigure(el,w,figure){
 const body=el.firstElementChild
 const hatch=Math.min(1,w.age/.32)
 if(el.children.length>1){
  const [,top,bottom]=el.children
  if(hatch===1){
   top.remove();bottom.remove()
   body.style.transform=''
  }else{
   const t=quiet.matches?1:hatch
   top.style.transform='translate('+(-90*t)+'%,'+(-125*Math.sin(t*2.3))+'%) rotate('+(-115*t)+'deg)'
   bottom.style.transform='translateX('+(82*t)+'%) rotate('+(98*t)+'deg)'
   top.style.opacity=bottom.style.opacity=1-t*t
   body.style.transform='scale('+(.14+.86*t+.27*Math.sin(Math.PI*t))+')'
  }
 }
 const frame=quiet.matches?0:Math.floor(Math.max(0,w.age-.32)*figure.speed*16/.76)%16
 if(el.frame===frame)return
 el.frame=frame
 body.style.backgroundPosition=frame%4*100/3+'% '+Math.floor(frame/4)*100/3+'%'
}
