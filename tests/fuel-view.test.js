const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),vm=require("vm");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("v1.227: at most five fill-ups without litres are listed",()=>assert.match(app,/missing\.slice\(0,5\)/));
test("v1.226: Fuel report says which car is missing what",()=>{
  const c={vehicles:()=>[{id:"m",name:"Manual car"},{id:"a",name:"Automatic car"}],vehId:e=>e.v};vm.createContext(c);
  vm.runInContext([/^const byReading=.*$/m,/^function carKmStats.*$/m,/^function fuelTodoFor.*$/m].map(r=>app.match(r)[0]).join("\n"),c);
  const f=(v,date,km)=>({type:"Fuel",v,date,km,cost:10});
  assert.deepStrictEqual([...c.fuelTodoFor([f("m","2026-12-01",100)])],["Manual car: add 1 more odometer reading."]);
  assert.match(c.fuelTodoFor([f("a","2026-12-01",500),f("a","2026-12-02",400)])[0],/higher than 500 km/);
  assert.equal(c.fuelTodoFor([f("m","2026-12-01",100),f("m","2026-12-02",200)]).length,0);
});
