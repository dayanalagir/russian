/* Страница ученицы */
const CFG = window.CONFIG, PREVIEW = new URLSearchParams(location.search).has("preview");
/* в браузере Даяны ссылка Феди открывается только для просмотра */
const VIEW = !PREVIEW && (new URLSearchParams(location.search).has("view") || Cloud.conf()?.role==="teacher");
const KEY = PREVIEW ? "fedya-all-preview" : "fedya-all";
const STEPS = ["Warm-up","Dialogue","Words","Sound","Rule","Practice","Transform","Fill the text","Reading","Writing","Quick replies","Speaking"];
const GAPS = [1,1,3,7,14,30,60];

/* ---------- Состояние ---------- */
const fresh = () => ({ v:1, created:dayKey(), goal:CFG.goalPerWeek, mins:CFG.minutes, days:{}, coins:{b:0,z:0}, earned:{b:0,z:0}, lessons:{}, tests:{}, calls:{}, srs:{}, custom:[], notes:[], mist:[], writ:[], spk:{}, exam:null, phon:{}, vid:{}, owned:[], pals:null, sup:{oats:0,tea:0,hummus:0}, milk:0, caught:0, reads:{}, wear:"", inv:{}, off:[], set:{}, hwx:{}, boost:false, rest:"", coupons:[], applied:[], msgs:[], weeks:{}, theme:"", dark:2, noacc:false, fs:21, brk:8, calm:false, slow:false, remind:{days:[1,3,5,0],time:"20:00"} });
let S;
try { S = loadAll(); } catch(e){ W = empty(); S = flat(W); }
let dirty = false, saveFail = false;
if (VIEW) { W = empty(); S = flat(W); }
function save(){ dirty = true; if (VIEW) return; try { store(); } catch(e){ if (!saveFail) { saveFail = true; toast("The browser will not save your progress. Check that you are not in incognito mode.", 6000); } } }
if (navigator.storage?.persist && !PREVIEW) navigator.storage.persist().catch(()=>{});
const today = () => S.days[dayKey()] ||= { sec:0, b:0, act:[] };
function earn(b=0, z=0){ if (b && S.boost && lessonCtx && !S.lessons[lessonCtx.l.id]?.done) b*=2; S.coins.b+=b; S.earned.b+=b; S.coins.z+=z; S.earned.z+=z; today().b+=b; save(); drawPurse(); }
function weekKeys(){ const d = new Date(), w = (d.getDay()+6)%7; return [...Array(7)].map((_,i)=>addDays(i-w)); }
const activeDays = () => weekKeys().filter(k => S.days[k]?.act?.length);
function activity(name){
  today().act.push(name); save(); setTimeout(()=>Stars.check(),900);
  const wk = weekKeys()[0];
  if (activeDays().length >= S.goal && !S.weeks[wk]) { S.weeks[wk] = 1; earn(0,1); setTimeout(()=>toast(`Weekly goal reached! +1 ${COIN_Z}`,4000), 1200); }
}
const nightNow = () => { const h=new Date().getHours(); return S.dark===1 || (S.dark===2 && (h>=20||h<7)); };
function look(){ NOACC=!!S.noacc; document.documentElement.dataset.theme = S.theme || (nightNow()?"night":S.dark===0?"":"warm"); document.documentElement.classList.toggle("calm",!!S.calm); document.documentElement.style.setProperty("--fs", S.fs+"px"); Eye.apply(); }
look();

/* ---------- Звук ---------- */
const PACKS = {}; window.AUDIO_PACK = (id,o) => PACKS[id] = o;
const AU = new Audio(); let playToken = 0;
/* «@имя» — звук разделов, общих для обоих курсов: лежит рядом с первым */
const loadPack = id => PACKS[id.replace("@","")] ? Promise.resolve() : new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=id[0]==="@" ? `${window.LEVEL==="b"?"../":""}audio/${id.slice(1)}.js?v=13` : `audio/${id}.js?v=13`; s.onload=ok; s.onerror=()=>{ s.remove(); no(); }; document.head.append(s); });
const aKey = (t,m) => (m?"m|":"") + low(t).replace(/’/g,"'").trim();
function findAudio(k){ for (const p in PACKS) if (PACKS[p][k]) return PACKS[p][k]; }
async function say(text, {m=false, slow=S.slow}={}){
  A11y.cap(text);
  const tk = ++playToken, ak = String(text).normalize("NFC").trim().toLowerCase(); let k = !/\s/.test(ak) && window.AUDIO_INDEX?.[ak] ? ak : aKey(text,m), src = findAudio(k);
  if (!src && m && !window.AUDIO_INDEX?.[k]) { k = aKey(text); src = findAudio(k); }
  if (!src && window.AUDIO_INDEX?.[k]) { try { await loadPack(window.AUDIO_INDEX[k]); src = findAudio(k); } catch(e){} }
  if (tk !== playToken) return;
  AU.pause(); window.speechSynthesis?.cancel();
  if (src) {
    AU.src = "data:audio/mpeg;base64,"+src; AU.playbackRate = slow ? .72 : 1; AU.preservesPitch = true;
    await new Promise(ok => { AU.onended = AU.onerror = AU.onpause = ok; AU.play().catch(ok); });
  } else if (window.speechSynthesis) {
    await new Promise(ok => { const u = new SpeechSynthesisUtterance(plain(text).replace(/^(буква |it:)/,"")); u.lang=/^it:/.test(text)?"it-IT":"ru-RU"; u.rate = slow?.6:.85; u.onend=u.onerror=ok; speechSynthesis.speak(u); setTimeout(ok, 9000); });
  }
}
function hush(){ playToken++; AU.pause(); window.speechSynthesis?.cancel(); }
async function sayAll(lines, mark){ hush(); const my = sayAll.t = {}; for (let i=0;i<lines.length;i++) { if (sayAll.t!==my) return; mark?.(i); await say(lines[i].t, {m:lines[i].m}); if (sayAll.t!==my) return; await new Promise(r=>setTimeout(r,280)); } mark?.(-1); }
const stopAll = () => { sayAll.t = null; hush(); };
const sayBtn = (t,m,cls="") => `<button class="round ${cls}" data-say="${esc(t)}" ${m?'data-m="1"':""} aria-label="Listen: ${esc(t)}">${ICON.play}</button>`;

/* ---------- Слова ---------- */
const VOC = {}; LESSONS.forEach(l => l.words.forEach(w => { VOC[low(w[0])] ||= { en:w[0], ipa:w[1], ru:w[2], ex:w[3], exRu:w[4], l:l.id }; }));
/* Дополнительные слова модуля: «урок» без номера */
const PK = {}; COURSE.forEach(m => { PK[m.id] = { id:0, mod:m.id, words:m.pk.map(p=>[p[0],p[1],p[2],"","",""]) }; m.pk.forEach(p => { VOC[low(p[0])] ||= { en:p[0], ipa:p[1], ru:p[2], ex:"", exRu:"", l:0, m:m.id }; }); });
const srcOf = k => VOC[k].l ? lessonById(VOC[k].l) : PK[VOC[k].m];
const itemOf = (k, kind) => { const L=srcOf(k); return wordItem(L.words.find(x=>low(x[0])===k),L,kind); };
const LEX = new Set(Object.keys(window.GLOSS)); Object.keys(VOC).forEach(k => k.split(/[ -]/).forEach(x => LEX.add(x)));
const vocOf = k => VOC[k] || S.custom.find(c => low(c.en)===k);
/* Слово из текста: перевод, начальная форма, что это за форма */
function lookup(tok){
  const t = low(tok), g = window.GLOSS[t], lem = g?.[1] ? low(g[1]) : t;
  if (VOC[t]) return { ...VOC[t], tok:t, k:t };
  if (VOC[lem]) return { ...VOC[lem], tok:t, k:lem, gram:g?.[2] };
  return g ? { en:g[1]||t, ru:g[0], tok:t, k:lem, gram:g[2] } : { en:t, ru:"", tok:t, k:t };
}
const tapWords = s => s.replace(/[А-Яа-яЁё\u0301]+/g, w => `<span class="w" data-w="${w}">${w}</span>`);
function srsAdd(k, l){ k = low(k); if (!S.srs[k]) S.srs[k] = { b:0, due:addDays(1), ok:0, bad:0, l }; }
function srsRate(k, r){ const c = S.srs[k]; if (!c) return; if (r===0) { c.b=0; c.bad++; } else if (r===2) { c.b=Math.min(c.b+1,GAPS.length-1); c.ok++; } else c.ok++; c.due = addDays(r===0?1:GAPS[c.b]); c.last = dayKey(); }
const dueWords = () => Object.keys(S.srs).filter(k => S.srs[k].due <= dayKey() && vocOf(k)).sort((a,b)=>S.srs[a].b-S.srs[b].b || S.srs[b].bad-S.srs[a].bad);
function mistake(l, q, a, c, kind){ S.mist.push({ d:dayKey(), l, q, a, c, k:kind }); if (S.mist.length>250) S.mist.shift(); save(); }

