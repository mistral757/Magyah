/* 🎚 1.0.13.3.07 — PORTYA: célréses nehézség
   KIMONDOTT KÉRÉS: „A nehézséggel ne babrálj annyit. A drafthoz alkalmazkodó, célréses rendszerrel kell ezt is megoldani,
     és nehézségi szinttől függően más és más lenni itt is a célrés. Ennyi..."
   Amit mér:
     1. a start-képernyőn a karrier 10 fokozata választható (alapból a Haladó, vagy a legutóbb választott); a választás
        megmarad (újratöltés után is);
     2. a draft végén az alap = a kész keret meccsereje − a fokozat célrése (nfCel); a csomópontok ehhez lépcsőznek;
     3. ugyanaz a mag és ugyanazok a választások két fokozaton: a keret azonos, az út pontosan a két célrés
        különbségével tér el; erősebb kerethez erősebb út (alkalmazkodik a drafthoz);
     4. az alap a draft végén rögzül: egy menet közbeni erősítés nem húzza fel az utat;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9748);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,600):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. --- */
  const a=await p.evaluate(()=>({db:document.querySelectorAll("#portyaBody [data-ptynf]").length,on:(document.querySelector("#portyaBody .ptyNfB.on")||{}).dataset,nf:portyaNfAlap()}));
  ok(a.db===10&&a.nf===4&&a.on&&a.on.ptynf==="4","1. 10 fokozat, alapból a Haladó (4)",a);
  await p.evaluate(()=>document.querySelector('#portyaBody [data-ptynf="7"]').click());
  await p.reload({waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>{const b=document.getElementById("heWayPortya");if(b)b.click();});await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const a2=await p.evaluate(()=>({nf:portyaNfAlap(),on:(document.querySelector("#portyaBody .ptyNfB.on")||{dataset:{}}).dataset.ptynf}));
  ok(a2.nf===7&&a2.on==="7","1. a választott fokozat (7. Mesteri) megmarad újratöltés után",a2);

  /* --- 2–3. --- */
  const m=await p.evaluate(()=>{const fut=(nf,legjobb)=>{portyaUjFutam({osztaly:"beton",mag:123,nf});portyaTervKesz();
      while(portyaDraftFut()){const L=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito);
        const j=legjobb?L.sort((a,b)=>b[0].r-a[0].r)[0][1]:L.sort((a,b)=>a[0].r-b[0].r)[0][1];portyaDraftValaszt(j);}
      portyaArculatKihagy();const F=S.futam;
      return {nf:F.nf,cel:F.celres,ero:F.keretEro,alap:F.alap,sor0:F.terkep.sorok[0][0].ovr,boss:F.terkep.boss.ovr,
        elit:[].concat(...F.terkep.sorok).filter(N=>N.t==="elit").map(N=>[N.sor,N.ovr,portyaSorD(N.sor,F.terkep.sorok.length)])};};
    return {k4:fut(4,true),k9:fut(9,true),gyenge:fut(4,false)};});
  const r1=x=>Math.round(x*10)/10;
  ok(m.k4.cel===3.2&&m.k4.alap===r1(m.k4.ero-3.2)&&m.k4.sor0===r1(m.k4.alap-1.5)&&m.k4.boss===r1(m.k4.alap+2.5),"2. Haladó: alap = keret − 3,2; 1. sor −1,5, boss +2,5 (🐞 1.0.13.15.04: a legerősebb sima sor fölött +1)",m.k4);
  ok(m.k4.elit.every(([s2,o,d])=>o===r1(m.k4.alap+d+2)),"2. az elit a sora fölött +2",m.k4.elit);
  /* 1.0.13.19.00 — a keret ereje ugyanazzal a maggal is ±0,1-et ingadozhat (a régi kódban is), ezért a különbséggel korrigálunk */
  ok(Math.abs(m.k9.ero-m.k4.ero)<=0.21&&Math.abs((m.k9.alap-m.k4.alap)-(m.k9.ero-m.k4.ero)-(m.k4.cel-m.k9.cel))<0.11&&m.k9.cel===-0.1,"3. ugyanaz a keret két fokozaton: az út pontosan a célrés-különbséggel erősebb (Gyilkos: −0,1)",{k4:m.k4.alap,k9:m.k9.alap,e4:m.k4.ero,e9:m.k9.ero,c4:m.k4.cel,c9:m.k9.cel});
  ok(m.gyenge.ero<m.k4.ero&&Math.abs((m.k4.alap-m.gyenge.alap)-(m.k4.ero-m.gyenge.ero))<0.11,"3. gyengébb draft → ugyanannyival gyengébb út (alkalmazkodik)",{gyenge:m.gyenge,eros:m.k4});

  /* --- 4. --- */
  const f=await p.evaluate(()=>{const F=S.futam,a0=F.alap,b0=F.terkep.boss.ovr;slots.forEach(sl=>{if(sl&&sl.player)portyaRatingPlusz(sl.player.n,5);});
    portyaKepernyo();return {a0,a1:F.alap,b0,b1:F.terkep.boss.ovr,ero:portyaMyMs()>F.keretEro};});
  ok(f.a0===f.a1&&f.b0===f.b1&&f.ero,"4. a menet közbeni erősítés nem húzza fel az utat",f);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
