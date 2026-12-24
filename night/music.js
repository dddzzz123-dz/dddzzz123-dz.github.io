import {startLoop,stopLoop,unlock,pauseLoop as pauseScore} from './score.js?v=nightfall3'
const panel=document.getElementById('music')
const track=document.getElementById('track')
const toggles=document.querySelectorAll('.music-toggle')
const playButton=document.getElementById('playMusic')
const status=document.getElementById('musicStatus')
const combat=document.getElementById('combat')
const sound=document.getElementById('sound')
const grasswalk=document.getElementById('grasswalk')
grasswalk.volume=.32
const watch=new Audio()
watch.preload='none'
watch.src='night-watch.mp3'
watch.volume=.34
watch.loop=true
if(document.documentElement.dataset.skin==='christmas')track.value='watch'
let playing=false,wanted=false,battleSession=false,attempt=0,opener

function syncScene(){
 const battle=!combat.hidden
 panel.dataset.scene=battle?'battle':'home'
 document.getElementById('musicHeading').textContent=battle?'音乐与音效':'音乐'
 document.getElementById('insectControl').hidden=!battle
 const label=battle?'操作与打击音效':'操作音效'
 document.getElementById('soundLabel').textContent=label
 sound.title=(sound.getAttribute('aria-pressed')==='true'?'关闭':'打开')+label
 sound.setAttribute('aria-label',sound.title)
}
function showError(message=''){
 status.textContent=message
 status.hidden=!message
}
function paint(){
 playButton.setAttribute('aria-pressed',String(playing))
 playButton.title=playing?'暂停音乐':'播放音乐'
 playButton.setAttribute('aria-label',playButton.title)
 playButton.innerHTML='<i data-lucide="'+(playing?'pause':'play')+'"></i>'
 window.lucide?.createIcons()
}
function pausePlayback(){
 attempt++
 playing=false
 watch.pause();grasswalk.pause();pauseScore()
 paint()
}
function resetTracks(){
 pausePlayback()
 watch.currentTime=0;grasswalk.currentTime=0
 stopLoop()
}
function playCurrent(){
 if(playing)return
 showError()
 const current=++attempt
 playing=true
 paint()
 if(track.value==='garden'){unlock();startLoop();return}
 const audio=track.value==='watch'?watch:grasswalk
 audio.play().catch(error=>{
  if(current!==attempt||error.name==='AbortError')return
  playing=false;wanted=false;paint()
  showError('暂时无法播放，请点击重试。')
 })
}
// A new battle retains the previous behavior of starting its soundtrack.
// Pausing a round does not discard a user's manual mute choice.
export function beginMusic(){
 syncScene()
 if(!battleSession){battleSession=true;wanted=true}
 if(wanted)playCurrent()
}
export function pauseLoop(){pausePlayback()}
export function endMusic(){
 battleSession=false;wanted=false;resetTracks()
 showError();syncScene();setOpen(false)
}
function setOpen(open,restoreFocus=false){
 syncScene()
 panel.hidden=!open
 for(const button of toggles)button.setAttribute('aria-expanded',String(open))
 if(open)playButton.focus({preventScroll:true})
 else if(restoreFocus)opener?.focus({preventScroll:true})
}
for(const button of toggles)button.onclick=()=>{
 opener=button
 setOpen(panel.hidden)
}
playButton.onclick=()=>{
 if(playing){wanted=false;pausePlayback()}
 else{wanted=true;playCurrent()}
}
track.onchange=()=>{
 const continuePlaying=playing
 resetTracks()
 showError()
 if(continuePlaying){wanted=true;playCurrent()}
}
document.getElementById('foldMusic').onclick=()=>setOpen(false,true)
document.getElementById('stopMusic').onclick=()=>{
 wanted=false;resetTracks();showError()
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
syncScene();paint()
