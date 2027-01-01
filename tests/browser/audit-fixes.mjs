// v1.333 audit fixes (real Chromium). Run: node tests/browser/audit-fixes.mjs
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
const lum=c=>{const v=c.match(/\d+(\.\d+)?/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
for(const [w,h] of [[390,844],[320,568]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h}});const page=await ctx.newPage();
  await page.addInitScript(seed);await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(800);
  const tab=t=>page.evaluate(t=>document.querySelector(`.tab[data-tab="${t}"]`).click(),t);
  // tap area: points 21px from the centre must still hit the button
  const hit=sel=>page.evaluate(sel=>{const e=document.querySelector(sel);if(!e||!e.offsetParent)return "missing";const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return [[x,y-21],[x,y+21],[x-21,y],[x+21,y]].every(([a,b])=>{const t=document.elementFromPoint(a,b);return t&&(t===e||e.contains(t))})},sel);
  // contrast of an element's text against white or its own background
  const contrast=sel=>page.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;let b=e,bg;while(b&&(bg=getComputedStyle(b).backgroundColor)&&(bg==="rgba(0, 0, 0, 0)"||bg==="transparent"))b=b.parentElement;return [getComputedStyle(e).color,b?bg:"rgb(255,255,255)"]},sel);
  const ratio=async(sel,min)=>{const r=await contrast(sel);if(!r){failures.push(`[${w}] ${sel} missing`);return;}const [a,b]=r.map(lum);const k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<min)failures.push(`[${w}] ${sel} contrast ${k.toFixed(2)} < ${min}`);};
  await tab("overview");await page.waitForTimeout(300);
  if(await hit("#ovTitleAdd")!==true)failures.push(`[${w}] #ovTitleAdd tap area < 44px`);
  await ratio("#overview #todayList .tstat.unpaid",4.5);await ratio("#todayViewAll",4.5);await ratio('.tabbar .tab[data-tab="log"]',4.5);
  // v1.336 Overview + Calendar on the design rules
  const ovH=await page.evaluate(()=>parseFloat(getComputedStyle(document.querySelector("#overview .overview-intro h1")).fontSize));
  if(ovH!==34)failures.push(`[${w}] Overview title ${ovH}px`);
  const ovCut=await page.evaluate(()=>[...document.querySelectorAll("#todayList .tmain b,#todayList .tmain span")].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));
  if(ovCut.length)failures.push(`[${w}] Today list text cut: ${ovCut.join(", ")}`);
  await tab("calendar");await page.waitForTimeout(400);
  const cal=await page.evaluate(()=>{const rows=[...document.querySelectorAll("#calDayList .record")].filter(r=>r.offsetParent);
    const cut=rows.map(r=>r.querySelector(".recordmain b")).filter(b=>b&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);
    const time=rows.some(r=>{const t=r.querySelector(".booktime");return t&&t.offsetParent});
    const clash=[...document.querySelectorAll("#calDayList .payrow")].filter(p=>p.offsetParent).some(p=>{const m=p.querySelector(".markpaid").getBoundingClientRect(),v=p.querySelector(".recordvalue").firstChild;const r=document.createRange();r.selectNodeContents(p.querySelector(".recordvalue"));const vb=r.getClientRects()[0];return vb&&m.top<vb.bottom-1;});
    return {n:rows.length,cut,time,clash};});
  if(cal.n<3)failures.push(`[${w}] calendar list shows ${cal.n} rows`);
  if(cal.cut.length)failures.push(`[${w}] calendar names cut: ${cal.cut.join(", ")}`);
  if(cal.time)failures.push(`[${w}] calendar list still shows the duplicate time column`);
  if(cal.clash)failures.push(`[${w}] Mark paid overlaps the amount`);
  if(await hit("#calNext")!==true)failures.push(`[${w}] #calNext tap area < 44px`);
  await ratio("#calSum",4.5);
  await tab("students");await page.waitForTimeout(300);
  if(await hit("#addStudentBtn")!==true)failures.push(`[${w}] #addStudentBtn tap area < 44px`);
  const over=await page.evaluate(()=>{const b=[...document.querySelectorAll(".stu-seg button")];return b.some(e=>e.scrollWidth>e.clientWidth+1)||b.some((e,i)=>i&&e.getBoundingClientRect().left<b[i-1].getBoundingClientRect().right-1)});
  if(over)failures.push(`[${w}] Students filter buttons overlap`);
  // v1.334 design rules: caption shows the chosen sort, names fit, amount due on the row
  const cap=await page.evaluate(()=>document.getElementById("studentSortName").textContent);
  if(cap!=="Recent activity")failures.push(`[${w}] sort caption "${cap}"`);
  await page.selectOption("#studentSort","name");await page.waitForTimeout(200);
  const cap2=await page.evaluate(()=>document.getElementById("studentSortName").textContent);
  if(cap2!=="Name A–Z")failures.push(`[${w}] sort caption did not follow the menu: "${cap2}"`);
  await page.selectOption("#studentSort","activity");await page.waitForTimeout(200);
  const cut=await page.evaluate(()=>[...document.querySelectorAll("#studentList .studenttext b")].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent));
  if(cut.length)failures.push(`[${w}] student names cut: ${cut.join(", ")}`);
  const due=await page.evaluate(()=>document.querySelectorAll("#studentList .stdue b").length);
  if(due!==3)failures.push(`[${w}] expected 3 amounts due on the rows, got ${due}`);
  if(await hit(".stu-sortbtn")!==true)failures.push(`[${w}] Sort tap area < 44px`);
  await ratio('.stu-seg [data-sf="due"]',4.5);
  await tab("log");await page.waitForTimeout(300);
  const chipH=await page.evaluate(()=>document.querySelector("#logChips button").getBoundingClientRect().height);
  if(chipH<36)failures.push(`[${w}] Log filter height ${chipH}`); // v1.337: 36px segments in a 40px track, like every switch
  await ratio('#logChips [data-lf="all"]',4.5);
  // v1.337 Log on the design rules
  const lg=await page.evaluate(()=>{const b=document.getElementById("addRecordBtn"),r=b.getBoundingClientRect();return {h:r.height,lbl:getComputedStyle(b,"::after").content}});
  if(lg.h<44||lg.lbl!=='"Expense"')failures.push(`[${w}] Log add button ${lg.h}px ${lg.lbl}`);
  for(const f of ["today","all"]){await page.click(`#logChips [data-lf="${f}"]`);await page.waitForTimeout(300);
    const r=await page.evaluate(()=>{const cut=[...document.querySelectorAll("#logList .recordmain b")].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);
      const clash=[...document.querySelectorAll("#logList .payrow")].filter(p=>p.offsetParent).some(p=>{const m=p.querySelector(".markpaid").getBoundingClientRect();const s=p.querySelector(".recordmain small");const sb=s.getBoundingClientRect();const t={right:sb.right-parseFloat(getComputedStyle(s).paddingRight),bottom:sb.bottom};const v=document.createRange();v.selectNodeContents(p.querySelector(".recordvalue"));const vb=v.getClientRects()[0];return (t&&t.right>m.left+1&&t.bottom>m.top+1)||(vb&&m.top<vb.bottom-1)});
      return {cut,clash}});
    if(r.cut.length)failures.push(`[${w}] Log ${f} names cut: ${r.cut.join(", ")}`);
    if(r.clash)failures.push(`[${w}] Log ${f}: Mark paid overlaps text`);}
  await tab("reports");await page.click('[data-rview-go="students"]');await page.waitForTimeout(300);
  const fs=await page.evaluate(()=>parseFloat(getComputedStyle(document.getElementById("studentReportSearch")).fontSize));
  if(fs<16)failures.push(`[${w}] report search font ${fs}px (iOS zooms below 16px)`);
  await ratio('[data-rview-go="fuel"]',4.5);
  // v1.338 Reports + Islamic on the design rules
  const rp=await page.evaluate(()=>({h:parseFloat(getComputedStyle(document.querySelector("#reports .rep-head h2")).fontWeight),sel:document.getElementById("periodValue").getBoundingClientRect().height}));
  if(rp.h<700)failures.push(`[${w}] Reports title weight ${rp.h}`);
  await page.click('[data-rview-go="summary"]');await page.waitForTimeout(200);
  if((await page.evaluate(()=>document.getElementById("periodValue").getBoundingClientRect().height))<44)failures.push(`[${w}] month picker < 44px`);
  await ratio("#reports .rs-foot",4.5);
  const rcut=await page.evaluate(()=>[...document.querySelectorAll("#reports .rep-views button,#reports .rep-due-name,#reports .chipbtn")].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height>48)).map(e=>e.textContent.trim()));
  if(rcut.length)failures.push(`[${w}] Reports text cut or wrapped: ${rcut.join(", ")}`);
  await tab("islamic");await page.waitForTimeout(300);
  const is=await page.evaluate(()=>{const b=[...document.querySelectorAll("#islamic .ischips button")];const over=b.some((e,i)=>i&&e.getBoundingClientRect().left<b[i-1].getBoundingClientRect().right-1);const p=document.querySelector("#islamic .isplay").getBoundingClientRect();return {over,play:p.width,fs:parseFloat(getComputedStyle(document.querySelector("#islamic .isrow .istxt b")).fontSize)}});
  if(is.over)failures.push(`[${w}] Islamic category buttons overlap`);
  if(is.play<44)failures.push(`[${w}] Islamic play ${is.play}px`);
  if(is.fs<17)failures.push(`[${w}] dua title ${is.fs}px`);
  // v1.341 forms, profile and small fixes
  const ban=await page.evaluate(()=>document.querySelector("#islamic .isbanner h2").getBoundingClientRect().height);
  if(ban>34)failures.push(`[${w}] Islamic banner title wraps (${ban}px)`);
  await page.evaluate(()=>newRecord());await page.waitForTimeout(300);
  const fm=await page.evaluate(()=>{const ins=[...document.querySelectorAll("#recordDialog .record-panel input:not([type=checkbox])")].filter(e=>e.offsetParent);const labs=[...document.querySelectorAll("#recordDialog .lessonfield")].filter(e=>e.offsetParent);return {low:ins.filter(e=>e.getBoundingClientRect().height<44).map(e=>e.id),small:labs.filter(e=>parseFloat(getComputedStyle(e).fontSize)<13).length,save:document.getElementById("saveRecord").getBoundingClientRect().height}});
  if(fm.low.length)failures.push(`[${w}] lesson form fields under 44px: ${fm.low.join(",")}`);
  if(fm.small)failures.push(`[${w}] ${fm.small} lesson form labels under 13px`);
  if(fm.save<50)failures.push(`[${w}] Save button ${fm.save}px`);
  await page.evaluate(()=>{document.getElementById("recordDialog").close();newExpense()});await page.waitForTimeout(300);
  await page.evaluate(()=>document.getElementById("recordDialog").close());await page.waitForTimeout(200);await page.evaluate(()=>newRecord());await page.waitForTimeout(300);
  const back=await page.evaluate(()=>getComputedStyle(document.getElementById("recordDialog")).backgroundColor);
  if(back!=="rgb(242, 242, 247)")failures.push(`[${w}] lesson form after an expense keeps the expense style (${back})`);
  await page.evaluate(()=>{document.getElementById("recordDialog").close();openProfile("s0")});await page.waitForTimeout(300);
  const pn=await page.evaluate(()=>parseFloat(getComputedStyle(document.getElementById("profileName")).fontSize));
  if(pn!==28)failures.push(`[${w}] profile name ${pn}px`);
  await page.evaluate(()=>document.getElementById("profileDialog").close());
  await tab("log");await page.waitForTimeout(300);
  const row=await page.evaluate(()=>{const a=document.getElementById("addRecordBtn").getBoundingClientRect(),r=document.querySelector(".log-ring").getBoundingClientRect();return Math.abs((a.top+a.bottom)/2-(r.top+r.bottom)/2)});
  if(row>12)failures.push(`[${w}] Log ring not beside + Expense (${row}px apart)`);
  // v1.339 line icons, one background, timeline lanes
  const ico=await page.evaluate(()=>[...document.querySelectorAll("#islamic .isrow .isico")].filter(e=>!e.querySelector("svg")).length);
  if(ico)failures.push(`[${w}] ${ico} Islamic rows without a line icon`);
  const bg=await page.evaluate(()=>getComputedStyle(document.body).backgroundColor);
  if(bg!=="rgb(242, 242, 247)")failures.push(`[${w}] page background ${bg}`);
  await tab("log");await page.waitForTimeout(200);
  if((await page.evaluate(()=>getComputedStyle(document.body).backgroundColor))!=="rgb(242, 242, 247)")failures.push(`[${w}] Log background differs`);
  await tab("calendar");await page.click('button[data-view="day"]');await page.waitForTimeout(300);
  const tl=await page.evaluate(()=>{const t=document.querySelector("#calTimeline .tl"),r=t.getBoundingClientRect();return [...t.querySelectorAll(".tlles")].map(b=>{const x=b.getBoundingClientRect();return x.top>=r.top-1&&x.bottom<=r.bottom+1})});
  if(!tl.length||tl.some(x=>!x))failures.push(`[${w}] timeline lessons outside their hour: ${JSON.stringify(tl)}`);
  await ctx.close();
}
await browser.close();server.close();
if(failures.length){console.error("FAIL\n"+failures.join("\n"));process.exit(1);}console.log("audit-fixes: ok");
