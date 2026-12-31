/* Один прогресс на всех устройствах Феди. Хранится в закрытом репозитории Даяны, этот браузер держит свою копию. */
const FILE_P = "all.json", FILE_F = "feedback.json", PART = window.LEVEL==="b" ? "b" : "a";
/* Общее для обеих вкладок: кошелёк, магазин, команда, подарки, настройки, дни занятий. Остальное (уроки, слова, тесты) у каждой вкладки своё. */
const COMMON = ["created","goal","mins","days","coins","earned","owned","pals","sup","milk","caught","wear","inv","off","set","boost","rest","coupons","applied","msgs","weeks","theme","dark","noacc","fs","brk","calm","slow","remind","at","tasks","synced","qst","sit","gst","cl","ser","rid","tips","tip","dar","ach","best","spc","cook","ink","ax","ana","qru","memT","rad","font","air","nohost","str"];
const pickC = s => Object.fromEntries(COMMON.filter(k=>s[k]!==undefined).map(k=>[k,s[k]])), pickP = s => Object.fromEntries(Object.entries(s).filter(([k])=>!COMMON.includes(k)));
let W = null;                                                                   /* { c: общее, a: A1–A2, b: B1–B2 } */
const empty = () => ({ c:pickC(fresh()), a:pickP(fresh()), b:pickP(fresh()) });
const flat = (w,p=PART) => Object.assign(fresh(), w[p], w.c);
const whole = () => (W={ ...W, c:pickC(S), [PART]:pickP(S) });
/* прежние отдельные копии двух курсов складываем в одну */
function join2(a,b){ const f=empty(); a=a&&Object.assign(fresh(),a); b=b&&Object.assign(fresh(),b); const busy=s=>s&&(s.earned?.b||Object.keys(s.lessons||{}).length);
  const c = a&&b ? merge3(f.c,pickC(a),pickC(b),"c") : pickC(a||b||fresh()); if (a&&b) { const s=busy(b)?b:a; ["goal","mins","theme","dark","noacc","fs","brk","calm","slow","remind","wear","set"].forEach(k=>{ if (s[k]!==undefined) c[k]=s[k]; }); }
  return { c, a:a?pickP(a):f.a, b:b?pickP(b):f.b }; }
function loadAll(){ const get=k=>{ try { return JSON.parse(localStorage.getItem(k)||"null"); } catch(e){ return null; } }; let w=get(KEY);
  if (!w?.c && !PREVIEW && !VIEW) { const a=get("fedya-russian"), b=get("fedya-b2"), x=get("fedya-russian-base"), y=get("fedya-b2-base"); if (a||b) { w=join2(a,b); try { localStorage.setItem(KEY,JSON.stringify(w)); if (x||y) localStorage.setItem(KEY+"-base",JSON.stringify({ at:(x||y).at, rev:0, sha:"", state:join2(x?.state,y?.state) })); } catch(e){} } }
  W=Object.assign(empty(),w); return flat(W); }
/* подставить новое, не меняя сами объекты: открытый урок держится за них */
function into(d,s){ const o=x=>x&&typeof x==="object"&&!Array.isArray(x); Object.keys(d).forEach(k=>{ if (!(k in s)) delete d[k]; }); Object.keys(s).forEach(k=>{ if (o(d[k])&&o(s[k])) into(d[k],s[k]); else if (!same(d[k],s[k])) d[k]=s[k]; }); return d; }
/* вид экрана у каждого устройства свой */
const OWN = ["fs","dark","calm","synced"];
const canon = x => Array.isArray(x) ? x.map(canon) : x && typeof x==="object" ? Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,canon(x[k])])) : x;
const same = (a,b) => a===b || JSON.stringify(canon(a))===JSON.stringify(canon(b));
const bare = w => { const c={ ...w.c }; OWN.forEach(k=>delete c[k]); return { ...w, c }; };

