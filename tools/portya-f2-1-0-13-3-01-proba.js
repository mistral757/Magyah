/* 🗺️ 1.0.13.3.01 — PORTYA, F2: osztályok és draft
   KIMONDOTT KÉRÉS (a döntések): L-1 „3 nyitott osztály (Bombázók, Beton, Villám)", L-2 „draft 11+3 kör, csábító lappal"
   Amit mér:
     1. a start-képernyőn a három osztály választható (egy kijelölt), az Indulás a kijelölttel indul;
     2. a draft 14 kör (11 kezdő hely sorban + 3 csere-kör); körönként 3 sima lap + 1 csábító; a kezdő-kör
        lapjai az adott poszt játékosai; a Beton a kapus-körben kedvelt (erősebb) lapot ad;
     3. félbehagyott draft: haza, újratöltés, „Folytatás →" — ugyanaz a kör, ugyanazok a lapok;
     4. a csábító lap: −1 ❤️ és a felső határ is −1; 6 ❤️-es felső határnál már nem választható
        (a gomb tiltott, és a választás nem történik meg);
     5. a draft végén: 11 kezdő a helyén, 7 csere (3 választott + kiegészítők), a kapitány a kezdők legjobbja,
        az út rögzített alapon (74), és a futam „fut" állapotban van;
     6. az osztály a meccs-pillanatképben: a Beton szorzói (0,94 / 0,84) a buildMatchSnapshot-ban;
        a fejléc és a jelvény az osztályt és a következő meccset mutatja;
     7. ugyanaz a mag és osztály → ugyanazok a lapok (determinizmus);
     8. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9742);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
const KEP=process.env.KEP||"";
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,700):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. az osztályok --- */
  const o1=await p.evaluate(()=>{const B=[...document.querySelectorAll("#portyaBody [data-ptyoszt]")];
    return {n:B.length,kulcs:B.map(b=>b.dataset.ptyoszt),on:B.filter(b=>b.classList.contains("on")).length};});
  ok(o1.n===3&&o1.kulcs.join()==="bombazok,beton,villam"&&o1.on===1,"1. három osztály, egy kijelölve",o1);
  await p.evaluate(()=>document.querySelector('#portyaBody [data-ptyoszt="beton"]').click());await p.waitForTimeout(300);
  const o2=await p.evaluate(()=>({on:document.querySelector('#portyaBody .ptyOsztB.on').dataset.ptyoszt,ind:!!document.getElementById("ptyIndulBtn")}));
  ok(o2.on==="beton"&&o2.ind,"1. a Beton kijelölhető, az Indulás megmarad",o2);
  await p.evaluate(()=>document.getElementById("ptyIndulBtn").click());await p.waitForTimeout(1500);
  /* 1.0.13.3.04-től a draft előtt a haditerv jön: az alapbeállítással tovább */
  await p.evaluate(()=>{const b=document.getElementById("ptyTervKesz");if(b)b.click();});await p.waitForTimeout(400);

  /* --- 2. a draft --- */
  const d=await p.evaluate(()=>{const F=S.futam,D=F.draft,L=D.lapok;
    return {all:F.allapot,osz:F.osztaly,korok:D.korok.length,xi:D.korok.filter(k=>k.t==="xi").length,pad:D.korok.filter(k=>k.t==="pad").length,
      lapok:L.length,csab:L.filter(x=>x.csabito).length,utolsoCsab:!!L[L.length-1].csabito,
      pos0:D.korok[0].pos,lapPos:L.filter(x=>!x.csabito).map(x=>x.pos),kedv:L.filter(x=>!x.csabito&&x.kedv).length,
      gombok:document.querySelectorAll("#portyaBody [data-ptylap]").length,
      sima:L.filter(x=>!x.csabito).map(x=>x.r),csabR:L.filter(x=>x.csabito).map(x=>x.r)};});
  ok(d.all==="draft"&&d.osz==="beton"&&d.korok===14&&d.xi===11&&d.pad===3,"2. a draft 14 kör (11 + 3), Beton",d);
  ok(d.lapok===4&&d.csab===1&&d.utolsoCsab&&d.gombok===4,"2. körönként 3 sima lap + 1 csábító",d);
  ok(d.pos0==="KP"&&d.lapPos.every(x=>x==="KP"),"2. a kapus-kör lapjai kapusok",d.lapPos);
  ok(d.kedv>=1,"2. a Beton a kapus-körben kedvelt lapot ad",d.kedv);
  ok(Math.max(...d.csabR)>Math.max(...d.sima),"2. a csábító lap erősebb a sima lapoknál",{sima:d.sima,csab:d.csabR});
  if(KEP){fs.mkdirSync(KEP,{recursive:true});await p.screenshot({path:path.join(KEP,"draft.png")});}
  /* 1. kör: a csábító (→ 9 ❤️), aztán 4 kör az első sima lappal */
  const cs1=await p.evaluate(()=>{document.querySelector('#portyaBody .ptyLap.csab').click();return {hit:S.futam.hit,hitMax:S.futam.hitMax,kor:S.futam.draft.kor,kp:slots[0].player&&slots[0].player.pos[0]};});
  ok(cs1.hit===9&&cs1.hitMax===9&&cs1.kor===1,"4. a csábító lap: −1 ❤️, a felső határ is 9",cs1);
  await p.evaluate(()=>{for(let k=0;k<4;k++)document.querySelector('#portyaBody [data-ptylap="0"]').click();});
  const elotte=await p.evaluate(()=>({kor:S.futam.draft.kor,lapok:S.futam.draft.lapok.map(x=>x.n),hit:S.futam.hit}));

  /* --- 3. félbehagyott draft --- */
  await p.evaluate(()=>document.getElementById("ptyHazaBtn").click());await p.waitForLoadState("load");await p.waitForTimeout(2200);
  const go=await p.evaluate(()=>document.querySelector("#heWayPortya .heGo").textContent);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const utana=await p.evaluate(()=>({kor:S.futam.draft.kor,lapok:S.futam.draft.lapok.map(x=>x.n),hit:S.futam.hit,
    lathato:!!document.querySelector("#portyaBody [data-ptylap]"),xi:slots.filter(s=>s&&s.player).length}));
  ok(go==="Folytatás →"&&utana.lathato&&utana.kor===elotte.kor&&JSON.stringify(utana.lapok)===JSON.stringify(elotte.lapok)&&utana.hit===elotte.hit&&utana.xi===5,
    "3. újratöltés után ugyanaz a kör, ugyanazok a lapok, a választottak a helyükön",{go,elotte,utana});

  /* --- 4. a csábító határa: még 3 csábító (→ 6), aztán tiltott --- */
  await p.evaluate(()=>{for(let k=0;k<3;k++){const c=document.querySelector('#portyaBody .ptyLap.csab');if(c&&!c.disabled)c.click();}});
  const cs2=await p.evaluate(()=>{const c=document.querySelector('#portyaBody .ptyLap.csab');const kor=S.futam.draft.kor;
    if(c)c.click();return {hitMax:S.futam.hitMax,hit:S.futam.hit,tiltott:!!(c&&c.disabled),kor0:kor,kor1:S.futam.draft.kor,csabitok:S.futam.draft.csabitok};});
  ok(cs2.hitMax===6&&cs2.hit===6&&cs2.tiltott&&cs2.kor0===cs2.kor1&&cs2.csabitok===4,"4. 6 ❤️-es felső határnál a csábító tiltott, és nem választható",cs2);

  /* --- 5. a draft vége --- */
  await p.evaluate(()=>{for(let k=0;k<20&&portyaDraftFut();k++)document.querySelector('#portyaBody [data-ptylap="0"]').click();});
  await p.evaluate(()=>{const b=document.getElementById("ptyArcKihagy");if(b)b.click();});   /* 1.0.13.3.06-tól: az arculat-lépés */
  await p.waitForTimeout(1200);
  const v=await p.evaluate(()=>{const F=S.futam;const xi=slots.filter(s=>s&&s.player);
    const best=Math.max(...xi.map(s=>s.player.ovr));
    return {all:F.allapot,xi:xi.length,helyen:xi.filter(s=>s.player.pos.indexOf(s.pos)>=0).length,
      pad:Object.values(BENCH).filter(Boolean).length,padValasztott:F.draft.valasztott.slice(11).filter(n=>Object.values(BENCH).some(x=>x&&x.n===n)).length,
      kap:slots[captainIdx]&&slots[captainIdx].player&&slots[captainIdx].player.ovr===best,
      alap:F.alap,ut:F.terkep.sorok[0].map(N=>[N.t,N.ovr]).concat([[F.terkep.boss.t,F.terkep.boss.ovr]]),ero:F.keretEro,hit:F.hit,
      meccsBtn:document.querySelectorAll("#portyaBody .ptyTN.elr").length>0};});
  ok(v.all==="fut"&&v.xi===11&&v.helyen===11&&v.meccsBtn,"5. a draft végén 11 kezdő a posztján, indulhat az út",v);
  ok(v.pad===7&&v.padValasztott===3,"5. 7 csere: a 3 választott és a kiegészítők",v);
  ok(v.kap,"5. a kapitány a kezdők legjobbja");
  /* 1.0.13.3.02-től: térkép; az 1. sor 74 − 4 = 70, a boss 74 − 2,5 = 71,5 */
  const bossOvr=v.ut[v.ut.length-1];
  /* 1.0.13.3.07-től célréses alap: a keret meccsereje − a fokozat célrése; az 1. sor alap − 1,5, a boss alap + 0,5 */
  const AL=await p.evaluate(()=>Math.round((S.futam.keretEro-nfCel(S.futam.nf,1))*10)/10);
  const r1=x=>Math.round(x*10)/10;
  ok(v.alap===AL&&bossOvr[0]==="boss"&&bossOvr[1]===r1(AL+2.5)&&v.ut[0][1]===r1(AL-1.5)&&v.hit===6,"5. az út a célréses alapon (keret − célrés; 1. sor −1,5, boss +2,5 — 🐞 1.0.13.15.04), a Hit a csábítók után 6",{AL,ut:v.ut});

  /* --- 6. az osztály hatása és a fejléc --- */
  const h=await p.evaluate(()=>{const MS=buildMatchSnapshot();
    return {own:Math.round(MS.ownGoalMult/(styleOwnGoalMult()*ultraOwnMult())*1000)/1000,opp:Math.round(MS.oppGoalMult/styleOppGoalMult()*1000)/1000,
      sub:document.getElementById("hdrTeamSub").textContent,badge:document.getElementById("oppRatingBadge").textContent,
      chip:document.querySelector("#portyaBody .ptyFej .ptyChip").textContent};});
  ok(h.own===0.94&&h.opp===0.84,"6. a Beton szorzói a meccs-pillanatképben",h);
  ok(/Beton/.test(h.sub)&&/térkép/.test(h.badge)&&/Beton/.test(h.chip),"6. a fejléc, a jelvény és a csip az osztályt / a térképet mutatja",h);
  if(KEP)await p.screenshot({path:path.join(KEP,"ut.png")});

  /* --- 7. determinizmus --- */
  const det=await p.evaluate(()=>{portyaUjFutam({osztaly:"villam",mag:4242});portyaTervKesz();const a=S.futam.draft.lapok.map(x=>x.n+":"+x.r);
    portyaUjFutam({osztaly:"villam",mag:4242});portyaTervKesz();const b=S.futam.draft.lapok.map(x=>x.n+":"+x.r);
    portyaUjFutam({osztaly:"villam",mag:4243});portyaTervKesz();const c=S.futam.draft.lapok.map(x=>x.n+":"+x.r);
    return {egyezik:JSON.stringify(a)===JSON.stringify(b),mas:JSON.stringify(a)!==JSON.stringify(c)};});
  ok(det.egyezik&&det.mas,"7. ugyanaz a mag → ugyanazok a lapok, más mag → mások",det);

  ok(errs.length===0,"8. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
