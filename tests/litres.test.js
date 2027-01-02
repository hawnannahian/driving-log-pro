const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),html=fs.readFileSync(__dirname+"/../index.html","utf8");
test("v1.197: Fuel form has an optional Litres field and the report tiles exist",()=>{
  for(const id of ["fLitres","rLitres","rPricePerL","rL100","rKmPerL"])assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(!/id="fLitres"[^>]*required/.test(html));
});
test("v1.197: litres is saved only on Fuel records and only when > 0 (old records keep working)",()=>{
  assert.match(app,/if\(type==="Fuel"\)\{const lt=num\(\$\("fLitres"\)\.value\);if\(lt>0\)e\.litres=round2\(lt\);if\(!\$\("fFull"\)\.checked\)e\.partial=true;\}/);
});
test("v1.197: consumption needs litres on every fill-up in the odometer span",()=>{
  assert.match(app,/lAll=fe\.length>0&&fe\.every\(e=>Number\(e\.litres\)>0\)/);
  assert.match(app,/l100:km&&km\.lAll&&km\.litres>0/);
});
test("v1.202: Log CSV has a trailing Litres column and the importer still accepts older files",()=>{
  assert.match(app,/"Km","Comment","Litres","Car"\]\.join/);
  assert.match(app,/e\.comment,Number\(e\.litres\)>0\?e\.litres:"",/);
  assert.match(app,/if\(c\.length<11\|\|/);
  assert.match(app,/if\(e\.type==="Fuel"&&num\(c\[12\]\)>0\)e\.litres=round2\(num\(c\[12\]\)\);/);
});
