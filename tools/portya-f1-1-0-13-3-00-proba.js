/* 🗺️ 1.0.13.3.00 — PORTYA, F1: a közös motor váza (Kupalabirintus, 5 csomópont, a Betonfal bossal)
   KIMONDOTT KÉRÉS: „Mehet a roadmap. Kezdd el fejleszteni" (a döntések: docs/portya-1-0-13-3-00.md)
   Amit mér:
     1. a kezdőlapon ott a harmadik csempe (🗺️ Portya), a koppintás újratölt, és a Portya saját mentési helyén
        (30-0-save-v1-portya) indul; a start-képernyőn az Indulás gomb;
     2. az Indulás (1.0.13.3.01-tól: és a draft) után: 11 kezdő + cserék, 10 Hit, (1.0.13.3.02-től) a térkép 5 sor + boss
        „A Betonfal - Nemzetközi Milánóiak 1964/65" (a játék átírt nevével, zárójel nélkül);
        a Portya-képernyőn kívül nem látszik karrier-képernyő (scScout, scHub …);
     3. egy valódi meccs: a kezdőrúgás felirata az ellenfél neve, a meccs után a lánc VISSZAÉR a Portya-képernyőre,
        az eredmény a futamba könyvelődik (Hit, érme, csomópont), a bajnoki forduló (S.idx) NEM lép, és a
        karrier mérföldkövei, kihívásai nem gyűlnek (a Portya csak kozmetikailag kötődik a karrierhez);
        a meccsazonosító (mMeccsId) csomópontonként más;
     4. újratöltés után a csempe „Folytatás →", és a futam pontosan ugyanott folytatódik;
     5. az egyjátékos karrier mentése bájtra érintetlen marad;
     6. a bukás (0 Hit) és a győzelem (a boss legyőzése) a vége-képernyőre visz; a boss elleni döntetlen
        visszavágót hoz (nincs léptetés); az „Új portya" tiszta futamot indít;
     7. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9741);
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
  await p.addInitScript(require("./portya/seged.js"));   /* 1.0.13.3.02-től: a térképes futam segédje */
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  const URL=`http://127.0.0.1:${PORT}/index.html`;
  await p.goto(URL,{waitUntil:"load"});await p.waitForTimeout(1200);

  /* --- 0. egy egyjátékos karrier mentése, amit a Portya nem érinthet --- */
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
    startFirstSeason();saveGameNow();});
  await p.waitForTimeout(500);
  const karrierA=await p.evaluate(()=>localStorage.getItem("30-0-save-v1"));
  await p.evaluate(()=>goHomeScreen());await p.waitForLoadState("load");await p.waitForTimeout(2200);
  /* a mérce a kezdőlapra érkezés UTÁNI mentés (a 🏠 maga még ment egyet, a Portya előtt) */
  const karrier0=await p.evaluate(()=>localStorage.getItem("30-0-save-v1"));
  ok(!!karrier0&&karrier0.length>1000,"0. van egyjátékos karrier-mentés",{elotte:karrierA&&karrierA.length,haza:karrier0&&karrier0.length});

  /* --- 1. a csempe --- */
  const cs=await p.evaluate(()=>{const e=document.getElementById("heWayPortya");return e&&{go:e.querySelector(".heGo").textContent,txt:e.innerText.replace(/\s+/g," ")};});
  ok(!!cs&&/portya/i.test(cs.txt)&&cs.go==="Indulás →","1. a kezdőlap harmadik csempéje: 🗺️ Portya, „Indulás →\"",cs);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const st=await p.evaluate(()=>({scP:!document.getElementById("scPortya").classList.contains("hide"),ind:!!document.getElementById("ptyIndulBtn"),ctx:_portyaCtx,key:saveKey()}));
  ok(st.scP&&st.ind&&st.ctx&&st.key==="30-0-save-v1-portya","1. újratöltés után a Portya start-képernyője, saját mentési hellyel",st);

  /* --- 2. az indulás --- */
  await p.evaluate(()=>document.getElementById("ptyIndulBtn").click());await p.waitForTimeout(1500);
  /* 1.0.13.3.04-től a draft előtt a haditerv jön: az alapbeállítással tovább */
  await p.evaluate(()=>{const b=document.getElementById("ptyTervKesz");if(b)b.click();});await p.waitForTimeout(400);
  /* 1.0.13.3.01-tól a futam drafttal indul: mindig az első (sima) lapot választjuk */
  await p.evaluate(()=>{for(let k=0;k<20&&portyaDraftFut();k++)document.querySelector('#portyaBody [data-ptylap="0"]').click();});
  await p.evaluate(()=>{const b=document.getElementById("ptyArcKihagy");if(b)b.click();});   /* 1.0.13.3.06-tól: az arculat-lépés */
  await p.waitForTimeout(1500);
  /* 1.0.13.3.02-től az út egy térkép: 5 sor + boss (A Betonfal vagy A Fekete Pók) */
  const f=await p.evaluate(()=>({hit:S.futam.hit,n:S.futam.terkep.sorok.length+1,R:PORTYA_SOROK,boss:S.futam.terkep.boss.t,bossNev:portyaEllNev(S.futam.terkep.boss),
    kezdo:slots.filter(s=>s&&s.player).length,cserek:Object.values(BENCH).filter(Boolean).length,
    karrierKepernyo:["scScout","scHub","scWindow","scDraft","scModeSelect","scSim"].filter(id=>{const e=document.getElementById(id);return e&&!e.classList.contains("hide");}),
    scP:!document.getElementById("scPortya").classList.contains("hide"),idx:S.idx}));
  ok(f.hit===10&&f.n===f.R+1&&f.boss==="boss"&&f.kezdo===11&&f.cserek>=5,"2. 10 Hit, a térkép 8 sor + boss (1.0.13.5.01-től), 11 kezdő + cserék",f);
  /* 1.0.13.3.08-tól az 1. emelet bossa három közül jön (Lisszabon, Csoda, Fekete Pók) */
  ok(/^(A Lisszaboni Oroszlánok|A Csoda|A Fekete Pók) - .+ \d{4}\/\d{2}$/.test(f.bossNev),"2. a boss neve: „becenév - klub idény\" (az 1. emelet bossai közül)",f.bossNev);
  ok(f.scP&&f.karrierKepernyo.length===0,"2. csak a Portya-képernyő látszik",f.karrierKepernyo);

  /* --- 3. egy valódi meccs --- */
  /* a térképen: az első sor egy (kiemelt) meccs-csomópontja, „Ide megyek", aztán „Irány a meccs" */
  await p.evaluate(()=>document.querySelector("#portyaBody .ptyTN.elr").click());await p.waitForTimeout(200);
  await p.evaluate(()=>document.getElementById("ptyLepBtn").click());await p.waitForTimeout(300);
  f.nevek=[await p.evaluate(()=>portyaEllNev(portyaNode()))];
  const ms0=await p.evaluate(()=>({id:mMeccsId(),msDone:Object.keys((msState().done)||{}).length}));
  await p.evaluate(()=>document.getElementById("ptyMeccsBtn").click());await p.waitForTimeout(600);
  const kl=await p.evaluate(()=>({kick:document.getElementById("kickBtn").textContent,auto:document.getElementById("autoBtn").classList.contains("hide")}));
  ok(kl.kick.indexOf(f.nevek[0])>=0&&kl.auto,"3. a kezdőrúgás felirata az ellenfél, a „Szezon végigjátszása\" rejtve",kl);
  await p.evaluate(()=>{matchSpeedTickMs=()=>20;document.getElementById("kickBtn").click();});
  let vissza=false;
  for(let i=0;i<150;i++){await p.waitForTimeout(400);
    const r=await p.evaluate(()=>({pl:S.playing,scP:!document.getElementById("scPortya").classList.contains("hide")}));
    if(r.scP&&!r.pl){vissza=true;break;}
    /* 1.0.13.3.04-től a félidőben az öltözői beszéd vár döntésre */
    if(r.pl){await p.evaluate(()=>{const b=document.querySelector('#ptyFelido [data-ptyfel="terv"]');if(b)b.click();});continue;}
    /* a jutalom-képesség: az első jelölt; az ablakok: a továbblépő gomb */
    await p.evaluate(()=>{
      const w=document.getElementById("skillAssignWrap"),sc=document.getElementById("scSkill");
      if(sc&&!sc.classList.contains("hide")&&w&&!w.classList.contains("hide")){const e=[...w.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent&&!e.disabled);if(e){e.click();return;}}
      const ov=[...document.querySelectorAll('[role="dialog"],.modal,[id$="Modal"],#chPop')].filter(e=>!e.classList.contains("hide")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0);
      for(const o of ov){const B=[...o.querySelectorAll("button")].filter(x=>x.offsetParent&&!x.disabled&&!/ne mutass|🔕/i.test(x.textContent));
        if(B.length){(B.find(x=>/Rendben|Tovább|Szuper|Kész|Megkaptam|Értem|Bezár/i.test(x.textContent))||B[B.length-1]).click();return;}}});}
  /* győzelem után a jutalom-választó jön: kihagyjuk, hogy a térkép látsszon */
  await p.evaluate(()=>{ptyExtraKihagy();const s=document.getElementById("ptyJutSkip");if(s)s.click();});await p.waitForTimeout(300);   /* 1.0.13.6.00-tól előbb a plusz jutalom */
  const m1=await p.evaluate(()=>({F:{hit:S.futam.hit,erme:S.futam.erme,poz:S.futam.poz,fazis:S.futam.fazis,meccs:S.futam.stat.meccs,u:S.futam.utolso},idx:S.idx,
    bajnoki:(S.fixtures||[]).filter(x=>x&&x.res).length,id:mMeccsId(),msDone:Object.keys((msState().done)||{}).length,
    csip:(document.querySelector(".ptyTN.most small")||{}).textContent}));
  ok(vissza,"3. a meccs utáni lánc visszaér a Portya-képernyőre");
  ok(m1.F.meccs===1&&m1.idx===0&&m1.bajnoki===0,"3. az eredmény a futamba könyvelődik, a bajnoki forduló nem lép",m1);
  {const U=m1.F.u,var_hit=U.gf>U.ga?0:U.gf===U.ga?1:2;
   ok(m1.F.hit===10-var_hit&&m1.F.poz.sor===0&&m1.F.fazis==="terkep","3. Hit a szabály szerint (győzelem 0, döntetlen −1, vereség −2), vissza a térképre",{U,hit:m1.F.hit,poz:m1.F.poz});
   ok(m1.csip===U.gf+":"+U.ga,"3. a bejárt csomóponton az eredmény",m1.csip);}
  ok(m1.msDone===ms0.msDone,"3. a karrier mérföldkövei nem gyűlnek a Portyában",{elotte:ms0.msDone,utana:m1.msDone});

  /* --- 4. újratöltés: a csempe „Folytatás", ugyanott folytatódik --- */
  await p.evaluate(()=>goHomeScreen());await p.waitForLoadState("load");await p.waitForTimeout(2200);
  const cs2=await p.evaluate(()=>({go:document.querySelector("#heWayPortya .heGo").textContent,ctx:_portyaCtx}));
  ok(cs2.go==="Folytatás →"&&!cs2.ctx,"4. haza: a csempe „Folytatás →\", a kontextus már nem a Portyáé",cs2);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const m2=await p.evaluate(()=>({F:{hit:S.futam.hit,erme:S.futam.erme,poz:S.futam.poz,meccs:S.futam.stat.meccs},scP:!document.getElementById("scPortya").classList.contains("hide"),
    meccsBtn:document.querySelectorAll("#portyaBody .ptyTN.elr").length>0}));
  ok(m2.scP&&m2.meccsBtn&&JSON.stringify(m2.F)===JSON.stringify({hit:m1.F.hit,erme:m1.F.erme,poz:m1.F.poz,meccs:m1.F.meccs}),"4. a futam pontosan ugyanott folytatódik (a térképen)",m2);

  /* --- 5. a karrier-mentés érintetlen --- */
  const karrier1=await p.evaluate(()=>localStorage.getItem("30-0-save-v1"));
  ok(karrier1===karrier0,"5. az egyjátékos karrier mentése bájtra érintetlen",{hossz0:karrier0.length,hossz1:karrier1&&karrier1.length});

  /* --- 6. a boss-visszavágó, a győzelem, a bukás --- */
  const g=await p.evaluate(()=>{
    const F=S.futam;ptyKovMeccs();const id2=mMeccsId();const B=ptyVegsohoz();   /* 1.0.13.3.08-tól három emelet: a végső bossig */
    portyaEredmeny(1,1);const vv={i:F.poz.sor,n:F.terkep.sorok.length,boss:B&&B.t,all:F.allapot,vv:F.utolso.visszavago,hit:F.hit};
    portyaEredmeny(3,0);portyaKepernyo();
    return {vv,id2,all:F.allapot,uj:!!document.getElementById("ptyUjBtn"),haza:!!document.getElementById("ptyHazaBtn"),
      txt:document.getElementById("portyaBody").innerText.replace(/\s+/g," ").slice(0,160)};});
  ok(g.id2!==ms0.id&&/\|f\d+\.\d-\d\.0$/.test(g.id2),"3. a meccsazonosító csomópontonként más",{elso:ms0.id,masodik:g.id2});
  ok(g.vv.i===g.vv.n+1&&g.vv.boss==="boss"&&g.vv.all==="fut"&&g.vv.vv===true,"6. boss elleni döntetlen: visszavágó, nincs léptetés",g.vv);
  ok(g.all==="gyozelem"&&g.uj&&g.haza,"6. a boss legyőzése: győzelem, vége-képernyő",g);
  await p.evaluate(()=>document.getElementById("ptyUjBtn").click());await p.waitForTimeout(1500);
  const u0=await p.evaluate(()=>S.futam.allapot);
  /* 1.0.13.3.04-től a draft előtt a haditerv jön: az alapbeállítással tovább */
  await p.evaluate(()=>{const b=document.getElementById("ptyTervKesz");if(b)b.click();});await p.waitForTimeout(400);
  await p.evaluate(()=>{for(let k=0;k<20&&portyaDraftFut();k++)document.querySelector('#portyaBody [data-ptylap="0"]').click();});
  await p.evaluate(()=>{const b=document.getElementById("ptyArcKihagy");if(b)b.click();});   /* 1.0.13.3.06-tól: az arculat-lépés */
  await p.waitForTimeout(800);
  const u=await p.evaluate(()=>({hit:S.futam.hit,i:S.futam.poz.sor,all:S.futam.allapot,meccs:S.futam.stat.meccs}));
  ok(u0==="terv"&&u.hit===10&&u.i===-1&&u.all==="fut"&&u.meccs===0,"6. az „Új portya\" tiszta futamot indít (drafttal)",{u0,u});
  const bu=await p.evaluate(()=>{const F=S.futam;ptyKovMeccs();F.hit=2;F.kegyelem=0;portyaEredmeny(0,1);portyaKepernyo();
    return {all:F.allapot,hit:F.hit,uj:!!document.getElementById("ptyUjBtn")};});
  ok(bu.all==="bukas"&&bu.hit===0&&bu.uj,"6. 0 Hit: bukás, vége-képernyő",bu);
  const karrier2=await p.evaluate(()=>localStorage.getItem("30-0-save-v1"));
  ok(karrier2===karrier0,"5. a karrier-mentés a futamok után is érintetlen");

  ok(errs.length===0,"7. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
