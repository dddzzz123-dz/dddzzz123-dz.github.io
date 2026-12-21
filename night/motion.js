// A few paper moths cross the silhouettes; approaching a specimen startles them.
const paper=document.getElementById('flight'),c=paper.getContext('2d')
let W,H
function size(){
 W=innerWidth;H=innerHeight
 const scale=Math.min(devicePixelRatio,2)
 paper.width=W*scale;paper.height=H*scale;c.scale(scale,scale)
}
size();window.addEventListener('resize',size)
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
let motes=[]
const colors=['#ffd487','#fff4b1','#ff804b','#70f7ef','#d1adff','#ffcfc4']
export function flit(x,y,index,many=false){
 if(quiet.matches)return
 for(let i=0;i<(many?8:3);i++){
  const angle=(i+Math.random()*.8)*2.4
  motes.push({x,y,dx:Math.sin(angle)*110,dy:Math.cos(angle)*35-70,life:1.5+Math.random(),t:performance.now(),color:colors[(index+i)%6]})
 }
 motes=motes.slice(-30)
}
function moth(x,y,s,phase,angle,color){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s)
 c.fillStyle=color;c.strokeStyle='#201931';c.lineWidth=.9
 const w=.14+.86*Math.abs(Math.cos(phase))
 for(const side of [1,-1]){
  c.save();c.scale(side*w,1);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-8,11,-8)
  c.quadraticCurveTo(12,-1,6,1);c.quadraticCurveTo(9,7,2,5);c.lineTo(0,0);c.fill();c.stroke();c.restore()
 }
 c.beginPath();c.moveTo(0,3);c.lineTo(0,-3);c.stroke();c.restore()
}
let last=0
function draw(t){
 requestAnimationFrame(draw)
 if(t-last<32)return
 last=t;c.clearRect(0,0,W,H)
 if(quiet.matches||document.querySelector('dialog[open]'))return
 const f=t/1000
 for(let i=0;i<3;i++){
  const a=f*(.6+i*.12)+i*7
  moth(W*[.14,.68,.86][i]+Math.sin(a)*36,H*[.51,.68,.39][i]+Math.cos(a*1.71)*17+Math.sin(a*4)*4,.64,f*10+i,.68*Math.sin(a),colors[i+1])
 }
 motes=motes.filter(m=>{
  const q=(t-m.t)/(m.life*1000)
  if(q>=1)return false
  const r=1-(1-q)**2
  moth(m.x+r*m.dx+Math.sin(q*14)*9,m.y+r*m.dy+Math.sin(9*q)*13-q*44,.84*(1-q*q),f*13+q,m.dx*.007,m.color)
  return true
 })
}
requestAnimationFrame(draw)
