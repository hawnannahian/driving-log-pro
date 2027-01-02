"use strict";
// Reports dashboard (loaded after app.js and uses its helpers).
// Every figure comes from the app's own records, with the same money rules as the Log and the student profiles:
// - Revenue (earned)  = value of completed lessons (totals().income). Advance payments are not revenue by themselves.
// - Collected         = money received in the period: paid normal lessons (by lesson date) + retained individual-lesson receipts of lessons moved into a course (by receipt date) + course/package payments (by payment date).
// - Outstanding       = completed lessons not paid yet + course/package amounts still due (packages bought in the period).
// - Expenses          = cost of Fuel, Maintenance, Insurance and other expense (incl. any old Refund records) records (totals().expenses).
// - Net profit        = Revenue − Expenses.
// - Cash after expenses = Collected − Expenses (money actually in hand; changes when a payment is received).

const DASH_CATS=["Fuel","Maintenance","Insurance","Other","Car purchase"];
const dashCatOf=e=>e.type==="Fuel"?0:e.type==="Repair"?1:e.type==="Insurance"?2:e.type==="Car Purchase"?4:3;
const dashRound=n=>Math.round(n*100)/100;
let dashRange="12",dashMonth=null,dashDay=null,dashPrevTab=null;
const dashReduce=(()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch{return false;}})();

function dashCollected(p,v){
 let c=state.entries.filter(e=>e.type==="Lesson"&&isDone(e)&&e.paid&&!isCourseLesson(e)&&inSel(e.date,p,v)).reduce((a,e)=>a+(e.pkg?(e.extraH||0)*rateOf(e):income(e)),0);
 // Retained receipts: money paid for an individual lesson that was later moved into a course. It was really received (on courseTransferDate), the student profile counts it in Total paid, and it is not a course payment, so it is added here once. Only while the lesson is still a course lesson, otherwise the paid-lesson line above already counts it.
 c+=state.entries.filter(e=>e.type==="Lesson"&&Number(e.courseTransferPaid)>0&&isCourseLesson(e)&&inSel(e.courseTransferDate||e.date||"",p,v)).reduce((a,e)=>a+(Number(e.courseTransferPaid)||0),0);
 // Course payments: each payment record is counted once, on its own date.
 for(const k of courses())c+=coursePays(k).filter(x=>inSel(x.date||k.date||"",p,v)).reduce((a,x)=>a+(Number(x.amount)||0),0);
 for(const k of pkgs()){if(Array.isArray(k.payments))c+=k.payments.filter(x=>inSel(x.date||k.date||"",p,v)).reduce((a,x)=>a+(Number(x.amount)||0),0);else if(k.paid!==false&&inSel(k.date||"",p,v))c+=Number(k.amount||0);}
 return dashRound(c);}

function dashStats(p,v){
 const rep=state.entries.filter(e=>inSel(e.date,p,v)),t=totals(rep),done=rep.filter(e=>e.type==="Lesson"&&isDone(e)),cats=[0,0,0,0,0];
 rep.filter(e=>e.type!=="Lesson"&&!isBooking(e)).forEach(e=>{cats[dashCatOf(e)]+=Number(e.cost||0);});
 const owedPk=dueInPeriod(p,v);
 return {rev:dashRound(t.income),exp:dashRound(t.expenses),net:dashRound(t.income-t.expenses),col:dashCollected(p,v),out:dashRound(t.unpaid+owedPk),hours:t.hours,lessons:unitsOf(done),
  students:new Set(done.map(e=>e.sid||(e.student||"").trim().toLowerCase()).filter(Boolean)).size,cats:cats.map(dashRound)};}

function dashPrev(p,v){if(p==="all"||!v)return null;if(p==="year")return String(Number(v)-1);
 if(p==="month"){const [y,m]=v.split("-").map(Number);return dateISO(new Date(y,m-2,1)).slice(0,7);}
 const d=new Date(v+"T12:00:00");return dateISO(new Date(d.getFullYear(),d.getMonth(),d.getDate()-7));}
