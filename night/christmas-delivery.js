// All coordinates are relative to the runner's feet. No artwork downloads on the critical path.

const root=document.documentElement, boot=document.querySelector('#boot')
const canvas=boot.querySelector('canvas'), c=canvas.getContext('2d')
const query=new URLSearchParams(location.search), demo=query.get('preview')==='loading'
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const ink='#1c112b', gold='#ffca46', cream='#fff1c3'
const {sin,cos,PI}=Math
const clamp=v=>Math.max(0,Math.min(1,v))
const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
const paths=new Map()
function path(d,fill,stroke=ink,width=2.6){
 if(!paths.has(d))paths.set(d,new Path2D(d))
 const p=paths.get(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function oval(x,y,w,h,fill,stroke,width=2.5){
 c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function layer(x,y,r=0,s=1,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy)}
function shade(y,end,...colors){
 const g=c.createLinearGradient(0,y,0,end)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
 return g
}
function star(x,y,size,color,angle=0){
 layer(x,y,angle,size)
 path('M0 -1.4 Q.11 -.16 1 0 Q.12 .12 0 1.4 Q-.11 .16 -1 0 Q-.11 -.16 0 -1.4',color,null)
 c.restore()
}
function eye(x,y,r,blink,look=1){
 if(blink){layer(x,y);path('M-5 1Q0 -2 5 1',null,ink,2);c.restore();return}
 oval(x,y,r,r*1.12,'#a5c955',ink,1.35)
 oval(x+look*r*.22,y,r*.65,r*.77,'#161121')
 oval(x+look*r*.22-1,y-2,1,1,'#fff7c3')
}
function hat(t){
 layer(-1,-2,sin(t-.6)*.045)
 path('M-25 -13Q-47 -21 -53 6L-46 8Q-42 -3 -24 -3Z','#991b35')
 path('M-25 5Q-22 -10 -34 -16Q-44 -18 -53 2Q-54 -40 -22 -38Q4 -36 15 -3Z',shade(-34,4,'#ff6350','#db2239','#8c1640'))
 path('M-29 -29Q-17 -20 -19 -9L-13 -15L-12 -5L7 -7Q-13 -12 -29 -29','#ad1b3e',null)
 path('M-41 -31Q-30 -39 -15 -32',null,'#ffa573',2)
 layer(-50,-6,sin(t-.85)*.36)
 oval(0,13,8,8,'#ecd1ba',ink)
 oval(-1,11,6,5,'#fff8df')
 c.restore()
 path('M-26 5Q-34 4 -30 -5Q-28 -11 -22 -10Q-13 -16 -3 -13Q5 -16 12 -12 Q20 -12 19 -3 Q18 1 13 1 Q-3 -2 -26 5Z','#fff7d9')
 path('M-27 1Q-6 -6 15 -3',null,'#e7c4ae',2)
 c.restore()
}
function runner(t,open,moving){
 const stride=moving?sin(t):0, lift=moving?Math.abs(cos(t))*5:0
 const pull=sin(t)*.05-open*.13
 for(const sign of [1,-1]){
  layer(sign*(stride*14+5)-2, -5-Math.max(0,sign*cos(t))*10*Number(moving),sign*stride*.18)
  path('M-9 -23Q-13 -11 -8 2Q-3 7 16 4Q20 -1 7 -6L8 -23Z',sign===1?'#bc6833':'#efa139')
  path('M1 4L2 1M7 4L8 1',null,'#593029',1.7)
  c.restore()
 }
 layer(0,-lift,pull)
 path('M18 -42Q41 -41 39 -54Q40 -60 44 -55Q54 -48 43 -38Q38 -32 21 -29Z','#e39222')
 path('M-21 -5Q-40 -17 -19 -48Q-9 -62 -7 -77Q0 -94 19 -89Q38 -87 35 -62Q33 -49 34 -33Q39 -5 17 -4Q4 -8 -7 -5Z',shade(-84,-4,'#ffea74','#ffd02e','#ffb51c','#e78924'))
 path('M-12 -13Q-17 -32 7 -45Q27 -53 31 -32Q38 -7 9 -8Q-3 -8 -12 -13Z',shade(-47,-9,'#fff7d7','#ffdb98'),null)
 path('M-24 -24Q-24 -35 -13 -48M-8 -61Q-4 -82 6 -85',null,'#fff18b',3)
 layer(-6,-54,.1*sin(t-.75))
 path('M0 6Q-17 6 -29 4Q-42 1 -51 9L-48 0L-54 -8Q-39 -15 -25 -9Q-14 -4 0 -6Z','#bd233d')
 path('M-43 -10L-41 3M-38 -10L-36 3',null,'#ffce65',2)
 c.restore()
 path('M-10 -58Q9 -49 34 -55Q39 -53 35 -46Q13 -38 -14 -48Q-16 -53 -10 -58Z','#dc2941')
 path('M-8 -54Q9 -47 31 -52',null,'#ff814c',2)
 const blink=t%32>30.7
 eye(31,-71,4.9,blink)
 eye(10,-71,6.6,blink)
 if(open>.4)oval(23,-60,3,3.6,ink)
 else path('M16 -61L29 -61',null,ink,2)
 layer(9,-81,-.09);hat(t);c.restore()
 layer(-2,-38,-.08*stride)
 path('M3 1Q-6 22 -36 13Q-45 9 -37 3Q-22 3 -11 -6',shade(-7,15,'#ffe56e','#ffbe20','#db7f25'))
 path('M-37 4L-32 7M-38 8L-33 11',null,'#9d5324',1.6)
 c.restore()
 c.restore()
}
function egg(t){
 layer(0,0,.08*sin(t*.45))
 oval(0,-2,25,28,shade(-27,25,'#fff597','#ffda34','#f5a32a'),ink)
 const blink=t%18>16.7
 eye(-11,-7,4.5,blink,0);eye(11,-7,4.5,blink,0)
 path('M-4 -4Q0 0 4 -4',null,ink,1.8)
 oval(-16,0,4,2,'#ff9857');oval(16,0,4,2,'#ff9857')
 c.restore()
}
function parcel(t,peek,open){
 const red='#d82b45',dark='#751736'
 path('M-57 -4L47 -4Q62 -4 65 -15L71 -14Q68 4 43 4H-57Z','#bd6929')
 path('M-56 -3H46Q62 -3 65 -12',null,'#ffde74',2)
 path('M-47 -12V-4M33 -12V-4',null,ink,6)
 layer(0,-11,.02*sin(t))
 path('M-48 -65H47V0H-48Z',shade(-65,0,red,red,dark))
 path('M-48 -65H-28V0H-48Z',dark,ink,1.5)
 path('M-46 -5H45M43 -61V-5',null,'#ff8660',2)
 for(let i=0;i<3;i++)for(const x of [-38,-14,34])star(x,-13-i*19,4,'#ffdc85')
 path('M0 -65H18V0H0Z',shade(-64,0,'#ee9236','#ffe076','#ee992f'),'#852b27',1.7)
 path('M4 -60V-4',null,'#fff3a3',2)
 const show=Math.max(0,peek-open*2)
 if(show>0){
  c.save()
  c.beginPath();c.rect(-45,-144,90,80);c.clip()
  layer(0,-40-37*show)
  egg(t)
  c.restore();c.restore()
  if(show>.66)for(const x of [-15,15])oval(x,-65,6,5,gold,ink,2)
 }
 layer(-2+28*open,-71-41*show-112*open,-.14*show+.95*open)
 c.globalAlpha*=1-open
 path('M-51 -11H52V6H-51Z',red)
 path('M-49 -8H49',null,'#ffb97a',2)
 path('M0 -11H18V6H0Z',gold,'#852b27',1.5)
 path('M8 -11Q-34 -9 -28 -29Q-22 -44 8 -15Q32 -43 39 -27Q43 -11 8 -11Z',shade(-32,-10,'#fff18f','#ffcc45','#d77923'))
 path('M0 -15Q-22 -28 -23 -21Q-23 -15 0 -15M15 -15Q35 -31 34 -21Q33 -15 15 -15','#a83d28','#8c3426',1.3)
 oval(8,-15,9,7,gold,ink,2)
 c.restore()
 c.restore()
}

function pine(x,y,size,back){
 layer(x,y,0,size)
 for(let j=2;j>=0;j--){
  layer(0,-77+23*j,0,.65+j*.21)
  path('M0 -22Q-12 5 -30 15L-18 14L-37 28Q-15 27 -9 24L-11 29L9 24L25 26L22 21L37 22Q19 9 17 2L22 4Q10 -3 0 -22',back?'#202b54':'#134454',back?null:'#0b1b39',2)
  if(!back)path('M0 -22Q-12 5 -30 15L-16 11L-18 14L-4 9L0 13L8 7L18 9L16 3L21 4Q10 -3 0 -22','#92bedd',null)
  c.restore()
 }
 c.restore()
}
function ground(t,p){
 for(const [x,h] of [[-312,1],[-266,.7],[-229,1.13],[-192,.58],[186,.55],[240,.85],[294,1.23],[342,.75]])pine(x,1,h,true)
 pine(-322,0,1.15);pine(-283,3,.72);pine(322,1,1)
 path('M-373 3Q-304 -14 -242 -3H262Q316 -11 371 2L348 20L317 21L290 39L241 37L202 58L145 50L118 71L49 62L20 78L-53 73L-82 57L-141 63L-194 48L-231 53L-263 28L-317 30Z',shade(0,74,'#24445f','#152346','#101439'),null)
 path('M-373 3Q-314 -16 -241 -4L243 -4Q318 -12 371 2Q330 6 305 13L263 10L217 19L196 12Q124 17 87 14L38 19L-33 14L-89 19L-182 12Q-253 18 -296 9Z','#82b2d7','#0d1938',3)
 path('M-373 3Q-332 -12 -241 -5H243Q319 -14 371 2L319 3L289 8L212 4L158 9L74 4L10 7L-139 4L-222 9L-288 4Z','#e4f5ff',null)
 for(let i=0;i<6;i++){
  const x=-288+96*i
  layer(x,10)
  path('M0 0Q45 61 96 0',null,'#0c1730',3)
  for(let j=0;j<5;j++){
   const u=(j+.5)/5,on=p>(i+u)/6
   const color=['#ffa347','#ff5f60','#6cf8ce','#ffde7e'][(i+j)%4]
   layer(u*96,122*u*(1-u)+4,(.5-u)*.8)
   if(on){c.shadowColor=color;c.shadowBlur=12}
   oval(0,0,4,6,on?color:'#344568','#10142f',1.6)
   if(on)oval(-1,-1,1.4,2.4,'#fff9d8')
   c.restore()
  }
  c.restore()
 }
 for(let i=0;i<9;i++){
  const k=ease((p-i/10)*12)
  if(!k)continue
  layer(-277+i*59,2,0,k)
  path('M0 0Q-15 -2 -16 -16Q-3 -14 0 0Q1 -19 15 -22Q17 -8 0 0Z','#59b26d','#102f3c',2)
  path('M-11 -11L0 0L10 -15',null,'#c4eb80',1.5)
  if(i%3===0)oval(-2,-14,4,4,'#ff5c4c',ink,1.5)
  c.restore()
 }
}

function sky(t){
 for(let i=1;i<85;i++){
  const x=370*sin(i*465),y=145*sin(i*340)-70
  c.globalAlpha=(.48+.3*sin(i+2*t))*clamp((-y+40)/105)
  if(i%8===0)star(x,y,3+i%5,'#ffed9f')
  else oval(x,y,1.3,1.3,'#bddffe')
 }
 c.globalAlpha=1
 for(let i=0;i<40;i++){
  const y=((i*119.1+31*t)%282)-237
  c.globalAlpha=clamp((y+237)/38)*clamp((31-y)/70)*.7
  oval(sin(i*17)*350+13*sin(i+t),y,1+i%2,1+i%2,'#e0f6ff')
 }
 c.globalAlpha=1
}
const start=performance.now()
let frame,target=0,distance=0,last=start,done=0,shown=false,walk=0
function draw(now){
 const dt=Math.min(.06,(now-last)/1000),elapsed=(now-start)/1000
 last=now
 const still=quiet.matches
 const t=still?0:elapsed
 const rehearsal=demo&&!still
 const goal=rehearsal?Math.min(target,elapsed/6):target
 distance=still?goal:distance+(goal-distance)*(1-Math.exp(-dt*8))
 if(shown&&(!rehearsal||elapsed>=6)){
  if(still||elapsed<.32||document.hidden){remove();return}
  if(!done){
   done=now
   const rect=canvas.getBoundingClientRect()
   root.classList.add('delivery')
   root.classList.remove('waiting')
   const seal=document.querySelector('#seal')
   root.style.setProperty('--launch-x',rect.width/800*(distance*467-330)+'px')
   root.style.setProperty('--launch-y',(rect.top+rect.width/800*185-seal.offsetTop)+'px')
  }
 }
 const end=done?clamp((now-done)/660):0
 if(end>=1){remove();return}
 const p=distance+(1-distance)*ease(end*2)
 const moving=!still&&goal-distance>.002&&end<.1
 walk+=dt*(moving?14:2)
 const x=-200+p*467,y=moving?sin(walk*2)*1.3:0
 const box=x-130+sin(walk-.6)*2
 const peek=still?1:ease((t%3.25-.35)*3)*ease((2.85-t%3.25)*3)
 const pixels=Math.round(800*Math.min(2,devicePixelRatio))
 if(canvas.width!==pixels){
  canvas.width=pixels
  canvas.height=Math.round(canvas.width/2)
 }
 const scale=canvas.width/800
 c.setTransform(scale,0,0,scale,400*scale,262*scale)
 c.clearRect(-400,-262,800,400)
 c.lineJoin=c.lineCap='round'
 sky(t)
 ground(t,p)
 oval(box,1,66,5,'#21356277')
 oval(x,0,30,4,'#21356277')
 layer(box,-5+y)
 parcel(walk,peek,ease(end*2))
 c.restore()
 c.beginPath();c.moveTo(box+48,-33+y);c.quadraticCurveTo(x-60,moving?-29:-18,x-34,-34-(moving?Math.abs(cos(walk))*5:0))
 c.lineWidth=5;c.strokeStyle=ink;c.stroke()
 c.lineWidth=2.2;c.strokeStyle='#e49b48';c.stroke()
 layer(x,-3)
 runner(walk,end,moving)
 c.restore()
 if(end)for(let i=0;i<14;i++){
  c.globalAlpha=1-end
  star(box+sin(i*3.8)*end*105,-75+cos(i*3.8)*end*96,4+i%5,'#ffed8c',end*PI)
 }
 c.globalAlpha=1
 frame=requestAnimationFrame(draw)
}
function remove(){
 cancelAnimationFrame(frame)
 root.classList.remove('waiting')
 boot.remove()
}
export function track(tasks){
 let count=0
 for(const task of tasks)task.then(()=>{target=++count/tasks.length},()=>{})
}
export function reveal(){
 shown=true
 target=1
 if(quiet.matches||document.hidden)remove()
}
draw(start)
boot.classList.add('cart')