/* ---------- Проверка ответов ---------- */
function norm(s){ return " "+low(s).replace(/ё/g,"е").replace(/[-–—]/g," ").replace(/[^а-яa-z0-9 ]/g," ").replace(/\s+/g," ").trim(); }
function lev(a,b){ const p=[...Array(b.length+1).keys()]; for (let i=1;i<=a.length;i++){ let d=p[0]; p[0]=i; for (let j=1;j<=b.length;j++){ const t=p[j]; p[j]=Math.min(p[j]+1,p[j-1]+1,d+(a[i-1]===b[j-1]?0:1)); d=t; } } return p[b.length]; }
function judge(ans, acc){
  const a = norm(ans); if (!a.trim()) return { ok:false, hint:"" };
  for (const x of acc) if (norm(x)===a) return { ok:true };
  const A=a.trim().split(" "); let end=null;
  for (const x of acc) { const X=norm(x).trim().split(" "); if (A.length!==X.length) continue; const df=A.map((w,i)=>[w,X[i]]).filter(p=>p[0]!==p[1]); if (df.length!==1) continue; const [u,v]=df[0], n=Math.max(2,Math.min(u.length,v.length)-2);
    if (v.length>3 && !LEX.has(u) && u.slice(-2)===v.slice(-2) && lev(u,v)<=(v.length>6?2:1)) return { ok:true, typo:df[0] };
    if (u.length>2 && v.length>2 && u.slice(0,n)===v.slice(0,n)) end=v; }
  if (/[a-z]/.test(a)) return { ok:false, hint:"Write in Cyrillic: use the keyboard under the field. · Scrivi in cirillico." };
  if (end) return { ok:false, hint:"Right word, wrong ending. Check the case, gender or person. · Parola giusta, desinenza sbagliata." };
  if (acc.some(x=>[...norm(x).trim().split(" ")].sort().join()===[...A].sort().join())) return { ok:true, order:true };
  return { ok:false, hint:"" };
}
/* Экранная клавиатура: у итальянца кириллицы на клавишах нет */
const KB = ["йцукенгшщзх","фывапролджэ","ячсмитьбюъё"];
const kbHtml = () => `<div class="kb" aria-label="Russian keyboard">${KB.map(r=>`<div>${[...r].map(c=>`<button type="button" tabindex="-1" data-kb="${c}">${c}</button>`).join("")}</div>`).join("")}<div><button type="button" tabindex="-1" data-kb="." >.</button><button type="button" tabindex="-1" data-kb="," >,</button><button type="button" tabindex="-1" data-kb=" " class="sp" aria-label="space"></button><button type="button" tabindex="-1" data-kb="?">?</button><button type="button" tabindex="-1" data-kb="!">!</button><button type="button" tabindex="-1" data-kb="back" aria-label="backspace">⌫</button></div></div>${A11y.micBtn()}`;
document.addEventListener("pointerdown", e => { const b=e.target.closest("[data-kb]"); if (!b) return; e.preventDefault(); const f=$("#ans")||$("#wr")||$("#ne"); if (!f||f.disabled) return; let c=b.dataset.kb, p=f.selectionStart??f.value.length, q=f.selectionEnd??p; if (c==="back") { if (p===q) p=Math.max(0,p-1); c=""; } else if (/[а-яё]/.test(c) && f.tagName==="TEXTAREA" && /(^|[.!?\n]\s*)$/.test(f.value.slice(0,p))) c=c.toUpperCase(); f.value=f.value.slice(0,p)+c+f.value.slice(q); f.selectionStart=f.selectionEnd=p+c.length; f.dispatchEvent(new Event("input")); });
const shuffle = a => { a=[...a]; for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pick = (a,n) => shuffle(a).slice(0,n);

/* ---------- Каркас ---------- */
const V = $("#view"); let tab = "home", onClick = {};
function drawPurse(){ const p=$("#purse"); if (p) p.innerHTML = `<span>${COIN_B} ${S.coins.b}</span><span>${COIN_Z} ${S.coins.z}</span>`; }
function shell(){
  document.body.classList.remove("inlesson");
  const due = dueWords().length+Memory.due().length, an=Analog.on(), tabs=[["home",an?"Blackboard":"Lessons",ICON.lesson],["review",an?"Paper cards":"Review",ICON.repeat],["dict",an?"Book, 3 kg":"Dictionary",ICON.book],["cab",an?"Staff room":"Office",ICON.home]];
  $("#chrome").innerHTML = `<div class="top"><span class="brand" lang="ru">${PREVIEW?"Preview for Dayana":VIEW?"Глаза́ми Фе́ди":"Русский для "+esc(CFG.student.split(" ")[0]==="Фёдор"?"Феди":"вас")}</span><button class="round aa" data-aa aria-label="Accessibility: reading aloud, letters, contrast, hearing, hands">${AXI}</button><button class="purse" id="purse" data-go="shop" aria-label="Shop"></button></div>${partTabs()}
  <nav class="tabs" aria-label="Sections">${tabs.map(t=>`<button data-tab="${t[0]}" ${tab===t[0]?'aria-current="page"':""}>${t[2]}${t[1]}${t[0]==="review"&&due?`<i>${due}</i>`:""}</button>`).join("")}</nav>`;
  drawPurse(); navigator.setAppBadge?.(due).catch(()=>{});
}
let backFn = null, depth = 0;
function page(html, acts={}){ if (NOACC) html=plain(html); backFn = null; depth++; onClick = acts; V.innerHTML = html.replace(/<(h[12])([^>]*)>([^<]*?) · ([^<]*)<\/h/g,'<$1$2>$3<span class="hit" lang="it">$4</span></h'); scrollTo(0,0); }
const PAGES = {};
function go(name, ...a){ document.body.dataset.p=name; stopAll(); closeSheet(); Rec.kill(); $("#foot").innerHTML=""; $("#foot").className=""; A11y.on&&A11y.stop(); Analog.nav(); if (["home","review","dict","cab"].includes(name)) tab = name; leaveLesson(); shell(); PAGES[name](...a); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-say],[data-w],[data-go],[data-tab],[data-act]"); if (!b) return;
  if (b.dataset.say!==undefined) { sayAll.t=null; return void say(b.dataset.say, {m:!!b.dataset.m}); }
  if (b.dataset.w) return wordSheet(b.dataset.w);
  if (b.dataset.tab) return go(b.dataset.tab);
  if (b.dataset.go) return go(b.dataset.go, b.dataset.arg);
  const f = sheetActs[b.dataset.act] || onClick[b.dataset.act]; if (f) f(b);
});
let sheetActs = {}, lastFocus;
function sheet(html, acts={}){ closeSheet(); lastFocus=document.activeElement; sheetActs = acts; const d=document.createElement("div"); d.className="sheet"; d.innerHTML=`<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; d.addEventListener("click",e=>{ if(e.target===d) closeSheet(); }); document.body.append(d); d.firstChild.focus(); }
function closeSheet(){ $(".sheet")?.remove(); sheetActs={}; lastFocus?.focus?.(); lastFocus=null; }
addEventListener("keydown", e => { if (e.key==="Escape") closeSheet(); if ($(".sheet")||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (/^[1-4]$/.test(e.key)) { const o=$$(".opts .opt")[e.key-1]||$$("#foot [data-r]")[e.key-1]; if (o&&!o.disabled) o.click(); } if (e.key==="Enter"&&!/BUTTON|A|SUMMARY/.test(document.activeElement?.tagName)) { const n=$("#next"); if (n&&!n.disabled) { e.preventDefault(); n.click(); } } });
function wordSheet(tok){
  const w = lookup(tok), k = w.k, full = VOC[k], have = !!S.srs[k], st = String(tok).toLowerCase();
  say(st);
  sheet(`<div class="row between"><h2 lang="ru">${esc(st)}</h2>${sayBtn(st)}</div>${full?.ipa?`<p class="ipa">[${full.ipa}]</p>`:""}${low(w.en)!==w.tok?`<p class="soft">Form of <b lang="ru">${esc(w.en)}</b>${w.gram?` · ${esc(w.gram)}`:""}</p>`:""}
  <p class="q">${otr(w.ru||"This word is not in the course dictionary yet. Add it with your own translation.")}</p>${Learn.dict(w.tok)}
  <div class="row"><button class="btn" data-act="x">Close</button>${have?'<span class="soft">Already in review</span>':'<button class="btn main" data-act="add">To my dictionary</button>'}</div>`,
  { x:closeSheet, add(){ if (full) { srsAdd(k, full.l); save(); closeSheet(); toast("Added to review"); } else addWordForm(low(w.en), w.ru); } });
}

/* ---------- Таймер занятия ---------- */
let inLesson = false, lessonCtx = null;
setInterval(look,6e5);
setInterval(()=>{ if (!inLesson || document.hidden || $(".pause")) return; const t = today(); t.sec++; Care.sec++; if (t.sec%10===0) save(); Clock.tick(); drawTime();
  if (t.sec === S.mins*60 && !t.timed) { t.timed = true; const c=Math.max(10,Math.round(S.mins/15)*10); Care.long=true; earn(c); toast(`${S.mins} minutes done! +${c} ${COIN_B} You can finish the step and rest`,4500); } }, 1000);
function drawTime(){ const el=$("#time"); if (!el) return; if (Clock.on) { el.className="time"+(Clock.left<60?" low":""); el.innerHTML=Clock.html(); return; } const left = S.mins*60 - today().sec; el.className = "time"+(left<=0?" ok":""); el.innerHTML = left>0 ? `${S.boost&&lessonCtx?"<b>×2</b> ":""}${ICON.clock}${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}` : `${ICON.check}${Math.floor(today().sec/60)} min`; }
function leaveLesson(){ Learn.prev = Learn.next = null; Clock.stop(); inLesson = false; lessonCtx = null; if (dirty) Sync.soon(); }
function lessonShell(i, n, exit){ document.body.classList.add("inlesson"); inLesson = true;
  $("#chrome").innerHTML = `<div class="lhead"><div><button class="round" id="back" aria-label="Back to the previous one">${ICON.back}</button><div class="segs" role="img" aria-label="Step ${i+1} of ${n}">${[...Array(n)].map((_,j)=>`<i class="${j<=i?"on":""}"></i>`).join("")}</div><span id="time" class="time"></span><button class="round aa" data-aa aria-label="Accessibility: reading aloud, letters, contrast, hearing, hands">${AXI}</button><button class="round" id="brk" aria-label="Pause · Pausa">${ICON.pause}</button><button class="round" id="exit" aria-label="Leave, progress is saved">${ICON.close}</button></div></div>`;
  $("#exit").onclick = exit; $("#brk").onclick = () => Care.pause(); $("#back").onclick = goBack; drawTime(); }
/* Назад: предыдущий вопрос или слово, потом начало шага, потом предыдущий шаг */
function goBack(){ if ($(".sheet")) return closeSheet(); if (backFn) return backFn(); if (Clock.on) return toast("In a test you can't go back to a question. You can leave with the cross, the test is saved",3500);
  if (lessonCtx) { const {l,i}=lessonCtx; if (depth>1) return runStep(l,i); return i>0 ? runStep(l,i-1) : go("home"); }
  if (Learn.prev) return Learn.prev(); $("#exit")?.click(); }
const SKIPB = [6,8,26,12,8,28,16,12,10,14,14];
const skipBtn = () => { const h=`${lessonCtx&&Explain.has(lessonCtx.l.id)?`<button class="skip ask" data-help="${lessonCtx.l.id}">Не по́нял · Spiegamelo</button>`:""}${(lessonCtx ? lessonCtx.i<11 : Learn.next) ? '<button class="skip" data-skip>Я всё по́нял, да́льше · Ho capito</button>' : ""}`; return h && `<div class="skips">${h}</div>`; };
function foot(label, fn, extra="", cls=""){ if (cls==="ok"||cls==="bad") A11y.sign(cls==="ok"); if (NOACC) label=plain(label); const f=$("#foot"); f.className="foot "+cls; f.innerHTML=`<div>${extra}<button class="btn main wide" id="next">${label}</button>${cls?"":skipBtn()}</div>`; $("#next").onclick=fn; return $("#next"); }
const noFoot = () => { const s=skipBtn(); $("#foot").className=s?"foot":""; $("#foot").innerHTML=s?`<div>${s}</div>`:""; };
document.addEventListener("click", e => { if (!e.target.closest("[data-skip]")) return; if (!lessonCtx) { stopAll(); Rec.kill(); return Learn.next?.(); } const {l,i}=lessonCtx, p=S.lessons[l.id]; stopAll(); Rec.kill();
  if (i===2) l.words.forEach(w=>srsAdd(w[0],l.id));
  if (!p.done && (p.step||0)<=i) { (p.skip ||= []).push(i); earn(SKIPB[i]); toast(`Counted! +${SKIPB[i]*(S.boost?2:1)} ${COIN_B}`); } stepDone(l,i); });

/* ---------- Упражнения ---------- */
/* items: {k:'c'|'a'|'o'|'t'|'l'|'m', l:урок, ...}. done({ok,all,wrong}) */
function quiz(items, { test=false, reward=2, title="", done, state, keep, limit }){
  if (limit) Clock.start(state?.left ?? limit, state?.extra);
  let queue = state?.queue || items.map(x=>A11y.item({...x})), n=state?.n||0, ok=state?.ok||0; const all = state?.all || items.length, wrong=state?.wrong||[];
  const next = () => { stopAll(); keep?.({ queue:[...queue], n, ok, all, wrong, left:Clock.left, extra:Clock.extra }); Care.maybe(step); };
  let hist=[], cur=null, answered=false;
  const back = () => { stopAll(); const p=hist.pop(); if (!p) return; if (cur && !answered) { queue.unshift(cur); if (!cur.again) n--; } cur={ ...p, again:true, rev:true }; answered=true; noFoot(); show(cur); arm(); };
  const arm = () => { backFn = !test && hist.length ? back : null; };
  const step = () => { noFoot(); if (!queue.length) { Clock.stop(); return done({ ok, all, wrong }); } if (Clock.on && Clock.left<=0) return timeUp(); const it = queue.shift(); if (!it.again) n++; if (cur && !cur.rev) hist.push(cur); cur=it; answered=false; show(it); arm(); };
  const ansOf = it => it.k==="c"||it.k==="a" ? it.opts[0] : it.k==="t" ? it.acc[0] : it.en;
  function timeUp(){ const x=SHOP.help.find(h=>h.id==="time"), have=Shop.n("time"), can=!Clock.extra&&(have||Shop.can(x)); $("#foot").innerHTML="";
    page(`<div class="stack"><p class="kick">Test</p><h1>Time is up</h1><p>Questions left: ${queue.length}. ${Clock.extra?"Extra time is already used.":can?"You can add 10 minutes.":`Extra time costs ${nB(x.b)}.`} If you finish now, unanswered questions count as mistakes. You can retake the test.</p></div>`);
    const end=()=>{ queue.forEach(it=>wrong.push({ ...it, given:"no time", right:ansOf(it) })); queue=[]; Clock.stop(); done({ ok, all, wrong }); };
    if (!can) return foot("Finish the test",end);
    foot(have?`Add 10 minutes · you have ${have}`:`Add 10 minutes for ${Shop.price(x)}`,()=>{ if (have?Shop.use("time"):Shop.pay(x)) { Clock.left=600; Clock.extra=true; next(); } });
    $("#foot>div").insertAdjacentHTML("beforeend",'<button class="skip" id="end">Finish the test</button>'); $("#end").onclick=end; }
  function chance(it, cont){ foot(`Second try · you have ${Shop.n("again")}`,()=>{ Shop.use("again"); noFoot(); show({ ...it, re:true }); },'<div class="msg"><b>Not yet.</b> Want to answer again?</div>',"bad"); $("#foot>div").insertAdjacentHTML("beforeend",'<button class="skip" id="keepit">Leave it as is</button>'); $("#keepit").onclick=cont; }
  const head = it => `<p class="kick">${it.rev?"Previous task":it.again?"Back to a mistake":`${it.sec||title?(it.sec||title)+" · ":""}${Math.min(n,all)} of ${all}`}</p>`;
  function result(good, it, given, right, { typo, order, hint, sound, reveal }={}){
    if (test && !good && !it.re && Shop.n("again")) return chance(it,()=>result(good,{ ...it, re:true },given,right,{ typo, hint, sound, reveal }));
    reveal?.(); if (cur && !cur.rev) answered=true;
    if (!it.again) { if (good) ok++; else { wrong.push({ ...it, given, right }); mistake(it.l, it.label||it.q||it.ru, given, right, it.k); if (it.word) { const c=S.srs[low(it.word)]; if (c) { c.bad++; c.due=dayKey(); } } if (!test) queue.push({ ...it, again:true }); } }
    const c = good && !it.rev ? (it.again?1:reward) : 0; if (c) earn(c);
    const say1 = sound===undefined ? right : sound;
    foot("Да́льше · Next", next, `<div class="msg row between"><div><b>${good?(typo?"Correct, with a typo":pick(["Ве́рно! 🤌🏻","Отли́чно! Perfetto!","И́менно так! Esatto!","Прекра́сно! Bravissimo!"],1)[0]):"Not yet · Non ancora"}</b>${good&&c?` <span class="small">+${c} ${COIN_B}</span>`:""}${!good||typo?`<br>${hint?tr(hint)+"<br>":""}${typo?`Spelling: ${esc(typo[1])}`:`Correct answer: <strong>${otr(right)}</strong>`}`:""}${order?`<br><span class="small">Word order in Russian is flexible. The neutral version: <strong>${esc(right)}</strong></span>`:""}${it.k==="l"||it.k==="o"||(it.k==="c"&&it.tr)?`<br><span class="small">${tr(it.ru||it.tr||"")}</span>`:""}</div>${say1?sayBtn(say1):""}</div>`, good?"ok":"bad").focus({preventScroll:true});
    if (say1) say(say1);
  }
  function show(it){
    if (it.k==="c"||it.k==="a") {
      const opts = shuffle(it.opts), right = it.opts[0];
      page(`<div class="stack">${head(it)}${it.k==="a"?`<h2 class="lis">What do you hear? · Che cosa senti?</h2><div style="text-align:center">${sayBtn(it.audio,0,"big")}</div>`:`${it.aud?`<div style="text-align:center"><button class="round big" data-act="aud" aria-label="Listen">${ICON.play}</button></div>${AX().nolis?`<div class="card" lang="ru">${it.aud.map(t=>`<p style="margin:0 0 .35rem">${esc(t.t||t)}</p>`).join("")}</div>`:'<p class="soft">Listen. As many times as you like.</p>'}`:""}${it.ctx?`<div class="card" lang="en">${it.ctx.map(x=>`<p style="margin:0 0 .35rem">${esc(x)}</p>`).join("")}</div>`:""}${it.cur?`<div class="curq">${hand(it.cur,it.h,{ h:34, draw:1 })}</div>`:""}${it.note?paper(it.note,it.h,{ h:15 }):""}<p class="q">${it.cur?otr(it.q):esc(it.q)}</p>${it.pre?`<p class="soft">${tr(it.pre)}</p>`:""}`}<div class="opts">${opts.map(o=>`<button class="opt" data-act="o" data-v="${esc(o)}">${otr(o)}</button>`).join("")}</div>${test&&opts.length>2&&Shop.n("half")?`<button class="chip" data-act="half">50/50 · you have ${Shop.n("half")}</button>`:""}</div>`,
      { half(b){ if ($(".opt[disabled]")||!Shop.use("half")) return; b.remove(); const bad=$$(".opt").filter(x=>!eq(x.dataset.v,right)); shuffle(bad).slice(1).forEach(x=>x.remove()); }, aud(){ sayAll(it.aud.map(t=>t.t?t:{t})); }, o(b){ if (b.disabled) return; sayAll.t=null; const good=eq(b.dataset.v,right); $$(".opt").forEach(x=>{ x.disabled=true; }); if(!good) b.classList.add("bad"); result(good,it,b.dataset.v,right,{ reveal(){ $$(".opt").forEach(x=>{ if (eq(x.dataset.v,right)) x.classList.add("ok"); }); }, sound: it.k==="a"?it.audio:(it.full||null) }); } });
      if (it.k==="a") say(it.audio); else if (it.aud) sayAll(it.aud.map(t=>t.t?t:{t}));
    } else if (it.k==="o") {
      const words = it.en.replace(/[?.!,:;«»…—]/g," ").trim().split(/\s+/); let order = shuffle(words.map((w,i)=>i)); if (words.length>2 && order.every((x,i)=>x===i)) order.reverse(); const put=[];
      const draw = () => { $("#drop").innerHTML = put.map(i=>`<button class="chip" data-act="back" data-i="${i}">${esc(words[i])}</button>`).join("")||'<span class="soft">Tap the words in order · Tocca le parole in ordine</span>'; $("#bank").innerHTML = order.map(i=>`<button class="chip" data-act="put" data-i="${i}" ${put.includes(i)?"disabled":""}>${esc(words[i])}</button>`).join(""); $("#next").disabled = put.length!==words.length; };
      page(`<div class="stack">${head(it)}<h2>${it.ins?"Transform it · Trasforma":"Build the sentence · Componi la frase"}</h2>${it.ins?`<p class="soft">${esc(it.ins)}</p>`:""}<p class="q">${tr(it.ru)}</p><div class="drop" id="drop"></div><div class="chips" id="bank"></div><button class="btn" data-act="idk">Не зна́ю, show me</button></div>`,
      { idk(){ if (answered) return; answered=true; result(false,it,"не знаю",it.en); }, put(b){ if (!answered) { put.push(+b.dataset.i); draw(); } }, back(b){ if (!answered) { put.splice(put.indexOf(+b.dataset.i),1); draw(); } } });
      let answered=false; foot("Check · Controlla",()=>{ answered=true; const g=put.map(i=>words[i]).join(" "); result(norm(g)===norm(it.en),it,g,it.en,{ hint:"This is the most neutral order. · Questo è l'ordine più neutro." }); }); draw();
    } else if (it.k==="t"||it.k==="l") {
      page(`<div class="stack">${head(it)}<h2 class="${it.k==="l"?"lis":""}">${it.ttl?it.ttl:it.ins?"Transform it · Trasforma":it.k==="t"?"Write it in Russian · Scrivi in russo":"Write what you hear · Scrivi quello che senti"}</h2>${it.cur?`<div class="curq">${hand(it.cur,it.h,{ h:24, draw:1 })}</div>`:""}${it.ins?`<p class="soft">${esc(it.ins)}</p>`:""}${it.k==="t"?`<p class="q">${tr(it.ru)}</p>`:`<div style="text-align:center">${sayBtn(it.en,0,"big")}</div>`}<input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="ru" aria-label="Your answer" placeholder="По-ру́сски…">${kbHtml()}<div class="row"><button class="btn" data-act="hint">Hint · Aiuto</button><button class="btn" data-act="idk">Не зна́ю, show me</button></div></div>`,
      { idk(){ if ($("#ans").disabled) return; $("#ans").disabled=true; result(false,it,"не знаю",(it.acc||[it.en])[0],{ sound:(it.acc||[it.en])[0] }); }, hint(){ const a=(it.acc||[it.en])[0]; $("#ans").placeholder = a.split(" ").map((w,i)=>i%2?w[0]+"…":w).join(" "); $("#ans").value=""; $("#ans").focus(); } });
      const go1=()=>{ const v=$("#ans").value; if (!v.trim()) return $("#ans").focus(); $("#ans").disabled=true; const acc=it.acc||[it.en], j=judge(v,acc); result(j.ok,it,v,acc[0],{...j, sound:acc[0]}); };
      foot("Check · Controlla",go1); $("#ans").onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); go1(); } }; if (it.k==="l") say(it.en); if (matchMedia("(hover:hover)").matches) $("#ans").focus();
    } else if (it.k==="m") {
      const L=shuffle(it.pairs), R=shuffle(it.pairs); let sel=null, left=it.pairs.length, miss=0;
      page(`<div class="stack">${head(it)}<h2>Find the pairs · Trova le coppie</h2><div class="pairs">${L.map((p,i)=>`<button class="opt" data-act="p" data-s="e" data-v="${esc(p[0])}">${esc(p[0])}</button><button class="opt" data-act="p" data-s="r" data-v="${esc(R[i][0])}">${otr(R[i][1])}</button>`).join("")}</div></div>`,
      { p(b){ if (b.dataset.s==="e"&&!it.whole) say(b.dataset.v); if (!sel||sel.dataset.s===b.dataset.s) { sel?.classList.remove("sel"); sel=b; b.classList.add("sel"); return; }
        if (sel.dataset.v===b.dataset.v) { [sel,b].forEach(x=>x.classList.add("gone")); if (it.whole) say(it.pairs.find(p=>eq(p[0],b.dataset.v))[2]); sel=null; if (!--left) result(miss<2,{...it,again:it.again||miss>=2},"","all pairs found",{sound:null}); }
        else { miss++; const s=sel; [s,b].forEach(x=>x.classList.add("bad")); setTimeout(()=>[s,b].forEach(x=>x.classList.remove("bad","sel")),500); sel=null; } } });
      noFoot();
    }
  }
  next();
}
const fullOf = e => { const s=e[1].replace(/\s*\([^)]*\)/g,"").trim(); return s.includes("___")&&!latin(s)&&!latin(e[2][0]) ? s.replace("___",e[2][0]) : null; };
const exItem = (e,l) => e[0]==="c" ? { k:"c", q:e[1], opts:e[2], full:fullOf(e), l:l.id } : e[0]==="o" ? { k:"o", en:e[1], ru:e[2], l:l.id } : e[0]==="t" ? { k:"t", ru:e[1], acc:e[2], l:l.id } : { k:"l", en:e[1], ru:e[2], label:"Dictation: "+e[2], l:l.id };
function wordItem(w, l, kind){ const others = pick(l.words.filter(x=>x[2]!==w[2]&&!eq(x[0],w[0])),3);
  if (kind==="a") return { k:"a", audio:w[0], opts:[w[2],...others.map(x=>x[2])], label:`By ear: ${w[0]}`, word:w[0], l:l.id };
  if (kind==="r") return { k:"c", q:`How do you say it in Russian: «${w[2]}»?`, opts:[w[0],...others.map(x=>x[0])], full:w[0], word:w[0], l:l.id };
  return { k:"t", ru:w[2], acc:[w[0]], word:w[0], l:l.id }; }
const qa = (q,l,tag) => ({ k:"c", q:q[0], opts:q[1], full:latin(q[1][0])||!/[а-яё]/i.test(q[1][0])?null:(q[0].includes("___")&&!latin(q[0])?q[0].replace("___",q[1][0]):q[1][0]), label:`${tag}: ${q[0]}`, l:l.id });

/* ---------- Запись голоса ---------- */
const Rec = { r:null, async start(cb){ stopAll(); if (!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder) throw new Error("no"); const st=await navigator.mediaDevices.getUserMedia({audio:true}); const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg"].find(t=>MediaRecorder.isTypeSupported?.(t)); const r=this.r=new MediaRecorder(st, type?{mimeType:type,audioBitsPerSecond:32000}:{}); const ch=[]; r.ondataavailable=e=>ch.push(e.data); r.onstop=()=>{ st.getTracks().forEach(t=>t.stop()); this.r=null; if (!r.dead) cb(new Blob(ch,{type:(r.mimeType||"audio/webm").split(";")[0]})); }; r.start(); },
  stop(){ this.r?.state==="recording" && this.r.stop(); }, kill(){ if (this.r) { this.r.dead=true; this.r.stop(); } } };
/* Виджет: слушаем образец, записываем себя, сравниваем */
function recorder(box, onRec){
  let url; const idle = () => box.innerHTML = `<div class="rec"><button class="round big" aria-label="Start recording">${ICON.mic}</button><div><b>Tap and speak · Tocca e parla</b><br><span class="small soft">Tap again to stop</span></div></div><div class="out"></div>`;
  idle(); const bind = () => { const b=$(".round",box); b.onclick = async()=>{ if (Rec.r) return Rec.stop();
    try { await Rec.start(blob=>{ b.classList.remove("on","pulse"); b.innerHTML=ICON.mic; $("b",box).textContent="Record again"; if (url) URL.revokeObjectURL(url); url=URL.createObjectURL(blob); $(".out",box).innerHTML=`<p style="margin-top:.9rem" class="small soft">Your recording:</p><audio controls src="${url}"></audio>`; onRec(blob); });
      b.classList.add("on","pulse"); b.innerHTML=ICON.stop; $("b",box).textContent="Recording…"; }
    catch(e){ $(".out",box).innerHTML=`<p class="badt" style="margin-top:.8rem">The microphone is not available. Allow it in the browser, or record a voice message in Telegram.</p>`; onRec(null,true); } }; };
  bind();
}
const SR = window.SpeechRecognition||window.webkitSpeechRecognition;
function checkSpeech(target, out){ stopAll(); Rec.kill(); const r=new SR(); r.lang="ru-RU"; r.maxAlternatives=3; out.innerHTML='<p class="soft">Listening… speak!</p>';
  let got=false; r.onresult=e=>{ got=true; const alts=[...e.results[0]].map(a=>norm(a.transcript).trim().split(" ")); const T=norm(target).trim().split(" "); const best=alts.map(a=>T.map(w=>a.includes(w))).sort((x,y)=>y.filter(Boolean).length-x.filter(Boolean).length)[0]; const p=best.filter(Boolean).length/T.length;
    out.innerHTML=`<p>${T.map((w,i)=>`<strong class="${best[i]?"okt":"badt"}">${esc(w)}</strong>`).join(" ")}</p><p class="small">${p===1?"Every word recognised. Mamma mia, che pronuncia! 🤌🏻":p>=.6?"Good! Listen to the red words and repeat them.":"The program didn't catch you. Listen slowly and try again."}</p>`; if (p>=.6) earn(2); };
  r.onerror=e=>{ got=true; out.innerHTML=`<p class="soft">${e.error==="not-allowed"?"No access to the microphone.":"The check is not available now. Record yourself and compare by ear."}</p>`; }; r.onend=()=>{ if(!got) out.innerHTML='<p class="soft">I heard nothing. Try again.</p>'; }; try { r.start(); } catch(e){ out.innerHTML=""; } }

/* ---------- Главная ---------- */
const lesDone = id => !!S.lessons[id]?.done;
const early = m => PREVIEW || m.id===1 || !!S.tests["m"+(m.id-1)]; /* можно сдать тест сразу, без уроков */
const modDone = m => m.lessons.every(l=>lesDone(l.id));
const opened = l => PREVIEW || l.id===1 || lesDone(l.id) || (lesDone(l.id-1) && (lessonById(l.id-1).mod===l.mod || !!S.tests["m"+(l.mod-1)]));
const nextLesson = () => LESSONS.find(l=>!lesDone(l.id));
function pendingTest(){ for (const m of COURSE) { if (modDone(m)&&!S.tests["m"+m.id]) return "m"+m.id; const x=m.id===6?"mid":m.id===12?"final":null; if (x&&modDone(m)&&!S.tests[x]) return x; } return null; }
PAGES.home = () => {
  const h=new Date().getHours(), gr = h<5?["Buonanotte","До́брой но́чи"]:h<12?["Buongiorno","До́брое у́тро"]:h<17?["Buon pomeriggio","До́брый день"]:["Buonasera","До́брый ве́чер"];
  const l=nextLesson(), pt=pendingTest(), st=l&&S.lessons[l.id]?.step||0, due=dueWords().length, act=activeDays().length, unread=S.msgs.filter(m=>!m.read);
  const main = pt ? `<p class="soft">${EXAMS[pt]?"Ready to check your level?":`Module ${pt.slice(1)} is done`}</p><h2>${examName(pt)}</h2><p>${EXAMS[pt]?"All skills at once. You can do it in parts.":"25 questions, 25 minutes, plenty of time."} The test pays one 🤌🏻.</p><button class="btn wide" data-go="exam" data-arg="${pt}">${S.exam?.k===pt?"Continue":"Start"} the test</button>${l&&opened(l)?`<button class="link" data-go="lesson" data-arg="${l.id}">First, lesson ${l.id}</button><br>`:""}`
   : Learn.first() ? Learn.firstCard(l) : l ? `<p class="soft">Lesson ${l.id} of ${LESSONS.length}</p><h2 lang="ru">${esc(l.t)}</h2><p>${tr(l.ru)}</p><p class="soft">${esc(l.goal)}</p>${st?`<div class="bar"><b style="width:${st/STEPS.length*100}%"></b></div>`:""}<button class="btn wide" data-go="lesson" data-arg="${l.id}">${st?`Continue: ${STEPS[st].toLowerCase()}`:"Нача́ть уро́к · Start"}</button>${Shop.n("skip")&&opened(l)?`<button class="link" data-act="skipl" data-id="${l.id}">Skip the lesson · you have ${Shop.n("skip")}</button><br>`:""}`
   : `<h2>Курс пройде́н. Complimenti, Фёдор Анто́нович! 🤌🏻</h2><p>Review your words, come back to your favourite lessons, and book a real ticket to Petersburg.</p><button class="btn wide" data-go="review">Review words</button>`;
  const hw=LESSONS.filter(x=>lesDone(x.id)&&!S.lessons[x.id].skipped&&!S.spk[x.id]).slice(-3).reverse();
  page(`<div class="home"><div class="stack"><div><h1 lang="ru">${gr[1]}, ${esc(CFG.studentEn)}!</h1><p class="soft">${gr[0]}, ${esc(Care.ofDay(CFG.nicks))}</p></div>${Sync.bar()}${Auth.card()}${Sky.html()}
  ${Care.note(h>=22||h<5?LOVE.late:Care.ofDay(LOVE.day))}
  ${unread.length?`<div class="card"><p class="kick">A message from Dayana</p><p class="pre">${esc(unread[0].txt)}</p>${unread[0].b||unread[0].z?`<p>Gift: ${unread[0].b?`${unread[0].b} ${COIN_B} `:""}${unread[0].z?`${unread[0].z} ${COIN_Z}`:""}</p>`:""}<button class="btn" data-act="read">Read</button></div>`:""}
  <section class="card today">${main}<p class="mt"><b>Today I have · Oggi ho</b></p><div class="chips mins">${[5,10,20,30,45,60].map(m=>`<button class="chip ${S.mins===m?"on":""}" data-act="hmin" data-v="${m}">${m} min</button>`).join("")}</div><button class="link" data-go="quick">Low energy? 3 minutes · Solo 3 minuti</button></section>
  ${Plan.card()}
  ${Plan.hub()}
  <section class="card row between"><div style="flex:1 1 12rem"><b>Спортза́л · Gym</b><br><span class="small soft">Twelve kinds of exercise, new every time. As much as you like</span></div><button class="btn main" data-go="gym">Train · Allenati</button></section>
  <section class="card row between"><div style="flex:1 1 12rem"><b>Мастерска́я · Workshop</b><br><span class="small soft">Tongue twisters, dictations, essays, poems, films, games. Something different every day</span></div><button class="btn main" data-go="atelier">Look in · Entra</button></section>
  ${School.card()}
  <section class="card row between"><div style="flex:1 1 12rem"><b>Анало́говый режи́м · 1987</b><br><span class="small soft">A paper dictionary, a pigeon, a rotary phone, Toto Cutugno in a communal flat and a trial of macaroni</span></div><button class="btn" data-go="analog">${Analog.on()?"Still offline":"Pull the plug"}</button></section>
  ${Atelier.tasksHtml((S.tasks||[]).filter(t=>!t.done))}
  ${Pals.strip()}
  ${Care.aff()}
  <section class="card row between"><div><b>This week: ${act} of ${S.goal}</b>${Shop.resting()?` <span class="small soft">on holiday until ${ruDate(S.rest)}</span>`:""}<br><span class="small soft">${act>=S.goal?"Goal reached, the 🤌🏻 is yours":`Get to ${S.goal} and earn a 🤌🏻`}</span></div><div class="week" aria-hidden="true">${[...Array(S.goal)].map((_,i)=>`<span class="${i<act?"on":""}">${i<act?ICON.check:""}</span>`).join("")}</div></section>
  ${due?`<button class="btn wide" data-tab="review">Review ${due} ${plural(due,"word","words","words")}</button>`:""}
  ${hw.length?`<section class="card"><h3>Homework: speaking</h3>${hw.map(x=>`<div class="hw"><span><b>${esc(x.t)}</b><br><span class="small soft">${esc(x.sp.p)}</span><br><span class="small ${Shop.late(x.id)?"badt":"soft"}">${Shop.late(x.id)?"The deadline has passed, but it still counts: +5 instead of +15":`Send by ${ruDate(Shop.due(x.id))}`}</span></span>${Shop.n("hw")?`<button class="link" data-act="hwfr" data-id="${x.id}">Freeze for 7 days · you have ${Shop.n("hw")}</button>`:""}<span class="row"><button class="btn" data-act="hw" data-id="${x.id}">Open</button><button class="btn" data-act="hwok" data-id="${x.id}">${ICON.check} Done</button></span></div>`).join("")}</section>`:""}</div><div class="mods">
  <p class="small soft">Forgot something from A1 or A2? <a class="link" href="../" data-part="a">The first course</a> is still there, with your progress.</p>
  ${Learn.homePhon()}
  ${Street.mod()}
  ${COURSE.map(m=>{ const t="m"+m.id, tOk=S.tests[t], cl=S.calls[t], md=PREVIEW||modDone(m); const ex=m.id===6?"mid":m.id===12?"final":null;
    return `<section class="mod"><h2 lang="ru">${m.id}. ${esc(m.title)}</h2><p class="soft">${esc(m.sub.split(" · ")[0])}</p>
    ${m.lessons.map(l2=>{ const d=lesDone(l2.id), o=opened(l2); return `<button class="les ${d?"done":o?"now":""}" ${o?"":"disabled"} data-go="lesson" data-arg="${l2.id}"><span class="n">${d?ICON.check:o?l2.id:ICON.lock}</span><span><b lang="ru">${esc(l2.t)}</b><span class="small soft">${esc(l2.ru)}</span></span></button>${School.strip(l2)}`; }).join("")}
    <button class="les ${m.pk.every(p=>S.srs[low(p[0])])?"done":opened(m.lessons[0])?"now":""}" ${opened(m.lessons[0])?"":"disabled"} data-go="pack" data-arg="${m.id}"><span class="n">${m.pk.every(p=>S.srs[low(p[0])])?ICON.check:opened(m.lessons[0])?"+":ICON.lock}</span><span><b>${m.pk.length} extra words</b><span class="small soft">${esc(plain(m.pk.slice(0,4).map(p=>p[0]).join(", ")))}…</span></span></button>
    <button class="les test ${tOk?"done":md||early(m)?"now":""}" ${md||early(m)?"":"disabled"} data-go="exam" data-arg="${t}"><span class="n">${tOk?ICON.check:md||early(m)?"?":ICON.lock}</span><span><b>Module test</b><span class="small soft">${tOk?`Best result: ${tOk.best}%`:md?"25 questions":"Know it already? 80% opens the next module"}</span></span></button>
    <button class="les test ${cl?.ok?"done":tOk||PREVIEW?"now":""}" ${tOk||PREVIEW?"":"disabled"} data-go="call" data-arg="${t}"><span class="n">${cl?.ok?ICON.check:tOk||PREVIEW?ICON.mic:ICON.lock}</span><span><b>Call with Dayana</b><span class="small soft">${esc(Calls.label(t))}</span></span></button>
    ${School.modRow(m)}
    ${ex?`<button class="les test ${S.tests[ex]?"done":tOk||PREVIEW?"now":""}" ${tOk||PREVIEW?"":"disabled"} data-go="exam" data-arg="${ex}"><span class="n">${S.tests[ex]?ICON.check:tOk||PREVIEW?"!":ICON.lock}</span><span><b>${examName(ex)}</b><span class="small soft">${S.tests[ex]?`${S.tests[ex].pass?"Level confirmed":"You can retake it"}. Best result: ${S.tests[ex].best}%`:"All sections, up to 4 🤌🏻"}</span></span></button>`:""}</section>`; }).join("")}
  ${Reads.home()}</div></div>`,
  { ...Auth.acts, vre(b){ b.disabled=true; Sync.view(); }, task:b=>Atelier.task(b.dataset.id), hmin(b){ S.mins=+b.dataset.v; today().timed=false; save(); $$("[data-act=hmin]").forEach(x=>x.classList.toggle("on",x===b)); toast(`${S.mins} minutes. Perfetto! 🤌🏻`); }, spd:()=>Sky.hey("spider"), car:()=>Sky.hey("car"), aff(b){ $("#aff").outerHTML=Care.aff(+b.dataset.i); const x=$("#aff [data-say]"); if (x) say(x.dataset.say); }, nu:b=>Sky.catch(b), hw(b){ runStep(lessonById(b.dataset.id),11); }, hwok(b){ spkMark(b.dataset.id); go("home"); }, hwfr(b){ Shop.freeze(+b.dataset.id); go("home"); }, skipl(b){ Shop.skip(+b.dataset.id); }, read(){ unread[0].read=true; save(); go("home"); } });
};

/* ---------- Урок ---------- */
PAGES.lesson = id => { const l=lessonById(id), p=S.lessons[l.id] ||= { step:0 }; let i = p.done ? 0 : Math.min(p.step||0, STEPS.length-1);
  loadPack("l"+String(l.id).padStart(2,"0")).catch(()=>toast("The lesson audio did not load. Check your internet.",4000)); 
  if (p.done || i>0) return page(`<div class="stack"><button class="link" data-tab="home">To lessons</button><p class="kick">Lesson ${l.id}</p><h1 lang="ru">${esc(l.t)}</h1><p>${tr(l.ru)}</p><p class="soft">${esc(l.goal)}</p>${!p.done?`<button class="btn main wide" data-act="s" data-i="${i}">Continue: ${STEPS[i].toLowerCase()}</button>`:""}<div class="menu">${STEPS.map((s,j)=>`<button data-act="s" data-i="${j}" ${!p.done&&j>i?"disabled":""}>${s}<span>${p.done||j<i?"done":j===i?"now":"ahead"}</span></button>`).join("")}${WATCH[l.id]?`<button data-go="watch" data-arg="${l.id}">Video: ${esc(WATCH[l.id].t)}<span>${S.vid["w"+l.id]?"watched":"with tasks"}</span></button>`:""}<button data-act="note">Lesson note<span>${esc((S.notes.find(n=>n.l===l.id)?.t||"").slice(0,30))}</span></button></div></div>`, { s:b=>Care.before(()=>runStep(l,+b.dataset.i)), note:()=>noteForm(S.notes.find(n=>n.l===l.id)||{l:l.id,t:""},()=>go("lesson",l.id)) });
  Care.before(()=>runStep(l,0)); };
function stepDone(l,i,b=0){ const p=S.lessons[l.id]; if (!p.done && (p.step||0)<=i) { p.step=i+1; if (b) earn(b); if (i>=1) activity(`Lesson ${l.id}: ${STEPS[i].toLowerCase()}`); save(); if (b) toast(`+${S.boost?b*2:b} ${COIN_B}`); } if (i+1<STEPS.length) Care.maybe(()=>runStep(l,i+1)); else finish(l); }
function runStep(l,i){ stopAll(); Rec.kill(); closeSheet(); noFoot(); lessonCtx={l,i}; depth=0; lessonShell(i,STEPS.length,()=>go("home")); STEP[i](l,i); Host.bubble(l,i); drawTime(); }
const slowBtn = () => `<button class="chip ${S.slow?"on":""}" data-act="slow" aria-pressed="${S.slow}">Slow · Lento</button>`;
const slowAct = b => { S.slow=!S.slow; save(); b.classList.toggle("on",S.slow); b.setAttribute("aria-pressed",S.slow); };
const videos = l => Learn.rutube(l.vid, l.id), vidAct = b => Learn.play(b);
const STEP = [
 function warm(l,i){ const due=dueWords().filter(k=>VOC[k]&&(!VOC[k].l||VOC[k].l!==l.id)).slice(0,4);
   page(`<div class="stack"><p class="kick">Lesson ${l.id}. Warm-up</p><h1 lang="ru">${esc(l.t)}</h1><p class="soft">${tr(l.ru)}</p><div class="card"><p><b>Goal · Obiettivo.</b> ${esc(l.goal)}</p><p style="margin:0"><b>Think · Pensaci.</b> ${esc(l.lead)}</p></div>${due.length?`<p class="soft">We start with ${due.length} ${plural(due.length,"words","words","words")} from earlier lessons.</p>`:'<p class="soft">You can stop at any step: everything is saved.</p>'}${videos(l)}</div>`,{vid:vidAct});
   Learn.bind(); foot("Пое́хали! · Andiamo!",()=>{ if (!due.length) return stepDone(l,i); quiz(due.map((k,j)=>itemOf(k,j%2?"r":"a")),{ title:"Remember these?", done:r=>{ due.forEach(k=>srsRate(k, r.wrong.some(w=>low(w.word||"")===k)?0:2)); save(); stepDone(l,i); } }); }); },
 function dlg(l,i){ const d=l.dlg; let first=true;
   const lines=d.lines.map(x=>({t:x[1],m:x[0]==="B"}));
   page(`<div class="stack"><p class="kick">Dialogue</p><h1>${esc(d.ttl)}</h1><p>Listen once or twice without looking at the text. You don't need every word.</p><div class="row"><button class="btn main" data-act="play">${ICON.play} Слу́шать · Listen</button>${slowBtn()}</div></div>`,{ play:()=>sayAll(lines), slow:slowAct });
   foot("I've listened · Fatto",()=>{ stopAll(); quiz([qa(d.q,l,"Dialogue"),...Learn.dlgTasks(l)],{ title:"About the dialogue", done:()=>{ let ru=false;
     const draw=()=>{ page(`<div class="stack"><p class="kick">Dialogue</p><h1>${esc(d.ttl)}</h1><p class="soft">Tap a word to see its translation and form.</p><div class="row"><button class="btn main" data-act="play">${ICON.play} The whole dialogue</button>${slowBtn()}<button class="chip ${ru?"on":""}" data-act="ru" aria-pressed="${ru}">EN · IT</button></div><div>${d.lines.map((x,j)=>`<div class="line" id="ln${j}">${sayBtn(x[1],x[0]==="B")}<p><span class="en">${tapWords(esc(x[1]))}</span>${ru?`<br><span class="small soft">${tr(x[2])}</span>`:""}</p></div>`).join("")}</div><p class="soft small">Read it aloud in roles: first one person, then the other. With the hands 🤌🏻</p></div>`,
       { play:()=>sayAll(lines,j=>$$(".line").forEach((e,q)=>e.classList.toggle("on",q===j))), slow:slowAct, ru(){ ru=!ru; draw(); } }); foot("Да́льше · Next",()=>stepDone(l,i,5)); }; draw(); } }); }); },
 function words(l,i){ let n=0; const show=()=>{ const w=l.words[n];
   page(`<div class="stack"><p class="kick">New words · ${n+1} of ${l.words.length}</p><div class="card word">${sayBtn(w[0],0,"big")}<div class="en" lang="ru">${esc(w[0])}</div><div class="ipa">[${w[1]}]</div><div class="ru">${tr(w[2])}</div>${w[5]?`<p class="small soft" style="margin:.5rem 0 0">Немецкое: ${esc(w[5])}</p>`:""}<div class="ex row" style="flex-wrap:nowrap">${sayBtn(w[3])}<div><b>${tapWords(esc(w[3]))}</b><br><span class="soft">${tr(w[4])}</span></div></div></div><div class="row between">${n?'<button class="link" data-act="prev">Previous</button>':"<span></span>"}${slowBtn()}</div></div>`,{ prev(){ n--; show(); }, slow:slowAct });
   if (n) backFn=()=>{ n--; show(); }; say(w[0]); foot(n+1<l.words.length?"Next word":"Check yourself · Verifica",()=>{ if (++n<l.words.length) return show(); l.words.forEach(x=>srsAdd(x[0],l.id)); save();
     const p=shuffle(l.words); quiz([{k:"m",pairs:p.slice(0,5).map(x=>[x[0],x[2]]),l:l.id,label:"Word pairs"},...p.slice(5,8).map(x=>wordItem(x,l,"a")),...p.slice(0,3).map(x=>wordItem(x,l,"r"))],{ title:"Words", done:()=>stepDone(l,i,5) }); }); }; show(); },
 function sound(l,i){ const s=l.snd; let done=false;
   page(`<div class="stack"><p class="kick">Pronunciation</p><h1>${esc(s.ttl)}</h1>${l.abc?`<p>Tap the letters and repeat aloud.</p><div class="abc">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c=>`<button data-act="let" data-c="${c}">${c}</button>`).join("")}</div>`:""}<p>${tapWords(esc(s.how))}</p><div class="chips">${s.words.map(w=>`<button class="chip" data-say="${esc(w)}">${ICON.play}${esc(w)}</button>`).join("")}</div>${slowBtn()}
   <div class="card stack"><h3>Record yourself and compare</h3><p class="soft">Listen to the words, repeat them in a row and play both recordings.</p><div id="rec"></div>${SR?`<button class="btn" data-act="sr">${ICON.mic} Check pronunciation</button><div id="sr" aria-live="polite"></div>`:""}</div></div>`,{ slow:slowAct, let:b=>say("letter "+b.dataset.c.toLowerCase()), sr:()=>checkSpeech(s.words.slice(0,3).join(" "),$("#sr")) });
   if (SR) $("[data-act=sr]").insertAdjacentHTML("beforebegin",`<p class="small soft" style="margin-bottom:0">Say: ${esc(s.words.slice(0,3).join(", "))}</p>`);
   recorder($("#rec"),b=>{ if (b&&!done) { done=true; earn(3); toast(`+3 ${COIN_B}`); } });
   foot("Train your ear · Allena l'orecchio",()=>{ Rec.kill(); const r=[]; for (let j=0;j<6;j++){ const p=s.pairs[j%s.pairs.length], x=Math.random()<.5?0:1; r.push({k:"a",audio:p[x],opts:[p[x],p[1-x]],label:`Tell apart: ${p.join(" / ")}`,l:l.id}); } quiz(r,{ title:"Which word is it?", reward:1, done:()=>stepDone(l,i,5) }); }); },
 function rule(l,i){ const g=l.gr;
   page(`<div class="stack"><p class="kick">Rule</p><h1>${esc(g.ttl)}</h1><ul class="pts">${g.pts.map(p=>`<li>${tapWords(esc(p))}</li>`).join("")}</ul><div class="card"><table class="gr">${g.table.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div><div class="de"><b>Per te, italiano 🤌🏻</b> <span lang="it">${esc(g.de)}</span></div><section><h2>Go deeper</h2><p class="soft">For those who need to know why.</p>${l.deep.map(d=>`<details><summary>${esc(d[0])}</summary><p style="margin:.5rem 0 0">${esc(d[1])}</p></details>`).join("")}</section></div>`);
   foot("Check that it's clear",()=>quiz([qa(g.chk,l,"Rule")],{ title:"Rule", done:()=>stepDone(l,i,5) })); },
 function practice(l,i){ const w=pick(l.words,3); quiz([...l.ex.filter(e=>e[0]==="c").map(e=>exItem(e,l)), wordItem(w[0],l,"t"), ...l.ex.filter(e=>e[0]==="o").map(e=>exItem(e,l)), wordItem(w[1],l,"t"), ...l.ex.filter(e=>"tl".includes(e[0])).map(e=>exItem(e,l)), ...Gym.make("mix",S.mins<=10?2:S.mins<=20?6:S.mins<=30?9:14,[l])],
   { title:"Practice", done:r=>{ S.lessons[l.id].ok=r.ok; S.lessons[l.id].all=r.all; page(`<div class="stack"><p class="kick">Practice</p><h1>${r.ok} of ${r.all} right first time</h1><p>${r.ok/r.all>=.8?"Very confident! Молоде́ц!":"Good work. The mistakes have gone to review, you'll meet them again."}</p>${r.wrong.length?`<div class="card"><h3>What to notice</h3>${r.wrong.map(x=>`<p style="margin:.6rem 0 0"><span class="badt">${esc(x.given||"—")}</span><br><strong>${esc(x.right)}</strong></p>`).join("")}</div>`:""}<button class="btn wide" data-act="more">I want more practice</button></div>`,{ more(){ quiz([...Gym.make("mix",6,[l]),...pick(l.words,4).map(x=>wordItem(x,l,"t")),...shuffle(l.ex).slice(0,4).map(e=>exItem(e,l)),...pick(l.dlg.lines,2).map(x=>({k:"o",en:x[1].replace(/^(.{70}).*$/,""),ru:x[2],l:l.id})).filter(x=>x.en.split(" ").length>2)],{ title:"Extra", done:()=>stepDone(l,i,5) }); } }); foot("Да́льше · Next",()=>stepDone(l,i,5)); } }); },
 (l,i)=>More.sDrill(l,i),
 (l,i)=>More.sCloze(l,i),
 function read(l,i){ let ru=false; const t=l.txt, lines=t.s.map(x=>({t:x[0]}));
   const draw=()=>{ page(`<div class="stack"><p class="kick">Reading and listening</p><h1 lang="ru">${esc(t.ttl)}</h1><div class="row"><button class="btn main" data-act="play">${ICON.play} Слу́шать текст · Listen</button>${slowBtn()}<button class="chip ${ru?"on":""}" data-act="ru" aria-pressed="${ru}">EN · IT</button></div><div>${t.s.map(x=>`<div class="line">${sayBtn(x[0])}<p><span class="en">${tapWords(esc(x[0]))}</span>${ru?`<br><span class="small soft">${tr(x[1])}</span>`:""}</p></div>`).join("")}</div></div>`,{ play:()=>sayAll(lines,j=>$$(".line").forEach((e,q)=>e.classList.toggle("on",q===j))), slow:slowAct, ru(){ ru=!ru; draw(); } });
   foot("To the questions",()=>{ stopAll(); quiz([...t.q.map(q=>qa(q,l,"Text")),...Learn.gaps(l,t.s.map(x=>({t:x[0]})),1,"Text")],{ title:"About the text", done:curious }); }); }; draw();
   function curious(){ const f=l.fact, fl=f.s.map(x=>({t:x[0]})); let r2=false; const dr=()=>{ page(`<div class="stack"><p class="kick">Curious · Curiosità</p><h1 lang="ru">${esc(f.ttl)}</h1><p class="soft">A short story for pleasure, with two little listening riddles at the end.</p><div class="row"><button class="btn main" data-act="play">${ICON.play} Слу́шать · Listen</button>${slowBtn()}<button class="chip ${r2?"on":""}" data-act="ru" aria-pressed="${r2}">EN · IT</button></div><div>${f.s.map(x=>`<div class="line">${sayBtn(x[0])}<p><span class="en">${tapWords(esc(x[0]))}</span>${r2?`<br><span class="small soft">${tr(x[1])}</span>`:""}</p></div>`).join("")}</div></div>`,{ play:()=>sayAll(fl,j=>$$(".line").forEach((e,q)=>e.classList.toggle("on",q===j))), slow:slowAct, ru(){ r2=!r2; dr(); } }); foot("To the riddles",()=>{ stopAll(); quiz(Learn.gaps(l,fl,2,"Curious · Curiosità"),{ title:"By ear", reward:1, done:()=>WATCH[l.id]?Learn.offer(l,()=>stepDone(l,i,5)):stepDone(l,i,5) }); }); }; dr(); } },
 function write(l,i){ quiz(l.wr.tr.map(x=>({k:"t",ru:x[0],acc:x[1],l:l.id})),{ title:"Writing", done:()=>{ const old=S.writ.filter(w=>w.l===l.id).at(-1);
   page(`<div class="stack"><p class="kick">Writing</p><h1>Your text</h1><p>${esc(l.wr.free)}</p><textarea id="wr" lang="ru" spellcheck="false" autocapitalize="sentences" placeholder="Пиши́ по-ру́сски…" aria-label="Your text">${esc(old?.txt||"")}</textarea>${kbHtml()}<div class="row"><button class="btn" data-act="chk">Check the text · Controlla</button><button class="link" data-act="mod">Show a model</button></div><div id="chk" aria-live="polite"></div></div>`,
   { chk(){ $("#chk").innerHTML=chkHtml(checkText($("#wr").value,l)); }, mod(){ $("#chk").innerHTML=`<div class="card"><p class="small soft">A model. Read it, close it and write your own.</p><p class="pre" style="margin:0">${tapWords(esc(l.wr.model))}</p>${sayBtn(l.wr.model)}</div>`; } });
   foot("Save and go on",()=>{ const txt=$("#wr").value.trim(); if (!txt) return stepDone(l,i); const c=checkText(txt,l); if (old?.txt!==txt) S.writ.push({ id:uid(), d:dayKey(), l:l.id, txt, chk:c.filter(x=>!x.ok).map(x=>x.t) }); if (S.writ.length>60) S.writ.shift(); stepDone(l,i,10); });
 } }); },
 (l,i)=>More.sReply(l,i),
 function speak(l,i){ let blob=null; const s=l.sp;
   page(`<div class="stack"><p class="kick">Speaking: homework</p><h1>${esc(s.p)}</h1><ul class="pts">${s.cues.map(c=>`<li lang="ru">${esc(c)}</li>`).join("")}</ul><details><summary>Listen to a model</summary><div class="line">${sayBtn(s.model)}<p>${tapWords(esc(s.model))}</p></div></details><div class="card stack"><div id="rec"></div><div id="spk" class="stack">${spkBox(l.id)}</div></div><p class="small soft">You can finish the lesson now and send the recording later: it waits on the home page.</p></div>`,{ share:()=>shareRec(blob,"lesson-"+l.id), mark(){ spkMark(l.id); $("#spk").innerHTML=spkBox(l.id); } });
   recorder($("#rec"),b=>{ blob=b; }); foot("Зако́нчить уро́к · Finish",()=>{ Rec.kill(); stepDone(l,i); }); }
];
const tgOpen = () => open(CFG.telegram?`https://t.me/${encodeURIComponent(CFG.telegram)}`:"https://web.telegram.org/","_blank","noopener");
async function shareRec(blob,name){ if (!blob) return tgOpen(); const ext=blob.type.includes("mp4")?"m4a":blob.type.includes("ogg")?"ogg":"webm", f=new File([blob],`speaking-${name}-${dayKey()}.${ext}`,{type:blob.type});
  if (navigator.canShare?.({files:[f]})) { try { await navigator.share({files:[f],title:"Speaking"}); return; } catch(e){ if (e.name==="AbortError") return; } }
  download(f,f.name); toast("The recording is in your downloads. Attach it to the chat with Dayana.",4500); tgOpen(); }
