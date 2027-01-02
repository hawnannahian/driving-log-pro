const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),vm=require("vm");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");
const pick=re=>app.match(re)[0];
test("v1.212: car rates, student rate and per-car distance",()=>{
  const ctx={state:{work:{rates:{manual:20,automatic:25}}}};
  vm.createContext(ctx);
  vm.runInContext([/^const carOf=.*$/m,/^const vehDefaults=.*$/m,/^const vehicles=.*$/m,/^const vehOf=.*$/m,/^const vehId=.*$/m,/^const carRates=.*$/m,/^const startRate=.*$/m,/^const byReading=.*$/m,/^function kmStats.*$/m,/^function carKmStats.*$/m].map(pick).join("\n")+"\nthis.startRate=startRate;this.kmStats=kmStats;",ctx);
  assert.equal(ctx.startRate({rate:18},"manual"),18);
  assert.equal(ctx.startRate({rate:18},"automatic"),25);
  assert.equal(ctx.startRate(null,"manual"),20);
  const f=(date,km,car)=>({type:"Fuel",date,km,car,cost:50});
  const s=ctx.kmStats([f("2026-12-01",1000),f("2026-12-02",80000,"automatic"),f("2026-12-03",1400),f("2026-12-04",80100,"automatic")]);
  assert.equal(s.dist,500);
  assert.equal(s.perKm,100/500);
});
