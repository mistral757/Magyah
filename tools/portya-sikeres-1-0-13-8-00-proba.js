/* 🗺️ 1.0.13.8.00 — SIKERES PORTYA
   KIMONDOTT KÉRÉS (🐞 jegyzet jmxdthftnexd5): „Labirintus kupagyőzelem animáció csak a teljes portya legvégén legyen és
   az legyen a címe, hogy sikeres portya. És odaillő legyen az animáció is. Hangulatos portyázós recap Vidi hangulatú
   ugyanúgy statokkal."
   Amit mér:
     1. az ünneplés feltétele a fullTime-ban a portya vége (allapot==="gyozelem"), nem bármelyik boss; egy emeleti boss
        legyőzése után a futam nem „gyozelem" (tehát nincs ünneplés), a végső után igen;
     2. a portya gólszerzői gyűlnek (F.golok) a lefújáskor;
     3. a jelenetsor a portya sajátja: lefújás (SIKERES PORTYA!) → az út (ösvény, a jelvény végigmegy, zászlók) → hősök
        (köztük a portya gólkirálya) → tábortűz; mindegyik kirajzolódik;
     4. a végén a trófea-képernyő: „SIKERES PORTYA!", a PORTYA arculattal, a statisztikákkal (meccs, mérleg, gólarány,
        boss, hit, gólkirály), a „Tovább" a lánc folytatása;
     5. a portya záró lapja is „Sikeres portya!"; nincs oldalhiba.
   SHOT=1 környezettel képeket ment a jelenetekről (a scratchpadbe, SHOTDIR). */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9772);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. a feltétel --- */
  const forras=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  const ft=forras.slice(forras.indexOf("🗺️ 1.0.13.3.02 — a Portya bossának legyőzése"),forras.indexOf("if(_kuAd){",forras.indexOf("🗺️ 1.0.13.3.02 — a Portya bossának legyőzése")));
  ok(/S\.futam\.allapot==="gyozelem"/.test(ft)&&!/utolso\.boss&&/.test(ft),"1. a fullTime ünneplési feltétele a portya vége, nem a boss");
  const t1=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:8080,gyorsKeret:true});const F=S.futam;F.hit=10;F.hitMax=10;
    const B=ptyBosshoz();portyaEredmeny(3,1);portyaGolJegyez({[slots[9].player.n]:2,[slots[10].player.n]:1});
    const o={elsoBoss:!!B,vegso1:!!(B&&B.vegso),allapot1:F.allapot,golok:Object.assign({},F.golok)};
    const V=ptyVegsohoz();portyaEredmeny(2,0);portyaGolJegyez({[slots[9].player.n]:1});
    o.vegso=!!(V&&V.vegso);o.allapot2=F.allapot;o.kir=portyaRecapStat(F).kir===slots[9].player.n;o.kirG=portyaRecapStat(F).kirG;return o;});
  ok(t1.elsoBoss&&!t1.vegso1&&t1.allapot1==="fut","1. egy emeleti boss után a futam megy tovább (nincs ünneplés)",t1);
  ok(t1.vegso&&t1.allapot2==="gyozelem","1. a végső boss után a portya sikeres (itt jön az ünneplés)",t1);
  ok(Object.values(t1.golok).reduce((a,b)=>a+b,0)===3&&t1.kir&&t1.kirG===3,"2. a portya gólszerzői gyűlnek, a gólkirály kiderül",t1);

  /* --- 3. a jelenetsor --- */
  const t3=await p.evaluate(()=>{const A=kuPortyaAdat(2,0,"Valaki FC",slots[9].player.n,{[slots[9].player.n]:1});
    window._A=A;const akt=portyaRecapAktusok(A);
    return {db:akt.length,feliratok:akt.map(a=>a.felirat.replace(/<[^>]+>/g,"").slice(0,60)),svgOk:akt.every(a=>{try{return a.svg().length>200;}catch(e){return false;}}),
      ut:/animateMotion/.test(akt[1].svg()),tuz:/ptyRcLang/.test(akt[akt.length-1].svg()),hos:A.hosok.map(h=>h.cim),cim:A.c.n,portya:A.portya};});
  ok(t3.portya&&t3.cim==="Sikeres portya"&&/SIKERES PORTYA/.test(t3.feliratok[0])&&/Az út|A krónika/.test(t3.feliratok[1])&&t3.ut&&/Tábortűz/.test(t3.feliratok[t3.db-1])&&t3.tuz&&t3.svgOk,
    "3. a portya saját jelenetsora: lefújás → az út → hősök → tábortűz",t3);
  ok(t3.hos[0]==="A portya gólkirálya"&&t3.hos.length>=2,"3. a hősök között a portya gólkirálya",t3.hos);

  /* képek + a teljes lejátszás a motoron át */
  const SH=process.env.SHOT,DIR=process.env.SHOTDIR||"/tmp";
  await p.evaluate(()=>{window._kesz=0;kupaUnnepIndit(window._A,()=>{window._kesz=1;});});
  const idok=[1500,9400,12000,19000];let el=0;
  for(const t of idok){await p.waitForTimeout(t-el);el=t;if(SH)await p.screenshot({path:`${DIR}/ptyRc_${t}.png`});}
  await p.waitForTimeout(31000-el);   /* 1.0.13.17.00 — a krónika és a „számokban” jelenet miatt hosszabb a sor */
  const t4=await p.evaluate(()=>{const m=document.getElementById("championModal");
    return {lat:!!m&&!m.classList.contains("hide"),cls:m&&m.className,cim:document.getElementById("champTitle").textContent,
      cellak:document.querySelectorAll("#champMeta .ptyRc").length,kir:/Gólkirály/.test(document.getElementById("champMeta").textContent),
      gomb:document.getElementById("champCloseBtn").textContent,unnep:!!document.getElementById("kupaUnnep")};});
  if(SH)await p.screenshot({path:`${DIR}/ptyRc_vege.png`});
  ok(t4.lat&&/champ-PORTYA/.test(t4.cls)&&t4.cim==="SIKERES PORTYA!"&&t4.cellak>=5&&t4.kir&&!t4.unnep,"4. a végén a trófea-képernyő: SIKERES PORTYA!, a portya arculatával és statisztikáival",t4);
  await p.evaluate(()=>document.getElementById("champCloseBtn").click());await p.waitForTimeout(500);
  ok(await p.evaluate(()=>window._kesz===1),"4. a „Tovább\" a meccs utáni láncot folytatja");

  /* --- 5. a záró lap --- */
  const t5=await p.evaluate(()=>{const d=document.createElement("div");d.innerHTML=portyaVegeHtml(S.futam);return d.textContent;});
  ok(/Sikeres portya!/.test(t5),"5. a portya záró lapja: Sikeres portya!",t5.slice(0,120));
  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
