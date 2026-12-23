import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
await Promise.all([[1440,900],[390,844],[768,1024],[1366,768]].map(async ([width,height])=>{
 const page=await browser.newPage({viewport:{width,height},reducedMotion:width===768?'reduce':'no-preference',hasTouch:width<900})
 await page.goto(process.argv[2]||'http://localhost:4340')
 await page.evaluate(()=>document.fonts.ready)
 await page.locator("header img").evaluate(img=>{img.loading="eager";return img.decode()})
 await page.screenshot({path:'/tmp/'+width+'.jpg'})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(width!==768) await page.locator('.intro .explore').click()
 await page.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
 await page.screenshot({path:'/tmp/album'+width+'.jpg'})
 for(const [i,slug] of ['piekarnia','restauracja','noclegi'].entries()){
 assert.equal(await page.locator('nav a').nth(i).getAttribute('href'),'/'+slug+'/')
 await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}))
 await page.locator('.label').nth(i).click()
 await page.waitForURL('**/'+slug+'/')
 await page.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(i===1)await page.screenshot({path:'/tmp/page'+width+'.jpg'})
 await page.locator('footer a[href^="/#album-"]').click()
 await page.waitForSelector("#album-"+slug)
 }
 console.log(width,'ok')
}))
await browser.close()
