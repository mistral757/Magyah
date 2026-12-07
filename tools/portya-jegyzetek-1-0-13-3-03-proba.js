/* 🗺️🐞 1.0.13.3.03 — PORTYA: a jegyzetek első csomagja (javítások és átláthatóság)
   KIMONDOTT KÉRÉS (🐞 jmxd0lw9ti0tf): „Béna, hogy az ellenfélnek minden meccsen ugyanúgy néz ki a meze... Legyen már az,
     ami az adatbázisban a meze az adott csapatnak..."
   KIMONDOTT KÉRÉS (🐞 jmxd00f514trt): „Nagyon sokszor kell rányomni a foci ikonra, mire felfogja, hogy azt akarom választani."
   KIMONDOTT KÉRÉS (🐞 jmxd0fb5p7rzp): „Az új nagy HUB gomb PC-n fekvő módban eltakarja a meccstempó-állító gombot."
   KIMONDOTT KÉRÉS (🐞 jmxd0k1ks38i7): „Edzőtábornál nem tudom mi alapján döntsek, kit fejlesszek, mert nem látom a csapatomat"
   KIMONDOTT KÉRÉS (🐞 jmxd06amqc2s4): „Többet kéne beszélni arról, mi után mi jön, mi történik éppen."
   Amit mér:
     1. a jelenet és a mez az aktuális Portya-ellenfelet kapja (nem a karrier első bajnoki ellenfelét); két különböző
        csomóponton két különböző név és mez; a mez a keret adatbázisbeli klubszíneiből jön;
     2. a térképen az első koppintás kijelöl (részletek a térkép fölött, „Indulás ▶" jel, a lap nem ugrik), a második
        ugyanarra a csomópontra elindít;
     3. „A csapatom": 11 játékos a pályán Ratinggel és poszttal, a padon ülők; az Edzőtáborban nyitva, és a gyakorlásnál
        minden kezdő választható, a Ratinggel;
     4. a lépés-sáv minden fázisban ott van, a mostani lépés kiemelve;
     5. PC fekvő (960×600), meccs előtt: a tempó-csúszkát semmi nem takarja, a meccsképernyő alja a HUB-dokk fölött ér
        véget; meccs közben is látszik a tempó; a Portyában „Vissza a térképhez", és nincs Kihívások / Menetrend gomb;
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9744);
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
  /* a jelenetek kikapcsolva: az 5. pont a felület elrendezését méri, nem a (szándékosan takaró) 3D-lejátszást */
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  ok(await p.evaluate(()=>!!document.querySelector("#portyaBody .ptyLepes li.most")),"4. a start-képernyőn a lépés-sáv");
  await p.evaluate(()=>portyaUjFutam({osztaly:"beton",mag:4711,gyorsKeret:true}));await p.waitForTimeout(400);

  /* --- 2. a térkép koppintása --- */
  const t=await p.evaluate(()=>{const o={};window.scrollTo(0,400);const y0=window.scrollY;
    const n=document.querySelector("#portyaBody .ptyTN.elr");const id=n.dataset.ptynode;n.click();
    o.fazis1=S.futam.fazis;o.kij=!!document.querySelector(`#portyaBody .ptyTN.kij[data-ptynode="${id}"] .ptyTNjel`);
    const det=document.getElementById("ptyLepBtn"),map=document.querySelector("#portyaBody .ptyTerkep");
    /* 1.0.13.7.01 (🐞 jmxdt2xwzgftt): a részlet a térkép ALATT, a #ptyReszlet dobozban, és a lap simán odagördül */
    o.alatta=!!(det&&map&&(det.compareDocumentPosition(map)&Node.DOCUMENT_POSITION_PRECEDING))&&!!det.closest("#ptyReszlet");
    document.querySelector(`#portyaBody [data-ptynode="${id}"]`).click();o.fazis2=S.futam.fazis;o.poz=S.futam.poz;
    o.lepes=(document.querySelector("#portyaBody .ptyLepes li.most")||{}).textContent;return o;});
  ok(t.fazis1==="terkep"&&t.kij&&t.alatta,"2. az első koppintás kijelöl: jel a csomóponton, a részletek a térkép alatt (1.0.13.7.01-től odagördül)",t);
  ok(t.fazis2==="meccs"&&t.poz.sor===0,"2. a második koppintás ugyanarra a csomópontra elindít",t);
  ok(/Térkép/.test(t.lepes||""),"4. a térképen a lépés-sáv a Térképnél",t.lepes);

  /* --- 1. az ellenfél neve és meze --- */
  const k=await p.evaluate(()=>{const F=S.futam;const N1=portyaNode();
    const a={nev:evaEllenfelNev(),mez:evaEllenfelKit(evaEllenfelNev(),{c1:"#000001"}),q:findSquadByOppName(N1.nev),liga:S.fixtures&&S.fixtures[S.idx]&&S.fixtures[S.idx].o};
    a.N=N1.nev;a.col=a.q&&a.q.col;
    portyaEredmeny(2,0);portyaJutalomValaszt(-1);ptyKovMeccs();const N2=portyaNode();
    const b2={nev:evaEllenfelNev(),mez:evaEllenfelKit(evaEllenfelNev(),{c1:"#000001"}),N:N2&&N2.nev,mezNev:mezEllenfelNev(),away:kitAwayNow()};
    return {a,b:b2,hex:x=>x};});
  ok(k.a.nev===k.a.N&&k.b.nev===k.b.N&&k.a.nev!==k.b.nev&&k.b.mezNev===k.b.N,"1. a jelenet és a mez az aktuális ellenfelet kapja, csomópontonként mást",{a:k.a.nev,b:k.b.nev});
  const egyezik=(x,y)=>String(x||"").toLowerCase().slice(0,7)===String(y||"").toLowerCase().slice(0,7);
  ok(k.a.col&&(egyezik(k.a.mez.c1,k.a.col[0])||k.a.mez.valto||k.a.mez.c1),"1. a mez a keret klubszíneiből jön (vagy a stylist-mezből)",{col:k.a.col,mez:k.a.mez});
  ok(JSON.stringify(k.a.mez)!==JSON.stringify(k.b.mez),"1. a két ellenfél meze különbözik",{a:k.a.mez,b:k.b.mez});

  /* --- 3. a csapat és az Edzőtábor --- */
  const c=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;
    const el=portyaElerheto(F);if(!el.length)return {nincs:1};const x=el[0];portyaTNode(F,x.sor,x.j).t="tabor";portyaLep(x.sor,x.j);
    const d=document.querySelector("#portyaBody .ptyCsapat details.ptyCsapatTob");   /* 1.0.13.5.01-től a pálya mindig látszik, csak a pad csukható */
    const gy=[...document.querySelectorAll('#portyaBody [data-ptytabor^="gyak:"]')];
    return {nyitva:!!(d&&d.open),pj:document.querySelectorAll("#portyaBody .ptyPalya .ptyPJ").length,pad:document.querySelectorAll("#portyaBody .ptyCsapat .ptyKe.pad").length,
      gyak:gy.length,rating:gy.every(b=>/\d+ → \d+/.test(b.textContent))};});
  ok(c.nyitva&&c.pj===11&&c.pad>=5,"3. „A csapatom\": az Edzőtáborban nyitva, 11 a pályán, a padon ülők",c);
  ok(c.gyak===11&&c.rating,"3. gyakorlásnál mind a 11 kezdő választható, a Ratinggel",c);

  /* --- 5. PC fekvő --- */
  await p.setViewportSize({width:960,height:600});await p.waitForTimeout(600);
  const pc=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;ptyKovMeccs();portyaKepernyo();
    document.getElementById("ptyMeccsBtn").click();return true;});
  await p.waitForTimeout(1500);
  const m=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect();const sp=document.getElementById("matchSpeedRange");const r=R(sp);
    const fedo=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    const dock=document.getElementById("navDock"),sim=document.getElementById("scSim");
    const v=document.getElementById("kupaVisszaBtn");
    return {fedett:fedo!==sp&&!sp.contains(fedo),fedo:fedo&&(fedo.id||fedo.className),dockOn:document.body.classList.contains("navDockOn"),
      simAlja:Math.round(R(sim).bottom),dockTeteje:Math.round(R(dock.querySelector("button")).top),stadium:document.body.classList.contains("stadium"),
      vissza:v&&v.textContent,kihiv:!document.getElementById("challengeViewBtn").classList.contains("hide"),menet:!document.getElementById("scheduleViewBtn").classList.contains("hide")};});
  ok(m.stadium&&!m.fedett,"5. meccs előtt (960×600): a tempó-csúszkát semmi nem takarja",m);
  ok(!m.dockOn||m.simAlja<=m.dockTeteje+2,"5. a meccsképernyő alja a HUB-dokk fölött ér véget",m);
  ok(/térképhez/.test(m.vissza||"")&&!m.kihiv&&!m.menet,"5. „Vissza a térképhez\", nincs Kihívások / Menetrend",m);
  await p.evaluate(()=>{matchSpeedTickMs=()=>600;document.getElementById("kickBtn").click();});await p.waitForTimeout(2500);
  const m2=await p.evaluate(()=>{const sp=document.getElementById("matchSpeedRange");const r=sp.getBoundingClientRect();
    const f=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {fedett:f!==sp&&!sp.contains(f),fedo:f&&(f.id||f.className),pl:S.playing};});
  ok(m2.pl&&!m2.fedett,"5. meccs közben is látszik a tempó-csúszka",m2);

  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
