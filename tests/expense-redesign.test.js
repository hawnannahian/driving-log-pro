const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const read=f=>fs.readFileSync(__dirname+"/../"+f,"utf8");
test("v1.223: sw.js cache matches the newest PROJECT_STATE release, so installed phones update",()=>{
  const noted=read("PROJECT_STATE.md").match(/^## v[\s\S]*?cache (v\d+)\)/)[1];
  assert.equal(read("sw.js").match(/nahians-schedule-cache-(v\d+)/)[1],noted);
});
test("v1.223: History button, car summary and Edit label exist",()=>{
  assert.match(read("index.html"),/id="expHistoryBtn"[\s\S]*id="carSum"/);
  assert.match(read("styles.css"),/#expenseHistoryList \.record::after\{content:"Edit"/);
});
