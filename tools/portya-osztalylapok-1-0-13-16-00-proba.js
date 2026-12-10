/* 🎴 1.0.13.16.00 — CSAPATSTÍLUS-LAPOK, OSZTÁLYONKÉNT HÁROM
   KIMONDOTT KÉRÉS: „Legyenek csapatstílus specifikus kártyák is, 3-3 mindegyikben, amik közül 1 kezdő, 1 megszerezhető, 1
   pedig különleges jutalom bizonyos heat fölött, és akkor bekerül a megszerezhetők közé."
   Amit mér:
     1. mind a 8 osztálynak 3 lapja van (kezdő, megszerezhető, különleges), mindegyik fejleszthető, a kezdő a kezdőpakliban;
     2. a lap-jutalom: a saját osztály kezdő és megszerezhető lapja jöhet, a különleges (feloldás előtt) soha; más osztály
        lapja soha;
     3. a különleges jutalom: Hőfok 3 alatt a boss-győzelem nem adja; Hőfok 3-tól az első boss-győzelem a pakliba teszi és
        feloldja (helyben), futamonként egyszer; az emelet végén látszik;
     4. feloldás után a különleges lap Hőfok 0-n is a lap-jutalmak között van;
     5. a választón minden osztálynál ott a három lap (a különleges 🔒, amíg nincs feloldva);
     6. a lapok hatnak a meccsen (a szorzók);
     7. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9777);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
const KEP=process.env.KEP||"";
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,700):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834},deviceScaleFactor:KEP?2:1})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");
    localStorage.removeItem("30-0-save-v1-portya");localStorage.removeItem("portyaKulonLap30_0");localStorage.setItem("portyaOsztNyit30_0","5");localStorage.setItem("portyaHofok30_0","5");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. --- */
  const a=await p.evaluate(()=>{const o={rossz:[],t:{}};
    Object.keys(PORTYA_OSZTALY).forEach(k=>{const L=portyaOsztLapok(k);o.t[k]=L;
      ["kezdo","szerez","kulon"].forEach(sz=>{const id=L[sz];if(!id||!PORTYA_LAP[id])o.rossz.push([k,sz,"nincs"]);else{
        if(!portyaLapFejlesztheto(id)||!PORTYA_LAP[id+"+"])o.rossz.push([k,id,"nem fejleszthető"]);
        if(PORTYA_LAP[id].osztaly!==k)o.rossz.push([k,id,"osztály"]);}});
      if((PORTYA_OSZTALY_PAKLI[k]||[]).indexOf(L.kezdo)<0)o.rossz.push([k,"a kezdő nincs a kezdőpakliban"]);
      if((PORTYA_OSZTALY_PAKLI[k]||[]).indexOf(L.szerez)>=0||(PORTYA_OSZTALY_PAKLI[k]||[]).indexOf(L.kulon)>=0)o.rossz.push([k,"a kezdőpakliban más is"]);});
    return o;});
  ok(a.rossz.length===0&&Object.keys(a.t).length===8,"1. 8 osztály × 3 lap (kezdő a kezdőpakliban, megszerezhető, különleges), mind fejleszthető",a);

  /* --- 2. --- */
  const j=await p.evaluate(()=>{const o={rossz:[],lat:{}};
    Object.keys(PORTYA_OSZTALY).forEach(k=>{portyaUjFutam({osztaly:k,mag:500,gyorsKeret:true,hofok:0});const F=S.futam,L=portyaOsztLapok(k),van=new Set();
      for(let i=0;i<300;i++){portyaLapAjanlat(F,{id:"x"+i,t:"meccs"}).forEach(id=>van.add(String(id).replace(/\+$/,"")));}
      if(!van.has(L.kezdo))o.rossz.push([k,"kezdő nem jön"]);if(!van.has(L.szerez))o.rossz.push([k,"megszerezhető nem jön"]);
      if(van.has(L.kulon))o.rossz.push([k,"különleges jön feloldás nélkül"]);
      van.forEach(id=>{const X=PORTYA_LAP[id];if(X&&X.osztaly&&X.osztaly!==k)o.rossz.push([k,"idegen",id]);});});
    return o;});
  ok(j.rossz.length===0,"2. a lap-jutalom: a saját kezdő és megszerezhető lap jön, a különleges feloldás előtt soha, idegen osztályé soha",j);

  /* --- 3. --- */
  const k3=await p.evaluate(()=>{const o={};
    /* Hőfok 2: nincs */
    portyaUjFutam({osztaly:"villam",mag:61,gyorsKeret:true,hofok:2});let F=S.futam;let N=ptyBosshoz();portyaEredmeny(2,0);
    o.h2={pakli:portyaPakli(F).indexOf("villamcsapas")>=0,nyit:portyaKulonNyitva("villamcsapas")};
    /* Hőfok 3: az első boss-győzelem adja */
    portyaUjFutam({osztaly:"villam",mag:62,gyorsKeret:true,hofok:3});F=S.futam;N=ptyBosshoz();o.boss=!!N&&N.t==="boss";
    const db0=portyaPakli(F).filter(x=>x==="villamcsapas").length;portyaEredmeny(2,0);
    o.h3={db:portyaPakli(F).filter(x=>x==="villamcsapas").length-db0,nyit:portyaKulonNyitva("villamcsapas"),fazis:F.fazis,kulonUj:F.kulonUj};
    portyaKepernyo();o.kep=!!document.querySelector("#portyaBody .ptyKulon")&&/Tiki|Villámcsapás/.test(document.querySelector("#portyaBody .ptyKulon").textContent);
    o.szoveg=(document.querySelector("#portyaBody .ptyKulon")||{}).textContent||"";
    /* futamonként egyszer: a következő boss már nem ad */
    const kap=portyaKulonJutalom(F);o.masodik=kap;
    return o;});
  ok(!k3.h2.pakli&&!k3.h2.nyit,"3. Hőfok 2-n a boss-győzelem nem ad különleges lapot",k3.h2);
  ok(k3.boss&&k3.h3.db===1&&k3.h3.nyit&&k3.kep&&k3.masodik===null,"3. Hőfok 3-tól az első boss-győzelem a pakliba teszi és feloldja; az emelet végén látszik; futamonként egyszer",k3);
  if(KEP){await p.evaluate(()=>{const e=document.querySelector("#portyaBody .ptyKulon");if(e)e.scrollIntoView({block:"center"});});await p.waitForTimeout(300);
    fs.mkdirSync(KEP,{recursive:true});await p.locator("#portyaBody .ptyKulon").screenshot({path:path.join(KEP,"kulon.png")});}

  /* --- 4. --- */
  const k4=await p.evaluate(()=>{portyaUjFutam({osztaly:"villam",mag:63,gyorsKeret:true,hofok:0});const F=S.futam,van=new Set();
    for(let i=0;i<300;i++)portyaLapAjanlat(F,{id:"y"+i,t:"meccs"}).forEach(id=>van.add(String(id).replace(/\+$/,"")));return {kulon:van.has("villamcsapas"),masik:van.has("bombazapor")};});
  ok(k4.kulon&&!k4.masik,"4. feloldás után a különleges Hőfok 0-n is a lap-jutalmak között (csak a saját osztályé)",k4);

  /* --- 5. --- */
  const v=await p.evaluate(()=>{const h=portyaOsztalyValasztoHtml(),d=document.createElement("div");d.innerHTML=h;
    const B=[...d.querySelectorAll("[data-ptyoszt]")];
    return {db:B.length,harom:B.every(x=>x.querySelectorAll(".ptyOsztLap").length===3),
      villamNyit:!d.querySelector('[data-ptyoszt="villam"] .ptyOsztLap.zar'),masikZar:!!d.querySelector('[data-ptyoszt="bombazok"] .ptyOsztLap.zar'),
      szoveg:(d.querySelector('[data-ptyoszt="bombazok"] .ptyOsztLapok')||{}).textContent};});
  ok(v.db>=5&&v.harom&&v.villamNyit&&v.masikZar,"5. a választón minden nyitott osztálynál a három lap; a különleges 🔒, amíg nincs feloldva",v);
  if(KEP){await p.evaluate(()=>{_ptyOsztaly="villam";portyaKepernyo();window.scrollTo(0,0);});await p.waitForTimeout(400);
    const el=await p.$("#portyaBody .ptyOszt");if(el)await el.screenshot({path:path.join(KEP,"oszt.png")});}

  /* --- 6. --- */
  const m=await p.evaluate(()=>{portyaUjFutam({osztaly:"tikitaka",mag:64,gyorsKeret:true,hofok:0});ptyKovMeccs();_ptyMenet={tag:null};const A=portyaMenetAll();
    A.sz={1:"roham"};A.valt={1:null};const r=x=>Math.round(x*1000)/1000;const o={};
    A.jat[1]=[];o.alap=[r(portyaMenetMul("own",10,0,0)),r(portyaMenetMul("opp",10,0,0))];
    A.jat[1]=["mesterfok"];A.kocka[1]=[null];o.mester=[r(portyaMenetMul("own",10,0,0)),r(portyaMenetMul("opp",10,0,0))];
    A.jat[1]=["osszhang"];o.osszhang=[r(portyaMenetMul("own",10,0,0)),r(portyaMenetMul("opp",10,0,0))];
    A.jat[1]=["vasbeton"];o.vasbeton=r(portyaMenetMul("opp",10,0,0));
    o.lanc=[portyaLapHat("lanctalp","roham",null,1,0).opp,portyaLapHat("lanctalp","roham",null,0,0).opp];
    o.bomba=[portyaLapHat("bombazapor","roham",null,0,1).own,portyaLapHat("bombazapor","roham",null,1,0).own];
    return o;});
  const I=await p.evaluate(()=>PORTYA_SZANDEK.roham);
  ok(m.osszhang[0]===1.15&&m.osszhang[1]===0.9&&Math.abs(m.vasbeton-0.6)<1e-9&&m.lanc[0]===0.5&&m.lanc[1]===0.75&&m.bomba[0]===1.8&&m.bomba[1]===1.5&&m.mester[1]<m.alap[1],
    "6. a lapok hatnak: Tökéletes összhang (a szándék nem hat), Vasbeton (kioltja a Rohamot), Lánctalp, Bombazápor, mesterfok",{m,I});

  ok(errs.length===0,"7. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
