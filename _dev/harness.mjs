import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import worker from '../_server/worker.js';
const sq = new DatabaseSync(':memory:');
function stmt(sql, args = []) {
  return {
    bind: (...a) => stmt(sql, a),
    first: async () => sq.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sq.prepare(sql).all(...args) }),
    run: async () => { const r = sq.prepare(sql).run(...args); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
  };
}
const DB = { prepare: s => stmt(s), batch: async l => Promise.all(l.map(x => x.run())) };
globalThis.SENT = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opt) => {
  if (String(url).startsWith('https://api.telegram.org/')) {
    const m = String(url).split('/').pop(); const b = JSON.parse((opt && opt.body) || '{}');
    SENT.push({ m, b });
    if (String(url).includes('/file/bot')) return new Response(new Uint8Array([1,2,3,4,5,6,7,8]));
    if (m === 'getFile') return new Response(JSON.stringify({ ok: true, result: { file_path: 'voice/f.oga' } }));
    if (m === 'sendMessage' && b.chat_id === 666) return new Response(JSON.stringify({ ok: false, error_code: 403 }));
    if (m === 'getMe') return new Response(JSON.stringify({ ok: true, result: { username: 'cefruz14bot' } }));
    if (m === 'getChatMember') return new Response(JSON.stringify({ ok: true, result: { status: b.user_id === 111 ? 'member' : 'left' } }));
    return new Response(JSON.stringify({ ok: true, result: {} }));
  }
  return realFetch(url, opt);
};
globalThis.AICALLS=[];
const AI={run: async (model, inp)=>{AICALLS.push(model); if(model.includes('whisper')) return {text:'I live in Tashkent and I like reading books because it is very interesting for me.'};
  if(model.includes('scout')) throw new Error('model unavailable');
  const p=inp.messages[1].content; if(p.includes('Speaking Part')) return {response: JSON.stringify({level:'B1',score:58,criteria:[{name:'Ravonlik',score:6,uz:'Yaxshi'}],good:['Aniq javob'],fix:[{orig:'is very interesting for me',fix:'is really interesting to me',uz:'predlog'}],tips:['Misol keltiring'],words:[{en:'avid reader',uz:'kitobxon'}],better:'I live in Tashkent...'})};
  return {response: 'Here: '+JSON.stringify({level:'B2',overall:66,criteria:[{k:'task',name:'Topshiriq',score:7,uz:'ok'}],teacher:'Yaxshi',notes:[],strengths:['a'],errors:[],missing:[],tips:['t'],improved:'x'})};}};
const env = { BOT_TOKEN: '123:TEST', DB, APP_URL: 'http://localhost:8766/index.html', CHANNEL: '@cefrkanal', AI };
http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  const r = await worker.fetch(new Request('http://localhost:8787' + req.url, { method: req.method, headers: req.headers, body: ['GET','HEAD','OPTIONS'].includes(req.method) ? undefined : body }), env);
  const h = {}; r.headers.forEach((v, k) => h[k] = v);
  if (req.url === '/_sent') { res.writeHead(200, {'content-type':'application/json'}); res.end(JSON.stringify(SENT)); return; }
  if (req.url === '/_sql') { res.writeHead(200); res.end(JSON.stringify(sq.prepare(body).all())); return; }
  res.writeHead(r.status, h); res.end(await r.text());
}).listen(8787, () => console.log('up'));
