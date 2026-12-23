// A visible album gets a full reading interval. Manual browsing stops the clock.
export function album(root:HTMLElement, move:(direction:number)=>void, blocked=()=>false){
 const control=root.querySelector<HTMLButtonElement>('[data-play]')!
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=motion.matches, visible=false, timer=0
 function schedule(){
  clearTimeout(timer)
  control.setAttribute('aria-label',paused?'Odtwórz pokaz zdjęć':'Wstrzymaj pokaz zdjęć')
  control.textContent=paused?'▶︎':'Ⅱ'
  if(!paused&&visible&&!document.hidden)timer=window.setTimeout(()=>{
   if(root.isConnected&&!blocked()&&!document.querySelector('dialog[open]'))move(1)
   schedule()
  },6000)
 }
 function step(dir:number){paused=true;schedule();move(dir)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.5;schedule()},{threshold:.5}).observe(root)
 control.onclick=()=>{paused=!paused;schedule()}
 root.addEventListener('step',e=>step((e as CustomEvent).detail))
 root.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 })
 motion.addEventListener('change',()=>{paused=motion.matches;schedule()})
 document.addEventListener('visibilitychange',schedule)
 schedule()
 return step
}
