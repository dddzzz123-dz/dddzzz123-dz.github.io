import {projectile,flight,impact} from './volley.js?v=harvest'
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
// Timing, projectile count and gesture all follow the plant's silhouette.
const moves=[
 ['scale(1.04,.88)','scale(.96,1.09) rotate(-5deg)','rotate(3deg)'],
 ['rotate(-9deg)','rotate(7deg)','rotate(-3deg)'],
 ['translateY(-7%) rotate(-6deg)','translateX(6%) rotate(5deg)','translateX(-2%)'],
 ['rotate(11deg)','rotate(-8deg)','rotate(5deg)'],
 ['scaleX(.75) rotate(-4deg)','scaleX(1.14) rotate(2deg)','scaleX(.96)'],
 ['skewX(8deg)','skewX(-9deg)','skewX(5deg)']
]
export function flourish(main,b,kind,u,v,size){
 if(quiet.matches||b.getAnimations({subtree:true}).some(a=>a.id==='gesture'&&a.playState==='running'))return
 const animation=b.querySelector('.specimen').animate(
  ['none',...moves[kind],'none'].map(transform=>({transform})),
  {duration:kind===3?980:730,easing:'ease-in-out',id:'gesture'})
 const distance=Math.min(innerWidth-u-size*.38,Math.max(155,size*3.4))
 const start=performance.now(),count=[1,3,3,2,1,3][kind]
 for(let part=0;part<count;part++){
  const p={kind,part,origin:0,range:1}
  const el=document.createElement('div')
  el.className='shot preview';el.innerHTML=projectile(p)
  el.style.width=Math.min(40,Math.max(22,size*.27))+'px'
  el.ariaHidden='true'
  const launch=start+180+part*135
  const duration=[920,830,710,1040,770,580][kind]
  function step(now){
   if(!b.isConnected||animation.playState==='idle'||document.querySelector('dialog[open]')){el.remove();return}
   if(now<launch){requestAnimationFrame(step);return}
   if(!el.isConnected)main.append(el)
   p.age=(now-launch)/1000;p.x=Math.min(1,(now-launch)/duration)
   const origin=[.23,.18,.4,.42,.32,.4][kind]*size
   const x=u+origin+(distance-origin)*p.x
   const y=v-flight(el,p,size)
   el.style.left=x+'px';el.style.top=y+'px'
   if(p.x<1)requestAnimationFrame(step)
   else{el.remove();if(b.isConnected)impact(main,x,y,kind,size*.58)}
  }
  requestAnimationFrame(step)
 }
}
