import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
function setupMotion(){
 document.body.classList.add('playing')
 const pinned=(trigger:Element|string)=>({trigger,start:'top top',end:'bottom bottom',scrub:.24,invalidateOnRefresh:true})
 const intro=gsap.timeline({scrollTrigger:pinned('#stol')})
 intro.to('.house',{scale:1.2,ease:'none',duration:1},0)
 intro.to('.brand',{yPercent:-55,opacity:0,duration:.7},0)
 const film=gsap.timeline({scrollTrigger:pinned('#album')})
 film.fromTo('.loaf',{attr:{d:'M10 140 Q100 60 190 140 Q100 152 10 140Z'}},{attr:{d:'M10 140 Q100 -48 190 140 Q100 152 10 140Z'},duration:1})
 .from('.scores',{opacity:0,y:-10,duration:.35},.6)
 .from('.rays',{opacity:0,scale:.4,transformOrigin:'50% 100%',duration:.45},.95)
 .to('.scores',{opacity:0,duration:.35},1.3)
 .from('.reveal',{yPercent:30,opacity:0,duration:.9},1.35)
 .from('.verse',{opacity:0,duration:.65},1.9)
 albums.forEach(album=>album.mount())
 const triptych=gsap.timeline({scrollTrigger:{trigger:'.triptych',start:'top 85%',end:'bottom 20%',scrub:.35}})
 document.querySelectorAll('.triptych a').forEach((item,i)=>{
  const frames=item.querySelectorAll('.exposure')
  triptych.to(frames[1],{opacity:1,duration:.17},.1+i*.055)
  triptych.to(frames[2],{opacity:1,duration:.17},.64+i*.055)
 })
 return ()=>{albums.forEach(a=>a.clear());document.body.classList.remove('playing')}
}
const rail=document.querySelector('.rail')!
let previous=0
addEventListener('scroll',()=>{
 if(Math.abs(scrollY-previous)<6)return
 rail.classList.toggle('away',scrollY>previous&&scrollY>innerHeight*.6)
 previous=scrollY
},{passive:true})

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const tour=document.querySelector<HTMLButtonElement>('#tour')!
const requested=new URLSearchParams(location.search).get('tour')==='1'
let context:gsap.Context|undefined
let frame=0
let elapsed=0
let active=false
const enable=()=>{
 if(!context) context=gsap.context(setupMotion)
 ScrollTrigger.refresh()
}
function stop(){
 cancelAnimationFrame(frame)
 active=false
 elapsed=0
 tour.style.removeProperty('--progress')
 tour.textContent='▶︎ Odtwórz pokaz'
 tour.classList.remove('running')
 updateVisibility()
}
function updateVisibility(){
 tour.hidden=!active && scrollY>innerHeight*.35
}
const chapters=Array.from(document.querySelectorAll<HTMLElement>('.chapter'))
const albums=chapters.map((section,chapter)=>{
 const frames=Array.from(section.querySelectorAll<HTMLElement>('.frame'))
 const spread=section.querySelector<HTMLElement>('.spread')!
 const dots=section.querySelectorAll('button')
 const count=frames.length
 let index=-1
 const travel=()=>section.offsetHeight-spread.offsetHeight
 function caption(n:number){
  if(n===index)return
  index=n
  dots.forEach((b,k)=>b.setAttribute('aria-current',String(n===k)))
  frames.forEach((f,i)=>f.setAttribute('aria-hidden',String(i!==index)))
  section.querySelector('.legend span')!.textContent=(index+1)+' / '+count+' · '+frames[index].dataset.label
 }
 function render(value:number){
  const pos=Math.min(count-1,Math.max(0,value))
  caption(Math.round(pos))
  frames.forEach((f,i)=>{
   const d=i-pos,side=chapter===1?-1:1
   const t=Math.min(1,Math.abs(d))
   const u=t*t*(3-2*t)
   const drift=Math.max(0,Math.abs(d)-1)
   const outgoing=d<0
   const x=side*(outgoing?-1:1)*(u*18+drift*36+Math.sin(t*Math.PI)**2*39)
   const y=(outgoing?-1:1)*(u*7+drift*62)
   f.style.transform='translate3d('+x+'%,'+y+'%,0) rotate('+(outgoing?-1:1)*side*(6*u+drift*10)+'deg) scale('+(1-u*.18)+')'
   f.style.zIndex=String(Math.round(1000-Math.abs(d)*100))
   f.style.opacity=String(Math.max(0,1-drift*1.6))
  })
 }
 function mount(){
  const measure=()=>section.style.setProperty('--spread',spread.offsetHeight+'px')
  measure()
  render(0)
  ScrollTrigger.create({onRefreshInit:measure,trigger:section,start:'top top',end:()=>'+='+travel(),
   onUpdate:self=>render(self.progress*(count-1))})
 }
 caption(0)
 function select(n:number){
  if(!document.body.classList.contains('playing')){caption(n);return}
  scrollTo({top:section.offsetTop+travel()*n/(count-1),behavior:'instant'})
  render(n)
 }
 dots.forEach((btn,n)=>btn.onclick=()=>select(n))
 section.addEventListener('step',e=>select((index+(e as CustomEvent).detail+count)%count))
 function clear(){frames.forEach(f=>f.removeAttribute('style'))}
 return {mount,travel,clear}
})
const duration=179
// Each arrival is followed by a still interval for reading.
function itinerary(){
 const center=(el:HTMLElement)=>el.offsetTop+(el.offsetHeight-innerHeight)/2
 const film=document.querySelector<HTMLElement>('#album')!
 const end=document.documentElement.scrollHeight-innerHeight
 const points=[[0,0],[5,0],[11,film.offsetTop+film.offsetHeight-film.firstElementChild!.clientHeight],[15,film.offsetTop+film.offsetHeight-film.firstElementChild!.clientHeight]]
 chapters.forEach((el,i)=>{
  for(let j=0;j<9;j++){
   const travel=albums[i].travel()
   // On short screens allow the spread to reach its sticky position before holding.
   const inset=Math.max(0,el.offsetHeight-travel-innerHeight)
   const y=el.offsetTop+Math.max(inset,travel*j/8)
   const time=17+i*41+j*4.5
   points.push([time,y],[time+3.1,y])
  }
 })
 ;['.triptych','#table','.guestbook','#dojazd','#kontakt'].forEach((id,i)=>{
  const y=center(document.querySelector<HTMLElement>(id)!)
  points.push([140+i*7,y],[145+i*7,y])
 })
 points.push([176,end],[duration,end])
 return points
}
// Late font and image loads can move several stops after playback starts.
let layoutVersion=0
const layoutObserver=new ResizeObserver(()=>layoutVersion++)
layoutObserver.observe(document.body)
chapters.forEach(el=>layoutObserver.observe(el))
window.addEventListener('resize',()=>layoutVersion++)
function play(){
 if(!active){
  active=true
  enable()
  document.querySelectorAll('img').forEach(img=>img.loading='eager')
  tour.classList.add('running')
  tour.hidden=false
 }
 tour.textContent='Pauza'
 let version=layoutVersion
 let points=itinerary()
 const start=performance.now()-elapsed
 function tick(now:number){
  if(version!==layoutVersion){
   points=itinerary()
   version=layoutVersion
  }
  elapsed=now-start
  const sec=Math.min(elapsed/1000,duration)
  const k=Math.max(1,points.findIndex(([t])=>t>=sec))
  const [a,from]=points[k-1], [b,to]=points[k]
  const u=(sec-a)/(b-a)
  tour.style.setProperty('--progress',String(sec/duration))
  const top=sec>=176?document.documentElement.scrollHeight-innerHeight:from+(to-from)*u*u*(3-2*u)
  scrollTo({top,behavior:'instant'})
  if(sec>=duration){stop();return}
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function pause(){
 cancelAnimationFrame(frame)
 frame=0
 tour.textContent='▶︎ Wznów'
}
tour.onclick=()=>frame?pause():play()
for(const event of ['wheel','touchstart','pointerdown','keydown']){
 window.addEventListener(event,e=>{
  if(!active)return
  if(e instanceof KeyboardEvent){
   if(!['Escape','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Tab'].includes(e.key))return
   if(e.key===' '&&e.target===tour)return
  }else if(event!=='wheel'&&tour.contains(e.target as Node))return
  stop()
 },{passive:true})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame)pause()})
addEventListener('scroll',updateVisibility,{passive:true})
reduced.onchange=()=>{
 stop()
 context?.revert()
 context=undefined
 if(!reduced.matches)enable()
}
if(!reduced.matches)enable()
updateVisibility()
function startRequestedTour(){
 if(!requested||reduced.matches||location.hash||active)return
 history.scrollRestoration='manual'
 play()
}

const screening=document.querySelector<HTMLDialogElement>('#screening')
if(screening && !screening.dataset.ready){
 screening.addEventListener('preview-ready',startRequestedTour,{once:true})
}else startRequestedTour()

// Resolve deep links after the pinned introduction and fonts have settled.
const destination=document.getElementById(location.hash.slice(1))
if(destination && !requested){
 document.fonts.ready.then(()=>requestAnimationFrame(()=>{
  if(location.hash==='#'+destination.id)destination.scrollIntoView({behavior:'instant'})
 }))
}
