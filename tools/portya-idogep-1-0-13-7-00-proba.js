/* ⏳ 1.0.13.7.00 — Időgép-kupa, I1: a váz
   KIMONDOTT KÉRÉS: „Kezdhetjük az időgép kupa fejlesztést közben." (terv: docs/kaland-mod-tervek.md 4.; döntések I-1…I-6;
   most: egyenes út korszakonként, a Labirintusból csak a motor)
   Amit mér:
     1. a kezdőlapon az Időgép indítható, a meccsszám (3/4/5) választható; az indítás 3 kis mai klubot ajánl (2020+);
     2. a klub valódi kerete a valódi Ratingekkel áll fel; utána a címer (Arculat), majd az 1. korszak útja;
     3. a 6 korszak útja egyenes (soronként egy csomópont), N meccs a kor kereteivel (évszám a korszakban), a végén a kor
        bossa (Ahanycapat · Betonfal · Gépezet · Présgép · Fergie-idő · Passzlabirintus), a 6. után a döntő (⌛);
     4. győzelem után zsákmány: 3 játékos a legyőzött csapat keretéből, valódi Ratinggel; a választott a posztja
        leggyengébb kezdőjének helyére jön, 3 meccs múlva visszamegy, és a régi embered visszaáll; elutasítható;
     5. a boss legyőzése után is zsákmány, utána a korszak vége; a nehézség korszakonként +PORTYA_IDO_NO;
     6. nincs ereklye, érme-sáv, Fejlesztőközpont, klub-kémia; a végigjátszás (31 meccs) a döntő megnyerésével győzelem;
     7. mentés + újratöltés után ugyanott (kölcsönnel együtt);
     8. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9766);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");if(!sessionStorage.getItem("ptyProba")){localStorage.removeItem("30-0-save-v1-portya");sessionStorage.setItem("ptyProba","1");}}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. indítás --- */
  const s1=await p.evaluate(()=>{PORTYA_IDOGEP_LATHATO=true;   /* 1.0.13.10.01-től rejtve: a próba bekapcsolja */
    S.futam=null;portyaKepernyo();const o={gomb:!!document.getElementById("ptyIdoBtn"),chip:[...document.querySelectorAll("[data-ptyidom]")].map(x=>x.dataset.ptyidom)};
    document.querySelector('[data-ptyidom="3"]').click();document.getElementById("ptyIdoBtn").click();const F=S.futam;
    o.tipus=F.tipus;o.allapot=F.allapot;o.m=F.idoMeccs;o.klubok=F.klubAjanlat.map(x=>x.klub+" "+x.szezon);
    o.mai=F.klubAjanlat.every(x=>portyaSzezonEv(portyaSquad(x.klub,x.szezon))>=2020);o.gombok=document.querySelectorAll("[data-ptyidoklub]").length;return o;});
  ok(s1.gomb&&s1.chip.join()==="3,4,5"&&s1.tipus==="idogep"&&s1.allapot==="idoklub"&&s1.m===3&&s1.mai&&s1.gombok===3,"1. az Időgép indítható (3/4/5 meccs), 3 kis mai klubot ajánl",s1);

  /* --- 2. klub → keret → címer → út --- */
  const s2=await p.evaluate(()=>{const F=S.futam;const A=F.klubAjanlat[0];document.querySelector('[data-ptyidoklub="0"]').click();
    const q=portyaSquad(A.klub,A.szezon);const o={team:teamName,klub:A.klub,fazis:F.fazis};
    const real=new Map(q.players.map(x=>[x.n,x.ovr]));
    o.xiValodi=slots.filter(sl=>sl&&sl.player).every(sl=>real.has(sl.player.n)&&portyaR(sl.player)===real.get(sl.player.n));
    o.xi=slots.filter(sl=>sl&&sl.player).length;
    portyaArculatKihagy();o.fazis2=F.fazis;o.emelet=F.emelet;o.osztaly=F.osztaly;
    o.alap=F.alap;o.ero=F.keretEro;o.celres=F.celres;return o;});
  ok(s2.team===s2.klub&&s2.fazis==="arculat"&&s2.xi===11&&s2.xiValodi&&s2.fazis2==="terkep"&&s2.emelet===1&&!s2.osztaly,"2. a klub valódi kerete, valódi Ratingekkel; címer, aztán az 1. korszak",s2);
  ok(Math.abs(s2.alap-(s2.ero-s2.celres))<0.11,"2. célréses nehézség: alap = meccserő − célrés",s2);

  /* --- 3. a korszakok útja --- */
  const s3=await p.evaluate(()=>{const F=S.futam,o={};const t0=F.terkep;
    o.egyenes=t0.sorok.every(r=>r.length===1)&&t0.sorok.length===F.idoMeccs;
    const K=PORTYA_KORSZAK[0];o.evek=t0.sorok.map(r=>portyaSzezonEv(portyaSquad(r[0].klub,r[0].szezon)));
    o.korszakban=o.evek.every(y=>y>=K.ev[0]-5&&y<=K.ev[1]+5);o.boss=t0.boss.boss;
    /* minden korszak tervét legeneráljuk */
    o.bossok=[];const e0=F.emelet,a0=F.alap;
    for(let e=1;e<=6;e++){F.emelet=e;const T=portyaUtGen(F);o.bossok.push(T.boss.boss);if(e===6)o.vegso=T.vegso&&T.vegso.boss;
      const KK=PORTYA_KORSZAK[e-1];o["k"+e]=T.sorok.map(r=>portyaSzezonEv(portyaSquad(r[0].klub,r[0].szezon))).every(y=>y>=KK.ev[0]-10&&y<=KK.ev[1]+10);}
    F.emelet=e0;F.alap=a0;
    o.ui={erme:!!document.querySelector("#portyaBody .ptyErme b"),fejl:!!document.getElementById("ptyFejlBtn"),ereklye:!!document.querySelector("#portyaBody .ptyEreklyeSav"),kemia:!!document.querySelector("#portyaBody .ptyKem"),
      lepes:[...document.querySelectorAll("#portyaBody .ptyLepes li")].map(x=>x.textContent.replace("✓ ","")).join(",")};
    return o;});
  ok(s3.egyenes&&s3.korszakban&&s3.boss==="ahanycapat","3. az 1. korszak: egyenes út, N meccs az 50-es évek kereteivel, a végén az Ahanycapat",s3);
  ok(s3.bossok.join()==="ahanycapat,betonfal,gepezet,presgep,fergie,passz"&&s3.vegso==="idobajnok"&&[1,2,3,4,5,6].every(e=>s3["k"+e]),"3. hat korszak a saját kereteivel és bossával, a 6. után a döntő (⌛ Az Idő Bajnoka)",s3.bossok);
  ok(!s3.ui.fejl&&!s3.ui.kemia&&s3.ui.lepes==="Klub,Címer,Korszakok,Döntő","6. nincs Fejlesztőközpont, klub-kémia; a lépés-sáv az Időgépé",s3.ui);

  /* --- 4. zsákmány és időkölcsön --- */
  const s4=await p.evaluate(()=>{const F=S.futam,o={};const N=ptyKovMeccs();portyaEredmeny(2,0);portyaKepernyo();
    o.fazis=F.fazis;o.tip=F.ajanlat&&F.ajanlat.tip;const q=portyaSquad(N.klub,N.szezon);const real=new Map(q.players.map(x=>[x.n,x.ovr]));
    o.lapok=F.ajanlat.lapok.map(l=>[l.n,l.r]);o.valodi=F.ajanlat.lapok.every(l=>real.get(l.n)===l.r);o.gombok=document.querySelectorAll("[data-ptyzs]").length;
    const L=F.ajanlat.lapok[F.ajanlat.lapok.length-1];const e=careerPool[L.n];const h=portyaKolcsonHely(F,e);const regi=slots[h].player.n;
    document.querySelector(`[data-ptyzs="${F.ajanlat.lapok.length-1}"]`).click();
    o.be=slots[h].player.n===L.n&&portyaR(slots[h].player)===L.r;o.kolcson=JSON.parse(JSON.stringify(F.kolcson));o.regi=regi;o.hely=h;
    o.sav=(document.querySelector("#portyaBody .ptyEreklyek")||{}).textContent;
    return o;});
  ok(s4.fazis==="jutalom"&&s4.tip==="zsakmany"&&s4.lapok.length===3&&s4.valodi&&s4.gombok===4,"4. győzelem után zsákmány: 3 játékos a legyőzött keretből, valódi Ratinggel (+ elutasítás)",s4);
  ok(s4.be&&s4.kolcson.length===1&&s4.kolcson[0].maradt===3&&/Időkölcsön/.test(s4.sav||""),"4. a választott a posztja leggyengébb kezdője helyére jön, 3 meccsre; a sáv mutatja",s4);

  /* --- 7. mentés + újratöltés --- */
  await p.evaluate(()=>{try{saveGameNow();}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const s7=await p.evaluate(()=>({tipus:S.futam&&S.futam.tipus,kolcson:S.futam&&S.futam.kolcson,fej:(document.querySelector("#portyaBody .ptyFej")||{}).textContent,
    bent:S.futam&&S.futam.kolcson&&slots.some(sl=>sl&&sl.player&&sl.player.n===S.futam.kolcson[0].n)}));
  ok(s7.tipus==="idogep"&&s7.kolcson&&s7.kolcson.length===1&&s7.bent&&/IDŐGÉP/.test(s7.fej||""),"7. újratöltés után ugyanott, a kölcsönzött a csapatban",s7);

  const s4b=await p.evaluate(()=>{const F=S.futam,o={};const k=F.kolcson[0];
    for(let m=0;m<3;m++){ptyKovMeccs();portyaEredmeny(1,0);if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);}
    o.kolcson=F.kolcson.length;o.regiVissza=slots[k.hely].player.n===k.regi;o.fazis=F.fazis;o.emelet=F.emelet;return o;});
  ok(s4b.kolcson===0&&s4b.regiVissza,"4. 3 meccs után visszahúzza az idő: a régi embered visszaáll (az elutasítás is működik)",s4b);

  /* --- 5. a boss után zsákmány, aztán a korszak vége; a görbe --- */
  const s5=await p.evaluate(()=>{const F=S.futam,o={};
    o.f0=F.fazis;
    if(F.fazis==="emeletVege"){o.korszakVege=true;}
    o.txt=(document.querySelector("#portyaBody .ptyVegeC")||{}).textContent||"";portyaKepernyo();o.txt=(document.querySelector("#portyaBody .ptyVegeC")||{}).textContent||"";
    const a1=F.alap;document.getElementById("ptyEmeletBtn").click();o.emelet=F.emelet;o.alap=[a1,F.alap,F.alap1];o.no=PORTYA_IDO_NO;
    o.boss=F.terkep.boss.boss;return o;});
  ok(s5.korszakVege&&/50-es évek/.test(s5.txt)&&s5.emelet===2&&s5.boss==="betonfal"&&Math.abs(s5.alap[1]-(s5.alap[2]+s5.no))<0.11,"5. a boss után a korszak vége; a 2. korszak a Betonfallal, az út +PORTYA_IDO_NO",s5);
  const s5b=await p.evaluate(()=>{const F=S.futam;F.emelet=1;F.fazis="terkep";F.terkep=portyaUtGen(F);F.poz={sor:-1,j:-1};
    const N=ptyBosshoz();portyaEredmeny(3,0);return {fazis:F.fazis,tip:F.ajanlat&&F.ajanlat.tip,vissza:F.ajanlat&&F.ajanlat.vissza,boss:N&&N.boss};});
  ok(s5b.fazis==="jutalom"&&s5b.tip==="zsakmany"&&s5b.vissza==="emeletVege","5. a boss legyőzése után is zsákmány (utána a korszak vége)",s5b);

  /* --- 6. végigjátszás --- */
  const s6=await p.evaluate(()=>{const F=S.futam;portyaZsakmanyValaszt(-1);let m=0;
    for(let k=0;k<200&&F.allapot==="fut";k++){
      if(F.fazis==="emeletVege"){portyaUjEmelet();continue;}
      if(F.fazis==="jutalom"){portyaZsakmanyValaszt(0);continue;}
      if(F.fazis==="arculat"){portyaArculatKihagy();continue;}
      if(F.fazis==="terkep"){const el=portyaElerheto(F);if(!el.length)break;portyaLep(el[0].sor,el[0].j);continue;}
      if(F.fazis==="meccs"){F.hit=10;portyaEredmeny(3,0);m++;continue;}
      break;}
    return {allapot:F.allapot,emelet:F.emelet,meccs:F.stat.meccs,erek:(F.ereklyek||[]).length};});
  ok(s6.allapot==="gyozelem"&&s6.emelet===6&&s6.erek===0,"6. végigjátszva: 6 korszak és a döntő megnyerése — győzelem; ereklye nincs",s6);

  ok(errs.length===0,"8. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
