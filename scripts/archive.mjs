import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {webcrypto} from 'node:crypto'
import sharp from 'sharp'
const dir=process.env.ZORZA_PHOTOS
const raw=Buffer.from(process.env.ZORZA_KEY||'', 'base64url')
if(!dir || raw.length!==32)throw Error('Missing archive directory or review key')
const key=await webcrypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt'])
const output=(process.env.ARCHIVE_OUT||'dist')+'/frames'
await mkdir(output,{recursive:true})
const ids=new Set()
for(const name of await readdir(process.env.ARCHIVE_OUT||'dist',{recursive:true})){
 if(!name.endsWith('.html'))continue
 const page=await readFile((process.env.ARCHIVE_OUT||'dist')+'/'+name,'utf8')
 for(const [,id] of page.matchAll(/data-photo="(\d+)"/g))ids.add(id)
 if(/<img(?![^>]*data-photo=)|\.webp|wizualizacj|koncepcyjne AI/i.test(page))throw Error('Unmapped media in '+name)
}
for(const id of ids){
 const iv=webcrypto.getRandomValues(new Uint8Array(12))
 const photo=await sharp(dir+'/'+id+'.jpg').rotate().resize({width:id==='88'||id==='13'?1920:1000,withoutEnlargement:true}).webp({quality:81}).toBuffer()
 const data=await webcrypto.subtle.encrypt({name:'AES-GCM',iv},key,photo)
 await writeFile(output+'/'+id+'.bin',Buffer.concat([iv,Buffer.from(data)]))
}
console.log(ids.size,'distinct archive frames')
