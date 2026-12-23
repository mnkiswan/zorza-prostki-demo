// Use the visible page as the leaf. The hinge follows the viewport on long pages.
const page=document.body
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
const menu=Array.from(document.querySelectorAll<HTMLAnchorElement>('.bar a,.rail a')).filter(a=>/\/(piekarnia|restauracja|noclegi)\/$/.test(a.pathname))
const here=menu.findIndex(a=>a.pathname===location.pathname)
const at=(dir:number)=>menu[(here+dir+menu.length)%menu.length]
const key='zorza-turn'
let turning=false
let animation:Animation|undefined
function reset(){
 animation?.cancel()
 page.style.removeProperty('transform')
 page.style.removeProperty('transform-origin')
 document.documentElement.classList.remove('turning')
 delete document.documentElement.dataset.leaf
 turning=false
 window.dispatchEvent(new Event("leaf-restored"))
}
function prepare(dir:number,dest=here){
 document.documentElement.dataset.leaf=String(dest)
 document.documentElement.classList.add('turning')
 page.style.transformOrigin=(dir>0?'0% ':'100% ')+(scrollY+innerHeight/2)+'px'
}
function leaf(angle:number){
 return 'perspective('+Math.max(innerWidth*1.5,950)+'px) rotateY('+angle+'deg)'
}
function turn(to:HTMLAnchorElement,dir:number){
 if(turning)return
 turning=true
 if(reduceMotion.matches){location.assign(to.href);return}
 prepare(dir,menu.findIndex(a=>a.pathname===to.pathname))
 const start=page.style.transform||leaf(0)
 animation=page.animate([{transform:start},{transform:leaf(dir*89),filter:'brightness(.68)'}],{duration:285,easing:'cubic-bezier(.38,0,.85,.45)',fill:'forwards'})
 animation.onfinish=()=>{
  try{sessionStorage.setItem(key,JSON.stringify({path:to.pathname,time:Date.now(),dir}))}catch{}
  location.assign(to.href)
  setTimeout(reset,2500)
 }
}
try{
 const entry=JSON.parse(sessionStorage.getItem(key)||'null')
 sessionStorage.removeItem(key)
 if(entry?.path===location.pathname&&Date.now()-entry.time<4500&&!reduceMotion.matches){
  prepare(-entry.dir)
  animation=page.animate([{transform:leaf(-entry.dir*84),filter:'brightness(.75)'},{transform:leaf(0)}],{duration:410,easing:'cubic-bezier(.14,.68,.23,1)',fill:'both'})
  animation.onfinish=reset
 }
}catch{}
window.addEventListener('pageshow',e=>{if(e.persisted)reset()})
window.addEventListener('pagehide',reset)
document.addEventListener('click',e=>{
 const target=(e.target as Element).closest<HTMLAnchorElement>('a[href]')
 if(!target||target.target||target.download||target.origin!==location.origin||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
 if(target.pathname===location.pathname||reduceMotion.matches)return
 const dest=menu.findIndex(a=>a.pathname===target.pathname)
 if(dest<0&&!['/','/preview/'].includes(target.pathname))return
 e.preventDefault()
 turn(target,dest<0||here>=0&&dest===(here+2)%3?-1:1)
})
// Keep native scrolling, zoom, edge history gestures and form controls.
let drag:{x:number,y:number,t:number,area:Element|null,locked:boolean}|null=null
function cancel(){
 drag=null
 if(turning||!page.style.transform)return
 animation=page.animate([{transform:page.style.transform},{transform:leaf(0)}],{duration:180,easing:'ease-out'})
 page.style.removeProperty('transform')
 animation.onfinish=reset
}
page.addEventListener('touchstart',e=>{
 if(drag)cancel()
 if(!turning&&animation?.playState==="running")reset()
 const area=e.target as Element
 const p=e.touches[0]
 if(turning||e.touches.length!==1||p.clientX<22||p.clientX>innerWidth-22||area.closest('dialog,form,input,select,textarea,button:not(.enlarge),[contenteditable]'))return
 const local=area.closest('.stage,.track,.folio')
 if(!local&&here<0)return
 drag={x:p.clientX,y:p.clientY,t:performance.now(),area:local,locked:false}
},{passive:true})
page.addEventListener('touchmove',e=>{
 if(!drag)return
 const dx=e.touches[0].clientX-drag.x, dy=e.touches[0].clientY-drag.y
 if(!drag.locked){
  if(Math.hypot(dx,dy)<10)return
  if(Math.abs(dx)<Math.abs(dy)*1.55){cancel();return}
  drag.locked=true
 }
 if(e.cancelable)e.preventDefault()
 if(!drag.area&&!reduceMotion.matches){
  const dir=dx<0?1:-1
  prepare(dir,(here+dir+3)%3)
  page.style.transform=leaf(dir*Math.min(54,Math.abs(dx)/innerWidth*78))
 }
},{passive:false})
page.addEventListener('touchcancel',cancel)
page.addEventListener('touchend',e=>{
 if(!drag)return
 const {x,y,t,area,locked}=drag
 const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
 const distance=Math.abs(dx)
 if(!locked||distance<Math.abs(dy)*1.25||distance<Math.min(115,innerWidth*.23)&&!(distance>42&&distance/(performance.now()-t)>.45)){cancel();return}
 if(e.cancelable)e.preventDefault()
 drag=null
 const dir=dx<0?1:-1
 if(area){
  if(area.matches('.stage'))area.dispatchEvent(new CustomEvent('step',{detail:dir}))
  else area.closest('.viewer,.folio')?.querySelectorAll('button')[dir>0?1:0]?.click()
 }else turn(at(dir),dir)
},{passive:false})
