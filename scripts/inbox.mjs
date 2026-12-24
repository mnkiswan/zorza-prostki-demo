import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
const sha=s=>createHash('sha256').update(s).digest('hex')
const {ZORZA_KEY,STAFF_KEY}=process.env
if(!ZORZA_KEY||!STAFF_KEY)throw Error('Review keys required')
const code=await readFile('demo/inbox.mjs','utf8')
await writeFile('dist/_worker.js',code.replace('STAFF_HASH',sha('Bearer '+STAFF_KEY)).replace('GUEST_HASH',sha('Bearer '+sha('demo-inbox:'+ZORZA_KEY))))
