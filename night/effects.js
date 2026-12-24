// Effects use a separate context so pausing or replacing the score keeps the controls live.
let ac,noise,lastChime=-1,lastHit=-1,lastCall=-10
const sound=document.getElementById('sound')
const insects=document.getElementById('insects')

export function unlockEffects(){
 if(!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}

function toggle(button,name,icon,muted){
 const key='dz-yard-'+button.id
 let enabled=true
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 function label(){
  const currentName=button===sound&&document.getElementById('combat').hidden?'操作音效':name
  button.title=(enabled?'关闭':'打开')+currentName
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-pressed',enabled)
  button.innerHTML='<i data-lucide="'+(enabled?icon:muted)+'"></i>'
  window.lucide.createIcons()
 }
 button.onclick=()=>{
  enabled=!enabled
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  label()
  if(!enabled)return
  unlockEffects()
  if(button===sound)chime(0)
  else bugCall(0,true)
 }
 label()
}
toggle(sound,'操作与打击音效','volume-2','volume-x')
toggle(insects,'昆虫声','bug','bug-off')

function play(source,t,duration,volume){
 const gain=ac.createGain()
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.exponentialRampToValueAtTime(volume,t+.004)
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 source.connect(gain).connect(ac.destination)
 source.start(t);source.stop(t+duration+.005)
}

function tone(t,from,to,duration,volume,wave='sine'){
 const osc=ac.createOscillator()
 osc.type=wave
 osc.frequency.setValueAtTime(from,t)
 osc.frequency.exponentialRampToValueAtTime(to,t+duration)
 play(osc,t,duration,volume)
}

function crack(t,pitch){
 if(!noise){
  noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.1),ac.sampleRate)
  const data=noise.getChannelData(0)
  let value=0
  for(let i=0;i<data.length;i++){
   value=.65*value+.35*(Math.random()*2-1)
   data[i]=value
  }
 }
 const click=ac.createBufferSource()
 click.buffer=noise;click.playbackRate.value=pitch
 play(click,t,.046,.105)
}

export function chime(index,chord=false){
 if(!ac||sound.getAttribute('aria-pressed')!=='true')return
 const now=ac.currentTime
 if(!chord&&now-lastChime<.15)return
 lastChime=now
 const notes=[293.66,349.23,440,523.25,587.33,698.46]
 for(let i=0;i<(chord?3:1);i++){
  const f=notes[(index+i*2)%6]
  tone(now+i*.095,f,f,.48,.035)
 }
}

// One short transient per cluster, even for a piercing or splash hit.
export function hit(shot,bug,lethal){
 if(!ac||sound.getAttribute('aria-pressed')!=='true'||ac.currentTime-lastHit<.105)return
 const t=ac.currentTime
 lastHit=t
 const pitch=.95+Math.random()*.1
 const body=[265,620,265,740,450,345][shot]*pitch
 crack(t,bug===2 ? .78 : 1.12)
 tone(t,body,bug===2?62:94,.112,lethal ? .14 : .105,'triangle')
 if(bug===2)tone(t,990*pitch,570,.12,.042)
 else if(shot===3||shot===1)tone(t,body*1.8,body,.095,.028)
 if(lethal)tone(t+.035,190,54,.155,.095)
}

// Entrances only. No continuous buzzing or per-frame movement sounds.
export function bugCall(kind,preview=false){
 if(!ac||insects.getAttribute('aria-pressed')!=='true'||(!preview&&ac.currentTime-lastCall<4.5))return
 const t=ac.currentTime
 lastCall=t
 if(kind===0){
  tone(t,860,1320,.085,.023)
  tone(t+.095,1040,1510,.08,.018)
 }else if(kind===1){
  tone(t,328,580,.14,.031,'triangle')
  tone(t+.095,570,270,.17,.026,'triangle')
 }else{
  tone(t,210,90,.13,.06,'triangle')
  tone(t+.12,164,70,.18,.065,'triangle')
 }
}

export function loseSound(){
 if(!ac||sound.getAttribute('aria-pressed')!=='true')return
 const start=ac.currentTime
 ;[392,311.13,261.63,196,130.81].forEach((f,i)=>{
  const t=start+i*.145
  tone(t,f,f*.95,i===4 ? .82:.36,.09,'triangle')
  tone(t,f/2,f*.48,i===4 ? .95:.42,.047)
 })
}
