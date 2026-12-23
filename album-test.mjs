import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
await Promise.all(['','piekarnia','restauracja','noclegi'].map(async(slug,i)=>{
 const mobile=i%2===0
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:true,isMobile:mobile})
 p.on('pageerror',e=>console.log(slug,e.message))
 await p.goto((process.argv[2] || 'http://127.0.0.1:4404/')+slug)
 await p.evaluate(()=>document.fonts.ready)
 const area=p.locator(slug?'.viewer':'.folio').first()
 await area.evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}))
 const label=area.locator(slug?'.counter':'.legend span')
 await p.waitForTimeout(900)
 const start=await label.textContent()
 const y=await p.evaluate(()=>scrollY)
 await p.waitForTimeout(6700)
 console.log(slug,start,await label.textContent(),y,await p.evaluate(()=>scrollY))
 assert.notEqual(await label.textContent(),start)
 await area.locator('[data-play]').click()
 const paused=await label.textContent()
 await p.waitForTimeout(6300)
 assert.equal(await label.textContent(),paused)
 await p.keyboard.press('ArrowLeft')
 assert.equal(await label.textContent(),start)
 console.log(slug,'passed')
}))
}finally{await b.close()}
