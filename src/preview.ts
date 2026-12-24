const gate=document.querySelector<HTMLDialogElement>('#screening')
if(gate){
 gate.showModal()
 gate.oncancel=e=>e.preventDefault()
 const images=Array.from(document.querySelectorAll<HTMLImageElement>("img[data-photo]"))
 const language=document.documentElement.lang
 const message=(pl:string,en:string,de:string)=>language==='de'?de:language==='en'?en:pl
 gate.setAttribute('aria-label',message('Prywatny album','Private album','Privates Album'))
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
  async function attempt(id:string){
   try{await load(id);return true}
   catch{
    try{await load(id);return true}
    catch{return false}
   }
  }
  const priority=[...ids].slice(0,4)
  const missing=new Set<string>()
  const outcomes=await Promise.all(priority.map(attempt))
  priority.forEach((id,i)=>{if(!outcomes[i])missing.add(id)})
  if(missing.size===priority.length)throw Error()
  function placeholder(id:string){
   for(const img of images)if(img.dataset.photo===id){
    img.style.visibility='hidden'
    img.parentElement?.setAttribute('data-missing',message('Zdjęcie niedostępne','Photo unavailable','Bild nicht verfügbar'))
   }
  }
  missing.forEach(placeholder)
  if(images[0]?.src){images[0].loading="eager";await images[0].decode()}
  sessionStorage.setItem('zorza-archive',token)
  if(fragment.has('view'))history.replaceState(null,'',location.pathname+location.search)
  gate.dataset.ready='true'
  gate.close()
  gate.dispatchEvent(new Event('preview-ready'))
  const pending=[...ids].slice(4)
  await Promise.all(Array.from({length:6},async()=>{
   while(pending.length){
    const id=pending.shift()!
    if(!await attempt(id)){missing.add(id);placeholder(id)}
   }
  }))
  if(missing.size){
   const retry=document.createElement('button')
   retry.textContent=message('Wczytaj brakujące zdjęcia','Retry missing photos','Bilder erneut laden')
   retry.style.cssText='position:fixed;bottom:10px;left:10px;z-index:30;background:#32190e;color:#fff1dc;padding:14px;border:1px solid;cursor:pointer'
   retry.onclick=async()=>{
    retry.disabled=true
    for(const id of missing)if(await attempt(id)){
     missing.delete(id)
     for(const img of images)if(img.dataset.photo===id){
      img.style.removeProperty('visibility')
      img.parentElement?.removeAttribute('data-missing')
     }
    }
    if(!missing.size)retry.remove()
    retry.disabled=false
   }
   document.body.append(retry)
  }
  gate.dataset.complete='true'
 }
 window.addEventListener('hashchange',()=>{
  if(gate.open&&location.hash.startsWith('#view='))location.reload()
 })
 openPreview().catch((error)=>{
  console.error('Photo loading failed',error.name)
  if(!gate.open)gate.showModal()
  gate.querySelector('p')!.textContent=message('Otwórz pełny link z zaproszenia lub sprawdź połączenie.','Open the full invitation link or check your connection.','Öffne den vollständigen Einladungslink oder überprüfe die Verbindung.')
  const retry=document.createElement('button')
  retry.textContent=message('Spróbuj ponownie','Retry','Erneut versuchen')
  retry.onclick=()=>location.reload()
  gate.append(retry)
 })
}
