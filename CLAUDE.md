# CEFR Companion — Claude Code uchun yo'riqnoma

O'zbekistondagi **Multilevel (CEFR)** imtihoniga tayyorlov ilovasi: Reading, Listening, Writing, Speaking.
Ilova Telegram Mini App sifatida ishlaydi: **@cefruz14bot** → https://prezident03.github.io/CEFR/

## Muloqot qoidalari
- Foydalanuvchi bilan **faqat o'zbek tilida** gaplash. Ilova matnlari (UI) ham o'zbekcha (lotin, `o'`/`g'` — oddiy apostrof yoki `‘`).
- Foydalanuvchi texnik emas. U "o'zing hal qil" deydi: savol tug'ilsa, eng to'g'ri variantni o'zing tanla va oxirida qisqa xabar ber.
- Sifat yo'qolmasin: katta yangi bo'lim kerak bo'lsa, mavjud sahifani to'ldirib tashlamasdan **alohida sahifa (route)** qil.
- Hali qilinmaydi (foydalanuvchi kechiktirgan): **to'lov** (Telegram Stars) va **admin broadcast** (hammaga xabar yuborish).

## Xavfsizlik — qat'iy
- **Bot tokenini hech qachon** kodga, repoga yoki chatga yozma. U faqat Cloudflare'da `BOT_TOKEN` **Secret** sifatida turadi.
- Foydalanuvchining shaxsiy ma'lumotlarini (email va h.k.) hech qayerga qo'yma.
- Admin: Telegram ID `5633050730` (`_server/worker.js` → `ADMINS_DEFAULT`, qo'shimchalari `ADMIN_IDS` env orqali).

## Deploy
1. **Sayt (frontend):** bu repo `main` branchi → GitHub Pages. `main`ga push qilinsa 1–2 daqiqada sayt yangilanadi.
2. **Kesh (muhim!):** Telegram eski JS fayllarni keshlaydi. Har qanday `.js`/`.css` o'zgarganda `index.html` dagi **barcha** `?v=N` raqamlarini bittaga oshir (hozir `v=19`). `lugat.js` `dict_data.js` ni o'sha `?v` bilan dinamik yuklaydi.
3. **Server (backend):** `_server/worker.js` — Cloudflare Worker (`cefr-bot.abdurasul1406z.workers.dev`). Uni git avtomatik deploy QILMAYDI. Worker o'zgarsa, foydalanuvchiga ayt: Cloudflare → Workers → cefr-bot → *Edit code* → faylni to'liq almashtir → *Deploy*; keyin `https://cefr-bot.abdurasul1406z.workers.dev/setup` ni bir marta och. D1 jadvallari kodning o'zida `CREATE TABLE IF NOT EXISTS`/`ALTER` orqali yaratiladi.
   - Cron (yakshanba): avval haftalik natija xabari (`digest`), qolgan kunlari eslatma (`remind`). Qo'lda: `/digest?key=…`, `/remind?key=…`.
   - Worker sozlamalari: `BOT_TOKEN` (Secret), `APP_URL`, `CHANNEL` (ixtiyoriy), `ADMIN_IDS` (ixtiyoriy), `REMIND_BATCH`; bindinglar: D1 → `DB`, Workers AI → `AI`; Cron: `*/10 13-16 * * *` (eslatmalar).
   - Bepul tarif cheklovlari: bitta so'rovda ~50 subrequest, AI uchun kuniga 10k neuron.
4. `_` bilan boshlanadigan papkalar (`_server`, `_dev`) Jekyll tufayli Pages'da ko'rinmaydi. Repoga `.nojekyll` QO'SHMA.

## Arxitektura
Framework yo'q: **vanilla JS SPA**, hash-routing (`#/reading/p2/3` va h.k.). Har bir fayl `window` ga global obyekt qo'yadi. `index.html` dagi skript tartibi muhim:

```
tg.js → data.js, listening_data*.js, edition.js, tarjima.js, hisob.js, listening.js,
writing_data.js, writing.js, speaking_data.js, speaking.js, qollanma_data.js, qollanma.js,
lugat.js, reja.js, kalit_config.js, kalit.js, mobil.js, pro.js, tabrik.js, xato.js, reyting.js, grammatika_data.js,
grammatika.js, writing_daraja.js, app.js (oxirida)
```

| Fayl | Vazifasi |
|---|---|
| `app.js` | Yadro: `CEFR_APP`, `CEFR_STORE` (localStorage `state`, `state.progress`), router `render()`, Reading 1–5 partlari, topbar, tarjima oynasi (`cefr:tr` CustomEvent) |
| `tg.js` | Telegram WebApp integratsiyasi: tema, BackButton (`parent()` — orqaga xaritasi), fullscreen, safe-area |
| `data.js`, `listening_data*.js`, `writing_data.js`, `speaking_data.js` | Kitoblardan olingan mashq ma'lumotlari (katta, qo'lda tahrirlama — faqat aniq xato bo'lsa) |
| `tarjima.js` | `TARJIMA = {s,l,w}` — gap/so'z tarjimalari (o'zbekcha) |
| `hisob.js` | `CEFR_TRACK`, `CEFR_STATS` — natijalar, statistika (`#/stats`) |
| `listening.js` | `CEFR_LISTEN` — Listening 1–6 partlar, audio `audio/l1..l6/` |
| `writing.js` | `CEFR_WRITE` — Writing, AI tekshiruv (`/api/ai/ask` serverga) |
| `speaking.js` | `CEFR_SPEAK` — Speaking, ovozli javob, AI baholash |
| `reja.js` | `CEFR_PLAN` — o'quv reja (`#/reja`) |
| `qollanma_data.js`, `qollanma.js` | `CEFR_GUIDES`, `CEFR_GUIDE` — har part uchun qo'llanma (`#/qollanma/<id>`) |
| `lugat.js`, `dict_data.js` | `CEFR_DICTUI` — EN⇄UZ lug'at (`#/dict`, `#/dict/<so'z>`). `dict_data.js` `_dev/dict/build.py` bilan yig'iladi |
| `kalit_config.js`, `kalit.js` | `CEFR_KEY` — kalit/referal tizimi, qulflangan mashqlar (`gate`), server API mijoz |
| `mobil.js` | `CEFR_MOBILE` — mobil ilova ko'rinishi (5 tab: Asosiy, Mashqlar, Reja, Natijalar, Profil), profil, admin panel `#/admin` |
| `pro.js` | `CEFR_PRO` — so'zlarim + kartochkalar (`#/lugat`), to'liq mock (`#/mock`), natija kartasi (`#/karta`), duel (`#/duel`), guruhlar (`#/guruh`), ovozli speaking (`#/ovoz`) |
| `tabrik.js` | `CEFR_FX` — mashq tugagach tabrik ekrani (emoji, yulduz, konfetti; Tahlil / Qaytadan / Keyingi). `CEFR_TRACK.attempt` ni o'raydi; faqat p1–5, l1–6, w1–2 va grammatika. Mock qadamlari (`CEFR_PRO.inMock`), wx/sx/wt/speaking — tabriksiz |
| `xato.js` | `CEFR_MIST` — xatolar daftari (`#/xatolar`): oxirgi urinishdagi noto'g'ri javoblar `progress[].user` dan hisoblanadi (`CEFR_APP.mistakes`, `CEFR_LISTEN.mistakes`, `CEFR_GRAM.mistakes`); "Tushundim" → `state.mist[id]` |
| `reyting.js` | `CEFR_RANK` — haftalik reyting (`#/reyting`): mashqlar (`/api/top` → `ex`) va takliflar |
| `grammatika_data.js`, `grammatika.js` | `CEFR_GRAMMAR`, `CEFR_GRAM` — grammatika (`#/grammatika/<id>`): 20 mavzu, qoida + 8 test; natija `state.gram` |
| `writing_daraja.js` | `CEFR_WLEVEL` — bitta topshiriq B1/B2/C1 darajada (`#/writing/daraja/<id>`); Task 1 ≥150, Task 2 ≥250 so'z |
| `styles.css` | Hamma uslublar. Prefikslar: `.m-*` mobil, `.a-*` admin, `.pro-*`, `.gd-*` qo'llanma, `.dc-*` lug'at, `.kq-*` kalit, `.sp-*` speaking, `.xt-*` xatolar, `.rt-*` reyting, `.gr-*` grammatika, `.wl-*` writing darajalari, `.fx-*` tabrik ekrani |
| `_server/worker.js` | Cloudflare Worker + D1: foydalanuvchilar, kalitlar, referal, AI (Whisper + Llama), duel, guruh, eslatma (cron), admin API, bot buyruqlari |

