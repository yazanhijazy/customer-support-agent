import {DatabaseSync} from 'node:sqlite'
import {infer,classify,route,model,version,risk} from './ai.mjs'
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(x)
function check(ok,status=400){if(!ok) throw Object.assign(Error(),{status})}
export function desk(path,run=infer){
 const db=new DatabaseSync(path)
 db.exec(`CREATE TABLE IF NOT EXISTS tickets(
 id INTEGER PRIMARY KEY, channel TEXT, event TEXT, customer TEXT, text TEXT,
 state TEXT DEFAULT 'queued', result TEXT, owner TEXT DEFAULT 'Team', lead TEXT,
 due INTEGER, created INTEGER, UNIQUE(channel,event));
 CREATE TABLE IF NOT EXISTS history(id INTEGER, at INTEGER, action TEXT, detail TEXT);
 UPDATE tickets SET state='queued' WHERE state='processing'`)
 const sql=q=>db.prepare(q)
 const log=(id,action,detail={})=>sql('INSERT INTO history VALUES(?,?,?,?)').run(id,Date.now(),action,JSON.stringify(detail))
 function transaction(fn){
  db.exec('BEGIN IMMEDIATE')
  try{const result=fn();db.exec('COMMIT');return result}
  catch(e){db.exec('ROLLBACK');throw e}
 }
 const get=id=>sql('SELECT * FROM tickets WHERE id=?').get(id)
 function receive({channel,event,customer,text}){
  check(['test','email','chat'].includes(channel)&&validId(event)&&validId(customer)&&
   typeof text==='string'&&text.trim()&&text.length<=1200&&!/[\x00-\x08]/.test(text))
  return transaction(()=>{
   const {changes,lastInsertRowid:id}=sql('INSERT OR IGNORE INTO tickets(channel,event,customer,text,created) VALUES(?,?,?,?,?)').run(channel,event,customer,text.trim(),Date.now())
   if(!changes){
    const old=sql('SELECT * FROM tickets WHERE channel=? AND event=?').get(channel,event)
    check(old.customer===customer&&old.text===text.trim(),409)
    log(old.id,'duplicate')
    return {id:old.id,duplicate:true}
   }
   log(id,'received')
   return {id,duplicate:false}
  })
 }
 async function next(){
  const t=sql("SELECT * FROM tickets WHERE state='queued' ORDER BY id LIMIT 1").get()
  if(!t)return false
  const {id,text}=t
  sql("UPDATE tickets SET state='processing' WHERE id=?").run(id)
  let result
  for(let attempt=1;attempt<=2;attempt++){
   const start=Date.now(),meta={provider:'Ollama',model,version,attempt,costUSD:0}
   let answer
   try{answer=await run(text)}
   catch{
    log(id,'model error',{...meta,ms:Date.now()-start})
    if(attempt===1)await new Promise(resolve=>setTimeout(resolve,300))
    continue
   }
   const {classification,input,output}=answer
   log(id,'classified',{...meta,ms:Date.now()-start,input,output,
    prompts:answer.review?['triage-1','triage-3']:['triage-1']})
   const c=classify(text,classification)
   result={...route(text,c),classification:c}
   break
  }
  result??={state:'failed',reason:'model unavailable or invalid output'}
  const c=result.classification,lead=c?.intent==='sales'&&!risk.test(text)?'new':null
  transaction(()=>{
   sql('UPDATE tickets SET state=?,result=?,owner=?,lead=?,due=? WHERE id=?').run(
    result.state,JSON.stringify(result),c?.urgency==='high'?'Priority':lead?'Sales':'Support',lead,lead?Date.now()+86400000:null,id)
   log(id,result.state,{reason:result.reason,source:result.source})
  })
  return true
 }
 function action({id,action,owner,lead,due,draft}){
  check(Number.isSafeInteger(id))
  return transaction(()=>{
   const t=get(id)
   check(t,404)
   let detail={}
   if(action==='assign'){
    check(validId(owner))
    sql('UPDATE tickets SET owner=? WHERE id=?').run(owner,id)
    detail={owner}
   }else if(action==='lead'){
    check(t.lead&&['new','contacted','won','lost'].includes(lead)&&
     (due===null||Number.isSafeInteger(due)&&due>0&&due<8640000000000000))
    if(['won','lost'].includes(lead))due=null
    sql('UPDATE tickets SET lead=?,due=? WHERE id=?').run(lead,due,id)
    detail={lead,due}
   }else{
    const transition={retry:['failed','queued'],escalate:['review','escalated'],resolve:['escalated','closed'],approve_simulation:['review','simulated']}
    check(typeof action==='string'&&Object.hasOwn(transition,action))
    const [from,to]=transition[action]
    check(t.state===from,409)
    if(to==='simulated') check(draft&&draft===JSON.parse(t.result).draft,409)
    sql('UPDATE tickets SET state=? WHERE id=?').run(to,id)
    if(to==='simulated')log(id,'human approved')
   }
   log(id,action,detail)
   return {id,state:get(id).state}
  })
 }
 function list(){
  const history=sql('SELECT * FROM history ORDER BY rowid').all()
  return sql('SELECT * FROM tickets ORDER BY id DESC').all().map(t=>({...t,result:JSON.parse(t.result),history:history.filter(h=>h.id===t.id)}))
 }
 return {receive,next,action,list,close:()=>db.close()}
}
