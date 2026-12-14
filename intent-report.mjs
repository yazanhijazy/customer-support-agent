import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const first=process.argv.includes('--first')
const prefix=first?'intent':process.argv.includes('--validation')?'validation':'confirmation'
const rerun=process.argv.includes('--rerun')
const source=prefix+(rerun?'-rerun':'-results')+'.json'
const {rows,versions,model,sha256}=JSON.parse(readFileSync(source))
const frozen=readFileSync(prefix+'-set.txt','utf8').replaceAll('\r','').trim()
assert.equal(createHash('sha256').update(frozen).digest('hex'),sha256)
assert.equal(rows.map(r=>[r.expected,r.language,r.text].join(' ')).join('\n'),frozen)
const classes=['support','complaint','product','sales']
const predictions=[...classes,'unknown']
const lines=['# Intent comparison', '',model+' · '+rows.length+' synthetic cases · labels frozen in '+(first?'6ab281c':prefix==='validation'?'8e69301':'41ac530')+'.',
 'Rows are expected classes. Columns are predictions. Unknown counts as an error. Raw measures prompt output. Final includes unchanged application rules.',
 '', 'See INTENT.md for definitions and '+source+' for the complete inference records.','','## Accuracy','',
 '| Stage | Prompt | Correct | Arabic | English | Macro F1 |','|---|---|---|---|---|---|']
const matrices=[],errors=[]
for(const stage of ['raw','final']){
 for(const v of versions){
  const matrix=classes.map(()=>predictions.map(()=>0))
  const hits={ar:0,en:0}
  for(const r of rows){
   const predicted=r[v][stage].intent
   assert.ok(predictions.includes(predicted))
   matrix[classes.indexOf(r.expected)][predictions.indexOf(predicted)]++
   if(r.expected===predicted)hits[r.language]++
  }
  const f1=classes.map((label,i)=>{
   const actual=matrix[i].reduce((a,b)=>a+b,0)
   const predicted=matrix.reduce((n,row)=>n+row[i],0)
   return 2*matrix[i][i]/(actual+predicted)
  })
  const correct=hits.ar+hits.en
  const byLang=lang=>hits[lang]+'/'+rows.filter(r=>r.language===lang).length
  lines.push('| '+[stage,v,correct+'/'+rows.length+' ('+(100*correct/rows.length).toFixed(1)+'%)',byLang('ar'),byLang('en'),(f1.reduce((a,b)=>a+b)/classes.length).toFixed(3)].join(' | ')+' |')
  matrices.push('','## '+stage+' · '+v,'','| True / predicted | '+predictions.join(' | ')+' |','|---|---|---|---|---|---|')
  matrix.forEach((row,i)=>matrices.push('| '+[classes[i],...row].join(' | ')+' |'))
 }
}
errors.push('','## Cases with at least one error','','| ID | Message | Expected | Raw v1 | Raw '+versions[1]+' | Final v1 | Final '+versions[1]+' |','|---|---|---|---|---|---|---|')
for(const r of rows){
 const guesses=['raw','final'].flatMap(stage=>versions.map(v=>r[v][stage].intent))
 if(guesses.some(x=>x!==r.expected))errors.push('| '+[r.id,r.text,r.expected,...guesses].join(' | ')+' |')
}
const report=[...lines,...matrices,...errors,''].join('\n')
writeFileSync(prefix+(rerun?'-rerun':'')+'-report.md',report)
console.log(report)
