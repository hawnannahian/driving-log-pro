// Payment accounting invariants on seeded SYNTHETIC data. Run: node tests/browser/payment-invariants.mjs
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml"};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const browser=await chromium.launch();const page=await browser.newPage();const errs=[],fails=[];page.on("pageerror",e=>errs.push(e.message));page.on("dialog",d=>d.accept());
await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(600);
const r=await page.evaluate(()=>{
 let seed=777;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)],f=[];
 const r2=x=>Math.round(x*100)/100,chk=(c,m)=>{if(!c)f.push(m);};
 for(let run=0;run<60;run++){
  state.students=[{id:"s1",name:"Test Student",phone:"+3519000111"}];state.courses=[];state.coursePayments=[];state.entries=[];
  const nC=1+Math.floor(rnd()*3);
  for(let i=0;i<nC;i++){const h=1+Math.floor(rnd()*6),price=h*pick([20,25,30]);state.courses.push({id:"c"+i,student:"Test Student",sid:"s1",hours:h,price,date:"2026-01-0"+(i+1)});
   const np=Math.floor(rnd()*3);for(let j=0;j<np;j++)state.coursePayments.push({id:`p${i}_${j}`,course:"c"+i,amount:r2(price*rnd()*0.8+1),date:"2026-01-10"});}
  let k=0;const nL=Math.floor(rnd()*7);
  for(let j=0;j<nL;j++){const course=rnd()<.7?pick(state.courses).id:undefined,e={id:"e"+(k++),type:"Lesson",date:"2026-02-0"+(1+j%8),start:"10:00",end:"11:00",student:"Test Student",sid:"s1",done:true,course,car:"manual",rate:25,cost:0,paid:rnd()<.4};
   if(course&&rnd()<.4)e.courseTransferPaid=r2(10+rnd()*40);state.entries.push(e);}
  save();const stu=state.students[0],st=()=>studentStats(stu);
  const C=state.courses,active=state.coursePayments.filter(p=>!p.voidedAt);
  // A. due/over identity and bounds for every course
  for(const c of C){const due=courseDue(c),over=courseOver(c),paid=coursePaid(c),ret=courseRetained(c);
   chk(due>=0&&over>=0,"due/over never negative "+run);chk(due===0||over===0,"due and over are never both positive "+run);
   chk(Math.abs(due-over-(c.price-paid-ret))<.011,"due - over = price - paid - retained "+run);}
  // B. Total paid = course payments + retained receipts + individual paid lessons
  const L=lessonsOf(stu),D=L.filter(isDone),exp=r2(C.reduce((a,c)=>a+coursePaid(c),0)+L.reduce((a,e)=>a+(Number(e.courseTransferPaid)||0),0)+D.filter(e=>!e.pkg&&!isCourseLesson(e)&&e.paid).reduce((a,e)=>a+income(e),0));
  chk(Math.abs(st().paid-exp)<.011,"Total paid breakdown "+run);
  // C. voiding a payment lowers Total paid by exactly its amount, and un-voiding restores it
  if(active.length){const p=pick(active),before=st().paid,dueBefore=st().unpaid;p.voidedAt="2026-03-01T00:00:00Z";
   chk(Math.abs(before-st().paid-p.amount)<.011,"void lowers Total paid by the amount "+run);
   delete p.voidedAt;chk(st().paid===before&&st().unpaid===dueBefore,"un-void restores totals "+run);}
  // D. removing a retained receipt lowers Total paid by that receipt (cash is never invented)
  const rl=state.entries.find(e=>Number(e.courseTransferPaid)>0);
  if(rl){const b=st().paid,amt=rl.courseTransferPaid;delete rl.courseTransferPaid;chk(Math.abs(b-st().paid-amt)<.011,"receipt removal lowers Total paid by the receipt "+run);}
  // E. Outstanding = sum of course dues + unpaid individual lessons
  const un=r2(C.reduce((a,c)=>a+courseDue(c),0)+lessonsOf(stu).filter(isDone).reduce((a,e)=>a+unpaidAmt(e),0));
  chk(Math.abs(st().unpaid-un)<.011,"Outstanding breakdown "+run);
 }
 // F. Remove receipt + Undo puts back exactly the same receipt
 state.students=[{id:"s1",name:"Test Student",phone:"+3519000111"}];state.courses=[{id:"cX",student:"Test Student",sid:"s1",hours:2,price:50,date:"2026-01-01"}];state.coursePayments=[];
 state.entries=[{id:"x1",type:"Lesson",date:"2026-02-01",start:"10:00",end:"12:00",student:"Test Student",sid:"s1",done:true,course:"cX",car:"manual",rate:25,cost:0,paid:false,courseTransferPaid:50,courseTransferDate:"2026-01-20"}];save();
 const b0=JSON.stringify(state.entries),p0=studentStats(state.students[0]).paid;removeRetainedReceipt("x1");
 chk(studentStats(state.students[0]).paid===p0-50,"receipt removed lowers Total paid");document.querySelector("#toast .toast-undo").click();
 chk(JSON.stringify(state.entries)===b0&&studentStats(state.students[0]).paid===p0,"receipt Undo restores exactly");
 return f;});
if(r.length)fails.push(...r.slice(0,10));
if(errs.length)fails.push("page errors: "+errs.join("|"));
await browser.close();server.close();
if(fails.length){console.error("PAYMENT INVARIANTS FAIL\n"+fails.join("\n"));process.exit(1);}console.log("Payment invariants OK: 60 seeded synthetic scenarios (due/over identity, Total paid breakdown, void/un-void, receipt removal, Outstanding).");