/* Слияние трёх копий: b — последняя общая, l — здесь, r — в хранилище. Ничего пройденного не теряется, монеты складываются. */
const ADD = /^c\.(coins|earned|sup|inv)\.|^c\.(caught|milk)$|^c\.days\.[^.]+\.(sec|b)$|^[ab]\.srs\..*\.(ok|bad)$|^[ab]\.tests\.[^.]+\.n$/;
function merge3(b,l,r,path=""){
  if (l===undefined && b===undefined) return r; if (r===undefined && b===undefined) return l;
  if (same(l,b)) return r; if (same(r,b)) return l;
  if (typeof l==="number" && typeof r==="number") return ADD.test(path) ? r+l-(typeof b==="number"?b:0) : Math.max(l,r);
  if (/^[ab]\.exam$/.test(path) && same(l,r)) return l;
  if (Array.isArray(l) && Array.isArray(r)) { const B=Array.isArray(b)?b:[], id=[l,r].every(a=>a.every(x=>x&&typeof x==="object"&&x.id!==undefined)&&new Set(a.map(x=>x.id)).size===a.length), key=x=>id?"#"+x.id:JSON.stringify(canon(x));
    const mb=new Map(B.map(x=>[key(x),x])), ml=new Map(l.map(x=>[key(x),x])), out=[], seen=new Set();
    r.forEach(x=>{ const k=key(x); if (seen.has(k)) return; seen.add(k); if (ml.has(k)) out.push(id?merge3(mb.get(k),ml.get(k),x,path+".*"):x); else if (!mb.has(k)) out.push(x); });
    l.forEach(x=>{ const k=key(x); if (!seen.has(k)&&!mb.has(k)) { seen.add(k); out.push(x); } }); return out; }
  if (l && r && typeof l==="object" && typeof r==="object" && !Array.isArray(l) && !Array.isArray(r)) { const o={}, B=b&&typeof b==="object"?b:{};
    new Set([...Object.keys(r),...Object.keys(l)]).forEach(k=>{ const v=merge3(B[k],l[k],r[k],path?path+"."+k:k); if (v!==undefined) o[k]=v; }); return o; }
  if (l===undefined||l===null) return r; if (r===undefined||r===null) return l;
  if (typeof l==="boolean") return l||r;
  return /^\d{4}-\d\d-\d\d/.test(l) && /^\d{4}-\d\d-\d\d/.test(r) ? (path.endsWith("due") ? (l>r?l:r) : (l<r?l:r)) : l;
}
function mergeState(b,l,r){
  const o=merge3(bare(b),bare(l),bare(r)), c=o.c, had=new Set(b.c.applied||[]);
  /* один и тот же подарок, принятый на двух устройствах, считаем один раз */
  (l.c.applied||[]).filter(i=>(r.c.applied||[]).includes(i)&&!had.has(i)).forEach(i=>{ const m=(l.c.msgs||[]).find(x=>x.id===i); if (m) { ["coins","earned"].forEach(k=>{ c[k].b-=m.b||0; c[k].z-=m.z||0; }); } });
  ["b","z"].forEach(k=>c.coins[k]=Math.max(0,c.coins[k]));
  c.days=Object.fromEntries(Object.entries(c.days||{}).sort((x,y)=>x[0]<y[0]?-1:1));
  OWN.forEach(k=>{ if (l.c[k]!==undefined) c[k]=l.c[k]; }); return o;
}

