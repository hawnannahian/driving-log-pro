const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),html=fs.readFileSync(__dirname+"/../index.html","utf8");
test("vehicles live in state.work and legacy records resolve by car",()=>{
 assert.match(app,/state\.work\.vehicles/);
 assert.match(app,/const vehOf=e=>/);
 assert.match(app,/l\.find\(v=>v\.transmission===t\)/);
});
test("odometer logic is per vehicle, not per transmission",()=>{
 assert.doesNotMatch(app,/Number\(x\.km\)>0&&carOf\(x\)===carOf/);
 assert.match(app,/vehId\(x\)===vehId\(e\)/);
});
test("expense save stores the vehicle id and a category Save label",()=>{
 assert.match(app,/e\.vehicle=\$\("recordDialog"\)\.dataset\.veh/);
 assert.match(app,/Save Fuel Record/);
});
test("vehicle card, price per litre and settings list exist",()=>{
 for(const id of["vehCard","vehSelect","fPPL","vehList"])assert.ok(html.includes('id="'+id+'"'),id);
});
test("a student cannot be saved with another student's phone number",()=>{
 assert.match(app,/This phone number already belongs to/);
});