`render()` dagi hook tartibi (auth tekshiruvlaridan keyin): `CEFR_DICTUI.route → CEFR_GUIDE.route → CEFR_MIST → CEFR_RANK → CEFR_GRAM → CEFR_WLEVEL → CEFR_MOBILE.route → CEFR_KEY.gate` → keyin `app.js` ning o'z route'lari. Yangi sahifa qo'shish: o'z faylingda `route(parts, view)` yozib, `true` qaytar va shu zanjirga ula; `tg.js` dagi `parent()` ga orqaga yo'lini qo'sh.

Kalit narxlari (`costOf` serverda): `mk.N` (mock) → 3, `wx|sx` → 2, qolganlari → 1. Mock 1 bepul.

## Lokal sinov
```bash
python3 -m http.server 8766          # sayt: http://localhost:8766/index.html
node _dev/harness.mjs                # worker'ni :8787 da soxta D1 (node:sqlite), soxta AI va Telegram API bilan ishga tushiradi (Node 22+)
```
- `kalit_config.js` dagi `CEFR_KEY_API` ni vaqtincha `http://localhost:8787` ga o'zgartirib sinash mumkin — **commitdan oldin qaytar**.
- `_dev/util.mjs`: `initData(user)` (to'g'ri HMAC bilan), `api(path, user, body)`, `hook(from, text)` — server testlari uchun.
- Brauzerda Telegram'ni Playwright + soxta `window.Telegram.WebApp` bilan sinash qulay. Har o'zgarishdan keyin konsolda xato yo'qligini, telefon (390px) va kompyuter kengligida ko'rinishni tekshir.

## Ish tartibi
1. O'zgartir → lokal sinab ko'r (konsol xatosiz).
2. `index.html` dagi `?v=` ni oshir (JS/CSS o'zgargan bo'lsa).
3. `main` ga commit + push → sayt yangilanadi.
4. Worker o'zgargan bo'lsa — foydalanuvchiga Cloudflare'ga qo'yishni o'zbekcha, qadamma-qadam tushuntir.
5. Oxirida nima o'zgarganini 3–5 qatorda o'zbekcha ayt.

## Eslatmalar
- Audio yo'q: Listening L3 Ex 37 va L4 Ex 42.
- Ilovaning Claude artifact nusxasi ham bor (alohida, mobil/kalit qismlarisiz) — bu repo faqat Telegram versiyasi.
- Ildizdagi `e*.mp3` fayllar — eski yuklashdan qolgan, `audio/` ichidagilar ishlatiladi; o'chirishdan oldin `grep` bilan tekshir.