function spkMark(id){ if (S.spk[id]) return; S.spk[id]={ d:dayKey(), ok:false }; const c=lessonById(id)&&Shop.late(id)?5:15; earn(c); save(); Sync.soon(); toast(`Homework sent! +${c} ${COIN_B}`); }
const spkBox = id => S.spk[id] ? `<p class="okt" style="margin:0"><b>${S.spk[id].ok?"Dayana got it and approved":"Marked as sent on "+ruDate(S.spk[id].d)}</b></p>` : `<div class="row"><button class="btn" data-act="share">Send in Telegram</button><button class="btn" data-act="mark">${ICON.check} Done, mark it</button></div><p class="small soft" style="margin:0">Record here, or send a voice message right in Telegram. Then tap Done.</p>`;
function download(blob,name){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); }
function finish(l){ const p=S.lessons[l.id], first=!p.done, gift=S.boost?40:20; if (first) { p.done=dayKey(); earn(S.boost?40:20); S.boost=false; Pals.gain(); save(); Sync.soon(); }
  lessonCtx=null; noFoot(); stopAll(); const bonus=first?gift:0, ch=Care.any(CHEER), last=l===COURSE[l.mod-1].lessons.at(-1);
  page(`<div class="stack"><p class="kick">Lesson ${l.id} is done</p><h1 lang="ru">Молоде́ц, ${esc(CFG.studentEn)}!</h1>${Care.note(Care.any(LOVE.done))}<div class="line">${sayBtn(ch[0])}<p><span class="en">${esc(ch[0])}</span><br><span class="small soft">${tr(ch[1])}</span></p></div>${first?`<p>Lesson finished: +${bonus} ${COIN_B}. The new words come back for review tomorrow.</p><div class="talk"><i class="pic">${Pals.pic("cat")}</i><div><b>${esc(Pals.name("cat"))}</b><p>Ура́! You've earned oats for Grandma, tea for the prince and hummus for me.</p><button class="btn" data-tab="cab">Take care of the team</button></div></div>`:"<p>Repeat counted.</p>"}<div class="card"><p><b>How was the lesson?</b></p><div class="chips">${["Easy","Normal","Hard"].map(x=>`<button class="chip ${p.mood===x?"on":""}" data-act="mood" data-v="${x}">${x}</button>`).join("")}</div></div><button class="btn wide" data-go="gym">More practice · Ancora allenamento</button><button class="btn wide" data-act="any">Something creative · Qualcosa di creativo</button><button class="btn wide" data-act="note">Write a note</button>${School.after(l)}${videos(l)}</div>`,
  { mood(b){ p.mood=b.dataset.v; save(); $$("[data-act=mood]").forEach(x=>x.classList.toggle("on",x===b)); }, note:()=>noteForm(S.notes.find(n=>n.l===l.id)||{l:l.id,t:""},closeSheet), vid:vidAct, any:()=>Atelier.any() });
  foot(last&&first?"To the module test":"Home",()=>last&&first?go("exam","m"+l.mod):go("home")); }

