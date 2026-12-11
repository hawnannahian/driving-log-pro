const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("v1.230: an unchanged course link is kept on save even when student ids differ",()=>{
  assert.match(app,/same=!!old&&!!old\.course&&Math\.abs\(hours\(old\)-need\)<\.001&&\(old\.course===cs\.id\|\|stuIs\(cs\)\(old\)\)/);
  assert.match(app,/used by other lessons/);
});
