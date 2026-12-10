const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("v1.214: new lessons and courses carry the student id",()=>{
 assert.match(app,/const sidOf=name=>/);
 assert.match(app,/e\.sid=sidOf\(e\.student\)\|\|e\.sid;/);
 assert.equal((app.match(/const c=\{id:uid\(\),sid:s\.id,student:s\.name,/g)||[]).length,3);
 assert.match(app,/id:uid\(\),sid:sidOf\(student\),date/);
});
test("duplicate phone blocked",()=>assert.match(app,/This phone number already belongs to/));
