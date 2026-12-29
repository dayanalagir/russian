/* Новые виды заданий B1–B2: переделать фразу, текст с пропусками, пары, быстрые ответы, пересказ */
const More = {
  /* «переделай»: длинный ответ собираем из слов, короткий пишем или выбираем */
  item([ins,list],[q,a],j,l){ const n=plain(a).replace(/[?.!,:;«»…—]/g," ").trim().split(/\s+/).length, oth=[...new Set(list.map(x=>x[1]).filter(x=>!eq(x,a)))], b={ l:l.id, label:`${ins} — ${q}` };
    if (n>=4) return { ...b, k:"o", en:a, ru:q, ins };
    const free=/human|official|idiom|modern|Bookish|goodbye|Hide|opposite/.test(ins); /* где верных ответов много, даём выбор */
    if ((j%2 || free) && oth.length>1) return { ...b, k:"c", q, pre:ins, opts:[a,...pick(oth,2)], full:a };
    return { ...b, k:"t", ru:q, acc:[a], ins }; },
  drills(ls,n){ return ls.flatMap(l=>(l.dr||[]).flatMap(s=>pick(s[1],n).map((x,j)=>this.item(s,x,j,l)))); },
  pairs:l=>({ k:"m", pairs:l.pm, l:l.id, label:"Pairs" }),

  /* текст с пропусками: три варианта внизу, ошибку видно сразу */
  cloze(l,done){ const P=l.cz.p, gaps=P.filter(Array.isArray), got=[]; let at=0;
    const draw=()=>{ let g=-1; const cur=gaps[at]; page(`<div class="stack"><p class="kick">Fill the text · ${Math.min(at+1,gaps.length)} of ${gaps.length}</p><h1>The right word in the right place · La parola giusta</h1><p class="cz" lang="ru">${P.map(x=>{ if (!Array.isArray(x)) return tapWords(esc(x)); g++; return g<at?`<b class="${got[g]?"okt":"badt"}">${esc(x[0])}</b>`:`<i class="gap ${g===at?"now":""}">${g===at?"?":"…"}</i>`; }).join("")}</p>${cur?"":`<p><b>${got.filter(Boolean).length} of ${gaps.length}</b> right first time.</p><div class="row">${sayBtn(l.cz.f,0,"big")}<span class="soft">The whole text. Listen, then read it aloud together with the voice.</span></div>`}</div>`,
        { o(b){ const ok=eq(b.dataset.v,cur[0]); if (ok) earn(1); else mistake(l.id,More.ctx(P,at),b.dataset.v,cur[0],"c"); got.push(ok); at++; draw.keep=true; $$(".opts .opt").forEach(x=>{ x.disabled=true; if (eq(x.dataset.v,cur[0])) x.classList.add("ok"); }); if (!ok) b.classList.add("bad"); say(cur[0]); clearTimeout(More.tm); More.tm=setTimeout(()=>{ if ($(".cz")) draw(); },ok?450:1500); } });
      if (cur) { $("#foot").className="foot"; $("#foot").innerHTML=`<div><div class="opts row3">${shuffle(cur).map(o=>`<button class="opt" data-act="o" data-v="${esc(o)}" lang="ru">${esc(o)}</button>`).join("")}</div>${skipBtn()}</div>`; $(".gap.now")?.scrollIntoView({block:"center"}); } else foot("Да́льше · Next",()=>done(got.filter(Boolean).length,gaps.length)); };
    draw(); },
  ctx(P,at){ let g=-1; const i=P.findIndex(x=>Array.isArray(x)&&++g===at), t=x=>Array.isArray(x)?x[0]:x||""; return (t(P[i-1]).slice(-45)+" ___ "+t(P[i+1]).slice(0,30)).trim(); },

  /* быстрые ответы: ситуация, говоришь вслух, потом слушаешь образец */
  replies(list,done,kick="Quick replies"){ let i=0; const show=()=>{ Rec.kill(); if (i>=list.length) return done(); const [q,a]=list[i]; let open=false;
      const draw=()=>{ page(`<div class="stack"><p class="kick">${kick} · ${i+1} of ${list.length}</p><h1>What do you say? · Che cosa dici?</h1><p class="q">${tr(q)}</p>${open?`<div class="card stack"><p class="kick">One good answer</p><div class="line">${sayBtn(a)}<p><span class="en" lang="ru">${tapWords(esc(a))}</span></p></div>${slowBtn()}${SR?`<button class="btn" data-act="sr">${ICON.mic} Say it like this</button><div id="sr" aria-live="polite"></div>`:""}</div>`:""}<div class="card stack"><p class="soft" style="margin:0">${open?"Record it once more, your way.":"Say it aloud first. Any answer that works in real life is right."}</p><div id="rec"></div></div></div>`,{ slow:slowAct, sr:()=>checkSpeech(a,$("#sr")) }); recorder($("#rec"),()=>{});
        if (!open) foot("Show an answer · Una risposta",()=>{ Rec.kill(); open=true; draw(); say(a); }); else foot(i+1<list.length?"Сказа́л, дальше · Detto":"Гото́во · Done",()=>{ earn(3); i++; stopAll(); Care.maybe(show); }); if (i&&!open) backFn=()=>{ i--; show(); }; }; draw(); }; show(); },

  /* пересказ: опорные слова из текста урока */
  keys(l){ const W=new Set(l.words.map(w=>low(w[0]))), out=[]; l.txt.s.forEach(([t])=>{ const ws=(t.match(/[А-Яа-яЁё\u0301]+/g)||[]).filter(w=>plain(w).length>4), hit=ws.find(w=>W.has(low(w))||W.has(low(GLOSS[low(w)]?.[1]||""))), w=hit||ws.sort((a,b)=>plain(b).length-plain(a).length)[0]; if (w&&!out.some(x=>eq(low(x),low(w)))) out.push(w); }); return out.slice(0,7); },
  retell(l,done){ page(`<div class="stack"><p class="kick">Retell · Racconta</p><h1 lang="ru">${esc(l.txt.ttl)}</h1><p>Tell the story in your own words, five or six sentences. Lean on these words, in this order.</p><div class="chips">${this.keys(l).map(w=>`<button class="chip" data-say="${esc(w.toLowerCase())}">${ICON.play}${esc(w.toLowerCase())}</button>`).join("")}</div><details><summary>I've forgotten the text</summary><div>${l.txt.s.map(x=>`<div class="line">${sayBtn(x[0])}<p>${esc(x[0])}</p></div>`).join("")}</div></details><div class="card stack"><div id="rec"></div><p class="small soft" style="margin:0">Play it back. Would Grandma understand what happened?</p></div></div>`); let r=0; recorder($("#rec"),b=>{ if (b&&!r) { r=1; earn(5); toast(`+5 ${COIN_B}`); } }); foot("Рассказа́л, дальше · Raccontato",()=>{ Rec.kill(); done(); }); },

  /* шаги урока */
  sDrill(l,i){ quiz(this.drills([l],S.mins<=10?3:S.mins<=20?5:99),{ title:"Transform", done:()=>stepDone(l,i,8) }); },
  sCloze(l,i){ this.cloze(l,()=>quiz([this.pairs(l)],{ title:"Pairs", done:()=>stepDone(l,i,6) })); },
  sReply(l,i){ this.replies(l.rp,()=>this.retell(l,()=>stepDone(l,i,8))); }
};
