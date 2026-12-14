// Optional Playwright test against an isolated in-memory server
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const assert=require('node:assert/strict')
async function smoke(){
 const app=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB_PATH:':memory:',PORT:'43220'}})
 let browser
 try{
  await once(app.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true})
  const p=await browser.newPage()
  p.setDefaultTimeout(90000)
  p.on('pageerror',console.error)
  await p.goto('http://127.0.0.1:43220')
  await p.click('#add')
  await p.fill('textarea','أريد شراء الباقة الأساسية')
  await p.click('form button:first-of-type')
  await p.waitForSelector('.draft')
  await p.fill('#due','2025-01-01T12:00')
  await p.click('[data-action=lead]')
  await p.waitForSelector('aside .warn')
  p.once('dialog',d=>d.dismiss())
  await p.click('.primary')
  assert.ok(await p.isVisible('.primary'))
  p.once('dialog',d=>d.accept())
  await p.click('.primary')
  await p.waitForSelector('article span:text("تمت المحاكاة")')
  await p.setViewportSize({width:375,height:760})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('Browser, model, reminder, cancel, approval and mobile width passed')
 }finally{await browser?.close();app.kill()}
}
smoke().catch(e=>{console.error(e);process.exitCode=1})
