const canvas=document.getElementById('clouds'),ctx=canvas.getContext('2d')
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
const cloud=new Path2D('M0 26 L82 21 67 19 120 17 Q146 10 164 13 L189 10 175 15 251 12 217 18 281 16 205 22 208 20 150 23 166 19 87 25 108 22 Z')
const bands=[[.08,.14,.6,5],[.28,.27,1,8],[.41,.073,.72,5],[.52,.38,.61,4],[.18,.46,.76,6],[.34,.55,.5,4]]
import {winterSky} from './winter.js'
let w,h,k,dx=0,aim=0,last=0,skin,layerHeight
function size(){
 skin=document.documentElement.dataset.skin
 w=innerWidth;h=innerHeight>innerWidth*1.12?Math.max(116,innerHeight*.213):innerHeight*.35
 layerHeight=skin==='christmas'?innerHeight:h
 k=Math.min(skin==='christmas'?1.5:2,devicePixelRatio)
 canvas.width=w*k;canvas.height=layerHeight*k;canvas.style.height=layerHeight+'px';paint(0)
}
function paint(t){
 ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,layerHeight)
 ctx.save()
 const ratio=Math.min(1,Math.max(.48,w/innerHeight*.62))
 ctx.scale(w/ratio/1672,h/334)
 ctx.clip(new Path2D('M50 0 H951 L853 55 807 150 749 127 694 174 592 140 514 198 445 184 305 214 221 185 205 90 142 80Z'))
 for(const [x,y,s,v] of bands){
  ctx.save();ctx.translate(((x*1672+t*v+dx*s+220)%1130)-220-120*s,y*334)
  ctx.scale(s,1.6*s);ctx.transform(1,-.052,0,1,0,0)
  ctx.fillStyle=v>5?'#916dd0df':'#846cc2b0';ctx.strokeStyle='#130e42';ctx.lineWidth=1.35;ctx.fill(cloud);ctx.stroke(cloud);ctx.restore()
 }
 ctx.restore()
 winterSky(ctx,skin,w,h,layerHeight,t)
}
function frame(t){
 if(quiet.matches)return
 if(t-last>40){last=t;dx+=(aim-dx)*.07;paint(t/1000)}
 requestAnimationFrame(frame)
}
window.addEventListener('pointermove',e=>{aim=e.clientY<h?90*(e.clientX/w-.5):0})
window.addEventListener('resize',size)
quiet.addEventListener('change',()=>{if(!quiet.matches)requestAnimationFrame(frame);else paint(0)})
new MutationObserver(size).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']})
size();requestAnimationFrame(frame)
