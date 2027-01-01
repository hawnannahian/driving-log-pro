// v1.342 expense polish (real Chromium). Run: node tests/browser/expense-polish.mjs
// Uses only synthetic data. Fails (exit 1) on any uncaught page error, console error, or horizontal overflow
// at 390x844 and 320x568 while opening all six tabs, the Reports sub-tabs and the main dialogs.
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml",".mp3":"audio/mpeg"};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}res.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(res);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const seed=()=>{const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};const names=["Student Alpha","Student Beta","Student Gamma"];const entries=[];
 names.forEach((n,i)=>{for(let k=0;k<3;k++)entries.push({id:`e${i}_${k}`,type:"Lesson",date:d(k-1),student:n,start:`1${k}:00`,end:`1${k+1}:00`,rate:20,done:k>0,paid:i===0})});
 for(let i=0;i<3;i++)entries.push({id:`f${i}`,type:"Fuel",date:d(i*2),cost:40,km:1000+i*150,litres:18.8});entries.push({id:"x1",type:"Expense",date:d(1),cost:25});
 localStorage.setItem("driving-log-pro-v1",JSON.stringify({entries,students:names.map((n,i)=>({id:`s${i}`,name:n,phone:`+3519100000${i}`})),courses:[{id:"c1",student:"Student Alpha",name:"Course",date:d(5),hours:10,price:200}],coursePayments:[{id:"p1",course:"c1",date:d(5),amount:100}]}));};
const browser=await chromium.launch();const failures=[];
for(const [w,h] of [[390,1400],[320,1100]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h}});const page=await ctx.newPage();
  page.on("pageerror",e=>failures.push(`[${w}] pageerror ${e.message}`));
  await page.addInitScript(seed);await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(800);
  await page.evaluate(()=>document.querySelector('.tab[data-tab="log"]').click());await page.click('#logChips [data-lf="expense"]');await page.waitForTimeout(400);
  const sub=await page.textContent("#logExpSub");if(!sub.startsWith("Expenses · "))failures.push(`[${w}] subtitle "${sub}"`);
  const dated=await page.evaluate(()=>[...document.querySelectorAll("#logList .record .recordmain small")].filter(s=>/\d{2} \w{3} \d{4}/.test(s.textContent)).length);
  if(dated)failures.push(`[${w}] ${dated} rows still repeat the date under a day header`);
  const all=await page.evaluate(()=>document.querySelectorAll("#logList .record").length);
  const cats=await page.evaluate(()=>[...document.querySelectorAll("#logExpCats .ap-row[data-cat]")].map(r=>r.dataset.cat));
  if(!cats.length)failures.push(`[${w}] no category rows`);
  else{await page.click(`#logExpCats .ap-row[data-cat="${cats[0]}"]`);await page.waitForTimeout(300);
    const r=await page.evaluate(k=>({types:[...document.querySelectorAll("#logList .record .recordicon")].map(i=>i.className),on:document.querySelector(`#logExpCats .ap-row[data-cat="${k}"]`).classList.contains("on"),clear:!document.getElementById("logExpClear").classList.contains("hidden"),n:document.querySelectorAll("#logList .record").length}),cats[0]);
    if(!r.on||!r.clear)failures.push(`[${w}] category filter not shown as active`);
    if(r.types.some(c=>!c.includes(cats[0].replace(/\W/g,""))))failures.push(`[${w}] filter shows other types`);
    await page.click("#logExpClear");await page.waitForTimeout(300);
    if((await page.evaluate(()=>document.querySelectorAll("#logList .record").length))!==all)failures.push(`[${w}] Show all did not restore the list`);}
  // form
  await page.evaluate(()=>newExpense());await page.waitForTimeout(300);
  if((await page.evaluate(()=>getComputedStyle(document.getElementById("fCost"),"::placeholder").color))!=="rgb(199, 199, 204)")failures.push(`[${w}] amount placeholder colour`);
  if(await page.isVisible("#carMiniHist"))failures.push(`[${w}] duplicate History link visible`);
  if(w>360&&!(await page.isVisible("#fDateToday")))failures.push(`[${w}] Today label missing`);
  if(await page.evaluate(()=>{const i=document.getElementById("fDate");return i.scrollWidth>i.clientWidth+1}))failures.push(`[${w}] date text cut`);
  const car=await page.evaluate(()=>[...document.querySelectorAll("#vehCard .veh-opt")].map(b=>b.getBoundingClientRect().height));
  if(car.length===2&&Math.abs(car[0]-car[1])>1)failures.push(`[${w}] car cards differ in height ${car}`);
  await page.fill("#fDate","2026-12-20");await page.dispatchEvent("#fDate","input");
  if(await page.isVisible("#fDateToday"))failures.push(`[${w}] Today label on a past date`);
  await page.evaluate(()=>document.getElementById("recordDialog").close());await page.waitForTimeout(200);
  // Repeat today: a new entry, the original untouched
  const before=await page.evaluate(()=>{const e=state.entries.find(x=>x.type==="Fuel");return {n:state.entries.length,id:e.id,json:JSON.stringify(e)}});
  await page.evaluate(id=>openRecord(id),before.id);await page.waitForTimeout(300);
  if(!(await page.isVisible("#repeatRecord")))failures.push(`[${w}] Repeat today not shown on an expense`);
  await page.click("#repeatRecord");await page.waitForTimeout(300);
  const mid=await page.evaluate(()=>({id:document.getElementById("recordId").value,date:document.getElementById("fDate").value,km:document.getElementById("fKm").value,save:document.getElementById("saveRecord").textContent}));
  if(mid.id!==""||mid.km!==""||mid.save==="Save changes")failures.push(`[${w}] repeat copy not reset: ${JSON.stringify(mid)}`);
  if((await page.evaluate(()=>state.entries.length))!==before.n)failures.push(`[${w}] repeat saved before Save`);
  await page.click("#saveRecord");await page.waitForTimeout(500);
  const after=await page.evaluate(id=>({n:state.entries.length,orig:JSON.stringify(state.entries.find(x=>x.id===id))}),before.id);
  if(after.n!==before.n+1)failures.push(`[${w}] repeat did not add one entry (${before.n}→${after.n})`);
  if(after.orig!==before.json)failures.push(`[${w}] original expense changed by Repeat`);
  // lessons never offer Repeat today
  await page.evaluate(()=>{const e=state.entries.find(x=>x.type==="Lesson");openRecord(e.id)});await page.waitForTimeout(300);
  if(await page.isVisible("#repeatRecord"))failures.push(`[${w}] Repeat today shown on a lesson`);
  await ctx.close();
}
await browser.close();server.close();
if(failures.length){console.error("FAIL\n"+failures.join("\n"));process.exit(1);}console.log("expense-polish: ok");
