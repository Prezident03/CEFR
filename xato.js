/* CEFR Companion — Xatolar daftari (#/xatolar).
   Reading va Listening mashqlaridagi oxirgi urinishda noto'g'ri berilgan javoblar shu yerga yig'iladi.
   Ma'lumot alohida saqlanmaydi: progress (p.user) va kitob javoblaridan hisoblanadi.
   "Tushundim" bosilgan xato state.mist[id] = urinish vaqti sifatida belgilanadi;
   mashq qayta ishlanib yana xato qilinsa, u qaytadan chiqadi. */
(function () {
  "use strict";
  var PAGE = 20;
  var ui = { f: "all", shown: PAGE, open: {} };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function st() { return window.CEFR_APP ? window.CEFR_APP.getState() : { progress: {} }; }
  function save() { if (window.CEFR_STORE) window.CEFR_STORE.saveState(st()); }
  function okMap() { var s = st(); if (!s.mist) s.mist = {}; return s.mist; }

  function all() {
    var list = [];
    try { if (window.CEFR_APP && window.CEFR_APP.mistakes) list = list.concat(window.CEFR_APP.mistakes()); } catch (e) {}
    try { if (window.CEFR_LISTEN && window.CEFR_LISTEN.mistakes) list = list.concat(window.CEFR_LISTEN.mistakes()); } catch (e) {}
    try { if (window.CEFR_GRAM && window.CEFR_GRAM.mistakes) list = list.concat(window.CEFR_GRAM.mistakes()); } catch (e) {}
    var ok = okMap();
    list = list.filter(function (m) { return !(ok[m.id] && ok[m.id] >= m.at); });
    list.sort(function (a, b) { return b.at - a.at || (a.id < b.id ? -1 : 1); });
    return list;
  }
  function count() { return all().length; }

  var FILTERS = [
    { id: "all", name: "Hammasi", test: function () { return true; } },
    { id: "reading", name: "Reading", test: function (m) { return m.part.charAt(0) === "p"; } },
    { id: "listening", name: "Listening", test: function (m) { return m.part.charAt(0) === "l"; } },
    { id: "gram", name: "Grammatika", test: function (m) { return m.part === "gram"; } }
  ];

  function card(m) {
    var open = !!ui.open[m.id];
    var h = '<article class="xt-card' + (open ? " open" : "") + '" data-id="' + esc(m.id) + '">' +
      '<div class="xt-top"><small>' + esc(m.title) + " · " + (m.i + 1) + "-savol</small>" +
      '<a href="' + m.href + '">Mashqni ochish →</a></div>';
    if (m.ctx) h += '<p class="xt-ctx">' + esc(m.ctx) + "</p>";
    if (m.img && open) h += '<img class="xt-img" src="' + esc(m.img) + '" alt="" onerror="this.remove()">';
    if (m.q) h += '<p class="xt-q">' + esc(m.q).replace("[ ? ]", '<span class="xt-gap">?</span>') + "</p>";
    h += '<p class="xt-your"><span>Siz:</span> ' + esc(m.your) + "</p>";
    if (!open) {
      h += '<div class="xt-act"><button class="btn primary" data-x="open">Javobni ko\'rish</button></div>';
    } else {
      h += '<p class="xt-right"><span>To\'g\'ri:</span> <b>' + esc(m.right) + "</b></p>";
      if (m.ev) h += '<p class="xt-ev"><span>' + (m.part.charAt(0) === "l" ? "Audioda" : "Matnda") + ":</span> «" + esc(m.ev) + "»</p>";
      if (m.why) h += '<p class="xt-why">💡 ' + esc(m.why) + "</p>";
      h += '<div class="xt-act"><button class="btn primary" data-x="ok">✓ Tushundim</button><a class="btn ghost" href="' + m.href + '">Qayta ishlash</a></div>';
    }
    return h + "</article>";
  }

  function view() {
    var list = all(), f = FILTERS.filter(function (x) { return x.id === ui.f; })[0] || FILTERS[0];
    var cnt = {}; FILTERS.forEach(function (x) { cnt[x.id] = list.filter(x.test).length; });
    var sel = list.filter(f.test);
    var h = '<div class="wrap xt-page"><div class="crumbs"><a href="#/">Bosh sahifa</a> <span>/</span> Xatolar daftari</div>' +
      '<header class="xt-head"><span>📕</span><div><h1>Xatolar daftari</h1><p>Mashqlarda noto\'g\'ri javob bergan savollaringiz. Har birini qayta ko\'rib chiqing: avval o\'zingiz eslang, keyin javobni oching.</p></div></header>';
    if (!list.length) {
      var any = Object.keys(st().progress || {}).length;
      return h + '<div class="xt-empty"><b>' + (any ? "🎉 Hozircha xato yo'q!" : "Daftar hali bo'sh") + "</b><p>" +
        (any ? "Barcha xatolaringizni ko'rib chiqdingiz. Yangi mashq ishlasangiz, xatolar shu yerga tushadi." : "Reading yoki Listening mashqini ishlang — noto'g'ri javoblaringiz avtomatik shu yerga yig'iladi.") +
        '</p><a class="btn primary" href="#/reading">Mashqqa o\'tish</a></div></div>';
    }
    h += '<div class="xt-chips">' + FILTERS.map(function (x) {
      return '<button class="xt-chip' + (x.id === ui.f ? " on" : "") + '" data-f="' + x.id + '"' + (cnt[x.id] || x.id === "all" ? "" : " disabled") + ">" + x.name + " <b>" + cnt[x.id] + "</b></button>";
    }).join("") + "</div>";
    h += '<div class="xt-list">' + sel.slice(0, ui.shown).map(card).join("") + "</div>";
    if (sel.length > ui.shown) h += '<div class="xt-more"><button class="btn ghost" data-x="more">Yana ko\'rsatish (' + (sel.length - ui.shown) + ")</button></div>";
    return h + "</div>";
  }

  function paint(keepScroll) {
    var v = document.getElementById("view"), y = window.scrollY;
    v.innerHTML = view(); wire(v);
    if (keepScroll) window.scrollTo(0, y);
  }
  function wire(v) {
    var pg = v.querySelector(".xt-page"); if (!pg) return;
    pg.onclick = function (e) {
      var t = e.target.closest("[data-f],[data-x]"); if (!t) return;
      if (t.dataset.f) { ui.f = t.dataset.f; ui.shown = PAGE; paint(false); return; }
      var x = t.dataset.x, c = t.closest(".xt-card"), id = c && c.dataset.id;
      if (x === "more") { ui.shown += PAGE; paint(true); return; }
      if (x === "open" && id) { ui.open[id] = true; paint(true); return; }
      if (x === "ok" && id) {
        var m = all().filter(function (z) { return z.id === id; })[0];
        if (m) { okMap()[id] = m.at || Date.now(); save(); }
        delete ui.open[id];
        c.classList.add("gone");
        setTimeout(function () { paint(true); }, 220);
      }
    };
  }

  // bosh sahifa / Mashqlar uchun kichik karta
  function homeCard() {
    var n = count(); if (!n) return "";
    return '<a class="m-weak xt-home" href="#/xatolar"><span class="m-weak-i">📕</span><span class="m-ct"><small>Xatolar daftari</small><b>' + n + ' ta savolni qayta ko\'ring</b><em>Noto\'g\'ri javoblaringiz va ularning tushuntirishi</em></span>' + (window.CEFR_MOBILE ? window.CEFR_MOBILE.ic("chev", "m-chev") : "") + "</a>";
  }

  function route(parts, v) {
    if (parts[0] !== "xatolar") return false;
    if (parts.length > 1) { location.replace("#/xatolar"); return true; }
    ui.open = {};
    v.innerHTML = view(); wire(v);
    return true;
  }
  window.CEFR_MIST = { route: route, count: count, all: all, homeCard: homeCard };
})();