/* ---------- Проверка свободного текста ---------- */
function checkText(txt, l){ const out=[], add=(ok,t)=>out.push({ok,t}); const sent=txt.split(/[.!?…\n]+/).map(s=>s.trim()).filter(s=>/[а-яё]/i.test(s)), n=norm(txt), T=" "+low(txt).replace(/ё/g,"е").replace(/[^а-я]+/g," ")+" ";
  if (/[а-яё][a-z]|[a-z][а-яё]/i.test(txt)) add(false,"There are Latin letters inside Russian words. а, е, о, с, р, х look the same. Retype them.");
  else if (/[a-z]{3}/i.test(txt)) add(false,"Some words are not in Cyrillic.");
  const need=l.wr.min; add(sent.length>=need, sent.length>=need?`Sentences: ${sent.length}. Enough, bravo`:`Sentences so far: ${sent.length}, you need at least ${need}`);
  l.wr.must.forEach(m=>{ const v=m.split("|"); if (!v.some(x=>x[0]==="-"?new RegExp(norm(x).trim()+" ").test(n):n.includes(" "+norm(x).trim()))) add(false,`Use ${v.map(x=>`«${x}»`).join(" or ")}`); });
  if (sent.some(s=>/^[а-яё]/.test(s))) add(false,"A sentence starts with a capital letter.");
  if (txt.trim()&&!/[.!?…)»]$/.test(txt.trim())) add(false,"Put a full stop, question mark or exclamation mark at the end.");
  if (/[а-яё] (который|которая|которые|которое|которую|потому что|чтобы|хотя) /i.test(txt)) add(false,"Russian loves commas: put one before который, потому что, чтобы, хотя.");
  [[/ я [а-я]{2,}(ешь|ет|ем|ете|ут|ишь|ит|им|ите|ят|ат) /,"With я the verb ends in -ю or -у: я читаю, я живу"],[/ ты [а-я]{2,}(ет|ит|ут|ют|ат|ят) /,"With ты the verb ends in -шь: ты читаешь"],[/ (он|она) [а-я]{2,}(ешь|ишь|ут|ют|аю|яю) /,"With он / она the verb ends in -т: он читает"],[/ мы [а-я]{2,}(ешь|ет|ит|ут|ют|ат|ят|аю) /,"With мы the verb ends in -м: мы читаем"],[/ (они) [а-я]{2,}(ет|ит|ешь|аю) /,"With они the verb ends in -ут / -ют or -ат / -ят"],
   [/ я есть (итальянец|студент|веган|астрофизик|физик|человек|учены)/,"No verb needed: я веган, not я есть веган"],[/ я имею (кот|машин|дом|вопрос|брат|сестр|книг|квартир)/,"Say у меня есть, not я имею"],[/ (моя|твоя) (папа|дедушка|дядя|мужчина)/,"папа, дедушка, дядя are masculine: мой папа"],[/ мой (мама|бабушка|сестра|семья|книга|машина|тетя|квартира|комната) /,"With feminine nouns use моя"],[/ мое (папа|мама|кот|книга|машина) /,"моё is for neuter nouns: моё имя"],
   [/ меня зовут есть /,"Меня зовут + name, no verb"],[/ (в|на) (россия|италия|москва|комната|кухня|работа|школа|квартира) /,"After в / на the ending changes: в комнате (where), в комнату (where to)"],[/ (из) (россия|италия|москва|рим|швейцария) /,"After из use the genitive: из Италии, из Рима"],[/ нет (время|молоко|вода|мясо|сыр|рыба|кот|машина) /,"After нет use the genitive: нет времени, нет молока"],[/ без (молоко|сахар|мясо|сыр|вода|шапка) /,"After без use the genitive: без сахара"],
   [/ я (нравится|нравлюсь) /,"Use the dative: мне нравится"],[/ я (холодно|жарко|скучно|интересно|грустно) /,"Use the dative: мне холодно"],[/ (буду|будешь|будет|будем|будут) (написать|прочитать|сделать|купить|позвонить|сказать|приехать|поехать|пойти) /,"After буду use the imperfective: буду писать. Or the future of the perfective: напишу"],[/ (хочу|могу|люблю|надо|нужно|можно) [а-я]{2,}(аю|яю|ешь|ет) /,"After хочу, могу, люблю, надо use the infinitive: хочу читать"],[/ с (кот|друг|бабушка|князь|лимон|мама|папа) /,"After с (with) use the instrumental: с котом, с бабушкой"],[/ я любить | он любить | я жить | я работать | я читать /,"Conjugate the verb: я люблю, я живу, я работаю"],
   [/ (два|три|четыре) (коты|братья|часов|билетов|лет|помидоров) /,"After 2, 3, 4 use the genitive singular: два кота, три года"],[/ (пять|шесть|семь|восемь|девять|десять|двадцать|тридцать) (год|года|час|часа|рубль|рубля|коты|кота) /,"After 5 and more use the genitive plural: пять лет, десять рублей"]].forEach(([re,t])=>{ if (re.test(T)) add(false,t); });
  const unk=[...new Set(txt.replace(/(?<=[а-яё,«] )[А-ЯЁ][а-яё]+/g,"").toLowerCase().match(/[а-яё]{3,}/g)||[])].filter(w=>!LEX.has(w)&&!LEX.has(w.replace(/е/g,"ё"))&&!window.GLOSS[w]);
  unk.slice(0,5).forEach(w=>{ const near=[...LEX].filter(x=>x.length>3&&w.length>3&&lev(x,w)===1)[0]; add(!near, near?`«${w}»: did you mean «${near}»?`:`«${w}» is not from the course. Dayana will have a look`); });
  if (out.every(x=>x.ok)) add(true,"No obvious mistakes. Bravo! 🤌🏻"); return out; }
