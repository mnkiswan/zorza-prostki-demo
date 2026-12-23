import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
await Promise.all([1440,390].map(async width=>{
const p=await browser.newPage({viewport:{width,height:width===390?844:900}})
p.on('pageerror',console.error)
await p.goto(process.argv[2]||'http://localhost:4326')
await p.waitForSelector('body.playing',{timeout:6000})
await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
for(let n of [-.3,0,.35,.73,1]){
await p.evaluate(n=>{let a=document.querySelector('#album');scrollTo({top:a.offsetTop+n*(a.offsetHeight-a.firstElementChild.offsetHeight),behavior:'instant'})},n)
await p.waitForTimeout(540)
await p.screenshot({path:'/tmp/v'+width+'-'+n+'.jpg'})
if(n>=0)assert(Math.abs((await p.locator('.stage').boundingBox()).y)<2)
}
console.log(width,'passed')
}))
await browser.close()
