/* CEFR Companion — Grammatika: Multilevel (B1–C1) uchun asosiy mavzular.
   Har mavzu: qoida (o'zbekcha), misollar, ko'p uchraydigan xato va 8 ta test.
   Test: [savol, [variantlar], to'g'ri javob indeksi, tushuntirish] */
window.CEFR_GRAMMAR = {
  groups: [
    { id: "zamon", name: "Zamonlar", items: ["pres", "past", "perf", "pastperf", "future", "usedto"] },
    { id: "gap", name: "Gap tuzilishi", items: ["cond1", "cond3", "passive", "reported", "relative", "questions"] },
    { id: "soz", name: "So'z va bog'lovchilar", items: ["articles", "quant", "compar", "modals", "gerund", "prep", "linkers", "wordform"] }
  ],
  t: {
    pres: {
      title: "Present Simple va Present Continuous", lvl: "B1",
      rule: [
        "<b>Present Simple</b> — odat, doimiy holat, umumiy haqiqat: <i>I work in a bank. Water boils at 100°C.</i>",
        "<b>Present Continuous</b> — hozir, shu davrda davom etayotgan yoki vaqtinchalik ish: <i>I'm working from home this week.</i>",
        "Signal so'zlar: <b>always, usually, every day</b> → Simple; <b>now, at the moment, currently, these days</b> → Continuous.",
        "Holat fe'llari (<b>know, like, want, believe, belong, need</b>) odatda Continuous'da ishlatilmaydi: <i>I know</i> (✗ I'm knowing)."
      ],
      ex: [["She usually walks to work, but today she's taking a taxi.", "U odatda ishga piyoda boradi, lekin bugun taksida ketyapti."], ["Prices are rising quickly these days.", "Shu kunlarda narxlar tez oshyapti."]],
      trap: "3-shaxs birlikda <b>-s</b> ni unutmang: <i>He work<b>s</b></i>, <i>She doesn't work</i> (✗ doesn't works).",
      q: [
        ["Look! It ___ outside.", ["snows", "is snowing", "snow"], 1, "«Look!» — hozir ko'z oldimizda bo'layotgan ish → Present Continuous."],
        ["My brother ___ in a hospital. He's a nurse.", ["works", "is working", "work"], 0, "Doimiy ish/kasb → Present Simple, 3-shaxs: works."],
        ["I ___ what you mean.", ["am understanding", "understand", "understands"], 1, "«Understand» — holat fe'li, Continuous'da ishlatilmaydi."],
        ["The train ___ at 7:15 every morning.", ["leaves", "is leaving", "leave"], 0, "Jadval bo'yicha takrorlanadigan ish → Present Simple."],
        ["We ___ for a new flat at the moment.", ["look", "are looking", "looks"], 1, "«At the moment» → Present Continuous."],
        ["___ she speak French?", ["Do", "Does", "Is"], 1, "3-shaxs birlik so'roq: Does + fe'l (s qo'shilmaydi)."],
        ["This bag ___ to my sister.", ["is belonging", "belongs", "belong"], 1, "«Belong» — holat fe'li → Present Simple."],
        ["More and more people ___ online these days.", ["shop", "are shopping", "shops"], 1, "«These days» — hozirgi davrdagi o'zgarib borayotgan holat → Continuous."]
      ]
    },
    past: {
      title: "Past Simple va Past Continuous", lvl: "B1",
      rule: [
        "<b>Past Simple</b> — o'tmishda tugagan ish (aniq vaqt bilan): <i>I visited Samarkand last year.</i>",
        "<b>Past Continuous</b> — o'tmishdagi ma'lum paytda davom etayotgan ish: <i>At 8 pm I was watching TV.</i>",
        "Birga: davom etayotgan ishni boshqa qisqa ish bo'ladi — <i>I <b>was cooking</b> when the phone <b>rang</b>.</i>",
        "<b>while</b> + Continuous, <b>when</b> + odatda Simple."
      ],
      ex: [["While we were walking in the park, it started to rain.", "Biz bog'da sayr qilayotganimizda yomg'ir yog'a boshladi."], ["He didn't call me yesterday.", "U kecha menga qo'ng'iroq qilmadi."]],
      trap: "«Did» dan keyin fe'lning 1-shakli: <i>Did you <b>go</b>?</i> (✗ Did you went?).",
      q: [
        ["I ___ my keys yesterday.", ["lose", "lost", "was losing"], 1, "Kecha sodir bo'lgan, tugagan ish → Past Simple."],
        ["She ___ a shower when the lights went out.", ["had", "was having", "has"], 1, "Davom etayotgan ishni boshqa ish bo'ldi → Past Continuous."],
        ["What ___ at 10 o'clock last night?", ["did you do", "were you doing", "you did"], 1, "O'tmishdagi aniq paytda davom etgan ish → Past Continuous."],
        ["We ___ to the cinema last weekend.", ["went", "were going", "have gone"], 0, "«Last weekend» — tugagan vaqt → Past Simple."],
        ["Did you ___ the news?", ["heard", "hear", "hearing"], 1, "Did + fe'lning 1-shakli."],
        ["While I ___ , I saw an old friend.", ["shopped", "was shopping", "am shopping"], 1, "«While» + Past Continuous."],
        ["When he arrived, we ___ dinner, so we invited him to join us.", ["had", "were having", "have"], 1, "U kelganda ovqatlanish davom etayotgan edi."],
        ["They ___ in London for five years before moving to Tashkent.", ["lived", "were living", "live"], 0, "Tugagan davr (5 yil) → Past Simple."]
      ]
    },
    perf: {
      title: "Present Perfect va Past Simple", lvl: "B1–B2",
      rule: [
        "<b>Present Perfect</b> (have/has + V3) — o'tmishdagi ish hozirga bog'liq; vaqt aytilmaydi: <i>I've lost my phone</i> (hozir telefonim yo'q).",
        "Tajriba: <i>Have you ever been to Bukhara?</i>",
        "Hozirgacha davom etayotgan holat: <b>for</b> (davomiylik) / <b>since</b> (boshlanish nuqtasi): <i>I've lived here for 3 years / since 2021.</i>",
        "Aniq o'tgan vaqt (<b>yesterday, in 2020, ago, last week</b>) bo'lsa → <b>Past Simple</b>.",
        "Signal: <b>already, yet, just, ever, never, so far, recently</b> → Present Perfect."
      ],
      ex: [["I have just finished my essay.", "Hozirgina inshoimni tugatdim."], ["She hasn't replied yet.", "U hali javob bermadi."]],
      trap: "<i>I have seen him <b>yesterday</b></i> ✗ → <i>I <b>saw</b> him yesterday</i> ✓.",
      q: [
        ["I ___ this film three times.", ["saw", "have seen", "see"], 1, "Tajriba, vaqt aytilmagan → Present Perfect."],
        ["She ___ to Paris in 2019.", ["has gone", "went", "has been"], 1, "«In 2019» — aniq o'tgan vaqt → Past Simple."],
        ["We have known each other ___ ten years.", ["since", "for", "ago"], 1, "Davomiylik (ten years) → for."],
        ["He has worked here ___ 2020.", ["for", "since", "from"], 1, "Boshlanish nuqtasi (2020) → since."],
        ["Have you finished your homework ___?", ["already", "yet", "just"], 1, "So'roq va inkor gap oxirida → yet."],
        ["I ___ my wallet. I can't find it anywhere.", ["lost", "have lost", "was losing"], 1, "Natija hozir muhim (topa olmayapman) → Present Perfect."],
        ["When ___ you start learning English?", ["have", "did", "do"], 1, "«When» — aniq vaqt so'raladi → Past Simple."],
        ["This is the best book I ___ read.", ["have ever", "ever", "did ever"], 0, "Superlative + I have ever + V3."]
      ]
    },
    pastperf: {
      title: "Past Perfect", lvl: "B2",
      rule: [
        "<b>had + V3</b> — o'tmishdagi boshqa ishdan <b>oldinroq</b> bo'lgan ish: <i>When I arrived, the film <b>had</b> already <b>started</b>.</i>",
        "Ko'pincha <b>by the time, before, after, already, when</b> bilan.",
        "Ikkala ish ketma-ket bo'lsa va tartib aniq bo'lsa, Past Simple ham yetarli: <i>I got up and had breakfast.</i>"
      ],
      ex: [["By the time we got to the station, the train had left.", "Biz vokzalga yetib borgunimizcha poyezd jo'nab ketgan edi."], ["She was nervous because she had never flown before.", "U hayajonda edi, chunki oldin hech uchmagan edi."]],
      trap: "Hozirgi vaqtga bog'langan bo'lsa Past Perfect emas, Present Perfect: <i>I <b>have</b> already <b>eaten</b></i>.",
      q: [
        ["When we arrived, the concert ___.", ["already started", "had already started", "has already started"], 1, "Biz kelishimizdan oldin boshlangan → Past Perfect."],
        ["I couldn't get in because I ___ my keys.", ["had forgotten", "have forgotten", "forget"], 0, "Kira olmaslikdan oldin unutgan → had forgotten."],
        ["By the time she called, I ___ to bed.", ["went", "had gone", "have gone"], 1, "«By the time» + oldingi ish → Past Perfect."],
        ["He told me he ___ the book before.", ["read", "had read", "has read"], 1, "Aytishdan oldingi tajriba → had read."],
        ["After they ___ dinner, they went for a walk.", ["had had", "have had", "has"], 0, "Avval kechki ovqat, keyin sayr → had had."],
        ["She ___ never seen snow until she moved to Canada.", ["has", "had", "was"], 1, "Ko'chishdan oldingi davr → had never seen."],
        ["The room was clean because someone ___ it.", ["cleaned", "had cleaned", "has cleaned"], 1, "Natija o'tmishda, sabab undan oldin → Past Perfect."],
        ["I ___ him before, so I didn't recognise him.", ["hadn't met", "haven't met", "didn't meet"], 0, "Tanimaslikdan oldingi holat → hadn't met."]
      ]
    },
    future: {
      title: "Kelasi zamon: will, going to, Present Continuous", lvl: "B1",
      rule: [
        "<b>will</b> — shu zahoti qilingan qaror, va'da, taxmin: <i>I'll help you. I think it will rain.</i>",
        "<b>be going to</b> — oldindan rejalashtirilgan niyat yoki aniq belgiga qarab bashorat: <i>Look at those clouds — it's going to rain.</i>",
        "<b>Present Continuous</b> — aniq kelishilgan reja (vaqt, joy bor): <i>I'm meeting Ali at 6.</i>",
        "Vaqt ergash gaplarida (<b>when, before, after, as soon as, until, if</b>) kelasi ma'no uchun Present Simple: <i>I'll call you when I <b>arrive</b>.</i>"
      ],
      ex: [["I'm going to study medicine next year.", "Kelasi yil tibbiyot o'qimoqchiman (reja)."], ["Don't worry, I'll lend you some money.", "Xavotir olmang, sizga qarz beraman (shu zahoti qaror)."]],
      trap: "<i>When I <b>will</b> finish…</i> ✗ → <i>When I <b>finish</b>…</i> ✓.",
      q: [
        ["The phone is ringing. — I ___ answer it.", ["'ll", "'m going to", "answer"], 0, "Shu zahoti qilingan qaror → will."],
        ["I ___ visit my grandparents this summer. I've already bought the tickets.", ["will", "am going to", "would"], 1, "Oldindan reja (chipta olingan) → going to."],
        ["Look at that car! It ___ crash!", ["will", "is going to", "crashes"], 1, "Ko'rinib turgan belgiga qarab bashorat → going to."],
        ["I'll phone you as soon as I ___ home.", ["will get", "get", "am getting"], 1, "«As soon as» dan keyin Present Simple."],
        ["We ___ dinner with the Smiths on Friday at 7.", ["have", "are having", "will have had"], 1, "Aniq kelishilgan uchrashuv → Present Continuous."],
        ["I think robots ___ many jobs in the future.", ["are doing", "will do", "do"], 1, "Shaxsiy fikr/taxmin (I think) → will."],
        ["Don't leave before I ___ back.", ["come", "will come", "am coming"], 0, "«Before» — vaqt ergash gapi → Present Simple."],
        ["Promise you ___ tell anyone!", ["won't", "aren't going", "don't"], 0, "Va'da → will (won't)."]
      ]
    },
    usedto: {
      title: "used to / be used to / get used to", lvl: "B2",
      rule: [
        "<b>used to + fe'l</b> — o'tmishdagi odat, hozir yo'q: <i>I used to play football</i> (endi o'ynamayman).",
        "<b>be used to + -ing / ot</b> — biror narsaga o'rgangan bo'lish: <i>I'm used to getting up early.</i>",
        "<b>get used to + -ing / ot</b> — o'rganib borish: <i>You'll soon get used to the climate.</i>",
        "Inkor/so'roq: <i>didn't use to, Did you use to…?</i>"
      ],
      ex: [["There used to be a cinema here.", "Bu yerda ilgari kinoteatr bo'lgan."], ["It took me months to get used to driving on the left.", "Chap tomondan haydashga o'rganishim uchun oylar kerak bo'ldi."]],
      trap: "<i>I'm used to <b>work</b> at night</i> ✗ → <i>I'm used to <b>working</b></i> ✓ (to — bu yerda predlog).",
      q: [
        ["When I was a child, I ___ climb trees.", ["used to", "was used to", "use to"], 0, "O'tmishdagi odat → used to + fe'l."],
        ["She's a nurse, so she's used to ___ at night.", ["work", "working", "worked"], 1, "be used to + -ing."],
        ["It's hard to ___ used to a new city.", ["be", "get", "use"], 1, "O'rganib borish jarayoni → get used to."],
        ["___ you use to have long hair?", ["Did", "Were", "Do"], 0, "So'roq: Did you use to…?"],
        ["I'm not used to ___ so much traffic.", ["see", "seeing", "saw"], 1, "be used to + -ing."],
        ["We ___ live in Namangan, but now we live in Tashkent.", ["were used to", "used to", "get used to"], 1, "O'tmishdagi, hozir yo'q holat → used to."],
        ["He didn't ___ like vegetables, but now he loves them.", ["used to", "use to", "using to"], 1, "Didn't dan keyin «use to» (d siz)."],
        ["After a few weeks, I got used to ___ in English.", ["think", "thinking", "thought"], 1, "get used to + -ing."]
      ]
    },
    cond1: {
      title: "Shart gaplar: 0, 1 va 2-tur", lvl: "B1–B2",
      rule: [
        "<b>0-tur</b> (umumiy haqiqat): If + Present, Present — <i>If you heat ice, it melts.</i>",
        "<b>1-tur</b> (real kelasi imkoniyat): If + Present, will + fe'l — <i>If it rains, we'll stay at home.</i>",
        "<b>2-tur</b> (hozirgi/kelasi xayoliy holat): If + Past, would + fe'l — <i>If I had more time, I would travel.</i>",
        "2-turda <b>were</b> barcha shaxslar uchun ishlatilishi mumkin: <i>If I were you, I'd apologise.</i>",
        "<b>unless</b> = if not: <i>You'll be late unless you hurry.</i>"
      ],
      ex: [["If you study every day, you will pass the exam.", "Har kuni o'qisangiz, imtihondan o'tasiz."], ["If I were rich, I would buy a house by the sea.", "Boy bo'lganimda, dengiz bo'yidan uy olardim."]],
      trap: "If qismida will ishlatilmaydi: <i>If it <b>will rain</b></i> ✗ → <i>If it <b>rains</b></i> ✓.",
      q: [
        ["If you ___ water to 100°C, it boils.", ["heat", "will heat", "heated"], 0, "Umumiy haqiqat → 0-tur: Present, Present."],
        ["If it ___ tomorrow, we'll cancel the picnic.", ["will rain", "rains", "rained"], 1, "1-tur: If + Present Simple."],
        ["If I had a car, I ___ you to the airport.", ["will drive", "would drive", "drive"], 1, "2-tur: If + Past, would + fe'l."],
        ["If I ___ you, I would take the job.", ["am", "were", "will be"], 1, "Maslahat: If I were you."],
        ["You won't pass ___ you work harder.", ["if", "unless", "when"], 1, "unless = if not."],
        ["What would you do if you ___ the lottery?", ["win", "won", "will win"], 1, "2-tur, xayoliy holat → Past."],
        ["If she ___ the bus, she'll be late.", ["misses", "missed", "will miss"], 0, "1-tur, real imkoniyat."],
        ["People ___ healthier if they ate less sugar.", ["will be", "would be", "are"], 1, "2-tur: would + fe'l."]
      ]
    },
    cond3: {
      title: "3-tur shart gap va «wish»", lvl: "B2–C1",
      rule: [
        "<b>3-tur</b> (o'tmish, o'zgartirib bo'lmaydi): If + had V3, would have V3 — <i>If I had studied, I would have passed.</i>",
        "<b>Aralash</b>: o'tmishdagi sabab, hozirgi natija — <i>If I had taken the job, I would be rich now.</i>",
        "<b>wish + Past</b> — hozirgi holatdan afsus: <i>I wish I lived closer.</i>",
        "<b>wish + had V3</b> — o'tmishdan afsus: <i>I wish I hadn't said that.</i>",
        "<b>wish + would</b> — boshqaning xatti-harakatidan norozilik: <i>I wish you would stop talking.</i>"
      ],
      ex: [["If we had left earlier, we wouldn't have missed the plane.", "Ertaroq chiqqanimizda, samolyotdan qolmagan bo'lardik."], ["I wish I knew the answer.", "Qaniydi javobni bilsam."]],
      trap: "If qismida would ishlatilmaydi: <i>If I <b>would have known</b></i> ✗ → <i>If I <b>had known</b></i> ✓.",
      q: [
        ["If I had known about the party, I ___.", ["would come", "would have come", "will come"], 1, "3-tur: would have + V3."],
        ["If she ___ harder, she would have passed.", ["studied", "had studied", "would study"], 1, "3-tur: If + had V3."],
        ["I wish I ___ taller.", ["am", "were", "will be"], 1, "Hozirgi holatdan afsus → wish + Past (were)."],
        ["I wish I ___ so much yesterday.", ["didn't eat", "hadn't eaten", "don't eat"], 1, "O'tmishdan afsus → wish + had V3."],
        ["If he had taken the medicine, he ___ better now.", ["would feel", "would have felt", "will feel"], 0, "Aralash: o'tmish sabab, hozirgi natija («now»)."],
        ["I wish you ___ making that noise!", ["stop", "would stop", "stopped"], 1, "Boshqaning xatti-harakatidan norozilik → wish + would."],
        ["We wouldn't have got lost if we ___ a map.", ["had had", "had", "would have"], 0, "3-tur: If + had V3 (had had)."],
        ["If only I ___ to her advice!", ["listened", "had listened", "would listen"], 1, "O'tmishdan afsus → had listened."]
      ]
    },
    passive: {
      title: "Majhul nisbat (Passive voice)", lvl: "B1–B2",
      rule: [
        "Tuzilishi: <b>be + V3</b>. Kim qilgani muhim bo'lmasa yoki noma'lum bo'lsa: <i>The bridge was built in 1990.</i>",
        "Zamon <b>be</b> orqali beriladi: is made, was made, has been made, will be made, is being made.",
        "Bajaruvchi kerak bo'lsa — <b>by</b>: <i>The book was written by Navoi.</i>",
        "Rasmiy yozuvda (Writing Task 2, hisobotlar) ko'p ishlatiladi: <i>It is believed that…, It has been suggested that…</i>"
      ],
      ex: [["English is spoken all over the world.", "Ingliz tilida butun dunyoda gaplashiladi."], ["The results will be announced next week.", "Natijalar kelasi hafta e'lon qilinadi."]],
      trap: "be ni tushirib qoldirmang: <i>The letter <b>sent</b> yesterday</i> ✗ → <i>The letter <b>was sent</b></i> ✓.",
      q: [
        ["This house ___ in 1950.", ["built", "was built", "is building"], 1, "O'tgan zamon passive: was + V3."],
        ["Rice ___ in many Asian countries.", ["grows", "is grown", "is growing"], 1, "Umumiy fakt, passive: is + V3."],
        ["The new hospital ___ next year.", ["will open", "will be opened", "is opened"], 1, "Kelasi zamon passive: will be + V3."],
        ["My car ___ at the moment, so I'm taking the bus.", ["is repaired", "is being repaired", "repairs"], 1, "Hozir davom etayotgan passive: is being + V3."],
        ["The Mona Lisa was painted ___ Leonardo da Vinci.", ["from", "by", "with"], 1, "Bajaruvchi → by."],
        ["Three people ___ in the accident.", ["injured", "were injured", "have injuring"], 1, "Passive: were + V3."],
        ["It ___ that the economy will grow next year.", ["expects", "is expected", "expected"], 1, "Rasmiy tuzilma: It is expected that…"],
        ["The documents have ___ to the office.", ["sent", "been sent", "being sent"], 1, "Present Perfect passive: have been + V3."]
      ]
    },
    reported: {
      title: "Ko'chirma gap (Reported speech)", lvl: "B2",
      rule: [
        "Zamon bir qadam orqaga suriladi: am/is → was, Present Simple → Past Simple, will → would, can → could, Past Simple → Past Perfect.",
        "Vaqt/joy so'zlari: today → that day, tomorrow → the next day, yesterday → the day before, here → there, now → then.",
        "<b>say</b> (kimgadir — to): <i>He said (to me) that…</i>; <b>tell</b> + kishi: <i>He told me that…</i>",
        "So'roq: so'z tartibi oddiy gapdagidek — <i>She asked where I lived</i> (✗ where did I live). Ha/yo'q so'roq → <b>if/whether</b>.",
        "Buyruq: <b>tell/ask + to + fe'l</b>: <i>He told me to wait.</i>"
      ],
      ex: [["«I'm tired,» she said. → She said (that) she was tired.", "U charchaganini aytdi."], ["«Do you like tea?» → He asked if I liked tea.", "U choy yoqtirish-yoqtirmasligimni so'radi."]],
      trap: "<i>He said me</i> ✗ → <i>He <b>told</b> me</i> yoki <i>He said <b>to</b> me</i> ✓.",
      q: [
        ["«I am busy,» he said. → He said he ___ busy.", ["is", "was", "has been"], 1, "am → was."],
        ["She ___ me that she would be late.", ["said", "told", "asked"], 1, "Kishi bilan → told me."],
        ["«Where do you live?» → He asked me where I ___.", ["lived", "do live", "did live"], 0, "Ko'chirma so'roqda so'z tartibi oddiy, zamon orqaga: lived."],
        ["«I will call you,» she said. → She said she ___ call me.", ["will", "would", "can"], 1, "will → would."],
        ["«Are you hungry?» → She asked ___ I was hungry.", ["that", "if", "what"], 1, "Ha/yo'q so'roq → if/whether."],
        ["«Close the door.» → He told me ___ the door.", ["close", "to close", "closing"], 1, "Buyruq → told + to + fe'l."],
        ["«I saw him yesterday.» → She said she had seen him ___.", ["yesterday", "the day before", "tomorrow"], 1, "yesterday → the day before."],
        ["«Don't touch it!» → She told us ___ it.", ["not touch", "not to touch", "to not touching"], 1, "Inkor buyruq → not to + fe'l."]
      ]
    },
    relative: {
      title: "Nisbiy ergash gaplar (who, which, that, whose, where)", lvl: "B1–B2",
      rule: [
        "<b>who</b> — odam; <b>which</b> — narsa/hayvon; <b>that</b> — ikkalasi (faqat aniqlovchi gapda).",
        "<b>whose</b> — egalik: <i>the man whose car was stolen</i>; <b>where</b> — joy; <b>when</b> — vaqt.",
        "Aniqlovchi (defining) — vergulsiz, ma'lumot zarur: <i>The book that I bought is great.</i>",
        "Qo'shimcha (non-defining) — vergul bilan, <b>that ishlatilmaydi</b>: <i>My father, who is a doctor, lives in Andijan.</i>",
        "Ob'ekt bo'lsa olmoshni tushirish mumkin: <i>The film (that) we watched…</i>"
      ],
      ex: [["The woman who lives next door is a teacher.", "Qo'shnimiz bo'lgan ayol o'qituvchi."], ["Tashkent, which is the capital, has over 3 million people.", "Poytaxt bo'lgan Toshkentda 3 milliondan ortiq aholi bor."]],
      trap: "Vergulli gapda that ✗: <i>My car, <b>that</b> is red…</i> → <i>My car, <b>which</b> is red…</i>",
      q: [
        ["The girl ___ won the prize is my cousin.", ["which", "who", "whose"], 1, "Odam → who."],
        ["This is the town ___ I was born.", ["which", "where", "who"], 1, "Joy → where."],
        ["I met a man ___ son plays for the national team.", ["who", "whose", "which"], 1, "Egalik → whose."],
        ["The laptop ___ I bought last week is already broken.", ["who", "which", "where"], 1, "Narsa → which/that."],
        ["My sister, ___ lives in Seoul, is coming to visit.", ["that", "who", "which"], 1, "Vergulli gap, odam → who (that emas)."],
        ["Do you remember the day ___ we first met?", ["when", "which", "where"], 0, "Vaqt → when."],
        ["Samarkand, ___ is famous for Registan, attracts many tourists.", ["that", "which", "where"], 1, "Vergulli gap, narsa → which."],
        ["Students ___ study regularly usually do well.", ["who", "which", "whose"], 0, "Odam → who."]
      ]
    },
    questions: {
      title: "Bilvosita savollar va question tag", lvl: "B1–B2",
      rule: [
        "<b>Bilvosita savol</b> (muloyim): Could you tell me / Do you know / I wonder + savol so'zi + <b>ega + fe'l</b>: <i>Could you tell me where the station <b>is</b>?</i>",
        "Ha/yo'q savollarda <b>if/whether</b>: <i>Do you know if the shop is open?</i>",
        "<b>Question tag</b>: tasdiq gap → inkor tag, inkor gap → tasdiq tag: <i>You're a student, aren't you? He doesn't smoke, does he?</i>",
        "Tag yordamchi fe'l bilan: <i>She lives here, <b>doesn't</b> she? They went home, <b>didn't</b> they?</i>",
        "Istisno: <i>I'm late, <b>aren't I</b>? Let's go, <b>shall we</b>?</i>"
      ],
      ex: [["Do you know what time the museum opens?", "Muzey soat nechada ochilishini bilasizmi?"], ["It's a lovely day, isn't it?", "Ajoyib kun, shunday emasmi?"]],
      trap: "<i>Can you tell me where <b>is the bank</b>?</i> ✗ → <i>where <b>the bank is</b>?</i> ✓.",
      q: [
        ["Could you tell me where the post office ___?", ["is", "it is", "is it"], 0, "Bilvosita savol: ega + fe'l (the post office is)."],
        ["I wonder what time ___.", ["does the film start", "the film starts", "starts the film"], 1, "Bilvosita savolda yordamchi do/does yo'q."],
        ["Do you know ___ she is married?", ["that", "if", "what"], 1, "Ha/yo'q ma'nosi → if/whether."],
        ["You're coming tomorrow, ___?", ["are you", "aren't you", "don't you"], 1, "Tasdiq gap → inkor tag (aren't you)."],
        ["She didn't call, ___?", ["didn't she", "did she", "does she"], 1, "Inkor gap → tasdiq tag (did she)."],
        ["I'm right, ___?", ["amn't I", "aren't I", "am not I"], 1, "Istisno: I'm…, aren't I?"],
        ["Let's have a break, ___?", ["shall we", "will we", "don't we"], 0, "Let's… → shall we?"],
        ["Can you tell me how much ___?", ["does this cost", "this costs", "costs this"], 1, "Bilvosita savol: this costs."]
      ]
    },
    articles: {
      title: "Artikllar: a / an / the / —", lvl: "B1",
      rule: [
        "<b>a/an</b> — birinchi marta tilga olingan, sanaladigan birlik ot: <i>I saw a dog.</i> (an — unli tovush oldidan: an hour, an umbrella; a university).",
        "<b>the</b> — ma'lum, aniq, yagona narsa yoki oldin aytilgan: <i>The dog was black. The sun, the internet.</i>",
        "Artiklsiz: umumiy ma'nodagi ko'plik va sanalmaydigan otlar — <i>Dogs are loyal. Water is important.</i>",
        "the: daryo, dengiz, okean, tog' tizmalari, ba'zi davlatlar (<i>the USA, the UK</i>), superlative (<i>the best</i>), tartib son (<i>the first</i>).",
        "Artiklsiz: ko'pchilik davlat va shaharlar (Uzbekistan, Tashkent), tillar, ovqatlar (have breakfast), go to school/work/bed."
      ],
      ex: [["She's an engineer at a big company.", "U katta kompaniyada muhandis."], ["The Amu Darya flows into the Aral Sea.", "Amudaryo Orol dengiziga quyiladi."]],
      trap: "Kasb oldida a/an kerak: <i>He is <b>a</b> doctor</i> (✗ He is doctor).",
      q: [
        ["My father is ___ engineer.", ["a", "an", "the"], 1, "Unli tovush (engineer) → an."],
        ["___ moon goes round the Earth.", ["A", "The", "—"], 1, "Yagona narsa → the."],
        ["I love ___ music.", ["the", "a", "—"], 2, "Umumiy ma'nodagi sanalmaydigan ot → artiklsiz."],
        ["She studies at ___ university in Samarkand.", ["a", "an", "the"], 0, "university «yu» tovushi bilan boshlanadi → a."],
        ["This is ___ best restaurant in town.", ["a", "the", "—"], 1, "Superlative → the."],
        ["He goes to ___ work by bus.", ["the", "a", "—"], 2, "go to work/school/bed → artiklsiz."],
        ["We visited ___ United Kingdom last year.", ["—", "the", "a"], 1, "the UK / the United Kingdom."],
        ["I bought a shirt and a jacket. ___ jacket was expensive.", ["A", "The", "—"], 1, "Oldin aytilgan narsa → the."]
      ]
    },
    quant: {
      title: "Miqdor so'zlari: much, many, a few, a little…", lvl: "B1",
      rule: [
        "<b>many / a few / few / fewer</b> — sanaladigan ko'plik: <i>many books, a few friends.</i>",
        "<b>much / a little / little / less</b> — sanalmaydigan: <i>much time, a little money.</i>",
        "<b>a lot of / lots of / some / any / enough</b> — ikkalasi bilan.",
        "<b>a few / a little</b> — oz, lekin yetarli (ijobiy); <b>few / little</b> — juda oz, deyarli yo'q (salbiy).",
        "Sanalmaydigan otlar: information, advice, news, furniture, equipment, money, research — ko'plik -s olmaydi."
      ],
      ex: [["There isn't much traffic today.", "Bugun tirbandlik ko'p emas."], ["Few people know the answer.", "Javobni juda kam odam biladi."]],
      trap: "<i>an advice, informations</i> ✗ → <i>a piece of advice, information</i> ✓.",
      q: [
        ["How ___ money do you need?", ["many", "much", "few"], 1, "money — sanalmaydigan → much."],
        ["There are ___ apples in the fridge.", ["a little", "a few", "much"], 1, "apples — sanaladigan ko'plik → a few."],
        ["Can you give me some ___?", ["advices", "advice", "an advice"], 1, "advice — sanalmaydigan, -s olmaydi."],
        ["I have ___ free time today, so let's meet.", ["a little", "a few", "few"], 0, "time — sanalmaydigan, ijobiy ma'no → a little."],
        ["Very ___ students passed — it was a hard test.", ["little", "few", "a few"], 1, "Sanaladigan, salbiy ma'no → few."],
        ["The news ___ good.", ["are", "is", "were"], 1, "news — birlikda ishlatiladi."],
        ["We need ___ chairs for the guests.", ["much", "more", "a little"], 1, "chairs — sanaladigan; more ikkalasiga ham mos."],
        ["People should eat ___ sugar.", ["fewer", "less", "many"], 1, "sugar — sanalmaydigan → less."]
      ]
    },
    compar: {
      title: "Qiyosiy va orttirma daraja", lvl: "B1",
      rule: [
        "Qisqa sifat: <b>-er / the -est</b> — cheap, cheaper, the cheapest; big, bigger, the biggest.",
        "Uzun sifat: <b>more / the most</b> — more expensive, the most expensive.",
        "Noto'g'ri: good–better–the best, bad–worse–the worst, far–further–the furthest.",
        "Taqqoslash: <b>than</b>; tenglik: <b>as … as</b>; farq darajasi: <b>much/far/a bit</b> + qiyosiy: <i>much cheaper</i>.",
        "<b>the … the …</b>: <i>The more you practise, the better you get.</i>"
      ],
      ex: [["Tashkent is much bigger than Khiva.", "Toshkent Xivadan ancha katta."], ["This exam is not as difficult as the last one.", "Bu imtihon oldingisidek qiyin emas."]],
      trap: "<i>more better, more cheaper</i> ✗ → <i>better, cheaper</i> ✓.",
      q: [
        ["My brother is ___ than me.", ["taller", "more tall", "tallest"], 0, "Qisqa sifat → -er."],
        ["This is the ___ film I've ever seen.", ["worse", "worst", "baddest"], 1, "bad → the worst."],
        ["Flying is ___ than going by train.", ["more expensive", "expensiver", "most expensive"], 0, "Uzun sifat → more."],
        ["She is as clever ___ her sister.", ["than", "as", "like"], 1, "as … as."],
        ["The ___ you sleep, the more tired you feel.", ["little", "less", "least"], 1, "the less …, the more …"],
        ["Today is ___ warmer than yesterday.", ["very", "much", "more"], 1, "Qiyosiy oldidan kuchaytirish → much."],
        ["Which is the ___ city in the world?", ["most big", "biggest", "bigger"], 1, "Orttirma: the biggest."],
        ["His English is ___ than mine.", ["more good", "better", "best"], 1, "good → better."]
      ]
    },
    modals: {
      title: "Modal fe'llar", lvl: "B1–B2",
      rule: [
        "<b>must</b> — kuchli majburiyat/ichki ishonch; <b>have to</b> — tashqi qoida: <i>I have to wear a uniform.</i>",
        "<b>mustn't</b> — taqiq; <b>don't have to</b> — shart emas: <i>You don't have to come</i> (xohlasangiz).",
        "<b>should / ought to</b> — maslahat. <b>can / could</b> — qobiliyat, ruxsat, iltimos.",
        "Ehtimol: <b>must</b> (ishonch ✓), <b>might/may/could</b> (balki), <b>can't</b> (bo'lishi mumkin emas).",
        "O'tmish haqida: <b>must have / might have / can't have / should have + V3</b>: <i>You should have told me.</i>"
      ],
      ex: [["You mustn't use your phone during the exam.", "Imtihon paytida telefondan foydalanish mumkin emas."], ["She's not answering — she might be asleep.", "Javob bermayapti — balki uxlayotgandir."]],
      trap: "Modal fe'ldan keyin <b>to</b> yo'q: <i>You must <b>to</b> go</i> ✗ (faqat have to, ought to).",
      q: [
        ["You ___ smoke here. It's forbidden.", ["don't have to", "mustn't", "needn't"], 1, "Taqiq → mustn't."],
        ["Tomorrow is Sunday, so I ___ get up early.", ["mustn't", "don't have to", "can't"], 1, "Shart emas → don't have to."],
        ["You look tired. You ___ go to bed.", ["should", "must to", "can't"], 0, "Maslahat → should."],
        ["He has been working all day. He ___ be exhausted.", ["can't", "must", "mustn't"], 1, "Mantiqiy ishonch → must."],
        ["That ___ be John — he's in London now.", ["must", "can't", "should"], 1, "Bo'lishi mumkin emas → can't."],
        ["I'm not sure, but she ___ come later.", ["might", "must", "has to"], 0, "Ehtimol → might."],
        ["You failed because you didn't study. You ___ harder.", ["should study", "should have studied", "must study"], 1, "O'tmishdagi afsus/tanqid → should have + V3."],
        ["When I was five, I ___ swim.", ["can", "could", "must"], 1, "O'tmishdagi qobiliyat → could."]
      ]
    },
    gerund: {
      title: "Gerund (-ing) va Infinitive (to + fe'l)", lvl: "B1–B2",
      rule: [
        "<b>-ing</b> dan keyin: enjoy, avoid, finish, mind, suggest, consider, keep, practise, can't stand; hamda <b>predloglardan keyin</b>: interested in learning.",
        "<b>to + fe'l</b> dan keyin: want, decide, hope, plan, agree, refuse, promise, afford, manage, would like.",
        "Ma'no o'zgaradi: <i>stop smoking</i> (chekishni tashlash) / <i>stop to smoke</i> (chekish uchun to'xtash); <i>remember to lock</i> (qulflashni unutmaslik) / <i>remember locking</i> (qulflaganim yodimda).",
        "Gerund ega bo'lishi mumkin: <i>Swimming is good for you.</i>",
        "make/let + fe'l (to siz): <i>She made me laugh.</i>"
      ],
      ex: [["I enjoy reading historical novels.", "Tarixiy romanlar o'qishni yoqtiraman."], ["We decided to postpone the meeting.", "Yig'ilishni keyinga qoldirishga qaror qildik."]],
      trap: "<i>I'm looking forward to <b>see</b> you</i> ✗ → <i>to <b>seeing</b> you</i> ✓ (to — predlog).",
      q: [
        ["I enjoy ___ to music.", ["listen", "to listen", "listening"], 2, "enjoy + -ing."],
        ["She decided ___ abroad.", ["studying", "to study", "study"], 1, "decide + to + fe'l."],
        ["He's interested in ___ a new language.", ["learn", "learning", "to learn"], 1, "Predlogdan keyin -ing."],
        ["Remember ___ the door when you leave.", ["locking", "to lock", "lock"], 1, "Kelajakdagi vazifani unutmaslik → remember to."],
        ["I'm looking forward to ___ from you.", ["hear", "hearing", "to hear"], 1, "look forward to + -ing."],
        ["My parents let me ___ late on Fridays.", ["stay", "to stay", "staying"], 0, "let + fe'l (to siz)."],
        ["Would you mind ___ the window?", ["open", "opening", "to open"], 1, "mind + -ing."],
        ["We can't afford ___ a new car.", ["buying", "to buy", "buy"], 1, "afford + to + fe'l."]
      ]
    },
    prep: {
      title: "Predloglar: in, on, at", lvl: "B1",
      rule: [
        "<b>Vaqt</b>: <b>at</b> — soat, aniq payt (at 5 pm, at night, at the weekend); <b>on</b> — kun, sana (on Monday, on 5 May); <b>in</b> — oy, yil, fasl, kun qismi (in June, in 2025, in the morning).",
        "<b>Joy</b>: <b>at</b> — nuqta (at the bus stop, at school); <b>on</b> — sirt (on the wall, on the table); <b>in</b> — ichida (in the room, in Tashkent).",
        "Muhim birikmalar: interested <b>in</b>, good <b>at</b>, depend <b>on</b>, afraid <b>of</b>, responsible <b>for</b>, different <b>from</b>, arrive <b>in</b> (shahar) / <b>at</b> (bino)."
      ],
      ex: [["The lesson starts at 9 on Monday.", "Dars dushanba kuni soat 9 da boshlanadi."], ["She is good at maths but bad at drawing.", "U matematikani yaxshi biladi, lekin rasm chizishga no'noq."]],
      trap: "<i>in Monday, on the morning</i> ✗ → <i>on Monday, in the morning</i> ✓ (lekin <i>on Monday morning</i>).",
      q: [
        ["I was born ___ 2005.", ["on", "in", "at"], 1, "Yil → in."],
        ["See you ___ Friday!", ["in", "on", "at"], 1, "Hafta kuni → on."],
        ["The meeting is ___ 3 o'clock.", ["at", "on", "in"], 0, "Soat → at."],
        ["There's a picture ___ the wall.", ["in", "on", "at"], 1, "Sirt → on."],
        ["We arrived ___ Tashkent late at night.", ["at", "in", "to"], 1, "Shahar → arrive in."],
        ["She's very good ___ languages.", ["in", "at", "on"], 1, "good at."],
        ["It depends ___ the weather.", ["of", "on", "from"], 1, "depend on."],
        ["I usually read ___ night.", ["in", "at", "on"], 1, "at night (lekin in the evening)."]
      ]
    },
    linkers: {
      title: "Bog'lovchilar (Writing uchun muhim)", lvl: "B2",
      rule: [
        "<b>Qarama-qarshilik</b>: although/though/even though + gap; <b>despite / in spite of + ot yoki -ing</b>; however (gap boshida, verguldan keyin); whereas/while (taqqoslash).",
        "<b>Sabab</b>: because + gap; <b>because of / due to + ot</b>; since/as.",
        "<b>Natija</b>: so, therefore, as a result, consequently.",
        "<b>Qo'shimcha</b>: moreover, furthermore, in addition, besides; <b>misol</b>: for example, for instance, such as.",
        "<b>Maqsad</b>: to / in order to + fe'l; so that + gap."
      ],
      ex: [["Despite the rain, we went out.", "Yomg'irga qaramay, tashqariga chiqdik."], ["Online learning is flexible. However, it requires discipline.", "Onlayn ta'lim moslashuvchan. Biroq u intizom talab qiladi."]],
      trap: "<i>Despite <b>it was</b> cold</i> ✗ → <i>Despite <b>the cold</b></i> yoki <i><b>Although</b> it was cold</i> ✓.",
      q: [
        ["___ it was late, she continued working.", ["Despite", "Although", "However"], 1, "Ortidan to'liq gap → although."],
        ["___ the traffic, we arrived on time.", ["Although", "In spite of", "Because"], 1, "Ortidan ot → in spite of / despite."],
        ["The flight was cancelled ___ bad weather.", ["because", "due to", "so"], 1, "Ortidan ot → due to / because of."],
        ["He didn't study. ___, he failed the exam.", ["However", "As a result", "Although"], 1, "Natija → as a result."],
        ["Cities are noisy, ___ villages are quiet.", ["whereas", "despite", "so that"], 0, "Ikki narsani taqqoslash → whereas."],
        ["Sport is good for health. ___, it helps reduce stress.", ["However", "Moreover", "Despite"], 1, "Qo'shimcha fikr → moreover."],
        ["She saved money ___ buy a laptop.", ["in order to", "so that", "because"], 0, "Maqsad + fe'l → in order to."],
        ["Public transport is cheap. ___, many people prefer cars.", ["Therefore", "However", "Furthermore"], 1, "Qarama-qarshi fikr → however."]
      ]
    },
    wordform: {
      title: "So'z yasalishi (Reading Part 1 va 5 uchun)", lvl: "B2",
      rule: [
        "Bo'shliqqa qaysi <b>so'z turkumi</b> kerakligini aniqlang: artikl/sifatdan keyin → <b>ot</b>; ot oldida → <b>sifat</b>; fe'lni izohlasa → <b>ravish</b>.",
        "Ot yasovchilar: <b>-tion, -ment, -ness, -ity, -ance/-ence, -er/-or</b> (decide → decision, happy → happiness).",
        "Sifat yasovchilar: <b>-ful, -less, -ous, -al, -ive, -able, -ic</b> (danger → dangerous, use → useful/useless).",
        "Ravish: sifat + <b>-ly</b> (careful → carefully). Fe'l: <b>-ise/-ize, -en</b> (modern → modernise, wide → widen).",
        "Inkor old qo'shimchalar: <b>un-, in-, im-, ir-, il-, dis-</b> (possible → impossible, agree → disagree)."
      ],
      ex: [["The decision was made carefully.", "Qaror ehtiyotkorlik bilan qabul qilindi (decide → decision, careful → carefully)."], ["It was an unforgettable experience.", "Bu unutilmas tajriba edi."]],
      trap: "Bo'shliq oldida <b>the/a/his</b> bo'lsa, deyarli doim <b>ot</b> kerak: <i>the (important) → the importance</i>.",
      q: [
        ["The ___ of the new bridge took two years. (CONSTRUCT)", ["constructive", "construction", "constructed"], 1, "the + … + of → ot: construction."],
        ["She spoke very ___ about her plans. (CONFIDENT)", ["confident", "confidence", "confidently"], 2, "Fe'lni (spoke) izohlaydi → ravish."],
        ["Smoking is ___ to your health. (HARM)", ["harmful", "harmless", "harmfully"], 0, "is + sifat, salbiy ma'no → harmful."],
        ["It's ___ to finish this in one day. (POSSIBLE)", ["possibly", "impossible", "possibility"], 1, "Ma'no: bir kunda tugatib bo'lmaydi → impossible."],
        ["Their ___ lasted for 30 years. (FRIEND)", ["friendly", "friendship", "friendless"], 1, "Their + ot → friendship."],
        ["We need to ___ the road. (WIDE)", ["widen", "width", "widely"], 0, "to + fe'l → widen."],
        ["He was very ___ for his rude words. (APOLOGY)", ["apologise", "apologetic", "apologetically"], 1, "was + sifat → apologetic."],
        ["The ___ of the city has grown rapidly. (POPULATE)", ["popular", "population", "populate"], 1, "The + … + of → ot: population."]
      ]
    }
  }
};
