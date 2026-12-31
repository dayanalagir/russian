/* Настройки сайта: правьте текст в кавычках и числа. */
window.CONFIG = {
  student: "Фёдор Антонович",          // как сайт обращается к ученику
  studentEn: "Федя",
  nicks: ["Федя","Feffe","Фёдор Антонович Большеголовый","Fedya"],
  teacher: "Даяна",

  telegram: "hanzriguasha",             // ваш логин в Telegram без @

  github: { owner:"dayanalagir", progress:"russian-progress", login:"russian-login" },  // закрытое хранилище прогресса и открытое с зашифрованными входами

  /* Подарки для Феди: каждый приходит один раз, сообщением от вас. b — нейтрино, z — 🤌🏻. Новый подарок — новая строка с новым id. */
  gifts: [
    { id:"ny-2027", b:100, z:0, txt:"С Новым годом, Федя! 🎄 Ты отлично занимаешься, и я тобой горжусь. Это тебе на подарки в магазине.\n\nHappy New Year! You are making great progress and I am proud of you.\n\nBuon anno! Stai andando benissimo e sono fiera di te.\n\nДаяна" }
  ],

  goalPerWeek: 4,                       // сколько дней занятий в неделю считаем целью
  minutes: 20,                          // длина одного занятия
  testTimer: true,                      // время на тестах; false убирает таймер
  catchPerDay: 7,                       // сколько нейтрино можно поймать на главной за день

  /* Подарки за 🤌🏻. Это обещания от вас: оставьте только те, что готовы выполнить. */
  coupons: [
    { id:"card1",  z:1, name:"One card for the week", about:"Dayana draws one Lenormand card for you and explains it in simple Russian" },
    { id:"photo",  z:1, name:"Photo of the day", about:"A photo from Dayana's day and its story in three Russian sentences" },
    { id:"voice",  z:2, name:"Voice message with gossip", about:"A long one. In Russian, slowly, with pauses for you to say «правда?»" },
    { id:"songs",  z:2, name:"Five Russian songs", about:"A playlist made for you, with a note on why each one" },
    { id:"tarot",  z:3, name:"Tarot reading", about:"Ask one question. Dayana lays out three cards and reads them for you" },
    { id:"swear",  z:3, name:"One word that is not in the textbook", about:"The word, the context, and why Grandma must not hear it" },
    { id:"idiot",  z:3, name:"A page of The Idiot aloud", about:"Dayana records your favourite scene. For falling asleep or for crying" },
    { id:"ital",   z:3, name:"Role swap", about:"You are the teacher now: Dayana does her Italian homework for you" },
    { id:"post",   z:4, name:"A postcard from America", about:"A real paper one: stamp, handwriting, a few lines in Russian only for you" },
    { id:"letter", z:5, name:"A letter on paper", about:"A whole page in Russian, addressed to Фёдор Антонович Большеголовый" }
  ]
};
