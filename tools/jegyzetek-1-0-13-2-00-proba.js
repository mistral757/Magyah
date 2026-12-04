/* ⤵️🏆🪁 1.0.13.2.00 — HÁROM JEGYZET
   KIMONDOTT KÉRÉS (🐞 jmx7wkml64zse): „Menetrend és tabella megnyitásánál nincs megvsinálva, hogy amíg fent fut az
     animáció, addig lejjebb csússzon az ablak és utána vissza fel."
   KIMONDOTT KÉRÉS (🐞 jmx986qbb2t4q): „Bajnoki győzelem után hiányzik a győzelmi animáció, ugyanaz kellene kb. Mint a
     kupagyőztesnél."
   KIMONDOTT KÉRÉS (🐞 jmx7wozyidor2): „Az ellenfél is tudjon szabadrúgásból vagy szögletből gólt szerezni. Legyen erre
     animáció."
   Amit mér:
     1. a felső jelenetsáv alatt minden saját rétegű ablak (menetrend-tabella, akadémia, meccserő, talizmán, láda)
        kártyájának teteje a sáv alatt van; a sáv eltűnése után az ablak visszacsúszik;
     2. a bajnoki cím: előbb az ünneplés (a kupáéval azonos jelenetsor, „bajnoki cím", BAJNOKOK!, hősök, a divízió
        neve), az átugrás után a bajnokavatás trófea-képernyője; végigjátszásban csak a képernyő;
     3. valódi meccseken a kapott gólok egy része szögletből / szabadrúgásból születik (a sor kimondja), a lejátszó
        a megfelelő fajtát olvassa ki, és a 3D jelenet az ellenfél játékosaival a szöglet- / szabadrúgás-jelenet;
     4. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9741);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
const KEP=process.env.KEP||"";
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,900):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.JSAV_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evaKamMod30_0","uj");window.KUPAUNNEP_TESZT=true;}catch(e){}});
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
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));S.kut=null;window.saveGame=()=>{};
    try{_chPopQ.length=0;_chPopOn=false;}catch(e){}try{renderHub();}catch(e){}});


  /* ---------- 1. a jelenetsáv és a saját rétegű ablakok ---------- */
  const r1=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const out=[];
    document.body.classList.add("inHubMenu");
    for(const [id,m] of [["scheduleViewBtn","scheduleModal"],["hubAcademyBtn","acadModal"],["hubMeccseroBtn","cspModal"],["hubTalBtn","talModal"],["hubLadaBtn","ladaModal"]]){
      try{Object.keys(_jsavUtolso).forEach(k=>delete _jsavUtolso[k]);}catch(e){}
      const b=document.getElementById(id);if(!b){out.push({id,nincs:1});continue;}
      b.click();await w(700);
      const js=document.getElementById("jsav"),jh=js?js.getBoundingClientRect().bottom:0;
      const M=document.getElementById(m),card=M&&M.querySelector(":scope>.card");
      const top=card?card.getBoundingClientRect().top:-1;
      try{jsavZar();}catch(e){}await w(700);
      const top2=card?card.getBoundingClientRect().top:-1;
      out.push({m,jh:Math.round(jh),top:Math.round(top),utana:Math.round(top2),lathato:M&&!M.classList.contains("hide")});
      M&&M.classList.add("hide");await w(150);}
    return out;});
  ok(r1.length===5&&r1.every(x=>x.jh>100&&x.top>=x.jh&&x.utana<=40&&x.lathato),"1. a sáv alatt kezdődnek az ablakok (menetrend, akadémia, meccserő, talizmán, láda), utána visszacsúsznak",r1);

  /* ---------- 2. a bajnoki ünneplés ---------- */
  const r2=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    document.querySelectorAll("#trophyModal,.trophyModal").forEach(e=>e.remove&&e.classList.add("hide"));
    S.scorers={[slots[9].player.n]:17};S.mvps={[slots[8].player.n]:9};S.assists={[slots[7].player.n]:11};
    showChampionScreen("A cím a 27. fordulóban dőlt el.",null,null);await w(600);
    const ku=document.getElementById("kupaUnnep");o.unnep=!!ku;
    if(ku){o.kick=ku.querySelector(".kuKicker").textContent;o.cim=ku.querySelector(".kuCim").textContent;o.fel=ku.querySelector("#kuFelirat").textContent;
      o.lab=ku.getAttribute("aria-label");
      o.akt=(_kuFut&&_kuFut.akt||[]).length;o.hos=(_kuFut&&_kuFut.A.hosok||[]).map(h=>h.cim);o.szint=_kuFut&&_kuFut.A.szint;
      await w(5600);o.fel2=ku.querySelector("#kuFelirat").textContent;
      ku.querySelector("#kuSkip").click();await w(1100);}
    const tr=[...document.querySelectorAll("div")].find(d=>d.offsetParent&&/BAJNOKOK!/.test(d.textContent)&&/champ-LEAGUE/.test(d.className||""));
    o.trofea=!!tr||!![...document.querySelectorAll(".champ-LEAGUE")].find(d=>d.offsetParent||getComputedStyle(d).display!=="none");
    o.kuEltunt=!document.getElementById("kupaUnnep");
    /* bezár */
    [...document.querySelectorAll("button")].filter(b=>b.offsetParent&&/Tovább|Szuper|Bezár/.test(b.textContent)).slice(0,1).forEach(b=>b.click());await w(400);
    /* végigjátszásban: nincs ünneplés */
    S.auto=true;showChampionScreen("x",null,null);await w(400);o.autoUnnep=!!document.getElementById("kupaUnnep");S.auto=false;
    [...document.querySelectorAll("button")].filter(b=>b.offsetParent&&/Tovább|Szuper|Bezár/.test(b.textContent)).slice(0,1).forEach(b=>b.click());await w(300);
    return o;});
  ok(r2.unnep&&/bajnoki cím/.test(r2.kick)&&/BAJNOKOK!/.test(r2.fel)&&r2.akt>=8&&r2.hos.length>=3&&r2.lab==="Bajnoki ünneplés",
     "2a. a bajnoki cím után a kupáéval azonos ünneplés indul (bajnoki cím · BAJNOKOK! · hősök)",r2);
  ok(r2.kuEltunt&&r2.trofea&&!r2.autoUnnep,"2b. az átugrás után a bajnokavatás képernyője; végigjátszásban nincs ünneplés",r2);

  /* ---------- 3. az ellenfél pontrúgás-góljai, valódi meccseken ---------- */
  const r3=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const L=[];
    const _al=addLine;addLine=function(h,c){if(/oppgoal/.test(c||""))L.push(String(h));return _al.apply(this,arguments);};
    window.saveGame=()=>{};
    try{S.auto=true;matchSpeed=20;const cel=Math.min(30,(S.idx||0)+14);playMatch();
      for(let i=0;i<1500&&S.idx<cel;i++)await w(60);S.auto=false;await w(1500);}finally{addLine=_al;S.auto=false;}
    const alt=L.map(h=>{const tx=h.replace(/<[^>]+>/g,"");let a=null;for(const [re,x] of MEV_GOL_ALT)if(re.test(tx)){a=x;break;}return a;});
    return {n:L.length,szog:alt.filter(a=>a==="szogletfej").length,szab:alt.filter(a=>a==="szabadrugas").length,minta:L.filter(h=>/szöglet|szabadrúgás/.test(h)).slice(0,3)};});
  ok(r3.n>=15&&r3.szog>=1&&r3.szog+r3.szab<=r3.n*.45,"3a. valódi meccseken a kapott gólok egy része szögletből / szabadrúgásból (a sor kimondja, a lejátszó kiolvassa)",r3);
  const r3b=await p.evaluate(()=>{const o={};const on=`${evaEllenfelNev()} csatára`;
    for(const alt of ["szogletfej","szabadrugas"]){const ev={t:"golKapott",side:"them",p:on,min:55,seq:7,alt};
      const sk=evaSkillSablon(ev)||evaAltSablon(ev)||EVA_TIPUS_SABLON[ev.t];const c=evaKontextus(ev);
      const F=kamKimenetel(kamForgatokonyv(c,ev,sk),c,ev,sk);
      o[alt]={sk,arch:F.arch,kim:F.kim,halo:!!F.halo,loKitOk:JSON.stringify(c.loKit)!==JSON.stringify(kitForNow()),fejes:F.hang.some(h=>h[1]==="aErintes"),kamOn:kamAktiv(ev)};}
    return o;});
  ok(r3b.szogletfej.arch==="szoglet"&&r3b.szogletfej.kim==="gol"&&r3b.szogletfej.halo&&r3b.szogletfej.loKitOk&&r3b.szogletfej.kamOn
     &&r3b.szabadrugas.arch==="szabad"&&r3b.szabadrugas.halo&&r3b.szabadrugas.loKitOk,"3b. a 3D jelenet: szöglet-felvezetés fejessel, ill. szabadrúgás — az ellenfél mezében, gól",r3b);

  if(KEP){fs.mkdirSync(KEP,{recursive:true});
    const on=await p.evaluate(()=>`${evaEllenfelNev()} csatára`);
    for(const [nev,alt,tt] of [["ok-szoglet","szogletfej",[900,1500,2100,2700]],["ok-szabad","szabadrugas",[900,1500,2100,2700]]]){
      await p.evaluate(([on,alt])=>{try{_chPopQ.length=0;chPopClose();}catch(e){}document.querySelectorAll("#chPop").forEach(e=>e.classList.add("hide"));evaIdoSzorzo=1;mevKezd({});_mev.keret=8;_mev.anim=true;const ev={t:"golKapott",side:"them",p:on,min:55,seq:7,alt};_mev.lista.push(ev);evaKer(ev);},[on,alt]);
      let el=0;for(const t of tt){await p.waitForTimeout(t-el);el=t;await p.screenshot({path:path.join(KEP,`${nev}-${t}.png`),clip:{x:0,y:190,width:375,height:360}});}
      await p.evaluate(()=>{try{evaLezar();}catch(e){}try{mevVege();}catch(e){}});await p.waitForTimeout(400);}
    await p.evaluate(()=>{S.mvps={[slots[8].player.n]:9};showChampionScreen("x",null,null);});
    for(const t of [1500,7000,12000])await p.screenshot({path:path.join(KEP,`bajnok-${t}.png`)}),await p.waitForTimeout(t===1500?5500:5000);}

  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
