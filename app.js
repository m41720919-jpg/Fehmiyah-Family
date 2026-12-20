const $ = (id) => document.getElementById(id);
const today = () => new Date().toISOString().slice(0,10);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem("ff_"+key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem("ff_"+key, JSON.stringify(value));
let toastTimer;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300);}
function getDayData(key){const all=read(key,{});return all[today()]||{};}
function setDayData(key,data){const all=read(key,{});all[today()]=data;write(key,all);}
$("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=> $("mainNav").classList.remove("open")));
$("intention").value=read("intention","");
$("thanks").value=read("thanks","");
$("saveIntention").addEventListener("click",()=>{write("intention",$("intention").value);$("intentionStatus").textContent="آپ کا ارادہ محفوظ ہوگیا۔ اللہ آسانی فرمائے۔";toast("ماشاءاللہ، نیت محفوظ ہوگئی!");});
$("saveThanks").addEventListener("click",()=>{write("thanks",$("thanks").value);$("thanksStatus").textContent="الحمدللہ! آپ کی شکرگزاری محفوظ ہوگئی۔";toast("الحمدللہ، شکرگزاری محفوظ ہوگئی!");});

const prayerDate=$("prayerDate");prayerDate.value=today();
function loadPrayers(){const date=prayerDate.value;const all=read("prayers",{});const checked=all[date]||[];document.querySelectorAll("#prayerList input").forEach(i=>i.checked=checked.includes(i.value));updatePrayer();}
function updatePrayer(){const checks=[...document.querySelectorAll("#prayerList input")];const n=checks.filter(i=>i.checked).length;$("prayerCount").textContent=`${n} / 5`;$("prayerProgress").style.width=(n/5*100)+"%";const all=read("prayers",{});all[prayerDate.value]=checks.filter(i=>i.checked).map(i=>i.value);write("prayers",all);$("prayerMessage").textContent=n===5?"ماشاءاللہ! آج کی پانچوں نمازیں نشان زد ہوگئیں۔ اللہ قبول فرمائے۔":n>0?"الحمدللہ، ہر قدم قیمتی ہے۔":"آج کے لیے نیک نیت کے ساتھ آغاز کریں۔";}
prayerDate.addEventListener("change",loadPrayers);document.querySelectorAll("#prayerList input").forEach(i=>i.addEventListener("change",updatePrayer));loadPrayers();

const counterKeys=["darood","istighfar","tasbeeh"];
function renderCounters(){counterKeys.forEach(k=>{const el=$(k==="darood"?"daroodCount":k==="istighfar"?"istighfarCount":"tasbeehCount");el.textContent=read("count_"+k,0);});$("familyDarood").textContent=read("count_darood",0);$("familyZikr").textContent=read("count_istighfar",0)+read("count_tasbeeh",0);const tasks=getDayData("tasks");$("familyTasks").textContent=Object.values(tasks).filter(Boolean).length;}
document.querySelectorAll("[data-counter]").forEach(btn=>btn.addEventListener("click",()=>{const k=btn.dataset.counter;write("count_"+k,read("count_"+k,0)+1);renderCounters();$("zikrMessage").textContent="ماشاءاللہ! اللہ آپ کے ذکر کو قبول فرمائے۔";}));
document.querySelectorAll("[data-reset]").forEach(btn=>btn.addEventListener("click",()=>{if(confirm("کیا آپ اس کاؤنٹر کو صفر کرنا چاہتی ہیں؟")){write("count_"+btn.dataset.reset,0);renderCounters();toast("کاؤنٹر ری سیٹ ہوگیا۔");}}));
renderCounters();

const favs=read("favs",[]);function renderFavs(){document.querySelectorAll("[data-fav]").forEach(b=>{const yes=favs.includes(b.dataset.fav);b.classList.toggle("selected",yes);b.textContent=yes?"♥":"♡";});}
document.querySelectorAll("[data-fav]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.fav;const idx=favs.indexOf(k);if(idx>=0)favs.splice(idx,1);else favs.push(k);write("favs",favs);renderFavs();toast(idx>=0?"پسندیدہ فہرست سے ہٹا دیا گیا۔":"دعا پسندیدہ فہرست میں شامل ہوگئی۔");}));renderFavs();

const taskInputs=[...document.querySelectorAll("#taskList input")];
function loadTasks(){const data=getDayData("tasks");taskInputs.forEach(i=>{i.checked=!!data[i.value];i.closest("label").classList.toggle("done",i.checked);});updateTasks();}
function updateTasks(){const data={};taskInputs.forEach(i=>{data[i.value]=i.checked;i.closest("label").classList.toggle("done",i.checked);});setDayData("tasks",data);const n=taskInputs.filter(i=>i.checked).length;$("taskCount").textContent=`${n} / 3`;$("taskProgress").style.width=(n/3*100)+"%";$("taskMessage").textContent=n===3?"ماشاءاللہ! آج کے تمام نیک اعمال مکمل ہوئے۔ اللہ قبول فرمائے۔":n>0?"بہت خوب! ایک اچھا قدم بھی قیمتی ہے۔":"آہستہ آہستہ، اپنی سہولت سے آغاز کریں۔";renderCounters();}
taskInputs.forEach(i=>i.addEventListener("change",()=>{updateTasks();if(i.checked)toast("ماشاءاللہ! اللہ آپ کو استقامت دے۔");}));loadTasks();

const muFields=["mThanks","mAkhlaq","mIstighfar","mTomorrow"];
function renderHistory(){const entries=read("muhasaba",[]);$("muhasabaHistory").innerHTML=entries.length?'<h3>پچھلے محاسبے</h3>'+entries.slice().reverse().slice(0,7).map(e=>`<div class="history-entry"><b>${e.date}</b><br>${[e.mThanks,e.mAkhlaq,e.mIstighfar,e.mTomorrow].filter(Boolean).join(" • ")||"محاسبہ محفوظ کیا گیا۔"}</div>`).join(""):"";}
$("saveMuhasaba").addEventListener("click",()=>{const entries=read("muhasaba",[]);const entry={date:today()};muFields.forEach(k=>entry[k]=$(k).value.trim());const idx=entries.findIndex(e=>e.date===today());if(idx>=0)entries[idx]=entry;else entries.push(entry);write("muhasaba",entries);$("muhasabaStatus").textContent="آپ کا محاسبہ اسی ڈیوائس میں محفوظ ہوگیا۔ اللہ آپ کے سفر میں آسانی فرمائے۔";renderHistory();toast("آپ کی تحریر محفوظ ہوگئی۔");});renderHistory();

document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));a.classList.add("active");}));
if("serviceWorker" in navigator && location.protocol.startsWith("http")) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
