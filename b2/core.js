/* Общие функции для страницы ученицы и страницы Даяны */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const RU = document.documentElement.lang==="ru"; /* страница Даяны по-русски, страница Феди по-английски */
const plain = t => String(t ?? "").replace(/\u0301/g,""), low = t => plain(t).toLowerCase(), eq = (a,b) => plain(a)===plain(b);
let NOACC = false; /* без знаков ударения */
const esc = s => { s = String(s ?? ""); if (NOACC) s = plain(s); return s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); };
/* Перевод «English · italiano» двумя строками */
const tr = s => { const p=String(s ?? "").split(" · "); return `<span class="tr"><span>${esc(p[0])}</span>${p[1]?`<span class="it" lang="it">${esc(p.slice(1).join(" · "))}</span>`:""}</span>`; };
const otr = s => String(s).includes(" · ") ? tr(s) : esc(s), latin = s => /[a-z]/i.test(s||"");
const LESSONS = window.COURSE.flatMap(m => m.lessons.map(l => (l.mod = m.id, l)));
const lessonById = id => LESSONS.find(l => l.id === +id);
const dayKey = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const addDays = (n, from=new Date()) => { const d = new Date(from); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return dayKey(d); };
const ruDate = k => { const [y,m,d] = k.slice(0,10).split("-"); return `${+d} ${(RU?["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"]:["January","February","March","April","May","June","July","August","September","October","November","December"])[m-1]}`; };
const lesName = id => { if (id==="at") return RU?"Доп. практика":"Extra practice"; const l = lessonById(id); return l ? `${RU?"Урок":"Lesson"} ${l.id}` : examName(String(id)); };
const plural = (n, a, b, c) => { if (!RU) return n===1 ? a : b; const x = Math.abs(n)%100, y = x%10; return x>10&&x<20 ? c : y===1 ? a : y>1&&y<5 ? b : c; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const examName = k => k==="mid"||k==="final" ? (RU?"Тест: ":"Test: ")+window.EXAMS[k].name.split(" · ")[0] : `${RU?"Тест модуля":"Module test"} ${k.slice(1)}`;

const ICON = {
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.500" y="5.500" width="4" height="13" rx="1.500" fill="currentColor"/><rect x="13.500" y="5.500" width="4" height="13" rx="1.500" fill="currentColor"/></svg>',
  play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mic:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>',
  check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9" rx="2" fill="currentColor"/><path d="M8.5 10V8a3.5 3.5 0 017 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A2.5 2.5 0 017.500 3H19v15H7.500A2.500 2.500 0 005 20.500z M5 20.500A2.500 2.500 0 007.500 21H19v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  lesson:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18l6-9 4 5 3-4 5 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  repeat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11a7 7 0 0112-4l2 2M19 13a7 7 0 01-12 4l-2-2M19 4.500V9h-4.500M5 19.500V15h4.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
};
/* Монеты: нейтрино и 🤌🏻 */
const COIN_B = '<svg class="coin" viewBox="0 0 32 32" role="img" aria-label="neutrino"><circle cx="16" cy="16" r="11" fill="#3E7BFA"/><circle cx="16" cy="16" r="11" fill="none" stroke="#9FC2FF" stroke-width="2"/><ellipse cx="16" cy="16" rx="15" ry="5" transform="rotate(-28 16 16)" fill="none" stroke="#F0BC45" stroke-width="1.800"/><path d="M11.500 11.500c2 1 3 5 3.500 9 3-2 5-5 5.500-9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COIN_Z = '<span class="pinch" role="img" aria-label="gesture">🤌🏻</span>';
const nB = n => `${n} ${RU?"нейтрино":plural(n,"neutrino","neutrinos")}`;
const nZ = n => `${n} 🤌🏻`;

/* ---------- Упаковка отчёта в короткий код ---------- */
const b64u = u8 => { let s=""; for (let i=0;i<u8.length;i+=8192) s += String.fromCharCode(...u8.subarray(i,i+8192)); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); };
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0));
async function pack(obj){
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (!window.CompressionStream) return "P" + b64u(raw);
  const st = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"));
  return "Z" + b64u(new Uint8Array(await new Response(st).arrayBuffer()));
}
async function unpack(code){
  code = code.trim(); const i = code.search(/#(r|fb)=/); if (i>=0) code = code.slice(code.indexOf("=",i)+1);
  code = code.replace(/\s+/g,"");
  const u8 = unb64u(code.slice(1));
  if (code[0]==="P") return JSON.parse(new TextDecoder().decode(u8));
  if (code[0]!=="Z") throw new Error("bad code");
  const st = new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate"));
  return JSON.parse(await new Response(st).text());
}

/* ---------- Хранилище GitHub (закрытый репозиторий) ---------- */
/* Ключ Даяны (fedya-t-cloud) и ключ Феди (fedya-cloud) лежат отдельно: компьютер Даяны только читает прогресс и не может его затереть */
const LS = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
try { if (LS("fedya-t-pin") && LS("fedya-cloud") && !LS("fedya-t-cloud")) { localStorage.setItem("fedya-t-cloud", LS("fedya-cloud")); localStorage.removeItem("fedya-cloud"); } } catch(e){}
const VIEW = !window.TEACHER && !new URLSearchParams(location.search).has("preview") && !!LS("fedya-t-cloud") && !LS("fedya-cloud");
const Cloud = {
  key: () => window.TEACHER||VIEW ? "fedya-t-cloud" : "fedya-cloud",
  conf(){ try { return JSON.parse(LS(this.key())||"null"); } catch(e){ return null; } },
  set(c){ c ? localStorage.setItem(this.key(), JSON.stringify(c)) : localStorage.removeItem(this.key()); },
  req(path, opt={}, accept="application/vnd.github+json"){
    const c = opt.conf || this.conf(); if (!c) return Promise.reject(new Error(RU?"нет настроек":"not set up"));
    return fetch(`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}${path}`, {
      method: opt.method||"GET", body: opt.body, cache:"no-store",
      headers:{ Accept:accept, Authorization:"Bearer "+c.token, "X-GitHub-Api-Version":"2022-11-28" }
    });
  },
  async test(conf){ const r = await this.req("", {conf}); if (!r.ok) throw new Error(r.status===401 ? (RU?"Ключ не подошёл":"The key did not work") : r.status===404 ? (RU?"Репозиторий не найден или ключ не имеет к нему доступа":"Repository not found, or the key has no access to it") : (RU?"Ошибка ":"Error ")+r.status);
    const j = await r.json(); if (!j.private) throw new Error(RU?"Репозиторий открытый. Сделайте его закрытым (Private), иначе ошибки и письма увидят все.":"The repository is public. It has to be private."); return true; },
  async getJSON(name){ const r = await this.req("/contents/"+name, {}, "application/vnd.github.raw+json"); if (r.status===404) return null; if (!r.ok) throw new Error((RU?"Ошибка ":"Error ")+r.status); return r.json(); },
  async sha(name){ const r = await this.req("/contents/"+name, {}, "application/vnd.github.object+json"); if (r.status===404) return undefined; if (!r.ok) throw new Error((RU?"Ошибка ":"Error ")+r.status); return (await r.json()).sha; },
  /* known: какую версию файла мы видели. Если в хранилище уже другая, вернём null, и её сначала надо объединить с нашей */
  async put(name, u8, again=true, known){
    let s=""; for (let i=0;i<u8.length;i+=8192) s += String.fromCharCode(...u8.subarray(i,i+8192));
    const sha = await this.sha(name); if (known!==undefined && sha && sha!==known) return null;
    const r = await this.req("/contents/"+name, { method:"PUT", body: JSON.stringify({ message:"update "+name, content:btoa(s), sha }) });
    if (r.status===409 && again) return this.put(name, u8, false, known);
    if (!r.ok) throw new Error(r.status===403 ? (RU?"Ключ не разрешает запись. В правах ключа нужно Contents: Read and write":"The key does not allow writing. Ask Dayana") : (RU?"Ошибка ":"Error ")+r.status);
    return (await r.json()).content?.sha || "";
  },
  putJSON(name, o, known){ return this.put(name, new TextEncoder().encode(JSON.stringify(o)), true, known); }
};

function toast(html, ms=2600){
  let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id="toast"; t.setAttribute("role","status"); document.body.append(t); }
  t.innerHTML = html; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(()=>t.classList.remove("on"), ms);
}

