const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("Log 'Expenses today' uses carSummary, which skips lessons (lesson fees are not expenses)",()=>{
  assert.match(app,/\$\("logExpensesToday"\)\.textContent=euro\(carSummary\(state\.entries,"",dateISO\(new Date\(\)\)\)\.total\.cents\/100\)/);
  const src=app.slice(app.indexOf("function carSummary"),app.indexOf("let carSumRange"));
  const carSummary=new Function("vehOf",src+";return carSummary;")(e=>({transmission:e.car==="automatic"?"Automatic":"Manual"}));
  const d="2026-12-13",s=carSummary([{type:"Lesson",date:d,cost:25},{type:"Fuel",date:d,cost:32,car:"manual"},{type:"Fuel",date:d,cost:10,car:"automatic"},{type:"Note",date:d,cost:9},{type:"Fuel",date:"2026-12-12",cost:5}],"",d);
  assert.equal(s.total.cents,4200);
});
