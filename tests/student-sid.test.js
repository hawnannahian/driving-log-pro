const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
test("v1.214: new lessons and courses carry the student id",()=>{
 assert.match(app,/const sidOf=name=>/);
 assert.match(app,/e\.sid=resolvedId\|\|sidOf\(e\.student\)\|\|e\.sid;/);
 assert.equal((app.match(/const c=\{id:uid\(\),sid:s\.id,student:s\.name,/g)||[]).length,3);
 assert.match(app,/sid:stuObj&&stuObj\.id\|\|sidOf\(student\),date/);
});
test("duplicate phone blocked",()=>assert.match(app,/This phone number already belongs to/));

test("v1.231: stuIs matches a course that has a name field by its student, not by its title",()=>{
  const src=require("fs").readFileSync(__dirname+"/../app.js","utf8");
  const m=src.match(/const stuIs=[^\n]+/)[0];
  const sameName=(a,b)=>String(a||"").trim().toLowerCase()===String(b||"").trim().toLowerCase();
  const stuIs=new Function("sameName",m+";return stuIs;")(sameName);
  const course={id:"c1",sid:"s1",student:"Test Student",name:"Prepaid payment"};
  assert.ok(stuIs(course)(course),"a named course matches itself");
  assert.ok(stuIs(course)({student:"Test Student",sid:"s1"}));
  assert.ok(!stuIs(course)({student:"Other",sid:"s2"}));
  assert.ok(stuIs({id:"s1",name:"Test Student"})(course));
});

test("v1.255: a delayed tap cannot pick a suggestion, and short phone prefixes do not suggest",()=>{
  assert.match(app,/performance\.now\(\)-ev\.timeStamp>400/);
  assert.match(app,/from==="phone"&&q\.replace\(\/\\D\/g,""\)\.length<6/);
});
