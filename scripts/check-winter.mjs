// Run with Node 22+ from the repository. No browser or production test hooks.
import assert from 'node:assert/strict'
import {round} from '../night/round.js'
import {seasonAt} from '../night/season.js'

for(const [date,expected] of [
 ['2026-12-23T15:59:59Z','classic'],['2026-12-23T16:00:00Z','christmas'],
 ['2026-12-30T15:59:59Z','christmas'],['2026-12-30T16:00:00Z','newyear'],
 ['2027-01-03T15:59:59Z','newyear'],['2027-01-03T16:00:00Z','classic']
])assert.equal(seasonAt(Date.parse(date)),expected,date)

// A flyer cannot be pinned, even by planting or grafting underneath it.
for(const variant of [0,1]){
 const {s,tick,plant,freeze}=round(7,{},7)
 s.wave=2
 const fly={id:100,kind:1,variant,x:2.2,y:0,hp:40,pace:1,action:0,wait:0,flash:0,slow:0}
 s.bugs.push(fly)
 assert(plant(2,0,0)&&plant(2,0,0))
 assert.equal(fly.x,2.2)
 assert(freeze())
 tick(.02)
 assert.equal(fly.x,2.2)
 s.cold=0
 for(let n=0;n<70;n++)tick(.02)
 assert(fly.x<2&&!fly.blocker)
 assert.equal(s.units[0].hp,variant?628:640)
 assert.equal(fly.hp,40)
}

// Start with normal resources. No freeze, revive, or plant replacement after setup.
function simulate(seed,mode){
 const {s,plant,dig,tick}=round(7,{},seed)
 const order=[1,3,0,2]
 const plan=[[0,1,1]]
 for(const [x,k] of [[1,5],[0,1],[2,0]])for(const y of order)plan.push([x,y,k])
 let ready=false
 function buy(){
  if(ready)return
  if((mode==='walls'||mode==='turrets')&&s.wave>=2){
   const turrets=mode==='turrets'
   if(turrets){
    const cactus=s.units.find(u=>u.x===1&&u.graft==null)
    if(cactus){plant(1,cactus.y,5);return}
   }
   for(let x=turrets?2:1;x<=6;x++)for(const y of order){
    const u=s.units.find(t=>t.x===x&&t.y===y)
    if(u?.graft!=null)continue
    if(u?.kind===5){
     if(s.mana<50)return
     dig(x,y)
    }
    plant(x,y,0)
    return
   }
   return
  }
  // Convert the income column into piercing splash once reserves allow.
  if(s.wave>=7&&s.units.length===12&&s.mana>=100){
   const source=s.units.find(u=>u.kind===1)
   if(source){
    dig(source.x,source.y)
    plant(source.x,source.y,4)
    plant(source.x,source.y,2)
   }
  }
  const next=plan.find(([x,y])=>!s.units.some(u=>u.x===x&&u.y===y))
  const graft=plan.find(([x,y])=>x!==0&&s.units.some(u=>u.x===x&&u.y===y&&u.graft==null))
  if(next)plant(...next)
  else if(graft)plant(graft[0],graft[1],graft[0]===1?(mode==='slow'?3:2):0)
  else ready=s.units.every(u=>u.graft!=null)
 }
 for(let i=0;i<60000&&!s.end&&s.wave<30;i++){
  tick(.02)
  if(i%25===0)buy()
 }
 return s.wave
}
for(const mode of ['walls','turrets','mixed','slow']){
 const scores=Array.from({length:16},(_,i)=>simulate((i*392387223+7)>>>0,mode))
 console.log(mode,'waves cleared:',scores.join(','),'20+:',scores.filter(n=>n>=20).length,'25+:',scores.filter(n=>n>=25).length)
 if(mode==='walls')assert(scores.every(n=>n<20))
 else assert(scores.every(n=>n>=20))
}
