/* 💰 A FEJLESZTÉSEK ÁRA: BÜDZSÉHEZ MÉRVE, KEZDŐ KEDVEZMÉNNYEL (3.9.135).

   KIMONDOTT KÉRÉS: „A felállás módosítás is scalelődjön árban, akárcsak a
   pozíció tanulás. És a stáb bővítés is, a scout erősítés, az átigazolási
   ügynökség fejlesztés. Mindenen legyen ott az 50 és 33% kedvezmény 1. és
   2. szezonban, mint a boostokon."

   Amit mér:
     1. a referencia-büdzsénél (10 000 pont), a 3. idényben a régi fix árak
        BETŰRE megmaradnak (felállás 5000, stáb 10 000·1,75ⁿ, scout görbe,
        ügynökség ×2);
     2. a referencia ALATT arányos (fele büdzsé → fele ár); FÖLÖTTE a gyöke
        szerint nő (3.9.151): négyszeres büdzsé → kétszeres, százszoros →
        tízszeres ár — a régi tizede. A poszt-tanulás (a büdzsé RÉSZE)
        továbbra is arányos. A keretbővítés is ezen a kapun megy;
     3. az 1. idényben −50%, a 2.-ban −33%, a 3.-tól teljes ár — mind az
        ötnél (a poszt-tanulás is);
     4. az idei első felállásváltás továbbra is ingyenes;
     5. a képernyők kiírják a kedvezményt (és a 3. idényben nem);
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah", PORT=9135;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const TYPES={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",
  ".woff2":"font/woff2",".png":"image/png",".ico":"image/x-icon",".webmanifest":"application/manifest+json"};
const srv=http.createServer((req,rp)=>{
  let f=decodeURIComponent(req.url.split("?")[0]); if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);
  if(!abs.startsWith(ROOT)||!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",TYPES[path.extname(abs)]||"application/octet-stream");
  fs.createReadStream(abs).pipe(rp);});
let hiba=0;
const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d):""));if(!c)hiba++;};
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();
  const errs=[];p.on("pageerror",e=>errs.push(String(e)));
  p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});
  await p.waitForTimeout(1200);
  await p.waitForFunction(()=>typeof coachSlotPrice==="function",null,{timeout:15000});

  const t=await p.evaluate(()=>{
    const ki={};
    gameMode="career";
    enterCareerSetupFromHome(true);
    beginNewGame();
    const sq=SQUADS.filter(x=>!x.wc&&x.players&&x.players.length>=18)[0];
    showChemistry=()=>{};
    S.pyr=null;S.idx=0;
    pyrPickSq={club:"draft",season:"",players:sq.players.slice(0,15)};
    pyrPickFromDraft=true;pyrPickDiv=null;pyrPendingSpeed=pyrWantedSpeed;
    renderPyrDivPick();pyrConfirmDiv();
    if(!careerPool)careerPool=initCareerPlayerPool({stars:2.5});
    slots.forEach((sl,i)=>{
      if(sl.player)return;
      const src=sq.players[i%sq.players.length];
      const pl={n:src.n,ovr:src.ovr,pos:(src.pos||[sl.pos]).slice(),age:26};
      sl.player=pl;sl.fit=fitFor(pl,sl);});
    if(captainIdx<0)captainIdx=0;if(!coach)coach=COACHES[0];
    phase="season";
    if(!scout)scout={name:"Teszt",stars:3.5};
    scout.stars=3.5;
    S.boostDiscount=0;
    let B=10000;
    const _cbs=clubBudgetScale;
    clubBudgetScale=()=>B;
    const pl=slots.find(s=>s.player).player,ent=careerPool[pl.n]||(careerPool[pl.n]={n:pl.n,pos:pl.pos.slice(),age:26,startRating:pl.ovr,peak:pl.ovr});
    if(!ent.attrs)initPlayerAttrs(ent);
    const arak=()=>{
      S.formationChangesThisSeason=1;
      const o={form:formationChangeCost(),stab3:coachSlotPrice(3),stab5:coachSlotPrice(5),
        scout:scoutUpgradePrice(3.5),agency:agencyUpgradePrice(),pos:posLearnCost(ent),
        agencyVart:(()=>{const v=scoutUpgradePrice(agencyStars())*AGENCY_SCOUT_ARANY,l=v>=10000?500:v>=2000?100:10;return Math.round(v/l)*l;})(),   /* 💰 1.0.12.19.03 — 2× → 1,5× */
        roster:rosterExpandPrice(30)};
      S.formationChangesThisSeason=0;o.formIngyen=formationChangeCost();
      return o;};
    /* régi (fix) árak a referenciánál */
    const regiScout=(()=>{const st=3.5,bb=Math.log(20)/8,a=5000/Math.exp(bb);
      /* 💰 1.0.12.19.03 (🐞 jmx2cyijq1dq8) — a 3. idényben a scout-ár idényszorzója 0,75 */
      return Math.round(a*Math.exp(bb*st)*(1+0.28*Math.exp(-Math.pow((st-4.5)/2.4,2)))*SCOUT_PRICE_MULT*SCOUT_IDENY_SZORZO[2]/100)*100;})();   /* 50 000 alatt 100-ra kerekít */
    ki.regi={form:FORMATION_CHANGE_COST,stab3:10000,stab5:Math.round(10000*1.75*1.75),scout:regiScout,
      roster:Math.round((20000+10000)*ROSTER_EXPAND_PRICE_MULT/500)*500};
    S.seasonNumber=3;
    ki.ref=arak();
    B=20000;ki.dupla=arak();
    B=40000;ki.negy=arak();
    B=1000000;ki.szaz=arak();
    B=5000;ki.fel=arak();
    B=10000;
    S.seasonNumber=1;ki.sz1=arak();
    S.seasonNumber=2;ki.sz2=arak();

    /* ---- a képernyők ---- */
    const kep=()=>{
      const o={};
      try{S.formationChangesThisSeason=1;renderFormationPicker();
        o.form=/−\d+% \(\d\. idény\)/.test(document.getElementById("hubFormationHint").innerHTML);}catch(e){o.form="hiba: "+e.message;}
      try{renderScoutUpgradePanel();o.scout=/−\d+% \(\d\. idény\)/.test(document.getElementById("twBody").innerHTML);}catch(e){o.scout="hiba: "+e.message;}
      try{renderAgencyUpgradePanel();o.agency=/−\d+% \(\d\. idény\)/.test(document.getElementById("twBody").innerHTML);}catch(e){o.agency="hiba: "+e.message;}
      S.formationChangesThisSeason=0;
      return o;};
    S.seasonNumber=1;ki.kep1=kep();
    S.seasonNumber=3;ki.kep3=kep();
    clubBudgetScale=_cbs;
    return ki;});

  /* 3.9.248: a felállásváltás ingyenes és korlátlan — az ár-skálázásból kikerült */
  ok([t.ref,t.dupla,t.szaz,t.sz1].every(o=>o.form===0&&o.formIngyen===0),"a felállásváltás minden büdzsénél és idényben ingyenes (3.9.248)",t.ref.form);
  const k=["stab3","stab5","scout"];
  console.log("\n— 1. A REFERENCIÁN A RÉGI ÁR —");
  /* 1% tűrés: az új ár 500-ra kerekít (a stáb-hely régi ára kerekítetlen volt) */
  k.forEach(x=>ok(Math.abs(t.ref[x]/t.regi[x]-1)<=0.01,`${x}: 10 000-es büdzsénél, 3. idényben a régi ár (±1% kerekítés)`,{most:t.ref[x],regi:t.regi[x]}));
  ok(t.ref.agency===t.ref.agencyVart,"az ügynökség a (saját csillagszintjén vett) scout-ár 1,5-szerese (1.0.12.19.03)",{a:t.ref.agency,vart:t.ref.agencyVart});

  /* A KEREKÍTÉS TŰRÉSE: az árak 100-ra (a stáb és a scout 500-ra) kerekítenek,
     tehát egy 3000 körüli árnál a 3% alatti arány-eltérés is kijöhet pusztán
     a kerekítésből (mérve: ref 3000 → dupla 5900, 1,967×). Az arány-tűrés
     mellé ezért egy abszolút is áll: a két kerekítés összege. */
  /* 3.9.151: az 500-ra kerekítő keretbővítésnél egy kerekítés maga 250 */
  const kozel=(a,cel,rel)=>Math.abs(a/cel-1)<rel||Math.abs(a-cel)<=250;
  console.log("\n— 2. A BÜDZSÉHEZ MÉRVE: ALATTA ARÁNYOS, FÖLÖTTE A GYÖKE —");
  k.concat(["agency","roster"]).forEach(x=>{
    ok(kozel(t.negy[x],2*t.ref[x],0.015),`${x}: négyszeres büdzsé → kétszeres ár`,{ref:t.ref[x],negy:t.negy[x]});
    ok(kozel(t.szaz[x],10*t.ref[x],0.015),`${x}: százszoros büdzsé → tízszeres ár (a régi tizede)`,{ref:t.ref[x],szaz:t.szaz[x]});
    ok(kozel(t.fel[x],0.5*t.ref[x],0.06),`${x}: fele büdzsé → fele ár`,{ref:t.ref[x],fel:t.fel[x]});});
  ok(kozel(t.dupla.pos,2*t.ref.pos,0.015)&&kozel(t.fel.pos,0.5*t.ref.pos,0.06),"pos: a poszt-tanulás a büdzsé része — arányos marad",{ref:t.ref.pos,dupla:t.dupla.pos,fel:t.fel.pos});
  ok(t.ref.roster===t.regi.roster,"keretbővítés: a referencián és a 3. idényben a régi fix ár",{most:t.ref.roster,regi:t.regi.roster});

  console.log("\n— 3. A KEZDŐ KEDVEZMÉNY —");
  /* 💰 1.0.12.19.03 (🐞 jmx2cyijq1dq8) — a scoutnál és az ügynökségnél a kezdő kedvezmény MELLÉ az idényszorzó
     (0,4 / 0,5 / 0,75): a 3. idényhez (0,75) mérve az 1. idény 0,5×0,4/0,75, a 2. 0,67×0,5/0,75 */
  const isz=x=>(x==="scout"||x==="agency")?[0.4/0.75,0.5/0.75]:[1,1];
  k.concat(["agency","pos"]).forEach(x=>{
    ok(kozel(t.sz1[x],0.5*isz(x)[0]*t.ref[x],0.06),`${x}: 1. idény −50%${isz(x)[0]<1?" × az idényszorzó":""}`,{sz1:t.sz1[x],teljes:t.ref[x]});
    ok(kozel(t.sz2[x],0.67*isz(x)[1]*t.ref[x],0.045),`${x}: 2. idény −33%${isz(x)[1]<1?" × az idényszorzó":""}`,{sz2:t.sz2[x],teljes:t.ref[x]});});

  console.log("\n— 4-5. INGYENES VÁLTÁS, KÉPERNYŐK —");
  ok(t.sz1.formIngyen===0&&t.ref.formIngyen===0,"az idei első felállásváltás ingyenes marad",{sz1:t.sz1.formIngyen,sz3:t.ref.formIngyen});
  ok(t.kep1.form===false&&t.kep1.scout===true&&t.kep1.agency===true,"az 1. idényben a képernyők kiírják a kedvezményt (a felállásváltásnál nincs mit: ingyenes)",t.kep1);
  ok(t.kep3.form===false&&t.kep3.scout===false&&t.kep3.agency===false,"a 3. idényben nincs kedvezmény-címke",t.kep3);

  ok(errs.length===0,"nincs oldalhiba",errs.slice(0,3));
  await b.close();srv.close();
  console.log(hiba?`\n✗ ${hiba} hiba`:"\n✓ minden rendben");
  process.exit(hiba?1:0);})();
