const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const tabs=Array.from(document.querySelectorAll<HTMLAnchorElement>('.bar a')).slice(1)
const panels=Array.from(document.querySelectorAll<HTMLElement>('.sheet')).sort((a,b)=>Number(a.dataset.index)-Number(b.dataset.index))
const bar=document.querySelector<HTMLElement>('.bar')
const marker=document.createElement('span')
marker.className='marker'
let active=panels.findIndex(p=>!p.hidden)
let incoming=-1,offset=0,frame=0
const wrap=(n:number)=>(n+panels.length)%panels.length
function indicate(from:number,to=from,t=0){
 const a=tabs[from],b=tabs[to]
 const left=a.offsetLeft+(b.offsetLeft-a.offsetLeft)*t
 const width=a.offsetWidth+(b.offsetWidth-a.offsetWidth)*t
 marker.style.width=width+'px'
 marker.style.transform='translate3d('+left+'px,0,0)'
}
function stage(n:number){
 if(incoming===n)return
 if(incoming>=0)panels[incoming].remove()
 incoming=n
 const target=panels[n]
 target.hidden=false
 target.inert=true
 target.classList.add('incoming')
 target.style.top=bar!.offsetHeight+'px'
 panels[active].classList.add('moving')
 document.body.append(target)
}
function move(x:number){
 const dir=x<0?1:-1
 stage(wrap(active+dir))
 offset=x
 panels[active].style.transform='translate3d('+x+'px,0,0)'
 panels[incoming].style.transform='translate3d('+(x+dir*innerWidth)+'px,0,0)'
 indicate(active,incoming,Math.abs(x)/innerWidth)
}
function finish(n:number,push:boolean,top=0){
 cancelAnimationFrame(frame)
 frame=0
 offset=0
 for(const index of [active,incoming]){
  if(index<0)continue
  const sheet=panels[index]
  sheet.classList.remove('moving','incoming')
  sheet.style.removeProperty('transform')
  sheet.style.removeProperty('top')
  sheet.inert=false
  if(index!==n)sheet.remove()
 }
 incoming=-1
 if(n===active)return
 if(push){
  history.replaceState({...history.state,position:scrollY},'')
  history.pushState({position:0},'',tabs[n].href)
 }
 active=n
 const sheet=panels[n]
 sheet.hidden=false
 if(!sheet.isConnected)document.body.append(sheet)
 document.body.dataset.business=String(n)
 const desc=sheet.dataset.description!
 for(const node of document.querySelectorAll('meta[name="description"],meta[property="og:description"]'))node.setAttribute('content',desc)
 document.title=sheet.querySelector('h1')!.textContent+' — Zorza, Prostki'
 tabs.forEach((tab,i)=>i===n?tab.setAttribute('aria-current','page'):tab.removeAttribute('aria-current'))
 document.querySelector('meta[property="og:title"]')?.setAttribute('content',document.title)
 indicate(n)
 scrollTo({top:0,behavior:'instant'})
 sheet.dispatchEvent(new Event('activate'))
 if(top)scrollTo({top,behavior:'instant'})
 const heading=sheet.querySelector('h1')!
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
}
function settle(n:number,velocity=0){
 const start=offset
 const goal=n===active?0:(wrap(active+1)===n?-innerWidth:innerWidth)
 const time=performance.now()
 const duration=Math.max(125,Math.min(310,Math.abs(goal-start)/(1.1+Math.abs(velocity)*.6)))
 if(reduced.matches||start===goal){finish(n,true);return}
 function tick(now:number){
  const t=Math.min(1,Math.max(0,(now-time)/duration))
  if(t===1){finish(n,true);return}
  const x=start+(goal-start)*(1-(1-t)**3)
  if(x)move(x)
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function init(){
 if(!bar)return
 bar.append(marker)
 panels.forEach((panel,i)=>{
  if(i!==active)panel.remove()
  panel.querySelectorAll<HTMLImageElement>('.panorama img').forEach(img=>img.loading='eager')
 })
 indicate(active)
 document.fonts.ready.then(()=>indicate(active))
 addEventListener('resize',()=>indicate(active))
 addEventListener('popstate',e=>{
  const n=tabs.findIndex(a=>a.pathname===location.pathname)
  if(n>=0&&n!==active)finish(n,false,e.state?.position||0)
 })
 document.addEventListener('click',e=>{
  const a=(e.target as Element).closest<HTMLAnchorElement>('a[href]')
  if(!a||a.target||a.download||e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
  const n=tabs.findIndex(tab=>tab.href===a.href)
  if(n<0)return
  e.preventDefault()
  if(frame)return
  if(n===active)scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
  else settle(n)
 })
}
if(document.readyState==='complete')init()
else document.addEventListener('DOMContentLoaded',init,{once:true})

let drag:{x:number,y:number,last:number,time:number,velocity:number,local:Element|null,locked:boolean}|null=null
function cancel(){
 if(drag?.local)drag.local.dispatchEvent(new CustomEvent('pan',{detail:0}))
 drag=null
 if(offset)settle(active)
}
document.addEventListener('touchstart',e=>{
 if(drag)cancel()
 const p=e.touches[0],target=e.target as Element
 if(frame||e.touches.length!==1||p.clientX<22||p.clientX>innerWidth-22||target.closest('dialog,form,input,select,textarea,button:not(.enlarge),[contenteditable]'))return
 const local=target.closest('.stage,.track,.folio')
 if(!local&&!bar)return
 drag={x:p.clientX,y:p.clientY,last:p.clientX,time:e.timeStamp,velocity:0,local,locked:false}
},{passive:true})
document.addEventListener('touchmove',e=>{
 if(!drag)return
 const p=e.touches[0],dx=p.clientX-drag.x,dy=p.clientY-drag.y
 if(!drag.locked){
  if(Math.hypot(dx,dy)<8)return
  if(Math.abs(dx)<Math.abs(dy)*1.4){cancel();return}
  drag.locked=true
 }
 if(e.cancelable)e.preventDefault()
 drag.velocity=.65*((p.clientX-drag.last)/Math.max(8,e.timeStamp-drag.time))+.35*drag.velocity
 drag.last=p.clientX
 drag.time=e.timeStamp
 if(reduced.matches)return
 if(drag.local)drag.local.dispatchEvent(new CustomEvent('pan',{detail:dx}))
 else move(dx)
},{passive:false})
document.addEventListener('touchcancel',cancel)
document.addEventListener('touchend',e=>{
 if(!drag)return
 const {locked,x,velocity,time,local}=drag
 const dx=e.changedTouches[0].clientX-x
 const speed=e.timeStamp-time<100?velocity:0
 if(!locked){cancel();return}
 if(e.cancelable)e.preventDefault()
 const distance=Math.abs(dx)
 const flick=distance>32&&Math.sign(dx)*speed>.45
 if(!flick&&(distance<Math.min(innerWidth*.20,115)||Math.sign(dx)*speed<-.35)){cancel();return}
 drag=null
 const dir=dx<0?1:-1
 if(local){
  if(local.matches('.stage'))local.dispatchEvent(new CustomEvent('step',{detail:dir}))
  else local.closest('.viewer,.folio')?.querySelectorAll('button')[dir>0?1:0]?.click()
 }else settle(wrap(active+dir),speed)
},{passive:false})
