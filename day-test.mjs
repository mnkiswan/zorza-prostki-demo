import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:width===390?844:900}})
 await p.goto(process.argv[2]||'http://127.0.0.1:4399/')
 await p.waitForSelector('body.playing')
 await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
 for(const [n,id] of ['#stol','#album','.chapter'].entries()){
  await p.locator(id).first().evaluate((el,n)=>scrollTo({top:n===1?el.offsetTop+el.offsetHeight-innerHeight:n===2?el.offsetTop:0,behavior:'instant'}),n)
  await p.waitForTimeout(600)
  await p.screenshot({path:'/tmp/d'+width+n+'.jpg'})
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const el of await p.locator('.chapter').all()){
  await el.evaluate(section=>scrollTo({top:section.offsetTop,behavior:'instant'}))
  await p.waitForTimeout(250)
  await el.locator('[data-play]').press('ArrowRight')
  assert.match(await el.locator('.legend span').textContent(),/^2 /)
 }
 console.log(width,'ok')
 await p.close()
}
}finally{await b.close()}
