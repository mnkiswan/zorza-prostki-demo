import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 for(const [width,height] of [[667,375],[960,540],[390,844],[568,320],[1366,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900})
  await page.addInitScript(key=>sessionStorage.setItem("zorza-archive",key),process.env.ZORZA_KEY)
  await page.clock.install({time:new Date('2026-01-01T12:00:00Z')})
  await page.clock.pauseAt(new Date('2026-01-01T12:00:10Z'))
  await page.goto((process.argv[2]||'http://localhost:4499/')+'?tour=1')
  await page.waitForSelector("#screening[data-complete]",{state:"attached",timeout:45000})
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  let last=0
  for(const t of [1,19,60,101,180]){
   await page.clock.fastForward((t-last)*1000-250)
   await page.clock.runFor(250)
   last=t
   if(t===1){
    await page.evaluate(()=>document.querySelector('footer').style.paddingBottom='157px')
   }else if(t===180){
    const gap=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight-scrollY)
    assert(Math.abs(gap)<2,width+' gap '+gap)
   }else{
    const chapter=page.locator('.chapter').nth((t-19)/41)
    const bounds=await chapter.locator('.day-copy').boundingBox()
    console.log(width,t,Math.round(bounds.y),Math.round(bounds.y+bounds.height))
    assert(bounds.y>=-1&&bounds.y+bounds.height<=height+1,'chapter copy clipped')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  await page.close()
 }
}finally{await browser.close()}
