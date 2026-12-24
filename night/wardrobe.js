import {tracks} from './wardrobe/poses.js'

// x/y locate the point of contact in the rendered cell. Width includes the pom.
const basics=[
 ['cap',20,10,29,-9],['cap',55,34,43,12],['cap',53,9,36,7],
 ['holly',61,12,34,14],['bookmark',60,69,28,-5],['jingle',64,41,28,-12]
]
const twins=[
 ['cap',30,13,29,6],['cap',54,27,43,8],['holly',49,14,20,-15],
 ['holly',45,24,34,12],['bookmark',60,71,29,-4],['jingle',62,39,31,-10]
]
// Same order as pair() in flora.js, independent of graft order.
const grafts=[
 ['cap',52,40,39,10],['cap',52,11,36,7],['holly',54,42,34,-8],
 ['cap',39,13,25,-13],['jingle',65,40,24,12],['cap',59,12,39,8],
 ['holly',47,26,30,-10],['cap',57,39,43,9],['jingle',33,54,26,-12],
 ['cap',42,19,36,6],['cap',57,15,37,7],['jingle',62,41,23,-9],
 ['holly',45,15,34,0],['holly',47,31,34,-8],['jingle',50,62,27,5]
]
const visitors={
 A1:['cap',40,17,34,-12,true], A2:['cap',36,25,30,-10,true],
 B1:['antlers',37,41,40,5], B2:['holly',55,25,23,14],
 C1:['bow',56,23,37,6], C2:['cap',49,20,29,-6,true]
}

const berry='<path fill="#34834d" d="M0 0Q-12-2-15-10L-9-9L-8-15L-1-9L2-15L5-6L14-10L12-4L18-2L12 3Z"/><path stroke="#95c647" fill="none" d="M-9-8L-4-5M5-4L11-7"/><g fill="#e63037" stroke-width="1.4"><circle cx="-4" cy="-1" r="4"/><circle cx="4" cy="-3" r="4"/><circle cy="4" r="4"/></g><path stroke="#ffdeb6" d="M-6-2l1-1M2-4l1-1M-2 3l1-1"/>'
const cap=`
 <g class="fold">
  <path fill="#9e182e" d="M47 23Q17 25 15 61L29 58Q31 48 54 49Z"/>
  <path fill="#e63734" d="M17 51Q20 25 48 21Q78 12 89 51L99 79L20 80Q26 55 42 36Q26 39 17 51Z"/>
  <path fill="#b61b30" stroke="none" d="M43 35Q64 39 71 63L57 50L62 63L26 72Q30 55 43 35M79 38L96 75L72 68Q88 58 79 38"/>
  <path fill="none" stroke="#ff9574" stroke-width="4" d="M27 36Q40 23 60 25M74 32L78 36"/>
  <path fill="none" stroke-width="2" stroke="#781b30" d="M43 36Q51 27 57 28M39 40L34 54M70 47L75 54"/>
  <g class="puff">
   <path fill="#fffae2" d="M4 61Q0 55 7 52Q8 46 16 48Q23 44 26 51Q34 53 30 61Q34 68 25 71Q20 79 13 73Q5 76 5 68Q0 66 4 61Z"/>
   <path fill="#ddbda7" stroke="none" d="M6 64Q19 70 28 57Q32 63 24 68Q18 75 10 69Z"/>
  </g>
 </g>
 <path fill="#fff8df" d="M16 81Q13 69 24 67Q27 61 36 63Q42 58 50 61Q61 57 68 61Q79 58 84 64Q95 62 98 70Q109 72 104 84Q105 94 94 93Q88 96 79 91Q71 93 64 89Q56 93 48 90Q37 96 31 92Q20 98 17 90Z"/>
 <path fill="#e1b99e" stroke="none" d="M19 79Q24 87 31 82Q37 87 48 81Q52 85 64 81Q74 85 81 81Q93 88 102 79Q104 94 93 90Q85 94 78 88Q71 90 64 86Q55 90 48 87Q36 93 31 89Q18 96 19 79"/>
 <g transform="translate(83 73) scale(.8)" stroke-width="2">${berry}</g>`
const bow=`
 <path fill="#b21c33" d="M55 81L21 98L28 83L15 78L53 65M65 81L99 98L92 83L105 78L67 65"/>
 <path fill="#ee343c" d="M60 60Q10 12 13 58L16 73Q15 91 55 72M60 60Q110 12 107 58L104 73Q105 91 65 72"/>
 <path fill="#8b1531" d="M49 65Q22 48 25 68Q25 76 49 65M70 65Q98 46 95 68Q95 77 70 65"/>
 <circle fill="#ffcb52" cx="60" cy="65" r="12"/>
 <path stroke="#ffaba0" fill="none" d="M20 52Q21 35 43 52M76 52Q95 37 100 48"/>`
