const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),vm=require("vm");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
const c={vehOf:e=>({transmission:e.v==="a"?"Automatic":"Manual"})};vm.createContext(c);
vm.runInContext(app.match(/^function carSummary[\s\S]*?return \{\.\.\.out,total\};\}$/m)[0],c);
const E=[{id:"1",type:"Fuel",v:"m",date:"2026-12-01",cost:10.1},{id:"2",type:"Repair",v:"a",date:"2026-12-02",cost:100},{id:"3",type:"Fuel",v:"a",date:"2026-11-30",cost:20.2},
  {id:"4",type:"Refund",v:"m",date:"2026-12-03",cost:25,detail:{related:"2"}},{id:"5",type:"Refund",v:"m",date:"2026-12-04",cost:5},{id:"6",type:"Lesson",v:"m",date:"2026-12-01",cost:999},{id:"7",type:"Note",date:"2026-12-01",cost:999}];
const get=(type,month)=>{const s=c.carSummary(E,type,month);assert.equal(s.total.value,s.manual.value+s.automatic.value);return[s.manual.value,s.automatic.value,s.total.value];};
test("category and month totals per car, in cents",()=>{
  assert.deepStrictEqual(get("Fuel",""),[1010,2020,3030]);
  assert.deepStrictEqual(get("Fuel","2026-12"),[1010,0,1010]);
  assert.deepStrictEqual(get("Insurance",""),[0,0,0]);
});
test("a refund is subtracted once and follows the expense it is linked to",()=>{
  assert.deepStrictEqual(get("Repair",""),[0,7500,7500]);
  assert.deepStrictEqual(get("Refund",""),[500,2500,3000]);
  assert.deepStrictEqual(get("",""),[510,9520,10030]);
});
