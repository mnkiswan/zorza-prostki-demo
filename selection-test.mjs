import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(const [width,height] of [[390,844],[1440,900],[320,568]]){
 const p=await b.newPage({viewport:{width,height}})
 for(const path of ['noclegi','restauracja','piekarnia']){
 await p.goto((process.argv[2]||'http://127.0.0.1:4404/')+path+'/')
 await p.evaluate(()=>document.fonts.ready)
 const count=await p.locator('.entry').count()
 for(const k of [0,count-1,1]){
 await p.locator('.catalog').evaluate((el,t)=>scrollTo({top:scrollY+el.getBoundingClientRect().top+(el.offsetHeight-el.firstElementChild.offsetHeight)*t-(innerHeight-el.firstElementChild.offsetHeight)/2,behavior:'instant'}),k/(count-1))
 await p.waitForTimeout(230)
 const result=await p.evaluate(()=>[document.querySelector('.selection').getBoundingClientRect().top,document.querySelector('.selection').clientHeight,[...document.querySelectorAll('.plate div')].findIndex(x=>!x.hidden),document.querySelector('select')?.selectedIndex||0])
 console.log(width,path,k,result)
 assert.equal(result[2],k)
 assert.equal(result[3],0)
 }
 }
 await p.close()
}
}finally{await b.close()}
