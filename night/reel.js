import {projects} from '../plots/projects.js?v=portfolio-20261225'

const reels=[
 {file:'gacha-reel.mp4',kind:'gacha',name:'奶娃扭蛋'},
 {file:'naidan-reel.mp4',kind:1,name:'奶蛋桌宠',repo:'https://github.com/dddzzz123-dz/naidan'},
 {file:'frog-reel.mp4',kind:2,name:'奶蛙爱打牌'}
]
const key='dz-last-reel'
const panel=document.getElementById('reel')
const clip=document.getElementById('clip')
const status=document.getElementById('reelStatus')
const download=document.getElementById('reelDownload')
const project=document.getElementById('reelProject')
const retry=document.getElementById('retryReel')
const mute=document.getElementById('muteReel')
const claim=document.getElementById('claimLife')
function syncMute(){
 mute.setAttribute('aria-pressed',String(clip.muted))
 mute.title=mute.ariaLabel=clip.muted?'取消静音':'静音'
}
mute.onclick=()=>{clip.muted=!clip.muted;syncMute()}
clip.onvolumechange=syncMute
let last

function nextReel(){
 try{last=localStorage.getItem(key)||last}catch{}
 const previous=reels.findIndex(r=>r.file===last)
 return reels[(previous+1)%reels.length]
}

// Keep a partly watched clip and any earned life until this round is over.
export function reviveReel(onRevive){
 const button=document.getElementById('revive')
 const label=button.querySelector('span')
 let selected,earned=false
 function reset(){
  if(panel.open)panel.close()
  clip.pause()
  if(clip.hasAttribute('src')){
   clip.removeAttribute('src')
   clip.load()
  }
  selected=null
  earned=false
  label.textContent='看短片复活'
  retry.hidden=claim.hidden=true
  download.hidden=true
  download.removeAttribute('href')
  project.hidden=false
  status.textContent=''
 }
 function offerRetry(text){
  status.textContent=''
  retry.querySelector('span').textContent=text
  retry.hidden=false
 }
 function play(){
  retry.hidden=true
  status.textContent='加载中…'
  clip.play().catch(e=>{
   if(panel.open&&!clip.error&&e.name!=='AbortError')offerRetry('继续播放')
  })
 }
 function redeem(){
  if(!earned)return
  reset()
  onRevive()
 }
 button.onclick=()=>{
  if(earned)return redeem()
  panel.showModal()
  if(!selected){
   selected=nextReel()
   document.getElementById('reelName').textContent=selected.repo?selected.name:'现在去玩'
   project.href=projects.find(p=>p.kind===selected.kind).items[0].url
   clip.setAttribute('aria-label',selected.name+'短片')
   clip.muted=document.getElementById('track').value==='off'
   syncMute()
   clip.src=selected.file+'?v=takehome'
  }
  if(clip.error)clip.load()
  play()
 }
 document.getElementById('closeReel').onclick=()=>panel.close()
 panel.onclose=()=>{if(!panel.open)clip.pause()}
 clip.onplaying=()=>{
  if(!panel.open||!selected)return clip.pause()
  status.textContent=''
  retry.hidden=true
  // Rotate on first playback, but keep the same clip for this entire round.
  if(last===selected.file)return
  last=selected.file
  try{localStorage.setItem(key,last)}catch{}
 }
 clip.onpause=()=>{
  if(panel.open&&selected&&clip.paused&&!clip.ended&&!clip.error&&!earned)offerRetry('继续播放')
 }
 clip.onended=()=>{
  if(!selected||earned||!panel.open)return
  // Media keys can still seek without native controls.
  let seen=0
  for(let i=0;i<clip.played.length;i++){
   if(clip.played.start(i)>seen+.2)break
   seen=clip.played.end(i)
  }
  if(seen<clip.duration-.25){
   clip.currentTime=seen
   play()
   return
  }
  earned=true
  label.textContent='复活 ×1'
  status.textContent=''
  retry.hidden=true
  if(selected.repo){
   project.hidden=true
   download.href=selected.repo+'/releases/latest'
   download.hidden=false
  }
  claim.hidden=false
  claim.focus({preventScroll:true})
 }
 clip.onerror=()=>{
  if(!selected||earned)return
  offerRetry('加载失败，重试')
 }
 retry.onclick=()=>{if(clip.error)clip.load();play()}
 claim.onclick=redeem
 return reset
}
