/* Спортзал: упражнения собираются сами из пройденных уроков */
const Gym = {
  n:20, kinds:[["mix","A bit of everything","Un po' di tutto"],["end","Endings: cases and verbs","Le desinenze"],["ear","Listening","L'orecchio"],["dic","Dictation","Il dettato"],["ord","Build sentences","Costruire le frasi"],["tra","Translate into Russian","Tradurre in russo"],["spk","Speak aloud after the voice","Ripetere ad alta voce"],["trn","Transform the phrase","Trasformare"],["clz","Fill the text","Completare il testo"],["rep","Quick replies aloud","Risposte pronte"],["ret","Retell a text aloud","Raccontare un testo"],["err","My mistakes and hard words","I miei errori"]],
  done(){ const a=LESSONS.filter(l=>lesDone(l.id)||S.lessons[l.id]?.step>2); return a.length?a:[LESSONS[0]]; },
  /* предложения с переводом: диалог, текст, любопытное, примеры к словам */
  sents:ls=>ls.flatMap(l=>[...l.dlg.lines.map(x=>[x[1],x[2],l]),...l.txt.s.map(x=>[x[0],x[1],l]),...l.words.filter(w=>w[3]).map(w=>[w[3],w[4],l]),...l.fact.s.map(x=>[x[0],x[1],l])]).filter(x=>/[а-яё]/i.test(x[0])),
  forms:null,
  byLemma(){ if (this.forms) return this.forms; const M={}; for (const w in GLOSS) { const g=GLOSS[w], k=g[1]?low(g[1]):w; (M[k] ||= []).push([w,g[2]||""]); } return this.forms=M; },
  /* окончание: слово из предложения и другие формы того же слова */
  end([t,ru,l]){ const M=this.byLemma(), ws=shuffle(t.match(/[А-Яа-яЁё\u0301]+/g)||[]);
    for (const w of ws) { const p=low(w), g=GLOSS[p]; if (!g || p.length<3 || ws.filter(x=>x===w).length>1) continue; const lem=g[1]?low(g[1]):p, past=/^past/.test(g[2]||""), st=p.slice(0,2);
      const o=(M[lem]||[]).filter(f=>f[0]!==p && f[0].slice(0,2)===st && !(past&&/^past/.test(f[1])) && f[1]!==(g[2]||"")).map(f=>f[0]); if (o.length<2) continue;
      const cap=/^[А-ЯЁ]/.test(w), q=t.replace(w,"___"); return { k:"c", q, pre:ru, opts:[plain(w),...pick(o,2).map(x=>cap?x[0].toUpperCase()+x.slice(1):x)], full:t, label:`Endings: ${q}`, l:l.id }; }
    return null; },
  short:x=>{ const n=x[0].trim().split(/\s+/).length; return n>=3&&n<=8&&!/[—:;«]/.test(x[0]); },
  make(kind, n, ls=this.done()){ const S0=shuffle(this.sents(ls)), sh=S0.filter(this.short), W=shuffle(ls.flatMap(l=>l.words.map(w=>[w,l])));
    const f={ end:k=>S0.map(x=>this.end(x)).filter(Boolean).slice(0,k),
      ear:k=>shuffle([...pick(S0,k).flatMap(x=>Learn.gaps(x[2],[{t:x[0]}],1,"Listening")),...W.slice(0,Math.ceil(k/3)).map(x=>wordItem(x[0],x[1],"a"))]).slice(0,k),
      dic:k=>pick(sh.filter(x=>x[0].length<48),k).map(x=>({ k:"l", en:x[0], ru:x[1], label:"Dictation: "+x[1], l:x[2].id })),
      ord:k=>pick(sh,k).map(x=>({ k:"o", en:x[0], ru:x[1], l:x[2].id })),
      tra:k=>shuffle([...ls.flatMap(l=>[...l.ex.filter(e=>e[0]==="t").map(e=>exItem(e,l)),...l.wr.tr.map(x=>({k:"t",ru:x[0],acc:x[1],l:l.id}))]),...W.slice(0,Math.ceil(k/3)).map(x=>wordItem(x[0],x[1],"t"))]).slice(0,k),
      trn:k=>shuffle(More.drills(ls,Math.max(2,Math.ceil(k/ls.length)))).slice(0,k),
      err:k=>{ const bad=Object.keys(S.srs).filter(x=>VOC[x]&&S.srs[x].bad).sort((a,b)=>S.srs[b].bad-S.srs[a].bad).slice(0,k); return bad.map((x,i)=>itemOf(x,["r","a","t"][i%3])); } };
    if (kind!=="mix") return f[kind](n);
    const a=Math.max(1,Math.round(n*.27)), b=Math.max(1,Math.round(n*.25)), c=Math.max(0,Math.round(n*.1)), d=Math.max(0,Math.round(n*.08)), q=Math.round(n*.15); return shuffle([...f.trn(q),...f.end(a),...f.ear(b),...f.ord(c),...f.dic(d),...f.tra(Math.max(0,n-a-b-c-d-q))]); },
  page(){ const ls=this.done(); page(`<div class="stack"><button class="link" data-tab="home">To lessons</button><h1 lang="ru">Спортза́л</h1><p>Exercises from the ${ls.length} ${plural(ls.length,"lesson","lessons")} you've done, new every time. Stop whenever you like.</p><p><b>How long · Quanto tempo</b></p><div class="chips">${[[10,"5 min"],[20,"10 min"],[30,"15 min"],[50,"25 min"],[100,"50 min"]].map(x=>`<button class="chip ${this.n===x[0]?"on":""}" data-act="n" data-v="${x[0]}">${x[1]}</button>`).join("")}</div><div class="menu">${this.kinds.map(k=>`<button data-act="k" data-v="${k[0]}">${k[1]}<span class="it" lang="it">${k[2]}</span></button>`).join("")}</div></div>`,
    { n:b=>{ this.n=+b.dataset.v; this.page(); }, k:b=>this.start(b.dataset.v) }); },
  start(kind){ if (kind==="spk") return this.speak();
    if (["clz","rep","ret"].includes(kind)) { const ls=this.done(), fin=()=>{ earn(10); activity("Gym: "+this.kinds.find(k=>k[0]===kind)[1]); save(); Sync.soon(); toast(`+10 ${COIN_B}`); go("gym"); }, p=l=>loadPack("l"+String(l.id).padStart(2,"0")).catch(()=>{}); lessonShell(0,1,()=>go("gym"));
      if (kind==="rep") { const L=pick(ls.flatMap(l=>l.rp.map(r=>[r,l])),Math.max(4,Math.round(this.n/3))); L.forEach(x=>p(x[1])); return More.replies(L.map(x=>x[0]),fin); }
      if (kind==="ret") { const l=pick(ls,1)[0]; p(l); return More.retell(l,fin); }
      const L=pick(ls,Math.max(1,Math.min(ls.length,Math.round(this.n/10)))); let i=0; const nx=()=>{ if (i>=L.length) return fin(); const l=L[i++]; p(l); More.cloze(l,()=>quiz([More.pairs(l)],{ title:"Pairs", done:nx })); }; return nx(); } const its=this.make(kind,this.n); if (!its.length) return toast(kind==="err"?"No mistakes yet. Go and make some! 🤌🏻":"Do a lesson first");
    its.forEach(x=>x.l&&loadPack("l"+String(x.l).padStart(2,"0")).catch(()=>{})); lessonShell(0,1,()=>go("gym")); const T=this.kinds.find(k=>k[0]===kind)[1];
    quiz(its,{ title:"Gym", reward:1, done:r=>{ earn(10); activity("Gym: "+T); save(); Sync.soon(); page(`<div class="stack"><p class="kick">Спортза́л</p><h1>${r.ok} / ${r.all}</h1><p>${r.ok/r.all>=.8?"Молоде́ц! Muscoli grammaticali.":"Good training. Muscles grow where it hurts."} +10 ${COIN_B}</p>${r.wrong.length?`<div class="card"><h3>Look again</h3>${r.wrong.slice(0,8).map(x=>`<div class="line">${latin(x.right)?"":sayBtn(x.full||x.right)}<p><span class="badt">${esc(x.given||"—")}</span> → <strong>${esc(x.right)}</strong></p></div>`).join("")}</div>`:""}<button class="btn wide" data-act="again">Once more · Ancora</button></div>`,{ again:()=>this.start(kind) }); foot("Enough for now · Basta",()=>go("home"),"","care"); } }); },
  /* говорим за диктором: фраза, запись, следующая */
  speak(){ const L=pick(this.sents(this.done()).filter(this.short),Math.round(this.n*.6)); let i=0; lessonShell(0,1,()=>go("gym"));
    const show=()=>{ Rec.kill(); if (i>=L.length) { earn(15); activity("Gym: speaking"); save(); Sync.soon(); toast(`${L.length} phrases aloud! +15 ${COIN_B}`,3500); return go("gym"); } const x=L[i];
      page(`<div class="stack"><p class="kick">Speak aloud · ${i+1} of ${L.length}</p><p class="phr" lang="ru">${tapWords(esc(x[0]))}</p><p class="soft">${tr(x[1])}</p><div class="row">${sayBtn(x[0],0,"big")}${slowBtn()}</div><div class="card stack"><div id="rec"></div>${SR?`<button class="btn" data-act="sr">${ICON.mic} Check pronunciation</button><div id="sr" aria-live="polite"></div>`:""}</div></div>`,{ slow:slowAct, sr:()=>checkSpeech(x[0],$("#sr")) }); if (i) backFn=()=>{ i--; show(); };
      recorder($("#rec"),()=>{}); say(x[0]); foot("Сказа́л, дальше · Detto, avanti",()=>{ i++; Care.maybe(show); },"","care"); }; show(); }
};
