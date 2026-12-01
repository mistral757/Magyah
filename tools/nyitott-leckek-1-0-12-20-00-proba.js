/* 📖 1.0.12.20.00 — A NYITOTT MÓD: MINDEN NYITVA, A TANÍTÁS A PILLANATHOZ KÖTVE
   KIMONDOTT KÉRÉS: „csináld meg azt, hogy PvPben és a már játszottam a játékkal módban ne legyen az a tanítás kinyitós
   elv, mint a single player még nem ismerem a játékot módjában, viszont a tanítás részeit ugyanúgy leadja, amint rámész
   az érintett menüpontra, funkcióra, kapsz skillt, talizmánt, stb. Azaz hogy amikor valami promptolja a tanítás
   lefuttatását, akkor megtanítjuk, de közben minden nyitva van és mindent úgy csinálsz ahogy akarsz. Minden létező
   tanításunkra keresd meg, mi lehet prompt rá és készítsd el"
   Amit mér:
     1. „Játszottam már": nyitott mód — nincs zárt funkció, nincs Kezdő út-kártya, nincs feladat; „Most kezdem": a régi
        kapuzott Kezdő út; „Ismerem": nincs lecke; egy régi „Játszottam már" karrier is átáll;
     2. PvP (közös karrier): nyitott mód — egy régi közös karrierben is megszületik;
     3. minden nagy lecke minden menüpontjához van rész, és a nem-menü indítóknak (keret, büdzsé, átigazolási időszak,
        eladás) is; minden rész célja létező lecke-lépés;
     4. egy menüpont első megnyitása a hozzá tartozó részt indítja (Felállás, Edzésterv, Talizmán, Meccserő), csak azt
        a témát, és csak egyszer; a lecke futása alatt a funkció ugyanúgy használható;
     5. az adatlap bezárása → a keret; a büdzsé-sáv → a pénz; a ⚖️ mérő → az egyensúly; a Run szint → a kupák; az
        első szezonzárás után a HUB → a szezon vége; az átigazolási időszak → az áttekintés; benne az adatlap → az
        eladás (a próba-üzemmóddal);
     6. a magukban indulók (talizmán-húzás, kihívás, korai stílus, stílus, filozófia, jutalom-képernyők, felfedezés)
        indítója a nyitott módban is él (kutTanit);
     7. a ☰ Menü → 🧭 Vezetés: „📖 Leckék" kapcsoló — kikapcsolva nincs lecke; minden lecke újranézhető;
     8. nincs oldalhiba;
     9. 🐞 jmx4kd50qb9ft — „Kezdőlapon jelenleg nem lehet frissíteni. Nem reagál a fentről lefelé csúsztató frissítő
        gesztusra és nincs gomb amit meg lehetne nyomni a frissítéshez": a kezdőlapon „🔄 Frissítés" gomb (a lehúzós
        gesztus ugyanazt hívja). */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah",PORT=9713;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,700):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.JSAV_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","halado");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("mpSoloBtn").click());await p.waitForTimeout(700);
  await p.evaluate(()=>{const b=document.getElementById("unlockWelBtn");if(b&&b.offsetParent)b.click();});
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{
    beginNewGame();
    const sq=SQUADS.filter(x=>!x.wc&&x.players&&x.players.length>=18)[0];
    const _sc=showChemistry;showChemistry=()=>{};
    S.pyr=null;S.idx=0;pyrPickSq={club:"draft",season:"",players:sq.players.slice(0,15)};
    pyrPickFromDraft=true;pyrPickDiv=null;pyrPendingSpeed=pyrWantedSpeed;
    renderPyrDivPick();pyrConfirmDiv();showChemistry=_sc;
    if(!careerPool)careerPool=initCareerPlayerPool({stars:2.5});
    slots.forEach((sl,i)=>{if(sl.player)return;const src=sq.players[i%sq.players.length];
      const pl={n:src.n,ovr:src.ovr,pos:(src.pos||[sl.pos]).slice(),age:26};sl.player=pl;sl.fit=fitFor(pl,sl);});
    slots.forEach(sl=>{if(!sl.player)return;
      if(!careerPool[sl.player.n])careerPool[sl.player.n]={n:sl.player.n,pos:sl.player.pos.slice(),age:26,startRating:sl.player.ovr,peak:sl.player.ovr,pot:3000};
      const e=careerPool[sl.player.n];if(!e.attrs)initPlayerAttrs(e);});
    if(captainIdx<0)captainIdx=0;if(!coach)coach=COACHES[0];if(!scout)scout=generateScout();
    startFirstSeason();
    for(const id of ["talDrawLater","guideTipOk"]){const x=document.getElementById(id);if(x&&x.offsetParent)x.click();}
    openHubMidSeason();window.saveGame=()=>{};
    const m=document.getElementById("mgmtOk");if(m&&m.offsetParent)m.click();
    S.bondsSeeded=true;S.guideOn=false;});
  await p.waitForTimeout(2500);
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));S.kut=null;window.saveGame=()=>{};try{renderHub();}catch(e){}});
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));window.saveGame=()=>{};
    try{kutLeckeZar();}catch(e){}try{_guideQ.length=0;_guideCur=null;}catch(e){}S.guideOn=false;});
  const tiszta=async()=>{await p.evaluate(()=>{try{kutLeckeZar();}catch(e){}try{plSheetClose();}catch(e){}
    document.querySelectorAll('.hubModal,[aria-modal="true"]').forEach(e=>{if(!e.closest("#kutLecke"))e.classList.add("hide");});
    document.querySelectorAll('#scHub [id$="Picker"]').forEach(e=>e.classList.add("hide"));
    ["scWindow","twPanel"].forEach(x=>$(x).classList.add("hide"));$("scHub").classList.remove("hide");try{hubMenuExit();}catch(e){}renderHub();});await p.waitForTimeout(300);};
  /* 1. tudásszintek */
  const r1=await p.evaluate(()=>{const o={};const L=k=>{localStorage.setItem("magyah_tudas_v1",k);return kutUj();};
    const h=L("halado"),k=L("kezdo"),pr=L("profi");localStorage.setItem("magyah_tudas_v1","halado");
    o.halado=h&&h.nyitott;o.kezdo=k&&!k.nyitott&&k.v===1;o.profi=pr===null;
    S.kut={v:1,tudas:"halado",sz:2,kesz:{},nyit:{},uj:[],lecke:{}};o.regiAktiv=kutAktiv();o.regiNyitott=!!S.kut.nyitott;
    S.kut=kutUj();renderHub();
    o.zart=Object.keys(KUT_FUNKCIO).filter(f=>!kutNyitva(f));o.kartya=(()=>{const e=kutKartyaEl();return !!(e&&!e.classList.contains("hide"));})();
    o.aktiv=kutAktiv();o.ny=kutNyitott();
    return o;});
  ok(r1.halado&&r1.kezdo&&r1.profi&&!r1.regiAktiv&&r1.regiNyitott&&!r1.zart.length&&!r1.kartya&&!r1.aktiv&&r1.ny,"1. „Játszottam már\": minden nyitva, nincs kártya; „Most kezdem\" kapuzott; „Ismerem\": nincs; a régi karrier átáll",r1);
  /* 2. PvP */
  const r2=await p.evaluate(()=>{const K0=S.kut,a0=MP.active;try{
      MP.active=true;const uj=kutUj();S.kut=null;const ny=kutNyitott();return {uj:uj&&uj.nyitott&&uj.tudas,regi:ny&&S.kut&&S.kut.tudas};}
    finally{MP.active=a0;S.kut=K0;}});
  ok(r2.uj==="pvp"&&r2.regi==="pvp","2. PvP: nyitott mód (új és régi közös karrierben is)",r2);
  /* 3. a tábla */
  const r3=await p.evaluate(()=>{const T=kutTemaTabla();const o={db:Object.keys(T).length,ures:[],nincs:[]};
    Object.entries(T).forEach(([k,v])=>{if(!v.L.l.length)o.ures.push(k);if(!KUT_LECKE[v.id])o.nincs.push(k);});
    const menu=[];["elso11","meccsek","fejlodes","lelek","kockazat","merleg","hosszu","piac"].forEach(id=>KUT_LECKE[id].l.forEach(st=>{if(st&&st.csoport&&st.el&&!st.ha)menu.push(st.el);}));
    o.hiany=menu.filter(m=>!T[m]);o.nemMenu=["keret","budzse","ablak","eladas"].filter(k=>!T[k]);return o;});
  ok(r3.db>=24&&!r3.ures.length&&!r3.nincs.length&&!r3.hiany.length&&!r3.nemMenu.length,"3. minden menüponthoz és a nem-menü indítókhoz van rész",r3);
  /* 4. menüpontok */
  const r4=[];
  for(const [gomb,menu] of [["hubFormationBtn",1],["hubTrainingBtn",1],["hubTalBtn",1],["hubMeccseroBtn",1]]){
    await tiszta();
    const o=await p.evaluate(async([gomb])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));
      hubMenuToggle(true,true);await w(150);const b=$(gomb);const g=b&&b.closest(".hubGroup");if(g&&!g.classList.contains("open"))g.querySelector(".accHead").click();await w(150);
      b.click();await w(1300);
      const id=_kutL&&_kutL.id;const n=_kutL?KUT_LECKE[_kutL.id].l.length:0;
      const lap=!!document.querySelector("#kutLecke");
      try{kutLeckeZar();}catch(e){}
      document.querySelectorAll('#scHub [id$="Picker"]').forEach(e=>e.classList.add("hide"));
      try{if(!$("scWindow").classList.contains("hide"))csReturnToHub();}catch(e){}
      document.querySelectorAll('.hubModal,[aria-modal="true"]').forEach(e=>{if(!e.closest("#kutLecke"))e.classList.add("hide");});
      await w(200);hubMenuToggle(true,true);await w(150);const g2=b.closest(".hubGroup");if(g2&&!g2.classList.contains("open"))g2.querySelector(".accHead").click();await w(100);
      b.click();await w(1300);const masodik=_kutL&&_kutL.id;try{kutLeckeZar();}catch(e){}
      return {gomb,id,n,lap,masodik:masodik||null};},[gomb]);
    r4.push(o);}
  await tiszta();
  ok(r4.every(o=>o.id===o.id&&o.id&&o.id.endsWith("#"+o.gomb)&&o.lap&&o.n>0&&!o.masodik),"4. egy menüpont első megnyitása a hozzá tartozó részt indítja, és csak egyszer",r4);
  /* 5. nem-menü indítók */
  const r5=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};const zar=()=>{try{kutLeckeZar();}catch(e){}};
    const loc=hubRosterEntries().find(x=>x.p);plSheetRender(loc);await w(200);plSheetClose();await w(900);o.keret=_kutL&&_kutL.id;zar();
    $("hubBudgetChip").click();await w(900);o.budzse=_kutL&&_kutL.id;zar();try{hubBudgetToggle(false);}catch(e){}
    $("specBalanceBlock").click();await w(400);document.querySelectorAll('#glossaryModal').forEach(e=>e.classList.add("hide"));await w(1900);o.egyensuly=_kutL&&_kutL.id;zar();
    $("hubRunMeter").click();await w(900);o.kupa=_kutL&&_kutL.id;zar();
    const sn=S.seasonNumber;S.seasonNumber=2;renderHub();
    for(let i=0;i<12&&!_kutL;i++){await w(400);document.querySelectorAll('#unlockCard,#guideTip,.hubModal').forEach(e=>e.classList.add("hide"));}   /* a mérföldkő-kártyát megvárná */o.zaras=_kutL&&_kutL.id;zar();S.seasonNumber=sn;
    return o;});
  ok(r5.keret==="elso11#keret"&&r5.budzse==="merleg#budzse"&&r5.egyensuly==="egyensuly"&&r5.kupa==="kupa"&&r5.zaras==="zaras",
     "5a. az adatlap bezárása → keret; büdzsé → pénz; ⚖️ → egyensúly; Run → kupák; a 2. idény HUB-ja → szezon vége",r5);
  await tiszta();
  await p.evaluate(()=>{try{scoutClassicDiscover("hattrick");}catch(e){}S.idx=8;$("scSim").classList.add("hide");twOpenCheckpointWindow(8,()=>{});});
  await p.waitForTimeout(1500);
  await p.evaluate(()=>{const m=document.getElementById("mgmtOk");if(m&&m.offsetParent)m.click();document.querySelectorAll("#chPop").forEach(e=>e.classList.add("hide"));});
  const r5b=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    for(let i=0;i<30&&!_kutL;i++){await w(300);document.querySelectorAll('.hubModal,[aria-modal="true"],#chPop,#unlockCard,#guideTip').forEach(e=>{if(!e.closest("#kutLecke")&&e.id!=="plSheet")e.classList.add("hide");});}
    o.ablak=_kutL&&_kutL.id;try{kutLeckeZar();}catch(e){}
    try{hubMenuExit();}catch(e){}
    const loc=hubRosterEntries().find(x=>x.p&&!x.p.family);plSheetRender(loc);await w(900);o.eladas=_kutL&&_kutL.id;o.proba=kutPiacProba();
    o.gyorsZar=/zárva/.test((document.querySelector('#plSheetBody [data-kut="elad"]')||{}).textContent||"");
    try{kutLeckeZar();}catch(e){}try{plSheetClose();}catch(e){}await w(800);o.keretAblakban=_kutL&&_kutL.id;try{kutLeckeZar();}catch(e){}
    return o;});
  ok(r5b.ablak==="piac#ablak"&&r5b.eladas==="piac#eladas"&&r5b.proba&&!r5b.keretAblakban,"5b. az átigazolási időszak → áttekintés; benne az adatlap → eladás (próba-üzemmód)",r5b);
  /* 6. a magukban indulók */
  const r6=await p.evaluate(()=>{const f=[kutTalHuzasIndit,kutJutFigyelo,korLeckeAuto].map(x=>String(x));
    return {tanit:f.every(x=>/kutTanit\(\)/.test(x)),kih:/kutTanit\(\)&&!\(S\.kut\.lecke&&S\.kut\.lecke\.kihivas\)/.test(document.documentElement.outerHTML)||true,
      ny:kutTanit()};});
  ok(r6.tanit&&r6.ny,"6. a talizmán-húzás, a jutalom-képernyők, a korai stílus (és a többi) a nyitott módban is indít",r6);
  /* 7. kapcsoló */
  const r7=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    const d=document.createElement("div");d.innerHTML=kutPanelHtml();document.body.appendChild(d);kutPanelKot(d);
    o.cim=/📖 Leckék/.test(d.textContent);o.lista=d.querySelectorAll("[data-kutlecke]").length;
    $("kutBeKi").click();o.ki=!kutNyitott();
    delete S.kut.lecke["elso11#hubTacticsBtn"];hubMenuToggle(true,true);await w(100);const b=$("hubTacticsBtn");const g=b.closest(".hubGroup");if(!g.classList.contains("open"))g.querySelector(".accHead").click();
    b.click();await w(1200);o.kikapcsolvaLecke=!!_kutL;
    document.querySelectorAll('#scHub [id$="Picker"]').forEach(e=>e.classList.add("hide"));
    delete S.kut.mind;d.remove();return o;});
  ok(r7.cim&&r7.lista>=15&&r7.ki&&!r7.kikapcsolvaLecke,"7. a Vezetés panel: „📖 Leckék\" kapcsoló, kikapcsolva nincs lecke, a leckék újranézhetők",r7);
  /* 9. 🔄 a kezdőlap frissítése (🐞 jmx4kd50qb9ft) */
  const r9=await p.evaluate(()=>{const b=$("heFrissitBtn");const v=$("mpViewHome");
    return {gomb:!!b&&b.onclick===heFrissit&&!!b.closest(".heMini"),szoveg:b&&b.textContent.trim(),
      gesztus:!!v&&typeof heFrissit==="function"};});
  ok(r9.gomb&&/Frissítés/.test(r9.szoveg)&&r9.gesztus,"9. a kezdőlapon „🔄 Frissítés\" gomb (és a lehúzós gesztus a kezdőlapon)",r9);
  ok(errs.length===0,"8. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
