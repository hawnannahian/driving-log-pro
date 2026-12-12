const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync("app.js","utf8");
test("v1.267: Next Day rows show a car-switch hint only for back-to-back lessons with a different car",()=>{
  assert.match(app,/p\.end===e\.start&&carOf\(p\)!==carOf\(e\)/);
  assert.match(app,/class="carswap"/);
});
