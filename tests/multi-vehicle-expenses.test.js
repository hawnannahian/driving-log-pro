const test=require("node:test"),assert=require("node:assert"),fs=require("node:fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),html=fs.readFileSync(__dirname+"/../index.html","utf8"),sw=fs.readFileSync(__dirname+"/../sw.js","utf8");
test("v1.210: expense records have an optional vehicle field and suggestions",()=>{
  for(const id of ["fVehicle","vehicleOptions","expenseHistoryVehicleFilter","rVehicleFilter","vehicleExpenseRows"])assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(app,/if\(type!=="Lesson"&&type!=="Note"\)\{const vehicle=\$\("fVehicle"\)\.value\.trim\(\);if\(vehicle\)e\.vehicle=vehicle;\}/);
});
test("v1.210: odometer comparisons are scoped to the same vehicle",()=>{
  assert.match(app,/Number\(x\.km\)>0&&sameVehicle\(x,e\)/);
  assert.match(app,/Number\(x\.km\)>0&&sameVehicle\(x,scope\)/);
  assert.match(app,/const k=vehicleKey\(e\),prev=previous\.get\(k\)/);
});
test("v1.210: mixed-vehicle fuel reports never combine odometer distance",()=>{
  assert.match(app,/mixedVehicles=vehicleFilter==="all"&&odoGroups\.size>1,km=mixedVehicles\?null:kmStats\(fuelRep\)/);
  assert.match(app,/renderVehicleExpenseSummary\(rep\)/);
});
test("v1.210: expense history filtering and CSV vehicle round-trip",()=>{
  assert.match(app,/filtered=all\.filter\(e=>vehicleFilterMatches\(e,expenseHistoryVehicleFilter\)/);
  assert.match(app,/"Litres","Vehicle"\]\.join/);
  assert.match(app,/if\(c\.length>13&&uncell\(c\[13\]\)\.trim\(\)\)e\.vehicle=uncell\(c\[13\]\)\.trim\(\)/);
  assert.match(app,/vehicleKey\(e\)\]\.join/);
});
test("v1.210: old records are not auto-assigned during load",()=>{
  const load=app.match(/function load\(\)\{[\s\S]*?\n\}/)?.[0]||"";
  assert.ok(load);
  assert.doesNotMatch(load,/vehicle\s*=/);
  assert.match(app,/const vehicleLabel=e=>String\(e&&e\.vehicle\|\|""\)\.trim\(\)/);
});
test("v1.210: service worker cache is bumped",()=>assert.match(sw,/const CACHE="nahians-schedule-cache-v274"/));
