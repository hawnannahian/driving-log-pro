const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8"),html=fs.readFileSync(__dirname+"/../index.html","utf8");
test("v1.216: Log has search, filter chips and day groups; old controls stay",()=>{
 for(const id of["logSearch","logChips","logFilter","logSort","logList","logResultCount"])assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(app,/const logDayLabel=/);
 assert.match(app,/class="loggroup"/);
 assert.match(app,/"logSearch","studentSearch"/);
});
