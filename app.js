const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const store = {
  get(k, fallback){try{return JSON.parse(localStorage.getItem("saran_"+k)) ?? fallback}catch{return fallback}},
  set(k,v){localStorage.setItem("saran_"+k,JSON.stringify(v))}
};
let tasks = store.get("tasks", []);
let memories = store.get("memories", []);
let messages = store.get("messages", []);
let currentLang = store.get("language","fa");
let toastTimer;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2500)}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

let currentView = "chat";

const pageTitles = {
  chat: "دستیار هوشمند",
  tasks: "وظایف روزانه",
  memory: "حافظه شخصی",
  settings: "تنظیمات"
};



function setView(name, options = {}) {
  const view = document.getElementById(name + "View");

  if (!view) {
    console.error("Page not found:", name);
    return;
  }

  if (name === currentView) {
    document.getElementById("sidebar").classList.remove("open");
    return;
  }

  if (options.history !== false) {
    history.pushState({ saranView: name }, "", "#" + name);
  }

  document.querySelectorAll(".view").forEach(v => {
    v.classList.remove("active");
  });

  view.classList.add("active");

  document.querySelectorAll(".nav-item[data-view]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === name);
  });

  document.getElementById("pageTitle").textContent =
    pageTitles[name] || "SARAN AI";

  document.getElementById("sidebar").classList.remove("open");

  currentView = name;
}


// بازگشت به صفحه اصلی با کلیک روی لوگو
document.querySelector(".brand").addEventListener("click", () => {
  setView("chat");
});

// مدیریت دکمه برگشت موبایل
history.replaceState({ saranView: "chat" }, "", location.pathname);

window.addEventListener("popstate", event => {
  const previous = event.state?.saranView || "chat";
  setView(previous, { history: false });
});

// منوی اصلی
document.querySelectorAll(".nav-item[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    setView(button.dataset.view);
  });
});
("popstate", event => {
  const previous = event.state?.saranView || "chat";
  setView(previous, { history: false });
});

$$(".nav-item[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    setView(button.dataset.view);
  });
});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#newChat").addEventListener("click",()=>{messages=[];store.set("messages",messages);$("#chatLog").innerHTML="";$("#welcome").style.display="block";addMessage("assistant","گفت‌وگوی جدید آغاز شد. چه موضوعی را بررسی کنیم؟");setView("chat")});

function addMessage(role,text){
  const row=document.createElement("div");row.className="message "+(role==="user"?"user":"assistant");
  row.innerHTML=`<div class="avatar">${role==="user"?"A":"S"}</div><div class="bubble">${role==="assistant"?"<strong>SARAN AI</strong>":""}<p>${escapeHTML(text).replace(/\n/g,"<br>")}</p></div>`;
  $("#chatLog").appendChild(row);row.scrollIntoView({behavior:"smooth",block:"nearest"});
}

const WORKER_URL = "https://saran-ai-api.aliafsaran2026.workers.dev/";

