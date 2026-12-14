import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {infer,classify,model,version,reviewComplaint} from './ai.mjs'
const load=path=>readFileSync(path,'utf8').replaceAll('\r','').trim()
const first=process.argv.includes('--first')
const prefix=first?'intent':process.argv.includes('--validation')?'validation':'confirmation'
const archive=prefix+'-results.json'
const output=existsSync(archive)?prefix+'-rerun.json':archive
const versions=['triage-1',first?'triage-2':prefix==='validation'?'triage-3':version]
const labels=load(prefix+'-set.txt')
const previous=['samples','holdout','validation-set','intent-set','confirmation-set'].filter(n=>n!==prefix+'-set').map(n=>load(n+'.txt')).join('\n')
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
  const base=row['triage-1']
  const {classification:raw,input,output,review}=prompt===version?
   await reviewComplaint(row.text,{classification:base.raw,input:base.input,output:base.output}):await infer(row.text,prompt)
  row[prompt]={raw,final:classify(row.text,raw),input,output,review,ms:Date.now()-start+(prompt===version?base.ms:0)}
  console.log(prompt,row.id)
 }
}
const sha256=createHash('sha256').update(labels).digest('hex')
writeFileSync(output,JSON.stringify({model,sha256,versions,rows},null,2)+'\n',{flag:output===archive?'wx':'w'})
console.log(output)
