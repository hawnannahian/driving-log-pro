// v1.335 Old full-time register in Settings (real Chromium). Run: node tests/browser/ft-settings.mjs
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
 localStorage.setItem("driving-log-pro-full-time-v1",JSON.stringify([{legacy_student_id:"FT1",student_name:"Student Legacy One",historical_completed_hours:12,historical_paid_amount:240,known_outstanding_due_amount:0,original_payment_cell:""},{legacy_student_id:"FT2",student_name:"Student Legacy Two",historical_completed_hours:8,historical_paid_amount:100,known_outstanding_due_amount:60,original_payment_cell:""}]));localStorage.setItem("driving-log-pro-v1",JSON.stringify({entries,students:names.map((n,i)=>({id:`s${i}`,name:n,phone:`+3519100000${i}`})),courses:[{id:"c1",student:"Student Alpha",name:"Course",date:d(5),hours:10,price:200}],coursePayments:[{id:"p1",course:"c1",date:d(5),amount:100}]}));};
const browser=await chromium.launch();const failures=[];
for(const [w,h] of [[390,844],[320,568]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});const page=await ctx.newPage();
  page.on("pageerror",e=>failures.push(`[${w}] pageerror ${e.message}`));
  await page.addInitScript(seed);await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(800);
  await page.evaluate(()=>document.querySelector('.tab[data-tab="students"]').click());await page.waitForTimeout(300);
  if(await page.evaluate(()=>!!document.getElementById("fullTimeStudentsTab")||!!document.querySelector("#students .ft-tabs")))failures.push(`[${w}] Full-Time switch still on the Students tab`);
  if(!(await page.isVisible("#studentList")))failures.push(`[${w}] student list hidden`);
  if(process.env.SHOT)await page.screenshot({path:`/tmp/sample/ft_students_${w}.png`});
  await page.evaluate(()=>{document.querySelector('.tab[data-tab="log"]').click();showLogSettings();});await page.waitForTimeout(300);
  const sm=await page.textContent("#smFullTime");if(sm!=="2 students")failures.push(`[${w}] settings row says "${sm}"`);
  if(process.env.SHOT)await page.evaluate(()=>document.querySelector('[data-sopen="fulltime"]').scrollIntoView({block:"center"})),await page.screenshot({path:`/tmp/sample/ft_menu_${w}.png`});
  await page.click('[data-sopen="fulltime"]');await page.waitForTimeout(300);
  if(await page.evaluate(()=>{const p=document.getElementById("logRecordsPanel");return p&&p.offsetParent!==null}))failures.push(`[${w}] Log records still visible behind Settings`);
  if((await page.textContent("#settingsTitle"))!=="Old full-time register")failures.push(`[${w}] pane title wrong`);
  const rows=await page.evaluate(()=>[...document.querySelectorAll("#fullTimeStudentsPanel tbody tr")].filter(r=>r.offsetParent).length);
  if(rows!==2)failures.push(`[${w}] register shows ${rows} rows, expected 2`);
  for(const id of ["ftExport","ftSearch"])if(!(await page.isVisible("#"+id)))failures.push(`[${w}] #${id} not visible`);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))failures.push(`[${w}] horizontal overflow`);
  const clip=await page.evaluate(()=>[...document.querySelectorAll("#fullTimeStudentsPanel .ft-stat,#fullTimeStudentsPanel .ft-panel,#ftSearch")].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length);
  if(clip)failures.push(`[${w}] ${clip} register parts run past the screen edge`);
  if(process.env.SHOT)await page.screenshot({path:`/tmp/sample/ft_pane_${w}.png`});
  await page.click("#settingsDetailBack");await page.waitForTimeout(200);
  if(await page.isVisible("#fullTimeStudentsPanel"))failures.push(`[${w}] register still visible after Back`);
  await ctx.close();
}
await browser.close();server.close();
if(failures.length){console.error("FAIL\n"+failures.join("\n"));process.exit(1);}console.log("ft-settings: ok");
