const tau=Math.PI*2
const lights=['#ff6558','#ffe083','#70dba8','#ffc86a']
const flakes=Array.from({length:155},()=>({
 x:Math.random(),y:Math.random(),speed:14+30*Math.random(),size:.6+1.45*Math.random()
}))

function stringLights(c,w,h,t){
 const spans=w<650?2:4
 const drop=Math.min(34,h*.125)
 const radius=Math.min(5,Math.max(3,w/265))
 c.lineJoin='round'
 for(let i=0;i<spans;i++){
  const len=w/spans,left=i*len
  c.beginPath();c.moveTo(left,-3);c.quadraticCurveTo(left+len/2,drop*2,left+len,-3)
  c.strokeStyle='#10162c';c.lineWidth=4;c.stroke()
  c.strokeStyle='#697565';c.lineWidth=1;c.stroke()
  const count=Math.max(5,Math.round(len/35))
  for(let j=0;j<count;j++){
   const u=(j+.5)/count
   c.save()
   c.translate(left+len*u,4*u*(1-u)*(drop+1.5)-3)
   c.rotate(.2*(1-2*u)+.08*Math.sin(t*1.6+i+j))
   c.fillStyle='#172032';c.fillRect(-3,-1,6,7)
   c.beginPath();c.ellipse(0,6+radius,radius,radius*1.42,0,0,tau)
   c.lineWidth=2;c.strokeStyle='#120e23';c.stroke()
   c.fillStyle=lights[(i+j)%4];c.fill()
   c.globalAlpha=.65+.3*Math.cos(t*1.7+j+i)
   c.fillStyle='#ffffd8';c.fillRect(-radius*.53,5+radius*.6,2,radius)
   c.restore()
  }
 }
}

function fireworks(c,w,h,t){
 for(const [x,y,r,delay,color] of [[.42,.35,.3,0,'#ffd785'],[.68,.29,.21,1.65,'#ff8596'],[.54,.24,.24,3.3,'#8aebff']]){
  const age=(t+1+delay)%5.6
  if(age>2.3)continue
  const radius=Math.min(h*r,w*.15)
  c.save();c.translate(w*x,h*y)
  c.lineCap='round'
  if(age<.4){
   const dy=h*(.82-y)*(1-age/.4)
   c.fillStyle='#ffe18d';c.fillRect(0,dy,2,10)
  }else{
   const u=(age-.4)/1.9
   c.globalAlpha=1-u*u
   for(let i=0;i<32;i++){
    const angle=tau*i/32,range=radius*(i%2?1:.62)
    const point=v=>[Math.cos(angle)*range*(1-(1-v)**4),Math.sin(angle)*range*(1-(1-v)**4)+v*v*radius*.45]
    const [a,b]=point(u)
    c.beginPath();c.moveTo(...point(Math.max(0,u-.13)));c.lineTo(a,b)
    c.strokeStyle=i%2?color:'#fff3cc';c.lineWidth=i%2?1.9:1.1;c.stroke()
    c.fillStyle='#fff5df';c.fillRect(a-1,b-1,2,2)
   }
  }
  c.restore()
 }
}

export function winterSky(c,skin,w,h,full,t){
 if(skin==='newyear')return fireworks(c,w,h,t)
 if(skin!=='christmas')return
 c.save()
 stringLights(c,w,h,t)
 c.fillStyle='#effbff'
 for(const f of flakes.slice(0,Math.ceil(Math.min(155,w/8)))){
  const x=(f.x*w+14*Math.sin(t*.7+f.y*90)+w)%w
  const y=(f.y*full+t*f.speed)%full
  c.globalAlpha=y<h ? .86 : .48
  c.beginPath();c.arc(x,y,f.size,0,tau);c.fill()
 }
 c.restore()
}
