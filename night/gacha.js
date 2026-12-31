import {flit} from './motion.js?v=feedback'

export const gachaFlower='<div class="specimen" aria-hidden="true"><i class="sprite gacha"><b class="dial"></b><b class="paw"></b><b class="gleam"></b></i></div>'
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
const sound=document.getElementById('sound')
const cues=[
 [40,new Audio('gacha/crank_step_1.mp3'),.32],
 [305,new Audio('gacha/ratchet_1.mp3'),.24],
 [410,new Audio('gacha/drop.mp3'),.48]
]

// Launch and successive contacts in the original drop recording, in ms.
const contacts=[460,730,895,1120,1310,1430]
const heights=[.64,.21,.125,.06,.025]
const launch=contacts[0],rollTime=contacts.at(-1)-launch,duration=1650
const shells=['0deg','-93deg','-151deg']
export function turnCrank(button,u,v,size){
 const plant=button.querySelector('.specimen')
 if(quiet.matches||plant.getAnimations().some(a=>a.id==='gesture'))return
 const gesture=plant.animate([
  {transform:'none'}, {transform:'rotate(-5deg) scale(1.05,.91)',offset:.18},
  {transform:'rotate(5deg) scale(.96,1.08)',offset:.29},
  {transform:'rotate(-2deg)',offset:.39}, {transform:'none',offset:.5}, {transform:'none'}
 ],{id:'gesture',duration})
 plant.querySelector('.dial').animate([
  {rotate:'0deg'}, {rotate:'-9deg',offset:.17}, {rotate:'195deg',offset:.8}, {rotate:'180deg'}
 ],{duration:450,easing:'ease-in-out'})
 plant.querySelector('.paw').animate([
  {rotate:'0deg'}, {rotate:'-28deg'}, {rotate:'0deg'}
 ],{duration:420,easing:'ease-in-out'})
 plant.querySelector('.gleam').animate([
  {backgroundPosition:'100% 0',opacity:0},{opacity:.85},{backgroundPosition:'0% 0',opacity:0}
 ],{delay:160,duration:415})

 const ball=document.createElement('div'),shadow=document.createElement('div')
 const diameter=Math.max(28,size*.34),ground=v+size*.035
 const distance=Math.min(innerWidth-u-diameter*.65,size*1.85)
 ball.className='gacha-drop'
 ball.style.setProperty('--shell',shells[Math.floor(Math.random()*shells.length)])
 shadow.className='gacha-shadow'
 for(const el of [ball,shadow]){
  el.style.width=diameter+'px'
  el.style.left=u+'px'
  el.style.top=ground+'px'
  el.ariaHidden='true'
 }
 let next=0
 function step(){
  const t=gesture.currentTime??0
  if(!button.isConnected||document.hidden||document.querySelector('dialog[open]')||gesture.playState==='idle'){
   for(const [,audio] of cues)audio.pause()
   ball.remove();shadow.remove()
   return
  }
  const enabled=sound.getAttribute('aria-pressed')==='true'
  if(!enabled)for(const [,audio] of cues)audio.pause()
  while(next<cues.length&&t>=cues[next][0]){
   const [time,audio,volume]=cues[next++]
   if(enabled&&t-time<100){
    audio.currentTime=0;audio.volume=volume
    audio.play().catch(()=>{})
   }
  }
  if(t>=launch){
   if(!ball.isConnected)button.parentNode.append(shadow,ball)
   const progress=Math.min(1,(t-launch)/rollTime)
   const x=distance*progress*(1.65-.65*progress)
   const arc=contacts.findIndex(end=>end>t)-1
   let h=0
   if(arc>=0){
    const f=(t-contacts[arc])/(contacts[arc+1]-contacts[arc])
    h=size*(4*heights[arc]*f*(1-f)+(arc===0 ? .4*(1-f) : 0))
   }
   const scale=Math.min(1,.28+(t-launch)/110,(duration-t)/150)
   ball.style.transform='translate('+x+'px,'+(-h-diameter*.4)+'px) rotate('+x*110/diameter+'deg) scale('+scale+')'
   shadow.style.transform='translateX('+x+'px) scale('+scale/(1+h/size)+')'
  }
  if(gesture.playState==='finished'){
   ball.remove();shadow.remove()
   flit(u+distance,ground-diameter*.4,3)
  }else requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
