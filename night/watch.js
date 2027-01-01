import {round,plants,canGraft,unlockWave,machine,figures} from './round.js?v=crank'
import {gachaFlower} from './gacha.js'
import {walkFigure,openCapsule} from './walk.js'
import {monster,sizes} from './monsters.js?v=stocking'
import {beginMusic,pauseLoop} from './music.js?v=portfolio-20261225'
import {projectile,flight,impact} from './volley.js?v=walk'
import {flower,hybridName} from './flora.js?v=stocking'
import {render,redrawYard} from './view.js?v=seasonal-paper'
import {flit} from './motion.js?v=feedback'
import {chime,hit,bugCall,unlockEffects,loseSound,gacha,stopGacha} from './effects.js?v=crank'
import {$,icons} from '../plots/works.js?v=message'

import {shareRun} from './share.js?v=stocking'
import {reviveReel} from './reel.js?v=gacha-reel'

export function start(back){
 const recordKey='dz-garden-best-wave'
 let best=0
 try{best=Number(localStorage.getItem(recordKey))||0}catch{}
 function remember(){
  if(s.wave+1<=best)return
  best=s.wave+1
  try{localStorage.setItem(recordKey,String(best))}catch{}
 }
 const main=$('main'),panel=$('#combat'),score=$('#score'),choices=$('#choices')
 const cols=7,actors=new Map()
 let model,s,cells,shownCap,digging=false,selected=5,paused=false,raf,last=0
 panel.hidden=false;$('footer').hidden=true;main.className='battle'
 main.ariaLabel='守住后院'
 choices.replaceChildren()
 const message=$('#combatNote'),shovel=$('#shovel')
 shovel.onclick=()=>{
  if(paused)return
  digging=!digging
  message.hidden=true
  updateHUD()
 }
 let timeout
 function note(text){
  message.textContent=text
  message.hidden=false
  clearTimeout(timeout)
  timeout=setTimeout(()=>{message.hidden=true},2200)
 }
 const artwork=(kind,graft)=>kind===machine?gachaFlower:flower(kind,graft)
 for(const kind of [1,5,0,3,4,2,machine]){
  const b=document.createElement('button'),p=plants[kind]
  b.className='wood';b.dataset.kind=kind
  b.ariaLabel=p.name+' · '+p.effect+' · '+p.cost+' 月光'
  b.innerHTML='<i data-lucide="'+p.role+'"></i>'+artwork(kind)+'<small>'+p.cost+'</small>'
  b.onclick=()=>{
   digging=false;selected=kind;chime(kind);updateHUD()
   if(matchMedia('(hover: none)').matches)note(p.name+' · '+p.effect)
  }
  choices.append(b)
 }
 function updateHUD(){
  $('#lives').textContent='♥ '.repeat(Math.max(0,s.lives)).trim()
  $('#lives').ariaLabel='剩余生命 '+s.lives
  const number=s.wave+1
  $('#wave').textContent=(number%5===0?'重甲 · ':'')+'第 '+number+' 波'
  if(shownCap!==s.manaCap){
   const label='月光上限 '+s.manaCap
   $('#mana').title=label
   if(shownCap){
    note(number===unlockWave?'选卡后点已有植物杂交 · '+label:label)
   }
   shownCap=s.manaCap
  }
  if(number>best)remember()
  $('#mana span').textContent=Math.floor(s.mana)
  const wait=Math.max(s.cool,s.cold)
  $('#freeze span').textContent=wait>0?Math.ceil(wait)+'s':''
  $('#freeze').disabled=wait>0
  shovel.setAttribute('aria-pressed',digging)
  main.classList.toggle('digging',digging)
  for(const b of choices.children){
   b.setAttribute('aria-pressed',!digging&&Number(b.dataset.kind)===selected)
   b.classList.toggle('poor',s.mana<plants[b.dataset.kind].cost)
  }
  for(const el of main.querySelectorAll('.plot')){
   const i=Number(el.dataset.i)
   const base=s.units.find(u=>u.x===i%cols&&u.y===Math.floor(i/cols))
   const available=!digging&&base&&canGraft(base,number,selected)
   el.classList.toggle('occupied',!!base)
   el.classList.toggle('merge',!!available)
   el.tabIndex=digging&&!base?-1:0
   if(digging)el.ariaLabel=base?'铲除'+(base.graft==null?plants[base.kind].name:hybridName(base.kind,base.graft)):'取消铲除'
   else el.ariaLabel=available?'杂交成'+hybridName(base.kind,selected):base?'查看植株状态':el.dataset.label
   el.classList.toggle('ready',s.mana>=plants[selected].cost)
  }
 }
 function resize(){
  cells=render(cols)
  main.replaceChildren();actors.clear()
  cells.forEach(({corners,x,y,u,v,h},i)=>{
   const el=document.createElement('button')
   el.className='plot';el.dataset.i=i
   el.dataset.label='种在第 '+(y+1)+' 行第 '+(x+1)+' 格'
   const left=Math.min(...corners.map(p=>p[0])),top=corners[0][1]
   Object.assign(el.style,{width:Math.ceil(Math.max(...corners.map(p=>p[0]))-left)+'px',height:h+'px',left:left+'px',top:top+'px',clipPath:'polygon('+corners.map(([a,b])=>(a-left)+'px '+(b-top)+'px').join(',')+')'})
   el.style.setProperty('--cross',u-left+'px')
   el.onclick=()=>{
    if(paused)return
    const base=s.units.find(p=>p.x===x&&p.y===y)
    if(digging){
     digging=false
     if(model.dig(x,y)){
      flit(u,v-h*.28,base.kind);chime(0);paint()
     }
     updateHUD()
     return
    }
    if(base&&(base.kind===machine||selected===machine))return note('扭蛋花不参与融合')
    if(base&&!canGraft(base,s.wave+1,selected))return note(base.graft!=null?'已融合':'第 '+unlockWave+' 波解锁融合')
    if(!model.plant(x,y,selected))return note(s.mana<plants[selected].cost?'月光不足':'这格被占了')
    if(base){
     const effect=base.kind===selected
      ? ['640 生命 · 对地炮击','每 6 秒产 24 月光','五连发溅射','减速 60% · 3 秒','双倍穿透伤害','双倍射速'][selected]
      : [base.kind,selected].map(k=>['防御','产月光','溅射','减速','穿透','速射'][k]).join(' + ')
     note(hybridName(base.kind,selected)+' · '+effect)
    }
    flit(u,v-h*.36,selected);chime(selected);paint();updateHUD()
   }
   main.append(el)
  })
  paint();updateHUD()
 }
 function reward(el,amount,heal=false){
  const gain=document.createElement('b')
  gain.className='gain'+(heal?' healing':'')
  gain.textContent='+'+amount
  gain.style.left=el.style.left
  gain.style.top=(parseFloat(el.style.top)-parseFloat(el.style.width)*.8)+'px'
  main.append(gain)
  gain.onanimationend=()=>gain.remove()
 }
 function actor(entity,role){
  const {x,y,id,kind}=entity
  const row=cells[y*cols],w=row.w
  let el=actors.get(id)
  if(!el){
   el=document.createElement('div');el.className=role+' kind'+kind
   if(role==='bug'){
    el.append(monster(kind,entity.variant))
    if(entity.variant)el.classList.add('alternate')
   }
   if(role==='shot'&&kind!==machine)el.innerHTML=projectile(entity)
   if(role==='walker'){
    el.walker=entity
    openCapsule(el,figures[entity.figure])
   }
   actors.set(id,el);main.append(el)
  }
  const size=Math.min(w*1.04,row.h*1.12)
  const shot=role==='shot',bug=role==='bug'
  const width=shot&&kind===machine?size*.46:shot?(kind===0?Math.max(22,Math.min(58,size*.45)):Math.max(16,Math.min(37,size*.32))):bug?size*sizes[kind]:size
  el.style.width=width+'px'
  const launch=shot?Math.max(0,1-entity.age*6):0
  const offset=shot&&kind===machine?launch*size*.18:shot?launch*([.3,.21,.43,.42,.32,.42][kind]*size-.2*w):0
  const height=shot?flight(el,entity,size):bug&&kind===1?size*.29:0
  el.style.left=row.u+w*x+offset+'px'
  el.style.top=row.v-height+'px'
  if(role==='walker'){
   el.style.zIndex=13+y*5
   walkFigure(el,entity,figures[entity.figure])
   return
  }
  if(role==='guard'){
   if(!el.firstElementChild||el.graft!==entity.graft){
    el.innerHTML=artwork(kind,entity.graft)
    el.graft=entity.graft
    el.collected=entity.collected
    el.healed=entity.healed
   }
   if(el.healed!==entity.healed){el.healed=entity.healed;reward(el,entity.recovery,true)}
   if(el.collected!==entity.collected){
    el.collected=entity.collected
    if(entity.gain)reward(el,entity.gain)
   }
   el.classList.toggle('firing',entity.kick>.045)
   el.classList.toggle('targetable',canGraft(entity,s.wave+1,selected))
   if(!el.onclick)el.onclick=()=>main.querySelector('.plot[data-i="'+(y*cols+x)+'"]').click()
  }
  if(bug&&entity.hitId!==undefined&&entity.hitId!==el.hitId){
   el.hitId=entity.hitId
   impact(main,row.u+w*x,row.v-height-size*.38,entity.hitKind,size*.8)
  }
  el.style.zIndex=10+y*5+(shot?3:bug?2:1)
  if(!shot){
   el.classList.toggle('hurt',entity.hp<entity.max)
   el.style.setProperty('--hp',100*entity.hp/entity.max+'%')
  }
  if(bug){
   // A biting enemy can straddle the next tile. Route clicks to its living blocker.
   const blocker=actors.get(entity.blocker)
   el.classList.toggle('biting',!!blocker)
   el.onclick=blocker?blocker.onclick:null
   el.classList.toggle('chilled',s.cold>0||entity.slow>0)
   el.classList.toggle('frozen',s.cold>0)
   el.classList.toggle('acting',entity.action>0&&s.cold<=0)
   el.classList.toggle('flash',entity.flash>0)
  }
 }
 function paint(){
  const active=new Set()
  for(const [items,role] of [[s.units,'guard'],[s.bugs,'bug'],[s.shots,'shot'],[s.walkers,'walker']]){
   for(const unit of items){active.add(unit.id);actor(unit,role)}
  }
  for(const [id,el] of actors)if(!active.has(id)){
   if(el.walker){
    if(el.walker.gain)reward(el,el.walker.gain)
    if(el.walker.struck.size)impact(main,parseFloat(el.style.left),parseFloat(el.style.top)-parseFloat(el.style.width)*.4,machine,parseFloat(el.style.width))
   }
   if(el.classList.contains('bug')){
    const x=parseFloat(el.style.left),y=parseFloat(el.style.top)-20
    flit(x,y,0)
    impact(main,x,y,0,parseFloat(el.style.width)*.9)
   }
   el.remove();actors.delete(id)
  }
 }
 let hud=0,background
 function cancelClock(){
  stopGacha()
  cancelAnimationFrame(raf)
  clearInterval(background)
 }
 // Hidden tabs suspend animation frames. Tick without rendering, and never
 // replay a long backlog if the browser also suspends timers.
 function visibility(){
  cancelClock()
  if(paused)return
  last=performance.now();hud=0
  if(document.hidden)background=setInterval(()=>frame(performance.now()),250)
  else raf=requestAnimationFrame(frame)
 }
 function frame(now){
  if(paused)return
  const hidden=document.hidden
  let dt=Math.min(hidden?1.2:.12,(now-last)/1000)
  last=now
  while(dt>0){const step=Math.min(.02,dt);model.tick(step);dt-=step}
  if(hidden&&!s.end){remember();return}
  paint()
  if(now>=hud){updateHUD();hud=now+130}
  if(s.end){stop();loseSound();return}
  raf=requestAnimationFrame(frame)
 }
 function stop(){
  paused=true;digging=false;cancelClock()
  pauseLoop()
  updateHUD()
  score.classList.toggle('lost',!!s.end)
  $('#resultTitle').textContent=s.end?'LOSE':'已暂停'
  $('#resultStats').textContent='第 '+(s.wave+1)+' 波 · 击退 '+s.kills+' 只 · 最高 '+best+' 波'
  $('#resume').hidden=!!s.end
  $('#revive').hidden=!s.end||s.revived
  $('#again').textContent=s.end?'再来一局':'重新开始'
  score.showModal()
 }
 function resume(){
  unlockEffects();beginMusic()
  score.close()
  redrawYard()
  paused=false;visibility()
 }
 function restart(){
  resetReel()
  shownCap=0;digging=false;message.hidden=true
  model=round(cols,{hit,bugCall,gacha});s=model.s;selected=5;resize();resume()
 }
 function key(e){
  if(e.key!=='Escape'||paused)return
  e.preventDefault()
  if(digging){digging=false;updateHUD()}
  else stop()
 }
 $('#freeze').onclick=()=>{if(model.freeze()){chime(1,true);updateHUD();flit(innerWidth/2,innerHeight*.4,3,true)}}
 const resetReel=reviveReel(()=>{
  if(!model.revive())return
  paint();updateHUD();resume();chime(1,true)
 })
 $('#share').onclick=()=>shareRun(s)
 $('#resume').onclick=resume;$('#pause').onclick=stop;$('#again').onclick=restart
 score.oncancel=e=>{e.preventDefault();if(!s.end)resume();else $('#leave').click()}
 function exit(){
  resetReel()
  paused=true;cancelClock()
  $('#sharePanel').close()
  score.close();panel.hidden=true;$('footer').hidden=false;main.className='';main.ariaLabel='作品'
  document.removeEventListener('visibilitychange',visibility)
  document.removeEventListener('keydown',key)
  clearTimeout(timeout);message.hidden=true
  choices.replaceChildren();actors.clear();back()
 }
 $('#leave').onclick=exit
 $('#backGarden').onclick=exit
 document.addEventListener('visibilitychange',visibility)
 document.addEventListener('keydown',key)
 icons();restart()
 return {resize,exit}
}