async function sendMessage(text) {
  const value = (text || $("#prompt").value).trim();
  if (!value) return;

  $("#welcome").style.display = "none";

  addMessage("user", value);

  messages.push({
    role: "user",
    text: value,
    at: Date.now()
  });

  store.set("messages", messages);
  $("#prompt").value = "";

  $("#sendBtn").disabled = true;
  toast("SARAN AI در حال فکر کردن است...");

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: messages.slice(-16).map(m => ({
          role: m.role,
          content: m.text
        })),
        memories: memories.map(m => m.text)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "خطا در اتصال");
    }

    if (!data.reply) {
      throw new Error("پاسخی دریافت نشد");
    }

    addMessage("assistant", data.reply);

    messages.push({
      role: "assistant",
      text: data.reply,
      at: Date.now()
    });

    store.set("messages", messages);
    toast("پاسخ دریافت شد");

  } catch (error) {
    addMessage(
      "assistant",
      "متأسفانه در اتصال مشکلی پیش آمد. لطفاً دوباره تلاش کن."
    );
    toast("خطا در اتصال به هوش مصنوعی");
    console.error(error);

  } finally {
    $("#sendBtn").disabled = false;
  }
}
{
  const value=(text||$("#prompt").value).trim();if(!value)return;
  $("#welcome").style.display="none";addMessage("user",value);messages.push({role:"user",text:value,at:Date.now()});store.set("messages",messages);
  $("#prompt").value="";
  addMessage("assistant","این نسخه هنوز به موتور هوش مصنوعی متصل نشده است. پیام شما در این دستگاه ذخیره شد. در مرحله دوم اتصال امن مدل هوش مصنوعی را انجام می‌دهیم.");
  toast("پیام در این دستگاه ثبت شد");
}
$("#sendBtn").addEventListener("click",()=>sendMessage());
$("#prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage()}});
$$(".quick-card").forEach(b=>b.addEventListener("click",()=>{setView("chat");$("#prompt").value=b.dataset.prompt;$("#prompt").focus()}));

function renderTasks(){
  $("#taskList").innerHTML="";
  tasks.forEach((task,i)=>{
    const el=document.createElement("div");el.className="task-item"+(task.done?" done":"");
    el.innerHTML=`<input type="checkbox" ${task.done?"checked":""} aria-label="تکمیل وظیفه"><span>${escapeHTML(task.text)}</span><button aria-label="حذف">×</button>`;
    el.querySelector("input").addEventListener("change",e=>{tasks[i].done=e.target.checked;store.set("tasks",tasks);renderTasks()});
    el.querySelector("button").addEventListener("click",()=>{tasks.splice(i,1);store.set("tasks",tasks);renderTasks()});
    $("#taskList").appendChild(el);
  });
  const done=tasks.filter(t=>t.done).length;
  $("#taskCount").textContent=`${done} / ${tasks.length}`;
  $("#progressFill").style.width=(tasks.length?done/tasks.length*100:0)+"%";
}
$("#taskForm").addEventListener("submit",e=>{e.preventDefault();const input=$("#taskInput");const text=input.value.trim();if(!text)return;tasks.unshift({text,done:false,created:Date.now()});store.set("tasks",tasks);input.value="";renderTasks();toast("وظیفه اضافه شد")});

function renderMemories(){
  $("#memoryList").innerHTML="";
  if(!memories.length){$("#memoryList").innerHTML='<p class="small-note">هنوز موردی در حافظه ذخیره نشده است.</p>';return}
  memories.forEach((m,i)=>{const el=document.createElement("div");el.className="memory-item";el.innerHTML=`<span>${escapeHTML(m.text)}</span><button aria-label="حذف حافظه">×</button>`;el.querySelector("button").addEventListener("click",()=>{memories.splice(i,1);store.set("memories",memories);renderMemories();toast("مورد حافظه حذف شد")});$("#memoryList").appendChild(el)});
}
$("#memoryForm").addEventListener("submit",e=>{e.preventDefault();const text=$("#memoryInput").value.trim();if(!text){toast("ابتدا متن را وارد کنید");return}if(!$("#memoryConsent").checked){toast("برای ذخیره باید اجازه بدهید");return}memories.unshift({text,created:Date.now()});store.set("memories",memories);$("#memoryInput").value="";$("#memoryConsent").checked=false;renderMemories();toast("با اجازه شما ذخیره شد")});

function setLanguage(lang){currentLang=lang;store.set("language",lang);document.documentElement.lang=lang;document.documentElement.dir=lang==="en"?"ltr":"rtl";$("#language").value=lang;$("#languageSetting").value=lang;toast(lang==="en"?"Language preference saved":"زبان ذخیره شد");}
$("#language").addEventListener("change",e=>setLanguage(e.target.value));
$("#languageSetting").addEventListener("change",e=>setLanguage(e.target.value));
$("#clearData").addEventListener("click",()=>{if(confirm("تمام مکالمات، وظایف و حافظه محلی حذف شوند؟")){["tasks","memories","messages","language"].forEach(k=>localStorage.removeItem("saran_"+k));tasks=[];memories=[];messages=[];renderTasks();renderMemories();$("#chatLog").innerHTML="";addMessage("assistant","داده‌های محلی پاک شدند.");toast("داده‌ها پاک شدند")}});
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
$("#voiceBtn").addEventListener("click",()=>{
  if(!SpeechRecognition){toast("تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود.");return}
  const rec=new SpeechRecognition();rec.lang=currentLang==="en"?"en-US":"fa-IR";rec.interimResults=false;
  rec.onresult=e=>{$("#prompt").value=e.results[0][0].transcript;$("#prompt").focus()};
  rec.onerror=()=>toast("دریافت صدا انجام نشد؛ اجازه میکروفون را بررسی کنید.");
  rec.start();toast("در حال شنیدن...");
});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
function init(){
  $("#language").value=currentLang;$("#languageSetting").value=currentLang;
  document.documentElement.lang=currentLang;document.documentElement.dir=currentLang==="en"?"ltr":"rtl";
  renderTasks();renderMemories();
  if(messages.length){$("#welcome").style.display="none";messages.forEach(m=>addMessage(m.role,m.text))}
}
init();
