/* Комната и герои: объёмные рисунки слоями. Картинки лежат в img/, положение вещей — в imgmeta.js */
const IMG = window.LEVEL==="b" ? "../img/" : "img/", IV = "?v=9";
const pim = (n, cls="") => `<img src="${IMG}por/${n}.webp${IV}" alt="" loading="lazy" decoding="async" class="${cls}">`;
const Who = {
  /* имя, мужчина ли (для голоса) */
  L:{ cat:["Behemoth",1], gran:["Grandma",0], mysh:["Prince Myshkin",1], galina:["Galina",0], provod:["Lyudmila, the attendant",0], spitz:["The Spitz",1], nose:["The Nose",1], spider:["Professor Spider",1], lake:["Lake Baikal",1], oblom:["Oblomov",1], yaga:["Baba Yaga",0], domovoi:["The house spirit",1], korob:["Mrs Korobochka",0], raskol:["Raskolnikov",1], nastya:["Nastasya Filippovna",0], prof:["Professor Zvezdochotov",1], scope:["The telescope",1], donkey:["The donkey",1] },
  name:k=>Who.L[k]?.[0]||"", male:k=>!!Who.L[k]?.[1],
  img(k, m=3){ const f={ cat:()=>`cat_${m<2?1:3}_${S.wear||"n"}`, gran:()=>"gran_"+(m<2?"sad":m===2?"low":"smile"), mysh:()=>"mysh_"+(m<2?"sad":m===2?"low":"smile"), galina:()=>"rat", scope:()=>"scope_"+(m<2?1:3) }[k]; return k==="lake" ? `<img src="${IMG}bg/baikal.webp${IV}" alt="" loading="lazy">` : pim(f?f():k); }
};
const VIEWS = { white:1, day:1, sunset:1, snow:1, night:1, sea:1 };
const WALLS = { ochre:1, blue:1, mint:1, rose:1, deep:1, stripe:1, stars:1 };
const FLOORS = { oak:1, light:1, dark:1 };
const WIN = [11.2,10.4,28.8,43.4]; /* окно на картинке: слева, сверху, ширина, высота в процентах */
const lay = (n, cls="") => { const b=LAYB[n]; return b ? `<img src="${IMG}lay/${n}.webp${IV}" alt="" decoding="async" class="${cls}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%">` : ""; };
/* Куда нажимать: только сам герой, без ведра, тени и пустых углов. Точки в процентах комнаты */
const HIT = { gran:[[8,40],[21,40],[25,60],[25,99],[2,99],[2,60]], mysh:[[40,34],[50,34],[55,56],[53,87],[37,87],[35,62]], scope:[[52,38],[57,32],[86,72],[80,77],[76,74],[76,90],[61,90],[66,62]], cat:[[61,73],[76,73],[76,100],[60,100]] };
const hitOf = (id,b) => { const p=HIT[id]; return p ? `<i class="hit" style="clip-path:polygon(${p.map(([x,y])=>`${((x-b[0])/b[2]*100).toFixed(1)}% ${((y-b[1])/b[3]*100).toFixed(1)}%`).join(",")})"></i>` : '<i class="hit in"></i>'; };
/* lite — картинка для магазина, без нажатий; full — со всей командой; crop — показать одну вещь крупно */
function room({ own, set, lite=false, full=false, crop }={}){ own ||= lite&&!full ? [] : S.owned.filter(x=>!S.off.includes(x)); set ||= S.set; const o=n=>own.includes(n)?lay(n):"", M=k=>lite&&!full?3:Pals.mood(k), all=!lite||full, ok=(T,v,d)=>T[v]?v:d;
  const view=ok(VIEWS,set.view,"white"), wall=ok(WALLS,set.wall,"ochre"), floor=ok(FLOORS,set.floor,"oak"), chair=LAYB["chair_"+set.chair]?set.chair:"wine", face=m=>m<2?"sad":m===2?"low":"smile";
  const hot=(id,label,names)=>{ const spare={ gran:"gran_smile", mysh:"mysh_smile", cat:"cat_3_n", scope:"scope_3" }[id]; if (!LAYB[names[0]]) names=[spare]; if (lite) return lay(names[0]); const b=LAYB[names[0]]; return `<button class="hot" data-act="pal" data-k="${id}" aria-label="${label}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%">${names.map((n,i)=>`<img src="${IMG}lay/${n}.webp${IV}" alt="" class="${names.length>1?(i?"cry":"calm"):""}">`).join("")}${hitOf(id,b)}</button>`; };
  const h=`<div class="rin">${lay("floor_"+floor)}<img class="vw" src="${IMG}view/${view}.webp${IV}" alt="" style="left:${WIN[0]}%;top:${WIN[1]}%;width:${WIN[2]}%;height:${WIN[3]}%">${view==="snow"?`<span class="snow" aria-hidden="true" style="left:${WIN[0]}%;top:${WIN[1]}%;width:${WIN[2]}%;height:${WIN[3]}%">${[...Array(16)].map((_,i)=>`<i style="left:${(i*37)%100}%;--d:-${(i*1.3)%7}s;--s:${5+i%4}s"></i>`).join("")}</span>`:""}${lay("wall_"+wall)}${o("racer")}${lay("board")}${o("curtain")}${o("lights")}${o("web")}${o("clock")}${o("cactus")}${o("matr")}${o("shelf")}${o("globe")}${o("lamp")}${o("disco")}${o("rug")}${o("moka")}${o("samovar")}
  ${lay("chair_"+chair)}${all?`${hot("mysh","Prince Myshkin",["mysh_"+face(M("mysh"))])}${hot("gran","Grandma",["gran_"+face(M("gran"))])}${hot("scope","The telescope",lite||M("scope")<2?["scope_"+(M("scope")<2?1:3)]:["scope_3","scope_1"])}`:""}${o("detector")}${o("donkey")}${all?hot("cat","Behemoth the cat",[`cat_${M("cat")<2?1:3}_${S.wear||"n"}`]):""}${own.includes("galina")?hot("galina","Galina the mouse",["galina"]):""}${own.includes("disco")?'<span class="dots" aria-hidden="true">'+[...Array(12)].map((_,i)=>`<i style="left:${(i*41+7)%96}%;top:${(i*29+5)%84}%"></i>`).join("")+"</span>":""}</div>`;
  if (!crop) return `<div class="rm" ${lite?'aria-hidden="true"':'role="group" aria-label="The astrophysicist\'s office"'}>${h}</div>`;
  /* кадр вокруг вещи: слева, сверху, ширина в процентах комнаты */
  const [x,y,w]=crop, k=100/w; return `<div class="rm" aria-hidden="true"><div class="rcr" style="width:${100*k}%;left:${-x*k}%;top:${-y*k}%">${h}</div></div>`; }
/* кадр по положению слоя: вещь целиком и немного воздуха */
function frame(n, pad=1.35){ const b=LAYB[n]||[0,0,100,100], w=Math.min(100,Math.max(b[2],b[3],14)*pad), x=Math.max(0,Math.min(100-w,b[0]+b[2]/2-w/2)), y=Math.max(0,Math.min(100-w,b[1]+b[3]/2-w/2)); return [x,y,w]; }
/* сцена: место и герой */
const scene = (place, who, cls="") => `<div class="scene ${cls}"><img class="bgi" src="${IMG}bg/${place}.webp${IV}" alt="" loading="lazy">${who&&who!=="lake"?`<span class="act">${Who.img(who)}</span>`:""}</div>`;
