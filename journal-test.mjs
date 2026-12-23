import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]||'http://127.0.0.1:4401/'
try{
await Promise.all([390,1440].map(async width=>{
const p=await b.newPage({viewport:{width,height:width===390?844:900}})
await p.goto(base+'piekarnia/')
for(const [i,slug] of ['piekarnia','restauracja','noclegi'].entries()){
await p.waitForURL('**/'+slug+'/')
await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
for(const n of [0,5,2]){
await p.locator('.journey').evaluate((el,n)=>scrollTo({top:el.offsetTop+(el.offsetHeight-el.firstElementChild.offsetHeight)*n/5,behavior:'instant'}),n)
await p.waitForTimeout(250)
assert.equal(await p.locator('.counter').innerText(),'0'+(n+1))
}
await p.screenshot({path:'/tmp/journal'+width+i+'.jpg'})
await p.locator('.viewer button').last().click()
assert.equal(await p.locator('.counter').innerText(),'04')
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
const a=p.locator('.invitation')
await a.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
await p.waitForTimeout(400)
await a.screenshot({path:'/tmp/link'+width+i+'.jpg'})
await a.click()
console.log(width,slug,'passed')
}
await p.waitForURL('**/piekarnia/')
}))
}finally{await b.close()}
