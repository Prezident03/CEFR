/*
 * CEFR Companion — kalit (referal) serveri. Cloudflare Workers + D1.
 *
 * Kerakli sozlamalar (Worker → Settings → Variables and Secrets):
 *   BOT_TOKEN  (Secret)  — BotFather bergan token
 *   APP_URL    (Text)    — https://prezident03.github.io/CEFR/
 *   CHANNEL    (Text, ixtiyoriy) — @kanal_username (obuna uchun kalit berish)
 * Bog'lanish (Settings → Bindings): D1 database, nomi DB
 *
 * O'rnatilgach bir marta oching: https://<worker-manzili>/setup
 */

const START_KEYS = 3;      // yangi foydalanuvchiga
const INVITED_BONUS = 2;   // taklif orqali kelgan foydalanuvchiga qo'shimcha
const REF_JOIN = 3;        // taklif qiluvchiga: do'st qo'shilganda
const REF_ACTIVE = 2;      // taklif qiluvchiga: do'st birinchi mashqni bajarganda
const DAILY = 1, STREAK7 = 3, CHAN_BONUS = 2, SCORE_BONUS = 1, SCORE_MAX_DAY = 2;
const SEC_AT = 5, ALL_AT = 15; // faol do'stlar soni: bo'lim / hammasi ochiladi
const CLAIM_DAYS = 7;
const AI_FREE = 2;          // kuniga bepul AI tekshiruvlar (keyin har biri 1 kalit)
const DUEL_WIN = 1, DUEL_MAX_DAY = 3; // bellashuv g'olibiga kalit (kuniga ko'pi bilan)
const ADMINS_DEFAULT = [5633050730]; // ilova egasi (Telegram ID). Qo'shimcha adminlar: ADMIN_IDS = "123,456"
function isAdmin(env, id) {
  const extra = String(env.ADMIN_IDS || "").split(/[\s,]+/).filter(Boolean).map(Number);
  return ADMINS_DEFAULT.concat(extra).includes(Number(id));
}       // kodni ilova ichida kiritish muddati (ro'yxatdan o'tgandan keyin)
const SECTIONS = { reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking" };

let ready = false;
async function ensure(db) {
  if (ready) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT, uname TEXT, ref_by INTEGER, keys INTEGER DEFAULT 0,
      created INTEGER, active INTEGER DEFAULT 0, refs INTEGER DEFAULT 0, arefs INTEGER DEFAULT 0,
      day TEXT, streak INTEGER DEFAULT 0, sday TEXT, scnt INTEGER DEFAULT 0, chan INTEGER DEFAULT 0,
      sec TEXT, spent INTEGER DEFAULT 0)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS unlocks (uid INTEGER, item TEXT, at INTEGER, PRIMARY KEY (uid, item))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS users_ref ON users (ref_by, created)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS tasks (uid INTEGER PRIMARY KEY, kind TEXT, payload TEXT, at INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER, kind TEXT, ref TEXT, score INTEGER, data TEXT, at INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS cards (uid INTEGER PRIMARY KEY, img BLOB, at INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS duels (id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, seed INTEGER, a_s INTEGER, a_ms INTEGER, b_s INTEGER, b_ms INTEGER, created INTEGER, done INTEGER DEFAULT 0)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS groups (id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER, name TEXT, code TEXT UNIQUE, created INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS members (gid INTEGER, uid INTEGER, at INTEGER, PRIMARY KEY (gid, uid))`)
  ]);
  // keyingi versiyalarda qo'shilgan ustunlar (bor bo'lsa — xato beradi, e'tibor bermaymiz)
  for (const col of ["seen INTEGER DEFAULT 0", "exs INTEGER DEFAULT 0", "vip INTEGER DEFAULT 0", "gift INTEGER DEFAULT 0",
    "notify INTEGER DEFAULT 1", "rday TEXT", "aiday TEXT", "aicnt INTEGER DEFAULT 0", "summary TEXT", "sumat INTEGER DEFAULT 0", "dday TEXT", "dcnt INTEGER DEFAULT 0",
    "wk TEXT", "wkexs INTEGER DEFAULT 0", "pwkexs INTEGER DEFAULT 0", "wsent TEXT"]) {
    try { await db.prepare("ALTER TABLE users ADD COLUMN " + col).run(); } catch (e) {}
  }
  ready = true;
}

/* ---------- yordamchilar ---------- */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
function json(obj, status) { return new Response(JSON.stringify(obj), { status: status || 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, CORS) }); }
function today(off) { return new Date(Date.now() + 5 * 3600e3 + (off || 0) * 86400e3).toISOString().slice(0, 10); } // Toshkent vaqti
function weekStart() { const d = new Date(Date.now() + 5 * 3600e3); const wd = (d.getUTCDay() + 6) % 7; d.setUTCHours(0, 0, 0, 0); return d.getTime() - wd * 86400e3 - 5 * 3600e3; }
function weekKey(off) { return new Date(weekStart() + 5 * 3600e3 + (off || 0) * 7 * 86400e3).toISOString().slice(0, 10); } // haftaning dushanbasi (Toshkent)
function nm(u) { return [u.first_name, u.last_name].filter(Boolean).join(" ").slice(0, 60) || "Foydalanuvchi"; }
function shortName(n) { const p = String(n || "").trim().split(/\s+/); return p[0] + (p[1] ? " " + p[1].charAt(0) + "." : ""); }
function esc(s) { return String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
function hex(buf) { return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", typeof key === "string" ? new TextEncoder().encode(key) : key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
}
async function hookSecret(env) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hook:" + env.BOT_TOKEN))).slice(0, 48); }

// Telegram initData imzosini tekshirish
async function verify(initData, env) {
  if (!initData) return null;
  const p = new URLSearchParams(initData), hash = p.get("hash");
  if (!hash) return null;
  p.delete("hash");
  const dcs = [...p.entries()].map(([k, v]) => k + "=" + v).sort().join("\n");
  const secret = await hmac("WebAppData", env.BOT_TOKEN);
  if (hex(await hmac(secret, dcs)) !== hash) return null;
  const age = Date.now() / 1000 - Number(p.get("auth_date") || 0);
  if (age > 7 * 86400) return null;
  try { return JSON.parse(p.get("user")); } catch (e) { return null; }
}

async function tg(env, method, body) {
  try {
    const r = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/" + method, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await r.json();
  } catch (e) { return { ok: false }; }
}
function send(env, chat, text, extra) { return tg(env, "sendMessage", Object.assign({ chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true }, extra || {})); }

let botName = null;
async function botUsername(env) {
  if (env.BOT_USERNAME) return env.BOT_USERNAME.replace(/^@/, "");
  if (botName) return botName;
  const r = await tg(env, "getMe", {});
  botName = r && r.ok ? r.result.username : "";
  return botName;
}
async function refLink(env, id) { return "https://t.me/" + (await botUsername(env)) + "?start=r" + id; }

/* ---------- foydalanuvchi ---------- */
const getUser = (db, id) => db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();

// yangi foydalanuvchi yaratadi (bo'lsa — ismini yangilaydi). {user, isNew}
async function upsert(env, tu, refId) {
  const db = env.DB;
  let u = await getUser(db, tu.id);
  if (u) {
    const n = nm(tu);
    if (u.name !== n || (u.uname || "") !== (tu.username || "")) await db.prepare("UPDATE users SET name = ?, uname = ? WHERE id = ?").bind(n, tu.username || "", tu.id).run();
    return { user: u, isNew: false };
  }
  let ref = null;
  if (refId && refId !== tu.id) { const r = await getUser(db, refId); if (r) ref = r; }
  const keys = START_KEYS + (ref ? INVITED_BONUS : 0);
  await db.prepare("INSERT OR IGNORE INTO users (id, name, uname, ref_by, keys, created) VALUES (?, ?, ?, ?, ?, ?)").bind(tu.id, nm(tu), tu.username || "", ref ? ref.id : null, keys, Date.now()).run();
  if (ref) {
    await db.prepare("UPDATE users SET keys = keys + ?, refs = refs + 1 WHERE id = ?").bind(REF_JOIN, ref.id).run();
    await send(env, ref.id, "🎉 <b>" + esc(nm(tu)) + "</b> sizning havolangiz orqali qo'shildi!\n+" + REF_JOIN + " 🔑 kalit. Do'stingiz birinchi mashqini bajarsa, yana +" + REF_ACTIVE + " 🔑.");
  }
  return { user: await getUser(db, tu.id), isNew: true };
}

async function stateOf(env, id) {
  const db = env.DB, u = await getUser(db, id);
  if (!u) return null;
  const ul = await db.prepare("SELECT item FROM unlocks WHERE uid = ?").bind(id).all();
  return {
    id: u.id, name: u.name, keys: u.keys, active: !!u.active, refs: u.refs, arefs: u.arefs, streak: u.day === today() || u.day === today(-1) ? u.streak : 0,
    dailyDone: u.day === today(), chan: !!u.chan, channel: env.CHANNEL || "", sec: u.sec || "", all: u.arefs >= ALL_AT || !!u.vip, vip: !!u.vip, admin: isAdmin(env, u.id),
    secAt: SEC_AT, allAt: ALL_AT, code: String(u.id), notify: u.notify !== 0, aiFree: Math.max(0, AI_FREE - (u.aiday === today() ? u.aicnt : 0)), ai: !!env.AI, bot: await botUsername(env), canClaim: !u.ref_by && Date.now() - u.created < CLAIM_DAYS * 86400e3, unlocked: (ul.results || []).map(r => r.item), link: await refLink(env, id), invited: !!u.ref_by
  };
}

function costOf(item) { return /^mk\./.test(item) ? 3 : /^(wx|sx)\./.test(item) ? 2 : 1; }

/* ---------- API ---------- */
async function api(path, req, env) {
  const body = await req.json().catch(() => ({}));
  const tu = await verify(body.initData, env);
  if (!tu) return json({ error: "auth" }, 401);
  const db = env.DB;
  const { user } = await upsert(env, tu, null);
  const id = user.id;

  if (path === "/api/me") {
    await db.prepare("UPDATE users SET seen = ? WHERE id = ?").bind(Date.now(), id).run();
    return json(await stateOf(env, id));
  }

  if (path.startsWith("/api/admin/")) {
    if (!isAdmin(env, id)) return json({ error: "forbidden" }, 403);
    return adminApi(path, body, env, user);
  }

  if (path === "/api/unlock") {
    const item = String(body.item || "");
    if (item.startsWith("sec:")) {
      const s = item.slice(4);
      if (!SECTIONS[s]) return json({ error: "bad" }, 400);
      if (user.arefs < SEC_AT) return json({ error: "need_refs" }, 403);
      if (user.sec) return json({ error: "already" }, 409);
      await db.prepare("UPDATE users SET sec = ? WHERE id = ?").bind(s, id).run();
      return json(await stateOf(env, id));
    }
    if (!/^[a-z]{1,3}\d?\.\d{1,4}$/.test(item)) return json({ error: "bad" }, 400);
    const have = await db.prepare("SELECT 1 FROM unlocks WHERE uid = ? AND item = ?").bind(id, item).first();
    if (!have) {
      const c = costOf(item);
      const r = await db.prepare("UPDATE users SET keys = keys - ?, spent = spent + ? WHERE id = ? AND keys >= ?").bind(c, c, id, c).run();
      if (!r.meta || !r.meta.changes) return json({ error: "no_keys" }, 402);
      await db.prepare("INSERT OR IGNORE INTO unlocks (uid, item, at) VALUES (?, ?, ?)").bind(id, item, Date.now()).run();
    }
    return json(await stateOf(env, id));
  }

  if (path === "/api/daily") {
    const t = today();
    if (user.day === t) return json(Object.assign(await stateOf(env, id), { got: 0 }));
    const streak = user.day === today(-1) ? user.streak + 1 : 1;
    const got = DAILY + (streak % 7 === 0 ? STREAK7 : 0);
    await db.prepare("UPDATE users SET day = ?, streak = ?, keys = keys + ? WHERE id = ? AND (day IS NULL OR day <> ?)").bind(t, streak, got, id, t).run();
    return json(Object.assign(await stateOf(env, id), { got }));
  }

  if (path === "/api/event") {
    let got = 0;
    const wk = weekKey();
    if (user.wk === wk) await db.prepare("UPDATE users SET exs = exs + 1, wkexs = wkexs + 1, seen = ? WHERE id = ?").bind(Date.now(), id).run();
    else await db.prepare("UPDATE users SET exs = exs + 1, pwkexs = ?, wk = ?, wkexs = 1, seen = ? WHERE id = ?").bind(user.wk === weekKey(-1) ? user.wkexs || 0 : 0, wk, Date.now(), id).run();
    if (!user.active) {
      const r = await db.prepare("UPDATE users SET active = 1 WHERE id = ? AND active = 0").bind(id).run();
      if (r.meta && r.meta.changes && user.ref_by) {
        await db.prepare("UPDATE users SET keys = keys + ?, arefs = arefs + 1 WHERE id = ?").bind(REF_ACTIVE, user.ref_by).run();
        const ref = await getUser(db, user.ref_by);
        let msg = "✅ <b>" + esc(user.name) + "</b> birinchi mashqini bajardi! +" + REF_ACTIVE + " 🔑";
        if (ref && ref.arefs === SEC_AT) msg += "\n\n🏅 Siz <b>Elchi</b> bo'ldingiz: " + SEC_AT + " ta faol do'st! Endi ilovada bitta bo'limni butunlay ochishingiz mumkin (🔑 sahifasida).";
        if (ref && ref.arefs === ALL_AT) msg += "\n\n👑 " + ALL_AT + " ta faol do'st! Ilovadagi <b>barcha mashqlar umrbod ochildi</b>.";
        await send(env, user.ref_by, msg);
      }
    }
    const pct = Number(body.pct) || 0;
    if (pct >= 90) {
      const t = today(), cnt = user.sday === t ? user.scnt : 0;
      if (cnt < SCORE_MAX_DAY) {
        await db.prepare("UPDATE users SET keys = keys + ?, sday = ?, scnt = ? WHERE id = ?").bind(SCORE_BONUS, t, cnt + 1, id).run();
        got = SCORE_BONUS;
      }
    }
    return json(Object.assign(await stateOf(env, id), { got }));
  }

  if (path === "/api/chan") {
    if (!env.CHANNEL) return json({ error: "no_channel" }, 400);
    if (user.chan) return json(Object.assign(await stateOf(env, id), { got: 0 }));
    const r = await tg(env, "getChatMember", { chat_id: env.CHANNEL, user_id: id });
    const okSt = r && r.ok && ["member", "administrator", "creator"].includes(r.result.status);
    if (!okSt) return json(Object.assign(await stateOf(env, id), { got: 0, notMember: true }));
    await db.prepare("UPDATE users SET chan = 1, keys = keys + ? WHERE id = ? AND chan = 0").bind(CHAN_BONUS, id).run();
    return json(Object.assign(await stateOf(env, id), { got: CHAN_BONUS }));
  }

  if (path === "/api/refs") {
    const rows = await db.prepare("SELECT name, active, created FROM users WHERE ref_by = ? ORDER BY created DESC LIMIT 200").bind(id).all();
    return json({ list: (rows.results || []).map(r => ({ name: shortName(r.name), active: !!r.active, at: r.created })) });
  }

  if (path === "/api/claim") {
    const code = Number(String(body.code || "").replace(/\D/g, ""));
    if (user.ref_by) return json({ error: "already" }, 409);
    if (Date.now() - user.created > CLAIM_DAYS * 86400e3) return json({ error: "too_late" }, 403);
    if (!code || code === id) return json({ error: "bad_code" }, 400);
    const ref = await getUser(db, code);
    if (!ref || ref.ref_by === id) return json({ error: "bad_code" }, 400);
    const r = await db.prepare("UPDATE users SET ref_by = ?, keys = keys + ? WHERE id = ? AND ref_by IS NULL").bind(ref.id, INVITED_BONUS, id).run();
    if (!r.meta || !r.meta.changes) return json({ error: "already" }, 409);
    await db.prepare("UPDATE users SET keys = keys + ?, refs = refs + 1" + (user.active ? ", arefs = arefs + 1" : "") + " WHERE id = ?").bind(REF_JOIN + (user.active ? REF_ACTIVE : 0), ref.id).run();
    await send(env, ref.id, "🎉 <b>" + esc(user.name) + "</b> sizning kodingizni kiritdi! +" + (REF_JOIN + (user.active ? REF_ACTIVE : 0)) + " 🔑");
    return json(Object.assign(await stateOf(env, id), { got: INVITED_BONUS, refName: shortName(ref.name) }));
  }

  const ext = await apiExt(path, body, env, user, req);
  if (ext) return ext;

  if (path === "/api/top") {
    const ws = weekStart();
    const rows = await db.prepare(
      "SELECT r.id AS id, r.name AS name, COUNT(*) AS n FROM users u JOIN users r ON r.id = u.ref_by WHERE u.created >= ? GROUP BY r.id ORDER BY n DESC, r.id LIMIT 10"
    ).bind(ws).all();
    const all = await db.prepare("SELECT id, name, refs AS n FROM users WHERE refs > 0 ORDER BY refs DESC, id LIMIT 10").all();
    const map = list => (list.results || []).map(r => ({ name: shortName(r.name), n: r.n, me: r.id === id }));
    // haftaning eng ko'p mashq qilganlari
    const wk = weekKey();
    const ex = await db.prepare("SELECT id, name, wkexs AS n FROM users WHERE wk = ? AND wkexs > 0 ORDER BY wkexs DESC, seen DESC LIMIT 20").bind(wk).all();
    const mine = user.wk === wk ? user.wkexs || 0 : 0;
    const rank = mine ? ((await db.prepare("SELECT COUNT(*) n FROM users WHERE wk = ? AND wkexs > ?").bind(wk, mine).first()) || {}).n + 1 : null;
    return json({ week: map(rows), all: map(all), ex: map(ex), myEx: mine, myRank: rank, wk });
  }

  return json({ error: "not_found" }, 404);
}


/* ---------- admin ---------- */
const DAY = 86400e3;
function dayStart(off) { const d = new Date(Date.now() + 5 * 3600e3); d.setUTCHours(0, 0, 0, 0); return d.getTime() - 5 * 3600e3 - (off || 0) * DAY; }
async function adminStats(env) {
  const db = env.DB, t0 = dayStart(0), w0 = dayStart(6), m0 = dayStart(29);
  const one = async (sql, ...a) => ((await db.prepare(sql).bind(...a).first()) || {}).n || 0;
  const k = {
    total: await one("SELECT COUNT(*) n FROM users"),
    newToday: await one("SELECT COUNT(*) n FROM users WHERE created >= ?", t0),
    new7: await one("SELECT COUNT(*) n FROM users WHERE created >= ?", w0),
    activeToday: await one("SELECT COUNT(*) n FROM users WHERE seen >= ?", t0),
    active7: await one("SELECT COUNT(*) n FROM users WHERE seen >= ?", w0),
    active30: await one("SELECT COUNT(*) n FROM users WHERE seen >= ?", m0),
    workers: await one("SELECT COUNT(*) n FROM users WHERE active = 1"),
    exs: await one("SELECT COALESCE(SUM(exs),0) n FROM users"),
    invited: await one("SELECT COUNT(*) n FROM users WHERE ref_by IS NOT NULL"),
    keys: await one("SELECT COALESCE(SUM(keys),0) n FROM users"),
    spent: await one("SELECT COALESCE(SUM(spent),0) n FROM users"),
    unlocks: await one("SELECT COUNT(*) n FROM unlocks"),
    vip: await one("SELECT COUNT(*) n FROM users WHERE vip = 1")
  };
  const rows = await db.prepare("SELECT created, seen FROM users WHERE created >= ? OR seen >= ?").bind(dayStart(13), dayStart(13)).all();
  const days = [];
  for (let i = 13; i >= 0; i--) days.push({ d: today(-i).slice(5), from: dayStart(i), to: dayStart(i) + DAY, n: 0, a: 0 });
  (rows.results || []).forEach(r => days.forEach(x => { if (r.created >= x.from && r.created < x.to) x.n++; if (r.seen >= x.from && r.seen < x.to) x.a++; }));
  return { k, days: days.map(x => ({ d: x.d, n: x.n, a: x.a })) };
}
function userRow(r) { return { id: r.id, name: r.name, uname: r.uname || "", keys: r.keys, refs: r.refs, arefs: r.arefs, exs: r.exs || 0, created: r.created, seen: r.seen || 0, vip: !!r.vip, ref_by: r.ref_by || null, spent: r.spent || 0 }; }
async function findUser(db, q) {
  q = String(q || "").trim().replace(/^@/, "");
  if (/^\d+$/.test(q)) return getUser(db, Number(q));
  return db.prepare("SELECT * FROM users WHERE lower(uname) = lower(?)").bind(q).first();
}
async function giveKeys(env, admin, target, n, note, vip) {
  const db = env.DB;
  if (n) await db.prepare("UPDATE users SET keys = MAX(0, keys + ?), gift = gift + ? WHERE id = ?").bind(n, n, target.id).run();
  if (vip != null) await db.prepare("UPDATE users SET vip = ? WHERE id = ?").bind(vip ? 1 : 0, target.id).run();
  let msg = "";
  if (n > 0) msg = "🎁 Sizga admin tomonidan <b>+" + n + " 🔑 kalit</b> berildi!";
  if (n < 0) msg = "🔑 Kalitlaringiz soni o'zgartirildi: " + n + ".";
  if (vip === true) msg += (msg ? "\n" : "") + "👑 Sizga <b>VIP</b> berildi: barcha mashqlar ochiq!";
  if (msg && note) msg += "\n\n💬 " + esc(note);
  if (msg) await send(env, target.id, msg, env.APP_URL ? { reply_markup: { inline_keyboard: [[{ text: "📚 Ilovani ochish", web_app: { url: env.APP_URL } }]] } } : {});
  return userRow(await getUser(db, target.id));
}
async function adminApi(path, body, env, me) {
  const db = env.DB;
  if (path === "/api/admin/stats") return json(await adminStats(env));
  if (path === "/api/admin/users") {
    const q = String(body.q || "").trim().replace(/^@/, ""), sort = { seen: "seen", new: "created", exs: "exs", refs: "refs", keys: "keys" }[body.sort] || "seen";
    const lim = Math.min(100, Number(body.limit) || 50), off = Math.max(0, Number(body.offset) || 0);
    let rows;
    if (q) rows = await db.prepare("SELECT * FROM users WHERE CAST(id AS TEXT) LIKE ? OR lower(name) LIKE lower(?) OR lower(uname) LIKE lower(?) ORDER BY " + sort + " DESC LIMIT ? OFFSET ?").bind(q + "%", "%" + q + "%", q + "%", lim, off).all();
    else rows = await db.prepare("SELECT * FROM users ORDER BY " + sort + " DESC LIMIT ? OFFSET ?").bind(lim, off).all();
    return json({ list: (rows.results || []).map(userRow) });
  }
  if (path === "/api/admin/give") {
    const target = await getUser(db, Number(body.id));
    if (!target) return json({ error: "not_found" }, 404);
    const n = Math.max(-1000, Math.min(1000, Math.round(Number(body.n) || 0)));
    const vip = body.vip === true || body.vip === false ? body.vip : null;
    if (!n && vip == null) return json({ error: "bad" }, 400);
    return json({ user: await giveKeys(env, me, target, n, String(body.note || "").slice(0, 300), vip) });
  }
  return json({ error: "not_found" }, 404);
}


/* =====================================================================
   KENGAYTMALAR: AI (Writing/Speaking), ovozli Speaking, eslatmalar,
   natija kartochkasi, bellashuv, o'qituvchi guruhlari
   ===================================================================== */

/* ---------- AI (Cloudflare Workers AI) ---------- */
const LLM_MODELS = ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/meta/llama-3.1-8b-instruct"];
function aiErr(code, uz) { const e = new Error(code); e.code = code; e.uz = uz; return e; }
async function aiCharge(env, u) {
  const t = today(), used = u.aiday === t ? u.aicnt || 0 : 0;
  if (used < AI_FREE) { await env.DB.prepare("UPDATE users SET aiday = ?, aicnt = ? WHERE id = ?").bind(t, used + 1, u.id).run(); return { paid: 0 }; }
  const r = await env.DB.prepare("UPDATE users SET keys = keys - 1, spent = spent + 1, aiday = ?, aicnt = ? WHERE id = ? AND keys >= 1").bind(t, used + 1, u.id).run();
  if (!r.meta || !r.meta.changes) throw aiErr("no_keys", "Bugungi " + AI_FREE + " ta bepul AI tekshiruv tugadi, keyingisi 1 🔑 turadi — kalitingiz yo'q. Do'st taklif qiling yoki ertaga urinib ko'ring.");
  return { paid: 1 };
}
async function aiRefund(env, uid, ch) {
  if (!ch) return;
  if (ch.paid) await env.DB.prepare("UPDATE users SET keys = keys + 1, spent = spent - 1, aicnt = MAX(0, aicnt - 1) WHERE id = ?").bind(uid).run();
  else await env.DB.prepare("UPDATE users SET aicnt = MAX(0, aicnt - 1) WHERE id = ?").bind(uid).run();
}
function parseJSONLoose(t) {
  if (t && typeof t === "object") return t;
  t = String(t || "").replace(/```json|```/g, "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("no json");
  let j = t.slice(a, b + 1);
  try { return JSON.parse(j); } catch (e) {
    j = j.replace(/,\s*([}\]])/g, "$1").replace(/[\u0000-\u0019]+/g, " ");
    return JSON.parse(j);
  }
}
async function llmJSON(env, prompt, maxTokens) {
  if (!env.AI) throw aiErr("no_ai", "AI hali ulanmagan (Workers AI).");
  const models = env.AI_MODEL ? [env.AI_MODEL].concat(LLM_MODELS) : LLM_MODELS;
  let last = null;
  for (const model of models) {
    try {
      const r = await env.AI.run(model, {
        messages: [
          { role: "system", content: "You are an expert examiner and a kind teacher for the Uzbekistan Multilevel (CEFR) English exam. Explanations must be in Uzbek (Latin script). Reply with ONE valid JSON object only — no markdown, no extra text." },
          { role: "user", content: prompt }
        ],
        max_tokens: maxTokens || 1800, temperature: 0.3
      });
      const out = r && (r.response !== undefined ? r.response : r.result && r.result.response !== undefined ? r.result.response : r);
      return parseJSONLoose(out);
    } catch (e) { last = e; console.log("llm fail", model, e && e.message); }
  }
  throw aiErr("ai_fail", "AI hozir javob bera olmadi (kunlik limit tugagan bo'lishi mumkin). Birozdan keyin urinib ko'ring.");
}
async function transcribe(env, bytes) {
  if (!env.AI) throw aiErr("no_ai", "AI hali ulanmagan.");
  let b64 = ""; const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) b64 += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  b64 = btoa(b64);
  try {
    const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: b64, language: "en" });
    if (r && r.text != null) return String(r.text).trim();
  } catch (e) { console.log("whisper turbo fail", e && e.message); }
  const r2 = await env.AI.run("@cf/openai/whisper", { audio: [...bytes] });
  return String((r2 && r2.text) || "").trim();
}

/* ---------- Speaking savollari (ilovadagi speaking_data.js dan) ---------- */
let SPK = null;
async function speakingBank(env) {
  if (SPK) return SPK;
  try {
    const base = String(env.APP_URL || "").replace(/[?#].*$/, "").replace(/[^/]*$/, "");
    const t = await (await fetch(base + "speaking_data.js")).text();
    SPK = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).mocks;
  } catch (e) { SPK = []; }
  return SPK;
}
const PART_INFO = { "1.1": { secs: 30, d: "~30 soniya" }, "1.2": { secs: 30, d: "~30 soniya" }, "2": { secs: 120, d: "1–2 daqiqa" }, "3": { secs: 120, d: "1–2 daqiqa" } };
function pickQuestion(bank) {
  if (!bank.length) return { part: "1.1", q: "Tell me about your hometown. What do you like most about it?" };
  const m = bank[Math.floor(Math.random() * bank.length)], r = Math.random();
  if (r < 0.35) { const x = m.p11[Math.floor(Math.random() * m.p11.length)]; return { part: "1.1", q: x.q, mock: m.n0 || 0 }; }
  if (r < 0.6) return { part: "2", q: m.p2.qs.join(" "), mock: 0 };
  if (r < 0.8) return { part: "3", q: "Topic: " + m.p3.topic + (m.p3.for && m.p3.for.length ? "\nFOR: " + m.p3.for.join("; ") + "\nAGAINST: " + m.p3.against.join("; ") : ""), mock: 0 };
  const x = m.p12.qs[1 + Math.floor(Math.random() * Math.max(1, m.p12.qs.length - 1))] || m.p12.qs[0]; return { part: "1.2", q: x.q, mock: 0 };
}
async function giveQuestion(env, uid, chat, qq) {
  const pi = PART_INFO[qq.part] || PART_INFO["1.1"];
  await env.DB.prepare("INSERT INTO tasks (uid, kind, payload, at) VALUES (?, 'speak', ?, ?) ON CONFLICT(uid) DO UPDATE SET kind = excluded.kind, payload = excluded.payload, at = excluded.at")
    .bind(uid, JSON.stringify(qq), Date.now()).run();
  await send(env, chat, "🎙 <b>Speaking · Part " + esc(qq.part) + "</b>\n\n❓ <b>" + esc(qq.q).replace(/\n/g, "\n") + "</b>\n\n⏱ " + pi.d + " gapiring va shu chatga <b>ovozli xabar</b> yuboring.\n🤖 AI nutqingizni matnga aylantirib, baho va maslahat beradi.\n\n<i>Kuniga " + AI_FREE + " ta tekshiruv bepul, keyin 1 🔑.</i>");
}
function speakPrompt(qq, transcript, secs) {
  return [
    "Assess this candidate's spoken answer for the Uzbekistan Multilevel exam, Speaking Part " + qq.part + ".",
    "QUESTION: " + qq.q,
    "The answer was transcribed automatically by speech recognition (" + secs + " seconds of audio). Ignore punctuation and obvious recognition errors.",
    "TRANSCRIPT: <<<" + transcript + ">>>",
    'Return JSON: {"level":"below B1|B1|B2|C1","score":0-100,"criteria":[{"name":"Ravonlik","score":0-10,"uz":"..."},{"name":"Lug\'at","score":0-10,"uz":"..."},{"name":"Grammatika","score":0-10,"uz":"..."},{"name":"Savolga javob","score":0-10,"uz":"..."}],"good":["what was good (Uzbek)"],"fix":[{"orig":"exact wrong fragment","fix":"correction","uz":"short Uzbek explanation"}],"tips":["2-3 concrete tips in Uzbek"],"words":[{"en":"useful phrase for this topic","uz":"meaning"}],"better":"an improved model answer in English (same ideas, one level higher, natural spoken style, max 120 words)"}',
    "Be specific to THIS answer, honest and encouraging. If the answer is very short or off-topic, say so and give a low score."
  ].join("\n");
}
function fmtSpeak(r, transcript) {
  const L = [];
  L.push("📝 <b>Siz aytdingiz:</b>\n<i>«" + esc(transcript.slice(0, 900)) + "»</i>");
  L.push("🎯 <b>Taxminiy daraja: " + esc(r.level || "—") + "</b>" + (r.score != null ? " · " + Math.round(r.score) + "%" : ""));
  (r.criteria || []).slice(0, 4).forEach(c => L.push("• <b>" + esc(c.name) + "</b> " + Math.round(+c.score || 0) + "/10 — " + esc(c.uz || "")));
  if (r.good && r.good.length) L.push("✅ <b>Yaxshi:</b> " + esc(r.good.slice(0, 3).join("; ")));
  if (r.fix && r.fix.length) L.push("✏️ <b>Tuzatishlar:</b>\n" + r.fix.slice(0, 4).map(f => "«" + esc(f.orig) + "» → <b>" + esc(f.fix) + "</b>" + (f.uz ? " — " + esc(f.uz) : "")).join("\n"));
  if (r.tips && r.tips.length) L.push("💡 <b>Maslahat:</b>\n" + r.tips.slice(0, 3).map(t => "— " + esc(t)).join("\n"));
  if (r.words && r.words.length) L.push("📚 <b>Foydali iboralar:</b> " + r.words.slice(0, 4).map(w => "<b>" + esc(w.en) + "</b> (" + esc(w.uz) + ")").join(", "));
  if (r.better) L.push("⭐ <b>Yaxshiroq variant:</b>\n<i>" + esc(String(r.better).slice(0, 900)) + "</i>");
  L.push("🔁 Yangi savol: /speaking");
  let t = L.join("\n\n");
  if (t.length > 4000) t = t.slice(0, 3990) + "…";
  return t;
}
async function handleVoice(env, m) {
  const db = env.DB, v = m.voice || m.audio || m.video_note;
  const { user } = await upsert(env, m.from, null);
  const task = await db.prepare("SELECT * FROM tasks WHERE uid = ?").bind(user.id).first();
  if (!task) { await send(env, m.chat.id, "🎙 Avval savol oling: /speaking — keyin javobingizni ovozli xabar qilib yuboring."); return; }
  if (!env.AI) { await send(env, m.chat.id, "⚠️ AI hali ulanmagan. Admin Cloudflare'da Workers AI'ni ulashi kerak."); return; }
  if ((v.duration || 0) < 4) { await send(env, m.chat.id, "🤏 Juda qisqa. Kamida 10–20 soniya gapiring."); return; }
  if ((v.duration || 0) > 240) { await send(env, m.chat.id, "⏱ 4 daqiqadan oshmasin. Qisqaroq javob yozib yuboring."); return; }
  let ch = null;
  try { ch = await aiCharge(env, user); } catch (e) { await send(env, m.chat.id, "🔑 " + e.uz); return; }
  await tg(env, "sendChatAction", { chat_id: m.chat.id, action: "typing" });
  const wait = await send(env, m.chat.id, "⏳ Nutqingiz tahlil qilinmoqda… (15–40 soniya)");
  try {
    const f = await tg(env, "getFile", { file_id: v.file_id });
    if (!f || !f.ok) throw aiErr("file", "Ovozli xabarni yuklab bo'lmadi.");
    const ab = await (await fetch("https://api.telegram.org/file/bot" + env.BOT_TOKEN + "/" + f.result.file_path)).arrayBuffer();
    const text = await transcribe(env, new Uint8Array(ab));
    if (!text || text.split(/\s+/).length < 4) throw aiErr("empty", "Nutq aniqlanmadi. Jimroq joyda, telefonni yaqinroq tutib qayta yozing.");
    const qq = JSON.parse(task.payload);
    const r = await llmJSON(env, speakPrompt(qq, text, v.duration || 0), 1400);
    await db.prepare("INSERT INTO results (uid, kind, ref, score, data, at) VALUES (?, 'speak', ?, ?, ?, ?)").bind(user.id, qq.part, Math.round(+r.score || 0), JSON.stringify({ q: qq.q, t: text, r }).slice(0, 20000), Date.now()).run();
    await send(env, m.chat.id, fmtSpeak(r, text), { reply_markup: { inline_keyboard: [[{ text: "📚 Ilovani ochish", web_app: { url: env.APP_URL } }]] } });
  } catch (e) {
    console.log("voice fail", e && (e.message || e));
    await aiRefund(env, user.id, ch);
    await send(env, m.chat.id, "⚠️ " + (e.uz || "Xatolik yuz berdi. Qayta urinib ko'ring.") + (ch && ch.paid ? " (Kalitingiz qaytarildi.)" : ""));
  }
  if (wait && wait.ok) await tg(env, "deleteMessage", { chat_id: m.chat.id, message_id: wait.result.message_id });
}

/* ---------- Kunlik eslatmalar (Cron Trigger) ---------- */
async function remind(env) {
  const db = env.DB, t = today(), t0 = dayStart(0), batch = Math.min(45, Number(env.REMIND_BATCH) || 40);
  // uzoq (8+ kun) kirmaganlarga — har 3 kunda bir marta: ular so'rovning o'zida chiqarib tashlanadi,
  // aks holda har 10 daqiqada qayta tanlanib, boshqalarning navbatini egallab qolardi.
  const rows = await db.prepare("SELECT * FROM users WHERE notify = 1 AND (rday IS NULL OR rday <> ?) AND COALESCE(seen, 0) < ? AND created < ?" +
    " AND NOT (COALESCE(seen, 0) <= ? AND rday IS NOT NULL AND rday > ?) ORDER BY seen DESC LIMIT ?")
    .bind(t, t0, t0, t0 - 8 * DAY, today(-3), batch).all();
  const list = rows.results || [];
  if (!list.length) return { sent: 0, off: 0, checked: 0 };
  // avval belgilab qo'yamiz (bitta so'rov): xabar yuborish o'rtasida xato bo'lsa ham, keyingi safar takror yuborilmaydi.
  // (Bepul tarifda bitta ishga tushishda D1 so'rovlari soni cheklangan — har foydalanuvchiga alohida UPDATE qilinmaydi.)
  await db.prepare("UPDATE users SET rday = ? WHERE id IN (" + list.map(() => "?").join(",") + ")").bind(t, ...list.map(u => u.id)).run();
  let sent = 0;
  const off = [];
  for (const u of list) {
    const since = u.seen ? Math.floor((t0 - u.seen) / DAY) : 99;
    const name = esc(String(u.name || "").split(" ")[0] || "do'st");
    let msg;
    if (u.day === today(-1) && u.streak > 0) msg = "🔥 " + name + ", <b>" + u.streak + " kunlik seriyangiz</b> bugun uzilib qolmasin!\nBitta mashq kifoya — 5 daqiqa ajrating 💪\n\n🎁 Har kuni kirganingiz uchun +1 🔑";
    else if (!u.seen) msg = "👋 " + name + ", ilovani hali ochmadingiz!\n\nMultilevel'ga tayyorgarlik: 950+ mashq, imtihon audiolari, Speaking mock. Dastlabki mashqlar bepul 👇";
    else if (since <= 3) msg = "📚 " + name + ", bugun hali mashq qilmadingiz.\n10 daqiqa — bitta Reading yoki Listening. Har kungi kichik qadam imtihonda katta natija beradi 🎯\n\n🎁 Kirsangiz +1 🔑";
    else msg = "👀 " + name + ", sizni sog'indik! Imtihon yaqinlashyapti — bugun bitta mashqdan boshlang.\n\n🎙 Yangi: /speaking — ovozli javobingizni AI baholaydi!";
    const r = await send(env, u.id, msg, { reply_markup: { inline_keyboard: [[{ text: "📚 Mashq qilish", web_app: { url: env.APP_URL } }]] } });
    if (r && r.ok) sent++;
    else if (r && (r.error_code === 403 || r.error_code === 400)) off.push(u.id);
  }
  // botni bloklaganlarga boshqa yubormaymiz
  if (off.length) await db.prepare("UPDATE users SET notify = 0 WHERE id IN (" + off.map(() => "?").join(",") + ")").bind(...off).run();
  return { sent, off: off.length, checked: list.length };
}

/* ---------- Haftalik natija xabari (yakshanba kechqurun) ---------- */
function isSunday() { return new Date(Date.now() + 5 * 3600e3).getUTCDay() === 0; }
async function digest(env) {
  const db = env.DB, t = today(), wk = weekKey(), batch = Math.min(45, Number(env.REMIND_BATCH) || 40);
  const rows = await db.prepare("SELECT * FROM users WHERE notify = 1 AND wk = ? AND wkexs > 0 AND (wsent IS NULL OR wsent <> ?) ORDER BY wkexs DESC LIMIT ?").bind(wk, t, batch).all();
  const list = rows.results || [];
  if (!list.length) return { sent: 0, checked: 0 };
  await db.prepare("UPDATE users SET wsent = ?, rday = ? WHERE id IN (" + list.map(() => "?").join(",") + ")").bind(t, t, ...list.map(u => u.id)).run();
  const all = (await db.prepare("SELECT wkexs FROM users WHERE wk = ? AND wkexs > 0 ORDER BY wkexs DESC").bind(wk).all()).results || [];
  const rankOf = n => all.filter(r => r.wkexs > n).length + 1;
  let sent = 0;
  const off = [];
  for (const u of list) {
    let sum = {}; try { sum = JSON.parse(u.summary || "{}") || {}; } catch (e) {}
    const name = esc(String(u.name || "").split(" ")[0] || "do'st"), n = u.wkexs, pn = u.pwkexs || 0;
    const L = ["📊 <b>" + name + ", haftalik natijangiz</b>", "",
      "✅ Bu hafta: <b>" + n + " ta mashq</b>" + (pn ? (n > pn ? " (o'tgan haftadan +" + (n - pn) + " 📈)" : n < pn ? " (o'tgan hafta " + pn + " ta edi)" : " (o'tgan haftadek)") : "")];
    if (sum.week) L.push("⏱ Mashq vaqti: <b>" + sum.week + " daqiqa</b>");
    if (sum.acc != null) L.push("🎯 O'rtacha natija: <b>" + sum.acc + "%</b>");
    const streak = u.day === today() || u.day === today(-1) ? u.streak : 0;
    if (streak > 1) L.push("🔥 Ketma-ket: <b>" + streak + " kun</b>");
    L.push("🏆 Haftalik reytingda: <b>" + rankOf(n) + "-o'rin</b> (" + all.length + " kishi ichida)");
    if (sum.weak && sum.weak.length) L.push("", "📕 Ko'proq ishlash kerak: <i>" + esc(sum.weak[0]) + "</i>");
    L.push("", n >= 15 ? "Zo'r hafta! Shu sur'atda davom eting 💪" : "Keyingi hafta kuniga bitta mashq — imtihonda katta farq qiladi 🎯");
    const r = await send(env, u.id, L.join("\n"), { reply_markup: { inline_keyboard: [[{ text: "📚 Mashq qilish", web_app: { url: env.APP_URL } }]] } });
    if (r && r.ok) sent++;
    else if (r && (r.error_code === 403 || r.error_code === 400)) off.push(u.id);
  }
  if (off.length) await db.prepare("UPDATE users SET notify = 0 WHERE id IN (" + off.map(() => "?").join(",") + ")").bind(...off).run();
  return { sent, off: off.length, checked: list.length };
}

/* ---------- Guruhlar ---------- */
function gcode() { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let c = ""; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]; return c; }
async function joinGroup(env, uid, code) {
  const g = await env.DB.prepare("SELECT * FROM groups WHERE code = ?").bind(String(code || "").toUpperCase().trim()).first();
  if (!g) return { error: "bad_code" };
  if (g.owner === uid) return { error: "own" };
  const r = await env.DB.prepare("INSERT OR IGNORE INTO members (gid, uid, at) VALUES (?, ?, ?)").bind(g.id, uid, Date.now()).run();
  if (r.meta && r.meta.changes) {
    const u = await getUser(env.DB, uid);
    await send(env, g.owner, "👩‍🏫 <b>" + esc(u ? u.name : "Yangi o'quvchi") + "</b> «" + esc(g.name) + "» guruhingizga qo'shildi.");
  }
  return { group: { id: g.id, name: g.name } };
}

/* ---------- API kengaytmalari ---------- */
async function apiExt(path, body, env, user, req) {
  const db = env.DB, id = user.id;

  if (path === "/api/ai/ask") {
    const prompt = String(body.prompt || "");
    if (prompt.length < 50 || prompt.length > 16000) return json({ error: "bad", uz: "So'rov noto'g'ri." }, 400);
    let ch;
    try { ch = await aiCharge(env, user); } catch (e) { return json({ error: e.code, uz: e.uz }, 402); }
    try {
      const r = await llmJSON(env, prompt + "\n\nIMPORTANT: keep the whole JSON compact (strings short, at most 12 notes).", 2200);
      await db.prepare("INSERT INTO results (uid, kind, ref, score, data, at) VALUES (?, ?, ?, ?, ?, ?)").bind(id, String(body.kind || "ai").slice(0, 20), String(body.ref || "").slice(0, 40), Math.round(+r.overall || +r.score || 0), "", Date.now()).run();
      const u = await getUser(db, id);
      return json({ result: r, keys: u.keys, aiFree: Math.max(0, AI_FREE - (u.aiday === today() ? u.aicnt : 0)) });
    } catch (e) {
      await aiRefund(env, id, ch);
      return json({ error: e.code || "ai_fail", uz: e.uz || "AI javob bera olmadi." }, 503);
    }
  }

  if (path === "/api/voice/start") {
    const q = String(body.q || "").slice(0, 900), part = String(body.part || "1.1");
    if (q.length < 5) return json({ error: "bad" }, 400);
    await giveQuestion(env, id, id, { part: PART_INFO[part] ? part : "1.1", q });
    return json({ ok: true, bot: await botUsername(env) });
  }
  if (path === "/api/voice/results") {
    const rows = await db.prepare("SELECT ref, score, data, at FROM results WHERE uid = ? AND kind = 'speak' ORDER BY at DESC LIMIT 10").bind(id).all();
    return json({ list: (rows.results || []).map(r => { let d = {}; try { d = JSON.parse(r.data); } catch (e) {} return { part: r.ref, score: r.score, at: r.at, q: d.q, t: d.t, level: d.r && d.r.level }; }) });
  }

  if (path === "/api/notify") {
    await db.prepare("UPDATE users SET notify = ? WHERE id = ?").bind(body.on ? 1 : 0, id).run();
    return json(await stateOf(env, id));
  }

  if (path === "/api/card") {
    const m = String(body.img || "").match(/^data:image\/jpeg;base64,(.+)$/);
    if (!m || m[1].length > 1800000) return json({ error: "bad" }, 400);
    const bin = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)), at = Date.now();
    await db.prepare("INSERT INTO cards (uid, img, at) VALUES (?, ?, ?) ON CONFLICT(uid) DO UPDATE SET img = excluded.img, at = excluded.at").bind(id, bin, at).run();
    const url = new URL(req.url).origin + "/card/" + id + "_" + at + ".jpg";
    if (body.send !== false) {
      await tg(env, "sendPhoto", { chat_id: id, photo: url, caption: "📸 Natijangiz kartochkasi! Saqlab oling va Instagram/Telegram story'ga joylang.\n\n" + (await refLink(env, id)) });
    }
    return json({ url });
  }

  if (path === "/api/duel/new") {
    const seed = 1 + Math.floor(Math.random() * 2147483000);
    const r = await db.prepare("INSERT INTO duels (a, seed, created) VALUES (?, ?, ?)").bind(id, seed, Date.now()).run();
    const did = r.meta.last_row_id;
    return json({ id: did, seed, link: "https://t.me/" + (await botUsername(env)) + "?start=d" + did });
  }
  if (path === "/api/duel/get" || path === "/api/duel/submit") {
    const did = Number(body.id);
    let d = await db.prepare("SELECT * FROM duels WHERE id = ?").bind(did).first();
    if (!d) return json({ error: "not_found" }, 404);
    if (path === "/api/duel/submit") {
      const sc = Math.max(0, Math.min(20, Math.round(+body.s || 0))), ms = Math.max(0, Math.round(+body.ms || 0));
      if (d.a === id && d.a_s == null) await db.prepare("UPDATE duels SET a_s = ?, a_ms = ? WHERE id = ?").bind(sc, ms, did).run();
      else if (d.a !== id && (d.b == null || d.b === id) && d.b_s == null) await db.prepare("UPDATE duels SET b = ?, b_s = ?, b_ms = ? WHERE id = ? AND (b IS NULL OR b = ?)").bind(id, sc, ms, did, id).run();
      d = await db.prepare("SELECT * FROM duels WHERE id = ?").bind(did).first();
      if (d.a_s != null && d.b_s != null && !d.done) {
        await db.prepare("UPDATE duels SET done = 1 WHERE id = ?").bind(did).run();
        const A = await getUser(db, d.a), B = await getUser(db, d.b);
        let win = d.a_s > d.b_s ? A : d.b_s > d.a_s ? B : (d.a_ms <= d.b_ms ? A : B);
        let prize = 0;
        if (win) {
          const cnt = win.dday === today() ? win.dcnt : 0;
          if (cnt < DUEL_MAX_DAY) { prize = DUEL_WIN; await db.prepare("UPDATE users SET keys = keys + ?, dday = ?, dcnt = ? WHERE id = ?").bind(DUEL_WIN, today(), cnt + 1, win.id).run(); }
        }
        const line = esc(shortName(A.name)) + " <b>" + d.a_s + "</b> : <b>" + d.b_s + "</b> " + esc(shortName(B.name));
        for (const p of [A, B]) {
          const me = p.id === win.id;
          await send(env, p.id, "⚔️ <b>Bellashuv natijasi</b>\n\n" + line + "\n\n" + (me ? "🏆 Siz yutdingiz!" + (prize ? " +" + prize + " 🔑" : "") : "Bu safar " + esc(shortName(win.name)) + " yutdi. Qasos olasizmi? 😉"), { reply_markup: { inline_keyboard: [[{ text: "⚔️ Yangi bellashuv", web_app: { url: env.APP_URL.replace(/#.*$/, "") + "#/duel" } }]] } });
        }
      }
    }
    const A = await getUser(db, d.a), B = d.b ? await getUser(db, d.b) : null;
    const me = d.a === id ? "a" : d.b === id ? "b" : null;
    return json({ id: d.id, seed: d.seed, me, done: !!(d.a_s != null && d.b_s != null),
      a: { name: shortName(A ? A.name : "?"), s: d.a_s, ms: d.a_ms }, b: B ? { name: shortName(B.name), s: d.b_s, ms: d.b_ms } : null,
      canPlay: (me === "a" && d.a_s == null) || (me === "b" && d.b_s == null) || (!me && !d.b) });
  }
  if (path === "/api/duel/mine") {
    const rows = await db.prepare("SELECT * FROM duels WHERE a = ? OR b = ? ORDER BY created DESC LIMIT 15").bind(id, id).all();
    const out = [];
    for (const d of rows.results || []) {
      const o = d.a === id ? d.b : d.a, ou = o ? await getUser(db, o) : null;
      out.push({ id: d.id, other: ou ? shortName(ou.name) : null, my: d.a === id ? d.a_s : d.b_s, their: d.a === id ? d.b_s : d.a_s, at: d.created });
    }
    return json({ list: out });
  }

  if (path === "/api/sync") {
    const s = JSON.stringify(body.sum || {}).slice(0, 6000);
    await db.prepare("UPDATE users SET summary = ?, sumat = ?, seen = ? WHERE id = ?").bind(s, Date.now(), Date.now(), id).run();
    return json({ ok: true });
  }
  if (path === "/api/group/create") {
    const name = String(body.name || "").trim().slice(0, 60);
    if (name.length < 2) return json({ error: "bad", uz: "Guruh nomini yozing." }, 400);
    const n = await db.prepare("SELECT COUNT(*) n FROM groups WHERE owner = ?").bind(id).first();
    if (n && n.n >= 20) return json({ error: "limit", uz: "Ko'pi bilan 20 ta guruh." }, 400);
    let code, ok = false;
    for (let i = 0; i < 5 && !ok; i++) { code = gcode(); const r = await db.prepare("INSERT OR IGNORE INTO groups (owner, name, code, created) VALUES (?, ?, ?, ?)").bind(id, name, code, Date.now()).run(); ok = r.meta && r.meta.changes; }
    return json({ code, link: "https://t.me/" + (await botUsername(env)) + "?start=g" + code });
  }
  if (path === "/api/group/join") {
    const r = await joinGroup(env, id, body.code);
    if (r.error) return json({ error: r.error, uz: r.error === "own" ? "Bu o'zingizning guruhingiz." : "Bunday guruh kodi topilmadi." }, 400);
    return json(r);
  }
  if (path === "/api/group/leave") {
    await db.prepare("DELETE FROM members WHERE gid = ? AND uid = ?").bind(Number(body.id), id).run();
    return json({ ok: true });
  }
  if (path === "/api/group/delete") {
    const g = await db.prepare("SELECT * FROM groups WHERE id = ? AND owner = ?").bind(Number(body.id), id).first();
    if (!g) return json({ error: "forbidden" }, 403);
    await db.batch([db.prepare("DELETE FROM members WHERE gid = ?").bind(g.id), db.prepare("DELETE FROM groups WHERE id = ?").bind(g.id)]);
    return json({ ok: true });
  }
  if (path === "/api/group/mine") {
    const own = await db.prepare("SELECT g.*, (SELECT COUNT(*) FROM members m WHERE m.gid = g.id) AS cnt FROM groups g WHERE owner = ? ORDER BY created DESC").bind(id).all();
    const joined = await db.prepare("SELECT g.id, g.name, u.name AS owner FROM members m JOIN groups g ON g.id = m.gid LEFT JOIN users u ON u.id = g.owner WHERE m.uid = ?").bind(id).all();
    const bot = await botUsername(env);
    return json({ owned: (own.results || []).map(g => ({ id: g.id, name: g.name, code: g.code, cnt: g.cnt, link: "https://t.me/" + bot + "?start=g" + g.code })), joined: (joined.results || []).map(g => ({ id: g.id, name: g.name, owner: shortName(g.owner || "") })) });
  }
  if (path === "/api/group/view") {
    const g = await db.prepare("SELECT * FROM groups WHERE id = ?").bind(Number(body.id)).first();
    if (!g || (g.owner !== id && !isAdmin(env, id))) return json({ error: "forbidden" }, 403);
    const rows = await db.prepare("SELECT u.id, u.name, u.uname, u.seen, u.exs, u.summary, u.sumat, m.at FROM members m JOIN users u ON u.id = m.uid WHERE m.gid = ? ORDER BY u.seen DESC").bind(g.id).all();
    const sp = await db.prepare("SELECT r.uid, COUNT(*) n, AVG(r.score) avg FROM results r JOIN members m ON m.uid = r.uid AND m.gid = ? WHERE r.kind = 'speak' GROUP BY r.uid").bind(g.id).all();
    const spm = {}; (sp.results || []).forEach(x => spm[x.uid] = { n: x.n, avg: Math.round(x.avg || 0) });
    return json({ group: { id: g.id, name: g.name, code: g.code, link: "https://t.me/" + (await botUsername(env)) + "?start=g" + g.code },
      members: (rows.results || []).map(u => { let s = null; try { s = JSON.parse(u.summary || "null"); } catch (e) {} return { id: u.id, name: u.name, uname: u.uname || "", seen: u.seen || 0, exs: u.exs || 0, joined: u.at, sum: s, speak: spm[u.id] || null }; }) });
  }
  if (path === "/api/group/kick") {
    const g = await db.prepare("SELECT * FROM groups WHERE id = ? AND owner = ?").bind(Number(body.id), id).first();
    if (!g) return json({ error: "forbidden" }, 403);
    await db.prepare("DELETE FROM members WHERE gid = ? AND uid = ?").bind(g.id, Number(body.uid)).run();
    return json({ ok: true });
  }
  return null;
}

/* ---------- Bot kengaytmalari ---------- */
async function startExt(m, arg, env, appBtn) {
  const base = String(env.APP_URL || "").replace(/#.*$/, "");
  if (arg[0] === "d") {
    const d = await env.DB.prepare("SELECT * FROM duels WHERE id = ?").bind(Number(arg.slice(1))).first();
    const { user, isNew } = await upsert(env, m.from, d && d.a !== m.from.id ? d.a : null);
    if (!d) { await send(env, m.chat.id, "Bellashuv topilmadi.", { reply_markup: { inline_keyboard: [[appBtn]] } }); return; }
    const A = await getUser(env.DB, d.a);
    await send(env, m.chat.id, (isNew ? "👋 Xush kelibsiz! Sizga " + user.keys + " 🔑 kalit berildi.\n\n" : "") + "⚔️ <b>" + esc(A ? A.name : "Do'stingiz") + "</b> sizni <b>so'z bellashuviga</b> chaqirdi!\n10 ta savol · har biriga 12 soniya. Kim ko'proq to'g'ri topadi? 🏆", { reply_markup: { inline_keyboard: [[{ text: "⚔️ Bellashuvni boshlash", web_app: { url: base + "#/duel/" + d.id } }]] } });
    return;
  }
  if (arg[0] === "g" || arg[0] === "G") {
    const { user } = await upsert(env, m.from, null);
    const r = await joinGroup(env, user.id, arg.slice(1));
    if (r.error) { await send(env, m.chat.id, r.error === "own" ? "Bu o'zingizning guruhingiz 🙂" : "Guruh topilmadi.", { reply_markup: { inline_keyboard: [[appBtn]] } }); return; }
    await send(env, m.chat.id, "✅ Siz <b>«" + esc(r.group.name) + "»</b> guruhiga qo'shildingiz! O'qituvchingiz natijalaringizni ko'rib boradi.\n\nMashqlarni boshlang 👇", { reply_markup: { inline_keyboard: [[appBtn]] } });
  }
}
async function botExt(m, text, env, ctx, appBtn) {
  if (m.voice || m.audio || m.video_note) {
    const job = handleVoice(env, m).catch(e => console.log("voice error", e && e.stack));
    if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
    return true;
  }
  if (text.startsWith("/speaking")) {
    const { user } = await upsert(env, m.from, null);
    const qq = pickQuestion(await speakingBank(env));
    await giveQuestion(env, user.id, m.chat.id, qq);
    return true;
  }
  if (text.startsWith("/eslatma")) {
    const { user } = await upsert(env, m.from, null);
    const on = user.notify === 0 ? 1 : 0;
    await env.DB.prepare("UPDATE users SET notify = ? WHERE id = ?").bind(on, user.id).run();
    await send(env, m.chat.id, on ? "🔔 Kunlik eslatma yoqildi. Kechqurun mashq qilmagan bo'lsangiz, eslatib qo'yaman." : "🔕 Kunlik eslatma o'chirildi. Qayta yoqish: /eslatma");
    return true;
  }
  return false;
}

/* ---------- bot (webhook) ---------- */
async function onUpdate(upd, env, ctx) {
  const m = upd.message;
  if (!m || !m.from || m.chat.type !== "private") return;
  const text = String(m.text || "");
  const appBtn = { text: "📚 Ilovani ochish", web_app: { url: env.APP_URL } };
  if (await botExt(m, text, env, ctx, appBtn)) return;

  if (text.startsWith("/start")) {
    const arg = text.split(/\s+/)[1] || "";
    let refId = /^r\d+$/.test(arg) ? Number(arg.slice(1)) : null;
    if (/^d\d+$/.test(arg) || /^g[A-Z0-9]{6}$/i.test(arg)) { await startExt(m, arg, env, appBtn); return; }
    const { user, isNew } = await upsert(env, m.from, refId);
    const link = await refLink(env, user.id);
    let t = "👋 Salom, <b>" + esc(m.from.first_name || "do'st") + "</b>!\n\n" +
      "<b>CEFR Companion</b> — Multilevel imtihoniga tayyorgarlik: Reading, Listening, Writing va Speaking mashqlari, mock testlar va statistika.\n\n";
    if (isNew) t += "🎁 Sizga <b>" + user.keys + " 🔑 kalit</b> berildi" + (user.ref_by ? " (do'stingiz taklifi uchun bonus bilan)" : "") + ". Kalit bilan yopiq mashqlarni ochasiz.\n\n";
    t += "🔑 <b>Ko'proq kalit olish:</b> do'stlaringizni taklif qiling — har biri uchun +" + REF_JOIN + " 🔑, u birinchi mashqini bajarsa yana +" + REF_ACTIVE + " 🔑.\n\nSizning havolangiz:\n" + link;
    const share = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent("Multilevel imtihoniga birga tayyorlanamiz! Reading, Listening, Writing, Speaking — hammasi bitta ilovada 👇");
    await send(env, m.chat.id, t, { reply_markup: { inline_keyboard: [[appBtn], [{ text: "📨 Do'stlarni taklif qilish", url: share }]] } });
    return;
  }
  if (text.startsWith("/kalit") || text.startsWith("/keys")) {
    await upsert(env, m.from, null);
    const s = await stateOf(env, m.from.id);
    await send(env, m.chat.id, "🔑 Kalitlaringiz: <b>" + s.keys + "</b>\n👥 Taklif qilganlar: " + s.refs + " (faol: " + s.arefs + ")\n🔥 Ketma-ket kunlar: " + s.streak + "\n\nHavolangiz:\n" + s.link, { reply_markup: { inline_keyboard: [[appBtn]] } });
    return;
  }
  if (isAdmin(env, m.from.id) && (text.startsWith("/admin") || text.startsWith("/give") || text.startsWith("/user"))) {
    const appAdmin = env.APP_URL ? { inline_keyboard: [[{ text: "🛠 Admin panel", web_app: { url: env.APP_URL.replace(/#.*$/, "") + "#/admin" } }]] } : undefined;
    if (text.startsWith("/admin")) {
      const { k } = await adminStats(env);
      await send(env, m.chat.id, "🛠 <b>Admin panel</b>\n\n👥 Jami foydalanuvchi: <b>" + k.total + "</b>\n🆕 Bugun yangi: <b>" + k.newToday + "</b> · 7 kunda: " + k.new7 +
        "\n🟢 Bugun faol: <b>" + k.activeToday + "</b> · 7 kunda: " + k.active7 + "\n✅ Mashq bajarganlar: " + k.workers + " · jami mashq: " + k.exs +
        "\n📨 Taklif orqali kelgan: " + k.invited + "\n🔑 Kalitlar (jami balans): " + k.keys + " · sarflangan: " + k.spent +
        "\n\nBuyruqlar:\n<code>/give ID 10 izoh</code> — kalit berish (minus bilan — olish)\n<code>/give @username 5</code>\n<code>/user ID</code> — ma'lumot", { reply_markup: appAdmin });
      return;
    }
    const a = text.split(/\s+/);
    const target = await findUser(env.DB, a[1]);
    if (!target) { await send(env, m.chat.id, "Foydalanuvchi topilmadi. ID yoki @username yozing."); return; }
    if (text.startsWith("/user")) {
      const u = userRow(target);
      await send(env, m.chat.id, "👤 <b>" + esc(u.name) + "</b>" + (u.uname ? " @" + esc(u.uname) : "") + "\nID: <code>" + u.id + "</code>\n🔑 " + u.keys + " · 👥 " + u.refs + " (faol " + u.arefs + ") · ✅ " + u.exs + " mashq" + (u.vip ? " · 👑 VIP" : ""));
      return;
    }
    const n = Math.round(Number(a[2]) || 0);
    if (!n) { await send(env, m.chat.id, "Miqdorni yozing: <code>/give " + target.id + " 10</code>"); return; }
    const u = await giveKeys(env, null, target, n, a.slice(3).join(" "), null);
    await send(env, m.chat.id, "✅ " + esc(u.name) + ": " + (n > 0 ? "+" : "") + n + " 🔑 → endi " + u.keys + " 🔑");
    return;
  }
  if (text.startsWith("/top")) {
    const ws = weekStart();
    const rows = await env.DB.prepare("SELECT r.name AS name, COUNT(*) AS n FROM users u JOIN users r ON r.id = u.ref_by WHERE u.created >= ? GROUP BY r.id ORDER BY n DESC LIMIT 10").bind(ws).all();
    const list = (rows.results || []).map((r, i) => (i + 1) + ". " + esc(shortName(r.name)) + " — " + r.n).join("\n") || "Bu hafta hali hech kim yo'q. Birinchi bo'ling!";
    await send(env, m.chat.id, "🏆 <b>Haftaning eng faol taklif qiluvchilari</b>\n\n" + list);
    return;
  }
  await send(env, m.chat.id, "Ilovani ochish uchun pastdagi tugmani bosing. Buyruqlar: /kalit — kalitlarim, /top — reyting.", { reply_markup: { inline_keyboard: [[appBtn]] } });
}

export default {
  async scheduled(event, env, ctx) {
    if (!env.BOT_TOKEN || !env.DB) return;
    await ensure(env.DB);
    // yakshanba: avval haftalik natija (bir ishga tushishda bittasi — subrequest cheklovi)
    ctx.waitUntil((async () => { if (isSunday()) { const d = await digest(env); if (d.checked) return; } await remind(env); })());
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname.replace(/\/+$/, "") || "/";
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (!env.BOT_TOKEN || !env.DB) return json({ error: "BOT_TOKEN yoki DB sozlanmagan" }, 500);
    await ensure(env.DB);

    if (path === "/setup") {
      const hook = url.origin + "/hook";
      const r = await tg(env, "setWebhook", { url: hook, secret_token: await hookSecret(env), allowed_updates: ["message"], drop_pending_updates: true });
      await tg(env, "setMyCommands", { commands: [{ command: "start", description: "Boshlash" }, { command: "kalit", description: "Kalitlarim va taklif havolam" }, { command: "top", description: "Haftalik reyting" }, { command: "speaking", description: "Speaking savoli — ovozli javob, AI baho" }, { command: "eslatma", description: "Kunlik eslatmani yoqish/o'chirish" }] });
      const me = await tg(env, "getMe", {});
      return json({ webhook: r, bot: me && me.result && me.result.username, app: env.APP_URL || "APP_URL sozlanmagan!", channel: env.CHANNEL || null });
    }
    if (path === "/hook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== await hookSecret(env)) return new Response("forbidden", { status: 403 });
      try { await onUpdate(await req.json(), env, ctx); } catch (e) { console.log("update error", e && e.stack); }
      return new Response("ok");
    }
    if (path.startsWith("/api/") && req.method === "POST") {
      try { return await api(path, req, env); } catch (e) { console.log("api error", e && e.stack); return json({ error: "server" }, 500); }
    }
    const cm = path.match(/^\/card\/(\d+)_(\d+)\.jpg$/);
    if (cm) {
      const r = await env.DB.prepare("SELECT img, at FROM cards WHERE uid = ?").bind(Number(cm[1])).first();
      if (!r || String(r.at) !== cm[2]) return new Response("not found", { status: 404 });
      return new Response(r.img instanceof ArrayBuffer ? r.img : new Uint8Array(r.img), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" } });
    }
    if (path === "/remind" && url.searchParams.get("key") === (await hookSecret(env)).slice(0, 12)) return json(await remind(env));
    if (path === "/digest" && url.searchParams.get("key") === (await hookSecret(env)).slice(0, 12)) return json(await digest(env));
    if (path === "/") return json({ ok: true, service: "CEFR Companion kalit serveri", ai: !!env.AI });
    return json({ error: "not_found" }, 404);
  }
};
