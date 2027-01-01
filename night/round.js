// Movement and ranges use tile units, independent of perspective and pixel density.
const crop=12
export const plants=[
 {name:'南瓜屋',effect:'防御 · 双生对地',role:'shield',cost:25,hp:320},
 {name:'奶蛋',effect:`每 6 秒产 ${crop} 月光`,role:'moon',cost:40,power:1,delay:2.4,hp:45,speed:4.5,burst:3},
 {name:'奶蛙',effect:'三连发 · 范围溅射',role:'layers',cost:55,power:5,delay:1.45,hp:55,speed:4.8,burst:3},
 {name:'风铃',effect:'减速 45% · 持续 2 秒',role:'snowflake',cost:30,power:5,delay:1.25,hp:55,speed:4},
 {name:'鸢尾',effect:'整行穿透',role:'move-right',cost:45,power:10,delay:1.17,hp:50,speed:5},
 {name:'仙人掌',effect:'优先对空 · 速射',role:'zap',cost:35,power:6,delay:.5,hp:60,speed:6},
 {name:'扭蛋花',effect:'每 6 秒召唤 · 对地 · 不融合',role:'dice-5',cost:65,delay:6,hp:75}
]
export const machine=6
export const figures=[
 {name:'奶娃',art:'01',chance:45,power:88,speed:1.22,hits:1},
 {name:'心动奶娃',art:'03',chance:25,power:68,speed:1.1,hits:1,heal:40},
 {name:'幸运奶娃',art:'05',chance:20,power:68,speed:1,hits:1,mana:14},
 {name:'发光奶牛',art:'50',chance:10,power:108,speed:1.75,hits:3}
]
export const unlockWave=3
function manaLimit(waveNumber){
 if(waveNumber<3)return 180
 if(waveNumber<6)return 250
 if(waveNumber<11)return 350
 if(waveNumber<16)return 450
 return 500
}
// The stronger attacker supplies the projectile, while both parents supply traits.
function traits(a,b){
 const has=k=>a===k||b===k
 const cannon=a===0&&b===0
 const shot=cannon?0:[2,5,4,3,1].find(has)
 const type=cannon?{power:28,delay:2.8}:plants[shot]
 const duo=b!=null
 const max=plants[a].hp+(duo?plants[b].hp:0)
 const twin=a===b
 const combatPair=duo&&!twin&&!has(0)&&!has(1)
 const multiplier=twin&&a===2 ? 1.35 : twin&&a!==5&&!cannon ? 2 : combatPair ? 1.65 : 1
 return {max,production:has(1)?crop*(twin?2:1):0,shot,slow:has(3)?(twin?3:2):0,pierce:has(4),splash:has(2)||cannon,
  volley:twin&&a===2?5:type?.burst||1,
  power:type?type.power*multiplier:0,
  delay:type?type.delay*(twin&&a===5 ? .5 : has(5)&&shot!==5 ? .72 : 1):0}
}
export function canGraft(unit,wave,selected){
 return unit.kind!==machine&&selected!==machine&&wave>=unlockWave&&unit.graft==null
}
const bugs=[
 {hp:66,speed:.076,damage:15},
 {hp:40,speed:.118,damage:13},
 {hp:210,speed:.057,damage:24}
]
// Art pairs: phone / scissors, express mail / storm, safe / examiner.
function advance(b,s,dt){
 if(s.cold>0)return
 const speed=bugs[b.kind].speed*b.pace*(s.cols-1)*(b.deepSlow>0 ? .4 : b.slow>0 ? .55 : 1)
 b.action=Math.max(0,b.action-dt)
 b.wait=Math.max(0,b.wait-dt)
 if(b.kind===1){
  // Flyers never acquire a ground blocker. A cloud discharges only once.
  if(b.variant&&!b.spent){
   const below=s.units.find(u=>u.y===b.y&&Math.abs(u.x-b.x)<.28)
   if(below){
    below.hp-=12;b.spent=true;b.action=.24
   }
  }
  b.x-=speed*dt
  return
 }
 const front=s.units.find(u=>u.y===b.y&&b.x>=u.x-.1&&b.x-u.x<=.56)
 b.blocker=front?.id
 if(front){
  if(!b.variant){front.hp-=b.bite*dt;return}
  if(b.wait>0)return
  if(b.kind===0){
   // Scissors cut thick skins more effectively, without one-shotting seedlings.
   const shell=front.kind===0||front.graft===0
   front.hp-=b.bite*(shell?1.45:1)
   b.wait=1;b.action=.2
  }else{
   // The examiner's stamp can catch the plant immediately behind a wall.
   front.hp-=b.bite*1.4
   const rear=s.units.find(u=>u.y===b.y&&u.x===front.x-1)
   if(rear)rear.hp-=8
   b.wait=1.45;b.action=.3
  }
  return
 }
 if(b.kind===0&&!b.variant&&!b.spent&&b.x<4.8){
  b.spent=true;b.action=1.6
 }
 // A glance at the phone, then a short catch-up sprint.
 const rush=b.kind===0&&!b.variant&&b.action>0
 b.x-=speed*dt*(rush?(b.action>1?0:1.7):1)
}
// [seconds from start of wave, lane, species]
const opening=[
 [[0,1,0],[6,3,0],[12,0,0],[19,2,0],[23,1,1]],
 [[0,0,0],[1.5,2,0],[4,3,1],[6,1,0],[8,2,1],[10,3,0],[12,0,1],[14,1,0]],
 [[0,2,2],[2,0,1],[4,1,0],[5,3,0],[7,2,0],[9,0,0],[11,3,1],[13,1,2],[15,3,0]]
]
// Keep only one schedule in memory, even on a long run.
function invasion(number,seed){
 if(number<opening.length)return opening[number]
 const elite=(number+1)%5===0
 const count=Math.min(32,11+number)+(elite?4:0)
 const interval=Math.max(.62,1.08-.033*number)
 // Keep each wave's spawn schedule independent of earlier waves.
 let state=(seed+number)>>>0
 function roll(){
  state=(Math.imul(1664525,state)+1013904223)>>>0
  return state/4294967296
 }
 const start=Math.floor(roll()*4)
 return Array.from({length:count},(_,i)=>{
  const lane=(start+i*3+Math.floor(i/4)*number)%4
  const kind=elite&&i%3===0?2:roll()<.26?2:roll()<.48?1:0
  return [i*interval,lane,kind]
 })
}
export function round(cols,events={},seed=Math.floor(Math.random()*4294967296)){
 const s={cols,seed,revived:false,time:0,wave:0,lives:3,mana:125,kills:0,cold:0,cool:0,units:[],bugs:[],shots:[],walkers:[],end:''}
 let clock=-5,index=0,id=0,wave=invasion(0,seed)
 // A separate draw stream keeps enemy schedules and cosmetic randomness independent.
 let drawSeed=(seed^0x45ad173b)>>>0
 function toss(u,target,boost){
  drawSeed=(Math.imul(1664525,drawSeed)+1013904223)>>>0
  let roll=drawSeed/4294967296*100
  const figure=figures.findIndex(f=>(roll-=f.chance)<0)
  const range=Math.min(1.6,Math.max(0,target.x-u.x-1.55))
  s.shots.push({id:id++,kind:machine,figure,origin:u.x,x:u.x,y:u.y,range,age:0,
   power:figures[figure].power*boost})
  u.next=plants[machine].delay
  u.kick=.42
  events.gacha?.('turn')
 }
 function march(w,dt){
  const f=figures[w.figure]
  w.age+=dt
  // The shell opens before the figure steps out. Catch enemies crossing the shell.
  if(w.age<.32)return
  const from=w.x
  w.x+=dt*f.speed
  for(const b of s.bugs){
   if(b.kind===1||b.y!==w.y||b.hp<=0||w.struck.has(b.id))continue
   if(b.x<from-.45||b.x>w.x+.42)continue
   w.struck.add(b.id)
   strike(w,b)
   if(f.heal){
    let ally
    for(const u of s.units){
     if(u.y===w.y&&u.hp<u.max&&(!ally||u.hp/u.max<ally.hp/ally.max))ally=u
    }
    if(ally){
     const amount=Math.min(f.heal,ally.max-ally.hp)
     ally.hp+=amount
     ally.healed=(ally.healed||0)+1
     ally.recovery=Math.ceil(amount)
    }
   }
   if(f.mana){
    const before=Math.floor(s.mana)
    addMana(f.mana)
    w.gain=Math.floor(s.mana)-before
   }
   if(w.struck.size>=f.hits)break
  }
 }
 const appearances=[0,0]
 s.manaCap=manaLimit(1)
 function addMana(amount){
  s.mana=Math.min(s.manaCap,s.mana+amount)
 }
 function plant(x,y,kind){
  const type=plants[kind]
  if(!type||s.end||!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=cols||y<0||y>=4||s.mana<type.cost)return false
  const base=s.units.find(u=>u.x===x&&u.y===y)
  if(base){
   if(!canGraft(base,s.wave+1,kind))return false
   const stats=traits(base.kind,kind)
   base.graft=kind
   base.hp+=stats.max-base.max
   Object.assign(base,stats,{next:0,burst:0})
  }else{
   // Planting under a visitor brings it into contact, including the rear half of the tile.
   for(const b of s.bugs){
    if(b.kind!==1&&b.y===y&&Math.round(b.x)===x)b.x=Math.max(b.x,x+.45)
   }
   const stats=traits(kind)
   s.units.push({id:id++,kind,x,y,...stats,hp:stats.max,next:0,burst:0,kick:0,harvest:0})
  }
  s.mana=Math.max(0,s.mana-type.cost)
  return true
 }
 function dig(x,y){
  if(s.end)return false
  const index=s.units.findIndex(u=>u.x===x&&u.y===y)
  if(index===-1)return false
  const [removed]=s.units.splice(index,1)
  for(const bug of s.bugs)if(bug.blocker===removed.id)bug.blocker=undefined
  return true
 }
 function revive(){
  if(s.end!=='lost'||s.revived)return false
  s.revived=true;s.end='';s.lives=3
  s.mana=Math.max(s.mana,110)
  s.cold=5
  // Keep the wave and its survivors; give the player space to rebuild.
  for(const b of s.bugs)b.x=Math.max(b.x,(cols-1)*.62)
  return true
 }
 function freeze(){
  if(s.end||s.cool>0||s.cold>0)return false
  s.cool=19;s.cold=3.2
  return true
 }
 function tick(dt){
  if(s.end)return
  s.time+=dt;clock+=dt
  s.cold=Math.max(0,s.cold-dt);s.cool=Math.max(0,s.cool-dt)
  addMana(dt)
  if(Math.abs(s.mana-Math.round(s.mana))<1e-8)s.mana=Math.round(s.mana)
  while(index<wave.length&&clock>=wave[index][0]){
   const [,y,kind]=wave[index++],type=bugs[kind]
   const level=Math.max(0,s.wave-2)
   const growth=1+.13*Math.min(6,level)+.06*Math.max(0,level-6)
   // Keep the first twenty waves unchanged by the late airborne escalation.
   const altitude=kind===1?Math.min(10,Math.max(0,s.wave-19)):0
   const hp=Math.round(type.hp*growth*(1+.06*altitude)*((s.wave+1)%5===0&&kind===2?1.24:1))
   events.bugCall?.(kind)
   // Visual rotation must not consume gameplay RNG or depend on projectile IDs.
   const variant=kind===2 ? Number((s.wave+1)%5===0)
    : s.wave>=2+kind ? ++appearances[kind]%2 : 0
   const pace=(1+Math.min(.35,.028*level))*(kind===1&&variant ? .8 : 1+.025*altitude)
   s.bugs.push({id:id++,x:cols-.55,y,kind,variant,hp,max:hp,slow:0,flash:0,pace,action:0,wait:0,bite:type.damage*(1+level*.035)})
  }
  // Fusions grow with the midgame. Enemy strength keeps rising beyond the cap.
  const fusionBoost=1+Math.min(.85,Math.max(0,s.wave-4)*.045)
  for(const u of s.units){
   if(u.production){
    u.harvest+=dt
    if(u.harvest>=6-1e-8){
     u.harvest-=6
     u.collected=(u.collected||0)+1
     const before=Math.floor(s.mana)
     addMana(u.production)
     u.gain=Math.floor(s.mana)-before
    }
   }
   if(u.kind===machine){
    u.kick=Math.max(0,u.kick-dt)
    u.next-=dt
    if(u.next<=0){
     let front
     for(const b of s.bugs){
      if(b.y===u.y&&b.kind!==1&&b.x>=u.x-.1&&(!front||b.x<front.x))front=b
     }
     if(front)toss(u,front,fusionBoost)
    }
    continue
   }
   if(!u.power)continue
   u.kick=Math.max(0,u.kick-dt)
   u.next-=dt
   if(u.next>0)continue
   let enemy
   const antiAir=u.kind===5||u.graft===5
   for(const b of s.bugs){
    if(b.y!==u.y||b.x<u.x-.12||(u.shot===0&&b.kind===1))continue
    if(antiAir&&enemy&&(enemy.kind===1)!==(b.kind===1)){
     if(b.kind===1)enemy=b
    }else if(!enemy||b.x<enemy.x)enemy=b
   }
   if(!enemy&&!u.burst)continue
   const count=u.volley
   const part=u.burst
   u.burst=(part+1)%count
   u.next=u.burst ? .135 : u.delay-(count-1)*.135
   u.kick=.12
   const range=Math.max(.6,(enemy?.x??cols)-u.x)
   s.shots.push({id:id++,x:u.x+.2,y:u.y,origin:u.x,kind:u.shot,part,count,age:0,
    slow:u.slow,pierce:u.pierce,splash:u.splash,power:u.power*(u.graft==null?1:fusionBoost),
    range,struck:new Set(),target:u.shot===0?enemy:null,air:antiAir&&enemy?.kind===1})
  }
  for(const p of s.shots){
   const from=p.x
   p.age+=dt
   if(p.kind===machine){
    p.progress=Math.min(1,p.age/.55)
    p.x=p.origin+p.progress*p.range
    if(p.progress===1){
     p.hit=true
     events.gacha?.('open')
     s.walkers.push({id:id++,kind:machine,figure:p.figure,x:p.x,y:p.y,age:0,power:p.power,struck:new Set()})
    }
    continue
   }
   if(p.target){
    // A minimum flight time keeps the arc visible even at point-blank range.
    p.progress=Math.min(1,p.age/(.48+.075*p.range))
    p.x=p.origin+(p.target.x-p.origin)*p.progress
    if(p.progress<1)continue
    p.hit=true
    for(const b of s.bugs){
     if(b.kind!==1&&b.y===p.y&&b.hp>0&&Math.abs(b.x-p.x)<=1.32)strike(p,b)
    }
    continue
   }
   p.x+=dt*plants[p.kind].speed
   // A piercing nib may touch the same target over several frames.
   for(const target of s.bugs){
    if(p.air&&target.kind!==1)continue
    if(target.hp<=0||target.y!==p.y||p.struck.has(target.id)||target.x<from-.32||target.x>p.x+.26)continue
    for(const b of s.bugs){
     if(b!==target&&(!p.splash||b.y!==p.y||Math.abs(b.x-target.x)>1.32))continue
     if(b.hp<=0||p.struck.has(b.id))continue
     p.struck.add(b.id)
     strike(p,b)
    }
    if(!p.pierce){p.hit=true;break}
   }
  }
  s.shots=s.shots.filter(p=>!p.hit&&p.x<cols)
  for(const w of s.walkers)march(w,dt)
  s.walkers=s.walkers.filter(w=>w.x<cols&&w.struck.size<figures[w.figure].hits)
  for(const b of s.bugs){
   if(b.hp<=0){s.kills++;addMana(2);continue}
   b.flash-=dt;b.slow-=dt
   if(b.deepSlow>0)b.deepSlow-=dt
   advance(b,s,dt)
   if(b.x<-.4){b.passed=true;s.lives=Math.max(0,s.lives-1)}
  }
  s.bugs=s.bugs.filter(b=>b.hp>0&&!b.passed)
  s.units=s.units.filter(u=>u.hp>0)
  if(s.lives<=0)s.end='lost'
  else if(index===wave.length&&!s.bugs.length){
   s.wave++;wave=invasion(s.wave,seed);clock=-4;index=0;s.shots=[];s.walkers=[]
   s.manaCap=manaLimit(s.wave+1)
   addMana(18)
   for(const u of s.units)if(u.graft!=null)u.hp=Math.min(u.max,u.hp+u.max*.12)
   if(s.wave%5===0)s.lives=Math.min(3,s.lives+1)
  }
 }
 function strike(p,b){
  const armored=b.kind===2&&!b.variant&&p.kind===0
  b.hp-=p.power*(armored ? .65 : 1);b.flash=.12;b.hitKind=p.kind;b.hitId=p.id
  events.hit?.(p.kind,b.kind,b.hp<=0)
  if(p.slow){
   b.slow=Math.max(b.slow,p.slow)
   if(p.slow===3)b.deepSlow=3
  }
 }
 tick(0)
 return {s,tick,plant,dig,freeze,revive}
}
