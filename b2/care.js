/* Забота: еда, поза, отдых для глаз и слова от Даяны.
   Фразы можно менять и добавлять: каждая в кавычках, через запятую. */
window.LOVE = {
  day: [
    "B-level, Fedya. From here on, mistakes are called style.",
    "If you were a verb, you'd be perfective. Ce l'hai fatta, and it stays done.",
    "Today, one brave sentence with что́бы. Just one. Then tea.",
    "Кто́-нибудь must rest today. I suggest you.",
    "You read a participle yesterday and nobody died. Avanti!",
    "Feffe, did you eat? Not coffee. Food. With a fork.",
    "Fedya, five minutes today is enough. The neutrinos waited 13 billion years, they can wait for you.",
    "Io credo in te. Anche nel tuo genitivo plurale. 🤌🏻",
    "Your accent is charming. Keep it, just add the endings.",
    "Фёдор Анто́нович, вы молоде́ц. That's official, I even used the patronymic.",
    "If a case makes you sad, remember: Latin had them too and you survived.",
    "You study particles that nobody can see. You can handle a soft sign.",
    "Bevi un po' d'acqua. Then open the lesson.",
    "Every Russian you'll ever meet will be impressed. We don't expect anyone to learn this on purpose.",
    "With a big head come big vocabularies.",
    "Make mistakes loudly. Quiet mistakes don't help anyone.",
    "Come stai? If you're tired, just listen to a dialogue with your eyes closed."
  ],
  done: [
    "Молоде́ц! I'm proud of you. Now stand up and shake your arms.",
    "Bravissimo, Feffe! 🤌🏻 Tell me about it on our next call.",
    "One more lesson and one less excuse. Горжу́сь!",
    "Dostoevsky would have written this lesson in one night. You did it sober and on time.",
    "Grandma is ringing her bell in your honour."
  ],
  brk: [
    "Stand up, Fedya. Your spine is a column, not a question mark.",
    "Hai mangiato? If not, food first, Russian after.",
    "Water. A glass. Now. The cat is watching.",
    "Shoulders down. Jaw loose. Hands free, you'll need them to talk. 🤌🏻",
    "Look out of the window. That thing is called у́лица. You could go there.",
    "Are your feet warm? Grandma asks. It's not really a question."
  ],
  late: "Fedya, it's late. I know, the stars. But sleep is also science. Lesson tomorrow. Споко́йной но́чи!"
};
/* Русская поддержка с озвучкой */
window.CHEER = [
  ["Ты молоде́ц!","Well done! · Bravo!"],
  ["У тебя́ всё полу́чится.","You can do it. · Ce la farai."],
  ["Ка́ждое сло́во — э́то шаг.","Every word is a step. · Ogni parola è un passo."],
  ["Не торопи́сь, всё хорошо́.","Take your time, all is well. · Con calma, va tutto bene."],
  ["Больша́я голова́, большо́й тала́нт!","A big head, a big talent! · Testa grossa, gran talento!"],
  ["Оши́бки — э́то норма́льно.","Mistakes are normal. · Sbagliare è normale."],
  ["Мы о́чень тобо́й горди́мся.","We are very proud of you. · Siamo molto fieri di te."],
  ["Ты говори́шь всё лу́чше и лу́чше.","You speak better and better. · Parli sempre meglio."]
];
/* Итальянские аффирмации, голос итальянский */
window.AFFIRM = [
  ["Io non ho paura dei participi. Sono loro che dipendono da me.","I'm not afraid of participles. They depend on me."],
  ["Se fossi un verbo, sarei perfettivo.","If I were a verb, I'd be perfective."],
  ["Oggi non litigo con nessuno, tranne che con l'aspetto verbale.","Today I quarrel with no one, except verbal aspect."],
  ["La mia frase è lunga, ma io respiro e arrivo in fondo.","My sentence is long, but I breathe and reach the end."],
  ["Capisco l'ironia russa. Non rido, ma dentro brillo.","I understand Russian irony. I don't laugh, but inside I shine."],
  ["Anche il mio accento ha diritto alla felicità.","My accent, too, has a right to happiness."],
  ["Io sono calmo. Io sono forte. Io declino i sostantivi.","I am calm. I am strong. I decline nouns."],
  ["Il genitivo non mi fa paura. Sono io che faccio paura al genitivo.","The genitive doesn't scare me. I scare the genitive."],
  ["Oggi scelgo la gioia, il tofu e il caso prepositivo.","Today I choose joy, tofu and the prepositional case."],
  ["Sono vegano, sono italiano, e lo dirò a tutti in russo.","I am vegan, I am Italian, and I'll tell everyone in Russian."],
  ["La mia testa è grande perché ci stanno sei casi.","My head is big because six cases fit in it."],
  ["Io non gesticolo. Io coniugo con le mani.","I don't gesture. I conjugate with my hands."],
  ["I neutrini mi attraversano. I dubbi no.","Neutrinos pass through me. Doubts don't."],
  ["Merito amore, riposo e una nonna con il latte d'avena.","I deserve love, rest and a grandma with oat milk."],
  ["Ogni mio errore è solo un dialetto che non esiste ancora.","Every mistake of mine is just a dialect that doesn't exist yet."],
  ["Respiro. Lascio andare gli articoli. Non mi servono più.","I breathe. I let go of articles. I no longer need them."],
  ["Se Dostoevskij ha finito L'idiota a Firenze, io posso finire una lezione sul divano.","If Dostoevsky finished The Idiot in Florence, I can finish a lesson on the sofa."],
  ["Sono degno di pronunciare la lettera ы.","I am worthy of pronouncing the letter ы."],
  ["Non ho mangiato formaggio, eppure sono completo.","I have eaten no cheese, and yet I am whole."],
  ["Oggi bevo acqua, mangio seduto e parlo russo ad alta voce.","Today I drink water, eat sitting down and speak Russian out loud."]
];

