/* 🔒 1.0.13.10.01 — két kimondott kérés és három jegyzet
   KIMONDOTT KÉRÉS: „vedd ki egyelőre a játékból az időutazó mód választásának lehetőségét" · „amikor egy portyát
   befejezel a végén legyen olyan opció, hogy lezárod, és akkor eltűnik a mentett portyák listájáról a kezdőlapon"
   Jegyzetek: jmxehn6p2iki5 (az olvasztás jelenete helyben), jmxehkieo49ge (kémia: egyből teljes pár + jutalom és
   vásárlás), jmxef2sxdl5vx (a stadion meccsről meccsre nő, a Hit tölti meg).
   Amit mér:
     1. a Portya kezdőképernyőjén nincs Időgép-indítás (a Labirintus igen);
     2. a véget ért portya végén „🔒 Lezárom a portyát": a mentés törlődik, a kezdőlapon nincs Portya-sor, a csempe
        „Indulás →"; a kezdőlap listájában a véget ért portyánál is van 🔒 Lezárás;
     3. az olvasztás jelenete a kohó helyén (ugyanabban a blokkban), a felső külön doboz nincs; „Tovább" → térkép;
     4. Portyában a kémia-építés egy lépése kész pár (párkémia, passzkémia); karrierben +1 fázis; a Fejlesztőközpontban
        Kémia-tréning, a jutalmak között Kémia-láda;
     5. a stadion férőhelye meccsenként nő, a telítettsége a Hit aránya; a 3D stadion ebből épül, a térképen látszik;
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9779);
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
    if(!sessionStorage.getItem("ptyLz")){localStorage.removeItem("30-0-save-v1-portya");sessionStorage.setItem("ptyLz","1");}}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. az Időgép rejtve --- */
  const t1=await p.evaluate(()=>{S.futam=null;portyaKepernyo();return {ido:!!document.getElementById("ptyIdoBtn"),lab:!!document.getElementById("ptyIndulBtn"),
    szoveg:/Időgép/.test(document.getElementById("portyaBody").textContent)};});
  ok(!t1.ido&&t1.lab&&!t1.szoveg,"1. a kezdőképernyőn nincs Időgép-választás, a Labirintus indítható",t1);

  /* --- 3. olvasztás helyben --- */
  const t3=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:31,gyorsKeret:true});const F=S.futam;F.fazis="terkep";F.ereklyek=[];
    const by=r=>Object.keys(PORTYA_EREKLYE).filter(k=>PORTYA_EREKLYE[k].r===r&&!/^tr_/.test(k));const K=by("K"),R=by("R");
    K.concat(by("E"),by("L"),R.slice(0,1)).slice(0,10).forEach(k=>portyaEreklyeKap(k,"terkep"));portyaEreklyeKap(R[1],"terkep");portyaKepernyo();
    const B=document.getElementById("portyaBody");B.querySelector(`[data-ptyolv="${K[0]}"]`).click();B.querySelector(`[data-ptyolv="${K[1]}"]`).click();
    const blokk=B.querySelector(".ptyElBlokk.olv");document.getElementById("ptyOlvBtn").click();
    const j=document.getElementById("ptyOlvKesz");
    const o={helyben:!!j&&blokk.contains(j)&&document.body.contains(blokk),fazis:F.fazis,tovabb:!!document.getElementById("ptyOlvTovabb"),
      tiltva:[...B.querySelectorAll("button")].filter(x=>x.id!=="ptyOlvTovabb").every(x=>x.disabled)};
    document.getElementById("ptyOlvTovabb").click();
    o.utana=!document.getElementById("ptyOlvKesz")&&!!document.querySelector("#portyaBody .ptyTerkep");return o;});
  ok(t3.helyben&&t3.fazis==="terkep"&&t3.tovabb&&t3.tiltva&&t3.utana,"3. az olvasztás jelenete a kohó blokkjában; a többi gomb lezárva; „Tovább\" után a térkép, felső doboz nélkül",t3);

  /* --- 4. kémia --- */
  const t4=await p.evaluate(()=>{const F=S.futam,o={};
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    o.lep=[portyaKemLep(0,5),portyaKemLep(2,5)];
    S.chemPairs={};const pr=addChemPair(xi[0],xi[1],portyaKemLep(chemStages(xi[0],xi[1]),CHEM_PAIR_NEED));o.par=pr.stages;
    /* a Fejlesztőközpont */
    F.erme=500;F.fazis="fejleszt";portyaKepernyo();const g=document.querySelector('[data-ptyfejl="kemia"]');o.gomb=!!g&&!g.disabled;
    const db0=Object.values(S.chemPairs).filter(x=>x.built).length;g.click();o.kesz=Object.values(S.chemPairs).filter(x=>x.built).length-db0;o.erme=500-F.erme;
    F.fazis="terkep";
    /* a jutalom: Kémia-láda */
    let van=0;for(let i=0;i<40;i++){const A=portyaJutalomAjanlat(F,{id:"x"+i,t:"meccs"});if(A.lapok.some(x=>x.t==="kemia"))van++;}o.lada=van;
    o.ladaSzin=!!PORTYA_LADA.kemia;
    F.fazis="jutalom";F.ajanlat={tip:"jutalom",lapok:[{t:"kemia"}]};const db1=Object.values(S.chemPairs).filter(x=>x.built).length;portyaJutalomValaszt(0);
    o.lada1=Object.values(S.chemPairs).filter(x=>x.built).length-db1;return o;});
  ok(t4.lep[0]===5&&t4.lep[1]===5&&t4.par===5,"4. Portyában a kémia-építés egy lépése kész pár",t4);
  ok(t4.gomb&&t4.kesz===1&&t4.erme===50&&t4.lada>=6&&t4.lada<=24&&t4.ladaSzin&&t4.lada1===1,"4. Kémia-tréning a Fejlesztőközpontban (50 🪙), Kémia-láda a jutalmak között",t4);

  /* --- 5. stadion --- */
  const t5=await p.evaluate(()=>{const F=S.futam,o={};F.fazis="terkep";F.ajanlat=null;
    const P0=portyaStadion(F);ptyKovMeccs();portyaEredmeny(2,0);if(F.fazis==="jutalom")portyaJutalomValaszt(-1);if(F.fazis==="elenged")portyaElenged("uj");
    const P1=portyaStadion(F);o.no=P1.kap-P0.kap;
    F.hit=5;F.hitMax=10;o.telt=portyaStadion(F).telt;
    const A=kamStadionAdat({});o.kam=[A.kap,A.telt];o.vart=[portyaStadion(F).kap,.5];
    portyaKepernyo();o.chip=(document.querySelector("#portyaBody .ptyStad")||{}).textContent||"";return o;});
  ok(t5.no===3500&&   /* 1.0.13.17.00 (🐞 jmxhr6ccugkw4) — teljesítményfüggő: 2:0 győzelem = 600+1700+2×350+500 */
    t5.telt===.5&&t5.kam.join()===t5.vart.join()&&/50% tele/.test(t5.chip),"5. a stadion a teljesítménnyel nő (2:0 → +3500), a Hit tölti meg; a 3D stadion és a térkép is ezt mutatja",t5);

  /* --- 2. lezárás --- */
  const t2=await p.evaluate(()=>{const F=S.futam;F.allapot="bukas";F.vege=Date.now();saveGame();try{saveGameNow();}catch(e){}portyaKepernyo();
    return {gomb:!!document.getElementById("ptyLezarBtn"),chip:/Lezárás/.test(mpPortyaChipHtml())};});
  await p.evaluate(()=>document.getElementById("ptyLezarBtn").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2000);
  const t2b=await p.evaluate(()=>{let d=null;try{d=loadSavedGame(PORTYA_SAVE_KEY);}catch(e){}
    return {mentes:!!(d&&d.S&&d.S.futam),sor:mpPortyaChipHtml(),csempe:(document.querySelector("#heWayPortya .heGo")||{}).textContent};});
  ok(t2.gomb&&t2.chip,"2. a véget ért portya végén „🔒 Lezárom a portyát\", és a kezdőlap sorában is 🔒 Lezárás",t2);
  ok(!t2b.mentes&&t2b.sor===""&&/Indulás/.test(t2b.csempe||""),"2. lezárás után nincs Portya-mentés, a kezdőlap listájában nincs sor, a csempe „Indulás →\"",t2b);

  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
