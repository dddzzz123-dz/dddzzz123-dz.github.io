export function footsteps(boot){
 const feet=[new Audio('step-0.mp3'),new Audio('step-1.mp3')]
 const button=document.createElement('button')
 button.id='stepSound'
 button.className='wood'
 let muted=false,last=0,ended=false
 try{muted=localStorage.getItem('dz-yard-sound')==='off'}catch{}
 function label(){
  button.title=button.ariaLabel=muted?'打开脚步声':'关闭脚步声'
  button.innerHTML='<i data-lucide="'+(muted?'volume-x':'volume-2')+'"></i>'
  window.lucide?.createIcons({root:button})
 }
 function play(){
  if(document.hidden||muted||ended)return
  const clip=feet[last%2]
  clip.currentTime=0
  clip.volume=.38
  clip.play().catch(error=>{
   if(!ended&&error.name==='NotAllowedError'){muted=true;label()}
  })
 }
 button.onclick=()=>{
  muted=!muted
  label()
  if(muted)feet.forEach(f=>f.pause())
  else play()
 }
 boot.append(button)
 label()
 function stop(){
  if(ended)return
  ended=true
  button.remove()
  feet.forEach(f=>f.pause())
 }
 return {stop,update(moving,phase){
  if(!moving)return stop()
  // Each landing is a zero crossing of the runner's alternating foot lift.
  const index=Math.floor(phase/Math.PI+.5)
  if(index===last)return
  last=index
  play()
 }}
}
