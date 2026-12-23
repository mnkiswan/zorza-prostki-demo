import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
await Promise.all([390,960].map(async width=>{
const page=await browser.newPage({viewport:{width,height:width===390?844:540},reducedMotion:width===390?'reduce':'no-preference'})
page.on('pageerror',console.error)
await page.goto((process.argv[2]||'http://localhost:4340/')+'?tour=1')
const button=page.locator('#tour')
await button.waitFor()
if(width===390){
 assert.equal(await page.evaluate(()=>scrollY),0)
 await button.click()
}
await page.waitForFunction(()=>scrollY>180)
console.log(width,'moving')
if(width===390){
 await button.click()
 const y=await page.evaluate(()=>scrollY)
 await page.waitForTimeout(500)
 assert.equal(await page.evaluate(()=>scrollY),y)
 await button.click()
 await page.waitForFunction(y=>scrollY>y+70,y)
 await page.mouse.wheel(0,180)
 await page.waitForFunction(()=>!document.querySelector('#tour').classList.contains('running'))
 console.log('controls ok')
}else{
 await page.waitForFunction(()=>document.documentElement.scrollHeight-innerHeight-scrollY<2,null,{timeout:110000})
 console.log('end reached')
}
}))
await browser.close()
