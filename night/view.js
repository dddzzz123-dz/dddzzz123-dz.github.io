import {PerspectiveCamera,Vector3} from '../plots/lib/three.module.min.js'

import {followSeason} from './season.js'

const original=new Image()
original.src='sky.png'
let garden=original
const canvas=document.getElementById('yard')
const c=canvas.getContext('2d')
let cells=[],W,H,scale,sky,compactBattle
const phone=()=>innerHeight>innerWidth*1.12

// A midnight change only repaints the scenery, never the running game.
const firstSeason=followSeason(async(name,path)=>{
 const seal=document.querySelector('#seal img')
 const letter=document.getElementById('letter')
 letter.classList.remove('stationery')
 const paper=new Image()
 paper.src='skins/'+name+'/stationery.png'
 const stationery=paper.decode().then(()=>{
  if(document.documentElement.dataset.skin!==name)return
  letter.style.setProperty('--stationery','url("'+paper.src+'")')
  letter.classList.add('stationery')
 }).catch(()=>{}) // A missing illustration leaves the readable plain letter.
 garden=original
 seal.src='letter.png'
 canvas.style.backgroundImage=''
 redrawYard()
 if(!path)return stationery
 const yard=new Image(),envelope=new Image()
 yard.src=path+'sky.png'
 envelope.src=path+'letter.png'
 try{await Promise.all([yard.decode(),envelope.decode(),stationery])}
 catch{return}
 if(document.documentElement.dataset.skin!==name)return
 garden=yard
 seal.src=envelope.src
 canvas.style.backgroundImage='url("'+yard.src+'")'
 redrawYard()
})
export const ready=Promise.all([original.decode(),firstSeason])

// Rearrange the view, not the addresses used by saved gardens.
function positions(portrait){
 const order=Array.from({length:28},(_,i)=>i)
 const targets=portrait?[1,9,22,6,17,14]:[1,9,23,3,17,15]
 ;[2,11,25,6,21,15].forEach((slot,i)=>{
  const from=order.indexOf(targets[i]-1)
  ;[order[slot-1],order[from]]=[order[from],order[slot-1]]
 })
 return order
}

function quad(corners,color,stroke){
 c.beginPath()
 corners.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.closePath()
 c.fillStyle=color;c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineWidth=1.3;c.stroke()}
}
// The static yard has no animation loop to repaint a discarded canvas.
canvas.addEventListener('contextrestored',redrawYard)
export function redrawYard(){
 if(!cells.length||!garden.naturalWidth)return
 c.setTransform(scale,0,0,scale,0,0)
 const iw=garden.naturalWidth,ih=garden.naturalHeight
 // The sky is framed independently so wide screens keep a round moon.
 const cut=ih*.355
 const ratio=Math.min(1,Math.max(compactBattle ? .42 : .48,W/H*.62))
 // In portrait, crop the house rather than losing two planting columns to it.
 const iw2=iw*ratio,offset=compactBattle?Math.min(iw*.084,iw-iw2):0
 c.drawImage(garden,offset,0,iw2,cut,0,0,W,sky+1)
 c.drawImage(garden,offset,cut,iw2,ih-cut,0,sky,W,H-sky)
 for(const cell of cells){
  quad(cell.corners,cell.shade?'rgba(0,28,42,.23)':'rgba(137,214,106,.08)')
 }
}
export function render(battleCols=0){
 W=innerWidth;H=innerHeight;scale=Math.min(2,devicePixelRatio)
 canvas.width=W*scale;canvas.height=H*scale
 const portrait=phone(),cols=battleCols||(portrait?4:7),rows=battleCols?4:portrait?7:4
 compactBattle=battleCols>0&&(portrait||W<650)
 const cam=new PerspectiveCamera(34,W/H,.1,200)
 const d=rows*(portrait?3.45:2.25)
 cam.position.set(0,.75*d,.66*d)
 cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const project=(x,y)=>new Vector3(x-cols/2,0,y-rows/2).project(cam)
 const far=project(0,0),near=project(0,rows)
 sky=portrait?Math.max(116,H*.213):H*.35
 const top=sky+H*(portrait?.036:.02)
 const menuHeight=H<=550?67:battleCols?106:92
 const base=H-Math.max(menuHeight,H*(portrait?.092:.12))
 const sx=W*(battleCols ? .421 : .46)/-near.x
 function pt(x,y){
  const p=project(x,y)
  const depth=(far.y-p.y)/(far.y-near.y)
  // Keep the far edge inside the viewport when the house is in the crop.
  const left=compactBattle ? .081-.057*depth : .304-.227*depth
  // Reserve the right edge for an enemy attacking the last column.
  const right=compactBattle ? .926+.004*depth : .996
  const screenX=portrait||compactBattle ? W*(left+(right-left)*x/cols) : W*.511+sx*p.x
  return [screenX,top+(base-top)*depth]
 }
 const order=battleCols?Array.from({length:cols*rows},(_,i)=>i):positions(portrait)
 cells=order.map(index=>{
  const x=index%cols,y=Math.floor(index/cols),[u,v]=pt(x+.5,y+.63)
  const corners=[pt(x,y),pt(x+1,y),pt(x+1,y+1),pt(x,y+1)]
  const w=pt(x+1,y+.63)[0]-pt(x,y+.63)[0],h=corners[2][1]-corners[0][1]
  return {u,v,w,h,corners,shade:(x+y)%2,x,y}
 })
 redrawYard()
 return cells
}

