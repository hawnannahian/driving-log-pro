const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),css=fs.readFileSync(__dirname+"/../styles.css","utf8");
test("per-car month line is expense-sheet only (lesson sheet regression from v1.295)",()=>{
  assert.match(app,/function fillVehMonth\(\)\{const d=\$\("recordDialog"\);if\(d\.dataset\.view==="history"\|\|d\.dataset\.mode!=="expense"\)return;/);
  assert.ok(css.includes('#recordDialog:not([data-mode="expense"]) #vehCard .veh-mo{display:none!important}'));
});
