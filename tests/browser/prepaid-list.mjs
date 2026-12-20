// Prepaid balance by student: rows add up to the total (synthetic data only). Run: node tests/browser/prepaid-list.mjs
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml"};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const browser=await chromium.launch();const page=await browser.newPage();const errs=[],fails=[];page.on("pageerror",e=>errs.push(e.message));page.on("dialog",d=>d.accept());
await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(600);
const r=await page.evaluate(async()=>{const o={};
 state.students=Array.from({length:8},(_,i)=>({id:"s"+i,name:i<2?"Sam Test":"Student "+i,phone:"+3519000"+(100+i)}));
 state.courses=[];state.coursePayments=[];state.entries=[];
 const addCourse=(id,st,sid,hours,price,paid)=>{state.courses.push({id,student:st,sid,hours,price,date:"2026-01-01"});if(paid)state.coursePayments.push({id:"p"+id,course:id,amount:paid,date:"2026-01-02"});};
 for(let i=0;i<8;i++)addCourse("c"+i,state.students[i].name,"s"+i,10,200,100+i*10);
 addCourse("c8","Student 3","s3",5,100,60);            // second course for the same student
 addCourse("c9","Ghost Person",undefined,4,80,40);      // no matching student record
 state.entries=[{id:"l1",type:"Lesson",date:"2026-02-01",start:"10:00",end:"12:00",student:"Student 2",sid:"s2",done:true,course:"c2",car:"manual",rate:0,cost:0,paid:false}];
 state.entries.push({id:"m1",type:"Lesson",date:"2026-02-02",start:"10:00",end:"11:00",student:"Sam Test",sid:"s0",done:true,car:"manual",rate:0,cost:0,paid:false},{id:"m2",type:"Lesson",date:"2026-02-03",start:"10:00",end:"11:00",student:"Sam Test",sid:"s0",done:true,car:"automatic",rate:0,cost:0,paid:false});
 save();render();
 const rows=prepaidRows(),sum=Math.round(rows.reduce((t,x)=>t+x.bal,0)*100)/100;
 o.carsS0=JSON.stringify(rows.find(x=>x.id==="s0").cars);o.carsS4=JSON.stringify(rows.find(x=>x.id==="s4").cars);o.sumOk=sum===prepaidBalance();o.n=rows.length;o.sorted=rows.every((x,i)=>!i||rows[i-1].bal>=x.bal);
 o.sameNameApart=rows.filter(x=>x.name==="Sam Test").length===2;o.s3=rows.find(x=>x.id==="s3").bal;o.ghost=!!rows.find(x=>x.name==="Ghost Person"&&x.id==="");
 switchTab("reports");await new Promise(r=>setTimeout(r,500));
 o.closedByDefault=!document.getElementById("prepaidList").classList.contains("open")&&document.getElementById("prepaidList").inert;document.getElementById("prepaidToggle").click();o.openAfterTap=document.getElementById("prepaidList").classList.contains("open")&&!document.getElementById("prepaidList").inert&&document.getElementById("prepaidToggle").getAttribute("aria-expanded")==="true";o.shown=document.querySelectorAll("#prepaidList .pl-row").length;o.more=!!document.getElementById("prepaidMore");
 document.getElementById("prepaidMore").click();o.all=document.querySelectorAll("#prepaidList .pl-row").length;
 o.overflow=document.documentElement.scrollWidth>innerWidth;o.hiddenWhenNone=(()=>{state.courses=[];state.coursePayments=[];render();return document.getElementById("prepaidList").classList.contains("hidden");})();
 return o;});
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))fails.push(`${m}: got ${JSON.stringify(a)} expected ${JSON.stringify(b)}`);};
eq(r.carsS0,JSON.stringify(["automatic","manual"]),"student with both gears shows both");eq(r.carsS4,"[]","no lessons, no car icon");eq(r.sumOk,true,"rows add up to prepaidBalance");eq(r.sorted,true,"biggest first");eq(r.sameNameApart,true,"same-name students stay separate");eq(r.s3,190,"two courses of one student add up (130 + 60)");
eq(r.ghost,true,"course without a student record still listed");eq(r.closedByDefault,true,"list closed by default");eq(r.openAfterTap,true,"tap on the card opens it");eq(r.shown,5,"top 5 shown");eq(r.more,true,"See all button");eq(r.all,r.n,"See all shows everyone");eq(r.overflow,false,"no horizontal overflow");eq(r.hiddenWhenNone,true,"hidden when nobody has prepaid money");
if(errs.length)fails.push("page errors: "+errs.join("|"));
await browser.close();server.close();
if(fails.length){console.error("PREPAID LIST FAIL\n"+fails.join("\n"));process.exit(1);}console.log("Prepaid list OK: rows add up to the total, sorted, same names apart, top 5 + see all.");
