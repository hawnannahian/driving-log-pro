const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),vm=require("vm");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),pick=re=>app.match(re)[0];
function ctx(){
 const c={state:{students:[{id:"A",name:"Sam Test"},{id:"B",name:"Sam Test"}],entries:[
  {id:"1",type:"Lesson",student:"Sam Test",sid:"A"},{id:"2",type:"Lesson",student:"Sam Test",sid:"B"},{id:"3",type:"Lesson",student:"Sam Test"},{id:"4",type:"Lesson",student:"Other",sid:"C"}],
  courses:[{id:"c1",student:"Sam Test",sid:"A"},{id:"c2",student:"Sam Test",sid:"B"},{id:"c3",student:"Sam Test"}]},courses:()=>c.state.courses,courseFreeH:x=>({c1:1,c2:2,c3:4}[x.id]),round4:x=>x};
 vm.createContext(c);
 vm.runInContext("let _rc=null;\n"+[/^const _nm=.*$/m,/^const sameName=.*$/m,/^const nameCount=.*$/m,/^const stuIs=.*$/m,/^const rcIndex=.*$/m,/^const lessonsOf=[\s\S]*?return r;};$/m,/^const pooledFreeH=.*$/m].map(pick).join("\n")+"\nthis.stuIs=stuIs;this.lessonsOf=lessonsOf;this.pooledFreeH=pooledFreeH;",c);return c;}
test("v1.214 step 2: same-name students stay apart when records carry an id",()=>{
 const c=ctx(),A=c.state.students[0],B=c.state.students[1];
 assert.deepEqual(c.lessonsOf(A).map(e=>e.id),["1"],"v1.233: a record with no id is not given to either of two same-name students");
 assert.deepEqual(c.lessonsOf(B).map(e=>e.id),["2"]);
 assert.equal(c.pooledFreeH(A),1);
 assert.equal(c.pooledFreeH(B),2);
});
test("v1.214 step 2: records without an id still match by name; plain names work",()=>{
 const c=ctx();
 assert.deepEqual(c.lessonsOf("sam test").map(e=>e.id),["1","2","3"]);
 assert.deepEqual(c.lessonsOf({id:"C",name:"Other"}).map(e=>e.id),["4"]);
});
