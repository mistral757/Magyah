/* 🐞 1.0.13.13.01 — ÖT JEGYZET A PORTYÁBÓL
   jmxevhxpg2ah9: „A határpontok feladatai az animációk lefutása után jöjjenek. Az animációk mindig 5 perc lemaradásban
     vannak, így azt be kell várni." · jmxevkzfqevv6: „Jutalom csapatszerepeknél te valaszthasd ki, ki kapja. Legyen
     jelezve, ha olyannak adod, akinek már van szerepe…" · jmxevlvsal9v8: „Portyázókban ne legyenek játékosoknak
     személyiség tulajdonságai hatással semmi másra csak hogy mennyire jó kapitány az akit választasz" ·
   jmxevmcgm2a3t: „Hiányzik a kapitány váltás menüpont a menüből" · jmxevzk17a7io: „Hiányzik a portyázók menüből a
     felállás módosítás és kéne felállás presetes menüpont is"
   Amit mér:
     1. a menet- és a félidő-döntés megvárja a jelenetsort (portyaAnimUtan): amíg fut, nem nyílik, és az óra sem indul
        újra (animFolytat); utána megnyílik; a horgok ezt hívják;
     2. a szerep-jutalom: a szerep után a jelöltek listája, a már szereppel bírónál ⚠️; a választott kapja, a régi
        szerepe gazdátlan lesz (a menüben újra kiosztható);
     3. a jellem a Portyában: a nem-kapitány semleges (karizma, kapcsolódás, vérmérséklet a skála közepe), a kapitány és a
        kapitányság értékelése (captainSuitability, a jellemsor) a valódi; karrierben minden valódi;
     4. a HUB lapos menüjében a Felállás módosítása, a presetek és a Kapitányváltás; mindhárom nyílik; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9787);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* 1. az animáció után */
  const t1=await p.evaluate(async()=>{const o={};let hivva=0;
    _evaSor.push({t:"x"});portyaAnimUtan(()=>hivva++);await new Promise(r=>setTimeout(r,500));o.kozben=[hivva,_ptyAnimVar];
    _evaSor.length=0;await new Promise(r=>setTimeout(r,400));o.utana=[hivva,_ptyAnimVar];
    let h2=0;portyaAnimUtan(()=>h2++);o.azonnal=h2;return o;});
  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  ok(t1.kozben[0]===0&&t1.kozben[1]===true&&t1.utana[0]===1&&t1.utana[1]===false&&t1.azonnal===1,"1. a döntés megvárja a jelenetsort, utána nyílik; üres sornál azonnal",t1);
  ok(/portyaAnimUtan\(\(\)=>\{if\(MATCH_CTL==null\)return;portyaMenetMutat\(_mm/.test(src)&&/portyaAnimUtan\(\(\)=>\{if\(MATCH_CTL==null\)return;portyaFelidoMutat/.test(src)&&/getElementById\("ptyMenet"\)\|\|_ptyAnimVar\)return;/.test(src),"1. a 30./60. perc menete és a félidő ezt hívja; közben az óra nem indul újra");

  /* 2–3. szerep-jutalom és jellem */
  const t2=await p.evaluate(()=>{portyaUjFutam({osztaly:"bombazok",mag:77,gyorsKeret:true,hofok:0});portyaTervKesz();
    while(portyaDraftFut()){const L=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].ref-a[0].ref)[0];portyaDraftValaszt(L[1]);}
    const F=S.futam;if(F.fazis==="arculat")portyaArculatKihagy();const o={};
    ptyKovMeccs();portyaEredmeny(3,0);portyaKepernyo();
    const k1=document.querySelector('[data-ptyextra^="szerep:"]').dataset.ptyextra.slice(7);
    document.querySelector(`[data-ptyextra="szerep:${k1}"]`).click();o.lista=document.querySelectorAll('[data-ptyextra^="szerepki:"]').length;
    const L=portyaSzerepJeloltek(k1);document.querySelector('[data-ptyextra="szerepki:1"]').click();o.kapta=roleState().map[k1]===L[1].n;o.k1=k1;o.ki=L[1].n;
    ptyLapKihagy();portyaJutalomValaszt(-1);
    /* második szerep: ugyanannak adva → ⚠️ és a régi gazdátlan */
    ptyKovMeccs();portyaEredmeny(3,0);portyaKepernyo();
    const k2=[...document.querySelectorAll('[data-ptyextra^="szerep:"]')].map(x=>x.dataset.ptyextra.slice(7)).find(k=>portyaSzerepJeloltek(k).some(p=>p.n===o.ki));
    o.k2=k2||null;
    if(k2){document.querySelector(`[data-ptyextra="szerep:${k2}"]`).click();const L2=portyaSzerepJeloltek(k2),i=L2.findIndex(p=>p.n===o.ki);
      const g=document.querySelector(`[data-ptyextra="szerepki:${i}"]`);o.figy=/Már szerepe van/.test(g.textContent)&&/HUB/.test(g.textContent);g.click();
      const M=roleState().map;o.uj=M[k2]===o.ki;o.regiGazdatlan=!M[o.k1];}
    /* 3. jellem */
    const xi=slots.map((sl,i)=>({sl,i})).filter(x=>x.sl&&x.sl.player);const cap=slots[captainIdx].player;
    const nem=xi.find(x=>x.i!==captainIdx&&x.sl.player.kapI!=null&&(x.sl.player.kapI!==4||x.sl.player.verI!==4||x.sl.player.karI!==3))||xi.find(x=>x.i!==captainIdx);const q=nem.sl.player;
    o.semleges=[karI(q),kapI(q),verI(q)];o.valos=[q.karI,q.kapI,q.verI];o.kap=[karI(cap)===cap.karI,kapI(cap)===cap.kapI];
    o.sor=traitLine(q);o.sorValos=`Karizma: ${KAR_LEVELS[q.karI]} · Kapcsolódás: ${KAP_LEVELS[q.kapI]} · Vérmérséklet: ${VER_LEVELS[q.verI]}`;
    const s1=captainSuitability(q);const F0=S.futam;S.futam=null;o.karrier=[karI(q)===q.karI,kapI(q)===q.kapI,verI(q)===q.verI];o.suitKarrier=captainSuitability(q);S.futam=F0;o.suitPortya=s1;
    o.semlegesUtan=[karI(q),kapI(q),verI(q)];
    return o;});
  ok(t2.lista>=2&&t2.kapta,"2. a szerep után a jelöltek listája; a választott (nem az ajánlott) kapja",t2);
  ok(!t2.k2||(t2.figy&&t2.uj&&t2.regiGazdatlan),"2. a már szereppel bírónál ⚠️ (a HUB-ban újra kiosztható); a régi szerepe gazdátlan lesz",t2);
  ok(t2.semleges.join()==="3,4,4"&&t2.kap.every(Boolean)&&t2.sor===t2.sorValos&&t2.karrier.every(Boolean)&&Math.abs(t2.suitPortya-t2.suitKarrier)<1e-9&&t2.semlegesUtan.join()==="3,4,4",
    "3. a Portyában a nem-kapitány jelleme semleges, a kapitányé és a kapitányság értékelése valódi; a jellemsor a valódit mutatja; karrierben minden valódi",t2);

  /* 4. menü */
  const t4=await p.evaluate(async()=>{const F=S.futam;if(F.fazis==="jutalom"){ptyExtraKihagy();ptyLapKihagy();portyaJutalomValaszt(-1);}F.fazis="terkep";portyaKepernyo();
    document.getElementById("ptyHubBtn").click();document.getElementById("hubMenuBtn").click();const o={};
    o.menu=[...document.querySelectorAll("#ptyHubMenu > button")].filter(x=>x.offsetParent).map(x=>x.id);
    const lat=id=>{const e=document.getElementById(id);if(!e||e.classList.contains("hide"))return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=="none"&&r.height>0;};
    const var_=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById("hubCaptainBtn").click();await var_(400);o.kapitany=lat("hubCaptainPicker")&&document.querySelectorAll("#hubCaptainBody > *").length>=5;
    document.getElementById("hubCaptainCancel").click();await var_(300);
    document.getElementById("hubPresetBtn").click();await var_(300);o.preset=lat("cspModal");try{document.getElementById("cspModal").classList.add("hide");}catch(e){}
    document.getElementById("hubFormationBtn").click();await var_(400);o.felallas=lat("hubFormationPicker")&&document.querySelectorAll("#hubFormationBody button").length>=3;
    document.getElementById("hubFormationCancel").click();
    return o;});
  ok(["hubFormationBtn","hubPresetBtn","hubCaptainBtn"].every(x=>t4.menu.indexOf(x)>=0),"4. a lapos menüben a felállás, a presetek és a kapitányváltás",t4.menu);
  ok(t4.kapitany&&t4.preset&&t4.felallas,"4. mindhárom megnyílik a Portyában",t4);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
