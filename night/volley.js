// Square silhouettes with heavy outlines stay legible on the smaller lanes.
const pip=[
 '<path fill="#1f1424" d="M24 10C20 15 13 20 13 26Q15 34 23 29L20 35H28L25 29Q34 34 35 26C35 20 28 15 24 10Z"/>',
 '<path fill="#d92935" d="M24 35Q6 20 16 14Q21 11 24 17Q29 10 34 15Q41 21 24 35"/>',
 '<path fill="#e13428" d="M24 10L34 23L24 36L14 23Z"/>'
]
const orb='<path fill="#ff7221" d="M6 29Q11 27 14 20L10 17Q19 18 21 6Q38 12 33 20L39 16Q47 38 26 42Q10 44 6 29Z"/><path stroke="none" fill="#fff596" d="M17 31Q24 28 25 19Q37 33 27 37Q17 40 17 31"/>'
const moon='<path fill="#ffe367" d="M34 6A20 20 0 1 0 39 37Q10 35 34 6Z"/><path fill="#fffbd2" d="M34 11L37 19L45 22L37 25L34 33L31 25L23 22L31 19Z"/>'
const star='<path fill="#fff089" d="M24 3L30 16L45 18L34 29L37 44L24 36L11 44L14 29L3 18L18 16Z"/>'
const bell='<path stroke="#052742" stroke-width="9" fill="none" d="M26 5Q48 24 26 43M15 12Q29 24 15 36"/><path stroke="#83fcff" stroke-width="5" fill="none" d="M26 5Q48 24 26 43M15 12Q29 24 15 36"/><circle cx="8" cy="24" r="5" fill="#ffde68"/>'
const quill='<path fill="#be83ff" d="M3 9Q20 6 32 21L29 22L36 29Q16 34 7 23L13 22Z"/><path fill="#fff3b9" d="M31 24L45 33L29 31Z"/><path d="M9 14L32 27" stroke="#563675"/>'
const wrench='<path fill="#d4e4de" d="M32 3L27 13L35 20L44 13Q46 29 30 27L16 42Q5 47 4 34L21 18Q18 5 32 3Z"/><circle cx="11" cy="36" r="3" fill="#f3ad32"/>'
const colors=['#ff9948','#ffe484','#ff584c','#74faff','#cc88ff','#dafdea']
export function projectile(p){
 const card='<rect x="8" y="3" width="32" height="42" rx="4" fill="#fff4cb"/><g stroke="none">'+pip[p.part%pip.length]+'</g>'
 const glyph=[orb,p.part?star:moon,card,bell,quill,wrench][p.kind]
 return '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#23162c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+glyph+'</svg>'
}

export function flight(el,p,size){
 const t=Math.min(1,(p.x-p.origin)/p.range),arc=4*t*(1-t)
 const {kind:k,part}=p
 const start=[.45,.31,.68,.46,.53,.52][k]
 let height=start*(1-t)+.38*t
 if(k===0)height+=arc*.55
 if(k===1)height+=[.17,-.09,.03][part]*Math.sin(t*Math.PI*2)
 if(k===2)height+=arc*(((p.count??3)-1)/2-part)*.16
 const angle=[p.age*440,part?p.age*245:-12,(part-((p.count??3)-1)/2)*23+Math.sin(p.age*8)*18,0,-26,p.age*700][k]
 el.style.setProperty('--trail',colors[k])
 el.style.setProperty('--spin',angle+'deg')
 return size*height
}

export function impact(stage,x,y,kind,size){
 const burst=document.createElement('div')
 burst.className='impact'
 Object.assign(burst.style,{left:x+'px',top:y+'px',width:size+'px',color:colors[kind]})
 for(let n=0;n<6;n++){
  const spark=document.createElement('i')
  spark.style.rotate=(n*60+15)+'deg'
  burst.append(spark)
 }
 stage.append(burst)
 setTimeout(()=>burst.remove(),280)
}