/* Объединить прогресс с двух устройств: ничего пройденного не теряем */
function mergeState(a, b){
  if (!b) return a; const e=o=>o.earned?.b||0, [x,y]=e(b)>e(a)||(e(b)===e(a)&&(b.ts||0)>(a.ts||0)) ? [b,a] : [a,b], out={ ...y, ...x }, keys=k=>new Set([...Object.keys(y[k]||{}),...Object.keys(x[k]||{})]);
  const map=(k,better)=>{ out[k]={}; for (const i of keys(k)) { const p=x[k]?.[i], q=y[k]?.[i]; out[k][i]=p===undefined?q:q===undefined?p:better&&better(q,p)?q:p; } };
  const further=(q,p)=>!!q.done!==!!p.done?!!q.done:(q.step||0)>(p.step||0);
  map("lessons",further); map("tests",(q,p)=>(q.best||0)>(p.best||0)); map("srs",(q,p)=>(q.ok||0)+(q.bad||0)>(p.ok||0)+(p.bad||0)); map("calls",(q,p)=>q.ok&&!p.ok); map("spk",(q,p)=>q.ok&&!p.ok); ["phon","vid","reads","weeks"].forEach(k=>map(k));
  out.days={}; for (const d of keys("days")) { const p=x.days?.[d], q=y.days?.[d]; out.days[d]=!p?q:!q?p:{ ...q, ...p, sec:Math.max(p.sec||0,q.sec||0), b:Math.max(p.b||0,q.b||0), act:[...new Set([...(q.act||[]),...(p.act||[])])] }; }
  for (const k of ["notes","writ","msgs","tasks","coupons","custom","mist","owned","applied"]) { const seen=new Set(), id=o=>o&&o.id&&k!=="coupons"?o.id:JSON.stringify(o); out[k]=[...(y[k]||[]).filter(o=>!(x[k]||[]).some(z=>id(z)===id(o))),...(x[k]||[])].filter(o=>!seen.has(id(o))&&seen.add(id(o))); }
  if (x.at&&y.at) out.at={ ...y.at, ...x.at, done:{ ...y.at.done, ...x.at.done } };
  return out;
}
