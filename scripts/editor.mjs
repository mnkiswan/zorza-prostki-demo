import {readFile, writeFile} from 'node:fs/promises'
const source=await readFile('src/offer.json','utf8')
const html=await readFile('scripts/editor.html','utf8')
await writeFile('Zorza-editor.html',html.replace('/*OFFER*/',()=>JSON.stringify(JSON.parse(source)).replaceAll('<','\\u003c')))
