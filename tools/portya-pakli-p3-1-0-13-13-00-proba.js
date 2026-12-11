/* 🃏 1.0.13.13.00 — PORTYA P3: OSZTÁLYONKÉNTI KEZDŐPAKLI ÉS LAPFEJLESZTÉS
   KIMONDOTT KÉRÉS: „Akkor most p2-p4 is kész, vagy még nem? Ha nem akkor nyomasd." (a terv P3-a:
   docs/portya-pakli-1-0-13-12-00.md)
   Amit mér:
     1. az osztályok kezdőpaklija: 12 lap, egy átok, benne a saját lapjuk (Ágyúzás · Lakat · Villámkontra); a lap-jutalom
        a saját osztálylapot kínálhatja, a másikét soha; az elit fejlesztett lapot kínál;
     2. az osztálylapok hatása (a Lakat vezetésnél többet ér, a Villámkontra Roham ellen);
     3. a „+" lapok: erősebbek (a Letámadás+ 1 ⚡, a Hosszú labda+ 50%, a Kontra-csapda+ hátrány nélkül), az erőnlét-áruk
        az alaplapé; átok nem fejleszthető;
     4. az Edzőtáborban egy lap ingyen fejleszthető (a többi választás helyett), a Fejlesztőközpontban érméért (50 🪙,
        aztán drágul); nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9785);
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
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const t=await p.evaluate(()=>{const o={pakli:{},jut:{}};const sajat={bombazok:"agyuzas",beton:"lakat",villam:"villamkontra"};
    for(const oz of ["bombazok","beton","villam"]){portyaUjFutam({osztaly:oz,mag:77,gyorsKeret:true,hofok:0});const F=S.futam;const P=portyaPakli(F);
      o.pakli[oz]={db:P.length,atok:P.filter(id=>PORTYA_LAP[id].tip==="atok").length,sajat:P.indexOf(sajat[oz])>=0};
      let s=0,m=0;for(let i=0;i<200;i++){const L=portyaLapAjanlat(F,{id:"q"+i,t:"meccs"});if(L.indexOf(sajat[oz])>=0)s++;
        Object.keys(sajat).forEach(k=>{if(k!==oz&&L.indexOf(sajat[k])>=0)m++;});}
      o.jut[oz]=[s,m];}
    const F=S.futam;o.elit=portyaLapAjanlat(F,{id:"e1",t:"elit"}).every(id=>/\+$/.test(id)||!portyaLapFejlesztheto(id));
    const r=x=>Math.round(x*1000)/1000;
    o.lakat=[portyaLapHat("lakat","tapogat",null,1,0).opp,portyaLapHat("lakat","tapogat",null,0,0).opp];
    o.vk=[portyaLapHat("villamkontra","roham").own,portyaLapHat("villamkontra","beton").own];
    o.plusz={let:PORTYA_LAP["letamadas+"].e,hosszu:PORTYA_LAP["hosszu+"].p,csapda:JSON.stringify(portyaLapHat("csapda+","beton")),n:PORTYA_LAP["szelso+"].n,
      eron:portyaLapEronTxt("letamadas+")===portyaLapEronTxt("letamadas"),atok:portyaLapFejlesztheto("oltozo")};
    /* 4. Edzőtábor */
    ptyKovMeccs();F.fazis="csomopont";F.ajanlat={tip:"tabor",L:[]};portyaKepernyo();
    const gombok=[...document.querySelectorAll('#portyaBody [data-ptytabor^="lap:"]')];o.taborGomb=gombok.length;
    const i0=+gombok[0].dataset.ptytabor.slice(4),id0=portyaPakli(F)[i0];gombok[0].click();
    o.tabor=[portyaPakli(F)[i0]===id0+"+",!!F.ajanlat.kesz];
    /* Fejlesztőközpont */
    F.fazis="terkep";F.ajanlat=null;F.erme=200;portyaFejlesztNyit(true);
    const fg=[...document.querySelectorAll('#portyaBody [data-ptyfejl^="lapf:"]')];o.fejlGomb=fg.length;
    const i1=+fg[0].dataset.ptyfejl.slice(5),id1=portyaPakli(F)[i1];fg[0].click();
    o.fejl=[portyaPakli(F)[i1]===id1+"+",200-F.erme,portyaFejlAr(F,"lapf")];portyaFejlesztNyit(false);
    return o;});
  ok(Object.values(t.pakli).every(x=>x.db===12&&x.atok===1&&x.sajat),"1. osztályonként 12 lapos kezdőpakli egy átokkal, a saját lappal",t.pakli);
  ok(Object.values(t.jut).every(([s,m])=>s>10&&m===0)&&t.elit,"1. a lap-jutalom a saját osztálylapot kínálhatja, a másikét nem; az elit fejlesztettet",{jut:t.jut,elit:t.elit});
  ok(t.lakat[0]===.6&&t.lakat[1]===.85&&t.vk[0]===1.45&&t.vk[1]===1.1,"2. a Lakat vezetésnél, a Villámkontra Roham ellen ér többet",t);
  ok(t.plusz.let===1&&t.plusz.hosszu===.5&&t.plusz.csapda==="{}"&&/^.+\+$/.test(t.plusz.n)   /* 1.0.13.18.00 — a „+” lap neve a stílusé */&&t.plusz.eron&&!t.plusz.atok,"3. a „+” lapok erősebbek, az erőnlét-áruk az alaplapé; átok nem fejleszthető",t.plusz);
  ok(t.taborGomb>=5&&t.tabor[0]&&t.tabor[1]&&t.fejlGomb>=5&&t.fejl[0]&&t.fejl[1]===50&&t.fejl[2]===70,"4. Edzőtábor: egy lap ingyen (és kész a tábor); Fejlesztőközpont: 50 🪙, aztán 70",t);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
