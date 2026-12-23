import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]||'http://localhost:4340/'
for(const width of [390,1280]){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width===390})
 await p.goto(base+'noclegi/')
 const button=p.locator('.enlarge').first()
 await button.click()
 await p.keyboard.press('ArrowLeft')
 const caption=p.locator('dialog span')
 assert.match(await caption.innerText(),/^5 \/ 5/)
 await p.keyboard.press('ArrowRight')
 assert.match(await caption.innerText(),/^1 \/ 5/)
 await p.locator('#focus-image img').evaluate(img=>img.decode())
 await p.screenshot({path:'/tmp/dialog'+width+'.jpg'})
 await p.keyboard.press('Escape')
 assert(await button.evaluate(el=>el===document.activeElement))
 await p.locator('footer a[href^="/#album-"]').click()
 await p.waitForSelector('.playing')
 await p.waitForTimeout(1200)
 const y=await p.locator('#album-noclegi').evaluate(el=>el.getBoundingClientRect().top-parseFloat(getComputedStyle(el).scrollMarginTop))
 console.log(width,'gallery & return',y)
 assert(Math.abs(y)<3)
 await p.close()
}
await b.close()