const chkHtml = c => `<div class="card"><ul class="chk">${c.map(x=>`<li class="${x.ok?"":"no"}">${esc(x.t)}</li>`).join("")}</ul><p class="small soft" style="margin:.6rem 0 0">This is an automatic check of common mistakes. Dayana will read the rest.</p></div>`;

/* ---------- Тесты и созвоны ---------- */
const lim = n => Math.ceil(n/5)*300;
PAGES.exam = k => { if (k==="mid"||k==="final") return levelTest(k); const big=false, ls=COURSE[k.slice(1)-1].lessons; ls.forEach(l=>loadPack("l"+String(l.id).padStart(2,"0")).catch(()=>{}));
  const all=(t)=>ls.flatMap(l=>l.ex.filter(e=>e[0]===t).map(e=>exItem(e,l))), W=ls.flatMap(l=>l.words.map(w=>[w,l])), n=big?[6,4,5,3,4,2]:[4,3,5,3,4,2];
  const w=shuffle(W); const items=[...shuffle(More.drills(ls,2)).slice(0,4),...w.slice(0,n[0]).map(x=>wordItem(...x,"a")),...w.slice(n[0],n[0]+n[1]).map(x=>wordItem(...x,"r")),...pick(all("c"),n[2]),...pick(all("o"),n[3]),...pick(all("t"),n[4]),...pick(all("l"),n[5])];
  lessonShell(0,1,()=>go("home")); page(`<div class="stack"><p class="kick">Checking ourselves</p><h1>${examName(k)}</h1><p>${items.length} questions: listening, words, grammar, writing. ${CFG.testTimer===false?"No time limit":`Time: ${lim(items.length)/60} minutes, reading the feedback doesn't use it`}. You can retake it.</p><p>First time: ${big?2:1} ${COIN_Z}, and one more for 90% or higher.</p></div>`);
  foot("Start",()=>quiz(items,{ test:true, limit:lim(items.length), title:"Test", reward:3, done:r=>{ const pc=Math.round(r.ok/r.all*100), o=S.tests[k], z=(o?0:big?2:1)+(pc>=90&&!(o?.best>=90)?1:0); const skip=!ls.every(l=>lesDone(l.id)), jump=skip&&pc>=80; if (jump) ls.forEach(l=>{ if (lesDone(l.id)) return; const p=S.lessons[l.id] ||= { step:0 }; p.done=dayKey(); p.skipped=true; l.words.forEach(w=>srsAdd(w[0],l.id)); });
    if (skip&&!jump) { activity(examName(k)); save(); page(`<div class="stack"><p class="kick">${examName(k)}</p><h1>${pc}%</h1><p>To skip the lessons you need 80%. You already know a lot; let the lessons fill the gaps.</p></div>`); return foot("To the lessons · Alle lezioni",()=>go("home")); }
    S.tests[k]={ best:Math.max(pc,o?.best||0), last:pc, d:dayKey(), n:(o?.n||0)+1 }; if (z) earn(0,z); activity(examName(k)); save(); Sync.soon();
    page(`<div class="stack"><p class="kick">${examName(k)}</p><h1>${pc}%</h1><p>${pc>=90?"Блестяще! Brillante!":pc>=70?"Очень хорошо! You've got it.":"Half the work is done. Look at the feedback, review the words and try again when you like."}</p>${z?`<p><b>+${z}</b> ${COIN_Z}</p>`:""}${r.wrong.length?`<div class="card"><h3>Your mistakes, explained</h3>${r.wrong.map(x=>`<div class="line">${latin(x.audio||x.right)?"":sayBtn(x.audio||x.right)}<p><span class="small soft">${esc(x.label||x.q||x.ru)}</span><br><span class="badt">${esc(x.given)}</span> → <strong>${esc(x.right)}</strong></p></div>`).join("")}</div>`:""}</div>`);
    foot(big?"Home":"Next: a call with Dayana",()=>big?go("home"):go("call",k)); } })); };
/* Переходный тест уровня: слух, чтение, слова, грамматика, перевод, письмо, говорение */
const secName = { li:"Listening", re:"Reading", wo:"Words", gr:"Grammar", tr:"EN · IT" };
function levelTest(k){ const E=EXAMS[k], ls=LESSONS.filter(l=>k==="mid"?l.mod<=6:l.mod>=7), saved=S.exam?.k===k?S.exam:null; loadPack("exam").catch(()=>{}); ls.forEach(l=>loadPack("l"+String(l.id).padStart(2,"0")).catch(()=>{}));
  const c=k==="mid"?{a:4,l:3,w:6,c:9,o:4,t:6}:{a:5,l:4,w:8,c:12,o:5,t:7}, W=shuffle(ls.flatMap(l=>l.words.map(w=>[w,l]))), ex=(t,n)=>pick(ls.flatMap(l=>l.ex.filter(e=>e[0]===t).map(e=>exItem(e,l))),n);
  const txt=(list,key,sec)=>list.flatMap(t=>t.q.map(q=>({ k:"c", q:q[0], opts:q[1], [key]:t.s, sec, label:`${sec}: ${q[0]}`, l:0 }))), S1=(a,sec)=>a.map(x=>({...x,sec}));
  const build=()=>[...S1(W.slice(0,c.a).map(x=>wordItem(...x,"a")),secName.li),...txt(E.listen,"aud",secName.li),...S1(ex("l",c.l),secName.li),...txt(E.read,"ctx",secName.re),...S1(W.slice(c.a,c.a+c.w).map(x=>wordItem(...x,"r")),secName.wo),...S1([...ex("c",c.c),...ex("o",c.o)],secName.gr),...S1(ex("t",c.t),secName.tr)];
  const items=saved?saved.items:build(), tot=items.length; let fin=saved?.fin||null;
  lessonShell(0,3,()=>go("home")); page(`<div class="stack"><p class="kick">The big test</p><h1>${tr(E.name)}</h1><p>${tot} questions: listening, reading, words, grammar, translation. Then writing and speaking.</p><p>The level counts if you get 70% overall and at least half in every section. You can take a break: the test goes on from the same place.${CFG.testTimer===false?"":` The questions take ${lim(tot)/60} minutes, writing and speaking have no timer.`}</p><p class="soft small">This is a practice test. It does not replace an official certificate.</p>${saved?`<button class="link" data-act="re">Start over</button>`:""}</div>`,{ re(){ S.exam=null; save(); go("exam",k); } });
  foot(saved?"Continue":"Start",()=>fin?writing():quiz(items,{ test:true, limit:lim(tot), reward:3, state:saved?.st, keep:st=>{ S.exam={k,items,st}; save(); }, done:r=>{ fin=r; S.exam={k,items,fin}; save(); writing(); } }));
  function writing(){ lessonShell(1,3,()=>go("home")); const L={ id:k, wr:E.write }; page(`<div class="stack"><p class="kick">Writing</p><h1>Write a text</h1><p>${esc(E.write.free)}</p><textarea id="wr" lang="ru" spellcheck="false" aria-label="Your text" placeholder="Пиши́ по-ру́сски…"></textarea>${kbHtml()}<button class="btn" data-act="chk">Check the text · Controlla</button><div id="chk" aria-live="polite"></div></div>`,{ chk(){ $("#chk").innerHTML=chkHtml(checkText($("#wr").value,L)); } });
    foot("Да́льше · Next",()=>{ const t=$("#wr").value.trim(); if (t) { S.writ.push({ id:uid(), d:dayKey(), l:k, txt:t, chk:checkText(t,L).filter(x=>!x.ok).map(x=>x.t) }); earn(20); } speaking(); }); }
  function speaking(){ lessonShell(2,3,()=>go("home")); let blob=null; const id="t"+k; page(`<div class="stack"><p class="kick">Speaking</p><h1>${esc(E.speak.p)}</h1><ul class="pts">${E.speak.cues.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="card stack"><div id="rec"></div><div id="spk" class="stack">${spkBox(id)}</div></div></div>`,{ share:()=>shareRec(blob,"test-"+k), mark(){ spkMark(id); $("#spk").innerHTML=spkBox(id); } }); recorder($("#rec"),b=>{ blob=b; }); foot("See the result",()=>{ Rec.kill(); score(); }); }
  function score(){ const sec=Object.values(secName).map(n=>{ const a=items.filter(x=>x.sec===n).length, w=fin.wrong.filter(x=>x.sec===n).length; return [n,Math.round((a-w)/a*100)]; }), pc=Math.round(fin.ok/fin.all*100), pass=pc>=70&&sec.every(x=>x[1]>=50), o=S.tests[k], z=(pass&&!o?.pass?3:0)+(o?0:1);
    S.tests[k]={ best:Math.max(pc,o?.best||0), last:pc, d:dayKey(), n:(o?.n||0)+1, sec, pass:pass||!!o?.pass }; S.exam=null; if (z) earn(0,z); activity(examName(k)); save(); Sync.soon();
    const weak={}; fin.wrong.forEach(x=>{ if (x.l) weak[x.l]=(weak[x.l]||0)+1; }); const wl=Object.entries(weak).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>lessonById(x[0]));
    page(`<div class="stack"><p class="kick">${examName(k)}</p><h1>${pass?(k==="mid"?"B1 confirmed! Avanti verso B2!":"Уве́ренный B2! Фёдор Анто́нович, bravissimo! 🤌🏻"):`${pc}%: nearly there`}</h1><p>${pass?`Overall result ${pc}%. Поздравляем, ${esc(CFG.student)}!`:"You were close. Review the topics below and try again when you like."}</p>${z?`<p><b>+${z}</b> ${COIN_Z}</p>`:""}<div class="card">${sec.map(x=>`<div class="row between" style="padding:.4rem 0"><span>${x[0]}</span><b class="${x[1]>=70?"okt":x[1]<50?"badt":""}">${x[1]}%</b></div>`).join("")}</div>${wl.length?`<div class="card"><h3>What to review</h3>${wl.map(l=>`<button class="link" style="display:block" data-go="lesson" data-arg="${l.id}">Lesson ${l.id}. ${esc(l.ru)}</button>`).join("")}</div>`:""}${fin.wrong.length?`<details><summary>Your mistakes: ${fin.wrong.length}</summary>${fin.wrong.map(x=>`<p style="margin:.6rem 0 0"><span class="small soft">${esc(x.label||x.q||x.ru)}</span><br><span class="badt">${esc(x.given)}</span> → <strong>${esc(x.right)}</strong></p>`).join("")}</details>`:""}</div>`);
    foot("Home",()=>go("home")); } }
