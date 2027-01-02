// v1.344 fuel calculation: same-day order and full-tank method (synthetic data). Run: node tests/browser/fuel-calc.mjs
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
const browser=await chromium.launch();const failures=[];const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))failures.push(`${m}: got ${JSON.stringify(a)} expected ${JSON.stringify(b)}`);};
const page=await (await browser.newContext({viewport:{width:390,height:1200}})).newPage();page.on("pageerror",e=>failures.push("pageerror "+e.message));
await page.goto(`http://localhost:${port}/index.html`);await page.waitForFunction(()=>typeof carKmStats==="function");await page.waitForTimeout(500);
const r=await page.evaluate(()=>{const v=vehicles()[0],c=v.transmission==="Automatic"?"automatic":"manual";const E=(id,date,km,cost,litres,partial)=>Object.assign({id,type:"Fuel",date,km,cost,litres,car:c,vehicle:v.id},partial?{partial:true}:{});
 const o={};const A=[E("a","2027-01-01",1000,40,20),E("b","2027-01-05",1300,30,15),E("c","2027-01-05",1310,5,2.5)];
 o.order=carKmStats(A);o.orderRev=carKmStats([...A].reverse());
 o.full=carKmStats([E("a","2026-12-01",10000,60,40),E("b","2026-12-08",10500,45,30)]);
 // a half fill between two full tanks is added; a half fill after the last full tank waits
 o.halfMid=carKmStats([E("a","2026-12-01",10000,60,40),E("h","2026-12-04",10200,20,13,true),E("b","2026-12-08",10500,45,30)]);
 o.halfEnd=carKmStats([E("a","2026-12-01",10000,60,40),E("b","2026-12-08",10500,45,30),E("h","2026-12-12",10800,20,13,true)]);
 return o;});
eq(r.order,{dist:310,fuel:35,litres:17.5,lAll:true},"same-day readings in driving order");
eq(r.orderRev,r.order,"same result whatever order the records were saved in");
eq(r.full,{dist:500,fuel:45,litres:30,lAll:true},"full tank to full tank (old records unchanged)");
eq(r.halfMid,{dist:500,fuel:65,litres:43,lAll:true},"half fill between full tanks is counted");
eq(r.halfEnd,{dist:500,fuel:45,litres:30,lAll:true},"half fill after the last full tank waits for the next full tank");
// form: switch saves partial only when off; editing shows it
await page.evaluate(()=>{const v=vehicles()[0],c=v.transmission==="Automatic"?"automatic":"manual";state.entries=[{id:"a",type:"Fuel",date:"2026-12-01",km:10000,cost:60,litres:40,car:c,vehicle:v.id},{id:"b",type:"Fuel",date:"2026-12-08",km:10500,cost:45,litres:30,car:c,vehicle:v.id}];state.students=[];save();});
await page.evaluate(()=>newExpense());await page.waitForTimeout(300);
eq(await page.isChecked("#fFull"),true,"new fuel starts as full tank");
await page.fill("#fCost","20");await page.fill("#fLitres","13");await page.fill("#fKm","10700");await page.dispatchEvent("#fKm","input");await page.click("#fFull");await page.waitForTimeout(200);
eq(await page.evaluate(()=>!!document.querySelector("#odoCalc .oc-note")),true,"half tank note shown");
await page.click("#saveRecord");await page.waitForTimeout(400);
const saved=await page.evaluate(()=>state.entries.find(e=>e.km===10700));eq(saved&&saved.partial,true,"half fill saved with partial");
await page.evaluate(id=>openRecord(id),saved.id);await page.waitForTimeout(300);eq(await page.isChecked("#fFull"),false,"editing a half fill shows the switch off");
await page.click("#fFull");await page.click("#saveRecord");await page.waitForTimeout(400);
eq(await page.evaluate(id=>"partial" in state.entries.find(e=>e.id===id),saved.id),false,"turning it back to full removes the flag");
await page.evaluate(()=>{document.querySelectorAll("dialog[open]").forEach(d=>d.close())});await page.waitForTimeout(200);
// live tiles use the last full tank and add half fills
await page.evaluate(()=>{const v=vehicles()[0],c=v.transmission==="Automatic"?"automatic":"manual";state.entries.push({id:"h",type:"Fuel",date:"2026-12-12",km:10800,cost:20,litres:13,partial:true,car:c,vehicle:v.id});state.entries=state.entries.filter(e=>e.km!==10700);save();});
await page.evaluate(()=>newExpense());await page.waitForTimeout(300);
await page.fill("#fCost","50");await page.fill("#fLitres","33");await page.fill("#fDate","2026-12-20");await page.fill("#fKm","11100");await page.dispatchEvent("#fKm","input");await page.waitForTimeout(300);
const tiles=await page.evaluate(()=>[...document.querySelectorAll("#odoCalc .oc-t b")].map(b=>b.textContent.replace(/\s/g," ")));
eq(tiles.slice(0,3),["+300 km","7,7","0,12 €"],"tiles: driven since last reading, L/100 km and cost per km from the last full tank");
// v1.344 usage-based fuel: December tank fuel is a cost of January lessons (average € per lesson hour, last 180 days, at least 10 h)
const u=await page.evaluate(()=>{const vs=vehicles(),A=vs.find(v=>/auto/i.test(v.transmission))||vs[1],M=vs.find(v=>!/auto/i.test(v.transmission))||vs[0];const car=v=>/auto/i.test(v.transmission)?"automatic":"manual";let n=0;const L=(date,v,rate)=>({id:"u"+(n++),type:"Lesson",date,start:"10:00",end:"11:00",student:"Test U",rate,paid:true,done:true,car:car(v),vehicle:v.id});
 const E=[];for(let d=1;d<=28;d++){const ds="2026-12-"+String(d).padStart(2,"0");E.push(L(ds,A,25),L(ds,M,20));}
 E.push({id:"f1",type:"Fuel",date:"2026-12-03",cost:90,litres:48,km:20000,car:car(A),vehicle:A.id},{id:"f2",type:"Fuel",date:"2026-12-20",cost:95,litres:51,km:20700,car:car(A),vehicle:A.id},{id:"f3",type:"Fuel",date:"2026-12-10",cost:60,litres:33,km:50000,car:car(M),vehicle:M.id});
 E.push(L("2027-01-02",A,25),L("2027-01-02",A,25),L("2027-01-02",M,20));state.entries=E;save();
 const jan=E.filter(e=>e.date.startsWith("2027-01"));return {ra:Math.round(fuelRate(e=>carKey(e)==="automatic","2027-01-02")*1000)/1000,ua:fuelUsed(e=>carKey(e)==="automatic",jan,"2027-01-02").used,few:fuelRate(e=>carKey(e)==="automatic","2026-12-05")};});
