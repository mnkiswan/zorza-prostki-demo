import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
await Promise.all([1440,390].map(async width=>{
const p=await browser.newPage({viewport:{width,height:width===390?844:900}})
p.on('pageerror',console.error)
await p.goto(process.argv[2]||'http://localhost:4340')
await p.waitForSelector('body.playing',{timeout:12000})
await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
let k=0
for(const [i,n] of [[0,0],[1,.48],[1,.98],[2,0],[2,.3],[2,.78],[3,.32],[4,.37]]){
await p.evaluate(([i,n])=>{let a=document.querySelectorAll('#stol,#album,.chapter')[i];scrollTo({top:a.offsetTop+n*(a.offsetHeight-a.firstElementChild.offsetHeight),behavior:'instant'})},[i,n])
await p.waitForTimeout(420)
await p.screenshot({path:'/tmp/z'+width+'-'+k+++'.jpg'})
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
console.log(width,'passed')
}))
await browser.close()
