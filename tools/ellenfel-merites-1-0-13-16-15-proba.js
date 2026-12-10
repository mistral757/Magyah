/* 🎲 1.0.13.16.15 — a karrier-piramis merítése: minden klub eséllyel bekerül, a nagyok szinte mindig ott vannak.
   KIMONDOTT KÉRÉS: „azzal a 87tel gyakorlatilag nem találkoztam eddig, ami elég fura. Jelzi hogy van gond az ellenfél
   válogatással." — futtatás: node tools/ellenfel-merites-1-0-13-16-15-proba.js */
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=path.join(__dirname,".."),PORT=9871;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";const abs=path.join(ROOT,f);if(!fs.existsSync(abs)){rp.statusCode=404;rp.end();return;}fs.createReadStream(abs).pipe(rp);});
let hiba=0;const ok=(c,m)=>{console.log((c?"✓ ":"✗ ")+m);if(!c)hiba++;};
(async()=>{await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));const b=await chromium.launch({args:["--no-sandbox"]});const p=await (await b.newContext()).newPage();
await p.goto(`http://127.0.0.1:${PORT}/index.html`);await p.waitForTimeout(1500);
const o=await p.evaluate(()=>{const N=1200;const rnd=mulberry32(12345);const cnt={},rk={};
 const sor={};activeSquads().forEach(q=>{const v=squadAvgOvr(q);if(sor[q.club]==null||v>sor[q.club])sor[q.club]=v;});
 const klubok=Object.keys(sor).sort((a,b)=>sor[b]-sor[a]);klubok.forEach((c,i)=>rk[c]=i);
 let d1rk=0,d6rk=0,szamok=null,azonos=true;
 for(let i=0;i<N;i++){const W=pyrBuildWorld(rnd,0);
  const sz=W.divs.map(d=>d.teams.map(t=>t.ovr).join(","));
  W.divs.forEach(d=>d.teams.forEach(t=>{cnt[t.club]=(cnt[t.club]||0)+1;if(d.id===1)d1rk+=rk[t.club];if(d.id===6)d6rk+=rk[t.club];}));
  const egyedi=new Set(W.divs.flatMap(d=>d.teams.map(t=>t.club))).size;if(egyedi!==96)azonos=false;}
 const fr=klubok.map(c=>(cnt[c]||0)/N);
 return {n:klubok.length,min:Math.min.apply(null,fr),top10:fr.slice(0,10).reduce((a,b)=>a+b,0)/10,
  also30:fr.slice(-30).reduce((a,b)=>a+b,0)/30,d1:d1rk/N/16,d6:d6rk/N/16,egyedi:azonos,
  det:JSON.stringify(pyrBuildWorld(mulberry32(7),0).divs)===JSON.stringify(pyrBuildWorld(mulberry32(7),0).divs)};});
console.log(JSON.stringify(o));
ok(o.egyedi,"minden világban 96 különböző klub");
ok(o.min>=0.08,`a legritkább klub is bekerül (${(o.min*100).toFixed(1)}% ≥ 8%) — régen 0%`);
ok(o.also30>=0.15,`a leggyengébb 30 klub átlaga ${(o.also30*100).toFixed(1)}% ≥ 15%`);
ok(o.top10>=0.85,`a 10 legerősebb klub átlaga ${(o.top10*100).toFixed(1)}% ≥ 85% (a nagyok szinte mindig ott vannak)`);
ok(o.d1+40<o.d6,`a D1 erősebb klubokból áll, mint a D6 (átlagos erő-hely ${o.d1.toFixed(0)} vs ${o.d6.toFixed(0)})`);
ok(o.det,"azonos magból azonos világ");
await b.close();srv.close();console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");process.exit(hiba?1:0);})();
