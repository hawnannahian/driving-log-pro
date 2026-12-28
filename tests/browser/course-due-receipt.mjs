// Retained lesson receipts settle course due, cash totals unchanged (synthetic). Run: node tests/browser/course-due-receipt.mjs
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml"};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const browser=await chromium.launch();const page=await browser.newPage();const errs=[],fails=[];page.on("pageerror",e=>errs.push(e.message));page.on("dialog",d=>d.accept());
await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(600);
const r=await page.evaluate(()=>{const o={};
 state.students=[{id:"s1",name:"Test Student",phone:"+3519000111"}];
 // cA: 4 h/100 EUR, nothing recorded as course payment, two 2 h lessons moved in with 50 EUR retained receipts each
 // cB: 4 h/100 EUR, 40 EUR course payment, one 1 h lesson with 25 EUR receipt -> due 35
 // cC: 2 h/50 EUR, receipts exceed price (60) -> due never negative
 state.courses=[{id:"cA",student:"Test Student",sid:"s1",hours:4,price:100,date:"2026-01-01"},{id:"cB",student:"Test Student",sid:"s1",hours:4,price:100,date:"2026-01-01"},{id:"cC",student:"Test Student",sid:"s1",hours:2,price:50,date:"2026-01-01"}];
 state.coursePayments=[{id:"pB",course:"cB",amount:40,date:"2026-01-02"}];
 const L=(id,d,c,h,paid)=>({id,type:"Lesson",date:d,start:"10:00",end:String(10+h)+":00",student:"Test Student",sid:"s1",done:true,course:c,car:"manual",rate:0,cost:0,paid:false,courseTransferPaid:paid});
 state.entries=[L("a1","2026-02-01","cA",2,50),L("a2","2026-02-02","cA",2,50),L("b1","2026-02-03","cB",1,25),L("c1","2026-02-04","cC",2,60)];
 save();render();
 const c=id=>courseById(id);
 o.dueA=courseDue(c("cA"));o.dueB=courseDue(c("cB"));o.dueC=courseDue(c("cC"));
 o.overA=courseOver(c("cA"));o.overB=courseOver(c("cB"));o.overC=courseOver(c("cC"));o.card=courseCardHTML(c("cC"),true).includes("Overpaid");
 o.paidA=coursePaid(c("cA"));o.paidB=coursePaid(c("cB"));      // course payments untouched
 const st=studentStats(state.students[0]);o.unpaid=st.unpaid;o.totalPaid=st.paid;
 state.entries.push({id:"i1",type:"Lesson",date:"2026-02-10",start:"10:00",end:"11:00",student:"Test Student",sid:"s1",done:true,car:"manual",rate:25,cost:0,paid:false});save();openProfile("s1");document.querySelector("[data-ptab=payments]").click();
 o.btnIds=[...document.querySelectorAll("#ptab-payments [data-lessonpaid]")].map(b=>b.dataset.lessonpaid).join();o.covered=document.querySelectorAll("#ptab-payments .payment-status.course").length;
 return o;});
const eq=(a,b,m)=>{if(a!==b)fails.push(`${m}: got ${a} expected ${b}`);};
eq(r.dueA,0,"cA settled by two retained receipts");eq(r.dueB,35,"cB 100-40-25");eq(r.dueC,0,"cC never negative");
eq(r.overA,0,"cA exactly settled");eq(r.overB,0,"cB not over");eq(r.overC,10,"cC 60 received on a 50 course");eq(r.card,true,"card says Overpaid");
eq(r.paidA,0,"cA course payments unchanged");eq(r.paidB,40,"cB course payments unchanged");
eq(r.unpaid,35,"student outstanding = only cB's 35");eq(r.totalPaid,40+50+50+25+60,"Total paid still counts every euro once");
eq(r.btnIds,"i1","Mark paid only on the individual lesson");eq(r.covered,4,"course lessons say Covered by course");
if(errs.length)fails.push("page errors: "+errs.join("|"));
await browser.close();server.close();
if(fails.length){console.error("COURSE DUE RECEIPT FAIL\n"+fails.join("\n"));process.exit(1);}console.log("Course due receipt OK: retained receipts settle due, cash totals unchanged.");
