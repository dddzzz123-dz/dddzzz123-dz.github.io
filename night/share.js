const homepage='https://dddzzz123-dz.github.io/'
const panel=document.getElementById('sharePanel')
const preview=document.getElementById('poster')
const status=document.getElementById('shareStatus')
const manual=document.getElementById('manualLink')
const save=document.getElementById('savePoster')
const send=document.getElementById('sendPoster')
const copy=document.getElementById('copyScore')
let text,file,request=0

async function image(src){
 const img=new Image()
 img.src=src
 await img.decode()
 return img
}

// Read the visible sprite frame from the same atlas as the game, without the HUD.
function sceneLayers(){
 const images=new Map()
 const actors=[...document.querySelectorAll('main.battle .guard,main.battle .bug')]
 return actors.sort((a,b)=>a.style.zIndex-b.style.zIndex).map(actor=>{
  const stride=actor.querySelector('.stride')
  const part=stride&&getComputedStyle(stride).backgroundImage!=='none'
   ? stride : actor.querySelector('.sprite')||actor.querySelector('i')
  const style=getComputedStyle(part)
  const src=style.backgroundImage.match(/^url\(["']?(.+?)["']?\)$/)?.[1]
  if(!images.has(src))images.set(src,image(src))
  const [sx,sy]=style.backgroundSize.split(' ').map(n=>parseFloat(n)/100||1)
  return {img:images.get(src),box:actor.getBoundingClientRect(),flying:actor.matches('.bug.kind1'),sx,sy:sy||1,
   x:parseFloat(style.backgroundPositionX)/100,y:parseFloat(style.backgroundPositionY)/100}
 })
}

async function makePoster(wave,kills){
 const yard=document.getElementById('yard')
 const scale=1110/innerWidth
 const height=Math.round((document.getElementById('belt').getBoundingClientRect().top-4)*scale)
 const canvas=document.createElement('canvas')
 canvas.width=1110;canvas.height=height+300
 const ctx=canvas.getContext('2d')
 ctx.drawImage(yard,0,0,canvas.width,innerHeight*scale)
 const layers=sceneLayers()
 const [code]=await Promise.all([image('play.svg'),...layers.map(l=>l.img)])
 ctx.save()
 ctx.scale(scale,scale)
 for(const {img,box,sx,sy,x,y,flying} of layers){
  const art=await img
  const w=art.naturalWidth/sx,h=art.naturalHeight/sy
  ctx.beginPath()
  ctx.ellipse(box.left+box.width*.5,box.bottom+box.height*(flying ? .34 : -.08),box.width*(flying ? .34 : .4),box.height*.07,0,0,Math.PI*2)
  ctx.fillStyle='#041a2580'
  ctx.fill()
  ctx.drawImage(art,(art.naturalWidth-w)*x,(art.naturalHeight-h)*y,w,h,box.x,box.y,box.width,box.height)
 }
 ctx.restore()
 ctx.translate(0,height)
 ctx.fillStyle='#1b1629';ctx.fillRect(0,0,1110,300)
 ctx.fillStyle='#dca45e';ctx.fillRect(0,0,1110,6)
 ctx.fillStyle='#f8db99'
 ctx.font='bold 34px sans-serif'
 ctx.fillText('波次',60,75);ctx.fillText('击退',410,75)
 ctx.fillStyle='#fff0c5'
 ctx.font='bold 108px Georgia, serif'
 ctx.fillText(String(wave),56,189,310)
 ctx.fillText(String(kills),406,189,380)
 ctx.fillStyle='#e8be80'
 ctx.font='32px monospace'
 ctx.fillText(new URL(homepage).hostname,60,256)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(code,854,42,222,222)
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG'))))
}

export async function shareRun(s){
 const wave=s.wave+1,kills=s.kills,token=++request
 text='我打到了第 '+wave+' 波，击退了 '+kills+' 只。'
 file=null
 manual.hidden=true;save.hidden=true;preview.hidden=true
 send.hidden=!navigator.share;send.disabled=true
 status.textContent='正在生成战绩图…'
 panel.showModal()
 try{
  const blob=await makePoster(wave,kills)
  if(token!==request||!panel.open)return
  const name='score-'+wave+'-'+kills+'.png'
  save.href=URL.createObjectURL(blob);save.download=name
  preview.src=save.href
  preview.alt=text
  preview.hidden=false;save.hidden=false
  status.textContent=''
  if(window.File&&navigator.canShare){
   const png=new File([blob],name,{type:'image/png'})
   if(navigator.canShare({files:[png]}))file=png
  }
 }catch{
  if(token===request)status.textContent=text
 }finally{
  if(token===request)send.disabled=false
 }
}

copy.onclick=async()=>{
 const message=text+' '+homepage
 try{
  await navigator.clipboard.writeText(message)
  status.textContent='战绩和网址已复制'
 }catch{
  manual.value=message;manual.hidden=false
  manual.focus();manual.select()
 }
}
send.onclick=async()=>{
 try{
  await navigator.share(file?{files:[file]}:{title:'我的战绩',text,url:homepage})
 }catch(e){
  if(e.name!=='AbortError')status.textContent='分享未完成，请保存图片或复制战绩'
 }
}
document.getElementById('closeShare').onclick=()=>panel.close()
panel.onclose=()=>{
 request++
 if(save.hasAttribute('href'))URL.revokeObjectURL(save.href)
 save.removeAttribute('href')
 preview.removeAttribute('src')
 file=null
}
