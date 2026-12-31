import {projects} from '../plots/projects.js?v=portfolio-20261225'
import {arrange,capacity} from '../plots/layout.js'
import {render,ready} from './view.js?v=seasonal-paper'
import {flower} from './flora.js?v=stocking'
import {$,icons,openWork} from '../plots/works.js?v=feishu-message-20261229'
import {flit} from './motion.js?v=feedback'
import {chime,unlockEffects} from './effects.js?v=portfolio-20261225'
import {start} from './watch.js?v=message'
import {endMusic} from './music.js?v=portfolio-20261225'
import {showLetter,finishLetter} from './letter.js?v=note'
import {flourish} from './flourish.js?v=harvest'
import {gachaFlower,turnCrank} from './gacha.js'
import './weather.js?v=winter'

const main=$('main')
const labels={2:'奶蛙爱打牌',3:'选课网站',4:'复习网站'}
for(const p of projects)if(labels[p.kind]){
 const old=p.title
 p.title=labels[p.kind]
 for(const item of p.items||[])if(item.title===old)item.title=p.title
}
const beds=arrange(projects,{})
const pages=Math.ceil(Math.max(...beds.keys(),1)/capacity)
let page=0,game=null
function draw(){
 const cells=render()
 const content=document.createDocumentFragment()
 cells.forEach(({u,v,w,h,corners,x,y},i)=>{
  const slot=page*capacity+i+1,p=beds.get(slot)
  if(!p)return
  const tile=document.createElement('div')
  tile.className='tile occupied'
  tile.style.clipPath='polygon('+corners.map(([x,y])=>x+'px '+y+'px').join(',')+')'
  const b=document.createElement('button')
  b.className='spec';b.dataset.at=slot;b.ariaLabel=p.title
  const gacha=p.kind==='gacha'
  b.innerHTML=gacha?gachaFlower:flower(p.kind)
  const previous=cells.findIndex(cell=>cell.x===x&&cell.y===y-1)
  const neighbor=previous>=0&&beds.get(page*capacity+previous+1)
  const space=neighbor?Math.min(w,v-cells[previous].v):Math.min(w*1.07,h*(y===0?1.64:1.44))
  const size=Math.min(Math.max(20,space),innerWidth<700?115:250)
  Object.assign(b.style,{width:size+'px',left:u+'px',top:v+'px',zIndex:Math.round(v)})
  b.style.setProperty('--speed',3+i%6*.4+'s')
  const tag=document.createElement('span')
  tag.textContent=p.title
  tag.style.left=Math.max(61-u,Math.min(0,innerWidth-61-u))+size/2+'px'
  b.append(tag)
  const source=p.items&&projects.find(work=>work.items===p.items)
  b.onclick=tile.onclick=()=>openWork(source||p)
  function preview(){
   if(gacha)return turnCrank(b,u,v,size)
   flourish(main,b,p.kind%6,u,v,size)
   flit(u,v-size*.54,p.kind??i);chime(i)
  }
  b.onfocus=()=>{if(b.matches(':focus-visible'))preview()}
  b.onpointerenter=tile.onpointerenter=e=>{
   if(e.pointerType==='touch'||e.relatedTarget===b||e.relatedTarget===tile)return
   tile.classList.add('lit');b.classList.add('pointed')
   preview()
  }
  b.onpointerleave=tile.onpointerleave=e=>{
   if(e.relatedTarget===b||e.relatedTarget===tile)return
   tile.classList.remove('lit');b.classList.remove('pointed')
  }
  content.append(tile,b)
 })
 main.replaceChildren(content)
 $('#pages').hidden=pages===1
 $('#pages span').textContent=(page+1)+' / '+pages
}
$('#next').onclick=()=>{page=(page+1)%pages;draw()}
$('#prev').onclick=()=>{page=(page+pages-1)%pages;draw()}
const arrival=$('#arrival'),seal=$('#seal')
// A refresh opens the sealed letter again, even if the previous page was in battle.
if(history.state?.defending)history.replaceState(null,'')
let timer
function garden(){
 finishLetter()
 arrival.hidden=true;game=null;endMusic()
 $('footer').hidden=false;draw()
}
function play(){
 if(game)return
 finishLetter()
 arrival.hidden=true;$('#pages').hidden=true
 game=start(()=>{
  garden()
  if(history.state?.defending)history.back()
  $('#play').focus({preventScroll:true})
 })
}
function enterBattle(){
 unlockEffects()
 history.pushState({defending:true},'')
 play()
}
seal.onclick=()=>{
 seal.hidden=true
 $('#skip').hidden=true
 $('#invitation').hidden=false
 showLetter()
 $('#letterBody').focus({preventScroll:true})
}
function goHome(){
 unlockEffects();garden()
 if(history.state?.defending)history.back()
}
$('#skip').onclick=$('#letterHome').onclick=goHome
$('#play').onclick=$('#letterFight').onclick=enterBattle
window.addEventListener('popstate',()=>{
 if(game)game.exit()
 else if(!arrival.hidden)garden()
 else if(history.state?.defending)play()
})
document.addEventListener('keydown',e=>{
 if(!arrival.hidden&&e.key==='Escape')goHome()
})
function layout(){
 if(!arrival.hidden)render()
 else if(game)game.resize()
 else draw()
}
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(layout,80)})
icons()
// Only reveal controls once their art, event handlers and first frame are ready.
const art=['east.png','bloom.png','dealer.png','gacha/flower.webp','gacha/capsule.webp','monsters/A1.png','monsters/B1.png','monsters/C1.png'].map(src=>{
 const img=new Image()
 img.src=src
 return img.decode()
})
export const assets=[ready,...art]
export const prepared=Promise.all(assets)
 .then(()=>$('#seal img').decode()).then(layout)

