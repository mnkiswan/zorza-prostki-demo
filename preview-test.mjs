import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]||'http://localhost:4361/'
const p=await b.newPage()
p.setDefaultTimeout(12000)
p.on('pageerror',e=>console.log(e.message))
await p.goto(base)
assert.equal(await p.locator('[data-photo]').count(),0)
await p.goto(base+'preview/')
await p.waitForSelector('#screening[open]')
assert.equal(await p.locator('[data-photo][src]').count(),0)
await p.goto(base+'preview/?demo=1#view='+process.env.ZORZA_KEY)
await p.waitForSelector('#screening:not([open])',{state:'attached'})
await p.waitForFunction(()=>[...document.querySelectorAll('[data-photo]')].every(i=>i.src.startsWith('blob:')))
for(const route of ['restauracja','noclegi','piekarnia']){
 await p.goto(base+'preview/'+route+'/')
 await p.waitForSelector('#screening:not([open])',{state:'attached'})
 await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
 await p.locator('.enlarge').first().click()
 await p.waitForSelector('dialog[open] #focus-image img')
 console.log(route,await p.locator('[data-photo]').count())
 await p.keyboard.press('Escape')
 await p.locator('footer a[href^="/preview/#"]').click()
 await p.waitForSelector('#screening:not([open])',{state:'attached'})
}
await b.close()
