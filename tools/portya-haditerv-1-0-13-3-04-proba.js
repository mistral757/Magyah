/* 🗺️📋 1.0.13.3.04 — PORTYA: haditerv, ellenfél-stílusok, meccsterv esélyekkel, félidei öltöző
   KIMONDOTT KÉRÉS (🐞 jmxd06amqc2s4): „Nem lehetett felállást választani a portya draft elején."
   KIMONDOTT KÉRÉS (🐞 jmxd05aysar1w): „…hogy milyen taktikával akarsz játszani, mindegyiknek pro és kontrái ott kellene
     legyenek … milyen taktika ismertséggel induljon a csapat, ennek is kellene legyen + és - ára … És itt valahogy máshogy
     kéne működjön a taktika..."
   KIMONDOTT KÉRÉS (🐞 jmxd0gmtc7gb9): „utána semmilyen erőfeszítés nem kell ahhoz, hogy a meccset megnyerd."
   Amit mér:
     1. a haditerv: felállások, 6 taktika pro/kontrával, 3 ismertség; a választás után a felállás, a taktika-szint, a Hit
        ára és a draft posztjai a választás szerint;
     2. a párharc-mátrix: minden stílus pontosan kettő ellen jó, kettő ellen rossz, egy ellen semleges (antiszimmetrikus);
     3. minden meccs-csomópontnak (és a bossnak) van stílusa; a motor-szorzó a párosítás és a hozzáállás szerint;
     4. a meccsterv: a taktika és a hozzáállás választható, az esély változik, a jó párosítás nagyobb győzelmi esélyt ad;
        a kezdőrúgáskor a terv taktikája lesz az aktív; a meccs után +3 ismertség;
     5. a félidei öltöző: élő meccsen megáll az óra, a döntés a naplóba kerül, a második félidőben hat; újratöltés után a
        visszajátszás ugyanazt a döntést alkalmazza, és nem kérdez újra;
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9745);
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
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.13.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a párosítást és a hozzáállást méri */

  /* --- 1. a haditerv --- */
  await p.evaluate(()=>document.querySelector('#portyaBody [data-ptyoszt="villam"]').click());
  await p.evaluate(()=>document.getElementById("ptyIndulBtn").click());await p.waitForTimeout(700);
  const t0=await p.evaluate(()=>({all:S.futam.allapot,form:document.querySelectorAll("#portyaBody [data-ptyform]").length,
    takt:[...document.querySelectorAll("#portyaBody [data-ptytaktv]")].map(b=>[b.dataset.ptytaktv,/Jó ellenük/.test(b.textContent)&&/Rossz ellenük/.test(b.textContent)]),
    ism:document.querySelectorAll("#portyaBody [data-ptyismert]").length,lepes:(document.querySelector("#portyaBody .ptyLepes li.most")||{}).textContent}));
  ok(t0.all==="terv"&&t0.form>=6&&t0.takt.length===6&&t0.takt.every(x=>x[1])&&t0.ism===3&&/Haditerv/.test(t0.lepes),"1. haditerv: felállások, 6 taktika pro/kontrával, 3 ismertség",t0);
  await p.evaluate(()=>{document.querySelector('#portyaBody [data-ptyform="442"]').click();document.querySelector('#portyaBody [data-ptytaktv="labdatartas"]').click();
    document.querySelector('#portyaBody [data-ptyismert="mester"]').click();document.getElementById("ptyTervKesz").click();});
  await p.waitForTimeout(500);
  const t1=await p.evaluate(()=>({all:S.futam.allapot,form,slotok:slots.map(s=>s.pos).join(","),akt:S.tactics.active,lv:S.tactics.levels,hit:[S.futam.hit,S.futam.hitMax],
    korok:S.futam.draft.korok.filter(k=>k.t==="xi").map(k=>k.pos).join(",")}));
  ok(t1.all==="draft"&&t1.form==="442"&&t1.korok===t1.slotok&&t1.slotok.split(",").length===11,"1. a felállás 4-4-2, a draft a posztjaira megy",t1);
  ok(t1.akt==="labdatartas"&&t1.lv.labdatartas===95&&Object.keys(t1.lv).filter(k=>k!=="labdatartas").every(k=>t1.lv[k]===60)&&t1.hit[0]===8&&t1.hit[1]===8,"1. Mesteri labdatartás: szint 95, a többi 60, ára −2 ❤️",{lv:t1.lv,hit:t1.hit});

  /* --- 2–3. a mátrix és a szorzók --- */
  const m=await p.evaluate(()=>{const K=Object.keys(TACTICS),o={};
    const _km=portyaKemiaMul;portyaKemiaMul=()=>1;   /* 1.0.13.3.05-től a kémia is szoroz — itt kivéve, a vizsgált hatás tisztán */
    o.sor=K.map(a=>{const r=K.filter(b=>b!==a).map(b=>portyaParharc(a,b));return [a,r.filter(x=>x>0).length,r.filter(x=>x<0).length,r.filter(x=>x===0).length];});
    o.anti=K.every(a=>K.every(b=>portyaParharc(a,b)===-portyaParharc(b,a)));
    for(let k=0;k<20&&portyaDraftFut();k++)document.querySelector('#portyaBody [data-ptylap="0"]').click();
    const F=S.futam,mind=[].concat(...F.terkep.sorok).filter(N=>N.t==="meccs"||N.t==="elit");
    o.stil=mind.every(N=>TACTICS[N.stilus])&&!!TACTICS[F.terkep.boss.stilus];
    const N=ptyKovMeccs();o.N=N.stilus;
    const jo=Object.keys(PORTYA_VERI).find(k=>PORTYA_VERI[k].indexOf(N.stilus)>=0),rossz=PORTYA_VERI[N.stilus][0];
    const T=portyaMeccsTerv(N);
    S.tactics.levels[jo]=95;S.tactics.active=jo;T.hozz="kiegy";o.jo=[portyaPercMul("own",10,0,0),portyaPercMul("opp",10,0,0)].map(x=>Math.round(x*1000)/1000);
    S.tactics.active=rossz;o.rossz=[portyaPercMul("own",10,0,0),portyaPercMul("opp",10,0,0)].map(x=>Math.round(x*1000)/1000);
    const semleges=Object.keys(TACTICS).find(k=>portyaParharc(k,N.stilus)===0);S.tactics.active=semleges;
    T.hozz="tamado";o.tamado=[portyaPercMul("own",10,0,0),portyaPercMul("opp",10,0,0)];T.hozz="ovatos";o.ovatos=[portyaPercMul("own",10,0,0),portyaPercMul("opp",10,0,0)];
    T.hozz="kiegy";S.tactics.active=F.terv.taktika;S.tactics.levels[jo]=60;portyaKemiaMul=_km;
    return o;});
  ok(m.sor.every(x=>x[1]===2&&x[2]===2&&x[3]===1)&&m.anti,"2. minden stílus 2 ellen jó, 2 ellen rossz, 1 ellen semleges; antiszimmetrikus",m.sor);
  ok(m.stil,"3. minden meccs-csomópontnak és a bossnak van stílusa");
  ok(m.jo[0]>1.19&&m.jo[1]<0.89&&m.rossz[0]===0.86&&m.rossz[1]===1.14,"3. jó párosítás (95): ~+20% / −12%, rossz: −14% / +14%",{jo:m.jo,rossz:m.rossz});
  ok(m.tamado[0]===1.2&&m.tamado[1]===1.25&&m.ovatos[0]===0.85&&m.ovatos[1]===0.8,"3. hozzáállás: Támadó +20% / +25%, Óvatos −15% / −20%",{t:m.tamado,o:m.ovatos});

  /* --- 4. a meccsterv a felületen --- */
  const mt=await p.evaluate(()=>{const N=portyaNode();portyaKepernyo();const o={};
    const pct=()=>{const t=(document.querySelector("#portyaBody .ptyEselySz")||{}).textContent||"";const m2=/győzelem (\d+)%/.exec(t);return m2?+m2[1]:null;};
    const jo=Object.keys(PORTYA_VERI).find(k=>PORTYA_VERI[k].indexOf(N.stilus)>=0),rossz=PORTYA_VERI[N.stilus][0];
    S.tactics.levels[jo]=90;S.tactics.levels[rossz]=90;
    document.querySelector(`#portyaBody [data-ptytakt="${jo}"]`).click();o.joPct=pct();o.joOn=!!document.querySelector(`#portyaBody [data-ptytakt="${jo}"].on`);
    document.querySelector(`#portyaBody [data-ptytakt="${rossz}"]`).click();o.rosszPct=pct();
    document.querySelector('#portyaBody [data-ptyhozz="tamado"]').click();o.hozz=S.futam.meccsTerv.hozz;
    document.querySelector(`#portyaBody [data-ptytakt="${jo}"]`).click();o.jo=jo;o.terv=JSON.stringify(S.futam.meccsTerv);
    return o;});
  ok(mt.joOn&&mt.joPct>mt.rosszPct&&mt.hozz==="tamado","4. a meccsterv választható; a jó párosítás nagyobb győzelmi esélyt mutat",mt);

  /* --- 5. élő meccs: kezdőrúgás, félidő, újratöltés --- */
  await p.evaluate(()=>document.getElementById("ptyMeccsBtn").click());await p.waitForTimeout(500);
  await p.evaluate(()=>{matchSpeedTickMs=()=>120;document.getElementById("kickBtn").click();});
  const akt=await p.evaluate(()=>S.tactics.active);
  ok(akt===mt.jo,"4. a kezdőrúgáskor a meccsterv taktikája az aktív",{akt,terv:mt.jo});
  let fel=null;
  for(let i=0;i<120&&!fel;i++){await p.waitForTimeout(200);fel=await p.evaluate(()=>document.getElementById("ptyFelido")?{t:_mElo&&_mElo.t,pl:S.playing}:null);}
  await p.waitForTimeout(900);
  const allo=await p.evaluate(()=>_mElo&&_mElo.t);
  ok(!!fel&&allo===fel.t,"5. a félidőben megjelenik az öltöző, és áll az óra",{fel,allo});
  await p.evaluate(()=>document.querySelector('#ptyFelido [data-ptyfel="zar"]').click());
  const log=await p.evaluate(()=>({log:_mElo.log,akt:portyaFelidoAkt(),mul:[portyaPercMul("own",60,0,0),portyaPercMul("opp",60,0,0)]}));
  ok(log.log.some(d=>d.k==="pty"&&d.v==="zar")&&log.akt==="zar","5. a döntés a naplóban",log.log);
  for(let i=0;i<40;i++){await p.waitForTimeout(150);if(await p.evaluate(()=>_mElo&&_mElo.t>=12))break;}
  /* újratöltés a második félidőben */
  await p.reload({waitUntil:"load"});await p.waitForTimeout(1500);
  await p.evaluate(()=>{const b=document.getElementById("heWayPortya");if(b)b.click();});await p.waitForLoadState("load");await p.waitForTimeout(3000);
  let r=null;
  for(let i=0;i<60;i++){await p.waitForTimeout(250);r=await p.evaluate(()=>({t:_mElo&&_mElo.t,pl:S.playing,f:!!document.getElementById("ptyFelido"),akt:portyaFelidoAkt()}));if(r.t>=13||!r.pl)break;}
  ok(r&&r.akt==="zar"&&!r.f,"5. újratöltés után a visszajátszás ugyanazt a beszédet alkalmazza, és nem kérdez újra",r);
  let vege=false;for(let i=0;i<150&&!vege;i++){await p.waitForTimeout(300);vege=await p.evaluate(()=>!S.playing&&S.futam.stat.meccs>=1);}
  const lv=await p.evaluate(()=>({lv:S.tactics.levels[S.tactics.active],akt:S.tactics.active}));
  ok(vege&&lv.lv>=93&&lv.lv<94,"4. a meccs után a használt taktika legalább +3 ismertség (90 → 93+; a karrier saját gyakorlása is hozzáad egy keveset)",lv);

  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
