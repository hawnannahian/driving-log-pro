// Remove a course that has lessons: lessons become individual, Undo restores exactly (synthetic). Run: node tests/browser/course-remove.mjs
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
 state.courses=[{id:"cA",student:"Test Student",sid:"s1",hours:4,price:100,date:"2026-01-01"},{id:"cB",student:"Test Student",sid:"s1",hours:2,price:50,date:"2026-01-01"},{id:"cC",student:"Test Student",sid:"s1",hours:2,price:50,date:"2026-01-01"},{id:"cD",student:"Test Student",sid:"s1",hours:2,price:50,date:"2026-01-01"}];
 state.coursePayments=[{id:"pB",course:"cB",amount:50,date:"2026-01-02"}];
 const L=(id,d,c,extra={})=>({id,type:"Lesson",date:d,start:"10:00",end:"12:00",student:"Test Student",sid:"s1",done:true,course:c,car:"manual",rate:25,cost:0,paid:false,...extra});
 state.entries=[L("a1","2026-02-01","cA",{courseTransferPaid:50,courseTransferDate:"2026-01-20"}),L("a2","2026-02-02","cA"),L("b1","2026-02-03","cB"),L("c1","2026-02-04","cC",{courseAlloc:[{c:"cC",h:1},{c:"cD",h:1}]})];save();
 const srt=a=>[...a].sort((x,y)=>x.id<y.id?-1:1),snap=()=>JSON.stringify([srt(state.entries),srt(state.courses),srt(state.coursePayments)]);const before=snap();
 removeCourseWithLessons(courseById("cB"));o.refusedPaid=snap()===before;       // has a payment
 removeCourseWithLessons(courseById("cC"));o.refusedShared=snap()===before;      // shared with another course
 removeCourseWithLessons(courseById("cA"));
 const a1=state.entries.find(e=>e.id==="a1"),a2=state.entries.find(e=>e.id==="a2");
 o.gone=!courseById("cA");o.unlinked=!a1.course&&!a2.course&&!a1.courseAlloc;o.a1paid=a1.paid===true&&!("courseTransferPaid" in a1);o.a2paid=a2.paid===false;o.rate=a1.rate===25&&a2.rate===25;
 o.stats=studentStats(state.students[0]).unpaid;   // a2 = 2h*25 individual unpaid, plus cB paid, cC due 50
 o.toastText=document.getElementById("toast").textContent;o.gone0=o.gone;document.querySelector("#toast .toast-undo")?.click();
 o.restored=snap()===before;
 return o;});
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))fails.push(`${m}: got ${JSON.stringify(a)} expected ${JSON.stringify(b)}`);};
eq(r.refusedPaid,true,"refuses while the course has payments");eq(r.refusedShared,true,"refuses lessons shared with another course");
eq(r.gone,true,"course removed");eq(r.unlinked,true,"lessons unlinked");eq(r.a1paid,true,"retained receipt turns back into paid");eq(r.a2paid,true,"unpaid lesson stays unpaid");eq(r.rate,true,"own rate kept");
eq(r.stats,150,"unpaid = a2 50 + cC 50 + cD 50");eq(r.restored,true,"Undo restores every record exactly");
if(errs.length)fails.push("page errors: "+errs.join("|"));
await browser.close();server.close();
if(fails.length){console.error("COURSE REMOVE FAIL\n"+fails.join("\n"));process.exit(1);}console.log("Course remove OK: lessons become individual, Undo restores exactly.");
