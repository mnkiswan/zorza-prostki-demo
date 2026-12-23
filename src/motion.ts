import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
 document.body.classList.add('playing')
 const scrub=(trigger:string)=>({trigger,start:'top bottom',end:'bottom top',scrub:true})
 gsap.fromTo('.dawn strong',{scale:.36},{scale:1.55,ease:'none',scrollTrigger:scrub('.dawn')})
 gsap.fromTo('.sunburst',{rotation:-65},{rotation:35,ease:'none',scrollTrigger:scrub('.dawn')})
 gsap.to('header img',{scale:1.1,scrollTrigger:{trigger:'header',start:'top top',end:'bottom top',scrub:true}})
 const stage=document.querySelector('.stage')!
 const timeline=gsap.timeline({scrollTrigger:{trigger:'#album',start:'top top',end:'bottom bottom',scrub:.35,invalidateOnRefresh:true,onUpdate:s=>stage.classList.toggle('late',s.progress>.61)}})
 document.querySelectorAll('.lane').forEach((lane,i)=>{
  lane.querySelectorAll<HTMLElement>('.print').forEach((photo,j)=>{
   const left=(j+i)%2===0
   const size=()=>Math.min(lane.clientWidth*(innerWidth<701?.76:(j%2?.53:.43)),stage.clientHeight*.29)
   const offset=()=>stage.clientHeight*([.14,.68,1.22,1.78,2.32][j]+[0,-.055,.045][i])
   timeline.fromTo(photo,{width:size,x:()=>left?lane.clientWidth*.07:lane.clientWidth*.93-size(),y:offset,rotation:left?-6:6},{y:()=>offset()-stage.clientHeight*(2.12+(j%2)*.09),x:()=>left?lane.clientWidth*.19:lane.clientWidth*.81-size(),rotation:left?4:-4,duration:1,ease:'none'},0)
  })
 })
 gsap.from('.signature',{clipPath:'inset(0 0 75% 0)',scrollTrigger:{trigger:'.signature',start:'top bottom',end:'bottom bottom',scrub:true}})
 return ()=>{document.body.classList.remove('playing');stage.classList.remove('late')}
})
