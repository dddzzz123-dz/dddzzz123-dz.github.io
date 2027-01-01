import test from 'node:test'
import assert from 'node:assert/strict'
import {round,plants,machine,figures,canGraft} from '../night/round.js'

function run(game,seconds){
 for(let i=0;i<Math.round(seconds*100);i++)game.tick(.01)
}
function enemy(id,x,kind=0){
 return {id,x,y:1,kind,hp:400,max:400,pace:0,wait:0,action:0,bite:15,slow:0,flash:0}
}
test('the machine never consumes moonlight on an occupied plot',()=>{
 const game=round(7)
 for(const [a,b] of [[machine,0],[2,machine],[machine,machine]]){
  game.s.wave=5
  game.s.mana=180
  assert(game.plant(0,0,a))
  const before=game.s.mana
  assert.equal(canGraft(game.s.units[0],6,b),false)
  assert.equal(game.plant(0,0,b),false)
  assert.equal(game.s.mana,before)
  assert(game.dig(0,0))
 }
 assert(game.plant(0,0,0)&&game.plant(0,0,0))
})
test('ground-only launch, opening, independent walking and six-second cooldown',()=>{
 const cues=[]
 const game=round(7,{gacha:phase=>cues.push(phase)},12),s=game.s
 assert(game.plant(0,1,machine))
 assert.equal(s.mana,125-plants[machine].cost)
 s.bugs.push(enemy(20,3,1))
 run(game,.5)
 assert.equal(s.shots.length,0)
 assert.deepEqual(cues,[])
 s.bugs.push(enemy(21,6))
 run(game,.3)
 assert.equal(s.shots.length,1)
 assert.deepEqual(cues,['turn'])
 run(game,.32)
 assert.equal(s.walkers.length,1)
 assert.deepEqual(cues,['turn','open'])
 const walker=s.walkers[0],x=walker.x
 run(game,.75)
 assert(walker.x>x)
 run(game,4.55)
 assert.equal(s.shots.length,0)
 run(game,.2)
 assert.equal(s.shots.length,1)
 assert.deepEqual(cues,['turn','open','turn'])
 assert.equal(s.bugs[0].hp,400)
})
test('all four rewards trigger on contact, without attacking the same target twice',()=>{
 assert.equal(figures.reduce((total,f)=>total+f.chance,0),100)
 for(const [i,f] of figures.entries()){
  const game=round(7,{},567),s=game.s
  game.plant(0,1,machine)
  game.plant(0,2,0)
  s.units[0].hp=15;s.units[1].hp=1
  for(let n=0;n<4;n++)s.bugs.push(enemy(23+n,2.2+.55*n))
  run(game,.02)
  Object.assign(s.shots[0],{figure:i,power:f.power})
  run(game,3.8)
  for(const [n,b] of s.bugs.entries())assert.equal(b.hp,n<f.hits?400-f.power:400)
  assert.equal(s.units[0].hp,15+(f.heal||0))
  assert.equal(s.units[1].hp,1)
  assert.equal(Math.floor(s.mana),38+(f.mana||0))
  assert.equal(s.walkers.length,0)
 }
})
test('late-wave damage scales but stays capped, with deterministic draws',()=>{
 function launch(seed,wave){
  const game=round(7,{},seed),s=game.s
  s.wave=wave-1
  game.plant(0,1,machine)
  s.bugs.push(enemy(99,6))
  game.tick(.01)
  return s.shots[0]
 }
 const seen=new Set()
 for(let i=0;i<100;i++){
  const seed=Math.imul(i,2654435761)
  const a=launch(seed,1),b=launch(seed,30)
  seen.add(a.figure)
  assert.equal(a.figure,b.figure)
  assert.equal(b.power,1.85*a.power)
 }
 assert.equal(seen.size,4)
})
