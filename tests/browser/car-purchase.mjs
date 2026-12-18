// Car purchase expense type (synthetic data only). Run: node tests/browser/car-purchase.mjs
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
await page.goto(`http://localhost:${port}/index.html`);await page.waitForFunction(()=>typeof dateISO==="function");await page.waitForTimeout(800);
const r=await page.evaluate(()=>{const t=dateISO(new Date());state.entries=[{id:"f1",type:"Fuel",date:t,cost:60},{id:"p1",type:"Car Purchase",date:t,cost:3470,detail:{title:"Test car"}},{id:"o1",type:"Other Expense",date:t,cost:15}];state.students=[];save();
 return {types:TYPES.includes("Car Purchase"),label:typeLabel("Car Purchase"),total:totals(state.entries).expenses,car:carSummary(state.entries,"",t.slice(0,7)).total.cents,only:carSummary(state.entries,"Car Purchase","").total.cents};});
eq(r,{types:true,label:"Car purchase",total:3545,car:354500,only:347000},"purchase counts in total spending (all together)");
// Reports: own category, same total
await page.evaluate(()=>document.querySelector('[data-tab="reports"]').click());await page.waitForTimeout(1500);
eq(await page.evaluate(()=>[...document.querySelectorAll(".donutleg span")].map(s=>s.textContent)),["Fuel","Maintenance","Insurance","Other","Car purchase"],"dashboard categories");
eq(await page.evaluate(()=>[...document.querySelectorAll(".donutleg b")].map(s=>s.textContent.replace(/\s/g," ")).at(4)),"3 470,00 €","dashboard purchase amount");
// Expense sheet: the tile sets the type and the save label; History shows its own row
await page.evaluate(()=>document.querySelector('[data-tab="log"]').click());await page.waitForTimeout(400);
await page.evaluate(()=>[...document.querySelectorAll("button")].find(x=>/Add expense/.test(x.textContent)&&x.offsetParent).click());await page.waitForTimeout(400);
await page.click('#typeChips [data-type="Car Purchase"]');
eq(await page.evaluate(()=>[$("fType").value,$("saveRecord").textContent]),["Car Purchase","Save Purchase"],"tile selects the type");
eq(await page.evaluate(()=>getComputedStyle($("typeChips")).gridTemplateColumns.split(" ").length),5,"five tiles in one row at 390px");
await page.evaluate(()=>{const h=[...document.querySelectorAll("#recordDialog button")].find(x=>/History/.test(x.textContent)&&x.offsetParent);h.click();});await page.waitForTimeout(500);
ok(await page.evaluate(()=>[...document.querySelectorAll("#expSumCats span")].some(s=>s.textContent==="Car purchase")),"history category row");
await browser.close();server.close();
if(errs.length)fails.push(...errs);
if(fails.length){console.error("FAIL\n"+fails.join("\n"));process.exit(1);}
console.log("car-purchase: all checks passed");
