/* Один прогресс на всех устройствах Феди. Хранится в закрытом репозитории Даяны, этот браузер держит свою копию. */
const FILE_P = window.LEVEL==="b" ? "progress-b2.json" : "progress.json", FILE_F = window.LEVEL==="b" ? "feedback-b2.json" : "feedback.json";
/* вид экрана у каждого устройства свой */
const OWN = ["fs","dark","calm","synced"];
const canon = x => Array.isArray(x) ? x.map(canon) : x && typeof x==="object" ? Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,canon(x[k])])) : x;
const same = (a,b) => a===b || JSON.stringify(canon(a))===JSON.stringify(canon(b));
const bare = s => { const o={ ...s }; OWN.forEach(k=>delete o[k]); return o; };

/* Слияние трёх копий: b — последняя общая, l — здесь, r — в хранилище. Ничего пройденного не теряется, монеты складываются. */
const ADD = /^(coins|earned|sup|inv)\.|^(caught|milk)$|^days\.[^.]+\.(sec|b)$|^srs\..*\.(ok|bad)$|^tests\.[^.]+\.n$/;
function merge3(b,l,r,path=""){
  if (l===undefined && b===undefined) return r; if (r===undefined && b===undefined) return l;
  if (same(l,b)) return r; if (same(r,b)) return l;
  if (typeof l==="number" && typeof r==="number") return ADD.test(path) ? r+l-(typeof b==="number"?b:0) : Math.max(l,r);
  if (path==="exam" && same(l,r)) return l;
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
  const o=merge3(bare(b),bare(l),bare(r)), had=new Set(b.applied||[]);
  /* один и тот же подарок, принятый на двух устройствах, считаем один раз */
  (l.applied||[]).filter(i=>(r.applied||[]).includes(i)&&!had.has(i)).forEach(i=>{ const m=(l.msgs||[]).find(x=>x.id===i); if (m) { ["coins","earned"].forEach(k=>{ o[k].b-=m.b||0; o[k].z-=m.z||0; }); } });
  ["b","z"].forEach(k=>o.coins[k]=Math.max(0,o.coins[k]));
  o.days=Object.fromEntries(Object.entries(o.days||{}).sort((x,y)=>x[0]<y[0]?-1:1));
  OWN.forEach(k=>{ if (l[k]!==undefined) o[k]=l[k]; }); return o;
}

const Sync = { t:0, busy:false, again:false, err:"", at:"", seen:0,
  off(){ return PREVIEW||VIEW||!Cloud.conf(); },
  where(){ const c=Cloud.conf(); return c.owner+"/"+c.repo; },
  base(){ try { const b=JSON.parse(localStorage.getItem(KEY+"-base")||"null"); return b&&b.at===this.where()?b:null; } catch(e){ return null; } },
  keep(rev,sha,state){ this.at=S.synced=new Date().toISOString(); try { localStorage.setItem(KEY+"-base",JSON.stringify({ at:this.where(), rev, sha, state:bare(state) })); localStorage.setItem(KEY,JSON.stringify(S)); } catch(e){ localStorage.removeItem(KEY+"-base"); } },
  started(s){ return !!(Object.keys(s.lessons||{}).length||Object.keys(s.phon||{}).length||s.earned?.b||s.custom?.length||s.notes?.length); },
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
    let B=this.base(), sha=await Cloud.sha(FILE_P), rev=B?.rev||0;
    if (sha && sha!==B?.sha) {
      const f=await Cloud.getJSON(FILE_P);
      if (f?.state && !(B && (f.rev||0)<=B.rev)) {              /* иначе GitHub ещё показывает старую копию */
        if (inLesson||(B&&this.typing())) { dirty=true; return true; }    /* посреди урока ничего не подменяем */
        const mine=S; S=Object.assign(fresh(), !B&&!this.started(mine) ? { ...f.state, ...Object.fromEntries(OWN.filter(k=>mine[k]!==undefined).map(k=>[k,mine[k]])) } : mergeState(B?.state||fresh(),mine,f.state));
        rev=f.rev||0; this.keep(rev,sha,f.state); B=this.base(); look(); if (!inLesson) go(tab);
      } else if (f?.state && B && !last) return false;
    }
    if (B && sha && same(bare(S),B.state)) { dirty=false; return true; }
    const snap=JSON.parse(JSON.stringify(S)); dirty=false;
    const got=await Cloud.save(FILE_P,{ rev:rev+1, report:report(), state:snap },sha); if (!got) { dirty=true; return false; }
    this.keep(rev+1,got,snap); return true;
  },
  push(){ return this.run(); },
  async pull(){ if (this.off()) return; await this.run(); if (this.err) return;
    try { const f=await Cloud.getJSON(FILE_F); if (f && applyFb(f.items||[])) await this.run(); } catch(e){ this.err=e.message; } },
  bar(){ return VIEW ? `<div class="card" style="border-color:var(--gold)"><b>Глазами Феди</b><p class="small soft" style="margin:.3rem 0 .6rem">${esc(this.err)||`${this.at?`Его прогресс на ${new Date(this.at).toLocaleString("ru-RU",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}. `:""}Можно открывать и нажимать всё: ничего не сохранится и Феде не помешает.`}</p><div class="row"><button class="btn" data-act="vre">Обновить</button><a class="btn" href="teacher.html">В кабинет</a></div></div>` : ""; },
  async view(){ this.err=""; try { if (!Cloud.conf()) throw new Error("Сначала войдите в свой кабинет."); const f=await Cloud.getJSON(FILE_P); if (!f?.state) throw new Error("Федя ещё не заходил под своим логином в эту часть, прогресса пока нет."); S=Object.assign(fresh(),f.state); this.at=f.report?.at||""; } catch(e){ this.err=e.message; } go("home"); }
};
addEventListener("focus",()=>{ if (!Sync.off() && !inLesson && !Sync.typing() && Date.now()-Sync.seen>15000) Sync.pull(); });
