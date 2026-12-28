/* Shop · Bottega. b — цена в нейтрино, z — в 🤌🏻. Цены и названия можно менять.
   at — какой кусок комнаты показать на картинке: левый край, верх, ширина. */
window.SHOP = {
  help: [
    { id:"hw",    b:40, name:"Homework freezer", about:"Adds 7 days to one speaking homework. Switch it on next to the homework" },
    { id:"time",  b:50, name:"Extra time in a test", about:"Plus 10 minutes, once per test. Offered when the time is up" },
    { id:"half",  b:30, name:"50/50", about:"Removes wrong answers in a test question, two are left" },
    { id:"again", b:60, name:"Second try", about:"Made a mistake in a test? Answer again. Pretend nothing happened" },
    { id:"x2",    z:1,  name:"Double neutrinos", about:"The next new lesson brings twice as many", on:"Switch on" },
    { id:"rest",  z:2,  name:"A week in Italy", about:"The team is fed for 7 days, homework deadlines move", on:"Partenza!" },
    { id:"skip",  z:3,  name:"Skip a lesson", about:"The lesson counts, its words go to review. Used on the home page" }
  ],
  items: [
    { id:"cactus",  b:35,  name:"Cactus, the only plant that survives you", at:[20,140,110] },
    { id:"moka",    b:45,  name:"Moka pot", about:"For emergencies, i.e. mornings", at:[540,240,95] },
    { id:"donkey",  b:60,  name:"The prince's donkey", about:"From Basel. A sensitive animal", at:[226,372,130] },
    { id:"lamp",    b:60,  name:"Lamp for night shifts", at:[300,0,140] },
    { id:"matr",    b:65,  name:"Matryoshkas", about:"A model of the nucleus, says Grandma", at:[84,150,120] },
    { id:"clock",   b:70,  name:"Pendulum clock", about:"Always half past eighth", at:[310,160,110] },
    { id:"rug",     b:70,  name:"Rug with a star", at:[40,360,500,120] },
    { id:"racer",   b:80,  name:"Red racer on the embankment", about:"Би-би! It parks outside your window", at:[170,120,170] },
    { id:"lights",  b:80,  name:"Garland", at:[180,0,280] },
    { id:"curtain", b:90,  name:"Theatre curtains", at:[5,10,360,230] },
    { id:"web",     b:100, name:"Spider intern", about:"Monocle, pointed hat, eight legs, two diplomas", at:[530,0,110] },
    { id:"samovar", b:110, name:"Samovar", at:[366,350,112] },
    { id:"shelf",   b:130, name:"Complete Dostoevsky", about:"Eight kilos of conscience", at:[520,170,120,160] },
    { id:"globe",   b:80,  name:"Star globe", need:"shelf", at:[545,120,95] },
    { id:"disco",   b:150, name:"Disco ball", about:"The cat insisted", at:[395,0,150] },
    { id:"detector",b:170, name:"Baikal optical module", about:"One of thousands on the bottom of the lake", at:[510,370,120] },
    { id:"galina",  b:200, name:"Galina the mouse", about:"Tap her and she says a Russian phrase from your lessons", at:[322,400,100] }
  ],
  colors: [
    ["wall","Walls",[["ochre","Petersburg yellow",0],["blue","Neva blue",40],["mint","Winter Palace mint",40],["rose","Stroganov pink",40],["deep","Deep space",60],["stripe","Old hotel",90],["stars","Starry night",90]]],
    ["chair","Grandma's armchair",[["wine","Burgundy",0],["green","Billiard green",70],["blue","Navy",70],["mustard","Senape",70]]],
    ["floor","Parquet",[["oak","Oak",0],["light","Light",60],["dark","Walnut",60]]],
    ["view","View from the window",[["white","White night",0],["day","A rare sunny day",60],["sunset","Sunset",80],["snow","Snow",80],["night","Night on the Neva",80],["sea","Firenze, for homesickness",120]]]
  ],
  wear: [["scarf","Tricolore scarf",50],["glasses","Glasses of a critic",70],["ushanka","Ushanka",90],["coat","Lab coat",100],["helmet","Space helmet",150],["crown","Crown, obviously",250]],
  themes: [["ochre","Site in Petersburg yellow",100],["red","Site in racing red",100]]
};

