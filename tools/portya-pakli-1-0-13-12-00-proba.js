/* 🃏 1.0.13.12.00 — A TAKTIKAI PAKLI, P1
   KIMONDOTT KÉRÉS: „Kéne valami, ami a Slay the Spire-ben pl. Annyira izgalmassá és nehézzé teszi a játékot. Hogy ára legyen
   minden döntésednek…" — a döntések: 3 menet + 1 különleges a félidőben · erőnlét játékosonként (P2) · a csúszkák maradnak.
   Amit mér:
     1. az ellenfél szándéka: 3 menetre, determinisztikus (újragenerálva ugyanaz), elitnél és bossnál nincs Tapogatózás;
        a meccsterven látszik;
     2. a szorzók: a szándék hat (Roham → +35% nekik), a Hideg fej felezi, a Kontra-csapda csak Roham ellen nyer, a Türelem
        a Beton felét bontja; az érvényesség: legfeljebb 3 ⚡, a Fejmosás csak hátrányban; a Fejmosás kimerül;
     3. a húzás: menetenként 5 lap, ugyanaz a meccs ugyanazokat adja (a mag), a 3. menet a dobópakliból kever;
     4. valódi meccs: a kezdőrúgáskor, a 30. és a 60. percben megáll (#ptyMenet), a félidőben az öltözői beszéd; a kijátszott
        lapok a naplóba kerülnek, a meccs végigfut; a 2. menet becslése „lap nélkül → ezzel";
     5. automata: S.auto mellett a legjobb kijátszás; a visszajátszás ága (k:"ptyM") megvan; az Időgépben nincs pakli;
     6. nincs oldalhiba. */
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_MENET_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");localStorage.removeItem("30-0-save-v1-portya");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1–3. a szabályok --- */
  const t=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:4321,gyorsKeret:true,hofok:0});const F=S.futam;const N=ptyKovMeccs();const o={};
    o.sz=portyaSzandek(N).slice();delete N.sz3;o.ujra=portyaSzandek(N).join()===o.sz.join();
    let nagyTap=0;F.terkep.sorok.forEach(r=>r.forEach(x=>{if(x.t==="elit"&&portyaSzandek(x).indexOf("tapogat")>=0)nagyTap++;}));
    if(portyaSzandek(F.terkep.boss).indexOf("tapogat")>=0)nagyTap++;o.nagyTap=nagyTap;
    portyaKepernyo();o.terv=!!document.querySelector("#portyaBody .ptySzandekTerv");o.pakliSav=!!document.querySelector("#portyaBody .ptyPakli");
    /* szorzók: a csomópont szándékát rögzítjük */
    N.sz3=["roham","beton","nyomas"];const ctx=l=>({becsles:1,menetLap:l});
    const r=x=>Math.round(x*1000)/1000;
    o.roham=r(portyaMenetMul("opp",0,0,0,ctx({})));o.hideg=r(portyaMenetMul("opp",0,0,0,ctx({1:["hidegfej"]})));
    o.csapda=[r(portyaMenetMul("own",0,0,0,ctx({1:["csapda"]}))),r(portyaMenetMul("own",30,0,0,ctx({2:["csapda"]})))];
    o.beton=[r(portyaMenetMul("own",30,0,0,ctx({}))),r(portyaMenetMul("own",30,0,0,ctx({2:["turelem"]})))];
    o.nyomas=[r(portyaMenetMul("own",60,0,0,ctx({}))),r(portyaMenetMul("own",60,0,0,ctx({3:["letamadas"]})))];
    /* húzás */
    _ptyMenet={tag:null};const k1=portyaMenetKez(1).slice(),k2=portyaMenetKez(2).slice();_ptyMenet={tag:null};
    o.ugyanaz=portyaMenetKez(1).join()===k1.join()&&portyaMenetKez(2).join()===k2.join();o.db=[k1.length,k2.length];
    o.elsoKetto=k1.concat(k2).slice().sort().join()===portyaPakli(F).slice().sort().join();
    /* érvényesség és a Fejmosás */
    _ptyMenet={tag:null};const A=portyaMenetAll();A.kez={1:["letamadas","letamadas","fejmosas","busz","turelem"]};
    o.e4=portyaMenetErvenyes(1,["letamadas","letamadas"],0,0);o.e3=portyaMenetErvenyes(1,["letamadas","busz"],0,0);
    o.fejVez=portyaMenetErvenyes(1,["fejmosas"],1,0);o.fejHat=portyaMenetErvenyes(1,["fejmosas"],0,1);
    portyaMenetAlkalmaz(1,["fejmosas"]);portyaMenetKez(2);o.kimerult=A.kimerult.slice();
    o.idogep=(()=>{const F2={terkep:{},tipus:"idogep"};return portyaPaklis(F2);})();
    return o;});
  ok(t.sz.length===3&&t.ujra&&t.nagyTap===0&&t.terv&&t.pakliSav,"1. az ellenfél szándéka 3 menetre, determinisztikus; elit/boss nem tapogatózik; a meccsterven és a pakli a térképen",t);
  ok(t.roham===1.35&&t.hideg===1.175&&t.csapda[0]===1.4&&(t.csapda[1]===0.618||t.csapda[1]===0.617)&&t.beton[0]===0.65&&t.beton[1]===0.908&&t.nyomas[0]===0.8&&t.nyomas[1]===1.25,"2. a szándék és a lapok szorzói (Hideg fej felez, Csapda csak Roham ellen, Türelem a Beton felét bontja, Letámadás kioltja a Letámadást)",t);
  ok(!t.e4&&t.e3&&!t.fejVez&&t.fejHat&&t.kimerult.join()==="fejmosas","2. legfeljebb 3 ⚡; a Fejmosás csak hátrányban; a kijátszott Fejmosás kimerül",t);
  ok(t.ugyanaz&&t.db.join()==="5,5"&&t.elsoKetto,"3. menetenként 5 lap, ugyanaz a meccs ugyanazokat (az első két menet a teljes pakli)",t);
  ok(t.idogep===false,"5. az Időgépben nincs pakli");

  /* --- 4. valódi meccs --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:99,gyorsKeret:true,hofok:0});ptyKovMeccs();portyaKepernyo();matchSpeed=4;
    const T=portyaMeccsTerv();if(T)T.gyors=false;document.getElementById("ptyMeccsBtn").click();});
  await p.waitForTimeout(400);
  await p.evaluate(()=>document.getElementById("kickBtn").click());await p.waitForTimeout(700);
  const m1=await p.evaluate(()=>{const w=document.getElementById("ptyMenet");const o={van:!!w,cim:w&&w.querySelector(".ptyDrK").textContent,lapok:w?w.querySelectorAll("[data-ptymlap]").length:0};
    /* két 1 ⚡-s lap, ha van, különben az első kijátszható */
    const B=[...w.querySelectorAll("[data-ptymlap]:not([disabled])")];if(B[0])B[0].click();
    const B2=[...document.querySelectorAll("#ptyMenet [data-ptymlap]:not([disabled]):not(.on)")];if(B2[0])B2[0].click();
    o.becsles=(document.querySelector("#ptyMenet .ptyEselySz")||{}).textContent||"";o.on=document.querySelectorAll("#ptyMenet .ptyLapK2.on").length;
    document.getElementById("ptyMenetOk").click();o.utana=!document.getElementById("ptyMenet");o.jat=portyaMenetJatszott(1).slice();return o;});
  ok(m1.van&&/1\. menet/.test(m1.cim)&&m1.lapok===5&&m1.on>=1&&/lap nélkül/.test(m1.becsles)&&m1.utana&&m1.jat.length===m1.on,"4. a kezdőrúgáskor az 1. menet: 5 lap, a becslés, a kijátszás rögzül",m1);
  const lattam={2:false,3:false,f:false};let vege=false;
  for(let i=0;i<400&&!vege;i++){await p.waitForTimeout(150);
    const r=await p.evaluate(()=>{const o={};const w=document.getElementById("ptyMenet");
      if(w){o.m=+((w.querySelector(".ptyDrK").textContent.match(/(\d)\. menet/)||[])[1]);const B=w.querySelector("[data-ptymlap]:not([disabled])");if(B)B.click();document.getElementById("ptyMenetOk").click();}
      const fb=document.querySelector('#ptyFelido [data-ptyfel="terv"]');if(fb){o.f=1;fb.click();}
      const ov=[...document.querySelectorAll('[role="dialog"],.modal,[id$="Modal"],#chPop')].filter(e=>!e.classList.contains("hide")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0);
      if(!S.playing)for(const x of ov){const B=[...x.querySelectorAll("button")].filter(y=>y.offsetParent&&!y.disabled&&!/ne mutass|🔕/i.test(y.textContent));if(B.length){(B.find(y=>/Rendben|Tovább|Szuper|Kész|Bezár/i.test(y.textContent))||B[B.length-1]).click();break;}}
      const sw=document.getElementById("skillAssignWrap"),sc=document.getElementById("scSkill");
      if(sc&&!sc.classList.contains("hide")&&sw&&!sw.classList.contains("hide")){const x=[...sw.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent);if(x)x.click();}
      o.vege=!S.playing&&!document.getElementById("scPortya").classList.contains("hide");return o;});
    if(r.m)lattam[r.m]=true;if(r.f)lattam.f=true;vege=r.vege;}
  const m4=await p.evaluate(()=>({meccs:S.futam.stat.meccs,naplo:[...document.querySelectorAll("#log .m, #feed .m, .m.ev")].map(e=>e.textContent).filter(t=>/menet —/.test(t)).length}));
  ok(lattam[2]&&lattam[3]&&lattam.f&&vege&&m4.meccs===1,"4. megáll a 30. és a 60. percben (2. és 3. menet), a félidőben az öltözői beszéd; a meccs végigfut",{lattam,vege,m4});

  /* --- 5. automata és visszajátszás --- */
  const t5=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;ptyKovMeccs();_ptyMenet={tag:null};
    const N=portyaNode();N.sz3=["roham","roham","roham"];const A=portyaMenetAll();A.kez={1:["csapda","busz","szelso","turelem","hidegfej"]};
    portyaMenetAuto(1,0,0);return {auto:portyaMenetJatszott(1).slice()};});
  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  ok(t5.auto.length>=1&&t5.auto.indexOf("csapda")>=0,"5. automata: a legjobb kijátszás (Roham ellen a Kontra-csapda benne)",t5);
  ok(/d\.k==="ptyM"\)\{try\{portyaMenetAlkalmaz\(d\.m,d\.lapok\)/.test(src)&&/mUIDontes\(null,\(\)=>portyaMenetAlkalmaz\(m,l\),\{k:"ptyM",m,lapok:l\}\)/.test(src),"5. a döntés a visszajátszás naplójába megy, és onnan visszaáll");
  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
