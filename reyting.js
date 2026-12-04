/* CEFR Companion — haftalik reyting (#/reyting).
   "Mashq": shu hafta (dushanbadan) eng ko'p mashq bajarganlar; "Taklif": eng ko'p do'st taklif qilganlar.
   Ma'lumot serverdan: /api/top (ex, myEx, myRank, week). */
(function () {
  "use strict";
  var data = null, loading = false, failed = false, tab = "ex";
  function K() { return window.CEFR_KEY; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function M() { return window.CEFR_MOBILE; }

  function load() {
    if (!K() || loading) return;
    loading = true; failed = false;
    K().call("/api/top").then(function (x) { data = x; loading = false; paint(); }, function () { loading = false; failed = true; paint(); });
  }
  function list(rows, unit) {
    if (!rows || !rows.length) return '<p class="m-note">Bu hafta hali hech kim yo\'q — birinchi bo\'ling!</p>';
    return '<ol class="m-top">' + rows.map(function (r, i) {
      return '<li class="' + (r.me ? "me" : "") + '"><i>' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1) + "</i><span>" + esc(r.name) + (r.me ? " (siz)" : "") + "</span><b>" + r.n + " " + unit + "</b></li>";
    }).join("") + "</ol>";
  }
  function daysLeft() { var d = new Date(); var wd = (d.getDay() + 6) % 7; return 7 - wd; }
  function view() {
    var h = '<div class="m-page rt-page"><header class="m-title"><h1>Reyting</h1>' + (M() ? M().keyPill() : "") + "</header>" +
      '<div class="m-seg rt-seg"><button data-t="ex" class="' + (tab === "ex" ? "on" : "") + '">📚 Mashqlar</button><button data-t="ref" class="' + (tab === "ref" ? "on" : "") + '">👥 Takliflar</button></div>';
    if (!K()) return h + '<div class="m-card"><p class="m-note">Reyting faqat Telegram ilovasida ishlaydi.</p></div></div>';
    if (!data) return h + '<div class="m-card"><p class="m-note">' + (failed ? "Server bilan bog'lanib bo'lmadi. <a href=\"#/reyting\" data-r=\"1\">Qayta urinish</a>" : "Yuklanmoqda…") + "</p></div></div>";
    if (tab === "ex") {
      if (!data.ex) return h + '<div class="m-card"><p class="m-note">Mashq reytingi tez orada ishga tushadi.</p></div></div>';
      h += '<section class="m-card rt-me"><div><small>Bu hafta siz</small><b>' + (data.myEx || 0) + " ta mashq</b></div>" +
        '<div><small>O\'rningiz</small><b>' + (data.myRank ? data.myRank + "-o'rin" : "—") + "</b></div></section>" +
        '<p class="m-note rt-note">Hafta dushanbadan boshlanadi · yakunlanishiga ' + daysLeft() + " kun qoldi. Har bir tekshirilgan mashq hisoblanadi. Yakshanba kechqurun bot haftalik natijangizni yuboradi.</p>" +
        '<section class="m-card"><h3>🏆 Haftaning eng faollari</h3>' + list(data.ex, "ta") + "</section>";
    } else {
      h += '<section class="m-card"><h3>🗓 Bu hafta</h3>' + list(data.week, "do'st") + "</section>" +
        '<section class="m-card"><h3>⭐ Barcha vaqt</h3>' + list(data.all, "do'st") + "</section>" +
        '<p class="m-note rt-note">Do\'stingiz havolangiz orqali kirsa — <b>+3 🔑</b>. <a href="#/profil">Havolam →</a></p>';
    }
    return h + "</div>";
  }
  function paint() {
    if (!/^#\/reyting/.test(location.hash)) return;
    var v = document.getElementById("view"); v.innerHTML = view(); wire(v);
  }
  function wire(v) {
    var pg = v.querySelector(".rt-page"); if (!pg) return;
    pg.onclick = function (e) {
      var b = e.target.closest("[data-t],[data-r]"); if (!b) return;
      if (b.dataset.r) { e.preventDefault(); load(); paint(); return; }
      tab = b.dataset.t; paint();
    };
  }
  function route(parts, v) {
    if (parts[0] !== "reyting") return false;
    v.innerHTML = view(); wire(v);
    load(); // har kirganda yangilanadi
    return true;
  }
  window.CEFR_RANK = { route: route };
})();
