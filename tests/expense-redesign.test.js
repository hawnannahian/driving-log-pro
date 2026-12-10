const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const read=f=>fs.readFileSync(__dirname+"/../"+f,"utf8");
test("v1.223: sw.js cache matches the newest PROJECT_STATE release, so installed phones update",()=>{
  const noted=read("PROJECT_STATE.md").match(/^## v[\s\S]*?cache (v\d+)\)/)[1];
  assert.equal(read("sw.js").match(/nahians-schedule-cache-(v\d+)/)[1],noted);
});
test("v1.223: History button, month total and Edit label exist; total uses the Reports definition",()=>{
  assert.match(read("index.html"),/id="expHistoryBtn"[\s\S]*id="expMonthTotal"/);
  assert.match(read("app.js"),/\$\("expMonthValue"\)\.textContent=euro\(totals\(month\)\.expenses\)/);
  assert.match(read("styles.css"),/#expenseHistoryList \.record::after\{content:"Edit"/);
});
