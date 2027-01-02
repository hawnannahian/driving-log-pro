const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
const grab=name=>{const i=app.indexOf("function "+name+"(");let d=0,j=app.indexOf("{",i);for(let k=j;k<app.length;k++){if(app[k]==="{")d++;else if(app[k]==="}"&&--d===0)return app.slice(i,k+1);}};
const make=entries=>new Function("state","vehicles","vehId",[app.match(/^const byReading=.*$/m)[0],grab("withKmAnchors"),grab("carKmStats"),grab("kmStats")].join("\n")+";return{withKmAnchors,kmStats};")({entries},()=>[{id:"veh-m"},{id:"veh-a"}],e=>e.vehicle);
const F=(id,date,cost,litres,km,vehicle="veh-m")=>({id,type:"Fuel",date,cost,litres,km,vehicle});
test("a car with one reading this month uses the last earlier reading as start point",()=>{
  const nov=F("m0","2026-11-20",40,20,243100),late=F("m9","2026-11-28",20,10,0),dec=F("m1","2026-12-04",45,23,243400),entries=[nov,late,dec];
  const {withKmAnchors,kmStats}=make(entries),rep=[dec];
  assert.equal(kmStats(rep),null);
  const km=kmStats(withKmAnchors(rep,new Set(rep)));
  assert.equal(km.dist,300);assert.equal(km.litres,33);assert.ok(Math.abs(km.perKm-65/300)<1e-9);
});
test("a car that already has two readings in the period is unchanged",()=>{
  const a0=F("a0","2026-11-15",50,25,266000,"veh-a"),a1=F("a1","2026-12-01",62,33,266637,"veh-a"),a3=F("a3","2026-12-12",30,16,267103,"veh-a"),entries=[a0,a1,a3];
  const {withKmAnchors,kmStats}=make(entries),rep=[a1,a3];
  assert.equal(kmStats(withKmAnchors(rep,new Set(rep))).dist,466);
});
test("Fuel report shows lesson hours done and a per-car split",()=>{
  const html=fs.readFileSync(__dirname+"/../index.html","utf8");
  for(const id of ["rFuelHours","fuelHoursSplit","fuelHoursBar","fuelHoursLegend"])assert.ok(html.includes(`id="${id}"`),id);
  assert.match(app,/put\("rFuelHours",hrs>0\?num\(hrs,"h"\):""\)/);
});
