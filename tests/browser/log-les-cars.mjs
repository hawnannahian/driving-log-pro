// Log › Lessons: taught lessons and earnings by car for one month (synthetic data only). Run: node tests/browser/log-les-cars.mjs
import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const require=createRequire(import.meta.url);const {chromium}=require("playwright");
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"../..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml",".mp3":"audio/mpeg"};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}res.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(res);});
await new Promise(r=>server.listen(0,r));const port=server.address().port;
const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});const page=await ctx.newPage();
const fails=[],errs=[];const IGNORE=/hisnmuslim|net::ERR|Failed to load resource|favicon/i;
page.on("pageerror",e=>errs.push("pageerror: "+e.message));page.on("console",m=>{if(m.type()==="error"&&!IGNORE.test(m.text()))errs.push("console: "+m.text().slice(0,160));});
const ok=(c,msg)=>{if(!c)fails.push(msg);};const eq=(a,b,msg)=>{if(JSON.stringify(a)!==JSON.stringify(b))fails.push(`${msg}: got ${JSON.stringify(a)} expected ${JSON.stringify(b)}`);};
await page.goto(`http://localhost:${port}/index.html`);await page.waitForFunction(()=>typeof dateISO==="function");await page.waitForTimeout(1200);
await page.evaluate(()=>{const n=new Date(),d=k=>dateISO(new Date(n.getFullYear(),n.getMonth(),Math.max(1,n.getDate()-k))),pm=dateISO(new Date(n.getFullYear(),n.getMonth()-1,15));
 state.students=[];state.entries=[
  {id:"m1",type:"Lesson",student:"Test A",date:d(1),start:"08:00",end:"09:00",rate:22,paid:true,done:true},
  {id:"m2",type:"Lesson",student:"Test B",date:d(1),start:"10:00",end:"12:00",rate:22,paid:false,done:true},
  {id:"a1",type:"Lesson",student:"Test C",date:d(2),start:"09:00",end:"10:00",rate:25,paid:false,done:true,car:"automatic"},
  {id:"x1",type:"Lesson",student:"Test D",date:d(0),start:"23:00",end:"23:30",rate:25,paid:false,car:"automatic",done:false},
  {id:"p1",type:"Lesson",student:"Test E",date:pm,start:"09:00",end:"10:00",rate:22,paid:true,done:true},
  {id:"f1",type:"Fuel",date:d(1),cost:10},{id:"f2",type:"Fuel",date:d(2),cost:8,car:"automatic"},{id:"r1",type:"Repair",date:d(1),cost:99}];save();
 document.querySelector('[data-tab="log"]').click();});await page.waitForTimeout(400);
await page.click('#logChips [data-lf="Lesson"]');await page.waitForTimeout(900);
const st=()=>page.evaluate(()=>{const t=id=>$(id).textContent.replace(/\s/g," ");return {tot:t("logLesTotal"),m:t("logLesM")+" | "+t("logLesMs"),a:t("logLesA")+" | "+t("logLesAs"),n:t("logLesN"),h:t("logLesH"),f:t("logLesF"),l:t("logLesL"),list:$("logResultCount").textContent};});
eq(await page.evaluate(()=>[!!$("logLesHero").offsetParent,!!document.querySelector("#log .log-hero:not(.log-exp)").offsetParent,!document.querySelector("#log .log-ring").offsetParent]),[true,false,true],"lessons card replaces the day card");
eq(await st(),{tot:"91,00 €",m:"66,00 € | 2 lessons · 3 h",a:"25,00 € | 1 lesson · 1 h",n:"3",h:"4 h",f:"− 18,00 €",l:"73,00 €",list:"4 records"},"this month, both cars (only taught lessons, fuel only)");
await page.click('#logLesHero .ap-seg [data-lc="automatic"]');await page.waitForTimeout(900);
eq(await st().then(s=>[s.tot,s.n,s.f,s.l,s.list]),["25,00 €","1","− 8,00 €","17,00 €","2 records"],"automatic only");
ok(await page.evaluate(()=>document.getElementById("logLesRowM").classList.contains("off")),"other car row dimmed while one car is picked");await page.click('#logLesHero .ap-seg [data-lc="all"]');await page.waitForTimeout(900);
eq((await st()).tot,"91,00 €","back to both cars");
await page.click("#logLesPrev");await page.waitForTimeout(900);
eq(await st().then(s=>[s.tot,s.n,s.f,s.list]),["22,00 €","1","0,00 €","1 record"],"previous month");
ok(!(await page.evaluate(()=>$("logLesNext").disabled)),"next enabled in the past");
await page.click("#logLesNext");await page.waitForTimeout(300);ok(await page.evaluate(()=>getComputedStyle($("logLesNext")).visibility==="hidden"),"no next link in the current month");await page.click("#logLesPrev");await page.waitForTimeout(300);
await page.click('#logChips [data-lf="expense"]');await page.waitForTimeout(400);
eq(await page.evaluate(()=>[!$("logLesHero").offsetParent,!!$("logExpHero").offsetParent]),[true,true],"expenses keep their own card");
await page.click('#logChips [data-lf="today"]');await page.waitForTimeout(300);
eq(await page.evaluate(()=>[!$("logLesHero").offsetParent,!!document.querySelector("#log .log-hero:not(.log-exp)").offsetParent]),[true,true],"today view unchanged");
await browser.close();server.close();
if(errs.length)fails.push(...errs);
if(fails.length){console.error("FAIL\n"+fails.join("\n"));process.exit(1);}
console.log("log-les-cars: all checks passed");
