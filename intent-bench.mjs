import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {infer,classify,model,version} from './ai.mjs'
const load=path=>readFileSync(path,'utf8').replaceAll('\r','').trim()
const labels=load('intent-set.txt')
const previous=[load('samples.txt'),load('holdout.txt')].join('\n')
const rows=labels.split('\n').map((line,i)=>{
 const [expected,language,...words]=line.split(' ')
 const text=words.join(' ')
 if(!text||previous.includes(text))throw Error('Empty or repeated message')
 return {id:i+1,expected,language,text}
})
if(new Set(rows.map(r=>r.text)).size!==rows.length)throw Error('Duplicate')
for(const prompt of ['triage-1',version]){
 for(const row of rows){
  const start=Date.now()
  const {classification:raw,input,output}=await infer(row.text,prompt)
  row[prompt]={raw,final:classify(row.text,raw),input,output,ms:Date.now()-start}
  console.log(prompt,row.id)
 }
}
const sha256=createHash('sha256').update(labels).digest('hex')
writeFileSync('intent-results.json',JSON.stringify({model,sha256,versions:['triage-1',version],rows},null,2)+'\n')
