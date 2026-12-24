// Preview only. Accept an allowlist of structured demo choices, never personal details.
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('')
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const validDate=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
const types={stay:['Pokój','Domek nr 4','Domek nr 1 lub 2','Domek nr 3'],event:['Wesele','Chrzciny','Komunia','Rocznica','Inne przyjęcie'],table:['Stolik']}
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  if(url.pathname!=='/api/demo')return env.ASSETS.fetch(req)
  if(!env.ZORZA_DEMO)return reply({},503)
  const kv=env.ZORZA_DEMO
  const auth=await hash(req.headers.get('Authorization')||'')
  const staff=auth==='STAFF_HASH'
  if(!staff&&auth!=='GUEST_HASH')return reply({},403)
  if(req.method==='GET'&&staff){
   const list=await kv.list({prefix:'test:',limit:100})
   return reply(list.keys.map(k=>k.metadata).sort((a,b)=>b.created-a.created))
  }
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},405)
  if(!Number(req.headers.get('Content-Length'))||Number(req.headers.get('Content-Length'))>1024)return reply({},413)
  const v=await req.json().catch(()=>null)
  if(!v||typeof v.id!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(v.id))return reply({},400)
  const key='test:'+v.id
  const old=await kv.get(key,'json')
  if(staff){
   if(!old||v.action!=='review')return reply({},400)
   old.reviewed=true
   await kv.put(key,JSON.stringify(old),{metadata:old,expiration:Math.ceil(old.created/1000)+86400})
   return reply(old)
  }
  if(old)return reply({id:old.id})
  const {kind,date,guests,option}=v
  if(!Object.keys(types).includes(kind)||!Number.isInteger(option)||!types[kind][option])return reply({},400)
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date())
  if(!validDate(date)||date<today||!Number.isInteger(guests)||guests<1||guests>(kind==='stay'?[5,2,3,4][option]:170))return reply({},400)
  const row={id:v.id,created:Date.now(),label:types[kind][option],date,guests,reviewed:false}
  if(kind==='stay'){
   if(!validDate(v.leave)||v.leave<=date)return reply({},400)
   row.leave=v.leave
  }
  if(kind==='event')row.rooms=v.rooms===true
  if(kind==='table'){
   if(typeof v.time!=='string'||!/^1\d:[0-5]\d$/.test(v.time))return reply({},400)
   row.time=v.time
  }
  await kv.put(key,JSON.stringify(row),{metadata:row,expirationTtl:86400})
  return reply({id:row.id},201)
 }
}