PAGES.quick = () => { const due=dueWords().filter(k=>VOC[k]).slice(0,5), known=due.length>=3?due:pick(Object.keys(S.srs).filter(k=>VOC[k]),5), l=LESSONS.filter(x=>S.lessons[x.id]?.step>1||lesDone(x.id)).at(-1)||LESSONS[0]; loadPack("l"+String(l.id).padStart(2,"0")).catch(()=>{});
  lessonShell(0,2,()=>go("home")); page(`<div class="stack"><p class="kick">Three minutes · Tre minuti</p><h1 lang="ru">${esc(l.dlg.ttl)}</h1><p>Just listen. You don't have to answer.</p><button class="btn main" data-act="play">${ICON.play} Слу́шать · Listen</button><div>${l.dlg.lines.map(x=>`<div class="line"><p><span class="en">${esc(x[1])}</span><br><span class="small soft">${tr(x[2])}</span></p></div>`).join("")}</div></div>`,{ play:()=>sayAll(l.dlg.lines.map(x=>({t:x[1],m:x[0]==="B"})),j=>$$(".line").forEach((e,q)=>e.classList.toggle("on",q===j))) });
  const end=()=>{ if (!today().quick) { today().quick=1; earn(10); } activity("3-minute session"); const sp=Pals.small(); toast(`+10 ${COIN_B} ${sp?sp+". ":""}That's enough for today`,3800); go("home"); };
  foot(known.length?"Five words and that's it":"Гото́во · Done",()=>{ stopAll(); lessonShell(1,2,()=>go("home")); if (!known.length) return end(); quiz(known.map((k,j)=>itemOf(k,j%2?"r":"a")),{ title:"Remember these?", done:r=>{ known.forEach(k=>srsRate(k,r.wrong.some(w=>low(w.word||"")===k)?0:S.srs[k].due<=dayKey()?2:1)); save(); end(); } }); }); };

/* ---------- Повторение ---------- */
PAGES.review = () => { Memory.feed(); const due=dueWords(), keys=Object.keys(S.srs).filter(vocOf), hard=keys.filter(k=>S.srs[k].bad>=2&&S.srs[k].b<3).sort((a,b)=>S.srs[b].bad-S.srs[a].bad).slice(0,12);
  const plan=[[1,"Tomorrow"],[3,"In the next 3 days"],[7,"In a week"]].map(([n,t])=>[t,keys.filter(k=>S.srs[k].due>dayKey()&&S.srs[k].due<=addDays(n)).length]);
  page(`<div class="stack"><h1>Review</h1><button class="btn wide" data-go="gym">Спортза́л: exercises for everything you've done</button>${Memory.strip()}<h2>Words · Parole</h2><p>Words come back after a day, three days, a week, two weeks, a month. The better you remember, the less you meet.</p>
  ${due.length?`<button class="btn main wide" data-act="go">Review ${Math.min(due.length,15)} ${plural(Math.min(due.length,15),"word","words","words")}</button>${due.length>15?`<p class="soft small">Waiting in total: ${due.length}. We take 15 at a time.</p>`:""}`:keys.length?'<div class="card"><b>Everything is reviewed for today.</b></div>':'<div class="card"><b>Words will appear here</b> after the first lesson.</div>'}
  ${keys.length?`<div class="card"><h3>Coming up</h3>${plan.map(p=>`<div class="row between" style="padding:.4rem 0"><span>${p[0]}</span><b>${p[1]}</b></div>`).join("")}</div>`:""}
  ${hard.length?`<div class="card"><h3>Difficult words</h3><div class="chips" style="margin:.7rem 0">${hard.map(k=>`<button class="chip" data-say="${esc(vocOf(k).en)}">${ICON.play}${esc(vocOf(k).en)}</button>`).join("")}</div><button class="btn" data-act="hard">Train the difficult ones</button></div>`:""}</div>`,
  { go:()=>cards(due.slice(0,15)), hard:()=>cards(hard) }); };
function cards(list){ let q=list.map((k,i)=>({k,m:i%3})), n=0; const tot=list.length; lessonShell(0,1,()=>go("review"));
  const next=()=>{ if (!q.length) { activity("Word review"); Sync.soon(); const sp=Pals.small(); toast(`Reviewed ${tot} ${plural(tot,"word","words","words")}${sp?". "+sp:""}`,3500); return go("review"); } const c=q.shift(), w=vocOf(c.k); n++;
    const front=c.m===0?`<div class="en" lang="ru">${esc(w.en)}</div><p class="soft">What does it mean?</p>`:c.m===1?`<div class="en gl">${tr(w.ru)}</div><p class="soft">Say it aloud in Russian</p>`:`${sayBtn(w.en,0,"big")}<p class="soft" style="margin-top:1rem">Which word is it?</p>`;
    page(`<div class="stack"><p class="kick">${c.again?"Once more":`${Math.min(n,tot)} of ${tot}`}</p><div class="card word">${front}</div></div>`); if (c.m!==1) say(w.en);
    foot("Show the answer",()=>{ say(w.en); page(`<div class="stack"><p class="kick">Did you remember?</p><div class="card word">${sayBtn(w.en,0,"big")}<div class="en" lang="ru">${esc(w.en)}</div>${w.ipa?`<div class="ipa">[${w.ipa}]</div>`:""}<div class="ru">${tr(w.ru)}</div>${w.ex?`<div class="ex row" style="flex-wrap:nowrap">${sayBtn(w.ex)}<div><b>${esc(w.ex)}</b><br><span class="soft">${tr(w.exRu||"")}</span></div></div>`:""}${w.note?`<div class="ex">${esc(w.note)}</div>`:""}</div></div>`);
      const f=$("#foot"); f.className="foot"; f.innerHTML=`<div class="row" style="flex-wrap:nowrap">${["No","Barely","Yes"].map((t,r)=>`<button class="btn ${r===2?"main":""}" style="flex:1;padding:.5rem" data-r="${r}">${t}</button>`).join("")}</div>`;
      $$("[data-r]",f).forEach(b=>b.onclick=()=>{ const r=+b.dataset.r; if (!c.again) srsRate(c.k,r); if (r===0&&(c.t||0)<2) q.push({k:c.k,m:0,again:true,t:(c.t||0)+1}); if (!c.again) earn(1); save(); next(); }); }); };
  next(); }

