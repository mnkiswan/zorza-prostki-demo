import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const base=process.argv[2]||'http://127.0.0.1:4404/'
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const errors=[]
if(process.env.ZORZA_KEY)await p.addInitScript(key=>sessionStorage.setItem("zorza-archive",key),process.env.ZORZA_KEY)
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(12000)
for(const slug of ['','noclegi/','restauracja/','piekarnia/','plan/en/','plan/de/','plan/pl/','przyjecia/']){
 await p.goto(base+slug)
 await p.waitForSelector("#screening[data-complete]",{state:"attached",timeout:45000})
 await p.evaluate(()=>document.fonts.ready)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert(await p.locator('meta[name=description]').count())
 assert(await p.locator('meta[content=noindex]').count())
 const name=slug.replaceAll('/','')
 if(process.env.AXE){
  await p.addScriptTag({path:process.env.AXE})
  console.log('axe',slug,JSON.stringify(await p.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))))
 }
 if(await p.locator('.selection').count()){
  await p.locator('.entry button').last().click()
  assert.equal(await p.locator('.entry p:visible').count(),1)
  await p.locator('.selection').screenshot({path:'/tmp/cat'+name+'.jpg'})
 }
 if(slug==='noclegi/'){
  const field=n=>p.locator('input[name='+n+']')
  assert.equal(await p.locator("select").inputValue(),"0")
  await field("guests").fill("4")
  assert.match(await p.locator("output").innerText(),/Zapytaj/)
  await p.locator("[data-choose]").click()
  assert.equal(await p.locator("select").inputValue(),"240")
  await field('arrival').fill('2030-11-12')
  await field('leave').fill('2030-11-11')
  assert.equal(await field('leave').inputValue(),'2030-11-11')
  assert(await p.locator('#inquiry').isHidden())
  await field('leave').fill('2030-11-15')
  await field('guests').fill('5')
  assert(await p.locator('#inquiry').isHidden())
  await field('guests').fill('4')
  assert.match(await p.locator('output').innerText(),/720 zł/)
  assert.match(await p.locator(".draft textarea").inputValue(),/Domek nr 3/)
  assert(decodeURIComponent(await p.locator('#inquiry').getAttribute('href')).includes('gości: 4'))
  await p.locator('#pobyt').screenshot({path:'/tmp/cost15.jpg'})
 }
 if(slug==='przyjecia/'){
  await p.locator('input[name=date]').fill('2030-11-12')
  await p.locator('input[name=guests]').fill('171')
  assert(!await p.locator('form').evaluate(el=>el.checkValidity()))
  await p.locator('input[name=guests]').fill('170')
  assert.match(await p.locator(".draft textarea").inputValue(),/170/)
  assert(await p.locator('form').evaluate(el=>el.checkValidity()))
 }
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await p.waitForTimeout(350)
 await p.screenshot({path:'/tmp/view15'+name+'.jpg'})
 console.log(name||'home','ok')
}
assert.deepEqual(errors,[])
}finally{await b.close()}
