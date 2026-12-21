import {startLoop,stopLoop,unlock,pauseLoop as pauseScore} from './score.js?v=nightfall3'
const panel=document.getElementById('music')
const host=document.getElementById('bandcamp')
const track=document.getElementById('track')
const toggles=document.querySelectorAll('.music-toggle')
const grasswalk=document.getElementById('grasswalk')
grasswalk.volume=.32
const embedded=()=>/^\d+$/.test(track.value)
let opener

export function beginMusic(){
 if(track.value==='grasswalk'&&grasswalk.paused){
  grasswalk.play().catch(error=>{
   if(error.name==='AbortError'||track.value!=='grasswalk')return
   track.value='garden'
   unlock();startLoop()
  })
 }
 if(track.value==='garden'){unlock();startLoop()}
}
export function pauseLoop(){
 grasswalk.pause()
 pauseScore()
}
function stopLocal(){
 grasswalk.pause()
 grasswalk.currentTime=0
 stopLoop()
}
export function endMusic(){
 stopLocal()
 setOpen(false)
}
function loadTrack(){
 stopLocal()
 host.replaceChildren()
 host.hidden=!embedded()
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
