const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("v1.277: a past lesson that was not completed is never shown as the student's upcoming/next lesson",()=>{
  assert.match(app,/up=open_\.filter\(e=>!isPast\(e\)\)/);
  assert.match(app,/late=open_\.filter\(isPast\)/);
  assert.match(app,/Not completed \(\$\{late\.length\}\)/);
});