const Care = {
  sec: 0,
  ofDay(a, sh=0){ const d = Math.floor((Date.now() - new Date().getTimezoneOffset()*60000)/864e5)+sh; return a[d % a.length]; },
  any: a => a[Math.random()*a.length|0],
  ding(f=520){ try { const c = this.ac ||= new (window.AudioContext||window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime; c.resume?.(); o.type="sine"; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.16,t+.06); g.gain.exponentialRampToValueAtTime(.0001,t+1.4); o.connect(g).connect(c.destination); o.start(t); o.stop(t+1.5); } catch(e){} },
  note: t => `<div class="love"><p>${esc(t)}</p><span>Dayana</span></div>`,
  aff(i){ const n=AFFIRM.length, k=((i??Math.floor(Date.now()/864e5))%n+n)%n, a=AFFIRM[k]; return `<div class="card aff" id="aff"><p class="kick">Affermazione del giorno 🤌🏻</p><div class="line">${sayBtn("it:"+a[0])}<p><span class="en" lang="it">${esc(a[0])}</span><br><span class="small soft">${esc(a[1])}</span></p></div><button class="link" data-act="aff" data-i="${k+1}">Ancora una</button></div>`; },

  /* Раз в день перед первым уроком: поел ли, удобно ли сидит */
  before(go){
    const t = today(); if (t.cozy) return go(); t.cozy = 1; save();
    const it = ["I have eaten (coffee doesn't count)","Ho bevuto un bicchiere d'acqua","I'm sitting comfortably, back supported","Feet warm, Grandma satisfied","Phone face down, except for this","Hands free, ready to talk 🤌🏻"];
    document.body.classList.add("inlesson");
    $("#chrome").innerHTML = ""; const late = new Date().getHours()>=23 || new Date().getHours()<5;
    page(`<div class="stack"><p class="kick">Before we start · Prima di cominciare</p><h1>Hai mangiato?</h1>${this.note(late?LOVE.late:"Fedya, check that you're all right. The lesson can wait, lunch can't.")}<div class="cozy">${it.map(x=>`<button class="opt" data-act="c" aria-pressed="false"><i>${ICON.check}</i>${x}</button>`).join("")}</div></div>`,
      { c(b){ const on = b.classList.toggle("ok"); b.setAttribute("aria-pressed",on); if ($$(".cozy .ok").length===it.length && !t.cozyAll) { t.cozyAll=1; earn(5); toast(`Perfetto! Grandma nods. +5 ${COIN_B}`); } } });
    foot("Пое́хали! · Andiamo!", go, "", "care");
  },
  long:false, turn:0,
  /* Виды пауз идут по очереди */
  BREAKS:[
    ["Let your eyes rest","Occhi",[["Look out of the window","Find the farthest thing you can see. A star counts double",20],["Blink slowly","As softly as a well-fed cat",10],["Close your eyes","Cover them with warm palms and breathe",20],["Open them slowly","Hello, world. Hello, Grandma",10]]],
    ["Move your body","Corpo",[["Stand up","Really. Grandma is watching",10],["Roll your shoulders","Five times back, five times forward",15],["Stretch up","Reach for a neutrino above your head",15],["Shake your arms","From the shoulder to the fingertips 🤌🏻",10],["Sip some water","A real sip",10]]],
    ["Warm up your mouth","Bocca",[["Smile wide, then say У","И — У — И — У, five times",15],["Roll your Р","Your superpower. Ррррр!",10],["Pull the tongue back: Ы","No one is listening. Except neutrinos",15],["Yawn on purpose","The best vocal exercise there is",10]]]
  ],
  /* Пауза между заданиями, никогда не посреди вопроса */
  maybe(go){
    if (!inLesson) return go();
    if (this.long) { this.long=false; this.sec=0; stopAll(); const out=()=>window.go("home");
      page(`<div class="stack"><p class="kick">Pausa</p><h1>${S.mins} minutes done! · Bravissimo!</h1><p>That was today's plan. Everything is saved, you can stop right here with a clear conscience.</p>${this.note(this.any(LOVE.brk))}<button class="btn wide" data-act="five">A 5-minute break, then more</button><button class="btn wide" data-act="on">Keep going · Continuo</button></div>`,{ five:()=>{ go(); this.pause(5); }, on:go });
      return void foot("Enough for today · Per oggi basta", out, "", "care"); }
    if (!S.brk || this.sec < S.brk*60) return go();
    this.sec = 0; stopAll(); const b=this.BREAKS[this.turn++ % this.BREAKS.length];
    page(`<div class="stack"><p class="kick">Pausa · ${b[1]}</p><h1>${b[0]}</h1><p>One minute. You don't need to look at the screen: a soft sound marks each step.</p>${this.note(this.any(LOVE.brk))}<button class="btn wide" data-act="p3">I need longer: 3 minutes</button></div>`,{ p3:()=>{ go(); this.pause(3); } });
    foot("One minute · Un minuto", () => this.steps(b[2],go), "", "care");
    $("#foot>div").insertAdjacentHTML("beforeend",'<button class="skip" id="later">Not now, да́льше</button>'); $("#later").onclick = go;
  },
  steps(st, go){
    let i = -1, left = 0, tm; const stop = () => clearInterval(tm);
    const next = () => { if (++i >= st.length) { stop(); this.ding(660); today().eyes=(today().eyes||0)+1; earn(5);
        page(`<div class="stack"><p class="kick">Pausa</p><h1>Thank you for looking after yourself</h1><p>+5 ${COIN_B}</p>${this.note(this.any(LOVE.brk))}</div>`); foot("Back to the lesson · Torniamo", go, "", "care"); return; }
      left = st[i][2]; this.ding(440+i*50); page(`<div class="stack eyes"><h1>${st[i][0]}</h1><p>${st[i][1]}</p><div class="ring" id="ring">${left}</div></div>`); foot("Enough, back to it", () => { stop(); go(); }, "", "care"); };
    next(); tm = setInterval(() => { if (!$("#ring")) return stop(); if (--left <= 0) next(); else $("#ring").textContent = left; }, 1000);
  },
  /* Кнопка паузы в шапке: вопрос остаётся на месте, таймеры стоят */
  pause(min){ if ($(".pause")) return; stopAll(); this.sec=0; const d=document.createElement("div"); d.className="pause"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label","Pause"); let tm;
    const end=()=>{ clearInterval(tm); d.remove(); $("#brk")?.focus({preventScroll:true}); }, run=m=>{ clearInterval(tm); let s=m*60; const t=()=>{ $("#ptime",d).textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; if (s--<=0) { clearInterval(tm); this.ding(660); $("#ptime",d).textContent="Ciao!"; } }; t(); tm=setInterval(t,1000); };
    d.innerHTML=`<div class="stack"><p class="kick">Pausa</p><h1>The lesson is waiting, no hurry</h1><div class="ring" id="ptime" style="font-size:2rem">∞</div><div class="chips" style="justify-content:center">${[1,3,5,10].map(m=>`<button class="chip" data-pm="${m}">${m} min</button>`).join("")}</div>${this.note(this.any(LOVE.brk))}<button class="btn main wide" id="pend">Back · Torno</button></div>`;
    document.body.append(d); d.addEventListener("click",e=>{ const b=e.target.closest("[data-pm]"); if (b) { $$("[data-pm]",d).forEach(x=>x.classList.toggle("on",x===b)); run(+b.dataset.pm); } }); $("#pend",d).onclick=end; $("#pend",d).focus(); if (min) run(min); }
};
