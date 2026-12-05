/* CEFR Companion — mashq tugagach tabrik ekrani (Duolingo uslubida).
   CEFR_TRACK.attempt ni o'raydi: test turidagi mashq tekshirilgach natija, emoji, yulduzlar,
   konfetti va 3 tugma (Tahlil / Qayta boshlash / Keyingi) chiqadi.
   Mock qadamlari, Writing/Speaking variantlari (wx, sx) va AI baholanadiganlar (wt, s1–s4) — tabriksiz. */
(function () {
  "use strict";
  var PARTS = /^(p[1-5]|l[1-6]|w[12]|gram)$/;
  var W = window.Telegram && window.Telegram.WebApp;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function haptic(t) { try { W && W.HapticFeedback && W.HapticFeedback.notificationOccurred(t); } catch (e) {} }

  function mood(p) {
    if (p >= 100) return { e: "🏆", t: "Mukammal!", s: "Hammasi to'g'ri — siz zo'rsiz!", c: "gold" };
    if (p >= 80) return { e: "🎉", t: "Zo'r ishladingiz!", s: "Ajoyib natija, shu ruhda davom eting!", c: "ok" };
    if (p >= 60) return { e: "👏", t: "Yaxshi natija!", s: "Ozgina qoldi — xatolarni ko'rib chiqing.", c: "ok" };
    if (p >= 40) return { e: "💪", t: "Yomon emas!", s: "Tahlilni o'qing va yana urinib ko'ring.", c: "mid" };
    return { e: "🌱", t: "Boshlanishi yaxshi!", s: "Har bir xato — yangi bilim. Tahlilga qarang!", c: "bad" };
  }

  function nextOf(part, n) {
    if (part === "gram") {
      var G = window.CEFR_GRAMMAR, all = []; if (!G) return null;
      G.groups.forEach(function (g) { all = all.concat(g.items); });
      var i = all.indexOf(n); return i >= 0 && all[i + 1] ? "#/grammatika/" + all[i + 1] : null;
    }
    try {
      var c = (window.CEFR_APP.catalog() || []).filter(function (x) { return x.id === part; })[0]; if (!c) return null;
      var list = c.list.map(function (x) { return x.n; }), j = list.indexOf(+n);
      if (j < 0 || j + 1 >= list.length) return null;
      return window.CEFR_MOBILE ? window.CEFR_MOBILE.exHref(part, list[j + 1]) : null;
    } catch (e) { return null; }
  }
  function partHref(part) {
    if (part === "gram") return "#/grammatika";
    return "#/" + (part[0] === "p" ? "reading" : part[0] === "l" ? "listening" : "writing") + "/" + part;
  }

  function streak() {
    try { var c = window.CEFR_STATS && window.CEFR_STATS.compute && window.CEFR_STATS.compute(); return c ? { d: c.streak || 0, today: (c.today && (c.today.n || c.today.ex)) || 0 } : null; } catch (e) { return null; }
  }

  function confetti(box, n) {
    var cols = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7", "#06b6d4"];
    var h = "";
    for (var i = 0; i < n; i++) {
      var l = Math.random() * 100, d = Math.random() * 0.6, dur = 1.8 + Math.random() * 1.6, r = Math.random() * 360, w = 6 + Math.random() * 6;
      h += '<i style="left:' + l.toFixed(1) + "%;width:" + w.toFixed(0) + "px;height:" + (w * 0.45).toFixed(0) + "px;background:" + cols[i % cols.length] +
        ";animation-delay:" + d.toFixed(2) + "s;animation-duration:" + dur.toFixed(2) + "s;transform:rotate(" + r.toFixed(0) + 'deg)"></i>';
    }
    box.innerHTML = h;
  }

  function close(ov) {
    if (!ov || ov._closing) return; ov._closing = true;
    ov.classList.remove("on");
    document.removeEventListener("keydown", ov._key);
    setTimeout(function () { ov.remove(); }, 260);
  }
  function clickFirst(ids) {
    for (var i = 0; i < ids.length; i++) { var b = document.getElementById(ids[i]); if (b && !b.disabled && b.offsetParent !== null) { b.click(); return true; } }
    return false;
  }
  function scrollRes() {
    var r = document.getElementById("resBox") || document.getElementById("wrRes") || document.querySelector(".gr-res") || document.querySelector(".res-box");
    if (r) r.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function show(part, n, score, total, opt) {
    opt = opt || {};
    var old = document.querySelector(".fx-ov"); if (old) old.remove();
    var pct = total ? Math.round(score / total * 100) : 0, m = mood(pct);
    var stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
    var nx = nextOf(part, n), sk = streak(), wrong = Math.max(0, total - score);
    var ov = document.createElement("div");
    ov.className = "fx-ov fx-" + m.c;
    ov.innerHTML = '<div class="fx-conf"></div><div class="fx-card" role="dialog" aria-label="Natija">' +
      '<button class="fx-x" data-a="x" aria-label="Yopish">✕</button>' +
      '<div class="fx-emo">' + m.e + "</div>" +
      "<h2>" + esc(m.t) + "</h2><p class=\"fx-sub\">" + esc(m.s) + "</p>" +
      '<div class="fx-stars">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < stars ? "on" : "") + '" style="animation-delay:' + (0.45 + i * 0.18) + 's">★</span>'; }).join("") + "</div>" +
      '<div class="fx-score"><b data-to="' + pct + '">0</b><small>%</small></div>' +
      '<div class="fx-chips"><span class="ok">✓ ' + score + " to'g'ri</span>" + (wrong ? '<span class="bad">✗ ' + wrong + " xato</span>" : "") +
      (sk && sk.d ? '<span class="fire">🔥 ' + sk.d + " kun</span>" : "") + "</div>" +
      '<div class="fx-btns">' +
      '<button class="btn primary fx-next" data-a="next">' + (nx ? (part === "gram" ? "Keyingi mavzu →" : "Keyingi mashq →") : "Bo'limga qaytish →") + "</button>" +
      '<div class="fx-row"><button class="btn ghost" data-a="an">📖 Tahlil</button><button class="btn ghost" data-a="re">↺ Qaytadan</button></div>' +
      "</div></div>";
    document.body.appendChild(ov);
    if (pct >= 80) confetti(ov.querySelector(".fx-conf"), pct >= 100 ? 90 : 60);
    requestAnimationFrame(function () { ov.classList.add("on"); });
    haptic(pct >= 60 ? "success" : "warning");

    // foizni sanab chiqish
    var b = ov.querySelector(".fx-score b"), t0 = null, dur = 900;
    function step(ts) {
      if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(pct * e); if (k < 1 && ov.isConnected) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 250);

    ov.onclick = function (e) {
      var a = e.target.closest("[data-a]"); a = a ? a.dataset.a : e.target === ov ? "x" : null;
      if (!a) return;
      close(ov);
      if (a === "an") setTimeout(function () { if (opt.analysis) opt.analysis(); else { clickFirst(["analysisBtn"]); setTimeout(scrollRes, 120); } }, 120);
      if (a === "re") setTimeout(function () { if (opt.reset) opt.reset(); else clickFirst(["resetBtn", "wrRedo", "spAgain"]); window.scrollTo({ top: 0, behavior: "smooth" }); }, 120);
      if (a === "next") location.hash = nx || partHref(part);
    };
    ov._key = function (e) { if (e.key === "Escape") close(ov); };
    document.addEventListener("keydown", ov._key);
    // Telegram "orqaga" tugmasi bosilsa ham yopilsin
    ov._hash = function () { close(ov); window.removeEventListener("hashchange", ov._hash); };
    window.addEventListener("hashchange", ov._hash);
  }

  function skip(part, n) {
    if (!PARTS.test(part)) return true;
    try { if (window.CEFR_PRO && window.CEFR_PRO.inMock && window.CEFR_PRO.inMock(part, n)) return true; } catch (e) {}
    return false;
  }

  function hook() {
    var T = window.CEFR_TRACK; if (!T || T._fx) return;
    var orig = T.attempt;
    T.attempt = function (part, n, score, total) {
      var r = orig.apply(this, arguments);
      if (!skip(part, n) && total > 0) setTimeout(function () { show(part, n, +score || 0, +total); }, 380);
      return r;
    };
    T._fx = true;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();

  window.CEFR_FX = { show: show };
})();
