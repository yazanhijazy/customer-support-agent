// Only loaded in the isolated HTTP test server.
let calls=0
globalThis.fetch=async url=>{
 if(url!=='http://127.0.0.1:11434/api/chat')throw Error('unexpected request')
 if(++calls<=2)return new Response(null,{status:503})
 return Response.json({message:{content:JSON.stringify({
  language:'en',intent:'sales',sentiment:'neutral',urgency:'normal',confidence:'high'
 })}})
}