const Sync = { t:0, busy:false, again:false, err:"", at:"", seen:0,
  off(){ return PREVIEW||VIEW||!Cloud.conf(); },
  where(){ const c=Cloud.conf(); return c.owner+"/"+c.repo; },
  base(){ try { const b=JSON.parse(localStorage.getItem(KEY+"-base")||"null"); return b&&b.at===this.where()?b:null; } catch(e){ return null; } },
  keep(rev,sha,state){ this.at=S.synced=new Date().toISOString(); try { localStorage.setItem(KEY+"-base",JSON.stringify({ at:this.where(), rev, sha, state:bare(state) })); store(); } catch(e){ localStorage.removeItem(KEY+"-base"); } },
  started(w){ return !!(w.c.earned?.b||[w.a,w.b].some(s=>Object.keys(s.lessons||{}).length||Object.keys(s.phon||{}).length||s.custom?.length||s.notes?.length)); },
  typing(){ return !!$(".sheet") || /INPUT|TEXTAREA/.test(document.activeElement?.tagName||""); },
  soon(){ if (this.off()) return; clearTimeout(this.t); this.t=setTimeout(()=>this.run(),2000); },
  /* сверка: забрать чужое, сложить со своим, отправить */
  async run(){
    if (this.off()) return; if (this.busy) { this.again=true; return; }
    this.busy=true; clearTimeout(this.t);
    try { for (let n=0;;n++) { if (await this.step(n>=4)) break; if (n>5) throw new Error("GitHub is busy"); await new Promise(r=>setTimeout(r,700*(n+1))); }
      this.err=""; this.seen=Date.now(); } catch(e){ dirty=true; this.err=/401/.test(e.message)?"Dayana needs to renew the access. Ask her for a new link":/fetch|network|load failed/i.test(e.message)?"No internet right now":e.message; }
    this.busy=false; if (this.again) { this.again=false; return this.run(); }
  },
  async step(last){
    let B=this.base(), sha=await Cloud.sha(FILE_P), rev=B?.rev||0, f=null;
    if (!sha) { const [x,y,z]=await Promise.all(["progress.json","progress-b2.json","feedback-b2.json"].map(n=>Cloud.getJSON(n))); this.older=(z?.items||[]).map(i=>({ ...i, p:"b" })); if (x?.state||y?.state) f={ rev:0, state:join2(x?.state,y?.state) }; }   /* хранилище ещё со старыми отдельными файлами */
    else if (sha!==B?.sha) f=await Cloud.getJSON(FILE_P);
    if (f?.state) {
      if (!(B && sha && (f.rev||0)<=B.rev)) {                   /* иначе GitHub ещё показывает старую копию */
        if (inLesson||(B&&this.typing())) { dirty=true; return true; }    /* посреди урока ничего не подменяем */
        const mine=whole(); W = !B&&!this.started(mine) ? { ...f.state, c:{ ...f.state.c, ...Object.fromEntries(OWN.filter(k=>mine.c[k]!==undefined).map(k=>[k,mine.c[k]])) } } : mergeState(B?.state||empty(),mine,f.state);
        S=flat(W); rev=f.rev||0; if (sha) { this.keep(rev,sha,f.state); B=this.base(); } look(); if (!inLesson) go(tab);
      } else if (!last) return false;
    }
    if (B && sha && same(bare(whole()),B.state)) { dirty=false; return true; }
    const snap=JSON.parse(JSON.stringify(whole())); dirty=false;
    const got=await Cloud.save(FILE_P,{ rev:rev+1, report:reports(), state:snap },sha); if (!got) { dirty=true; return false; }
    this.keep(rev+1,got,snap); return true;
  },
  push(){ return this.run(); },
  async pull(){ if (this.off()) return; await this.run(); if (this.err) return;
    try { const f=await Cloud.getJSON(FILE_F); if (applyFb([...(f?.items||[]),...(this.older||[])])) await this.run(); } catch(e){ this.err=e.message; } },
  bar(){ return VIEW ? `<div class="card" style="border-color:var(--gold)"><b>Глазами Феди</b><p class="small soft" style="margin:.3rem 0 .6rem">${esc(this.err)||`${this.at?`Его прогресс на ${new Date(this.at).toLocaleString("ru-RU",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}. `:""}Можно открывать и нажимать всё: ничего не сохранится и Феде не помешает.`}</p><div class="row"><button class="btn" data-act="vre">Обновить</button><a class="btn" href="teacher.html">В кабинет</a></div></div>` : ""; },
  async view(){ this.err=""; try { if (!Cloud.conf()) throw new Error("Сначала войдите в свой кабинет."); const f=await Cloud.getJSON(FILE_P); if (!f?.state) throw new Error("Федя ещё не заходил под своим логином, прогресса пока нет."); W=Object.assign(empty(),f.state); S=flat(W); this.at=f.report?.at||""; } catch(e){ this.err=e.message; } go("home"); }
};
addEventListener("focus",()=>{ if (!Sync.off() && !inLesson && !Sync.typing() && Date.now()-Sync.seen>15000) Sync.pull(); });
/* обе вкладки открыты рядом: берём то, что только что записала соседняя */
let LAST="";
function store(){ LAST=JSON.stringify(whole()); localStorage.setItem(KEY,LAST); }
addEventListener("storage",e=>{ if (e.key!==KEY||!e.newValue||PREVIEW||VIEW) return; try { const theirs=JSON.parse(e.newValue), m=mergeState(LAST?JSON.parse(LAST):theirs,whole(),theirs); W=m; into(S,flat(m)); LAST=e.newValue; drawPurse(); } catch(x){} });
document.addEventListener("click",e=>{ const a=e.target.closest("[data-part]"); if (!a) return; try { localStorage.setItem("fedya-part",a.dataset.part); sessionStorage.setItem("fedya-tab",document.body.dataset.p||"home"); } catch(x){} });
const partTabs = (root=PART==="b"?"../":"") => `<nav class="parts" aria-label="Course · Corso">${[["a","A1–A2","From zero · Da zero",root||"./"],["b","B1–B2","Next level · Dopo",root+"b2/"]].map(([p,n,s,h])=>`<a href="${h+(/preview|view/.test(location.search)?location.search:"")}" data-part="${p}" ${p===PART?'aria-current="page"':""}><b>${n}</b><span>${s}</span></a>`).join("")}</nav>`;
