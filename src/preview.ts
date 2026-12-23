const gate=document.querySelector<HTMLDialogElement>('#screening')
if(gate){
 gate.showModal()
 gate.oncancel=e=>e.preventDefault()
 const openPreview=async()=>{
  const fragment=new URLSearchParams(location.hash.slice(1))
  const token=fragment.get('view')||sessionStorage.getItem('zorza-view')
  if(!token) throw Error()
  const raw=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
  const images=Array.from(document.querySelectorAll<HTMLImageElement>('img[data-photo]'))
  const ids=new Set(images.map(img=>img.dataset.photo))
  if(!ids.size)ids.add('88')
  await Promise.all(Array.from(ids,async id=>{
   const path='/preview/'+id+'.bin'
   let response=await fetch(path)
   if(!response.ok)response=await fetch(path,{cache:'reload'})
   if(!response.ok)throw Error('Photo unavailable')
   const data=new Uint8Array(await response.arrayBuffer())
   const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
   const url=URL.createObjectURL(new Blob([clear],{type:'image/webp'}))
   for(const img of images)if(img.dataset.photo===id)img.src=url
  }))
  sessionStorage.setItem('zorza-view',token)
  if(fragment.has('view'))history.replaceState(null,'',location.pathname+location.search)
  gate.dataset.ready='true'
  gate.close()
  gate.dispatchEvent(new Event('preview-ready'))
 }
 window.addEventListener('hashchange',()=>{
  if(gate.open&&location.hash.startsWith('#view='))location.reload()
 })
 openPreview().catch(()=>{
  gate.querySelector('p')!.textContent='Prezentacja prywatna. Otwórz pełny link z zaproszenia.'
 })
}