const Shop = {
  tab:"help", tabs:[["help","Help"],["room","Office"],["color","Colours"],["pals","Cat fashion"],["gift","From Dayana"]],
  n: id => S.inv[id]||0,
  use(id){ if (!this.n(id)) return false; S.inv[id]--; save(); return true; },
  can: x => x.z ? S.coins.z>=x.z : S.coins.b>=(x.b||0),
  pay(x){ if (!this.can(x)) return false; if (x.z) S.coins.z-=x.z; else S.coins.b-=x.b||0; save(); drawPurse(); Sync.soon(); return true; },
  price: x => x.z ? `${x.z} ${COIN_Z}` : `${x.b} ${COIN_B}`,
  own: id => S.owned.includes(id),
  resting: () => !!S.rest && S.rest>=dayKey(),
  /* Домашка: 4 дня после урока, заморозка и отпуск добавляют по 7 */
  due: id => addDays(4+(S.hwx[id]||0), new Date(S.lessons[id].done+"T12:00")),
  late(id){ return S.lessons[id]?.done && this.due(id)<dayKey(); },
  freeze(id){ if (!this.use("hw")) return; const miss = this.late(id) ? Math.round((new Date(dayKey())-new Date(this.due(id)))/864e5) : 0; S.hwx[id]=(S.hwx[id]||0)+7+miss; save(); toast(`Frozen! Send it by ${ruDate(this.due(id))}`); },
  goRest(){ if (this.resting() || !this.use("rest")) return; S.rest=addDays(7);
    Pals.keys.forEach(k=>{ const p=Pals.st(k); p.v=Pals.level(k); p.t=Math.max(Date.now(),p.t)+7*864e5; });
    LESSONS.forEach(l=>{ if (lesDone(l.id)&&!S.spk[l.id]) S.hwx[l.id]=(S.hwx[l.id]||0)+7; }); ["a","b"].filter(p=>p!==PART).forEach(p=>Object.entries(W[p].lessons||{}).forEach(([id,l])=>{ if (l.done&&!W[p].spk?.[id]) (W[p].hwx ||= {})[id]=(W[p].hwx[id]||0)+7; })); save(); toast(`On holiday until ${ruDate(S.rest)}. Buone vacanze! 🤌🏻`,3500); },
  skip(id){ const l=lessonById(id); sheet(`<h2>Skip lesson ${l.id}?</h2><p>«${esc(l.ru)}» will count, ${l.words.length} words go to review. You can come back to the lesson at any time.</p><div class="row"><button class="btn main" data-act="y">Skip</button><button class="btn" data-act="x">No, I'll do it</button></div>`,
    { x:closeSheet, y:()=>{ if (!this.use("skip")) return closeSheet(); const p=S.lessons[l.id] ||= { step:0 }; p.done=dayKey(); p.skipped=true; l.words.forEach(w=>srsAdd(w[0],l.id)); save(); Sync.soon(); closeSheet(); go("home"); toast("Skipped. The words are waiting in review",3500); } }); },

  /* Картинка товара: кусочек вашей комнаты с этой вещью */
  view(o, at){ const [x,y,w,h=w*.75]=at||[0,0,640,480]; return `<div class="shot" aria-hidden="true">${room({ lite:true, vb:`${x} ${y} ${w} ${h}`, ...o })}</div>`; },
  btn(x, act, id, label){ return `<button class="btn" data-act="${act}" data-id="${id}" ${this.can(x)?"":"disabled"}>${label||this.price(x)}</button>`; },
  card: (pic,name,about,btn) => `<div class="card good">${pic}<b>${esc(name)}</b>${about?`<span class="small soft">${esc(about)}</span>`:""}${btn}</div>`,
  page(){ tab="cab"; shell(); const T=this.tab, W=SHOP; let h="";
    if (T==="help") h=`${this.resting()?`<div class="card"><b>You are on holiday until ${ruDate(S.rest)}.</b><br><span class="soft">The team is fed, deadlines have moved.</span></div>`:""}${S.boost?'<div class="card"><b>Double neutrinos are on.</b><br><span class="soft">They work in the next new lesson.</span></div>':""}<div class="goods">${W.help.map(x=>this.card("",x.name,x.about,`${this.n(x.id)?`<span class="have">You have: ${this.n(x.id)}</span>${x.on?`<button class="btn main" data-act="on" data-id="${x.id}" ${(x.id==="x2"&&S.boost)||(x.id==="rest"&&this.resting())?"disabled":""}>${x.on}</button>`:""}`:""}${this.btn(x,"help",x.id)}`)).join("")}</div>
      <div class="card stack"><h3>Exchange · Cambio</h3><div class="row"><button class="btn" data-act="ex" ${S.coins.b>=150?"":"disabled"}>150 ${COIN_B} for 1 ${COIN_Z}</button><button class="btn" data-act="ex2" ${S.coins.z?"":"disabled"}>1 ${COIN_Z} for 120 ${COIN_B}</button></div></div>`;
    if (T==="room") h=`<p class="soft">Tap a picture to try the thing in your office.</p><div class="goods sm">${W.items.map(x=>this.card(`<button class="try" data-act="try" data-id="${x.id}" aria-label="Try: ${esc(x.name)}">${this.view({ own:[x.id,...(x.need?[x.need]:[])] },x.at)}</button>`,x.name,x.about||(x.need&&!this.own(x.need)?"Stands on the bookcase":""),this.own(x.id)?`<button class="btn" data-act="hide" data-id="${x.id}">${S.off.includes(x.id)?"Put back":"Hide"}</button>`:x.need&&!this.own(x.need)?'<button class="btn" disabled>Bookcase first</button>':this.btn(x,"item",x.id))).join("")}</div>`;
    if (T==="color") h=W.colors.map(([slot,title,list])=>`<h2>${title}</h2><div class="goods sm">${list.map(([v,n,b])=>{ const id=slot+":"+v, on=(S.set[slot]||list[0][0])===v, at={wall:[330,190,250],chair:[10,270,220],floor:[250,340,180],view:[24,24,322,206]}[slot]; return this.card(`<button class="try" data-act="tryc" data-slot="${slot}" data-id="${v}" aria-label="Try: ${title}, ${n}">${this.view({ own:slot==="floor"?[]:[], set:{ ...S.set, [slot]:v } },at)}</button>`,n,"",on?'<button class="btn" disabled>Chosen</button>':!b||this.own(id)?`<button class="btn" data-act="set" data-slot="${slot}" data-id="${v}">Choose</button>`:`<button class="btn" data-act="color" data-slot="${slot}" data-id="${v}" ${S.coins.b>=b?"":"disabled"}>${b} ${COIN_B}</button>`); }).join("")}</div>`).join("")+`<h2>The whole site</h2><div class="goods sm">${W.themes.map(([v,n,b])=>this.card("",n,"",this.own(v)?`<button class="btn" data-act="theme" data-id="${v}">${S.theme===v?"Switch off":"Switch on"}</button>`:this.btn({b},"buytheme",v))).join("")}</div>`;
    if (T==="pals") h=`<p class="soft">Behemoth says clothes don't matter. He has tried on everything twice.</p><div class="goods sm">${W.wear.map(([v,n,b])=>this.card(`<div class="shot dogshot" aria-hidden="true"><svg viewBox="-80 -150 160 160">${ART.cat(3,v)}</svg></div>`,n,"",this.own(v)?`<button class="btn" data-act="wear" data-id="${v}">${S.wear===v?"Take off":"Put on"}</button>`:this.btn({b},"buywear",v))).join("")}</div>`;
    if (T==="gift") h=`<p class="soft">Real things from a real Dayana. You earn 🤌🏻 for tests, calls and the weekly goal.</p><div class="goods">${CFG.coupons.map(c=>this.card("",c.name,c.about,this.btn(c,"cp",c.id))).join("")}</div>${S.coupons.length?`<h2>My coupons</h2><div>${S.coupons.map(c=>`<div class="row between dict"><span><b>${esc(c.name)}</b><br><span class="small soft">Bought ${ruDate(c.d)}</span></span>${c.used?'<span class="soft">Used</span>':`<button class="btn" data-act="used" data-id="${c.id}">Used</button>`}</div>`).join("")}</div>`:""}`;
    const re=()=>{ const y=scrollY; this.page(); scrollTo(0,y); }, show=(t)=>sheet(`<h2>${esc(t)}</h2><div class="room" style="margin:1rem 0">${room()}</div><button class="btn main wide" data-act="x">Perfetto</button>`,{ x(){ closeSheet(); re(); } });
    const buyItem=x=>{ if (this.own(x.id)||!this.pay(x)) return; S.owned.push(x.id); save(); show(x.name+": now in the office"); };
    const buyColor=(slot,v)=>{ const g=SHOP.colors.find(c=>c[0]===slot), o=g[2].find(c=>c[0]===v); if (this.own(slot+":"+v)||!this.pay({b:o[2]})) return; S.owned.push(slot+":"+v); S.set[slot]=v; save(); show(`${g[1]}: ${o[1].toLowerCase()}`); };
    page(`<div class="stack shop">${backCab}<h1>Shop · Bottega</h1><div class="chips" role="tablist">${this.tabs.map(t=>`<button class="chip ${T===t[0]?"on":""}" role="tab" aria-selected="${T===t[0]}" data-act="tab" data-id="${t[0]}">${t[1]}</button>`).join("")}</div>${h}</div>`,{
      tab:b=>{ this.tab=b.dataset.id; this.page(); },
      help:b=>{ const x=W.help.find(i=>i.id===b.dataset.id); if (this.pay(x)) { S.inv[x.id]=this.n(x.id)+1; save(); re(); toast(`${esc(x.name)}: you now have ${this.n(x.id)}`); } },
      on:b=>{ if (b.dataset.id==="rest") this.goRest(); else if (!S.boost && this.use("x2")) { S.boost=true; save(); toast("On! The next new lesson pays double"); } re(); },
      ex:()=>{ if (S.coins.b<150) return; S.coins.b-=150; S.coins.z++; save(); re(); toast(`+1 ${COIN_Z}`); }, ex2:()=>{ if (!S.coins.z) return; S.coins.z--; S.coins.b+=120; save(); re(); toast(`+120 ${COIN_B}`); },
      item:b=>buyItem(W.items.find(i=>i.id===b.dataset.id)), hide:b=>{ const id=b.dataset.id; S.off=S.off.includes(id)?S.off.filter(x=>x!==id):[...S.off,id]; save(); re(); },
      try:b=>{ const x=W.items.find(i=>i.id===b.dataset.id), got=this.own(x.id), ok=!got&&this.can(x)&&(!x.need||this.own(x.need)); sheet(`<h2>${esc(x.name)}</h2><div class="room" style="margin:1rem 0" aria-hidden="true">${room({ lite:true, full:true, own:[...S.owned.filter(i=>!S.off.includes(i)),x.id,...(x.need?[x.need]:[])] })}</div><div class="row">${got?"":`<button class="btn main" data-act="y" ${ok?"":"disabled"}>${this.price(x)}</button>`}<button class="btn" data-act="x">Close</button></div>`,{ x:closeSheet, y:()=>{ closeSheet(); buyItem(x); } }); },
      tryc:b=>{ const {slot,id:v}=b.dataset, o=W.colors.find(c=>c[0]===slot)[2].find(c=>c[0]===v), got=!o[2]||this.own(slot+":"+v); sheet(`<h2>${esc(o[1])}</h2><div class="room" style="margin:1rem 0" aria-hidden="true">${room({ lite:true, full:true, set:{ ...S.set, [slot]:v } })}</div><div class="row"><button class="btn main" data-act="y" ${got||S.coins.b>=o[2]?"":"disabled"}>${got?"Choose":`${o[2]} ${COIN_B}`}</button><button class="btn" data-act="x">Close</button></div>`,{ x:closeSheet, y:()=>{ closeSheet(); if (got) { S.set[slot]=v; save(); re(); } else buyColor(slot,v); } }); },
      color:b=>buyColor(b.dataset.slot,b.dataset.id), set:b=>{ S.set[b.dataset.slot]=b.dataset.id; save(); re(); },
      buytheme:b=>{ const t=W.themes.find(x=>x[0]===b.dataset.id); if (this.pay({b:t[2]})) { S.owned.push(t[0]); S.theme=t[0]; look(); save(); re(); } }, theme:b=>{ S.theme=S.theme===b.dataset.id?"":b.dataset.id; look(); save(); re(); },
      buywear:b=>{ const t=W.wear.find(x=>x[0]===b.dataset.id); if (this.pay({b:t[2]})) { S.owned.push(t[0]); S.wear=t[0]; save(); show(t[1]+": Behemoth pretends not to care"); } }, wear:b=>{ S.wear=S.wear===b.dataset.id?"":b.dataset.id; save(); re(); },
      cp:b=>{ const c=CFG.coupons.find(x=>x.id===b.dataset.id); if (!this.can(c)) return; sheet(`<h2>${esc(c.name)}</h2><p>${esc(c.about)}</p><p>Buy for ${nZ(c.z)}? Dayana will see the coupon in your report.</p><div class="row"><button class="btn main" data-act="y">Buy</button><button class="btn" data-act="x">Not now</button></div>`,{ x:closeSheet, y:()=>{ if (!this.pay(c)) return; S.coupons.push({ id:uid(), name:c.name, d:dayKey() }); save(); closeSheet(); re(); toast("The coupon is yours!"); } }); },
      used:b=>{ S.coupons.find(c=>c.id===b.dataset.id).used=dayKey(); save(); re(); } }); }
};

/* Часы теста: идут, только пока на экране вопрос. Разбор ответа время не тратит */
const Clock = { left:0, on:false, extra:false,
  start(sec, extra){ this.on=CFG.testTimer!==false; this.left=sec; this.extra=!!extra; },
  stop(){ this.on=false; },
  tick(){ if (this.on && this.left>0 && !$("#foot.ok,#foot.bad") && $("#view .opts,#view #bank,#view #ans")) this.left--; },
  html(){ const m=Math.floor(this.left/60); return this.left>0 ? `${ICON.clock}${m}:${String(this.left%60).padStart(2,"0")}` : `${ICON.clock}0:00`; }
};
