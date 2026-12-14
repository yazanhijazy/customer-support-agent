import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes,timingSafeEqual} from 'node:crypto'
import {desk} from './desk.mjs'
const port=Number(process.env.PORT||3210),host='127.0.0.1:'+port
const key=process.env.WEBHOOK_KEY||randomBytes(32).toString('hex')
if(key.length<24)throw Error('Webhook key too short')
const session=randomBytes(32).toString('hex')
const equal=(a,b)=>Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
const app=desk(process.env.DB_PATH||'desk.db')
if(process.argv.includes('--demo')){
 const lines=readFileSync('samples.txt','utf8').trim().split(/\r?\n/)
 for(const i of [19,1,6,13,22,0,10,7]){
  app.receive({channel:'test',event:'sample-'+i,customer:'demo-'+(i===7?1:i),
   text:lines[i].split(' ').slice(4).join(' ')})
 }
}
let busy=false
async function drain(){
 if(busy)return
 busy=true
 try{while(await app.next()){}}
 catch{console.error('Storage error. Check database and restart.')}
 finally{busy=false}
}
createServer(async(req,res)=>{
 function send(status,data,type='application/json'){
  res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
   'Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
   'X-Content-Type-Options':'nosniff'})
  res.end(typeof data==='string'?data:JSON.stringify(data))
 }
 const {headers:h,url,method}=req
 try{
  if(h.host!==host||h.origin&&h.origin!=='http://'+host)return send(403,{error:'origin'})
  if(method==='GET'&&url==='/')return send(200,readFileSync('index.html','utf8').replace('SESSION_TOKEN',session),'text/html')
  if(method==='GET'&&['/ui.js','/style.css'].includes(url))return send(200,readFileSync(url.slice(1),'utf8'),url==='/ui.js'?'text/javascript':'text/css')
  const webhook=url==='/webhook'
  if(webhook?!equal(h.authorization||'','Bearer '+key):!equal(h['x-session']||'',session))return send(403,{error:'access'})
  if(method==='GET'&&url==='/tickets')return send(200,app.list())
  if(method!=='POST'||!['/webhook','/inbox','/action'].includes(url))return send(404,{error:'route'})
  if(h['content-type']?.split(';')[0]!=='application/json')return send(415,{error:'json'})
  const chunks=[]
  let size=0
  for await(const part of req){
   size+=part.length
   if(size>8192)return send(413,{error:'size'})
   chunks.push(part)
  }
  const body=JSON.parse(Buffer.concat(chunks).toString())
  if(!body||Array.isArray(body)||typeof body!=='object')return send(400,{error:'object'})
  if(url==='/action'){
   const result=app.action(body)
   send(200,result)
   if(body.action==='retry')void drain()
   return
  }
  if(webhook&&!['email','chat'].includes(body.channel))return send(400,{error:'channel'})
  const result=app.receive(webhook?body:{...body,channel:'test'})
  send(result.duplicate?200:202,result)
  void drain()
 }catch(e){send(e.status||(e instanceof SyntaxError?400:500),{error:'request failed'})}
}).listen(port,'127.0.0.1',()=>{console.log('http://'+host);void drain()})
