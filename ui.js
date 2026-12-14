const $=s=>document.querySelector(s)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=x=>new Date(x).toLocaleString('ar-EG')
const state={processing:'قيد التصنيف',queued:'في الانتظار',review:'بانتظار الموافقة',escalated:'تصعيد',simulated:'تمت المحاكاة',closed:'مغلقة',failed:'تعذّرت المعالجة'}
const due=t=>t.due&&t.due<=Date.now()
const filters={'الكل':()=>true,'الموافقات':t=>t.state==='review','التصعيد':t=>t.state==='escalated','المبيعات':t=>t.lead,'متابعة مستحقة':due,'الأعطال':t=>t.state==='failed'}
let rows=[],tab='الكل',id,last='',sequence=0
async function api(url,body){
 const res=await fetch('/'+url,{headers:{'Content-Type':'application/json','X-Session':$('meta[name=session]').content},method:body?'POST':'GET',body:JSON.stringify(body)})
 if(!res.ok)throw Error(res.status)
 return res.json()
}
function problem(e){$('#error').textContent='تعذّر تنفيذ الطلب. تحقق من البيانات أو أعد تحميل الصفحة. '+e.message}
async function refresh(){
 const n=++sequence
 try{
  const data=await api('tickets')
  if(n!==sequence)return
  rows=data
  render()
 }catch(e){problem(e)}
}
function render(){
 const items=rows.filter(filters[tab])
 const t=items.find(x=>x.id===id)||items[0]
 id=t?.id
 const stats={'إجمالي الرسائل':rows.length,'تحتاج موافقة':rows.filter(filters['الموافقات']).length,'متابعة مستحقة':rows.filter(due).length,'محاكاة مكتملة':rows.filter(x=>x.state==='simulated').length}
 $('#metrics').innerHTML=Object.entries(stats).map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')
 $('nav').innerHTML=Object.keys(filters).map(k=>`<button class="${tab===k?'active':''}">${k}</button>`).join('')
 $('aside').innerHTML=items.map(x=>`<button data-id="${x.id}" class="${x.id===id?'active':''}"><b>${esc(x.customer)}</b> · #${x.id}
 <p dir="auto">${esc(x.text)}</p><small>${state[x.state]} · ${esc(x.owner)} ${x.lead||''}</small>
 ${due(x)?'<div class="warn">حان موعد المتابعة</div>':''}</button>`).join('')||'لا توجد رسائل هنا'
 const thread=rows.filter(x=>x.customer===t?.customer&&x.channel===t?.channel)
 const signature=JSON.stringify([id,thread])
 if(signature===last)return
 last=signature
 if(!t){$('article').innerHTML='<h2>لا توجد محادثة محددة</h2>أضف رسالة تجريبية أو اختر قائمة أخرى.';return}
 const r=t.result||{},c=r.classification||{}
 const local=t.due?new Date(t.due-new Date(t.due).getTimezoneOffset()*60000).toISOString().slice(0,16):''
 $('article').innerHTML=`<div class="line"><b>${esc(t.customer)} / ${t.channel} · #${id}</b><span>${state[t.state]}</span></div>
 <time>${date(t.created)}</time><blockquote dir="auto">${esc(t.text)}</blockquote>
 ${Object.entries(c).map(([k,v])=>`<span title="${k}" class="${k==='urgency'&&v==='high'?'warn':''}">${k==='confidence'?'الثقة ':''}${esc(v)}</span>`).join('')}
 ${r.reason?`<p class="warn">سبب الإحالة أو التعذّر · ${esc(r.reason)}</p>`:''}
 ${r.draft?`<div class="draft"><small>مسودة من المصدر ${r.source}</small><p dir="auto">${esc(r.draft)}</p></div>`:''}
 ${t.state==='review'?'<button class="primary" data-action="approve_simulation">موافقة ومحاكاة الإرسال</button> <button data-action="escalate">تصعيد</button>':''}
 ${t.state==='failed'?'<button data-action="retry">إعادة المحاولة</button>':''}
 ${t.state==='escalated'?'<button data-action="resolve">إغلاق بعد المراجعة</button>':''}
 <hr><label>المسؤول <input id="owner" value="${esc(t.owner)}"></label> <button data-action="assign">تعيين</button>
 ${t.lead?`<h2>مرحلة البيع والمتابعة</h2><select id="lead">${['new','contacted','won','lost'].map(s=>`<option ${t.lead===s?'selected':''}>${s}</option>`).join('')}</select>
 <input type="datetime-local" id="due" value="${local}"> <button data-action="lead">حفظ</button>`:''}
 <details open><summary>سجل المحادثة (${thread.length})</summary>${thread.reverse().map(x=>`<p>#${x.id} · ${date(x.created)} · ${state[x.state]}</p><div dir="auto">${esc(x.text)}</div>${x.state==='simulated'?'<blockquote dir="auto">'+esc(x.result.draft)+'</blockquote>':''}`).join('')}</details>
 <details><summary>سجل العمليات واستهلاك النموذج</summary>${t.history.map(h=>`<code>${date(h.at)} · ${esc(h.action)} ${esc(h.detail)}</code>`).join('')}</details>`
}
$('nav').onclick=e=>{if(e.target.matches('button')){tab=e.target.textContent;id=null;render()}}
$('aside').onclick=e=>{const b=e.target.closest('button');if(b){id=Number(b.dataset.id);render()}}
$('article').onclick=async e=>{
 const action=e.target.dataset.action
 if(!action)return
 const draft=rows.find(t=>t.id===id).result?.draft
 if(action==='approve_simulation'&&!confirm('أوافق على محاكاة الرد التالي محليًا فقط\n'+draft))return
 try{
  const field=$('#due')
  const due=field?.value?new Date(field.value):null
  if(action==='lead'&&(!field.reportValidity()||due&&
   new Date(due.getTime()-due.getTimezoneOffset()*60000).toISOString().slice(0,16)!==field.value)){
   throw Error('اختر وقتًا محليًا صالحًا')
  }
  await api('action',{id,action,draft,owner:$('#owner').value,lead:$('#lead')?.value,due:due?.getTime()??null})
  $('#error').textContent=''
  await refresh()
 }catch(err){problem(err)}
}
$('#add').onclick=()=>$('dialog').showModal()
$('#cancel').onclick=()=>$('dialog').close()
$('form').onsubmit=async e=>{
 e.preventDefault()
 const body=Object.fromEntries(new FormData(e.target))
 if(!body.text.trim())return
 try{
  e.target.querySelector('button').disabled=true
  const result=await api('inbox',{...body,event:crypto.randomUUID()})
  id=result.id;tab='الكل';$('dialog').close();$('textarea').value='';$('#error').textContent=''
  await refresh()
 }catch(err){problem(err)}finally{e.target.querySelector('button').disabled=false}
}
refresh()
setInterval(refresh,2500)
