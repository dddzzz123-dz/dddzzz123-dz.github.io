const paper=document.getElementById('letter')
const body=document.getElementById('letterBody')
const voice=new Audio('bubble-talk.mp3')
const pace=.72
voice.preservesPitch=true
voice.playbackRate=pace

// Start each phrase on a syllable of the original bubble voice clip.
const lines=[
 [[480,230,'嗨，'],[930,490,'欢迎来到我的网站！']],
 [[1820,600,'我本来只想做个个人网站，'],[2570,875,'放一下我平时捣鼓的那些东西。',true]],
 [[3860,360,'但我总觉得'],[4220,230,'这样太无聊了，'],
  [4720,450,'于是就把我最喜欢玩的',true],[5170,495,'游戏做进来了。']]
]

let frame
export function finishLetter(){
 cancelAnimationFrame(frame)
 voice.pause()
 paper.classList.add('complete')
 document.removeEventListener('visibilitychange',finishLetter)
}
body.onclick=finishLetter

export function showLetter(){
 const ink=document.getElementById('ink')
 const beats=[]
 for(const line of lines){
  const row=document.createElement('span')
  for(const [start,duration,words,newLine] of line){
   if(newLine)row.append(document.createElement('br'))
   for(const [i,char] of [...words].entries()){
    const glyph=document.createElement('span')
    glyph.textContent=char
    row.append(glyph)
    beats.push({glyph,at:start+duration*i/words.length})
   }
  }
  ink.append(row)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return finishLetter()
 document.addEventListener('visibilitychange',finishLetter)
 const start=performance.now()
 let next=0
 if(document.getElementById('sound').getAttribute('aria-pressed')!=='false'){
  voice.volume=.52
  voice.play().catch(()=>{})
 }
 // Keep the letter readable even if the browser blocks audio or the file stalls.
 function reveal(now){
  const elapsed=(now-start)*pace
  const audioTime=voice.currentTime*1000
  const time=audioTime>0&&Math.abs(audioTime-elapsed)<200 ? audioTime : elapsed
  while(next<beats.length&&beats[next].at<=time)beats[next++].glyph.classList.add('written')
  if(time<beats.at(-1).at+240)frame=requestAnimationFrame(reveal)
  else finishLetter()
 }
 frame=requestAnimationFrame(reveal)
}
