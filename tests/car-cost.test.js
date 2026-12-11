const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),vm=require("vm");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("v1.228: cost, fuel and hours are split by car",()=>{
  const c={vehicles:()=>[{id:"m",name:"Manual car"},{id:"a",name:"Automatic car"},{id:"x",name:"Unused"}],vehId:e=>e.v,
    totals:l=>({expenses:l.reduce((s,e)=>s+(e.cost||0),0),hours:l.reduce((s,e)=>s+(e.h||0),0)})};vm.createContext(c);
  vm.runInContext([/^function carKmStats.*$/m,/^function litreStats.*$/m,/^function carCostRows.*$/m].map(r=>app.match(r)[0]).join("\n"),c);
  const [m,a,...rest]=c.carCostRows([{v:"m",type:"Fuel",cost:50,litres:30,date:"2026-12-01"},{v:"m",type:"Fuel",cost:20,date:"2026-12-02"},{v:"m",type:"Maintenance",cost:30},{v:"m",type:"Lesson",h:4},{v:"a",type:"Lesson",h:2}]);
  assert.equal(rest.length,0);
  assert.deepStrictEqual([m.total,m.fuel,m.other,m.litres,m.partial,m.perHour],[100,70,30,30,true,25]);
  assert.deepStrictEqual([a.total,a.hours,a.perHour],[0,2,null]);
});
