import crypto from 'node:crypto';
export const TOKEN='123:TEST';
export function hookSecret(){return crypto.createHash('sha256').update('hook:'+TOKEN).digest('hex').slice(0,48);}
export function initData(user){const p={auth_date:String(Math.floor(Date.now()/1000)),query_id:'AAA',user:JSON.stringify(user)};
 const dcs=Object.keys(p).sort().map(k=>k+'='+p[k]).join('\n');const sec=crypto.createHmac('sha256','WebAppData').update(TOKEN).digest();
 const hash=crypto.createHmac('sha256',sec).update(dcs).digest('hex');return new URLSearchParams({...p,hash}).toString();}
export async function hook(from,text){return fetch('http://localhost:8787/hook',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':hookSecret(),'content-type':'application/json'},body:JSON.stringify({message:{from,chat:{id:from.id,type:'private'},text}})}).then(r=>r.status);}
export async function api(p,user,b={}){const r=await fetch('http://localhost:8787'+p,{method:'POST',body:JSON.stringify({initData:initData(user),...b})});return [r.status,await r.json()];}
