global.window={};const fs=require('fs');const files=['data.js','listening_data.js','listening_data2.js','listening_data3.js','listening_data4.js','listening_data5.js','listening_data6.js','writing_data.js','speaking_data.js'];
let src='';for(const f of files){src+=fs.readFileSync(f,'utf8').replace(/^const /gm,'var ').replace(/^let /gm,'var ')+'\n';}
eval(src);
const out=[];const seen=new Set();
function walk(v,k){if(typeof v==='string'){if(v.length>30&&/[a-z]{3}/.test(v)&&!/^img\//.test(v)){const asc=v.replace(/[^\x20-\x7e\n]/g,'').length/v.length;if(asc>0.97&&!seen.has(v)){seen.add(v);out.push(v)}}}else if(Array.isArray(v))v.forEach(x=>walk(x));else if(v&&typeof v==='object')for(const kk in v)walk(v[kk],kk);}
for(const m of new Set(src.match(/var ([A-Z_0-9]+)/g)||[])){const n=m.slice(4);try{walk(eval(n))}catch(e){}}
for(const g of Object.keys(window)) walk(window[g]);
fs.writeFileSync(require('path').join(__dirname,'corpus.json'),JSON.stringify(out));console.log(out.length, out.reduce((a,b)=>a+b.length,0));
