/* 🐞 1.0.13.12.01 — A FELÁLLÁS A PORTYA HUB-JÁN, ÉS A DRAFT UTÁN A HUB-HÍVÓ
   KIMONDOTT KÉRÉS (🐞 jegyzet jmxepujpj51au): „Hiányzik a HUB tetejéről a felállás. Ott is látszódjon mindig. És a portya
   draft után legyen erős implikáció arra, hogy érdemes bemenni a HUBba szerkesztgetni a csapatot."
   Amit mér:
     1. a draft után, az első meccs előtt a térkép tetején ott a HUB-hívó doboz és gombja;
     2. a gomb a HUB-ba visz, ahol a pálya (a felállás) a HUB fölött látszik, a slotokkal;
     3. a Portyára visszatérve a pálya eltűnik, a hívó doboz többé nem jön (F.hubLatta); a térkép „A csapat (HUB)" gombja
        is a pályás HUB-ot nyitja; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9783);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,500):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const lat=id=>`(()=>{const e=document.getElementById("${id}");return !!(e&&!e.classList.contains("hide")&&e.offsetParent);})()`;
  const t1=await p.evaluate(()=>{portyaUjFutam({osztaly:"bombazok",mag:77});portyaTervKesz();
    while(portyaDraftFut()){const L=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].ref-a[0].ref)[0];portyaDraftValaszt(L[1]);}
    const F=S.futam;if(F.fazis==="arculat")portyaArculatKihagy();portyaKepernyo();
    return {fazis:F.fazis,hivo:!!document.querySelector("#portyaBody .ptyHubHivo"),gomb:!!document.getElementById("ptyHubHivoBtn")};});
  ok(t1.fazis==="terkep"&&t1.hivo&&t1.gomb,"1. a draft után a térkép tetején a HUB-hívó",t1);
  await p.evaluate(()=>document.getElementById("ptyHubHivoBtn").click());await p.waitForTimeout(500);
  const t2=await p.evaluate(`({hub:${lat("scHub")},palya:${lat("scPitch")},slot:document.querySelectorAll("#pitch .slot").length,
    fent:document.getElementById("scPitch").getBoundingClientRect().top<document.getElementById("scHub").getBoundingClientRect().top,latta:S.futam.hubLatta})`);
  ok(t2.hub&&t2.palya&&t2.slot>=11&&t2.fent&&t2.latta===1,"2. a HUB-ban a felállás a HUB fölött",t2);
  await p.evaluate(()=>document.getElementById("hubNextSeasonBtn").click());await p.waitForTimeout(500);
  const t3=await p.evaluate(`({pty:${lat("scPortya")},palya:${lat("scPitch")},hivo:!!document.querySelector("#portyaBody .ptyHubHivo")})`);
  await p.evaluate(()=>document.getElementById("ptyHubBtn").click());await p.waitForTimeout(500);
  t3.hubBtn=await p.evaluate(lat("scPitch"));
  ok(t3.pty&&!t3.palya&&!t3.hivo&&t3.hubBtn,"3. vissza a Portyára: a pálya el, a hívó nem jön újra; a HUB gomb is pályás",t3);
  ok(errs.length===0,"3. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