// First and last day of the selected period (null for All time).
function dashSpan(p,v){if(p==="all"||!v)return null;if(p==="week"){const w=weekDays(v);return [w[0],w[6]];}
 if(p==="year")return [v+"-01-01",v+"-12-31"];const [y,m]=v.split("-").map(Number);return [v+"-01",dateISO(new Date(y,m,0))];}

// Numbers count up briefly when the dashboard is opened or the period changes.
function dashCount(el,val,fmt){if(!el)return;const from=Number(el.dataset.v),shown=!$("reports").classList.contains("hidden");el.dataset.v=String(val);
 if(dashReduce||!shown||!isFinite(from)||from===val){el.textContent=fmt(val);return;}
 const t0=performance.now(),key=String(val),step=t=>{if(el.dataset.v!==key)return;const k=Math.min(1,(t-t0)/600),q=1-Math.pow(1-k,3);el.textContent=fmt(from+(val-from)*q);if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}

// v1.304: same per-draw memo as render() (withRC in app.js); a no-op when render() already holds it.
function renderDashboard(){return typeof withRC=="function"?withRC(drawDashboard):drawDashboard();}
function drawDashboard(){
 const p=$("period")?.value||"month",v=$("periodValue")?.value||"",s=dashStats(p,v);
 dashCount($("rIncome"),s.rev,euro);dashCount($("rExpenses"),s.exp,euro);const net=typeof fuelAdj==="function"?dashRound(s.net-fuelAdj(state.entries.filter(e=>inSel(e.date,p,v)))):s.net; // v1.344: profit counts fuel as used; money spent and cash left stay as bought
 dashCount($("rProfit"),net,euro);dashCount($("rCashAfter"),dashRound(s.col-s.exp),euro);dashCount($("rCollected"),s.col,euro);dashCount($("rUnpaid"),s.out,euro);
 $("rProfit").classList.toggle("neg",net<0);
 $("rHours").textContent=fmtH(s.hours)+" h";$("rCount").textContent=String(s.lessons);$("rStudents").textContent=String(s.students);$("rAvg").textContent=s.hours>0?euro(s.rev/s.hours):"–";
 try{dashSeg(p);dashDelta(p,v,s);dashDue();}catch(err){}
 dashInsights(p,v,s);dashStudentPerformance(p,v);dashAttendanceInsights(p,v);dashDonut(s);dashWeeks();dashHealth(p,v,s);dashHeat(p,v);}

// Attendance is based only on explicit user confirmation; undefined status is never counted as absence.
function dashAttendanceInsights(p,v){
 const lessons=state.entries.filter(e=>e.type==="Lesson"&&inSel(e.date,p,v));
 const done=lessons.filter(e=>e.done===true),missed=lessons.filter(e=>e.done===false),unconfirmed=lessons.filter(e=>e.done===undefined);
 const confirmed=done.length+missed.length;
 $("attendanceDone").textContent=String(done.length);
 $("attendanceMissed").textContent=String(missed.length);
 $("attendanceUnconfirmed").textContent=String(unconfirmed.length);
 $("attendanceRate").textContent=confirmed?Math.round(done.length/confirmed*100)+"%":"–";
 const byStudent=new Map();
 for(const e of lessons){
  const name=(e.student||"").trim()||"Unnamed student",gk=e.sid||name;
  const row=byStudent.get(gk)||{done:0,missed:0,unconfirmed:0,name};
  if(e.done===true)row.done++;else if(e.done===false)row.missed++;else row.unconfirmed++;
  byStudent.set(gk,row);
 }
 const rows=[...byStudent.values()].map(x=>({...x,rate:x.done+x.missed?Math.round(x.done/(x.done+x.missed)*100):null}))
 .sort((a,b)=>b.done-a.done||b.missed-a.missed||a.name.localeCompare(b.name));
 $("attendanceRows").innerHTML=rows.length?rows.map(x=>`<tr><th scope="row">${esc(x.name)}</th><td>${x.done}</td><td>${x.missed}</td><td>${x.rate===null?"–":x.rate+"%"}</td></tr>`).join(""):'<tr><td colspan="4">No attendance records in this period.</td></tr>';
}
// Student-level performance for the currently selected reporting period.
let dashStudentsAll=false;
function dashStudentPerformance(p,v){
 const query=($("studentReportSearch")?.value||"").trim().toLocaleLowerCase();
 const rows=state.students.map(student=>{
  const lessons=state.entries.filter(e=>e.type==="Lesson"&&isDone(e)&&inSel(e.date,p,v)&&stuIs(student)(e));
  if(!lessons.length)return null;
  const hoursTotal=lessons.reduce((sum,e)=>sum+hours(e),0);
  const earned=lessons.reduce((sum,e)=>sum+income(e),0);
  const lifetime=studentStats(student);
  return {name:student.name,count:unitsOf(lessons),hours:hoursTotal,earned:earned,due:lifetime.unpaid};
 }).filter(Boolean).filter(row=>!query||row.name.toLocaleLowerCase().includes(query))
 .sort((a,b)=>b.hours-a.hours||b.count-a.count||a.name.localeCompare(b.name));
 $("studentReportCount").textContent=rows.length+" student"+(rows.length===1?"":"s");
 const full=!!query||dashStudentsAll,shown=full?rows:rows.slice(0,8);
 $("studentReportRows").innerHTML=rows.length?shown.map(row=>`<div class="srrow" role="listitem"><div class="srtop"><b>${esc(row.name)}</b><strong>${euro(row.earned)}</strong></div><div class="srmeta"><span>${row.count} lesson${row.count===1?"":"s"}</span><span>${fmtH(row.hours)} h</span>${row.due>0?`<span class="due">Due ${euro(row.due)}</span>`:`<span class="clear">No balance</span>`}</div></div>`).join(""):`<p class="emptynote">${query?"No matching completed lessons in this period.":"No completed lessons in this period."}</p>`;
 const more=$("studentReportMore");if(more){more.classList.toggle("hidden",full||rows.length<=8);more.textContent=`Show all ${rows.length} students`;}
}
function dashInsights(p,v,cur){
 const out=[],pv=dashPrev(p,v),sp=dashSpan(p,v),today=dateISO(new Date()),soFar=sp&&today>=sp[0]&&today<=sp[1]?" so far":"",name={week:"last week",month:"last month",year:"last year"}[p];
 if(pv){const pr=dashStats(p,pv),ch=(a,b)=>b>0?Math.round((a-b)/b*100):null,add=(cls,txt)=>out.push([cls,txt]);
  const r=ch(cur.rev,pr.rev);if(r)add(r>0?"good":"warn",`Revenue${soFar} is ${r>0?"up":"down"} ${Math.abs(r)}% compared with ${name} (${euro(cur.rev)} vs ${euro(pr.rev)}).`);
  const f=ch(cur.cats[0],pr.cats[0]);if(f)add(f>0?"warn":"good",`Fuel costs${soFar} are ${f>0?"higher":"lower"} than ${name} (${euro(cur.cats[0])} vs ${euro(pr.cats[0])}).`);
  const h=ch(cur.hours,pr.hours);if(h)add(h>0?"good":"warn",`Completed lesson hours${soFar} ${h>0?"increased":"decreased"} by ${Math.abs(h)}% (${fmtH(cur.hours)} h vs ${fmtH(pr.hours)} h).`);}
 if(cur.out>0)add2("warn",`${euro(cur.out)} from this period is still outstanding.`);
 const owing=state.students.map(x=>studentStats(x).unpaid).filter(x=>x>0);if(owing.length)add2("info",`${owing.length} student${owing.length===1?" has":"s have"} money outstanding in total (${euro(owing.reduce((a,x)=>a+x,0))}).`);
 function add2(c,t){out.push([c,t]);}
 if(!out.length)out.push(["info",p==="all"?"Choose a week, month or year to compare it with the period before.":"Not enough data yet to compare with the period before."]);
 $("insightList").innerHTML=out.map(([c,t])=>`<li class="${c}">${esc(t)}</li>`).join("");}

function dashDonut(s){
 const total=s.cats.reduce((a,x)=>a+x,0);$("donutBox").classList.toggle("hidden",!(total>0));if(!(total>0))return;
 let off=25,arcs="";s.cats.forEach((x,i)=>{if(x<=0)return;const pct=x/total*100;arcs+=`<circle r="15.9155" cx="21" cy="21" class="donutseg dc${i}" stroke-dasharray="${pct.toFixed(3)} ${(100-pct).toFixed(3)}" stroke-dashoffset="${off.toFixed(3)}" data-cat="${i}"></circle>`;off-=pct;});
 $("donutSvg").innerHTML=`<circle r="15.9155" cx="21" cy="21" class="donuttrack"></circle>${arcs}`;
 $("donutLegend").innerHTML=s.cats.map((x,i)=>`<button type="button" class="donutleg" data-cat="${i}"><i class="swatch dc${i}"></i><span>${DASH_CATS[i]}</span><b>${euro(x)}</b><small>${total?Math.round(x/total*100):0}%</small></button>`).join("");
 const say=i=>{$("donutCenter").innerHTML=i==null?`<small>Total</small><b>${euro(total)}</b>`:`<small>${esc(DASH_CATS[i])}</small><b>${euro(s.cats[i])}</b><small>${Math.round(s.cats[i]/total*100)}%</small>`;document.querySelectorAll("#donutBox [data-cat]").forEach(el=>el.classList.toggle("sel",i!=null&&Number(el.dataset.cat)===i));};
 say(null);document.querySelectorAll("#donutBox [data-cat]").forEach(el=>el.onclick=()=>say(Number(el.dataset.cat)));}

// Completed lesson hours for each of the last 8 weeks (Monday to Sunday).
function dashWeeks(){
 const n=new Date(),rows=[];for(let i=7;i>=0;i--){const w=weekDays(dateISO(new Date(n.getFullYear(),n.getMonth(),n.getDate()-7*i))),L=state.entries.filter(e=>e.type==="Lesson"&&isDone(e)&&e.date>=w[0]&&e.date<=w[6]);rows.push({from:w[0],h:L.reduce((a,e)=>a+hours(e),0),n:L.length});}
 const top=Math.max(...rows.map(r=>r.h));$("weekBox").classList.toggle("hidden",!(top>0));if(!(top>0))return;
 const W=360,H=130,B=20,T=14,slot=W/rows.length,bw=Math.min(22,slot-12),y=h=>T+(H-T-B)*(1-h/top);
 $("weekSvg").innerHTML=rows.map((r,i)=>{const x=slot*i+(slot-bw)/2,t=y(r.h),d=new Date(r.from+"T12:00:00");return `${r.h>0?`<rect x="${x}" y="${t}" width="${bw}" height="${Math.max(2,H-B-t)}" rx="5" class="weekbar${i===rows.length-1?" now":""}"></rect><text x="${x+bw/2}" y="${t-4}" text-anchor="middle" class="charttick">${fmtH(r.h)}</text>`:""}<text x="${x+bw/2}" y="${H-6}" text-anchor="middle" class="charttick">${d.getDate()}/${d.getMonth()+1}</text><rect x="${slot*i}" y="0" width="${slot}" height="${H}" class="charthit" data-week="${i}"></rect>`;}).join("");
 const say=r=>{$("weekReadout").innerHTML=`<b>Week of ${esc(fmtDate(r.from))}</b> · ${fmtH(r.h)} h · ${r.n} completed lesson${r.n===1?"":"s"}`;};say(rows.at(-1));
 document.querySelectorAll("[data-week]").forEach(el=>el.onclick=()=>say(rows[el.dataset.week]));}

function dashHealth(p,v,s){
 const NA="Insufficient data",pv=dashPrev(p,v),pr=pv?dashStats(p,pv):null,items=[];
 items.push(["Profit margin",s.rev>0?Math.round(s.net/s.rev*100)+"%":NA,"Net profit ÷ revenue × 100",s.rev>0?(s.net>=0?"good":"warn"):""]);
 items.push(["Collection ratio",s.col+s.out>0?Math.round(s.col/(s.col+s.out)*100)+"%":NA,"Collected ÷ (collected + outstanding) × 100",s.col+s.out>0?(s.out>0?"warn":"good"):""]);
 const tr=pr&&pr.rev>0?Math.round((s.rev-pr.rev)/pr.rev*100):null;items.push(["Revenue trend",tr==null?NA:(tr>0?"+":"")+tr+"%","Revenue compared with the period before",tr==null?"":tr>=0?"good":"warn"]);
 let util=NA,how="Completed lesson hours ÷ available working hours";const sp=dashSpan(p,v),today=dateISO(new Date());
 if(sp&&state.work){const w=workCfg(),day=(toMin(w.end)-toMin(w.start))/60,last=sp[1]<today?sp[1]:today;let days=0;if(last>=sp[0])days=Math.round((new Date(last+"T12:00:00")-new Date(sp[0]+"T12:00:00"))/864e5)+1;
  if(day>0&&days>0){util=Math.round(s.hours/(day*days)*100)+"%";how=`Completed lesson hours ÷ (${fmtH(day)} working hours × ${days} day${days===1?"":"s"}; every day counted)`;}}
 else if(sp&&!state.work)how="Set your working hours in Calendar to see this";
 items.push(["Schedule utilisation",util,how,""]);
 $("healthGrid").innerHTML=items.map(([k,val,f,c])=>`<div class="healthitem ${c}${val===NA?" na":""}"><span>${k}</span><b>${esc(val)}</b><small>${esc(f)}</small></div>`).join("");}

// Monthly financial calendar (Reports only; the Calendar tab is unchanged).
function dashHeat(p,v){
 if(!dashMonth||dashPrevTab!==p+"|"+v){dashMonth=p==="month"&&v?v:dateISO(new Date()).slice(0,7);dashPrevTab=p+"|"+v;dashDay=null;}
 const [y,m]=dashMonth.split("-").map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=(first.getDay()+6)%7,info={};
 for(const e of state.entries){if(!String(e.date||"").startsWith(dashMonth)||isBooking(e))continue;const d=info[e.date]||={n:0,h:0,rev:0,exp:0};if(e.type==="Lesson"){d.n++;d.h+=hours(e);d.rev+=income(e);}else d.exp+=Number(e.cost||0);}
 $("heatTitle").textContent=first.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
 let html=["M","T","W","T","F","S","S"].map(x=>`<span class="heatwd">${x}</span>`).join("")+"<span></span>".repeat(lead);
 for(let i=1;i<=days;i++){const iso=`${dashMonth}-${String(i).padStart(2,"0")}`,d=info[iso],lvl=!d||!d.h?0:d.h<=1?1:d.h<=3?2:3;html+=`<button type="button" class="heatday h${lvl}${iso===dashDay?" sel":""}" data-heat="${iso}" aria-label="${esc(fmtDate(iso))}"><span>${i}</span><i>${d&&d.rev>0?'<em class="hrev"></em>':""}${d&&d.exp>0?'<em class="hexp"></em>':""}</i></button>`;}
 $("heatGrid").innerHTML=html;
 const say=iso=>{const d=info[iso]||{n:0,h:0,rev:0,exp:0};$("heatDetail").innerHTML=`<b>${esc(fmtDate(iso))}</b><div class="heatstats"><span>Lessons<b>${d.n}</b></span><span>Hours<b>${fmtH(d.h)}</b></span><span>Revenue<b>${euro(d.rev)}</b></span><span>Expenses<b>${euro(d.exp)}</b></span><span>Net<b>${euro(d.rev-d.exp)}</b></span></div>`;};
 if(dashDay&&dashDay.startsWith(dashMonth))say(dashDay);else $("heatDetail").innerHTML=`<small class="muted">Tap a day to see its lessons, revenue and expenses.</small>`;
 document.querySelectorAll("[data-heat]").forEach(el=>el.onclick=()=>{dashDay=el.dataset.heat;document.querySelectorAll("[data-heat]").forEach(x=>x.classList.toggle("sel",x===el));say(dashDay);});}
function dashHeatMove(k){const [y,m]=dashMonth.split("-").map(Number);dashMonth=dateISO(new Date(y,m-1+k,1)).slice(0,7);dashDay=null;dashHeat($("period").value,$("periodValue").value);}

// Exports. The CSV and the shared summary contain business totals only, never student names or contact details.
function dashLabel(){const p=$("period").value;return p==="all"?"All time":$("periodValue").selectedOptions[0]?.textContent||"";}
function dashCsv(){const p=$("period").value,v=$("periodValue").value,s=dashStats(p,v),rows=[["Section","Item","Value"],["Period","Report",dashLabel()],
 ["Results","Lessons you taught",s.rev],["Results","Money spent",s.exp],["Results","Profit from lessons",s.net],["Results","Money received",s.col],["Results","Cash left",dashRound(s.col-s.exp)],["Results","Outstanding",s.out],
 ["Activity","Completed lessons",s.lessons],["Activity","Driving hours",dashRound(s.hours)],["Activity","Active students",s.students],
 ...DASH_CATS.map((c,i)=>["Money spent by category",c,s.cats[i]]),...monthRows(12).map(r=>["Monthly",r.long,`Taught ${dashRound(r.income)} / Spent ${dashRound(r.expenses)} / Profit ${dashRound(r.profit)}`])];
 download(`DrivingLogPro_Report_${dashLabel().replace(/[^\w-]+/g,"_")}.csv`,"﻿"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8");}
function dashSummaryText(){const s=dashStats($("period").value,$("periodValue").value);
 return `Driving Log Pro · ${dashLabel()}\nLessons you taught: ${euro(s.rev)}\nMoney spent: ${euro(s.exp)}\nProfit from lessons: ${euro(s.net)}\nMoney received: ${euro(s.col)}\nCash left: ${euro(s.col-s.exp)}\nOutstanding: ${euro(s.out)}\nCompleted lessons: ${s.lessons} · ${fmtH(s.hours)} h`;}
async function dashShare(){const text=dashSummaryText();try{if(navigator.share){await navigator.share({title:"Business summary",text});return;}}catch(err){if(err&&err.name==="AbortError")return;}
 try{await navigator.clipboard.writeText(text);toast("Summary copied");}catch{toast("Sharing is not available here");}}
// Extra PDF section: expense breakdown and the last 6 months.
function dashPdfExtra(cur,y,p,v,c){const s=dashStats(p,v),total=s.cats.reduce((a,x)=>a+x,0);
 cur.push({x:40,y,text:"Money spent by category",size:10,bold:true,color:c.NAVY},{x:300,y,text:"Lessons taught · last 6 months",size:10,bold:true,color:c.NAVY});let yl=y-15,yr=y-15;
 DASH_CATS.forEach((k,i)=>{cur.push({x:40,y:yl,text:k,size:8.5,color:c.NAVY},{x:190,y:yl,text:c.m(s.cats[i])+" EUR"+(total?"  ("+Math.round(s.cats[i]/total*100)+"%)":""),size:8.5,color:c.NAVY});yl-=13;});
 monthRows(6).forEach(r=>{cur.push({x:300,y:yr,text:r.long,size:8.5,color:c.NAVY},{x:400,y:yr,text:`${c.m(r.income)} / ${c.m(r.expenses)} / ${c.m(r.profit)}`,size:8.5,color:c.NAVY});yr-=13;});
 cur.push({x:300,y:yr,text:"Taught / Spent / Profit (EUR)",size:7.5,color:c.GREY});return Math.min(yl,yr-13)-14;}

$("studentReportMore")?.addEventListener("click",()=>{dashStudentsAll=true;dashStudentPerformance($("period").value,$("periodValue").value);});
$("studentReportSearch").addEventListener("input",()=>dashStudentPerformance($("period").value,$("periodValue").value));
$("dashCsv").onclick=dashCsv;$("dashShare").onclick=dashShare;$("dashPrint").onclick=()=>window.print();
$("heatPrev").onclick=()=>dashHeatMove(-1);$("heatNext").onclick=()=>dashHeatMove(1);
document.querySelectorAll("[data-range]").forEach(b=>b.onclick=()=>{dashRange=b.dataset.range;document.querySelectorAll("[data-range]").forEach(x=>x.classList.toggle("active",x===b));renderChart();});
// Opening Reports counts the main figures up from zero.
document.querySelector('.tab[data-tab="reports"]')?.addEventListener("click",()=>{["rIncome","rExpenses","rProfit","rCollected","rCashAfter","rUnpaid"].forEach(id=>{$(id).dataset.v="0";});setTimeout(renderDashboard,30);});
renderDashboard();
// Financial Reports: collapsed by default (also each time Reports is opened); the summary above stays visible.
function finSet(open){$("finBody").classList.toggle("open",open);$("finToggle").setAttribute("aria-expanded",String(open));$("finBody").inert=!open;}
$("finToggle").onclick=()=>finSet($("finToggle").getAttribute("aria-expanded")!=="true");
document.querySelector('.tab[data-tab="reports"]')?.addEventListener("click",()=>finSet(false));

// v1.169 — Reports polish: period segments, change vs the previous period with a 6-month bar strip, and a "Collect money" list. Display only: every figure comes from the existing calculations.
function dashSeg(p){document.querySelectorAll("[data-rp]").forEach(b=>{const on=b.dataset.rp===p;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});}
document.querySelectorAll("[data-rp]").forEach(b=>b.onclick=()=>{const sel=$("period");if(sel.value!==b.dataset.rp){sel.value=b.dataset.rp;sel.dispatchEvent(new Event("input"));}});
function dashDelta(p,v,s){const d=$("rDelta"),sp=$("rSpark");d.classList.add("hidden");sp.classList.add("hidden");d.className="rep-delta hidden";
 const prev=dashPrev(p,v);if(prev){const ps=dashStats(p,prev);if(ps.rev>0){const pct=Math.round((s.rev-ps.rev)/ps.rev*100),up=pct>=0,label=p==="month"?new Date(Number(prev.slice(0,4)),Number(prev.slice(5,7))-1,1).toLocaleDateString("en-GB",{month:"long"}):p==="year"?prev:"last week";d.textContent=(up?"▲ ":"▼ ")+Math.abs(pct)+"% vs "+label;d.className="rep-delta"+(up?"":" down");}}
 if(p==="month"&&v){const[y,m]=v.split("-").map(Number),vals=[];for(let i=5;i>=0;i--){const k=dateISO(new Date(y,m-1-i,1)).slice(0,7);vals.push(dashStats("month",k).rev);}const max=Math.max(...vals,1);sp.innerHTML="";vals.forEach((x,i)=>{const b=document.createElement("i");b.style.height=Math.max(6,Math.round(x/max*100))+"%";if(i===5)b.className="n";sp.append(b);});sp.classList.remove("hidden");}}
function dashDue(){const box=$("repDue"),list=$("repDueList");const rows=state.students.map(s=>({s,st:studentStats(s)})).filter(x=>x.st.unpaid>0).sort((a,b)=>b.st.unpaid-a.st.unpaid);
 box.classList.toggle("hidden",!rows.length);if(!rows.length){list.innerHTML="";return;}
 $("repDueTotal").textContent=euro(rows.reduce((a,x)=>a+x.st.unpaid,0));
 list.innerHTML=rows.slice(0,5).map(({s,st})=>{const n=waNumber(s);return `<div class="rep-due-row"><button type="button" class="rep-due-main" data-duestu="${esc(s.id)}">${(()=>{const k=carKind(carsOfStudent(s));return k?`<i class="rep-av carav car-${k}" role="img" aria-label="${carKindLabel(k)}">${carKindInner(k)}</i>`:`<i class="rep-av nocar">${esc(initial(s.name))}</i>`;})()}<span class="rep-due-name">${esc(s.name)}</span><b>${euro(st.unpaid)}</b></button>${n?`<a class="rep-due-wa" href="${esc(waLink(n,payMsg(st.unpaid)))}" target="_blank" rel="noopener" aria-label="Payment reminder to ${esc(s.name)}">${ICON_WA}</a>`:""}</div>`;}).join("")+(rows.length>5?`<p class="rep-due-more">+ ${rows.length-5} more in Students → Owes money</p>`:"");
 list.querySelectorAll("[data-duestu]").forEach(b=>b.onclick=()=>openProfile(b.dataset.duestu));}
