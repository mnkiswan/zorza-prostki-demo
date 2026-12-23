import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const p=await b.newPage({viewport:{width:1280,height:800}})
await p.goto(process.argv[2]||'http://localhost:4340/')
await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>{i.loading='eager';return i.decode()})]))
const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','10','-i','-','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart','../Zorza-visit.mp4'],{stdio:['pipe','inherit','inherit']})
await p.click('#tour')
const start=Date.now()
let frame=0
while(frame<1020){
 const shot=await p.screenshot({type:'jpeg',quality:88})
 const end=Math.min(1020,Math.floor((Date.now()-start)/100)+1)
 while(frame<end){proc.stdin.write(shot);frame++}
 await new Promise(resolve=>setTimeout(resolve,50))
}
proc.stdin.end()
await b.close()