const holly=`<g transform="translate(60 64) scale(2.85)" stroke-width="1.2">${berry}</g>`
const antlers=`<path fill="none" stroke-width="15" d="M40 83Q15 63 22 27M23 54L9 43M32 70L41 45M80 83Q105 63 98 27M97 54L111 43M88 70L79 45"/><path stroke="#f3bc68" stroke-width="8" fill="none" d="M40 83Q15 63 22 27M23 54L9 43M32 70L41 45M80 83Q105 63 98 27M97 54L111 43M88 70L79 45"/>`
const jingle=bow+`<g class="bell">
 <path d="M60 76v12" stroke-width="5"/>
 <circle cx="60" cy="102" r="17" fill="#ee931c"/>
 <path fill="#ffda55" stroke="none" d="M45 100Q48 83 66 89L73 100Q60 95 45 100"/>
 <path d="M44 103Q60 97 76 103M60 109v10" fill="none"/>
 <circle cx="60" cy="109" r="3" fill="#40132c"/>
 <path d="M51 96l4-4" stroke="#fffbd9" stroke-width="5"/>
</g>`
const bookmark=`<g stroke-width="4">
 <path fill="#a11932" d="M42 6Q56 1 78 6L81 49L43 50Z"/>
 <path fill="#ec3433" d="M42 6Q65 1 77 6L80 38Q61 34 45 40Z"/>
 <path fill="none" stroke="#ffac69" d="M50 10L52 30M70 9L72 29"/>
 <g class="charm">
  <path fill="#d32039" d="M44 39Q62 33 80 38L82 74L62 61L43 76Z"/>
  <path fill="#ffce3d" d="M62 51L71 69L92 72L77 86L81 107L62 97L43 107L47 86L32 72L53 69Z"/>
  <path fill="#e98217" stroke="none" d="M62 81L86 74L74 85L78 102L62 93L46 102Z"/>
  <path fill="#fff7aa" stroke="none" d="M62 58L62 81L39 74L55 72Z"/>
 </g>
</g>`
const parts={cap,bow,holly,antlers,jingle,bookmark}
const anchors={cap:82,antlers:82,bow:65,jingle:65,holly:64,bookmark:6}

function attach([part,x,y,width,tilt,flip]){
 const base=anchors[part]
 return `<b class="trim" aria-hidden="true" style="--ax:${x}%;--ay:${y}%;--aw:${width}%;--tilt:${tilt}deg;--base:${base}%;--facing:${flip?-1:1}"><svg viewBox="0 0 120 100" stroke="#28152a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${parts[part]}</svg></b>`
}
export function plantTrim(kind,graft,id){
 return attach(graft==null?basics[kind%6]:kind===graft?twins[kind]:grafts[id])
}

// Use one discrete animation for the body and its anchor; animated WebP
// backgrounds don't expose their current frame to the DOM.
const sheet=document.createElement('style')
for(const [id,{poses,ms}] of Object.entries(tracks)){
 const keys=poses.map(([x,y],i)=>`${i*100/poses.length}%{background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%;--dx:${x/1.6}%;--dy:${y/1.6}%}`)
 sheet.textContent+='@keyframes stride'+id+'{'+keys.join('')+'}'+
  '.ready-'+id+' .walk-'+id+'{--cycle:var(--stride);--frames:var(--sheet);--frame-size:400% 400%}'
}
document.head.append(sheet)
const loaded=new Set()
const warm=()=>{
 if(document.documentElement.dataset.skin!=='christmas')return
 for(const id of Object.keys(tracks)){
  if(loaded.has(id))continue
  loaded.add(id)
  const img=new Image()
  img.src='wardrobe/'+id+'.webp'
  img.decode().then(()=>document.documentElement.classList.add('ready-'+id)).catch(()=>loaded.delete(id))
 }
}
new MutationObserver(warm).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']})
warm()
export function dressVisitor(node,id){
 const {poses,ms}=tracks[id]
 const stride=document.createElement('b')
 stride.className='stride walk-'+id
 stride.style.setProperty('--step',ms*poses.length/2+'ms')
 stride.style.setProperty('--stride','stride'+id+' '+ms*poses.length+'ms steps(1,end) infinite')
 stride.style.setProperty('--sheet','url("wardrobe/'+id+'.webp")')
 stride.innerHTML=attach(visitors[id])
 node.append(stride)
}
