import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(const width of [390,1440]){
const p=await b.newPage({viewport:{width,height:width===390?844:900}})
p.on('pageerror',e=>console.error(e.message))
await p.goto(process.argv[2]||'http://127.0.0.1:4399/')
await p.waitForSelector('body.playing')
await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
for(const [j,chapter] of (await p.locator('.chapter').all()).entries()){
 for(const n of [0,1,2,3]){
 await chapter.evaluate((el,n)=>scrollTo({top:el.offsetTop+(el.offsetHeight-el.firstElementChild.offsetHeight)*n/8,behavior:'instant'}),n)
 await p.waitForTimeout(220)
 const label=await chapter.locator('.legend span').innerText()
 if(n===2)await p.screenshot({path:'/tmp/reel'+width+j+'.jpg'})
 assert.equal(parseInt(label),n+1);await chapter.locator('button').press('ArrowRight')
 }
 await chapter.locator('button').last().click()
 assert.equal(parseInt(await chapter.locator('.legend span').innerText()),1)
}
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
console.log(width,'ok')
await p.close()
}
}finally{await b.close()}
