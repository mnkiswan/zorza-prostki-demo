import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]||'http://127.0.0.1:4403/'
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const c=await p.context().newCDPSession(p)
p.setDefaultTimeout(10000)
p.on('pageerror',e=>console.log('error',e.message))
async function swipe(x,y,dx,dy=0){
 for(let i=0;i<=9;i++){
 await c.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===9?'touchEnd':'touchMove',touchPoints:i===9?[]:[{x:x+dx*i/8,y:y+dy*i/8}]})
 if(i===5&&y===170)await p.screenshot({path:'/tmp/turn13.jpg'})
 }
 await p.waitForTimeout(550)
}
await p.goto(base+'piekarnia/')
await p.waitForTimeout(400)
const initial=await p.evaluate(()=>performance.timeOrigin)
await swipe(230,160,-22)
assert.equal(p.url(),base+'piekarnia/')
assert.equal(await p.locator('.incoming').count(),0)
await swipe(320,170,-242)
await p.waitForURL('**/restauracja/')
await p.waitForTimeout(500)
assert.equal(await p.evaluate(()=>performance.timeOrigin),initial)
await p.goBack()
await p.waitForURL('**/piekarnia/')
await p.goForward()
await p.waitForURL('**/restauracja/')
console.log('cancel, same-document forward and history')
for(const [type,x] of [['touchStart',65],['touchMove',90],['touchMove',150],['touchEnd',150]]){
 await c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:170}]})
}
await p.waitForURL('**/piekarnia/')
await p.waitForTimeout(500)
console.log('reverse')
await swipe(200,570,10,-310)
assert(await p.evaluate(()=>scrollY>100))
await p.locator('.journey').evaluate(el=>scrollTo({top:el.offsetTop,behavior:'instant'}))
await p.waitForTimeout(350)
await swipe(298,390,-180)
assert.equal(await p.locator('.counter').innerText(),'02')
console.log('vertical & gallery')
await p.locator('.bar a').last().tap()
await p.waitForURL('**/noclegi/')
await p.waitForTimeout(750)
await p.locator('.bar a').first().tap()
await p.waitForURL(base)
await p.waitForSelector("html:not(.turning) body.playing")
await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(800)
await p.locator('.chapter').first().evaluate(el=>scrollTo({top:el.offsetTop,behavior:'instant'}))
await p.waitForTimeout(450)
await swipe(294,205,-170)
assert.match(await p.locator('.legend span').first().innerText(),/^2 /)
console.log('tap and home album')
}finally{await b.close()}
