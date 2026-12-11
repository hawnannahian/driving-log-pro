const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const src=fs.readFileSync(__dirname+"/../app.js","utf8");
test("syncDur refreshes the lesson summary card",()=>{const m=src.match(/function syncDur\(\)\{[^\n]*/);assert.ok(m);assert.match(m[0],/updateLessonBookingPreview\(\)/);});
test("quick date buttons refresh the lesson summary card",()=>{assert.match(src,/data-date-shift[^\n]*updateLessonBookingPreview\(\)/);});
