// Editing a record keeps fields the form does not manage (synthetic data only). Run: node tests/browser/edit-preserve.mjs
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
page.on("dialog",d=>d.accept());
await page.goto(`http://localhost:${port}/index.html`);await page.waitForFunction(()=>typeof dateISO==="function");await page.waitForTimeout(1200);
const t=await page.evaluate(()=>dateISO(new Date()));
await page.evaluate(t=>{state.entries=[
 {id:"o1",type:"Other Expense",date:t,cost:3470,comment:"Test car",legacyLink:"pkg-legacy-1",meta:{src:"import",n:2}},
 {id:"f1",type:"Fuel",date:t,cost:60,litres:30,km:1000,futureField:true},
 {id:"l1",type:"Lesson",date:t,start:"09:00",end:"10:00",student:"Test Student",rate:20,paid:false,done:true,actualMin:60,legacyDeletedAt:"2026-01-01"}];state.students=[];save();},t);
const rec=id=>page.evaluate(id=>JSON.parse(JSON.stringify(state.entries.find(e=>e.id===id))),id);
const edit=async(id,fn)=>{await page.evaluate(id=>openRecord(id),id);await page.waitForTimeout(500);if(fn)await fn();await page.click("#saveRecord");await page.waitForTimeout(500);};
// 1. expense: Other -> Insurance (v1.343: Purchase is no longer a tile)
await edit("o1",()=>page.click('#typeChips [data-type="Insurance"]'));
let r=await rec("o1");
eq([r.type,r.cost,r.comment],["Insurance",3470,"Test car"],"expense retyped, amount kept");
eq([r.legacyLink,r.meta],["pkg-legacy-1",{src:"import",n:2}],"unknown fields kept after edit");
// 2. fuel -> maintenance: litres/km are form fields and must still go; the unknown field stays
await edit("f1",()=>page.click('#typeChips [data-type="Repair"]'));
r=await rec("f1");
eq([r.type,"litres" in r,r.futureField],["Repair",false,true],"form-managed litres removed, unknown kept");
// 3. lesson edited (comment only): unknown field and completion kept
await edit("l1",()=>page.evaluate(()=>{$("fComment").value="note";}));
r=await rec("l1");
eq([r.comment,r.done,r.actualMin,r.legacyDeletedAt],["note",true,60,"2026-01-01"],"lesson edit keeps completion and unknown field");
// 4. a brand-new expense gets no stray fields from anywhere
await page.evaluate(()=>{document.querySelector('[data-tab="log"]').click();});await page.waitForTimeout(300);
await page.evaluate(()=>[...document.querySelectorAll("button")].find(x=>/Add expense/.test(x.textContent)&&x.offsetParent).click());await page.waitForTimeout(400);
await page.click('#typeChips [data-type="Insurance"]');await page.fill("#fCost","99");await page.click("#saveRecord");await page.waitForTimeout(400);
const n=await page.evaluate(()=>JSON.parse(JSON.stringify(state.entries.find(e=>e.type==="Insurance"&&Number(e.cost)===99))));
ok(n&&!("legacyLink" in n)&&!("futureField" in n)&&!("meta" in n),"new record has no carried-over fields");
// unit check of the helper
eq(await page.evaluate(()=>keepUnmanaged({id:"a",type:"Fuel"},{id:"a",type:"Lesson",actualMin:5,x:1})),{id:"a",type:"Fuel",x:1},"helper keeps only unmanaged fields");
await browser.close();server.close();
if(errs.length)fails.push(...errs);
if(fails.length){console.error("FAIL\n"+fails.join("\n"));process.exit(1);}
console.log("edit-preserve: all checks passed");
