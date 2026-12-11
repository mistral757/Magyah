/* 🃏 1.0.13.12.00 → 1.0.13.12.02 — A TAKTIKAI PAKLI (P1, átdolgozva)
   KIMONDOTT KÉRÉS (1.0.13.12.02): „ez a kártya mechanika jelenleg csak még egyszerűbbé teszi a játékot, mert tudom mit akar
   csinálni az ellenfél, és könnyedén tudok rá reagálni. … több lenne a kettős hatású (negatív is), a semleges lap, a
   special lap, ami … sokkal kevésbé megbízható módon hat, és lennének lapok, amiktől szabadulni kéne, vagy egyáltalán
   lenne egy handünk, ami nem minden eseménynél frissül, hanem az van, ami van, és abból gazdálkodj egy meccsre..."
   Amit mér:
     1. a szándék: az 1. menet a meccsterven látszik, a 2.–3. nem („❔"); determinisztikus; az álláson múlik (ha vezetsz,
        jönnek: Roham/Letámadás/…; ha vezetnek: Időhúzás/Beton/…); elitnél és bossnál nincs Tapogatózás; van csel
        (váltás a menet felénél), elit/boss ellen gyakrabban;
     2. a szorzók: a szándék hat, a Hideg fej felez, a Kontra-csapda csak Roham ellen nyer, a csel a menet második felében
        hat; a 🎲-lap a dobás szerint (a becslésben a várható értékkel); a kézben tartott átok minden menetben ront, a
        kijátszott („rendezett") nem;
     3. egy kéz a meccsre: 6 lap, 5 ⚡ a meccsre — a kijátszott lap és ⚡ elfogy, ami marad, a következő menetre is; a
        Szusszanás +1 ⚡, a Videóelemzés +2 lap; a Fejmosás csak hátrányban; ugyanaz a meccs ugyanazt a kezet adja;
     4. a pakli épül: győzelem után 1 lap a 3-ból (kihagyható) a ládák előtt; a vereség Csalódottságot, az elit Sérült
        kulcsembert tesz a pakliba; a Fejlesztőközpontban érméért lap dobható ki (legalább 4 marad);
     5. valódi meccs: a kezdőrúgáskor, a 30. és a 60. percben megáll (#ptyMenet), a 2. menet keze a megmaradt lapok, a
        félidőben az öltözői beszéd; a meccs végigfut; automata: a gép választ; a visszajátszás ága (k:"ptyM", az állással)
        megvan; az Időgépben nincs pakli; nincs oldalhiba. */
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
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,700):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_MENET_KEZI=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");localStorage.removeItem("30-0-save-v1-portya");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1–3. a szabályok --- */
  const t=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:4321,gyorsKeret:true,hofok:0});const F=S.futam;const N=ptyKovMeccs();const o={};
    const r=x=>Math.round(x*1000)/1000;
    /* 1. szándék */
    o.ujra=JSON.stringify(portyaSzandekHuz(N,2,1,0))===JSON.stringify(portyaSzandekHuz(N,2,1,0));
    const db={vez:{},hat:{}};let valtK=0,valtN=0,nagyTap=0;
    for(let i=0;i<200;i++){const X={id:"x"+i,t:"meccs"},Y={id:"y"+i,t:"elit"};
      const a=portyaSzandekHuz(X,2,1,0).sz,c=portyaSzandekHuz(X,3,0,2).sz;db.vez[a]=(db.vez[a]||0)+1;db.hat[c]=(db.hat[c]||0)+1;
      if(portyaSzandekHuz(X,1,0,0).valt)valtK++;if(portyaSzandekHuz(Y,1,0,0).valt)valtN++;
      [1,2,3].forEach(m=>{if(portyaSzandekHuz(Y,m,m-1,0).sz==="tapogat"||portyaSzandekHuz(Y,m,0,0).sz==="tapogat")nagyTap++;});}
    o.db=db;o.valt=[valtK,valtN];o.nagyTap=nagyTap;
    portyaKepernyo();const T=document.querySelector("#portyaBody .ptySzandekTerv");o.terv=T?T.textContent:"";o.pakliSav=!!document.querySelector("#portyaBody .ptyPakli");
    /* 2. szorzók — a meccs állapotát kézzel rakjuk össze */
    _ptyMenet={tag:null};const A=portyaMenetAll();
    A.sz={1:"roham",2:"beton",3:"tapogat"};A.valt={1:null,2:"roham",3:null};
    o.roham=r(portyaMenetMul("opp",10,0,0));A.jat[1]=["hidegfej"];o.hideg=r(portyaMenetMul("opp",10,0,0));
    A.jat[1]=["csapda"];A.kocka[1]=[null];o.csapda1=r(portyaMenetMul("own",10,0,0));
    A.jat[2]=["csapda"];A.kocka[2]=[null];o.csapda2=[r(portyaMenetMul("own",35,0,0)),r(portyaMenetMul("own",50,0,0))];   /* Beton, aztán csel: Roham */
    A.jat[3]=["hosszu"];A.kocka[3]=[true];o.hosszu=[r(portyaMenetMul("own",65,0,0))];A.kocka[3]=[false];o.hosszu.push(r(portyaMenetMul("own",65,0,0)));
    o.hosszuEV=r(portyaLapHat("hosszu","tapogat",null).own);
    A.jat[3]=[];A.atokM[3]=["oltozo"];o.atok=r(portyaMenetMul("own",65,0,0));A.atokM[3]=[];
    /* 3. egy kéz a meccsre */
    _ptyMenet={tag:null};const B=portyaMenetAll();const k0=B.kez.slice();_ptyMenet={tag:null};o.ugyanaz=portyaMenetAll().kez.join()===k0.join();o.kez0=k0.length;o.e0=portyaMenetAll().e;
    const C=portyaMenetAll();C.kez=["letamadas","szelso","szusszanas","video","fejmosas","oltozo"];C.huzo=["busz","turelem","csapda"];
    o.tul=portyaMenetErvenyes(1,["letamadas","szelso","video","oltozo"],0,0);o.ot=portyaMenetErvenyes(1,["letamadas","szelso","video"],0,0);o.fejVez=portyaMenetErvenyes(1,["fejmosas"],1,0);o.fejHat=portyaMenetErvenyes(1,["fejmosas"],0,1);
    portyaMenetAlkalmaz(1,["letamadas","szusszanas","video"],0,0);
    o.utan={kez:C.kez.slice(),e:C.e,atok:C.atokM[1].slice()};
    o.m2=portyaMenetErvenyes(2,["szelso","oltozo"],0,0);
    o.idogep=portyaPaklis({terkep:{},tipus:"idogep"});
    return o;});
  ok(t.ujra&&t.terv.includes("1. menet")&&/2–3\. menet ❔/.test(t.terv)&&t.pakliSav,"1. az 1. menet szándéka látszik, a 2–3. nem; determinisztikus; a pakli a térképen",{terv:t.terv.slice(0,160)});
  const vez=t.db.vez,hat=t.db.hat;
  ok(!vez.idohuzas&&!vez.beton&&(vez.roham||0)>60&&!hat.roham&&!hat.nyomas&&((hat.idohuzas||0)+(hat.beton||0))>120,"1. az álláson múlik: ha vezetsz, jönnek; ha vezetnek, lassítanak/bezárnak",t.db);
  ok(t.nagyTap===0&&t.valt[0]>20&&t.valt[0]<60&&t.valt[1]>t.valt[0],"1. elit/boss nem tapogatózik; van csel (~20%, elitnél több)",{valt:t.valt,nagyTap:t.nagyTap});
  ok(t.roham===1.35&&t.hideg===1.175&&t.csapda1===1.4&&(t.csapda2[0]===0.618||t.csapda2[0]===0.617)&&t.csapda2[1]===1.4,"2. a szándék, a Hideg fej, a Kontra-csapda; a csel a menet második felében hat (Beton → Roham)",t);
  ok(t.hosszu[0]===1.6&&t.hosszu[1]===0.9&&t.hosszuEV===1.145&&t.atok===0.92,"2. a 🎲 a dobás szerint (a becslésben várható érték), a kézben tartott átok ront",t);
  ok(t.ugyanaz&&t.kez0===6&&t.e0===5,"3. a meccsre 6 lap és 5 ⚡; ugyanaz a meccs ugyanazt a kezet adja",t);
  ok(!t.tul&&t.ot&&!t.fejVez&&t.fejHat,"3. a ⚡ a meccsre szól (5 fölé nem), a Fejmosás csak hátrányban",t);
  ok(t.utan.kez.join()==="szelso,fejmosas,oltozo,busz,turelem"&&t.utan.e===3&&t.utan.atok.join()==="oltozo"&&t.m2===true,"3. a kijátszott lap és ⚡ elfogy, a Szusszanás +1 ⚡, a Videóelemzés +2 lap; a kézben maradt átok rögzül; a 2. menetben a maradék",t.utan);
  ok(t.idogep===false,"5. az Időgépben nincs pakli");

  /* --- 4. a pakli épül --- */
  const t4=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;const o={};
    const P0=portyaPakli(F).length;ptyKovMeccs();portyaEredmeny(2,0);ptyExtraKihagy();portyaKepernyo();
    o.lapJut=document.querySelectorAll("#portyaBody [data-ptytlap]").length;o.ladaElotte=document.querySelectorAll("#portyaBody [data-ptylada]").length;
    const id=F.ajanlat.tlap[0];document.querySelector('#portyaBody [data-ptytlap="0"]').click();
    o.uj=portyaPakli(F).length-P0===1&&portyaPakli(F).indexOf(id)>=0;o.ladaUtana=document.querySelectorAll("#portyaBody [data-ptylada]").length;
    portyaJutalomValaszt(-1);
    const P1=portyaPakli(F).length;ptyKovMeccs();portyaEredmeny(0,1);o.csalodott=portyaPakli(F).length-P1===1&&portyaPakli(F).indexOf("csalodott")>=0;
    if(F.fazis==="jutalom")portyaJutalomValaszt(-1);
    /* kidobás */
    F.erme=300;F.fazis="terkep";portyaFejlesztNyit(true);
    const gomb=document.querySelector('#portyaBody [data-ptykidob="csalodott"]');o.kidobGomb=!!gomb;const P2=portyaPakli(F).length;gomb.click();
    o.kidob=P2-portyaPakli(F).length===1&&portyaPakli(F).indexOf("csalodott")<0&&F.erme===300-35;
    portyaFejlesztNyit(false);return o;});
  ok(t4.lapJut===4&&t4.ladaElotte===0&&t4.uj&&t4.ladaUtana===3,"4. győzelem után előbb 1 lap a 3-ból (kihagyható), utána a ládák",t4);
  ok(t4.csalodott&&t4.kidobGomb&&t4.kidob,"4. a vereség Csalódottságot tesz a pakliba; a Fejlesztőközpontban 35 🪙-ért kidobható",t4);

  /* --- 5. valódi meccs --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:99,gyorsKeret:true,hofok:0});ptyKovMeccs();portyaKepernyo();matchSpeed=4;
    const T=portyaMeccsTerv();if(T)T.gyors=false;document.getElementById("ptyMeccsBtn").click();});
  await p.waitForTimeout(400);
  await p.evaluate(()=>document.getElementById("kickBtn").click());await p.waitForTimeout(700);
  const m1=await p.evaluate(()=>{const w=document.getElementById("ptyMenet");const o={van:!!w,cim:w&&w.querySelector(".ptyDrK").textContent,lapok:w?w.querySelectorAll("[data-ptymlap]").length:0,
      sor:(w.querySelector(".ptySzandekSor")||{}).textContent||""};
    const B=[...w.querySelectorAll("[data-ptymlap]:not([disabled])")].filter(x=>!x.classList.contains("t-atok")&&!x.classList.contains("tilt"));if(B[0])B[0].click();
    o.becsles=(document.querySelector("#ptyMenet .ptyEselySz")||{}).textContent||"";o.on=document.querySelectorAll("#ptyMenet .ptyKartya.on").length;   /* 1.0.13.18.00 — valódi kártyák */
    document.getElementById("ptyMenetOk").click();o.utana=!document.getElementById("ptyMenet");o.jat=portyaMenetJatszott(1).slice();o.kez=portyaMenetKez().length;return o;});
  ok(m1.van&&/1\. menet/.test(m1.cim)&&m1.lapok===6&&/2\. ❔/.test(m1.sor)&&m1.on===1&&/lap nélkül/.test(m1.becsles)&&m1.utana&&m1.jat.length===1&&m1.kez>=5-0,"5. a kezdőrúgáskor az 1. menet: 6 lap, a jövő menetek ❔, a becslés; a kijátszott lap kikerül a kézből",m1);
  const lattam={2:0,3:0,f:false};let vege=false;
  for(let i=0;i<400&&!vege;i++){await p.waitForTimeout(150);
    const r=await p.evaluate(()=>{const o={};const w=document.getElementById("ptyMenet");
      if(w){o.m=+((w.querySelector(".ptyDrK").textContent.match(/(\d)\. menet/)||[])[1]);o.l=w.querySelectorAll("[data-ptymlap]").length;document.getElementById("ptyMenetOk").click();}
      const fb=document.querySelector('#ptyFelido [data-ptyfel="terv"]');if(fb){o.f=1;fb.click();}
      const ov=[...document.querySelectorAll('[role="dialog"],.modal,[id$="Modal"],#chPop')].filter(e=>!e.classList.contains("hide")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0);
      if(!S.playing)for(const x of ov){const B=[...x.querySelectorAll("button")].filter(y=>y.offsetParent&&!y.disabled&&!/ne mutass|🔕/i.test(y.textContent));if(B.length){(B.find(y=>/Rendben|Tovább|Szuper|Kész|Bezár/i.test(y.textContent))||B[B.length-1]).click();break;}}
      const sw=document.getElementById("skillAssignWrap"),sc=document.getElementById("scSkill");
      if(sc&&!sc.classList.contains("hide")&&sw&&!sw.classList.contains("hide")){const x=[...sw.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent);if(x)x.click();}
      o.vege=!S.playing&&!document.getElementById("scPortya").classList.contains("hide");return o;});
    if(r.m)lattam[r.m]=r.l;if(r.f)lattam.f=true;vege=r.vege;}
  const m4=await p.evaluate(()=>({meccs:S.futam.stat.meccs}));
  ok(lattam[2]===m1.kez&&lattam[3]===m1.kez&&lattam.f&&vege&&m4.meccs===1,"5. megáll a 30. és a 60. percben a megmaradt kézzel (nem frissül), a félidőben az öltözői beszéd; a meccs végigfut",{lattam,m1kez:m1.kez,vege,m4});

  const t5=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;ptyKovMeccs();_ptyMenet={tag:null};
    const A=portyaMenetAll();A.kez=["csapda","busz","szelso","turelem","hidegfej","oltozo"];A.sz[1]="roham";A.valt[1]=null;
    portyaMenetAuto(1,0,0);return {auto:portyaMenetJatszott(1).slice(),e:A.e};});
  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  ok(t5.auto.length>=1&&(t5.auto.indexOf("csapda")>=0||t5.auto.indexOf("hidegfej")>=0)&&t5.e>=0,"5. automata: a gép választ (Roham ellen Kontra-csapda vagy Hideg fej — 1.0.13.13.00-tól a lapok erőnlét-ára is számít), a ⚡-on belül",t5);
  ok(/d\.k==="ptyM"\)\{try\{portyaMenetAlkalmaz\(d\.m,d\.lapok,d\.gf,d\.ga\)/.test(src)&&/\{k:"ptyM",m,lapok:l,gf,ga\}/.test(src),"5. a döntés (az állással) a visszajátszás naplójába megy, és onnan visszaáll");
  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
