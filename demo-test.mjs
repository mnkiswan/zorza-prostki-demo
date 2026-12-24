import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
await p.addInitScript(key=>sessionStorage.setItem('zorza-archive',key),process.env.ZORZA_KEY)
p.on('pageerror',e=>console.log(e.message.slice(0,90)))
p.setDefaultTimeout(20000)
const ids=[]
for(const [path,kind] of [['restauracja','table'],['noclegi','stay'],['przyjecia','event']]){
 await p.goto(base+path+'/')
 await p.waitForSelector('#screening[data-ready]',{state:'attached'})
 const field=n=>p.locator('input[name='+n+']')
 if(kind==='stay'){
 await field('arrival').fill('2031-02-15')
 await field('leave').fill('2031-02-18')
 await p.locator('select').selectOption({index:3})
 }else await field('date').fill('2031-02-15')
 if(kind==='table')await field('time').fill('16:30')
 await field('guests').fill(kind==='event'?'67':'4')
 const btn=p.locator('.demo button')
 await btn.scrollIntoViewIfNeeded()
 await p.waitForTimeout(350)
 const response=p.waitForResponse(r=>r.url().endsWith('/api/demo'))
 await btn.click()
 const r=await response
 console.log(path,r.status())
 assert(r.ok())
 const {id}=await r.json()
 ids.push(id)
 await p.waitForTimeout(400)
 await p.screenshot({path:'/tmp/demo23'+kind+'.jpg'})
 assert(await btn.isDisabled())
}
const staff=await b.newPage()
await staff.addInitScript(key=>sessionStorage.setItem('staff',key),process.env.STAFF_KEY)
await staff.goto(base+'skrzynka/')
for(let n=0;n<12;n++){
 await staff.waitForTimeout(1200)
 const content=await staff.locator('main').innerText()
 if(ids.every(id=>content.includes(id.slice(0,8).toUpperCase())))break
 await staff.waitForTimeout(4500)
 await staff.locator('#refresh').click()
}
for(const id of ids)assert((await staff.locator('main').innerText()).includes(id.slice(0,8).toUpperCase()))
const btn=staff.locator('article button').first()
await btn.click()
await staff.waitForTimeout(1200)
assert.equal(await btn.innerText(),'Przeczytano')
await staff.screenshot({path:'/tmp/inbox23.jpg',fullPage:true})
console.log('all received and reviewed')
}finally{await b.close()}