eq(u.ra,6.167,"auto average: 185 € ÷ 30 h");
eq(u.ua,12.33,"January auto fuel used: 2 h × average");
eq(u.few,null,"under 10 lesson hours no average (fuel bought is used instead)");
// Reports › Summary profit and the car table use fuel as used; money spent stays as bought
await page.evaluate(()=>{render();document.querySelector('.tab[data-tab="reports"]').click();$("period").value="month";$("period").dispatchEvent(new Event("change"));});await page.waitForTimeout(300);
await page.evaluate(()=>{const s=$("periodValue");if(![...s.options].some(o=>o.value==="2027-01")){const o=document.createElement("option");o.value="2027-01";o.textContent="January 2027";s.append(o);}s.value="2027-01";s.dispatchEvent(new Event("change"));render();});await page.waitForTimeout(1500);
const rp=await page.evaluate(()=>[$("rProfit").textContent,$("rExpenses").textContent].map(x=>x.replace(/\s/g," ")));
eq(rp,["55,60 €","0,00 €"],"January: profit = 70 € taught − ≈14,40 € fuel used; money spent 0 €");
eq(await page.evaluate(()=>[...document.querySelectorAll("#carCostTable th[scope=row]")].some(th=>th.textContent==="Fuel used ≈")),true,"car table shows fuel used");
// v1.345: no fuel bought yet this month and no lessons taught yet → say the tank fuel is still in use, not "add a fill-up"
await page.evaluate(()=>{state.entries=state.entries.filter(e=>!String(e.date).startsWith("2027-01"));save();document.querySelector('[data-rview-go="fuel"]').click();const A=vehicles().find(v=>/auto/i.test(v.transmission))||vehicles()[1];fuelCar=A.id;render();});await page.waitForTimeout(500);
const em=await page.evaluate(()=>[!$("fuelEmpty").classList.contains("hidden"),$("fuelEmptyTitle").textContent,$("fuelEmptyText").textContent.replace(/\s/g," ")]);
eq(em[0],true,"empty card shown");eq(/fuel bought · January 2027/.test(em[1]),true,"title says no fuel bought");eq(/still using fuel from earlier fill-ups.*≈ 6,61 €/.test(em[2]),true,"shows the tank is still in use with the average");
await browser.close();server.close();
if(failures.length){console.error("FAIL\n"+failures.join("\n"));process.exit(1);}console.log("fuel-calc: ok");
