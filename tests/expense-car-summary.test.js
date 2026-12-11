const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),vm=require("vm");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
const c={vehOf:e=>({transmission:e.v==="a"?"Automatic":"Manual"})};vm.createContext(c);
vm.runInContext(app.match(/^function carSummary[\s\S]*?count:manual\.count\+automatic\.count\}\};\}$/m)[0],c);
const E=[{type:"Fuel",v:"m",date:"2026-12-01",cost:10.1},{type:"Repair",v:"a",date:"2026-12-02",cost:100},{type:"Fuel",v:"a",date:"2026-11-30",cost:20.2},{type:"Lesson",v:"m",date:"2026-12-01",cost:999},{type:"Note",date:"2026-12-01",cost:999}];
const get=(type,month)=>{const s=c.carSummary(E,type,month);return[s.manual.cents,s.automatic.cents,s.total.cents];};
test("category and month totals per car, in cents",()=>{
  assert.deepStrictEqual(get("Fuel",""),[1010,2020,3030]);
  assert.deepStrictEqual(get("Fuel","2026-12"),[1010,0,1010]);
  assert.deepStrictEqual(get("",""),[1010,12020,13030]);
});
test("the Refund tile is only shown for an existing Refund record",()=>assert.match(app,/b\.dataset\.type==="Refund"&&\$\("fType"\)\.value!=="Refund"/));
