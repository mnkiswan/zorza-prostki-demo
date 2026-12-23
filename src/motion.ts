import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
function setupMotion(){
 document.body.classList.add('playing')
 const pinned=(trigger:Element|string)=>({trigger,start:'top top',end:'bottom bottom',scrub:.24,invalidateOnRefresh:true})
 const intro=gsap.timeline({scrollTrigger:pinned('#stol')})
 intro.to('.snap',{y: i=>-innerHeight*[.5,.73,1.1,.96,.43,.94][i],ease:'none',duration:1},0)
 intro.to('.pen',{yPercent:-250,opacity:0,duration:.55},0)
 const film=gsap.timeline({scrollTrigger:pinned('#album')})
 film.fromTo('.loaf',{attr:{d:'M10 140 Q100 60 190 140 Q100 152 10 140Z'}},{attr:{d:'M10 140 Q100 -48 190 140 Q100 152 10 140Z'},duration:1})
 .from('.scores',{opacity:0,y:-10,duration:.35},.6)
 .from('.rays',{opacity:0,scale:.4,transformOrigin:'50% 100%',duration:.45},.95)
 .to('.dough',{scale:.1,opacity:0,duration:.35},1.48)
 .from('.reveal',{scale:.03,opacity:0,duration:.8,ease:'power2.out'},1.68)
 .to('.field',{clipPath:'ellipse(77% 75% at 50% -22%)',duration:.85},1.8)
 gsap.utils.toArray<HTMLElement>('.chapter').forEach((chapter,i)=>{
  const scene=chapter.querySelector('.scene')!
  const t=gsap.timeline({scrollTrigger:pinned(chapter)})
  chapter.querySelectorAll('.print').forEach((el,j)=>{
   const start=[.14,.035,.09,.54,.64][j]
   t.fromTo(el,{y:()=>scene.clientHeight+30},{y:()=>-el.clientHeight-30,duration:j===3?.53:.45,ease:'none'},start)
  })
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
 tour.textContent='▶ Odtwórz pokaz'
 tour.classList.remove('running')
 updateVisibility()
}
function updateVisibility(){
 tour.hidden=!active && scrollY>innerHeight*.35
}
function play(){
 if(!active){
  active=true
  enable()
  document.querySelectorAll('img').forEach(img=>img.loading='eager')
  tour.classList.add('running')
  tour.hidden=false
 }
 tour.textContent='Ⅱ Pauza'
 const start=performance.now()-elapsed
 function tick(now:number){
  elapsed=now-start
  const t=gsap.utils.clamp(0,1,(elapsed-1000)/33000)
  tour.style.setProperty('--progress',String(t))
  scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*t,behavior:'instant'})
  if(elapsed>=35100){stop();return}
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function pause(){
 cancelAnimationFrame(frame)
 frame=0
 tour.textContent='▶ Wznów'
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
// Revisit a chapter after the sticky scenes have acquired their final heights.
const chapter = document.getElementById(location.hash.slice(1))
if(chapter?.classList.contains('chapter')){
 const target=chapter
 requestAnimationFrame(()=>{
  const travel=target.offsetHeight-target.querySelector('.scene')!.clientHeight
  window.scrollTo({top:target.offsetTop+travel*.29,behavior:'instant'})
 })
}
function startRequestedTour(){
 if(!requested||reduced.matches||location.hash||active)return
 history.scrollRestoration='manual'
 play()
}

const screening=document.querySelector<HTMLDialogElement>('#screening')
if(screening && !screening.dataset.ready){
 screening.addEventListener('preview-ready',startRequestedTour,{once:true})
}else startRequestedTour()
