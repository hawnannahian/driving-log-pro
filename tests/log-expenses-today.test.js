const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),html=fs.readFileSync(__dirname+"/../index.html","utf8");
test("Log 'Expenses today' uses carSummary, which skips lessons (lesson fees are not expenses)",()=>{
  assert.match(app,/\$\("logExpensesToday"\)\.textContent=euro\(carSummary\(state\.entries,"",dateISO\(new Date\(\)\)\)\.total\.cents\/100\)/);
  const src=app.slice(app.indexOf("function carSummary"),app.indexOf("let carSumRange"));
  const carSummary=new Function("vehOf",src+";return carSummary;")(e=>({transmission:e.car==="automatic"?"Automatic":"Manual"}));
  const d="2026-12-13",s=carSummary([{type:"Lesson",date:d,cost:25},{type:"Fuel",date:d,cost:32,car:"manual"},{type:"Fuel",date:d,cost:10,car:"automatic"},{type:"Note",date:d,cost:9},{type:"Fuel",date:"2026-12-12",cost:5}],"",d);
  assert.equal(s.total.cents,4200);assert.equal(s.manual.cents,3200);assert.equal(s.automatic.cents,1000);
});
test("Log keeps every element the app script binds to",()=>{
  for(const id of ["addRecordBtn","logSearch","logChips","logCollectedToday","logOutstandingToday","logRecordsToday","logHoursToday","logRevenueToday","logExpensesToday","logCarsTitle","logCarM","logCarA","logCarT","logList","logSort","logMenuToggle"])assert.ok(html.includes(`id="${id}"`),id);
});
