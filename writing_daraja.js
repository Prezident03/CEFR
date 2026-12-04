/* CEFR Companion — Writing: bitta topshiriq, uch daraja (B1 / B2 / C1).
   Sahifalar: #/writing/daraja (ro'yxat), #/writing/daraja/<id> (namuna).
   Har darajada: matn, shu darajaga xos belgilar (o'zbekcha) va matnda belgilanadigan iboralar (hl). */
(function () {
  "use strict";

  var CRIT = [
    ["Topshiriq", "Barcha savollarga javob bor, lekin qisqa va oddiy", "To'liq javob, fikr aniq va izchil", "To'liq, chuqur, nozik jihatlar ham hisobga olingan"],
    ["Tuzilish", "Firstly, Secondly, However, In conclusion", "As a result, Admittedly, which means…, While…", "By contrast, Equally significant, On balance, Ultimately"],
    ["Lug'at", "Kundalik so'zlar, takrorlanadi (good, very, learn)", "Akademik so'zlar va kollokatsiyalar (acquire, outweigh)", "Idioma, aniq kollokatsiya, nozik ma'no (foster, a stone's throw)"],
    ["Grammatika", "Sodda gaplar, Present/Past, can/will", "Murakkab gaplar, passive, shart gaplar", "Xilma-xil tuzilmalar: Having done…, not only… but also, provided that"]
  ];

  var T = [
    {
      id: "shikoyat", task: "Task 1 · Rasmiy xat", kind: "Shikoyat xati",
      prompt: "You bought a coffee machine from an online shop. It stopped working after two weeks. Write a letter to the shop manager. In your letter:\n• describe what you bought and when\n• explain the problem\n• say what you want the shop to do",
      lv: {
        B1: {
          text: "Dear Sir or Madam,\n\nI am writing to complain about a coffee machine which I bought from your online shop on 3 March. It was a red Bella coffee machine and it cost 900,000 sums.\n\nAt first the machine worked well, but after two weeks it stopped working. When I press the button, nothing happens and the light does not come on. I read the instructions again and I tried a different socket, but it still does not work. I was very disappointed because it was a present for my mother's birthday. She was very sad too, and I had to buy her another present.\n\nI would like you to give me a new machine or give me my money back. I can send the machine back to you, but I do not want to pay for the delivery.\n\nI hope you will answer me soon. You can call me on 90 123 45 67 or write to me by email.\n\nYours faithfully,\nAziz Karimov",
          notes: ["Uchala savolga javob bor — B1 uchun asosiy shart bajarilgan.", "Gaplar sodda, bog'lovchilar oddiy: and, but, because.", "Lug'at kundalik va takrorlanadi: «give me» ikki marta, «very disappointed».", "Rasmiy boshlanish va tugash to'g'ri (Dear Sir or Madam … Yours faithfully)."],
          hl: ["I am writing to complain about", "I would like you to", "I hope you will answer me soon"]
        },
        B2: {
          text: "Dear Sir or Madam,\n\nI am writing to express my dissatisfaction with a coffee machine I purchased from your website on 3 March. The model, a Bella 300 in red, was intended as a birthday present for my mother.\n\nUnfortunately, the machine stopped working only two weeks after it was delivered. When the power button is pressed, nothing happens at all, and the indicator light does not come on. I have carefully followed the instructions in the manual and tried several different sockets, so I am confident that the fault lies with the machine itself rather than with the way it has been used.\n\nGiven that the product is still under guarantee, I would be grateful if you could either replace it with a new one or provide a full refund. I would also expect your company to cover the cost of returning the faulty item.\n\nI look forward to hearing from you at your earliest convenience.\n\nYours faithfully,\nAziz Karimov",
          notes: ["Rasmiy iboralar tabiiy ishlatilgan: «express my dissatisfaction», «I would be grateful if you could».", "Passive va murakkab gaplar bor: «When the power button is pressed», «so I am confident that…».", "Talab mantiqiy asoslangan: «Given that the product is still under guarantee».", "B1 dagi «give me my money back» o'rniga aniqroq «provide a full refund»."],
          hl: ["express my dissatisfaction with", "Unfortunately", "I am confident that", "Given that", "I would be grateful if you could", "either", "I look forward to hearing from you at your earliest convenience"]
        },
        C1: {
          text: "Dear Sir or Madam,\n\nI am writing to draw your attention to a serious problem with a Bella 300 coffee machine which I ordered from your online store on 3 March, and which was meant to be a birthday gift for my mother.\n\nRegrettably, barely a fortnight after delivery, the machine ceased to function entirely: pressing the power button produces no response whatsoever, and the indicator light remains off. Having followed the manual meticulously and ruled out the possibility of a faulty socket, I can only conclude that the appliance was defective from the outset. Needless to say, it was rather embarrassing to present my mother with a gift that broke down so quickly.\n\nIn view of the fact that the machine is still covered by its two-year guarantee, I would appreciate it if you could arrange either a replacement or a full refund. Since the fault is clearly not of my making, I trust that any return postage will be at your expense.\n\nI look forward to a prompt resolution of this matter.\n\nYours faithfully,\nAziz Karimov",
          notes: ["Yuqori darajadagi lug'at: «ceased to function», «meticulously», «from the outset», «barely a fortnight».", "Murakkab tuzilmalar: «Having followed… and ruled out…» (participle), «Needless to say».", "Ohang qat'iy, lekin muloyim: «I trust that any return postage will be at your expense».", "Har bir fikr aniq va iqtisodli — ortiqcha so'z yo'q."],
          hl: ["draw your attention to", "Regrettably", "ceased to function", "Having followed", "from the outset", "Needless to say", "In view of the fact that", "I would appreciate it if you could", "I trust that", "a prompt resolution of this matter"]
        }
      }
    },
    {
      id: "dost", task: "Task 1 · Norasmiy xat", kind: "Do'stga xat",
      prompt: "Your friend is going to visit your city for the first time next month. Write a letter to your friend. In your letter:\n• say how you feel about the visit\n• suggest places to see\n• give advice about what to bring",
      lv: {
        B1: {
          text: "Dear Sam,\n\nThank you for your letter. I am very happy that you are coming to Tashkent next month! I can't wait to see you. How long are you going to stay?\n\nThere are many interesting places in my city. First, we can go to Chorsu Bazaar. It is very big and you can buy fruit, bread and spices there. Then we can visit the TV Tower because you can see all the city from the top. In the evening we can walk in the city centre. It is beautiful at night. There are a lot of nice cafes there, and we can eat plov and shashlik.\n\nIn May the weather is warm, so bring light clothes and comfortable shoes, because we will walk a lot. Also bring a hat and sunglasses. You don't need to bring a lot of money because food is not expensive here. My mother says you can stay at our house, so you don't need a hotel.\n\nSee you soon!\n\nBest wishes,\nDilnoza",
          notes: ["Uchala savolga javob bor, ohang do'stona.", "«we can» va «very» ko'p takrorlangan — lug'at cheklangan.", "Gaplar qisqa va sodda; bog'lovchilar: First, Then, because, so.", "Xat tuzilishi to'g'ri: salomlashish → asosiy qism → xayrlashish."],
          hl: ["I can't wait to see you", "First", "Then", "See you soon"]
        },
        B2: {
          text: "Hi Sam,\n\nIt was great to hear from you! I'm really excited that you're finally coming to Tashkent next month – it's been ages since we last saw each other, and I've been looking forward to showing you around.\n\nThere are loads of things I'd like you to see. We should definitely start with Chorsu Bazaar, which is the best place to try local food and get a feel for everyday life here. After that, I'm planning to take you to Khast Imam, an old religious complex where you can see one of the oldest Qurans in the world. If you're not too tired, we could finish the day with a walk in the city centre, which looks amazing when it's lit up at night.\n\nAs for what to bring, it'll be pretty hot in May, so pack light clothes and a pair of comfy shoes. Don't forget sun cream either!\n\nCan't wait to see you!\n\nLove,\nDilnoza",
          notes: ["Norasmiy uslub tabiiy: qisqartmalar (I'm, it's), «loads of», «comfy».", "Phrasal verb va iboralar: «show you around», «get a feel for», «it's been ages».", "Nisbiy ergash gaplar: «Chorsu Bazaar, which is…», «where you can see…».", "Mavzudan mavzuga silliq o'tish: «As for what to bring»."],
          hl: ["it's been ages since", "looking forward to showing you around", "get a feel for", "As for", "If you're not too tired, we could"]
        },
        C1: {
          text: "Dear Sam,\n\nWhat brilliant news! I could hardly believe my eyes when I read that you'll be in Tashkent next month – after all those years of talking about it, you're finally making the trip, and I'm thrilled to bits.\n\nI've already drawn up a rough plan, so feel free to tell me if anything doesn't appeal. No visit would be complete without a wander round Chorsu Bazaar, where you'll be spoilt for choice when it comes to fresh bread, dried fruit and spices. From there, it's only a stone's throw to Khast Imam, home to what is said to be one of the oldest Qurans in existence. And if you still have the energy, an evening stroll through the city centre is a must, as the whole place comes alive after dark.\n\nA word of advice on packing: May can be surprisingly hot, so bring loose, breathable clothes and shoes you can walk miles in. You might also want a scarf for visiting religious sites.\n\nCounting down the days!\n\nAll the best,\nDilnoza",
          notes: ["Idiomalar o'rinli: «thrilled to bits», «spoilt for choice», «a stone's throw», «comes alive».", "Xilma-xil tuzilmalar: «No visit would be complete without…», «what is said to be…».", "Maslahat muloyim va aniq: «You might also want a scarf for visiting religious sites».", "Ohang jonli, shaxsiy, lekin tartibli."],
          hl: ["I could hardly believe my eyes", "thrilled to bits", "feel free to", "No visit would be complete without", "spoilt for choice", "a stone's throw", "is a must", "comes alive", "A word of advice"]
        }
      }
    },
    {
      id: "fikr", task: "Task 2 · Insho", kind: "Fikr bildirish (Opinion)",
      prompt: "Some people believe that children should start learning a foreign language at primary school rather than secondary school. Do you agree or disagree? Give reasons and examples.",
      lv: {
        B1: {
          text: "Nowadays many people learn foreign languages. Some people think that children should start learning a foreign language at primary school. I agree with this idea for two reasons.\n\nFirstly, young children learn very fast. They are not shy and they are not afraid to make mistakes. For example, my little brother is seven years old and he can already speak some English because he watches cartoons in English. Older children often feel shy when they speak a new language. Also, small children have a good memory, so they remember new words easily.\n\nSecondly, if children start early, they have more time to practise. They can study the language for ten or eleven years at school, so when they finish school, their level will be high. This is very useful for university and for work in the future. Today many good jobs need English, for example in banks, hotels and IT companies.\n\nHowever, some people say that it is difficult for small children to learn two languages at the same time. I think this is not a big problem if the lessons are fun, for example with games and songs. Teachers should not give small children too much homework or difficult grammar rules. They should help children to love the language.\n\nIn conclusion, I think it is a good idea to start learning a foreign language at primary school, because children learn quickly and they have more time to practise. I hope that all primary schools in our country will teach foreign languages in the future.",
          notes: ["Tuzilma aniq: kirish → 2 sabab → qarshi fikr → xulosa.", "Bog'lovchilar oddiy: Firstly, Secondly, However, In conclusion.", "Shaxsiy misol yaxshi, lekin lug'at takrorlanadi (learn, children, practise).", "Gaplar asosan sodda; murakkab tuzilmalar kam."],
          hl: ["I agree with this idea", "Firstly", "For example", "Secondly", "However", "In conclusion"]
        },
        B2: {
          text: "In today's globalised world, the ability to speak a foreign language has become an essential skill. While some argue that language learning should begin at secondary school, I firmly believe that it is more beneficial for children to start at primary level.\n\nThe main reason for my view is that young children acquire languages more naturally than teenagers. At the age of six or seven, they are generally less self-conscious, which means they are more willing to experiment with new sounds and words without worrying about making mistakes. As a result, they tend to develop better pronunciation and greater confidence in speaking.\n\nAnother advantage is that an early start gives pupils considerably more time to reach a high level. If a child studies English for eleven years instead of six, they are far more likely to become fluent by the time they leave school, which will open doors to international universities and better-paid jobs. In addition, children who learn a second language early often find it easier to pick up a third one later in life.\n\nAdmittedly, critics point out that learning a second language too early may confuse children or slow down the development of their mother tongue. However, most children cope with two languages perfectly well, especially when lessons are based on games, songs and stories rather than grammar rules.\n\nIn conclusion, although there are some concerns, I am convinced that the benefits of starting a foreign language at primary school clearly outweigh the drawbacks. Governments should therefore invest in training qualified primary school teachers so that every child can benefit from an early start.",
          notes: ["Pozitsiya birinchi paragrafdayoq aniq: «I firmly believe that…».", "Akademik lug'at: acquire, self-conscious, considerably, outweigh the drawbacks.", "Murakkab gaplar: «which means they are more willing to…», «If a child studies… they are far more likely…».", "Qarshi fikr tan olinib, keyin rad etilgan: «Admittedly… However…»."],
          hl: ["While some argue that", "I firmly believe that", "The main reason for my view is that", "which means", "As a result", "Another advantage is that", "Admittedly", "I am convinced that", "outweigh the drawbacks"]
        },
        C1: {
          text: "Proficiency in a foreign language is no longer a luxury but a necessity, and the question of when formal instruction should begin has therefore attracted considerable debate. In my view, introducing a second language at primary school is by far the more effective approach.\n\nFirst and foremost, younger learners possess a remarkable capacity to absorb languages almost effortlessly. Unhampered by the self-consciousness that typically emerges in adolescence, they are prepared to imitate unfamiliar sounds and take risks with new vocabulary, which in turn fosters more native-like pronunciation and a lasting sense of ease when communicating.\n\nEqually significant is the matter of time. A pupil who begins at seven rather than twelve benefits from several additional years of exposure, allowing skills to be consolidated gradually rather than crammed into a few intensive years. By the time such learners leave school, they are not only more likely to have achieved fluency, but also better placed to pursue opportunities at international universities or in multinational companies.\n\nIt would be naive to ignore the reservations voiced by some educators, who fear that an early start might hinder the development of a child's mother tongue. Yet this concern appears largely unfounded: bilingual upbringing is the norm in many parts of the world, and provided that lessons are engaging and age-appropriate, children seem more than capable of handling both languages.\n\nAll things considered, the advantages of an early start far outweigh the potential drawbacks, and primary schools should be given the resources to make it a reality, ideally by training specialist teachers who can make those first lessons genuinely inspiring.",
          notes: ["Kirish umumiy fikrdan mavzuga silliq o'tadi: «no longer a luxury but a necessity».", "Nozik lug'at va kollokatsiyalar: possess a remarkable capacity, fosters, consolidated, largely unfounded.", "Ilg'or tuzilmalar: «Unhampered by…», «Equally significant is…» (inversiya), «not only… but also», «provided that».", "Qarshi fikr hurmat bilan, lekin ishonchli rad etilgan: «It would be naive to ignore… Yet…»."],
          hl: ["no longer a luxury but a necessity", "attracted considerable debate", "First and foremost", "Unhampered by", "which in turn fosters", "Equally significant is", "not only", "but also", "It would be naive to ignore", "largely unfounded", "provided that", "All things considered"]
        }
      }
    },
    {
      id: "muhokama", task: "Task 2 · Insho", kind: "Ikki fikrni muhokama qilish (Discussion)",
      prompt: "Some people think that the best way to reduce traffic in cities is to improve public transport, while others believe that cars should be taxed more heavily. Discuss both views and give your own opinion.",
      lv: {
        B1: {
          text: "Traffic is a big problem in many cities today. Some people think that we should make public transport better. Other people think that cars should have higher taxes. In this essay I will discuss both ideas.\n\nOn the one hand, good public transport can help a lot. If buses and the metro are fast, cheap and clean, many people will leave their cars at home. Public transport is also better for the environment, because one bus can carry fifty people. For example, in Tashkent the new metro lines help people to travel quickly, so there are fewer cars on some roads.\n\nOn the other hand, some people say that higher taxes on cars are better. If it is expensive to have a car, people will drive less. Also, the government can use this money to build new roads and buses. Some European cities, like London, ask drivers to pay money when they drive into the city centre, and this has reduced traffic there.\n\nIn my opinion, improving public transport is the better way. Higher taxes are not fair for people who need a car for their job, for example taxi drivers. Also, many families in our country have only one car and they cannot pay more taxes. But if public transport is good, people will choose it themselves, because nobody likes to sit in traffic jams.\n\nIn conclusion, both ideas can reduce traffic, but I think the government should improve public transport first. After that, if there are still many cars, it can think about higher taxes.",
          notes: ["Ikkala fikr ham, shaxsiy fikr ham bor — topshiriq bajarilgan.", "«On the one hand / On the other hand» to'g'ri ishlatilgan.", "Lug'at oddiy: «a big problem», «better», «help a lot».", "1-shart gaplar to'g'ri: «If it is expensive…, people will drive less»."],
          hl: ["In this essay I will discuss both ideas", "On the one hand", "On the other hand", "In my opinion", "In conclusion"]
        },
        B2: {
          text: "Traffic congestion has become one of the most pressing problems in modern cities. While some people argue that investing in public transport is the most effective solution, others believe that heavier taxes on private cars would have a greater impact. Both approaches have their merits, and I will discuss them before giving my own view.\n\nSupporters of better public transport claim that people will only give up their cars if there is a convenient alternative. If buses run frequently and the metro is affordable and comfortable, commuters are likely to switch voluntarily. Tashkent's recent metro expansion is a good example, as it has noticeably reduced journey times in several districts.\n\nOn the other hand, those in favour of higher car taxes point out that drivers rarely change their habits unless they are forced to. Making car ownership more expensive would discourage unnecessary journeys, and the revenue could be spent on roads and greener vehicles. London's congestion charge, introduced in 2003, is often cited as evidence that this approach can work.\n\nPersonally, I believe that improving public transport should come first. Raising taxes without offering a real alternative would simply punish people who depend on their cars, such as parents with young children or those living in the suburbs. Once a reliable system is in place, however, moderate taxes could encourage the remaining drivers to make the switch. This would be both fairer and more effective in the long term.\n\nIn conclusion, both measures can help, but they work best in the right order: better transport first, financial incentives second.",
          notes: ["Mavzuga xos lug'at: traffic congestion, commuters, revenue, car ownership.", "Fikrlar egasi bilan berilgan: «Supporters of… claim», «those in favour of… point out».", "2-shart va murakkab gaplar: «would discourage…», «Once a reliable system is in place…».", "Shaxsiy fikr asoslangan va ikki fikrni bog'laydi (avval transport, keyin soliq)."],
          hl: ["one of the most pressing problems", "While some people argue that", "have their merits", "Supporters of", "are likely to", "those in favour of", "point out that", "Personally, I believe that", "Once", "In conclusion"]
        },
        C1: {
          text: "Gridlock has become an almost inescapable feature of urban life, and policymakers remain divided over how best to tackle it. Some contend that substantial investment in public transport is the key, whereas others maintain that only higher taxation of private vehicles will change behaviour. Each position has considerable merit, and both deserve careful examination.\n\nAdvocates of public transport argue, quite reasonably, that people cannot be expected to abandon their cars unless a genuinely viable alternative exists. A network that is frequent, affordable and comfortable makes the choice almost self-evident, as illustrated by the expansion of Tashkent's metro, which has already eased congestion along several major routes.\n\nProponents of higher car taxes, by contrast, emphasise that habits are notoriously hard to break. In their view, nothing concentrates the mind like a financial penalty: raising the cost of car ownership would deter non-essential journeys and, crucially, generate revenue that could be reinvested in infrastructure. London's congestion charge, in place since 2003, is frequently cited in support of this argument.\n\nOn balance, I would argue that the two measures are complementary rather than competing, but that their sequence is critical. Imposing heavy taxes before adequate alternatives are in place would disproportionately penalise those with no realistic option but to drive, such as families on the outskirts of the city. Only once public transport has become a credible substitute should taxation be used to nudge the remaining motorists.\n\nUltimately, then, the most effective strategy is not a choice between carrot and stick, but a carefully timed combination of the two.",
          notes: ["Aniq va xilma-xil lug'at: gridlock, contend, viable, deter, disproportionately penalise.", "Inversiya: «Only once public transport has become… should taxation be used».", "Nozik pozitsiya: ikki fikr qarama-qarshi emas, bir-birini to'ldiradi — «complementary rather than competing».", "Xulosa esda qoladigan obraz bilan: «not a choice between carrot and stick»."],
          hl: ["policymakers remain divided over", "Some contend that", "whereas others maintain that", "quite reasonably", "as illustrated by", "by contrast", "notoriously hard to break", "crucially", "On balance, I would argue that", "complementary rather than competing", "Only once", "Ultimately"]
        }
      }
    }
  ];

  var LV = ["B1", "B2", "C1"], ui = { lv: "B2" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function words(t) { return (String(t).match(/[A-Za-z0-9'’-]+/g) || []).length; }
  function mark(text, hl) {
    var h = esc(text);
    (hl || []).slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (p) {
      var e = esc(p).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      h = h.replace(new RegExp("(^|[^>\\w])(" + e + ")(?![^<]*</mark>)"), "$1<mark>$2</mark>");
    });
    return h.replace(/\n/g, "<br>");
  }

  function viewList() {
    var h = '<div class="wrap wl-page"><div class="crumbs"><a href="#/writing">Writing</a> <span>/</span> Darajalar namunasi</div>' +
      '<header class="xt-head"><span>🪜</span><div><h1>B1, B2, C1 — farqi nimada?</h1><p>Bitta topshiriq uch darajada yozilgan. Taqqoslab o\'qing: qaysi so\'z va tuzilmalar bahoni oshirishini ko\'rasiz.</p></div></header>' +
      '<section class="gd-box"><h2>📏 Baholash mezonlari</h2><div class="wl-tbl"><table><thead><tr><th></th><th>B1</th><th>B2</th><th>C1</th></tr></thead><tbody>' +
      CRIT.map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td></tr>"; }).join("") +
      "</tbody></table></div></section><div class=\"gr-list\">" +
      T.map(function (t) { return '<a class="gr-item" href="#/writing/daraja/' + t.id + '"><span class="gr-lv">' + (t.task.indexOf("1") > 0 ? "T1" : "T2") + "</span><b>" + esc(t.kind) + "</b><em>" + esc(t.task) + " · B1 / B2 / C1</em></a>"; }).join("") +
      "</div></div>";
    return h;
  }
  function viewOne(id) {
    var t = T.filter(function (x) { return x.id === id; })[0]; if (!t) return viewList();
    var L = t.lv[ui.lv], i = T.indexOf(t), nx = T[i + 1];
    return '<div class="wrap wl-page"><div class="crumbs"><a href="#/writing">Writing</a> <span>/</span> <a href="#/writing/daraja">Darajalar</a> <span>/</span> ' + esc(t.kind) + "</div>" +
      '<header class="gr-head"><small>' + esc(t.task) + "</small><h1>" + esc(t.kind) + "</h1></header>" +
      '<section class="gd-box wl-prompt"><h2>📝 Topshiriq</h2><p>' + esc(t.prompt).replace(/\n/g, "<br>") + "</p></section>" +
      '<div class="m-seg wl-seg">' + LV.map(function (l) { return '<button data-lv="' + l + '" class="' + (l === ui.lv ? "on" : "") + '">' + l + "</button>"; }).join("") + "</div>" +
      '<section class="gd-box wl-text"><div class="wl-meta"><b>' + ui.lv + " namunasi</b><span>" + words(L.text) + " so'z</span></div><div class=\"wr-model\">" + mark(L.text, L.hl) + "</div>" +
      '<p class="wl-hint"><mark>Belgilangan</mark> — shu darajaga xos iboralar.</p></section>' +
      '<section class="gd-box"><h2>🔍 Nega bu ' + ui.lv + "?</h2><ul class=\"gr-rule\">" + L.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></section>" +
      '<div class="gd-cta">' + (nx ? '<a class="btn primary" href="#/writing/daraja/' + nx.id + '">Keyingi namuna →</a>' : "") + '<a class="btn ghost" href="#/writing/wt">Yozish xonasida mashq qilish</a></div></div>';
  }
  function wire(v, id) {
    var pg = v.querySelector(".wl-page"); if (!pg || !id) return;
    pg.onclick = function (e) {
      var b = e.target.closest("[data-lv]"); if (!b) return;
      ui.lv = b.dataset.lv;
      var y = window.scrollY; v.innerHTML = viewOne(id); wire(v, id); window.scrollTo(0, y);
    };
  }
  function route(parts, v) {
    if (parts[0] !== "writing" || parts[1] !== "daraja") return false;
    v.innerHTML = parts[2] ? viewOne(parts[2]) : viewList();
    wire(v, parts[2]);
    return true;
  }
  function card() {
    return '<div class="card active" onclick="location.hash=\'#/writing/daraja\'"><div class="badge">🪜</div><h3>B1 · B2 · C1 namunalari</h3><p>Bitta topshiriq uch darajada: nima farq qiladi va bahoni nima oshiradi</p><div class="go">' + T.length + " topshiriq · Ochish →</div></div>";
  }
  window.CEFR_WLEVEL = { route: route, card: card };
})();