/* ---------- Словарь ---------- */
let dq="", df="mine";
PAGES.dict = () => { page(`<div class="stack"><h1>Dictionary</h1><input type="search" id="dq" placeholder="Any word: Russian, English, Italian" aria-label="Search" value="${esc(dq)}"><div class="chips">${[["mine","My words"],["hard","Difficult"],["all","Whole course"]].map(x=>`<button class="chip ${df===x[0]?"on":""}" data-act="f" data-v="${x[0]}">${x[1]}</button>`).join("")}<button class="chip" data-act="add">+ Add a word</button></div><div id="dl"></div></div>`,{ f(b){ df=b.dataset.v; PAGES.dict(); }, add:()=>addWordForm(), w:b=>dictSheet(b.dataset.k) }); const inp=$("#dq"); inp.oninput=()=>{ dq=inp.value; list(); };
  const list=()=>{ const q=low(dq.trim()); let ks=[...new Set([...Object.keys(VOC),...S.custom.map(c=>low(c.en))])]; if (df==="mine"&&!q) ks=ks.filter(k=>S.srs[k]); if (df==="hard"&&!q) ks=ks.filter(k=>S.srs[k]?.bad>=2); if (q) ks=ks.filter(k=>k.includes(q)||low(vocOf(k).ru).includes(q)); ks.sort((a,b)=>a.localeCompare(b,"ru"));
    $("#dl").innerHTML = ks.map(k=>{ const w=vocOf(k); return `<div class="dict">${sayBtn(w.en)}<button data-act="w" data-k="${esc(k)}"><b>${esc(w.en)}</b> ${w.ipa?`<span class="ipa small">[${w.ipa}]</span>`:""}<br><span class="soft">${esc(w.ru)}</span></button></div>`; }).join("") || `<p class="soft">${q&&/^[а-яё -]+$/i.test(q)?`This word is not in the course. Look it up in the dictionaries.</p><button class="btn main" data-w="${esc(q)}">Look up «${esc(q)}» in dictionaries</button><p>`:q?"No such word yet. Try it in Russian or add it yourself.":df==="hard"?"No difficult words.":"Words appear after the first lesson."}</p>`; }; list(); };
function dictSheet(k){ const w=vocOf(k), c=S.srs[k], mine=S.custom.includes(w); say(w.en);
  sheet(`<div class="row between"><h2>${esc(w.en)}</h2>${sayBtn(w.en)}</div>${w.ipa?`<p class="ipa">[${w.ipa}]</p>`:""}<p class="q">${tr(w.ru)}</p>${w.ex?`<div class="line">${sayBtn(w.ex)}<p>${esc(w.ex)}<br><span class="soft">${tr(w.exRu)}</span></p></div>`:""}${Learn.dict(w.en)}<label class="f">My note on this word<input type="text" id="wn" value="${esc(mine?w.note||"":c?.note||"")}"></label><p class="small soft" style="margin-top:.7rem">${c?`Next review: ${c.due<=dayKey()?"today":ruDate(c.due)}. Mistakes: ${c.bad}`:"Not in review yet"}</p><div class="row"><button class="btn main" data-act="ok">Save</button>${c?"":'<button class="btn" data-act="add">Learn this word</button>'}${mine?'<button class="link" data-act="del">Delete the word</button>':""}</div>`,
  { ok(){ const v=$("#wn").value.trim(); if (mine) w.note=v; else { if (v) { srsAdd(k,w.l); S.srs[k].note=v; } else if (c) delete c.note; } save(); closeSheet(); toast("Saved"); }, add(){ srsAdd(k,w.l); S.srs[k].due=dayKey(); save(); closeSheet(); shell(); toast("Added to review"); }, del(){ S.custom=S.custom.filter(x=>x!==w); delete S.srs[k]; save(); closeSheet(); go("dict"); } }); }
function addWordForm(en="",ru=""){ sheet(`<h2>New word</h2><div class="stack" style="margin-top:.8rem"><label class="f">In Russian<input type="text" id="ne" lang="ru" autocapitalize="off" value="${esc(en)}"></label>${kbHtml()}<label class="f">EN · IT<input type="text" id="nr" value="${esc(ru)}"></label><label class="f">Note, example<input type="text" id="nn"></label><p class="badt small" id="nerr" role="alert"></p><div class="row"><button class="btn main" data-act="ok">Add</button><button class="btn" data-act="hear">Listen</button><button class="btn" data-act="x">Cancel</button></div></div>`,
  { x:closeSheet, hear(){ const v=$("#ne").value.trim(); if (v) say(v); }, ok(){ const e=$("#ne").value.trim(), r=$("#nr").value.trim(), k=low(e); if (!e||!r) return void ($("#nerr").textContent="Fill in the word and the translation."); if (latin(e)) return void ($("#nerr").textContent="Latin letters in the Russian word. Switch the keyboard."); if (vocOf(k)) { srsAdd(k,VOC[k]?.l); } else { S.custom.push({ en:e, ru:r, note:$("#nn").value.trim() }); srsAdd(k,0); } S.srs[k].due=dayKey(); earn(1); save(); closeSheet(); toast("Word added"); if (tab==="dict"&&!inLesson) go("dict"); } }); }

/* ---------- Кабине́т ---------- */
PAGES.cab = () => { const w0=Pals.worst(); const dn=LESSONS.filter(l=>lesDone(l.id)).length, mins=Math.round(Object.values(S.days).reduce((a,d)=>a+(d.sec||0),0)/60);
  page(`<div class="stack cab"><h1>Office</h1><div class="stack roombox"><div class="room" id="room">${room()}</div><div class="talk" id="talk" aria-live="polite">${Pals.talk(w0,Pals.line(w0))}</div>${Pals.cards()}<p class="small soft">One finished lesson gives one portion each of oats, tea and hummus.${nextLesson()?"":" The course is done, so word review gives one portion a day."}</p></div><div class="nums"><div><b>${S.tests.final?.pass?"B2":S.tests.mid?.pass?"B1":"A2"}</b>${S.tests.final?.pass?"confident B2":"your level"}</div><div><b>${dn}</b>${plural(dn,"lesson","lessons","lessons")} of ${LESSONS.length}</div><div><b>${Object.keys(S.srs).length}</b>${plural(Object.keys(S.srs).length,"word","words","words")} in review</div><div><b>${mins}</b>${plural(mins,"minute","minutes","minutes")} of study</div></div>
  <div class="menu"><button data-go="shop">Shop<span>${nB(S.coins.b)}, ${nZ(S.coins.z)}</span></button><button data-go="reads">Reading room<span>${Object.keys(S.reads||{}).length} of ${READS.length}</span></button><button data-go="stars">Constellations<span>${Stars.n()} of 28 stars</span></button><button data-go="diary">Diary<span>only on this device</span></button><button data-go="notes">Notes<span>${S.notes.length||""}</span></button><button data-go="results">Results and mistakes<span></span></button><button data-go="link">Dayana<span>${S.msgs.length?`${S.msgs.length} ${plural(S.msgs.length,"message","messages","messages")}`:""}</span></button><button data-go="settings">Settings and reminders<span></span></button></div></div>`,{
    pal(b){ const k=b.dataset.k; b.classList.remove("on"); void b.getBoundingClientRect(); b.classList.add("on"); $("#talk").innerHTML=Pals.talk(k,Pals.line(k)); },
    sit(){ const l=nextLesson(); l?go("lesson",l.id):go("review"); },
    feed(b){ const k=b.dataset.k, r=Pals.feed(k); if (!r.no) { $("#room").innerHTML=room(); $(".palcards").outerHTML=Pals.cards(); $(`.hot[data-k=${k}]`).classList.add("on"); $(`[data-act=feed][data-k=${k}]`)?.focus({preventScroll:true}); Sync.soon(); } $("#talk").innerHTML=Pals.talk(k,r.t); $("#talk").scrollIntoView({block:"nearest"}); } }); };
