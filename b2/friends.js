/* Команда кабинета: бабушка, князь Мышкин, кот Бегемот и телескоп.
   Фразы можно менять: каждая в кавычках, через запятую. ok — всё хорошо, low — скучает, sad — грустит, give — после заботы. */
window.PALS = {
  gran: { names:["Grandma","La nonna","Ба́бушка"], who:"gives oat milk", need:"oats", stock:"Oats", act:"Milk Grandma", en:["Фе́дя, ты ел?","Fedya, have you eaten? · Fedya, hai mangiato?"],
    ok:["Moo! The bucket is full and so is my heart.","I am a hundred years old and I feel twenty-five. It's the oats.","You look thin. No, don't argue. Everyone who argues looks thin.","Nonna approves. Put on your socks."],
    low:["The udder of kindness is running low. A lesson, and we milk again.","I rang my little bell. Nobody came. I rang it louder.","No oats, no milk. It's not cruelty, it's agriculture."],
    sad:["I'm not offended. I'm just sitting here in the dark. With my bell.","Come and sit with me for five minutes. I've kept the porridge warm."],
    give:["Му-у! Fresh oat milk, still warm! No cow was involved.","Ecco il latte d'avena! Piano, non tutto insieme! 🤌🏻","One litre! A new record for my age!"] },
  mysh: { names:["Prince Myshkin","Князь Мы́шкин","Il principe"], who:"kind, slightly cold", need:"tea", stock:"Tea", act:"Pour some tea", en:["Я ужа́сно люблю́ осло́в.","I am terribly fond of donkeys. · Amo terribilmente gli asini."],
    ok:["You conjugate so sincerely. I am deeply moved.","I told a stranger on the train about you. He cried a little.","Mistakes don't frighten me. I have made all of them in society.","I was just thinking about a donkey in Basel. You have the same good ears."],
    low:["I'm quite all right. My cloak is thin, but my thoughts are warm.","If it isn't too much trouble, a little tea. Only if there is a lesson anyway."],
    sad:["I have been looking out of the window. The Neva is grey today. Will you come?","I am not reproaching you. I couldn't, even if I tried."],
    give:["Tea! How good people are, really!","Thank you. Now I shall be happy for three days at least."] },
  cat: { names:["Behemoth","Бегемо́т","Il gatto"], who:"vegan since Tuesday", need:"hummus", stock:"Hummus", act:"Serve hummus", en:["Я вега́н, но я об э́том не говорю́. Почти́.","I'm vegan, but I don't talk about it. Almost. · Sono vegano, ma non ne parlo. Quasi."],
    ok:["How do you know a cat is vegan? Don't worry, he'll tell you.","I looked at a sausage today. We both looked away.","I let the mouse go. We discussed ethics. Her name is Galina.","I am not fat. I am a gravitational anomaly."],
    low:["The bowl contains a vacuum. An excellent vacuum. Still a vacuum.","I am one skipped lesson away from cheese. Think about it.","A chickpea. My kingdom for a chickpea."],
    sad:["I have written my will. You get the bowl.","Even the black hole at the centre of the galaxy is better fed."],
    give:["Hummus! At last, a civilised household!","Mmm. Tastes like moral superiority. 🤌🏻","I shall mention you in my memoirs. Favourably."] },
  scope: { names:["The telescope"], who:"", en:["Я скуча́ю по тебе́!","I miss you! · Mi manchi!"],
    ok:["Boo-hoo! Everyone looks through me and nobody looks at me! Sit down!","Sixty billion neutrinos per second pass through every square centimetre of me, and I still feel empty.","I can see Andromeda. I can't see you studying.","My lens is wet. It's not dew."],
    sad:["You were gone so long that a star moved. Sit down, one word is enough to start.","I kept your chair free. The cat sat on it, but spiritually it is free."] }
};
const Pals = {
  keys:["gran","mysh","cat"], RU:{ oats:["oats","a portion of oats"], tea:["tea","a portion of tea"], hummus:["hummus","a portion of hummus"] },
  /* Полный запас тает за 10 дней, один урок восполняет половину */
  st(k){ S.pals ||= {}; return S.pals[k] ||= { v:50, t:Date.now() }; },
  level(k){ const p = this.st(k); return Math.max(0, Math.min(100, p.v - Math.max(0, Date.now()-p.t)/864e5*10)); },
  mood(k){ if (k==="scope") return this.away()>3 && !Shop.resting() ? 1 : 3; const v = this.level(k); return v>=60 ? 3 : v>=25 ? 2 : v>0 ? 1 : 0; },
  away(){ const d = Object.keys(S.days).filter(x=>S.days[x].act?.length).sort().at(-1); return d ? Math.round((new Date(dayKey())-new Date(d))/864e5) : 0; },
  word(k){ const m = this.mood(k); return { gran:["out of milk, rings sadly","misses you","milk is running low","happy as a cow"], mysh:["cold but forgiving","a little sad","would love some tea","warm and touched"], cat:["thinking about cheese","dramatically hungry","peckish","round and smug"] }[k][m]; },
  name(k){ return Care.ofDay(PALS[k].names); },
  line(k){ if (k==="galina") return ""; const m = this.mood(k), p = PALS[k]; return Care.any(m===3 ? p.ok : m===2 ? p.low : p.sad); },
  worst(){ return [...this.keys].sort((a,b)=>this.level(a)-this.level(b))[0]; },
  gain(){ for (const n of ["oats","tea","hummus"]) S.sup[n]++; save(); },
  /* Порции дают только уроки. Когда курс пройден целиком, раз в день порцию даёт повторение */
  small(){ const t = today(); if (nextLesson() || t.sup) return ""; t.sup = 1; const k = this.worst(), n = PALS[k].need; S.sup[n]++; save(); return `And ${this.RU[n][1]}: ${this.name(k)} is waiting`; },
  feed(k){ const n = PALS[k].need, p = this.st(k);
    if (S.sup[n]<1) return { no:1, t:`${PALS[k].stock}: none left. Do a lesson and a new portion appears.` };
    if (this.level(k)>90) return { no:1, t:"Basta, basta! I'm full. Let's keep it for later. 🤌🏻" };
    S.sup[n]--; p.v = Math.min(100, this.level(k)+50); p.t = Math.max(Date.now(),p.t); if (k==="gran") S.milk = (S.milk||0)+1; save(); return { t:Care.any(PALS[k].give) }; },
  pic(k){ return Who.img(k, k==="galina"?3:this.mood(k)); },
  meter(k){ const v = Math.round(this.level(k)); return `<div class="meter" role="img" aria-label="Level ${v}%"><b class="m${this.mood(k)}" style="width:${Math.max(4,v)}%"></b></div>`; },
  strip(){ const can = this.keys.some(k=>S.sup[PALS[k].need]>0 && this.level(k)<=90);
    return `<button class="card pals" data-tab="cab"><b>${can?"Time to milk Grandma and feed the team 🤌🏻":"The team is waiting for a new lesson"}</b><span class="palrow">${this.keys.map(k=>`<span><i class="pic">${this.pic(k)}</i>${this.meter(k)}<span class="small">${esc(PALS[k].names[0])}</span></span>`).join("")}</span></button>`; },
  cards(){ return `<div class="palcards">${this.keys.map(k=>`<div class="palcard"><i class="pic">${this.pic(k)}</i><div><b>${esc(this.name(k))}</b> <span class="small soft">${esc(this.word(k))}</span>${this.meter(k)}</div>${S.sup[PALS[k].need]?`<button class="btn main" data-act="feed" data-k="${k}">${PALS[k].act}<span class="cnt">${S.sup[PALS[k].need]}</span></button>`:`<button class="btn" data-act="sit">${nextLesson()?"Needs a lesson":"To review"}</button>`}</div>`).join("")}${S.milk?`<p class="small soft" style="margin:.6rem 0 0">Oat milk collected from Grandma: ${S.milk} ${plural(S.milk,"litre","litres")}. No cows harmed.</p>`:""}</div>`; },
  /* Мышь Галина говорит примерами из уже пройденных уроков */
  parrot(){ const ls=LESSONS.filter(l=>lesDone(l.id)), w=Care.any((ls.length?ls:[LESSONS[0]]).flatMap(l=>l.words)); return { en:[w[3],w[4]] }; },
  talk(k, text){ const g=k==="galina", p = g?this.parrot():PALS[k]; if (g) say(p.en[0]);
    return `<i class="pic">${this.pic(k)}</i><div><b>${g?"Galina the mouse":esc(this.name(k))}</b><p>${g?"Squeak! Repeat after me.":esc(text)}</p><div class="row">${sayBtn(p.en[0])}<span><b lang="ru">${esc(p.en[0])}</b>${tr(p.en[1])}</span></div>${k==="scope"?'<button class="btn main" data-act="sit">Sit down and begin · Siediti</button>':""}</div>`; }
};
