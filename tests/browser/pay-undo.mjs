// Undo after Mark paid / swipe-to-pay (synthetic data only). Run: node tests/browser/pay-undo.mjs
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml",".mp3":"audio/mpeg"};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}res.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(res);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});const page=await ctx.newPage();
const fails=[],errs=[];const IGNORE=/hisnmuslim|net::ERR|Failed to load resource|favicon/i;
page.on("pageerror",e=>errs.push("pageerror: "+e.message));page.on("console",m=>{if(m.type()==="error"&&!IGNORE.test(m.text()))errs.push("console: "+m.text().slice(0,160));});
page.on("dialog",d=>d.accept());
const ok=(c,msg)=>{if(!c)fails.push(msg);};const eq=(a,b,msg)=>{if(JSON.stringify(a)!==JSON.stringify(b))fails.push(`${msg}: got ${JSON.stringify(a)} expected ${JSON.stringify(b)}`);};
await page.goto(`http://localhost:${port}/index.html`);await page.waitForTimeout(700);
// Synthetic data only: one unpaid lesson today, one without a "paid" key at all.
const today=await page.evaluate(()=>dateISO(new Date()));
await page.evaluate(t=>{state.entries=[{id:"t1",type:"Lesson",date:t,start:"09:00",end:"10:00",student:"Test Student A",rate:20,paid:false},{id:"t2",type:"Lesson",date:t,start:"11:00",end:"12:00",student:"Test Student B",rate:20}];state.students=[];save();},today);
const paid=id=>page.evaluate(id=>{const e=state.entries.find(x=>x.id===id);return "paid" in e?e.paid:"missing";},id);
const vis=sel=>page.locator(sel).filter({visible:true}).first();
const clickTab=t=>page.evaluate(t=>document.querySelector(`[data-tab="${t}"]`).click(),t);
await clickTab("log");await page.waitForTimeout(300);
// The green swipe label exists only while swiping, so the list is never wider than the screen.
eq(await page.evaluate(()=>{const r=document.querySelector("#logList .payrow");const l=document.getElementById("logList");return [getComputedStyle(r,"::after").display,l.scrollWidth<=l.clientWidth];}),["none",true],"no hidden overflow at rest");
eq(await page.evaluate(()=>{const r=document.querySelector("#logList .payrow");r.classList.add("swiping");const d=getComputedStyle(r,"::after").display;r.classList.remove("swiping");return d;}),"flex","label shows while swiping");
for(const [id,before] of [["t1",false],["t2","missing"]]){
  await vis(`.markpaid[data-pay="${id}"]`).click();await page.waitForTimeout(150);
  eq(await paid(id),true,`${id} paid after Mark paid`);
  ok(await page.isVisible("#toast.show .toast-undo"),`${id}: Undo button visible`);
  const pe=await page.$eval("#toast",t=>getComputedStyle(t).pointerEvents);eq(pe,"auto",`${id}: toast clickable`);
  const box=await page.$eval(".toast-undo",b=>{const r=b.getBoundingClientRect();return [r.width>=44,r.height>=44];});eq(box,[true,true],`${id}: 44px touch target`);
  await page.click("#toast .toast-undo");await page.waitForTimeout(150);
  eq(await paid(id),before,`${id} restored exactly by Undo`);
  eq(await page.textContent("#toast"),"Payment undone",`${id}: undone message`);
  ok(!(await page.$("#toast .toast-undo")),`${id}: no Undo on the second toast`);
  ok(await page.locator(`.markpaid[data-pay="${id}"]`).filter({visible:true}).count()>0,`${id}: Mark paid button is back`);
}
// Undo after the lesson was changed elsewhere does nothing harmful; plain toasts stay non-clickable.
await vis('.markpaid[data-pay="t1"]').click();await page.waitForTimeout(150);
await page.evaluate(()=>{state.entries.find(x=>x.id==="t1").paid=false;save();});
await page.click("#toast .toast-undo");eq(await paid("t1"),false,"stale Undo leaves the newer value");
await page.evaluate(()=>toast("Plain message"));eq(await page.$eval("#toast",t=>getComputedStyle(t).pointerEvents),"none","plain toast not clickable");
await page.waitForTimeout(6300);ok(!(await page.isVisible("#toast.show")),"toast hides");
await browser.close();server.close();
if(errs.length)fails.push(...errs);
if(fails.length){console.error("FAIL\n"+fails.join("\n"));process.exit(1);}
console.log("pay-undo: all checks passed");
