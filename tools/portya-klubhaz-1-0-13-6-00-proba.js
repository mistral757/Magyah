/* 🏛️ 1.0.13.6.00 — Portya: egyszerű HUB, csapatstílus, Klubház-megállók, taktika 99 fölött, meccsszám-arányos fejlődés
   KIMONDOTT KÉRÉS: „Legyen az egész felület sokkal egyszerűbb ebben a játékmódban. Ha átmész a HUB-ba, onnan mindent
   dobáljunk ki, ami nem érdekes ebben a játékmódban. Csak a csapategyensúly marad és a játékoslista. Menüben pedig
   ömlesztve menüpontok nélkül: taktika, csúszkák, szerepek, arculat, cserék. Plusz legyenek bevonva a csapatstílus
   szerepek is … Minden szinten legyen két kötelező megálló … taktika fejlődés itt is kinyíljon 100 fölötte Stage 2-től …
   a játékosok is viszonylag gyors tempóban fejlődjenek … Az Elite meccsek külön adjanak fejlődést. A fejlődés független
   legyen a meccsek kimenetelétől."
   Amit mér:
     1. HUB: csak a ⚖️ csapategyensúly és a játékoslista látszik; a menü egy lapos lista öt gombbal (taktika, csúszkák,
        szerepek, arculat, cserék); a vissza-gomb a Portyára visz;
     2. a draft végén a klub csapatstílusa az osztály (S.style), a szerepek zárva;
     3. győzelem után a plusz jutalom: szerep-nyitás (a legjobb jelölt kapja, a szerep él) vagy skill-pörgetés (a skill-kerék
        jön, utána vissza a ládákhoz); minden szerep nyitva → a szerepek szintje nő;
     4. a térkép emeletenként 12 sor (1.0.13.12.02-tól; előtte 10), az 5. és a 10. egyetlen 🏛️ Klubház, minden út átmegy rajta (1000 mag);
     5. Klubház: képesség (3 ajánlat, csak Portyában értelmes, egy szint nyílik) · két átigazolási esemény (csak
        játékosokról) · három draft-pörgetés (a hely a sorsé, három különböző hely, a választott az ő helyére áll);
     6. taktika-plafon: az 1. emeleten 99, a 2.-on 125, a 3.-on 150;
     7. fejlődés: győzelem és vereség után ugyanannyi; az elit meccs dupla; egy átlagos emeletnyi meccs ~egy szezonnyi;
     8. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9764);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const w=ms=>p.waitForTimeout(ms);

  /* --- 2. draft → stílus --- */
  const s2=await p.evaluate(()=>{portyaUjFutam({osztaly:"bombazok",mag:77});portyaTervKesz();
    while(portyaDraftFut()){const L=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].ref-a[0].ref)[0];portyaDraftValaszt(L[1]);}
    const F=S.futam;if(F.fazis==="arculat")portyaArculatKihagy();
    return {style:S.style&&S.style.key,szerepek:F.szerepek,roles:roleKeysForStyle(),aktiv:roleStyleActive()};});
  ok(s2.style==="bombazok"&&Array.isArray(s2.szerepek)&&s2.szerepek.length===0&&s2.roles.length===0&&!s2.aktiv,"2. a draft végén a klub csapatstílusa az osztály, a szerepek zárva",s2);

  /* --- 1. HUB --- */
  const h1=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";portyaKepernyo();document.getElementById("ptyHubBtn").click();
    const lat=id=>{const e=document.getElementById(id);return !!(e&&e.offsetParent&&getComputedStyle(e).display!=="none");};
    const o={bal:lat("specBalanceBlock"),roster:lat("hubRoster"),
      rejtett:["hubRunMeter","hubEdzoKartya","hubBudgetChip","hubRosterCap","hubIdentBanner"].filter(lat),
      vissza:document.getElementById("hubNextSeasonBtn").textContent};
    document.getElementById("hubMenuBtn").click();
    o.menu=[...document.querySelectorAll("#hubActions button")].filter(x=>x.offsetParent&&!x.classList.contains("hubBackBtn")).map(x=>x.id);
    return o;});
  ok(h1.bal&&h1.roster&&h1.rejtett.length===0&&/Portyára/.test(h1.vissza),"1. a HUB-ban csak a csapategyensúly és a játékoslista; vissza a Portyára",h1);
  ok(JSON.stringify(h1.menu)===JSON.stringify(["hubTacticsBtn","hubFormationBtn","hubPresetBtn","hubCaptainBtn","hubDialBtn","hubRolesBtn","hubIdentityBtn","hubHalftimeSubsBtn","hubEreklyeBtn"]),"1. a menü lapos: taktika, felállás, presetek, kapitány (1.0.13.13.01), csúszkák, szerepek, arculat, cserék, ereklyék (1.0.13.17.00)",h1.menu);
  await p.evaluate(()=>{try{hubMidSeasonReturn();}catch(e){}});await w(300);

  /* --- 3. plusz jutalom --- */
  const s3=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";ptyKovMeccs();portyaEredmeny(3,0);portyaKepernyo();
    const o={fazis:F.fazis,gombok:[...document.querySelectorAll("[data-ptyextra]")].map(x=>x.dataset.ptyextra),ladaElotte:document.querySelectorAll("[data-ptylada]").length};
    document.querySelector('[data-ptyextra^="szerep:"]').click();
    o.jeloltLista=document.querySelectorAll('[data-ptyextra^="szerepki:"]').length;document.querySelector('[data-ptyextra="szerepki:0"]').click();   /* 1.0.13.13.01: te választod ki, ki kapja */
    o.szerepek=F.szerepek.slice();o.map=Object.assign({},roleState().map);o.aktiv=roleStyleActive();o.lapJut=!!document.querySelector("[data-ptytlap]");ptyLapKihagy();   /* 1.0.13.12.02: a ládák előtt a taktikai lap (kihagyjuk) */
    o.ladaUtana=document.querySelectorAll("[data-ptylada]").length;
    /* minden szerep nyitva → szint */
    portyaJutalomValaszt(-1);F.szerepek=ROLE_KEYS_OF.bombazok.slice();
    ptyKovMeccs();portyaEredmeny(3,0);portyaKepernyo();
    o.szintGomb=!!document.querySelector('[data-ptyextra="szint"]');const lv0=portyaSzerepSzint();
    document.querySelector('[data-ptyextra="szint"]').click();o.szint=[lv0,portyaSzerepSzint()];
    portyaJutalomValaszt(-1);return o;});
  ok(s3.fazis==="jutalom"&&s3.ladaElotte===0&&s3.gombok.filter(x=>/^szerep:/.test(x)).length===3&&s3.gombok.indexOf("skill")>=0,"3. győzelem után előbb a plusz jutalom: 3 szerep vagy skill-pörgetés (a ládák utána)",s3);
  ok(s3.szerepek.length===1&&s3.map[s3.szerepek[0]]&&s3.aktiv&&s3.ladaUtana===3,"3. a szerep nyílik, a legjobb jelölt kapja, és él; utána a ládák",s3);
  ok(s3.szintGomb&&s3.szint[1]===s3.szint[0]+1,"3. ha mind a három nyitva: a szerepek szintje nő",s3.szint);
  const s3b=await p.evaluate(()=>{const F=S.futam;ptyKovMeccs();portyaEredmeny(3,0);portyaKepernyo();
    document.querySelector('[data-ptyextra="skill"]').click();
    return {skill:!document.getElementById("scSkill").classList.contains("hide"),pty:!document.getElementById("scPortya").classList.contains("hide")};});
  await w(2500);
  const s3c=await p.evaluate(()=>{const wr=document.getElementById("skillAssignWrap");const x=wr&&[...wr.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent);if(x)x.click();return !!x;});
  await w(1500);
  const s3d=await p.evaluate(()=>(ptyLapKihagy(),{skill:!document.getElementById("scSkill").classList.contains("hide"),pty:!document.getElementById("scPortya").classList.contains("hide"),lada:document.querySelectorAll("[data-ptylada]").length}));
  ok(s3b.skill&&!s3b.pty&&s3c&&!s3d.skill&&s3d.pty&&s3d.lada>=2,"3. skill-pörgetés: a skill-kerék, utána vissza a ládákhoz",{s3b,s3c,s3d});

  /* --- 4. térkép --- */
  const t4=await p.evaluate(()=>{let rossz=0,nemAt=0;
    for(let m=1;m<=1000;m++){const T=portyaTerkepGen(m,80,1+(m%3));
      if(!portyaTerkepErvenyes(T)||T.sorok.length!==PORTYA_SOROK)rossz++;   /* 1.0.13.12.02: 12 sor, a Klubház az 5. és a 10. */
      const [a,c]=portyaAllomasSorok(PORTYA_SOROK);if(!(T.sorok[a].length===1&&T.sorok[a][0].t==="allomas"&&T.sorok[c].length===1&&T.sorok[c][0].t==="allomas"))nemAt++;
      if(T.sorok[a-1].some(N=>N.ki.join()!=="0")||T.sorok[c-1].some(N=>N.ki.join()!=="0"))nemAt++;
      if(T.sorok.slice(0,PORTYA_KEZDO_MECCS).some(r=>r.some(N=>N.t!=="meccs")))nemAt++;}   /* 1.0.13.12.02: az első három sor csupa meccs */
    return {rossz,nemAt};});
  ok(t4.rossz===0&&t4.nemAt===0,"4. 1000 mag: 12 sor (1.0.13.12.02), az 5. és a 10. egyetlen 🏛️ Klubház, minden út átmegy rajta; az első három sor csupa meccs",t4);

  /* --- 5. Klubház --- */
  const k5=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;
    for(let k=0;k<40;k++){if(F.fazis==="csomopont"&&F.ajanlat&&F.ajanlat.tip==="allomas")break;
      if(F.fazis==="terkep"){const el=portyaElerheto(F);const x=el.find(z=>portyaTNode(F,z.sor,z.j).t==="allomas")||el[0];portyaLep(x.sor,x.j);continue;}
      if(F.fazis==="meccs"){portyaEredmeny(2,0);continue;}
      if(F.fazis==="jutalom"){if(F.ajanlat.extra&&!F.ajanlat.extra.kesz)portyaExtraValaszt("kihagy");portyaJutalomValaszt(-1);continue;}
      if(F.fazis==="csomopont"){portyaCsomopontVege();continue;}
      if(F.fazis==="elenged"){portyaElenged("uj");continue;}
      if(F.fazis==="emeletVege"){portyaUjEmelet();continue;}}
    portyaKepernyo();const o={tip:F.ajanlat&&F.ajanlat.tip,ag:[...document.querySelectorAll("[data-ptyall]")].map(x=>x.dataset.ptyall),tovabb:!!document.getElementById("ptyTovabbBtn")};
    const N=portyaTNode(F,F.poz.sor,F.poz.j);
    /* képesség */
    document.querySelector('[data-ptyall="kep"]').click();const A=F.ajanlat;o.kep=A.kep.slice();
    o.kepJo=A.kep.every(k=>{const t=STYLE_TRAITS.bombazok.find(x=>x.key===k);return t&&!Object.keys(t.lv[0].fx).some(x=>PORTYA_KEP_TILT.indexOf(x)>=0);});
    const lv0=styleTraitLevelIn(S.style,A.kep[0]);document.querySelector(`[data-ptykepnyit="${A.kep[0]}"]`).click();   /* 1.0.13.7.01-től: előbb kinyílik a részlet */
    document.querySelector(`[data-ptykep="${A.kep[0]}"]`).click();o.kepLv=[lv0,styleTraitLevelIn(S.style,o.kep[0])];o.kesz1=!!A.kesz;
    /* események */
    F.ajanlat=portyaCsomopontAjanlat(F,N);portyaKepernyo();document.querySelector('[data-ptyall="esem"]').click();const B=F.ajanlat;
    o.esem=B.esem.lista.map(x=>x.k);o.esemTipus=o.esem.every(k=>PORTYA_ATIG[k]);
    for(let t=0;t<12&&!B.kesz;t++){const pg=document.querySelector("[data-ptyporget]");if(pg){pg.click();continue;}
      const x=document.querySelector('[data-ptyatig="0"]')||document.querySelector('[data-ptyatig="9"]');if(x)x.click();}
    o.kesz2=!!B.kesz;o.szoveg=B.kesz&&B.kesz.txt;
    /* draft */
    F.ajanlat=portyaCsomopontAjanlat(F,N);portyaKepernyo();document.querySelector('[data-ptyall="draft"]').click();const C=F.ajanlat;
    const helyek=[],cserek=[];
    for(let t=0;t<3;t++){const D=C.dr;helyek.push(D.hely);const L=D.lapok[0];const regi=slots[D.hely].player.n;
      document.querySelector('[data-ptydr="0"]').click();cserek.push({hely:helyek[t],uj:slots[helyek[t]].player.n===L.n,regiMent:!slots.some(sl=>sl&&sl.player&&sl.player.n===regi)});}
    o.helyek=helyek;o.cserek=cserek;o.kesz3=!!C.kesz;portyaKepernyo();o.tovabb3=!!document.getElementById("ptyTovabbBtn");
    return o;});
  ok(k5.tip==="allomas"&&k5.ag.join()==="kep,esem,draft"&&!k5.tovabb,"5. a Klubházban három út, továbbmenni csak választás után lehet",k5);
  ok(k5.kep.length===3&&k5.kepJo&&k5.kepLv[1]===k5.kepLv[0]+1&&k5.kesz1,"5. képesség: 3 Portyában értelmes ajánlat, egy szint nyílik",k5);
  ok(k5.esem.length===2&&k5.esemTipus&&k5.kesz2,"5. két átigazolási esemény a játékos-eseményekből, mindkettő lezárul",{esem:k5.esem,szoveg:k5.szoveg});
  ok(new Set(k5.helyek).size===3&&k5.cserek.every(x=>x.uj&&x.regiMent)&&k5.kesz3&&k5.tovabb3,"5. három draft-pörgetés három sorsolt helyre: a választott az ő helyére áll",k5);

  /* --- 6. taktika-plafon --- */
  const t6=await p.evaluate(()=>{const F=S.futam,k=S.tactics.active,o=[];const e0=F.emelet;
    [1,2,3].forEach(e=>{F.emelet=e;o.push(tacticCeil(k));});F.emelet=2;S.tactics.levels[k]=124;portyaTaktGyakorol();o.push(Math.round(S.tactics.levels[k]));F.emelet=e0;return o;});
  ok(t6[0]===99&&t6[1]===125&&t6[2]===150&&t6[3]===125,"6. taktika-plafon: 1. emelet 99 · 2. 125 · 3. 150, a gyakorlás eddig visz",t6);

  /* --- 7. fejlődés --- */
  const f7=await p.evaluate(()=>{const F=S.futam;F.fejl={};const n=slots.find(sl=>sl&&sl.player).player.n;
    const meccs=t=>{F.fejl[n]=0;const r0=(S.ratingAdj&&S.ratingAdj[n])||0;portyaFejlodes({t});return F.fejl[n]+(((S.ratingAdj&&S.ratingAdj[n])||0)-r0);};
    const gy=meccs("meccs"),el=meccs("elit"),bo=meccs("boss");
    const age=(careerPool[n]&&careerPool[n].age)||25;
    /* győzelem és vereség ugyanannyit ad */
    F.fazis="terkep";ptyKovMeccs();F.fejl={};portyaEredmeny(0,3);const v=JSON.stringify(F.fejl);
    F.hit=10;F.fazis="terkep";ptyKovMeccs();F.fejl={};portyaEredmeny(3,0);const g=JSON.stringify(F.fejl);
    return {gy,el,bo,szezon:portyaSzezonFejl(age),ref:PORTYA_FEJL_REF,v,g};});
  ok(Math.abs(f7.gy*f7.ref-f7.szezon)<1e-9&&Math.abs(f7.el-2*f7.gy)<1e-9&&Math.abs(f7.bo-2*f7.gy)<1e-9,"7. meccsenként a szezonnyi fejlődés 1/"+f7.ref+"-e, az elit és a boss dupla",f7);
  ok(f7.v===f7.g&&f7.v!=="{}","7. a fejlődés a kimeneteltől független (vereség = győzelem)",{v:f7.v.slice(0,120),g:f7.g.slice(0,120)});

  ok(errs.length===0,"8. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
