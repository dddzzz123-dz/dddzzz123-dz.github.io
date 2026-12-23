import {projects} from './projects.js?v=harvest'
export const $=s=>document.querySelector(s)
export const icons=()=>window.lucide.createIcons()
export const ico=name=>'<i data-lucide="'+name+'"></i>'
export const categories=[...new Set(projects.map(p=>p.category||'其他'))]
const list=$('#list'),viewer=$('#viewer'),stage=$('#stage'),tabs=$('#tabs'),ext=$('#external'),info=$('#info'),aside=$('aside')
const parts=p=>p.items||[p]
let timer
export function notice(msg){
 const out=$('output')
 clearTimeout(timer)
 ;(list.open?list:document.body).append(out);out.textContent=msg;out.hidden=false
 timer=setTimeout(()=>out.hidden=true,2200)
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);notice('已复制')}
 catch{window.prompt('复制',value)}
}
function line(name,link,action,desc){
 const row=document.createElement('div'),button=document.createElement(link?'a':'button'),text=document.createElement('div')
 row.className='entry'
 if(link){button.target='_blank';button.href=link;button.rel='noopener'}
 else button.onclick=action
 text.textContent=name
 if(desc){const small=document.createElement('small');small.textContent=desc;text.append(small)}
 button.append(text);button.insertAdjacentHTML('beforeend',ico('arrow-up-right'));row.append(button)
 return row
}
export function catalog(single,category){
 const rows=$('#rows')
 rows.replaceChildren()
 $('#listTitle').textContent=single?single.title:category||'全部作品'
 for(const cat of categories){
  const works=projects.filter(p=>(p.category||'其他')===cat&&(!single||p===single)&&(!category||cat===category))
  if(!works.length)continue
  if(!single&&!category){
   const heading=document.createElement('h3');heading.textContent=cat;rows.append(heading)
  }
  for(const p of works){
   const items=parts(p)
   if(!single&&items.length>1&&p.title!==cat){
    const h=document.createElement('h4');h.textContent=p.title;rows.append(h)
   }
   if(single&&p.story){const story=document.createElement('p');story.textContent=p.story;rows.append(story)}
   for(const item of items){
    const row=line(item.title,item.external||!p.items?item.url:null,()=>openWork(p,item),item.desc)
    if(item.zip)row.insertAdjacentHTML('beforeend','<a class="action" title="下载 ZIP" aria-label="下载 ZIP" href="'+item.zip+'">'+ico('download')+'</a>')
    if(item.copy){
     const b=document.createElement('button');b.className='action';b.title='复制给 Agent';b.setAttribute('aria-label',b.title)
     b.innerHTML=ico('copy');b.onclick=()=>copy('请从 '+item.url+' 获取租房 Skill，并阅读 SKILL.md。')
     row.append(b)
    }
    rows.append(row)
   }
  }
 }
 icons();list.showModal();list.scrollTop=0
}
function note(on){
 info.setAttribute('aria-expanded',on);aside.hidden=!on
}
export function openWork(p,item=parts(p)[0]){
 if(parts(p).every(i=>i.external))return catalog(p)
 if(!p.items){window.open(item.url,'_blank','noopener');return}
 const url=new URL(item.url,document.baseURI)
 ext.href=url.href;tabs.replaceChildren()
 for(const it of parts(p)){
  const b=document.createElement(it.external?'a':'button')
  b.textContent=it.title
  if(it.external){b.target='_blank';b.rel='noopener';b.href=it.url;b.insertAdjacentHTML('beforeend',ico('arrow-up-right'))}
  else{b.setAttribute('aria-pressed',it===item);b.onclick=()=>{if(it!==item)openWork(p,it)}}
  tabs.append(b)
 }
 note(false);info.hidden=!p.story;aside.textContent=p.story||''
 const frame=document.createElement('iframe')
 stage.setAttribute('aria-busy','true')
 frame.onload=()=>{if(frame.parentNode===stage)stage.removeAttribute('aria-busy')}
 frame.src=url.href;frame.title=item.title;frame.allowFullscreen=true
 stage.replaceChildren(frame)
 if(!viewer.open)viewer.showModal()
 tabs.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 icons()
}
info.onclick=()=>note(aside.hidden)
viewer.onclose=()=>stage.replaceChildren()
$('#catalog').onclick=()=>catalog()
$('#mail').onclick=()=>copy('daisyblue6600@gmail.com')
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
for(const panel of [list,viewer]){
 const expand=panel.querySelector('[data-expand]')
 function setExpanded(on){
  panel.classList.toggle('expanded',on)
  expand.title=expand.ariaLabel=on?'还原侧栏':'全屏'
 }
 expand.onclick=()=>setExpanded(!panel.classList.contains('expanded'))
 panel.addEventListener('close',()=>setExpanded(false))
 panel.addEventListener('click',e=>{
  if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()
 })
}
