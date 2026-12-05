/* CEFR Companion — Grammatika (#/grammatika, #/grammatika/<mavzu>).
   Ma'lumot: grammatika_data.js (CEFR_GRAMMAR). Natija: state.gram[id] = { ans: [...], best, at }.
   Noto'g'ri javoblar xatolar daftariga ham tushadi (CEFR_GRAM.mistakes). */
(function () {
  "use strict";
  var G = window.CEFR_GRAMMAR;
  if (!G) return;
  var L = "ABCD";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function st() { return window.CEFR_APP ? window.CEFR_APP.getState() : { progress: {} }; }
  function gst() { var s = st(); if (!s.gram) s.gram = {}; return s.gram; }
  function save() { if (window.CEFR_STORE) window.CEFR_STORE.saveState(st()); }
  function rec(id) { return gst()[id] || { ans: [] }; }
  function scoreOf(t, ans) { var n = 0; t.q.forEach(function (q, i) { if (ans[i] === q[2]) n++; }); return n; }
  function answered(t, ans) { return t.q.filter(function (q, i) { return ans[i] != null; }).length; }

  /* ---------- ro'yxat ---------- */
  function viewList() {
    var total = 0, done = 0;
    var h = '<div class="wrap gr-page"><div class="crumbs"><a href="#/">Bosh sahifa</a> <span>/</span> Grammatika</div>' +
      '<header class="xt-head"><span>📐</span><div><h1>Grammatika</h1><p>Multilevel imtihonida eng ko\'p kerak bo\'ladigan mavzular: qisqa qoida, misollar va 8 ta test. Writing va Reading uchun ayniqsa foydali.</p></div></header>';
    G.groups.forEach(function (g) {
      h += '<h2 class="gr-h2">' + esc(g.name) + '</h2><div class="gr-list">';
      g.items.forEach(function (id) {
        var t = G.t[id]; if (!t) return;
        var r = gst()[id], b = r && r.best != null ? r.best : null; total++; if (b != null) done++;
        var cls = b == null ? "" : b >= 7 ? " ok" : b >= 5 ? " mid" : " bad";
        h += '<a class="gr-item' + cls + '" href="#/grammatika/' + id + '"><span class="gr-lv">' + esc(t.lvl) + "</span><b>" + esc(t.title) + "</b><em>" + (b == null ? "8 ta test" : "Eng yaxshi: " + b + "/8") + "</em></a>";
      });
      h += "</div>";
    });
    h += '<p class="gd-note">Ishlangan: ' + done + " / " + total + "</p></div>";
    return h;
  }

  /* ---------- mavzu ---------- */
  function qHTML(id, t, i, ans) {
    var q = t.q[i], a = ans[i], done = a != null;
    var h = '<div class="gr-q' + (done ? (a === q[2] ? " ok" : " bad") : "") + '"><p class="gr-qt"><span>' + (i + 1) + ".</span> " + esc(q[0]).replace("___", '<span class="xt-gap">&nbsp;?&nbsp;</span>') + "</p>" +
      '<div class="gd-opts">' + q[1].map(function (o, k) {
        var c = done ? (k === q[2] ? " ok" : k === a ? " bad" : "") : "";
        return '<button class="gd-opt' + c + '" data-g="' + i + '" data-k="' + k + '"' + (done ? " disabled" : "") + "><b>" + L[k] + ")</b> " + esc(o) + "</button>";
      }).join("") + "</div>";
    if (done) h += '<div class="gd-why ' + (a === q[2] ? "ok" : "bad") + '"><b>' + (a === q[2] ? "✓ To'g'ri!" : "✗ To'g'ri javob: " + L[q[2]] + ") " + esc(q[1][q[2]])) + "</b> " + esc(q[3]) + "</div>";
    return h + "</div>";
  }
  function viewTopic(id) {
    var t = G.t[id]; if (!t) return viewList();
    var r = rec(id), ans = r.cur || [], n = answered(t, ans), sc = scoreOf(t, ans);
    var all = [], gi = null; G.groups.forEach(function (g) { all = all.concat(g.items); });
    gi = all.indexOf(id);
    var h = '<div class="wrap gr-page"><div class="crumbs"><a href="#/">Bosh sahifa</a> <span>/</span> <a href="#/grammatika">Grammatika</a> <span>/</span> ' + esc(t.title) + "</div>" +
      '<header class="gr-head"><small>Grammatika · ' + esc(t.lvl) + "</small><h1>" + esc(t.title) + "</h1></header>" +
      '<section class="gd-box"><h2>📘 Qoida</h2><ul class="gr-rule">' + t.rule.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></section>" +
      '<section class="gd-box"><h2>💬 Misollar</h2>' + t.ex.map(function (x) { return '<p class="gr-ex"><b>' + esc(x[0]) + "</b><br><small>" + esc(x[1]) + "</small></p>"; }).join("") + "</section>" +
      '<section class="gd-box gd-trap"><h2>⚠️ Ko\'p uchraydigan xato</h2><p>' + t.trap + "</p></section>" +
      '<section class="gd-box gr-test"><h2>✏️ Test · ' + n + " / " + t.q.length + "</h2>" + t.q.map(function (q, i) { return qHTML(id, t, i, ans); }).join("");
    if (n === t.q.length) {
      h += '<div class="gr-res ' + (sc >= 7 ? "ok" : sc >= 5 ? "mid" : "bad") + '"><b>Natija: ' + sc + " / " + t.q.length + "</b><span>" +
        (sc === 8 ? "Mukammal! 🎉" : sc >= 6 ? "Yaxshi! Xatolaringiz tushuntirishini o'qing." : "Qoidani yana bir bor o'qib, qayta ishlang.") + "</span>" +
        '<button class="btn ghost" data-gr="reset">↺ Qayta ishlash</button></div>';
    }
    h += "</section>";
    var next = all[gi + 1];
    h += '<div class="gd-cta">' + (next ? '<a class="btn primary" href="#/grammatika/' + next + '">Keyingi mavzu →</a>' : "") + '<a class="btn ghost" href="#/grammatika">Barcha mavzular</a></div></div>';
    return h;
  }

  function paint(id) {
    var v = document.getElementById("view"), y = window.scrollY;
    v.innerHTML = viewTopic(id); wire(v, id); window.scrollTo(0, y);
  }
  function wire(v, id) {
    var pg = v.querySelector(".gr-page"); if (!pg || !id) return;
    pg.onclick = function (e) {
      var b = e.target.closest("[data-g],[data-gr]"); if (!b) return;
      var t = G.t[id], g = gst(), r = g[id] || (g[id] = { ans: [] });
      if (b.dataset.gr === "reset") { r.cur = []; save(); paint(id); return; }
      var i = +b.dataset.g, k = +b.dataset.k;
      if (!r.cur) r.cur = [];
      if (r.cur[i] != null) return;
      r.cur[i] = k;
      if (answered(t, r.cur) === t.q.length) {
        var sc = scoreOf(t, r.cur);
        r.ans = r.cur.slice(); r.at = Date.now();
        r.best = r.best == null ? sc : Math.max(r.best, sc);
        save(); paint(id);
        if (window.CEFR_FX) setTimeout(function () {
          window.CEFR_FX.show("gram", id, sc, t.q.length, {
            analysis: function () { var x = document.querySelector(".gr-test"); if (x) x.scrollIntoView({ behavior: "smooth", block: "start" }); },
            reset: function () { var g2 = gst(); if (g2[id]) g2[id].cur = []; save(); paint(id); var x = document.querySelector(".gr-test"); if (x) x.scrollIntoView({ block: "start" }); }
          });
        }, 450);
        return;
      }
      save(); paint(id);
    };
  }

  // xatolar daftari: oxirgi to'liq urinishdagi noto'g'ri javoblar
  function mistakes() {
    var out = [], g = gst();
    Object.keys(g).forEach(function (id) {
      var t = G.t[id], r = g[id]; if (!t || !r.ans || !r.at) return;
      t.q.forEach(function (q, i) {
        var a = r.ans[i]; if (a == null || a === q[2]) return;
        out.push({ id: "gram." + id + "." + i, part: "gram", n: id, i: i, at: r.at, href: "#/grammatika/" + id, title: "Grammatika · " + t.title, kind: "pick",
          q: q[0].replace("___", "[ ? ]"), your: L[a] + ") " + q[1][a], right: L[q[2]] + ") " + q[1][q[2]], why: q[3] });
      });
    });
    return out;
  }

  function route(parts, v) {
    if (parts[0] !== "grammatika") return false;
    var id = parts[1];
    if (id && !G.t[id]) { location.replace("#/grammatika"); return true; }
    v.innerHTML = id ? viewTopic(id) : viewList();
    wire(v, id);
    return true;
  }
  window.CEFR_GRAM = { route: route, mistakes: mistakes, count: function () { return Object.keys(G.t).length; } };
})();
