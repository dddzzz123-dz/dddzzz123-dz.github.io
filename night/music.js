import {startLoop,stopLoop,unlock,pauseLoop as pauseScore} from './score.js?v=nightfall3'
const panel=document.getElementById('music')
const host=document.getElementById('bandcamp')
const track=document.getElementById('track')
const toggles=document.querySelectorAll('.music-toggle')
const grasswalk=document.getElementById('grasswalk')
grasswalk.volume=.32
const watch=new Audio()
watch.preload='none'
watch.src='night-watch.mp3'
watch.volume=.34
watch.loop=true
if(document.documentElement.dataset.skin==='christmas')track.value='watch'
let playing=false
const embedded=()=>/^\d+$/.test(track.value)
let opener

export function beginMusic(){
 playing=true
 if(track.value==='watch')watch.play().catch(()=>{})
 if(track.value==='grasswalk'&&grasswalk.paused){
  grasswalk.play().catch(error=>{
   if(!playing||error.name==='AbortError'||track.value!=='grasswalk')return
   track.value='garden'
   unlock();startLoop()
  })
 }
 if(track.value==='garden'){unlock();startLoop()}
}
export function pauseLoop(){
 playing=false
 watch.pause()
 host.replaceChildren()
 grasswalk.pause()
 pauseScore()
}
function stopLocal(){
 watch.pause()
 watch.currentTime=0
 grasswalk.pause()
 grasswalk.currentTime=0
 stopLoop()
}
export function endMusic(){
 playing=false
 host.replaceChildren()
 stopLocal()
 setOpen(false)
}
function loadTrack(){
 stopLocal()
 host.replaceChildren()
 host.hidden=!playing||!embedded()
 if(!playing)return
 if(host.hidden){
  beginMusic()
  return
 }
 const frame=document.createElement('iframe')
 frame.allow='autoplay'
 frame.title='Laura Shigihara · '+track.selectedOptions[0].textContent
 frame.src='https://bandcamp.com/EmbeddedPlayer/album=1420100316/size=small/bgcol=ffffff/linkcol=2ebd35/track='+track.value+'/transparent=true/'
 host.replaceChildren(frame)
}
// Keep the same browsing context when folding the panel or entering a round.
function setOpen(open,restoreFocus=false){
 if(open&&!host.firstElementChild&&embedded())loadTrack()
 panel.hidden=!open
 for(const button of toggles)button.setAttribute('aria-expanded',String(open))
 if(open)track.focus({preventScroll:true})
 else if(restoreFocus)opener?.focus({preventScroll:true})
}
for(const button of toggles)button.onclick=()=>{
 opener=button
 setOpen(panel.hidden)
}
track.onchange=loadTrack
document.getElementById('foldMusic').onclick=()=>setOpen(false,true)
document.getElementById('stopMusic').onclick=()=>{
 track.value='off';loadTrack()
 setOpen(false,true)
}
document.addEventListener('click',e=>{
 if(!panel.hidden&&!e.target.closest('#music,.music-toggle'))setOpen(false)
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.hidden){
  e.preventDefault()
  e.stopImmediatePropagation()
  setOpen(false,true)
 }
},true)
