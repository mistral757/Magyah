/* ⏳ 1.0.13.9.00 — Időgép-kupa, I2: Időhomok, korszak-szabályok, paradoxon
   KIMONDOTT KÉRÉS: „Mehet az i2 és i3" (terv: docs/kaland-mod-tervek.md 4.2, 4.3, 4.6; I-4)
   Amit mér:
     1. ⏳ Időhomok: győzelem +2, döntetlen +1, kapott gól nélkül +1, boss +3; a sávban látszik;
     2. hosszabbítás: 3 ⏳ → +2 meccs; kevés homokkal nem megy (a gomb tiltva);
     3. véglegesítés: 6 + (Rating−80) ⏳ → a legenda nem megy vissza, a régi embered a tartalék-keretbe kerül, és a
        Legenda-albumba (meta) bekerül;
     4. korszak-szabályok: 50-es évek mindkét gólesély ×1,15; 60-as évek ×0,85; 70-es évek taktika-ismertség ×2;
        80-as évek több sárga lap; 90-es évek a busz gyengébb; 2000-es évek több VAR; a kor kedvelt taktikája +6%;
        a Labirintusban egyik sem él;
     5. paradoxon: 6 legenda a kezdőben → a meccs után −1 ❤️; 5-nél figyelmeztetés;
     6. mentés + újratöltés után az Időhomok és a véglegesek megvannak; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9777);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");
    if(!sessionStorage.getItem("ptyI2")){localStorage.removeItem("30-0-save-v1-portya");localStorage.removeItem("magyah_legenda_album_v1");sessionStorage.setItem("ptyI2","1");}}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. Időhomok --- */
  const t1=await p.evaluate(()=>{portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:0,mag:4242});portyaArculatKihagy();const F=S.futam,o={h0:F.homok};
    ptyKovMeccs();portyaEredmeny(2,0);o.gy=F.utolso.homok;if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);
    ptyKovMeccs();portyaEredmeny(1,1);o.d=F.utolso.homok;
    ptyKovMeccs();portyaEredmeny(0,1);o.v=F.utolso.homok||0;
    const B=ptyBosshoz();portyaEredmeny(3,1);o.boss=F.utolso.homok;o.osszes=F.homok;
    if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);
    portyaKepernyo();o.sav=/Időhomok: \d+/.test(document.getElementById("portyaBody").textContent);
    o.szabaly=!!document.querySelector("#portyaBody .ptyKorSzab");return o;});
  ok(t1.h0===0&&t1.gy===3&&t1.d===1&&t1.v===0&&t1.boss===5&&t1.osszes===9&&t1.sav,"1. Időhomok: győzelem +2 (+1 kapott gól nélkül), döntetlen +1, vereség 0, boss +3; a sávban látszik",t1);

  /* --- 2–3. hosszabbítás és véglegesítés --- */
  const t2=await p.evaluate(()=>{const F=S.futam,o={};if(F.fazis==="emeletVege")portyaUjEmelet();
    F.fazis="terkep";F.homok=2;
    /* egy kölcsön a következő győzelemből */
    ptyKovMeccs();portyaEredmeny(3,0);const A=F.ajanlat;o.zs=A&&A.tip==="zsakmany";
    const L=A.lapok[A.lapok.length-1];const h=portyaKolcsonHely(F,careerPool[L.n]||{pos:[L.pos]});const regi=slots[h].player.n;
    portyaZsakmanyValaszt(A.lapok.length-1);const k=F.kolcson.find(x=>x.n===L.n);o.k=!!k;o.klub=k&&k.klub;o.m0=k&&k.maradt;
    F.homok=2;portyaKepernyo();o.tiltva=!!document.querySelector(`[data-ptyhossz="${L.n}"]:disabled`);o.nemMegy=!portyaHosszabbit(L.n)&&k.maradt===o.m0;
    F.homok=3;portyaKepernyo();document.querySelector(`[data-ptyhossz="${L.n}"]`).click();o.m1=k.maradt;o.h1=F.homok;
    const p=fullCareerRoster().filter(Boolean).find(x=>x.n===L.n),ar=portyaVeglegAr(portyaR(p));o.ar=ar;o.r=portyaR(p);
    F.homok=ar+1;portyaKepernyo();document.querySelector(`[data-ptyvegleg="${L.n}"]`).click();
    o.h2=F.homok;o.nincsKolcson=!F.kolcson.some(x=>x.n===L.n);o.vegleg=(F.legendak||[]).some(x=>x.n===L.n);
    o.regiKeretben=extraRoster.some(x=>x&&x.n===regi);o.album=portyaAlbum().some(x=>x.n===L.n);
    /* 10 meccs múlva is marad */
    for(let i=0;i<4;i++){ptyKovMeccs();portyaEredmeny(1,0);if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);if(F.fazis==="emeletVege")portyaUjEmelet();}
    o.marad=slots.some(sl=>sl&&sl.player&&sl.player.n===L.n);o.ln=L.n;return o;});
  ok(t2.zs&&t2.k&&t2.klub&&t2.m0===3&&t2.tiltva&&t2.nemMegy&&t2.m1===5&&t2.h1===0,"2. hosszabbítás: 3 ⏳ → +2 meccs; kevés homokkal tiltva",t2);
  ok(t2.ar===6+Math.max(0,t2.r-80)&&t2.h2===1&&t2.nincsKolcson&&t2.vegleg&&t2.regiKeretben&&t2.album&&t2.marad,"3. véglegesítés: a legenda marad, a régi embered a tartalék-keretbe, a Legenda-albumba is bekerül",t2);

  /* --- 4. korszak-szabályok --- */
  const t4=await p.evaluate(()=>{const F=S.futam,o={},e0=F.emelet;const k=S.tactics.active;
    const m=e=>{F.emelet=e;return [portyaKorszakPerc("own"),portyaKorszakPerc("opp")].map(x=>Math.round(x*1000)/1000);};
    S.tactics.active="kontra";o.e50=m(1);o.e60=m(2);o.e90=m(5);S.tactics.active="busz";o.e60busz=m(2);o.e90busz=m(5);S.tactics.active="labdatartas";o.e00=m(6);
    F.emelet=4;o.lap=portyaKorszakMult("lap");F.emelet=6;o.var=portyaKorszakMult("var");F.emelet=1;o.lap1=portyaKorszakMult("lap");
    S.tactics.active="totalis";F.emelet=3;const l0=S.tactics.levels.totalis=70;portyaTaktGyakorol();o.gyak70=S.tactics.levels.totalis-l0;
    F.emelet=1;S.tactics.levels.totalis=70;portyaTaktGyakorol();o.gyak50=S.tactics.levels.totalis-70;
    F.emelet=e0;S.tactics.active=k;
    const forras=document.documentElement.outerHTML.length>0;o.ok=forras;return o;});
  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  ok(t4.e50.join()==="1.15,1.15"&&t4.e60.join()==="0.85,0.85"&&t4.e60busz.join()==="0.901,0.85"&&t4.e90.join()==="1.06,1"&&t4.e90busz.join()==="1,1.12"&&t4.e00.join()==="1.06,1",
    "4. a korszakok gólesély-szabályai és a kor kedvelt taktikája",t4);
  ok(t4.lap===1.6&&t4.var===2&&t4.lap1===1&&t4.gyak70===6&&t4.gyak50===3&&/portyaKorszakMult\("lap"\)/.test(src)&&/25\*portyaKorszakMult\("var"\)/.test(src),"4. 80-as évek: több lap; 2000-es évek: több VAR; 70-es évek: dupla taktika-ismertség (a motorba kötve)",t4);

  /* --- 5. paradoxon --- */
  const t5=await p.evaluate(()=>{const F=S.futam,o={};
    const xi=slots.map((sl,i)=>sl&&sl.player&&sl.pos!=="KP"?i:-1).filter(i=>i>=0);
    const leg0=F.legendak.slice();
    F.legendak=leg0.concat(xi.slice(0,4).map(i=>({n:slots[i].player.n,r:80})));   /* +4 → 5 legenda */
    o.db5=portyaParadoxDb(F);portyaKepernyo();o.figy=!!document.querySelector(".ptyParadox.figy");
    const h0=F.hit;ptyKovMeccs();portyaEredmeny(1,0);o.hit5=h0-F.hit;if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);if(F.fazis==="emeletVege")portyaUjEmelet();
    F.legendak=leg0.concat(xi.slice(0,5).map(i=>({n:slots[i].player.n,r:80})));o.db6=portyaParadoxDb(F);
    portyaKepernyo();o.baj=!!document.querySelector(".ptyParadox.baj");
    const h1=F.hit;ptyKovMeccs();portyaEredmeny(1,0);o.hit6=h1-F.hit;o.px=F.utolso.paradox;
    F.legendak=leg0;if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);
    /* a Labirintusban nincs korszak-szabály */
    return o;});
  ok(t5.db5===5&&t5.figy&&t5.hit5===0&&t5.db6===6&&t5.baj&&t5.hit6===1&&t5.px===6,"5. paradoxon: 6 legenda a kezdőben → −1 ❤️; 5-nél figyelmeztetés",t5);

  /* --- 6. mentés --- */
  const h=await p.evaluate(()=>{saveGame();try{saveGameNow();}catch(e){}return {homok:S.futam.homok,leg:S.futam.legendak.length};});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const h2=await p.evaluate(()=>({homok:S.futam&&S.futam.homok,leg:S.futam&&S.futam.legendak.length,
    lab:(()=>{portyaUjFutam({osztaly:"beton",mag:5});const F=S.futam;const r=[portyaKorszakSzabaly(F),portyaKorszakMult("lap")];return r;})()}));
  ok(h2.homok===h.homok&&h2.leg===h.leg&&h2.leg>=1,"6. újratöltés után az Időhomok és a véglegesek megvannak",{h,h2});
  ok(h2.lab[0]===null&&h2.lab[1]===1,"6. a Labirintusban nincs korszak-szabály",h2.lab);
  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
