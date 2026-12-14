import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {infer,classify,model,version} from './ai.mjs'
const load=path=>readFileSync(path,'utf8').replaceAll('\r','').trim()
const first=process.argv.includes('--first')
const prefix=first?'intent':'validation'
const archive=prefix+'-results.json'
const output=existsSync(archive)?prefix+'-rerun.json':archive
const versions=['triage-1',first?'triage-2':version]
const labels=load(prefix+'-set.txt')
const previous=[load('samples.txt'),load('holdout.txt'),load(first?'validation-set.txt':'intent-set.txt')].join('\n')
const rows=labels.split('\n').map((line,i)=>{
 const [expected,language,...words]=line.split(' ')
 const text=words.join(' ')
 if(!text||previous.includes(text))throw Error('Empty or repeated message')
 return {id:i+1,expected,language,text}
})
if(new Set(rows.map(r=>r.text)).size!==rows.length)throw Error('Duplicate')
for(const prompt of versions){
 for(const row of rows){
  const start=Date.now()
  const {classification:raw,input,output}=await infer(row.text,prompt)
  row[prompt]={raw,final:classify(row.text,raw),input,output,ms:Date.now()-start}
  console.log(prompt,row.id)
 }
}
const sha256=createHash('sha256').update(labels).digest('hex')
writeFileSync(output,JSON.stringify({model,sha256,versions,rows},null,2)+'\n',{flag:output===archive?'wx':'w'})
console.log(output)
