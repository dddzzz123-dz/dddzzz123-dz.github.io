import {projects} from '../plots/projects.js'

const reels=[
 {file:'frog-reel.mp4',kind:2,name:'奶蛙爱打牌'},
 {file:'naidan-reel.mp4',kind:1,name:'奶蛋桌宠',repo:'https://github.com/dddzzz123-dz/naidan'}
]
const key='dz-last-reel'
const panel=document.getElementById('reel')
const clip=document.getElementById('clip')
const status=document.getElementById('reelStatus')
const download=document.getElementById('reelDownload')
const project=document.getElementById('reelProject')
const retry=document.getElementById('retryReel')
const claim=document.getElementById('claimLife')
let last
try{last=localStorage.getItem(key)}catch{}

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
  status.hidden=false
 }
 function play(){
  retry.hidden=true
  status.textContent='加载中…'
  clip.play().catch(e=>{
   if(panel.open&&!clip.error&&e.name!=='AbortError')status.textContent='点播放继续'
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
   selected=reels.find(r=>r.file!==last)||reels[0]
   document.getElementById('reelName').textContent=selected.name
   project.href=projects.find(p=>p.kind===selected.kind).items[0].url
   clip.setAttribute('aria-label',selected.name+'短片')
   clip.muted=document.getElementById('track').value==='off'
   clip.src=selected.file+'?v=takehome'
  }
  if(clip.error)clip.load()
  play()
 }
 document.getElementById('closeReel').onclick=()=>panel.close()
 panel.onclose=()=>{if(!panel.open)clip.pause()}
 clip.onplaying=()=>{if(!panel.open)clip.pause()}
 clip.ontimeupdate=()=>{
  if(!earned&&!clip.error&&Number.isFinite(clip.duration)){
   status.textContent='看完可复活 · '+Math.ceil(clip.duration-clip.currentTime)+' 秒'
  }
 }
 clip.onended=()=>{
  if(!selected||earned||!panel.open)return
  // Native controls allow scrubbing. Resume at the first missed segment.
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
  status.textContent='复活机会 +1'
  if(selected.repo){
   project.href=selected.repo
   document.getElementById('reelName').textContent='奶蛋 · GitHub'
   download.href=selected.repo+'/releases/latest'
   download.hidden=false
   status.hidden=true
  }
  last=selected.file
  try{localStorage.setItem(key,last)}catch{}
  claim.hidden=false
  claim.focus({preventScroll:true})
 }
 clip.onerror=()=>{
  if(!selected||earned)return
  status.textContent='短片加载失败'
  retry.hidden=false
 }
 retry.onclick=()=>{clip.load();play()}
 claim.onclick=redeem
 return reset
}
