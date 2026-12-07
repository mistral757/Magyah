/* 🧔✏️ 1.0.13.8.02 — KIMONDOTT KÉRÉS (🐞 jegyzet jmxdtqectjgv0): „Arcszőrzet szint lehessen külön beállítani a játékos
   kinézet customizációnál. Plusz szutykos stylist módban amikor az ellenfél játékosait meccs előtt customizálod,
   lehessen a nevüket is customizálni"
   Amit mér:
     1. a kinézet-szerkesztőben van „Arcszőrzet-szint" sor (a fajta szerint / alig … teljes), a felülírás menthető
        (faceModTisztit 0–1 közé szorítja);
     2. a szint látszik: ugyanaz a szakáll „alig" szinten halványabb, „teljes" szinten teljes fedésű; a bajusz /
        kecskeszakáll is követi; szint nélkül a régi kép;
     3. stylist-módban a meccs előtti „Az ellenfél játékosai" listában minden játékos mellett ✏️: a név-ablakot nyitja,
        a mentés után a lista az új nevet mutatja;
     4. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9774);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,500):""));if(!c)hiba++;};
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();
  const errs=[];p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.clear();}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1500);
  await p.evaluate(()=>{window.saveGame=()=>{};window.stylistSorKuld=async()=>({ok:true,db:0});});

  /* --- 1–2. az arcszőrzet-szint --- */
  const r1=await p.evaluate(()=>{const o={};
    const sor=fedSorok().find(s=>s.k==="szakallSzint");o.sor=!!sor;o.opt=sor&&sor.opt.map(x=>x.t);
    o.tisztit=[faceModTisztit({szakallSzint:5}).szakallSzint,faceModTisztit({szakallSzint:.35}).szakallSzint];
    const jp={n:"Teszt Szakállas",nat:"Magyarország",age:30};
    const kep=ov=>{const u=fedEloKep(jp,ov,{mood:.4});return decodeURIComponent(u.slice(u.indexOf(",")+1));};
    const opk=svg=>[...svg.matchAll(/opacity="([\d.]+)"/g)].map(m=>+m[1]);
    const regi=kep({szakall:1}),alig=kep({szakall:1,szakallSzint:.15}),tele=kep({szakall:1,szakallSzint:1});
    o.regi06=opk(regi).indexOf(.6)>=0;o.alig=opk(alig).indexOf(.15)>=0;o.tele=opk(tele).indexOf(1)>=0;o.kul=alig!==tele&&alig!==regi;
    const baj=kep({szakall:4,szakallSzint:.15});o.bajusz=/opacity="0\.36"/.test(baj);
    const idTlan=x=>x.replace(/\bfc\d+/g,"fc");   /* a belső SVG-azonosítók rajzolásonként sorszámozottak */
    o.nincs=idTlan(kep({szakall:-1,szakallSzint:1}))===idTlan(kep({szakall:-1}));
    return o;});
  ok(r1.sor&&r1.opt.length===6&&/fajta/.test(r1.opt[0])&&r1.tisztit[0]===1&&r1.tisztit[1]===.35,"1. a szerkesztőben „Arcszőrzet-szint\" sor, a felülírás menthető (0–1)",r1);
  ok(r1.regi06&&r1.alig&&r1.tele&&r1.kul&&r1.bajusz&&r1.nincs,"2. a szint látszik (alig → halvány, teljes → teljes), a bajusz is követi; szakáll nélkül nincs hatása",r1);

  /* --- 3. az ellenfél játékosainak neve --- */
  const r3=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));
    stylistSet(true);
    const sq=SQUADS.find(x=>x.club&&x.season&&x.players&&x.players.length>=15);
    const nyers=`${sq.club} (${sq.season})`;window.mezEllenfelNev=()=>nyers;
    mezAblak(()=>{});await w(150);
    const gomb=[...document.querySelectorAll("#mezGombok button")].find(x=>/játékosokat is/.test(x.textContent));if(gomb)gomb.click();await w(250);
    const o={ceruza:document.querySelectorAll("#mezTorzs [data-meznev]").length,arc:document.querySelectorAll("#mezTorzs [data-mezjat]").length};
    const b0=document.querySelector("#mezTorzs [data-meznev]"),n=b0&&b0.getAttribute("data-meznev");o.n=n;
    b0.click();await w(200);
    const inp=document.getElementById("stNevInp");o.ablak=!!inp;
    if(inp){inp.value="Próba Pista";document.getElementById("stRovInp").value="Pista";
      const yes=[...document.querySelectorAll("button")].filter(x=>x.offsetParent&&x.textContent.trim()==="Mentés").pop();if(yes)yes.click();}
    await w(250);
    o.nev=fullName(n);o.lista=document.getElementById("mezTorzs").textContent.indexOf("Próba Pista")>=0;
    o.keretMarad=!!(_mezAblak&&_mezAblak.keret);
    stylistSet(false);return o;});
  ok(r3.ceruza>=15&&r3.ceruza===r3.arc&&r3.ablak,"3. a meccs előtti ellenfél-listában minden játékosnál ✏️, a név-ablakot nyitja",r3);
  ok(r3.nev==="Próba Pista"&&r3.lista&&r3.keretMarad,"3. a mentés után az új név él, és a lista frissül",r3);

  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
