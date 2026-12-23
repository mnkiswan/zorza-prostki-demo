import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import {webcrypto} from 'node:crypto'

const dir=process.env.ZORZA_PHOTOS
const raw=Buffer.from(process.env.ZORZA_KEY||'', 'base64url')
if(!dir || raw.length!==32) throw Error('Set ZORZA_PHOTOS and a 32-byte base64url ZORZA_KEY')
const key=await webcrypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt'])
const output='dist/preview'
await mkdir(output,{recursive:true})
for (const id of [88,72,66,75,85,31,37,35,45,52,100,101,104,110,132,133,151,153,154,156,158]){
 const iv=webcrypto.getRandomValues(new Uint8Array(12))
 const photo=await readFile(join(dir,id+'.webp'))
 const data=await webcrypto.subtle.encrypt({name:'AES-GCM',iv},key,photo)
 await writeFile(join(output,id+'.bin'),Buffer.concat([iv,Buffer.from(data)]))
}
for(const name of await readdir('dist-review/_astro')){
 await copyFile('dist-review/_astro/'+name,'dist/_astro/'+name)
}
for(const route of ['','piekarnia/','restauracja/','noclegi/']){
 const page=await readFile('dist-review/'+route+'index.html','utf8')
 await mkdir(output+'/'+route,{recursive:true})
 await writeFile(output+'/'+route+'index.html',page.replaceAll('href="/#','href="/preview/#').replaceAll('href="/"','href="/preview/"'))
}
