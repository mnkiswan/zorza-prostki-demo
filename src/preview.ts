const gate=document.querySelector<HTMLDialogElement>('#screening')
if(gate){
 gate.showModal()
 gate.oncancel=e=>e.preventDefault()
 const images=Array.from(document.querySelectorAll<HTMLImageElement>("img[data-photo]"))
 const openPreview=async()=>{
  const fragment=new URLSearchParams(location.hash.slice(1))
  const token=fragment.get('view')||sessionStorage.getItem('zorza-archive')
  if(!token) throw Error()
  const raw=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
  const ids=new Set(images.map(img=>img.dataset.photo!))

  async function load(id:string){
   const path='/frames/'+id+'.bin'
   let response=await fetch(path)
   if(!response.ok)response=await fetch(path,{cache:'reload'})
   if(!response.ok)throw Error('Photo unavailable')
   const data=new Uint8Array(await response.arrayBuffer())
   const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
   const url=URL.createObjectURL(new Blob([clear],{type:'image/webp'}))
   for(const img of images)if(img.dataset.photo===id)img.src=url
   for(const img of document.querySelectorAll<HTMLImageElement>('dialog img[data-photo]'))if(img.dataset.photo===id)img.src=url
  }
  const priority=[...ids].slice(0,4)
  await Promise.all(priority.map(load))
  if(images[0]){images[0].loading="eager";await images[0].decode()}
  sessionStorage.setItem('zorza-archive',token)
  if(fragment.has('view'))history.replaceState(null,'',location.pathname+location.search)
  gate.dataset.ready='true'
  gate.close()
  gate.dispatchEvent(new Event('preview-ready'))
  const pending=[...ids].slice(4)
  await Promise.all(Array.from({length:6},async()=>{
   while(pending.length)await load(pending.shift()!)
  }))
  gate.dataset.complete='true'
 }
 window.addEventListener('hashchange',()=>{
  if(gate.open&&location.hash.startsWith('#view='))location.reload()
 })
 openPreview().catch((error)=>{
  console.error('Photo loading failed',error.name)
  if(!gate.open)gate.showModal()
  gate.querySelector('p')!.textContent='Prezentacja prywatna. Otwórz pełny link z zaproszenia.'
 })
}
