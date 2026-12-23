import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const root=process.argv[2]||'https://zorza-prostki-demo.pages.dev/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
let errors=[]
for(const [width,height] of [[320,568],[844,390],[390,844],[1280,720]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(root)
 await p.evaluate(()=>Promise.all([document.fonts.ready,...Array.from(document.images,img=>{img.loading='eager';return img.decode()})]))
 for(const [i,selector] of ['#stol','#album','.chapter','#kontakt'].entries()){
 await p.evaluate(([selector,i])=>{const a=i===2?document.querySelectorAll(selector)[1]:document.querySelector(selector);scrollTo({top:a.offsetTop+(i===2?(a.offsetHeight-a.firstElementChild.offsetHeight)*.29:0),behavior:'instant'})},[selector,i])
 await p.waitForTimeout(430)
 await p.screenshot({path:'/tmp/r'+width+'-'+i+'.jpg'})
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert(await p.evaluate(()=>[...document.querySelectorAll('.rail a,.dest')].every(a=>a.getBoundingClientRect().height>=44)))
 console.log(width,'layout and touch targets passed')
 await p.goto(root+'noclegi/')
 await p.screenshot({path:'/tmp/r'+width+'-4.jpg'})
 await p.close()
}
await browser.close()
assert.deepEqual(errors,[])
