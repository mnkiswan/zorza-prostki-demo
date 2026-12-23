import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]||'http://localhost:4340/'
const errors=[]
try{
await Promise.all([390,1366].map(async width=>{
const p=await browser.newPage({viewport:{width,height:width===390?844:810},hasTouch:width<700})
p.setDefaultTimeout(15000)
p.on('pageerror',e=>errors.push(e.message))
await p.goto(base)
await p.locator('.rail a').last().click()
await p.locator('#visit[open]').waitFor()
await p.screenshot({path:'/tmp/visit'+width+'.jpg'})
await p.keyboard.press('Escape')
const shot=async(sel,file)=>{
 await p.locator(sel).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await p.waitForTimeout(650)
 await p.screenshot({path:'/tmp/'+file+width+'.jpg'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
await shot('#album-noclegi','album8')
await p.locator('#album-noclegi .action').last().click()
await p.waitForURL('**/noclegi/#pobyt')
await p.locator('input[name=arrival]').fill('2032-10-30')
await p.locator('input[name=leave]').fill('2032-11-02')
await p.locator('#place,select').selectOption({index:3})
await p.locator('input[name=leave]').blur()
assert.match(await p.locator('output').innerText(),/3 · 720 zł/)
assert.match(decodeURIComponent(await p.locator('#inquiry').getAttribute('href')),/2032-11-02/)
await shot('#pobyt','stay')
await p.locator('select').selectOption({index:0})
assert.match(await p.locator('output').innerText(),/330–1200/)
for(const slug of ['noclegi','restauracja','piekarnia']){
 if(slug!=='noclegi')await p.goto(base+slug+'/')
 await p.locator('.entry button').nth(2).click()
 await p.locator('.plate div:not([hidden]) img').evaluate(img=>img.decode())
 await shot('.selection',slug)
 console.log(width,slug,'ok')
}
await p.close()
}))
assert.deepEqual(errors,[])
}finally{await browser.close()}
