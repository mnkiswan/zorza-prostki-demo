import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1366,768]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<900})
 await page.goto(process.argv[2]||'http://localhost:4321')
 await page.evaluate(()=>document.fonts.ready)
 await page.locator("header img").evaluate(img=>img.decode())
 await page.screenshot({path:'/tmp/'+width+'.jpg'})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const link of await page.locator('nav span,.top a').all()){
 await link.click({timeout:2500})
 await page.waitForSelector(':target')
 if(await page.locator(":target img").count())await page.locator(":target img").evaluate(img=>img.decode())
 if(await page.locator(':target summary').count())await page.locator(':target summary').click()
 await page.locator('#back').click({timeout:2500})
 }
 console.log(width,'ok')
}
await browser.close()
