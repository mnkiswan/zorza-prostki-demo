import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.argv[2]||'http://127.0.0.1:4510/'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(const width of [390,1366]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:768},hasTouch:width===390})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(new URL(r.url()).pathname)})
 await p.addInitScript(key=>sessionStorage.setItem('zorza-archive',key),process.env.ZORZA_KEY)
 async function verify(path){
  await p.waitForSelector('#screening[data-complete]',{state:'attached',timeout:45000})
  const ids=await p.evaluate(async()=>{
   const imgs=[...document.images]
   await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()}))
   return imgs.filter(i=>i.naturalWidth&&i.src.startsWith('blob:')).length===imgs.length?imgs.length:0
  })
  assert(ids>0)
  console.log(width,path,ids)
  await p.screenshot({path:'/tmp/z20-'+width+path.replaceAll('/','')+'.jpg'})
 }
 await p.goto(base)
 await verify('home')
 await p.locator('.chapter').first().evaluate(el=>scrollTo({top:el.offsetTop,behavior:'instant'}))
 await p.waitForTimeout(800)
 await p.screenshot({path:'/tmp/z20-'+width+'chapter.jpg'})
 await p.goto(base+'piekarnia/')
 for(const s of ['piekarnia','restauracja','noclegi']){
  if(s!=='piekarnia'){
   await p.locator('.bar [href="/'+s+'/"]').click()
   await p.waitForURL('**/'+s+'/')
   await p.waitForTimeout(500)
  }
  await verify(s)
  await p.locator('.enlarge').first().click()
  await p.keyboard.press('ArrowLeft')
  await p.locator('#focus-image img').evaluate(i=>i.decode())
  await p.keyboard.press('Escape')
 }
 for(const path of ['przyjecia/','plan/pl/','plan/en/','plan/de/']){
  await p.goto(base+path)
  await verify(path)
 }
 assert.deepEqual(errors,[])
 await p.close()
}
}finally{await browser.close()}
