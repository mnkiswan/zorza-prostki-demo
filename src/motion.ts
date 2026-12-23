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
 gsap.utils.toArray<HTMLElement>('.day-photo').forEach(photo=>{
  gsap.fromTo(photo,{scale:.93},{scale:1,ease:'none',scrollTrigger:{trigger:photo,start:'top bottom',end:'center center',scrub:.4}})
 })
 const triptych=gsap.timeline({scrollTrigger:{trigger:'.triptych',start:'top 85%',end:'bottom 20%',scrub:.35}})
 document.querySelectorAll('.triptych a').forEach((item,i)=>{
  const frames=item.querySelectorAll('.exposure')
  triptych.to(frames[1],{opacity:1,duration:.17},.1+i*.055)
  triptych.to(frames[2],{opacity:1,duration:.17},.64+i*.055)
 })
 return ()=>document.body.classList.remove('playing')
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
const albums=chapters.map(section=>{
 const frames=Array.from(section.querySelectorAll<HTMLElement>('.frame'))
 let index=0
 function show(n:number){
  index=(n+frames.length)%frames.length
  frames.forEach((f,i)=>f.setAttribute('aria-hidden',String(i!==index)))
  section.querySelector('.legend span')!.textContent=(index+1)+' / '+frames.length+' · '+frames[index].dataset.label
 }
 section.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>show(index+(i?1:-1)))
 return show
})
// Each arrival is followed by a still interval for reading.
function itinerary(){
 const center=(el:HTMLElement)=>el.offsetTop+(el.offsetHeight-innerHeight)/2
 const film=document.querySelector<HTMLElement>('#album')!
 const end=document.documentElement.scrollHeight-innerHeight
 const points=[[0,0],[5,0],[11,film.offsetTop+film.offsetHeight-film.firstElementChild!.clientHeight],[15,film.offsetTop+film.offsetHeight-film.firstElementChild!.clientHeight]]
 chapters.forEach((el,i)=>points.push([17+i*15,center(el)],[30+i*15,center(el)]))
 ;['.triptych','#table','#dojazd','#kontakt'].forEach((id,i)=>{
  const y=center(document.querySelector<HTMLElement>(id)!)
  points.push([62+i*9,y],[69+i*9,y])
 })
 points.push([98,end],[101,end])
 return points
}
function play(){
 if(!active){
  active=true
  chapters.forEach(el=>delete el.dataset.auto)
  enable()
  document.querySelectorAll('img').forEach(img=>img.loading='eager')
  tour.classList.add('running')
  tour.hidden=false
 }
 tour.textContent='Ⅱ Pauza'
 const points=itinerary()
 const start=performance.now()-elapsed
 function tick(now:number){
  elapsed=now-start
  const sec=Math.min(elapsed/1000,101)
  const k=Math.max(1,points.findIndex(([t])=>t>=sec))
  const [a,from]=points[k-1], [b,to]=points[k]
  const u=(sec-a)/(b-a)
  tour.style.setProperty('--progress',String(sec/101))
  scrollTo({top:from+(to-from)*u*u*(3-2*u),behavior:'instant'})
  albums.forEach((show,i)=>{
   const n=sec>=24+i*15?1:0
   if(chapters[i].dataset.auto!==String(n)){
    chapters[i].dataset.auto=String(n)
    show(n)
   }
  })
  if(sec>=101){stop();return}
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