const backCab = '<button class="link" data-tab="cab">Office</button>';
PAGES.shop = t => { if (t) Shop.tab=t; Shop.page(); };
PAGES.notes = () => { page(`<div class="stack">${backCab}<div class="row between"><h1>Notes</h1><button class="btn main" data-act="new">New</button></div>${S.notes.length?S.notes.slice().reverse().map(n=>`<button class="card" style="display:block;width:100%;text-align:left" data-act="ed" data-id="${n.id}"><span class="small soft">${ruDate(n.d)}${n.l?` · Lesson ${n.l}: ${esc(lessonById(n.l).t)}`:""}</span><br><span class="pre">${esc(n.t)}</span></button>`).join(""):'<p class="soft">Write down anything worth keeping: a rule, an association, a funny phrase.</p>'}</div>`,{ new:()=>noteForm({t:""},()=>go("notes")), ed:b=>noteForm(S.notes.find(n=>n.id===b.dataset.id),()=>go("notes")) }); };
function noteForm(n,then){ sheet(`<h2>${n.l?`Note for lesson ${n.l}`:"Note"}</h2><textarea id="nt" style="margin:.8rem 0" aria-label="Note text">${esc(n.t)}</textarea><div class="row"><button class="btn main" data-act="ok">Save</button><button class="btn" data-act="x">Cancel</button>${n.id?'<button class="link" data-act="del">Delete</button>':""}</div>`,{ x:closeSheet, ok(){ const t=$("#nt").value.trim(); if (!t) return closeSheet(); if (n.id) n.t=t; else S.notes.push({ ...n, id:uid(), d:dayKey(), t }); save(); closeSheet(); then(); toast("Note saved"); }, del(){ S.notes=S.notes.filter(x=>x!==n); save(); closeSheet(); then(); } }); $("#nt").focus(); }
PAGES.results = () => { const t=Object.entries(S.tests), ms=S.mist.slice(-30).reverse(); page(`<div class="stack">${backCab}<h1>Results</h1>${t.length?`<div class="card">${t.map(([k,v])=>`<div class="row between" style="padding:.4rem 0"><span>${examName(k)}</span><b>${v.best}%</b></div>`).join("")}</div>`:'<p class="soft">Test results appear after the first module.</p>'}
  <h2>Recent mistakes</h2>${ms.length?`<p class="soft">A mistake means you tried to say something new.</p><button class="btn" data-act="fix">Fix the mistakes</button><div>${ms.map(m=>`<div class="line">${latin(m.c)||!/[а-яё]/i.test(m.c)?"":sayBtn(m.c)}<p><span class="small soft">${esc(m.q)}</span><br><span class="badt">${esc(m.a||"—")}</span> → <strong>${esc(m.c)}</strong></p></div>`).join("")}</div>`:'<p class="soft">Nothing here yet.</p>'}
  ${S.writ.length?`<h2>My texts</h2>${S.writ.slice().reverse().map(w=>`<div class="card"><span class="small soft">${ruDate(w.d)} · ${lesName(w.l)}${w.t?": "+esc(w.t):""}</span><p class="pre">${esc(w.txt)}</p>${w.fb?`<p class="de" style="margin:0"><b>Dayana:</b> ${esc(w.fb)}</p>`:""}</div>`).join("")}`:""}</div>`,
  { fix(){ const seen=new Set(), its=S.mist.slice().reverse().filter(m=>"tolcr".includes(m.k||"-")).map(m=>{ const l=lessonById(m.l); if (!l) return null; const e=l.ex.find(x=>(x[0]==="t"&&x[2][0]===m.c)||(x[0]==="o"&&x[1]===m.c)||(x[0]==="l"&&x[1]===m.c)||(x[0]==="c"&&x[1]===m.q)); if (e) return exItem(e,l); const w=l.words.find(x=>eq(x[0],m.c)||x[2]===m.c); return w?wordItem(w,l,"r"):null; }).filter(x=>{ if(!x) return false; const k=x.q||x.ru; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0,10); if (!its.length) return toast("These mistakes are already covered in review"); lessonShell(0,1,()=>go("results")); quiz(its,{ title:"Fixing mistakes", done:()=>{ activity("Fixing mistakes"); go("results"); } }); } }); };

/* ---------- Связь, синхронизация ---------- */
/* отчёт для Даяны по каждой вкладке */
const reports = () => { whole(); return { at:new Date().toISOString(), a:reportOf("a"), b:reportOf("b") }; };
const reportOf = p => report(p===PART?S:flat(W,p), p===PART?dueWords().length:Object.values(W[p].srs||{}).filter(c=>c.due<=dayKey()).length);
function report(S, due){ const hard=Object.entries(S.srs).filter(([,c])=>c.bad).sort((a,b)=>b[1].bad-a[1].bad).slice(0,25).map(([k,c])=>[k,c.bad,c.ok]); const dl=Object.entries(S.days).slice(-60).map(([k,d])=>[k,d.sec,d.b,[...new Set(d.act)].slice(0,8)]);
  return { v:1, at:new Date().toISOString(), days:dl, lessons:S.lessons, tests:S.tests, calls:S.calls, words:Object.keys(S.srs).length, strong:Object.values(S.srs).filter(c=>c.b>=3).length, due, hard, mist:S.mist.slice(-60), writ:S.writ.slice(-12).map(w=>({id:w.id,d:w.d,l:w.l,txt:w.txt.slice(0,1500),chk:w.chk,fb:!!w.fb,t:w.t,q:w.q})), tasks:(S.tasks||[]).slice(-40).map(t=>({id:t.id,title:t.title,d:t.d,done:t.done})), spk:S.spk, phon:S.phon, vid:S.vid, reads:S.reads, sch:S.sch||{}, sdi:S.sdi||{}, nor:S.nor||{}, caught:S.caught, coins:S.coins, earned:S.earned, coupons:S.coupons, custom:S.custom.length, rest:S.rest&&S.rest>=dayKey()?S.rest:"", inv:S.inv, pals:Pals.keys.map(k=>[Pals.name(k),Math.round(Pals.level(k))]), goal:S.goal, play:{ mem:Object.keys(S.mem||{}).length, q:Object.values(S.qst||{}).reduce((a,q)=>a+Object.keys(q.ends||{}).length,0), sit:cnt("sit"), gst:cnt("gst"), cl:Object.values(S.cl||{}).filter(c=>c.done).length, ser:cnt("ser"), dar:cnt("dar"), role:Object.keys(S.role||{}).length, ach:cnt("ach") } }; }
function applyFb(items){ let n=0; items.forEach(i=>{ if (!i.id||S.applied.includes(i.id)) return; S.applied.push(i.id); n++; const T=(i.p||"a")===PART?S:W[i.p||"a"]; if (i.task) (S.tasks ||= []).push({ id:i.id, d:i.d, ...i.task }); if (i.to?.startsWith("w:")) { const w=T.writ.find(x=>x.id===i.to.slice(2)); if (w) w.fb=i.txt; } if (i.to?.startsWith("sp:")) { const k=i.to.slice(3); T.spk[k]={ d:T.spk[k]?.d||dayKey(), ok:true }; } if (i.to?.startsWith("call:")) Calls.apply(i.to.slice(5),i,T); earn(+i.b||0,+i.z||0); S.msgs.push({ id:i.id, d:i.d, txt:(i.txt||(i.to?.startsWith("call:")?"The call counts!":"A gift for you"))+(i.at&&i.to?.startsWith("call:")?"\n"+Calls.when(i.at,"en-GB"):""), b:+i.b||0, z:+i.z||0 }); }); if (n) { save(); if (!inLesson) go(tab==="home"?"home":tab); } return n; }
PAGES.link = () => { const c=Cloud.conf(); page(`<div class="stack">${backCab}<h1>Dayana</h1>${c?`<div class="card"><b>${Sync.err?"Could not send just now":"Same progress on every device"}</b><p class="soft" style="margin:.3rem 0">${Sync.err?esc(Sync.err)+". I'll try again after the next task.":S.synced?"Last synced: "+new Date(S.synced).toLocaleString("en-GB",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"Not synced yet."}</p><button class="btn" data-act="now">Sync now</button></div>`:""}
  <div class="card"><h3>Send a report by messenger</h3><p class="soft" style="margin-top:.4rem">Dayana will see lessons, mistakes, texts and coupons. Notes are not included.</p><button class="btn main" data-act="rep">Send the report</button></div>
  <div class="card"><h3>Reply from Dayana</h3><p class="soft" style="margin-top:.4rem">If Dayana sent you a code, paste it here. A link can simply be opened.</p><input type="text" id="fbc" aria-label="Code from Dayana"><button class="btn" style="margin-top:.6rem" data-act="fb">Accept</button></div>
  <h2>Messages</h2>${S.msgs.length?S.msgs.slice().reverse().map(m=>`<div class="card"><span class="small soft">${m.d?ruDate(m.d):""}</span><p class="pre" style="margin:0">${esc(m.txt)}</p>${m.b||m.z?`<p style="margin:.4rem 0 0">${m.b?`+${m.b} ${COIN_B} `:""}${m.z?`+${m.z} ${COIN_Z}`:""}</p>`:""}</div>`).join(""):'<p class="soft">Replies and gifts will appear here.</p>'}</div>`,
  { async now(b){ b.disabled=true; b.textContent="Syncing…"; await Sync.pull(); PAGES.link(); toast(Sync.err?"It didn't work: "+esc(Sync.err):"Up to date"); }, rep:sendReport, async fb(){ try { const o=await unpack($("#fbc").value); const n=applyFb(o.items||[]); toast(n?"Received!":"This message has already been accepted"); if (n) PAGES.link(); } catch(e){ toast("The code can't be read. Copy the whole of it."); } } }); };
async function sendReport(){ const code=await pack(reportOf(PART)), url=new URL("teacher.html",location.href.split(/[?#]/)[0]).href+"#r="+code;
  if (url.length<3500 && navigator.share) { try { await navigator.share({ title:"My Russian", url }); return; } catch(e){ if (e.name==="AbortError") return; } }
  const f=new File([code],`russian-report-${dayKey()}.txt`,{type:"text/plain"}); if (navigator.canShare?.({files:[f]})) { try { await navigator.share({files:[f]}); return; } catch(e){ if (e.name==="AbortError") return; } }
  download(f,f.name); toast("The report file is in your downloads. Send it to Dayana.",4500); }

/* ---------- Настройки ---------- */
PAGES.settings = () => { const r=S.remind, c=Cloud.conf(), dn=["вс","пн","вт","ср","чт","пт","сб"]; const chips=(act,list,cur)=>`<div class="chips">${list.map(x=>`<button class="chip ${x[0]===cur?"on":""}" data-act="${act}" data-v="${x[0]}">${x[1]}</button>`).join("")}</div>`;
  page(`<div class="stack">${backCab}<h1>Settings</h1><section class="card row between"><div style="flex:1 1 12rem"><b>Accessibility · Accessibilità</b><br><span class="small soft">Reading aloud, contrast, captions, large buttons, fonts, animation</span></div><button class="btn main" data-aa>Open · Apri</button></section><section class="card row between"><div style="flex:1 1 12rem"><b>Analogue learning · Modalità analogica</b><br><span class="small soft">As if the internet had never happened</span></div><button class="btn" data-go="analog">1987</button></section><section class="card stack"><h3>Text size</h3>${chips("fs",[[18,"Small"],[21,"Comfortable"],[24,"Large"],[27,"Very large"]],S.fs)}<h3>Breaks · Pause</h3>${chips("brk",[[5,"Every 5 minutes"],[8,"Every 8 minutes"],[12,"Every 12 minutes"],[0,"Don't remind me"]],S.brk)}<h3>Screen</h3>${chips("dark",[[2,"Soft by day, dark from 20:00"],[3,"Soft and warm"],[0,"Bright"],[1,"Dark"]],S.dark)}<h3>Movement on the screen</h3>${chips("calm",[[0,"Neutrinos fly"],[1,"Calm, nothing moves"]],S.calm?1:0)}<h3>Stress marks · Accenti</h3>${chips("noacc",[[0,"приве́т"],[1,"привет, like in real life"]],S.noacc?1:0)}<h3>Session length</h3>${chips("mins",[[5,"5 minutes"],[10,"10 minutes"],[15,"15 minutes"],[20,"20 minutes"],[30,"30 minutes"],[45,"45 minutes"],[60,"60 minutes"]],S.mins)}<h3>Sessions per week</h3>${chips("goal",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[7,"7"]],S.goal)}</section>
  <section class="card stack"><h3>Reminders</h3><p class="soft">Choose the days and the time. Your phone reminds you through the calendar, even when the site is closed.</p><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${r.days.includes(d)?"on":""}" data-act="day" data-v="${d}">${dn[d]}</button>`).join("")}</div><label class="f">Time<input type="time" id="rt" value="${r.time}"></label><div class="row"><button class="btn main" data-act="ics">Add to phone calendar</button><button class="btn" data-act="gcal">To Google Calendar</button></div></section>
  <section class="card stack"><h3>Copy of your progress</h3><p class="soft">${c?"Your progress is already safe and the same on every device. A copy is just in case.":"Progress lives in this browser. Save a copy before you change your phone."}</p><div class="row"><button class="btn" data-act="exp">Save a copy</button><button class="btn" data-act="imp">Restore from a copy</button><input type="file" id="impf" hidden accept=".json,.txt,application/json"></div></section>
  <section class="card stack"><h3>Your login · Il tuo login</h3>${VIEW?'<p class="soft">Здесь у Феди его логин.</p>':c?`<p style="margin:0">You are logged in as <b>${esc(c.login||"")}</b>. The same progress on every device, and Dayana sees it.</p><div class="row"><button class="btn" data-act="achg">Change login or password</button><button class="btn" data-act="aout">Log out · Esci</button></div>`:`<p class="soft" style="margin:0">Log in and your phone and computer show the same lessons.</p><div class="row"><button class="btn main" data-act="ain">Войти · Log in</button><button class="btn" data-act="aup">Create a login</button></div>`}</section></div>`,
  { fs(b){ S.fs=+b.dataset.v; look(); save(); PAGES.settings(); }, brk(b){ S.brk=+b.dataset.v; save(); PAGES.settings(); }, dark(b){ S.dark=+b.dataset.v; look(); save(); PAGES.settings(); }, calm(b){ S.calm=b.dataset.v==="1"; look(); save(); PAGES.settings(); }, noacc(b){ S.noacc=b.dataset.v==="1"; look(); save(); PAGES.settings(); }, mins(b){ S.mins=+b.dataset.v; save(); PAGES.settings(); }, goal(b){ S.goal=+b.dataset.v; save(); PAGES.settings(); }, day(b){ const d=+b.dataset.v; r.days=r.days.includes(d)?r.days.filter(x=>x!==d):[...r.days,d]; save(); b.classList.toggle("on"); },
    ics(){ const x=cal(); if (!x) return; download(new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Russian//EN","BEGIN:VEVENT","UID:russian-b2-fedya@lesson","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),`DTSTART:${x.s}`,`DTEND:${x.e}`,`RRULE:${x.r}`,"SUMMARY:Русский 🤌🏻 Grandma is waiting","DESCRIPTION:"+x.u,"URL:"+x.u,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Русский","TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")],{type:"text/calendar"}),"russian-reminders.ics"); toast("Open the downloaded file and the calendar will offer to add the reminders",5000); },
    gcal(){ const x=cal(); if (x) open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Русский: neutrinos and grammar")}&dates=${x.s}/${x.e}&recur=${encodeURIComponent("RRULE:"+x.r)}&details=${encodeURIComponent(x.u)}`,"_blank","noopener"); },
    exp(){ download(new Blob([JSON.stringify(S)],{type:"application/json"}),`russian-copy-${dayKey()}.json`); }, imp(){ $("#impf").click(); },
    ...Auth.acts });
  $("#rt").onchange=e=>{ r.time=e.target.value||"20:00"; save(); };
  $("#impf").onchange=async e=>{ try { const o=JSON.parse(await e.target.files[0].text()); if (!o.lessons||!o.coins) throw 0; S=Object.assign(fresh(),o); save(); look(); go("home"); toast("Progress restored"); } catch(x){ toast("This does not look like a progress copy."); } };
  function cal(){ if (!r.days.length) return void toast("Choose at least one day"); const [h,m]=r.time.split(":").map(Number), d=new Date(); d.setHours(h,m,0,0); while (!r.days.includes(d.getDay())||d<new Date()) d.setDate(d.getDate()+1); const f=x=>`${dayKey(x).replace(/-/g,"")}T${String(x.getHours()).padStart(2,"0")}${String(x.getMinutes()).padStart(2,"0")}00`; return { s:f(d), e:f(new Date(+d+S.mins*60000)), r:"FREQ=WEEKLY;BYDAY="+r.days.map(x=>["SU","MO","TU","WE","TH","FR","SA"][x]).join(","), u:location.href.split(/[?#]/)[0] }; }
};

PAGES.phon = id => Learn.phon(id);
/* Дополнительные слова модуля */
PAGES.pack = id => { const m=COURSE[id-1], P=PK[id], all=()=>P.words.every(w=>S.srs[low(w[0])]); loadPack("pk"+id).catch(()=>{});
  page(`<div class="stack"><button class="link" data-tab="home">To lessons</button><p class="kick">Module ${m.id}. ${esc(m.title)}</p><h1>Extra words</h1><p>Listen and repeat. Then send them to review: they'll come back in small portions.</p><div>${P.words.map(w=>`<div class="dict">${sayBtn(w[0])}<button data-act="w" data-k="${esc(low(w[0]))}"><b>${esc(w[0])}</b> <span class="ipa small">[${w[1]}]</span><br><span class="soft">${esc(w[2])}</span></button></div>`).join("")}</div></div>`,{ w:b=>dictSheet(b.dataset.k) });
  foot(all()?"Practise · Esercitati":"Learn these words · Impara",()=>{ const first=!all(); P.words.forEach((w,i)=>{ const k=low(w[0]); if (!S.srs[k]) { srsAdd(k,0); S.srs[k].due=addDays(1+(i/6|0)); } }); save(); lessonShell(0,1,()=>go("home")); const p=shuffle(P.words); quiz([{k:"m",pairs:p.slice(0,5).map(x=>[x[0],x[2]]),l:0,label:"Word pairs"},{k:"m",pairs:p.slice(5,10).map(x=>[x[0],x[2]]),l:0,label:"Word pairs"},...p.slice(10,16).map((x,i)=>wordItem(x,P,i%2?"r":"a"))],{ title:"Extra words", done:()=>{ if (first) earn(15); activity("Extra words, module "+m.id); save(); toast(first?`+15 ${COIN_B}`:"Молоде́ц!"); go("home"); } }); },"","care"); };
PAGES.gym = () => Gym.page();
Object.assign(PAGES,{ street:id=>Street.page(id), memory:m=>Memory.page(m), map:()=>Explain.map(), rule:id=>Explain.drill(+id), quest:id=>Quest.page(id), talk:()=>Talk.page(), role:id=>Talk.role(id), sit:i=>Talk.sit(i), guests:()=>Talk.guests(), guest:id=>Talk.guest(id), take:id=>Clinic.page(id), dare:()=>{ Tip.dare(); }, mic:()=>Mic.page(), fun:()=>Fun.page(), serial:n=>Fun.serial(n), space:i=>Fun.space(i), cook:i=>Fun.cook(i), riddle:()=>Fun.riddle(), rumour:()=>Fun.rumour(), race:()=>Play.race(), rain:()=>Play.rain(), pairs:()=>Play.pairs(), radio:()=>Radio.page(), ink:i=>i!==undefined&&i!==""?Ink.open(i):Ink.list(), diary:()=>Diary.page(), stars:()=>Stars.page() });
Street.reg(); School.reg();
Object.assign(PAGES,{ call:k=>Calls.page(k), school:id=>School.page(id), schoolm:id=>School.mod(+id), sdict:id=>School.dict(id), svoc:id=>School.voc(id), ssoch:id=>School.soch(id), sfilm:id=>School.film(id), analog:id=>Analog.page(id), norma:id=>Norma.page(id) });
Analog.look();
PAGES.atelier = () => Atelier.page();
PAGES.reads = () => Reads.list();
PAGES.read = id => Reads.open(id);
PAGES.watch = id => { const l=lessonById(id); lessonShell(0,1,()=>go("home")); Learn.watch(l,()=>go("home")); };

/* ---------- Запуск ---------- */
document.addEventListener("visibilitychange",()=>{ if (document.hidden) { const d=dirty; save(); stopAll(); if (d) Sync.push(); } else if (!inLesson && !Sync.typing()) Sync.pull(); });
(async()=>{ let T0="home"; try { T0=sessionStorage.getItem("fedya-tab")||"home"; sessionStorage.removeItem("fedya-tab"); } catch(e){} go(["review","dict","cab","shop","gym","atelier","settings","reads"].includes(T0)?T0:"home"); Learn.keys(); const H=location.hash; Auth.hash(); addEventListener("hashchange",()=>Auth.hash());
  if (H.startsWith("#fb=")) { try { const o=await unpack(H); if (!VIEW) applyFb(o.items||[]); } catch(e){} history.replaceState(null,"",location.pathname+location.search); }
  if (VIEW) await Sync.view(); else await Sync.pull();
  /* подарок уменьшили, а Феде уже пришёл прежний: приводим к новой сумме */
  if (!VIEW&&!PREVIEW) (CFG.gifts||[]).forEach(g=>{ const m=S.msgs.find(x=>x.id===g.id), d=m?(m.b||0)-(g.b||0):0; if (d>0) { S.coins.b=Math.max(0,S.coins.b-d); S.earned.b=Math.max(0,S.earned.b-d); m.b=g.b; save(); drawPurse(); Sync.soon(); if (tab==="home"&&!inLesson) go("home"); } });
  if (!VIEW&&!PREVIEW&&(Cloud.conf()||Sync.started(whole()))&&(CFG.gifts||[]).length) { if (applyFb(CFG.gifts.map(g=>({ d:dayKey(), ...g })))) Sync.soon(); }
  if ("serviceWorker" in navigator && location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(()=>{}); })();
