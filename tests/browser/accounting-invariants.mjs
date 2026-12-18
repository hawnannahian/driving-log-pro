// Accounting invariants on seeded random SYNTHETIC data (never real records). Run: node tests/browser/accounting-invariants.mjs
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml"};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const browser=await chromium.launch();const page=await browser.newPage();const errs=[],fails=[];page.on("pageerror",e=>errs.push(e.message));page.on("dialog",d=>d.accept());
await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(600);
const r=await page.evaluate(()=>{
 let seed=12345;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)],fails=[];
 const same=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))fails.push(m+": "+JSON.stringify(a)+" vs "+JSON.stringify(b));};
 for(let run=0;run<40;run++){
  const n=2+Math.floor(rnd()*6),names=["Alex Test","Sam Test","Kim Test","Lee Test"];
  state.students=Array.from({length:n},(_,i)=>({id:"s"+i,name:pick(names),phone:"+3519000"+(100+i)}));
  state.courses=[];state.entries=[];state.coursePayments=[];
  state.students.forEach((s,i)=>{const k=Math.floor(rnd()*3);for(let j=0;j<k;j++){const c={id:`c${i}_${j}`,student:s.name,sid:rnd()<.7?s.id:undefined,hours:1+Math.floor(rnd()*8),price:20*(1+Math.floor(rnd()*5)),date:"2026-01-01"};if(rnd()<.5)c.name="Prepaid payment";state.courses.push(c);}
   const L=Math.floor(rnd()*9);for(let j=0;j<L;j++){const c=state.courses.filter(x=>x.id.startsWith("c"+i+"_"));const e={id:`e${i}_${j}`,type:"Lesson",date:"2026-02-"+String(1+j).padStart(2,"0"),start:"10:00",end:rnd()<.3?"12:00":"11:00",student:s.name,sid:rnd()<.7?s.id:undefined,done:pick([true,true,false,undefined]),car:"manual",rate:20,cost:0,paid:rnd()<.3};if(c.length&&rnd()<.7)e.course=pick(c).id;state.entries.push(e);}});
  recomputeAlloc();
  const stats=()=>state.students.map(s=>studentStats(s));
  const base=stats();
  // 1. memoised (as during render) equals fresh
  same(withRC(stats),base,"memo vs fresh run"+run);
  // 1b. indexed lesson lists (during render) equal the plain scans, same order, for students, names and course/lesson records
  {const ids=l=>l.map(e=>e.id),who=[...state.students,...state.courses,...state.entries.slice(0,10),...names],fresh=who.map(w=>ids(lessonsOf(w))),cf=state.courses.map(c=>ids(courseLessons(c)));
   same(withRC(()=>who.map(w=>ids(lessonsOf(w)))),fresh,"lessonsOf indexed "+run);same(withRC(()=>state.courses.map(c=>ids(courseLessons(c)))),cf,"courseLessons indexed "+run);
   if(state.entries.some(e=>e.__p!==undefined))fails.push("index must not write fields onto records");}
  // 2. bounds and free+used identity
  for(const c of state.courses){const free=courseFreeH(c),used=courseUsedH(c),left=courseLeftH(c);if(free<0||left<0||free>c.hours+1e-9)fails.push("bounds "+c.id);if(used<=c.hours&&Math.abs(free+used-c.hours)>1e-6)fails.push("free+used "+c.id);}
  // 3. a course's free hours do not depend on its display name (the v1.231 bug)
  for(const c of state.courses){const a=courseFreeH(c),p=pooledFreeH(c);const nm=c.name;if(nm){delete c.name;same([courseFreeH(c),pooledFreeH(c)],[a,p],"name-invariant "+c.id);c.name=nm;}else{c.name="Prepaid payment";same([courseFreeH(c),pooledFreeH(c)],[a,p],"name-invariant "+c.id);delete c.name;}}
  // 3b. a course used as the reference pools exactly like its owner student (named or not)
  for(const c of state.courses){const o=c.sid&&state.students.find(x=>x.id===c.sid);if(o)same(pooledFreeH(c),pooledFreeH(o),"course ref = owner "+c.id);}
  // 4. pooled free = sum of the matching courses' free hours
  for(const s of state.students){const m=stuIs(s);same(pooledFreeH(s),Math.round(state.courses.filter(m).reduce((t,c)=>t+courseFreeH(c),0)*1e4)/1e4,"pooled "+s.id);}
 }
 return fails.slice(0,10);});
if(r.length)fails.push(...r);
if(errs.length)fails.push("page errors: "+errs.join("|"));
await browser.close();server.close();
if(fails.length){console.error("ACCOUNTING INVARIANTS FAIL\n"+fails.join("\n"));process.exit(1);}console.log("Accounting invariants OK: 40 seeded synthetic scenarios (memo = fresh, bounds, free+used, name-invariant, pooled).");
