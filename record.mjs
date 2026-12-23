import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const p=await b.newPage({viewport:{width:960,height:540}})
await p.goto(process.argv[2]||'http://localhost:4340/')
await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>{i.loading='eager';return i.decode()})]))
const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','10','-i','-','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart','../Zorza-visit.mp4'],{stdio:['pipe','inherit','inherit']})
const max=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight)
for(let n=-10;n<=340;n++){
 await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),max*Math.min(1,Math.max(0,n/330)))
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(1))))
 proc.stdin.write(await p.screenshot({type:'jpeg',quality:90}))
}
proc.stdin.end()
await b.close()
