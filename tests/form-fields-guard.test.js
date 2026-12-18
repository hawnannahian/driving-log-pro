// Guard for v1.315 keepUnmanaged(): every field the record form writes, copies or deletes must be in
// FORM_FIELDS. A field missing from the list would be copied back from the old record on edit, so a
// deliberate removal would silently undo itself. This test reads the submit handler's source.
// shortcut: a source scan; it sees `e.x=`, `delete e.x`, the `const e={…}` keys, `e[f]` copy loops and
// applyAlloc(), not fields set inside other helpers. Upgrade to a runtime check if the form grows helpers.
const test=require("node:test"),assert=require("node:assert"),fs=require("fs");
const app=fs.readFileSync(__dirname+"/../app.js","utf8");

const listed=()=>{const m=app.match(/const FORM_FIELDS=new Set\(\[([^\]]*)\]\)/);assert.ok(m,"FORM_FIELDS exists");return new Set(m[1].match(/"([^"]+)"/g).map(s=>s.slice(1,-1)));};
const handler=()=>{const start=app.indexOf('$("recordForm").addEventListener("submit"');assert.ok(start>0,"submit handler found");
  const end=app.indexOf("\n$(",start+50);return app.slice(start,end>0?end:undefined);};
const fnBody=name=>{const i=app.indexOf("function "+name+"(");return i<0?"":app.slice(i,app.indexOf("}",app.indexOf("{",i))+1);};

function fieldsTouched(src){
  const out=new Set(),add=re=>{for(const m of src.matchAll(re))out.add(m[1]);};
  add(/\b(?:e|copy)\.([A-Za-z_]\w*)\s*(?:=(?!=)|\|\|=|\?\?=|&&=)/g);   // e.x=…, e.x||=…
  add(/delete\s+(?:e|copy)\.([A-Za-z_]\w*)/g);                         // delete e.x
  const lit=src.match(/const e=\{(.*?)\};/s);assert.ok(lit,"record literal found");
  for(const m of lit[1].matchAll(/(?:^|,)\s*([A-Za-z_]\w*)\s*:/g))out.add(m[1]);  // const e={id,date:…}
  for(const m of lit[1].matchAll(/(?:^|[{,])\s*([A-Za-z_]\w*)\s*(?=,|$)/g))out.add(m[1]); // shorthand {id,…}
  for(const m of src.matchAll(/for\(const f of \[([^\]]*)\]\)[^;]*e\[f\]/g))                // copy loops
    for(const s of m[1].match(/"([^"]+)"/g)||[])out.add(s.slice(1,-1));
  if(/applyAlloc\((?:e|copy)\b/.test(src))for(const m of fnBody("applyAlloc").matchAll(/\be\.([A-Za-z_]\w*)\s*=(?!=)|delete\s+e\.([A-Za-z_]\w*)/g))out.add(m[1]||m[2]);
  return out;
}

test("v1.315 guard: every field the record form writes, copies or deletes is listed in FORM_FIELDS",()=>{
  const touched=fieldsTouched(handler()),list=listed();
  assert.ok(touched.size>=20,`scan found the handler's fields (${touched.size})`);
  const missing=[...touched].filter(f=>!list.has(f)).sort();
  assert.deepStrictEqual(missing,[],`Add these to FORM_FIELDS in app.js, or an edit will copy the old value back: ${missing.join(", ")}`);
});

test("v1.315 guard: the handler still calls keepUnmanaged right before storing the record",()=>{
  assert.match(handler(),/keepUnmanaged\(e,old\);const i=state\.entries\.findIndex\(x=>x\.id===id\);if\(i>=0\)state\.entries\[i\]=e;/);
});

test("v1.315 guard: the scan itself catches a forgotten field",()=>{
  const fake=handler().replace("const e={","e.brandNewField=1;const e={");
  assert.ok(fieldsTouched(fake).has("brandNewField"),"a new e.x= assignment is detected");
  assert.ok(!listed().has("brandNewField"));
});
