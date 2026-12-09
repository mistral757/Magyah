/* 🐞 1.0.13.5.02 — a Portya-tesztjáték jegyzetei
   Amit mér:
     1. „A kezdőlapon eltűnt a három út a kezdőrúgásig teljesen, kivéve valamiért az én dev módos verziómon" — egy friss
        eszközön (a lépcsők előtt) is látszik a szakasz, mind a három úttal;
     2. „Legyenek real ratingek … szezonindításkor … leesett a csapat ratingje" — a draft-lap Ratingje a lap idényének
        valódi Ratingje; a kiválasztott játékos ezzel lép be, és a draft vége (szezonindítás) meg egy meccs után is ennyi
        marad; a padkiegészítők és a felkínált játékosok a kezdők átlagához mérnek;
     3. „Legyenek a győztes meccsek után ládába rejtve a jutalmak, és a jutalmak típusai szerint legyenek különböző
        színűek" — zárt, típus-színű ládák; a tartalom nyitás előtt nincs a lapon; nyitás után kiderül (a többi is,
        halványan), „Elviszem" adja; újratöltés után a nyitott láda nyitva marad;
     4. „Jelezze piros és zöld nyíl mint a cserénél" — a játékos-ajánlatban ▲ zöld az érkező, ▼ piros a te játékosod;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9762);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1500);

  /* --- 1. friss eszköz: a három út --- */
  const k=await p.evaluate(()=>{const s=document.getElementById("heWaySect"),u=unlockState();
    const lat=e=>!!(e&&e.offsetParent&&!e.closest(".hide"));
    return {d1:u.d1||0,lepcso:(u.d1||0)<UNLOCK_STEPS,szakasz:lat(s),
      utak:["heWayPortya","heWay1v1"].map(id=>lat(document.getElementById(id))).concat([lat(document.querySelector('#heWaySect [data-heway="pyr"]'))]),
      cim:s&&s.querySelector(".heH").textContent,tool:document.querySelector("#heToolSect .heLbl").textContent};});
  ok(k.lepcso&&k.szakasz&&k.utak.every(Boolean)&&/Három út/.test(k.cim)&&k.tool==="( B )","1. friss eszközön (a lépcsők előtt) is ott a „Három út a kezdőrúgásig\" mind a három úttal",k);

  await p.evaluate(()=>{try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}document.getElementById("heWayPortya").click();});
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 2. valódi ratingek --- */
  const r=await p.evaluate(()=>{portyaUjFutam({osztaly:"villam",mag:77});portyaTervKesz();const kart=[],o={rossz:[]};
    while(portyaDraftFut()){const D=S.futam.draft;
      D.lapok.forEach(L=>{if(portyaLapR(L)!==L.ref)o.rossz.push([L.n,portyaLapR(L),L.ref]);});
      const L=D.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].ref-a[0].ref)[0];
      const lapTxt=[...document.querySelectorAll("#portyaBody .ptyLapR,#portyaBody .ptyLap .jkR")   /* 🎴 1.0.13.15.00: a Rating a kártya bal felső sarkában */].map(e=>e.textContent);
      if(!lapTxt.includes(String(L[0].ref)))o.rossz.push(["kijelzo",L[0].n,lapTxt.join(",")]);
      kart.push([L[0].n,L[0].ref]);portyaDraftValaszt(L[1]);portyaKepernyo();}
    const xi=()=>slots.filter(s=>s&&s.player).map(s=>s.player);
    const most=()=>kart.slice(0,11).map(([n])=>{const p=xi().find(x=>x.n===n);return p?portyaR(p):null;});
    o.kartya=kart.slice(0,11).map(x=>x[1]);o.vege=most();o.ero=S.futam.keretEro;o.alap=S.futam.alap;o.celres=S.futam.celres;
    const atl=portyaXiAtl();o.atl=atl;
    o.pad=BENCH_CATS.map(c=>BENCH[c.key]).filter(Boolean).filter(p=>!kart.some(x=>x[0]===p.n)).map(p=>portyaR(p));
    ptyKovMeccs();portyaEredmeny(2,0);o.meccsUtan=most();
    /* a felkínált játékosok a kezdők átlagához mérnek */
    const F=S.futam;const R=[];for(let i=0;i<30;i++){const n=portyaJatekosJelolt(mulberry32(i+1),-4,2);if(n)R.push(careerPool[n].startRating);}
    o.jelolt=[Math.min(...R),Math.max(...R),R.length];return o;});
  ok(r.rossz.length===0,"2. a draft-lap Ratingje a lap idényének valódi Ratingje (a lapon is ez áll)",r.rossz.slice(0,4));
  ok(r.vege.join()===r.kartya.join()&&r.meccsUtan.join()===r.kartya.join(),"2. a kiválasztott játékos a lap Ratingjével lép be, és a szezonindítás meg egy meccs után is annyi marad",{kartya:r.kartya,vege:r.vege,meccsUtan:r.meccsUtan});
  ok(r.ero>=83&&Math.abs(r.alap-(r.ero-r.celres))<0.11,"2. a valódi Ratingekkel erős a keret, az út a célréssel követi",{ero:r.ero,alap:r.alap,celres:r.celres});
  ok(r.jelolt[2]>0&&r.jelolt[0]>=r.atl-4&&r.jelolt[1]<=r.atl+2&&r.pad.every(x=>x>=r.atl-17),"2. a felkínált játékosok és a padkiegészítők a kezdők átlagához mérnek",{atl:r.atl,jelolt:r.jelolt,pad:r.pad});

  /* --- 3. ládák --- */
  const l=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;ptyKovMeccs();portyaEredmeny(3,0);ptyExtraKihagy();portyaKepernyo();
    const o={fazis:F.fazis};const A=F.ajanlat;
    const gombok=[...document.querySelectorAll("#portyaBody [data-ptylada]")];
    o.db=gombok.length;o.lapok=A.lapok.map(x=>x.t);
    o.szin=gombok.map(g=>g.style.getPropertyValue("--lc").trim());o.vart=A.lapok.map(x=>PORTYA_LADA[x.t].col);
    const jat=A.lapok.find(x=>x.t==="jatekos");
    o.rejtett=!jat||document.getElementById("portyaBody").textContent.indexOf(fullName(jat.n))<0;
    o.skip=!!document.getElementById("ptyJutSkip");
    const i=A.lapok.findIndex(x=>x.t==="jatekos");o.i=i<0?0:i;
    gombok[o.i].click();
    o.nyit=F.ajanlat.nyit;o.nyitott=!!document.querySelector("#portyaBody .ptyLadaTest.nyit");
    o.elviszem=!!document.querySelector(`#portyaBody [data-ptyjut="${o.i}"]`);
    o.tobbi=document.querySelectorAll("#portyaBody .ptyLap.elk").length;
    o.felfedve=!jat||document.getElementById("portyaBody").textContent.indexOf(fullName(jat.n))>=0;
    o.skip2=!!document.getElementById("ptyJutSkip");
    /* még egy nyitás nem megy */
    portyaJutalomNyit((o.i+1)%A.lapok.length);o.nyit2=F.ajanlat.nyit;
    saveGame();try{saveGameNow();}catch(e){}return o;});
  ok(l.fazis==="jutalom"&&l.db===l.lapok.length&&l.db>=2&&l.szin.join()===l.vart.join()&&new Set(l.vart).size===new Set(l.lapok).size,"3. győzelem után zárt ládák, a jutalom fajtája szerinti színnel",l);
  ok(l.rejtett&&l.skip,"3. nyitás előtt a tartalom nincs a lapon; kihagyható",l);
  ok(l.nyit===l.i&&l.nyitott&&l.elviszem&&l.felfedve&&l.tobbi===l.db-1&&!l.skip2&&l.nyit2===l.i,"3. egy láda nyitható: kiderül a tartalma (a többi halványan), „Elviszem\"",l);
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const l2=await p.evaluate(()=>{const F=S.futam,o={nyit:F.ajanlat&&F.ajanlat.nyit,lada:!!document.querySelector("#portyaBody .ptyLadaTest.nyit")};
    const L=F.ajanlat.lapok[F.ajanlat.nyit];const kesz=fullCareerRoster().filter(Boolean).map(p=>p.n);
    document.querySelector(`#portyaBody [data-ptyjut="${F.ajanlat.nyit}"]`).click();
    o.fazis=F.fazis;o.bent=L.t!=="jatekos"||fullCareerRoster().filter(Boolean).some(p=>p.n===L.n);return o;});
  ok(l2.lada&&l2.fazis==="terkep"&&l2.bent,"3. újratöltés után is nyitva; az „Elviszem\" a jutalmat adja, és vissza a térképre",l2);

  /* --- 4. ▲ / ▼ --- */
  const c=await p.evaluate(()=>{const F=S.futam;const n=portyaJatekosJelolt(mulberry32(9),-4,2);const e=careerPool[n],H=portyaCsereHely(e);
    const d=document.createElement("div");d.innerHTML=portyaJatLap(n);document.body.appendChild(d);
    const be=d.querySelector(".ptyCsBe"),ki=d.querySelector(".ptyCsKi");
    const o={be:be&&be.textContent,ki:ki&&ki.textContent,beSzin:be&&getComputedStyle(be.querySelector("b")).color,kiSzin:ki&&getComputedStyle(ki.querySelector("b")).color,
      sajat:H&&shortName(H.p.n),uj:fullName(n)};d.remove();return o;});
  ok(c.be&&/▲/.test(c.be)&&c.be.indexOf(c.uj)>=0&&c.ki&&/▼/.test(c.ki)&&c.ki.indexOf(c.sajat)>=0&&/tiéd/.test(c.ki)
    &&c.beSzin==="rgb(62, 224, 122)"&&c.kiSzin==="rgb(255, 77, 77)","4. a játékos-ajánlat: ▲ zöld az érkező, ▼ piros a te játékosod",c);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
