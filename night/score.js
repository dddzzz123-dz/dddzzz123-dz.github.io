// An original 6/8 music-box loop. Unlock on the letter gesture, schedule on the audio clock.
const bars=[
 [50,57,65,76,74,69],[46,53,62,72,69,65],[43,50,58,67,70,74],[45,52,61,76,73,69],
 [50,57,65,77,76,74],[48,55,64,72,0,67],[46,53,62,69,65,62],[45,52,61,64,67,69]
]
let context,bus,timer,next,step=0
export function unlock(){
 if(!window.AudioContext)return
 context??=new AudioContext()
 if(context.state==='suspended')context.resume().catch(()=>{})
}
function note(key,t,amp,decay,shape){
 const o=context.createOscillator(),g=context.createGain()
 o.type=shape;o.frequency.value=440*2**((key-69)/12)
 g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(amp,t+.014)
 g.gain.exponentialRampToValueAtTime(.0001,t+decay)
 o.connect(g).connect(bus);o.start(t);o.stop(t+decay+.03)
}
function fill(){
 if(context.state!=='running')return
 next=Math.max(context.currentTime+.012,next)
 while(next<context.currentTime+.18){
  const bar=bars[Math.floor(step/6)%bars.length],beat=step%6
  if(beat===0||beat===3)note(bar[beat===0?0:1]-12,next,.078,.7,'triangle')
  if(beat===1||beat===4)note(bar[2],next,.025,.44,'triangle')
  const melody=bar[3+Math.floor(beat/2)]
  if(melody&&beat%2===0){
   note(melody,next,.052,.86,'sine')
   note(melody+12,next,.011,.25,'sine')
   if(step>=48)note(melody-12,next+.19,.019,.64,'triangle')
  }
  step=(step+1)%96;next+=.197
 }
}
export function startLoop(){
 if(!context||timer)return
 bus=context.createGain();bus.connect(context.destination)
 step=0;next=context.currentTime+.035;fill();timer=setInterval(fill,80)
}
export function pauseLoop(){
 if(context&&timer)context.suspend().catch(()=>{})
}
export function stopLoop(){
 if(!timer)return
 clearInterval(timer);timer=null
 const ending=bus
 ending.gain.setTargetAtTime(0,context.currentTime,.025)
 setTimeout(()=>ending.disconnect(),180)
}
