import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{await Promise.all([320,390,1366].map(async width=>{
const p=await b.newPage({viewport:{width,height:width===320?568:800},reducedMotion:'reduce'})
p.setDefaultTimeout(10000)
await p.addInitScript(key=>sessionStorage.setItem('zorza-archive',key),process.env.ZORZA_KEY)
const base=process.argv[2]||'http://127.0.0.1:4612/'
for(const path of ['','piekarnia/','restauracja/','noclegi/']){
 await p.goto(base+path)
 await p.waitForSelector('#screening:not([open])',{state:'attached'})
 await p.waitForTimeout(350);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(!path){
 await p.locator('.shortcuts a[href="#table"]').click()
 await p.locator('#table button').nth(2).click()
 await p.locator('#table').screenshot({path:'/tmp/ex'+width+'.jpg'})
 assert.equal(await p.locator('#table h2:visible').textContent(),'W ogrodzie')
 }else if(path==='noclegi/'){
 await p.locator('#estimate [name=guests]').fill('4')
 await p.locator('.compare button').click()
 assert.match(await p.locator('#estimate-result').textContent(),/240 zł/)
 }else{
 const order=p.locator('.sheet:visible .order')
 await order.locator('input').first().fill('2')
 assert.match(await order.locator('output').textContent(),/2 ×/)
 await order.locator('button').click()
 assert.equal(await order.locator('output').textContent(),'')
 }
 console.log(width,path,'ok')
}
} ))}finally{await b.close()}
