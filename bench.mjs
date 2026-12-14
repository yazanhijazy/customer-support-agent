import {readFileSync,writeFileSync} from 'node:fs'
import {infer,classify,route,model,version} from './ai.mjs'
const keys=['language','intent','sentiment','urgency'],rows=[]
const cache=process.argv.includes('--replay')?JSON.parse(readFileSync('evaluation.json')):null
if(cache&&cache.summary.model!==model)throw Error('Model mismatch')
const holdout=process.argv.includes('--holdout')
if(holdout&&cache)throw Error('Holdout requires live inference')
for(const line of readFileSync(holdout?'holdout.txt':'samples.txt','utf8').trim().split(/\r?\n/)){
 const parts=line.split(' '),expected=parts.slice(0,4),text=parts.slice(4).join(' ')
 const start=Date.now(),result=cache?cache.rows.find(r=>r.text===text):await infer(text)
 if(!result)throw Error('Missing recorded example')
 const raw=result.raw??result.classification,final=classify(text,raw)
 rows.push({text,expected,raw,final,...route(text,final),ms:result.ms??Date.now()-start,input:result.input,output:result.output})
 console.log(rows.length,raw.intent,final.intent,rows.at(-1).state)
}
const score=stage=>Object.fromEntries(keys.map((key,i)=>[key,rows.filter(r=>r[stage][key]===r.expected[i]).length]))
const summary={model,version:cache?.summary.version??version,replay:!!cache,total:rows.length,raw:score('raw'),final:score('final')}
console.log(summary)
writeFileSync(holdout?'holdout-current.json':'evaluation-current.json',JSON.stringify({summary,rows},null,2))
