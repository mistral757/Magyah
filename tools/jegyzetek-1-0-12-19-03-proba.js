/* 🧭🎓💰 1.0.12.19.03 — HÁROM ÚJ JEGYZET
   KIMONDOTT KÉRÉS (🐞 jmx28m5wzzux): „Továbblépett a tanítás anélkül, hogy minden feltétel teljesült volna benne (3.
     Leckénél még nem teljesült, hogy érjem el a az első rövid átigazolási időszakot, de továbblépett."
   KIMONDOTT KÉRÉS (🐞 jmx2carhx8925): „Átigazolási időszakos tanítás. Nem jó. Be kéne vigyen az egyes átigazolási típusok
     mögé, kipróbálni egy licitet, stb. (ingyenesen, a próbálkozások elhasználása nélkül). Majd pedig amikor az eladást
     ecseteli, akkor a példa játékosnál ne engedje a gyors eladást, hanem lehessen piacra, eladásra kínálni a példa
     játékost, függetlenul a percek számától, jelezve, hogy más játékos esetében kelleni fog az 500p. És végül az
     átigazolási időszak lezárására nem kell odavigyen."
   KIMONDOTT KÉRÉS (🐞 jmx2cyijq1dq8): „Scout és ügynökség fejlesztés aránytalanul drágább minden másnál. Jelentősen
     megvehetőbbé kell tenni őket főleg 1-2. szezonban"
   Amit mér:
     1. „A csapat lelke" szakasz 6 feladatából 5 kész, de az első átigazolási időszak (kötelező) nem → nem lép tovább;
        amikor az is kész, továbblép; a kötelező feladat a kártyán jelölve;
     2. a piac-lecke alatt a próba-vásárlás: a poszt-választás nem kérdez és nem költ felderítést, a próba-tárgyalás
        után a büdzsé, a keret, a kísérletek és a kihívás-zsetonok változatlanok, igazolás nem jön létre;
     3. az eladásnál a lecke alatt a gyors eladás zárva, a 0 perces példa piacra tehető (a gomb alatt az 500 perces
        szabály); a lecke nélkül a percek újra kellenek;
     4. a lecke egyetlen lépése sem mutat a lezárás gombjára;
     5. az 1. idényben a scout- és az ügynökség-fejlesztés a büdzsé legfeljebb 20%-a; az ügynökség a scout-ár
        1,5-szerese; az idényszorzó 0,4 / 0,5 / 0,75;
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah",PORT=9693;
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.JSAV_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","kezdo");}catch(e){}});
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
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));window.saveGame=()=>{};});
  /* 1. kötelező feladat */
  const r1=await p.evaluate(()=>{
    S.kut={v:1,sz:KUT_SZAKASZ.findIndex(x=>x.id==="lelek"),kesz:{},nyit:{},uj:[],lecke:{}};
    Object.keys(KUT_FUNKCIO).forEach(f=>S.kut.nyit[f]=1);
    const sz=KUT_SZAKASZ[S.kut.sz];const _most=kutMost;
    try{
      window.kutMost=()=>6;
      sz.fel.filter(f=>f.id!=="piac").forEach(f=>S.kut.kesz[sz.id+":"+f.id]=1);
      const _all=kutAllapotOk;window.kutAllapotOk=k=>k==="piac"?false:_all(k);
      kutErtekel();const marad=KUT_SZAKASZ[S.kut.sz].id;
      renderHub();const kotJel=!!document.querySelector(".kutKot");
      S.kut.kesz[sz.id+":piac"]=1;kutErtekel();const tovabb=KUT_SZAKASZ[S.kut.sz].id;
      window.kutAllapotOk=_all;
      const kot=KUT_SZAKASZ.flatMap(z=>z.fel.filter(f=>f.kot).map(f=>z.id+":"+f.id));
      return {marad,tovabb,kotJel,kot};}finally{window.kutMost=_most;}});
  ok(r1.marad==="lelek"&&r1.tovabb!=="lelek"&&r1.kot.includes("lelek:piac"),"1. az első átigazolási időszak nélkül a szakasz nem lép tovább, vele igen",r1);
  /* 2–3. a próba a valódi ablakban */
  await p.evaluate(()=>{S.kut=null;try{scoutClassicDiscover("hattrick");}catch(e){}S.idx=8;$("scSim").classList.add("hide");twOpenCheckpointWindow(8,()=>{});});
  await p.waitForTimeout(1500);
  await p.evaluate(()=>{const m=document.getElementById("mgmtOk");if(m&&m.offsetParent)m.click();document.querySelectorAll("#chPop").forEach(e=>e.classList.add("hide"));});
  const r2=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    S.kut={v:1,sz:3,kesz:{},nyit:{},uj:[],lecke:{}};Object.keys(KUT_FUNKCIO).forEach(f=>S.kut.nyit[f]=1);
    kutLeckeIndit("piac");await w(200);o.proba=kutPiacProba();
    const elotte={bud:S.transferBudget,keret:fullCareerRoster().length,left:(S.twWindow&&JSON.stringify(S.twWindow)),boost:S.chDealBoost||0,malus:S.chDealMalus||0};
    $("hubBuyBtn").click();await w(500);
    o.jel=!!document.querySelector("#twBody .kutProbaJel");
    const pb=document.querySelector("#twBody .palGrid .palBtn:not([disabled])");pb.click();await w(400);
    o.kerdes=!$("hubTacticConfirmModal").classList.contains("hide");
    const h=document.querySelector("#twBody .candHead");o.jelolt=!!h;h.click();await w(200);
    document.querySelector("#twBody .candDet:not(.hide) .btn-y.candBtn").click();await w(200);
    o.probaGomb=!!document.querySelector("#twActions [data-proba-targy]");
    o.elesGomb=[...document.querySelectorAll("#twActions button")].some(b=>/Tárgyalás megkezdése/.test(b.textContent));
    document.querySelector("#twActions [data-proba-targy]").click();await w(1500);
    o.eredmeny=(document.querySelector("#twBody [data-proba-eredmeny]")||{}).dataset;
    o.eredmeny=o.eredmeny&&o.eredmeny.probaEredmeny;
    const utana={bud:S.transferBudget,keret:fullCareerRoster().length,left:(S.twWindow&&JSON.stringify(S.twWindow)),boost:S.chDealBoost||0,malus:S.chDealMalus||0};
    o.valtozatlan=JSON.stringify(elotte)===JSON.stringify(utana);o.elotte=elotte.keret+"/"+elotte.bud;o.utana=utana.keret+"/"+utana.bud;
    [...document.querySelectorAll("#twActions button")].find(b=>/Vissza a HUB/.test(b.textContent)).click();await w(500);
    o.hubon=!$("scHub").classList.contains("hide");
    /* 3. eladás */
    try{hubMenuExit();}catch(e){}
    const p0=fullCareerRoster().find(x=>!x.family&&!kolcsonVan(x.n)&&careerMinutesOf(x.n)<saleMinPerc());
    o.pelda=p0?p0.n:null;
    if(p0){
      o.blokkLeckeben=saleListBlock(p0);
      const loc=hubRosterEntries().find(x=>x.p&&x.p.n===p0.n);plSheetRender(loc);await w(200);
      const sb=document.querySelector('#plSheetBody [data-kut="elad"]');o.gyorsZar=/zárva/.test(sb.textContent);
      const mb=document.querySelector('#plSheetBody [data-kut="piacra"]');o.piacraSzoveg=mb.textContent;
      o.szabaly=/500|lejátszott perc/.test(document.querySelector("#plSheetBody").textContent);
      const b0=S.transferBudget;sb.click();await w(200);o.gyorsNemAdta=S.transferBudget===b0&&fullCareerRoster().some(x=>x.n===p0.n);
      try{plSheetClose();}catch(e){}
      kutLeckeZar();await w(100);
      o.blokkUtana=saleListBlock(p0);}
    return o;});
  ok(r2.proba&&r2.jel&&!r2.kerdes&&r2.jelolt&&r2.probaGomb&&!r2.elesGomb&&!!r2.eredmeny&&r2.valtozatlan&&r2.hubon,
     "2. a lecke próba-vásárlása: nem kérdez, nem költ, a tárgyalás után minden változatlan, igazolás nincs, vissza a HUB-ra",r2);
  ok(r2.pelda&&r2.blokkLeckeben===null&&r2.gyorsZar&&r2.gyorsNemAdta&&/várd ki/.test(r2.piacraSzoveg)&&r2.szabaly&&r2.blokkUtana&&r2.blokkUtana.kind==="minutes",
     "3. a leckében a gyors eladás zárva, a 0 perces példa piacra tehető (kiírva az 500 perc); lecke nélkül a percek kellenek",r2);
  /* 4. nincs lezárás-lépés */
  const r4=await p.evaluate(()=>KUT_LECKE.piac.l.filter(st=>st.el==="hubNextSeasonBtn"||/hubNextSeasonBtn/.test(String(st.sel||""))).length);
  ok(r4===0,"4. a piac-lecke nem visz a lezárás gombjához",r4);
  /* 5. árak */
  const r5=await p.evaluate(()=>{const o={};const sn0=S.seasonNumber;
    S.seasonNumber=1;o.bud=S.transferBudget;o.scout=scoutUpgradePriceNow();o.agency=agencyUpgradePrice();
    const nyers=n=>{S.seasonNumber=n;return scoutUpgradePrice(3);};
    o.s=[1,2,3,4].map(nyers);o.disc=[1,2,3,4].map(n=>{S.seasonNumber=n;return boostEarlyDisc();});
    S.seasonNumber=4;o.ag4=agencyUpgradePrice();o.sc4ag=scoutUpgradePrice(agencyStars());
    S.seasonNumber=sn0;return o;});
  const ar=(i)=>r5.s[i]/(1-r5.disc[i]);
  ok(r5.scout<=0.2*r5.bud&&r5.agency<=0.2*r5.bud,"5a. az 1. idényben a scout és az ügynökség a büdzsé legfeljebb 20%-a",r5);
  ok(Math.abs(ar(0)/ar(3)-0.4)<0.06&&Math.abs(ar(1)/ar(3)-0.5)<0.06&&Math.abs(ar(2)/ar(3)-0.75)<0.06,"5b. az idényszorzó 0,4 / 0,5 / 0,75 (a kezdő kedvezmény mellé)",r5.s);
  ok(Math.abs(r5.ag4/(1.5*r5.sc4ag)-1)<0.05,"5c. az ügynökség a scout-ár 1,5-szerese",{ag:r5.ag4,sc:r5.sc4ag});
  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
