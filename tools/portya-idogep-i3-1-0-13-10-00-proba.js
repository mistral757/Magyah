/* ⏳ 1.0.13.10.00 — Időgép-kupa, I3: a jövőbeli önmagad, Legenda-album, szinergiák, az időutazó (3D)
   KIMONDOTT KÉRÉS: „Mehet az i2 és i3" (terv: docs/kaland-mod-tervek.md 4.4–4.6; I-5)
   Amit mér:
     1. (I-5) megnyert portya nélkül a döntő az Idő Bajnoka; egy megnyert portya után a legjobb csapat elmentődik (csak
        ha jobb a korábbinál), és a következő Időgép döntője „<klub> (Jövő)": a kezdője a mentett csapat, valódi nevekkel
        a jelenetekhez is (findSquadByOppName); az erő a célréses görbéé;
     2. 📖 a Legenda-album a kezdőlapon (üresen magyarázat, kitöltve kártyák, többszöri véglegesítés számolva) és a
        „jövőbeli önmagad" sora;
     3. 🔗 szinergiák: klubhűség (+4%), nemzet (+3%), korszak-hármas (+5%), együtt legfeljebb +12%; a gólesélybe kötve;
        a sávban látszanak;
     4. 🎩 az időutazó minden korszak elején: a doboz a térkép fölött, a 3D felvétel (idoutazo, időkapu) elindul, a
        „Értem" után eltűnik, a következő korszakban újra jön; kamerák nélkül állókép;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9778);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");
    localStorage.removeItem("30-0-save-v1-portya");localStorage.removeItem("magyah_legenda_album_v1");localStorage.removeItem("magyah_portya_legjobb_v1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. a jövőbeli önmagad --- */
  const t1=await p.evaluate(()=>{const o={};
    portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:0,mag:111});portyaArculatKihagy();let F=S.futam;
    F.emelet=6;o.elotte=portyaUtGen(F).vegso.boss;o.elotteJovo=!!portyaUtGen(F).vegso.jovo;
    /* a végső győzelem: elmentődik a legjobb */
    F.terkep=portyaUtGen(F);F.alap=F.alap;const V=ptyVegsohoz();portyaEredmeny(2,0);o.allapot=F.allapot;o.uj=F.ujLegjobb;
    const J=portyaLegjobb();o.J=J&&{klub:J.klub,xi:J.xi.length,ero:J.ero};
    /* gyengébb csapattal nyert portya nem írja felül */
    const r0=J.ero;J.ero=999;localStorage.setItem("magyah_portya_legjobb_v1",JSON.stringify(J));
    portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:1,mag:222});portyaArculatKihagy();F=S.futam;o.nemIrta=!portyaLegjobbMent(F);
    J.ero=r0;localStorage.setItem("magyah_portya_legjobb_v1",JSON.stringify(J));
    /* az új portya döntője */
    portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:2,mag:333});portyaArculatKihagy();F=S.futam;F.emelet=6;const T=portyaUtGen(F);
    o.vegso={nev:T.vegso.nev,jovo:T.vegso.jovo,becenev:T.vegso.becenev,d:T.vegso.d,ovr:T.vegso.ovr,alap:F.alap};
    const sq=findSquadByOppName(T.vegso.nev);o.sq=sq&&sq.players.length;o.sqNevek=sq&&sq.players.every(x=>J.xi.some(y=>y.n===x.n));
    o.sima=!!findSquadByOppName("FC Barcelona (2014/15)");
    return o;});
  ok(t1.elotte==="idobajnok"&&!t1.elotteJovo,"1. megnyert portya nélkül a döntő az Idő Bajnoka",t1);
  ok(t1.allapot==="gyozelem"&&t1.uj&&t1.J&&t1.J.xi===11&&t1.nemIrta,"1. a megnyert portya legjobb csapata elmentődik (csak ha jobb a korábbinál)",t1);
  ok(t1.vegso.jovo&&/\(Jövő\)$/.test(t1.vegso.nev)&&t1.vegso.becenev==="A jövőbeli önmagad"&&Math.abs(t1.vegso.ovr-(t1.vegso.alap+t1.vegso.d))<0.11&&t1.sq===11&&t1.sqNevek&&t1.sima,
    "1. a következő Időgép döntője a jövőbeli önmagad: a mentett kezdő, valódi nevekkel; az erő a célréses görbéé",t1);

  /* --- 2. Legenda-album --- */
  const t2=await p.evaluate(()=>{PORTYA_IDOGEP_LATHATO=true;const o={};S.futam=null;localStorage.removeItem("magyah_legenda_album_v1");portyaKepernyo();
    o.ures=/Legenda-album: még üres/.test(document.getElementById("portyaBody").textContent);
    o.jovo=/jövőbeli önmagad vár/.test(document.getElementById("portyaBody").textContent);
    portyaAlbumBe(null,{n:"George Best",r:92,pos:"JSZ",klub:"Manchester United",szezon:"1967/68",korszak:"60"});
    portyaAlbumBe(null,{n:"George Best",r:93,pos:"JSZ",klub:"Manchester United",szezon:"1967/68",korszak:"60"});
    portyaAlbumBe(null,{n:"Johan Cruyff",r:96,pos:"CS",klub:"AFC Ajax",szezon:"1971/72",korszak:"70"});
    portyaKepernyo();const L=[...document.querySelectorAll("#portyaBody .ptyAlbumK")];
    o.db=L.length;o.elso=L[0]&&L[0].textContent;o.best=portyaAlbum().find(x=>x.n==="George Best");return o;});
  ok(t2.ures&&t2.jovo&&t2.db===2&&/96/.test(t2.elso)&&t2.best.db===2&&t2.best.legjobb===93,"2. a Legenda-album a kezdőlapon (üresen magyarázat; kártyák, a legjobb Rating, a darabszám) és a jövőbeli önmagad sora",t2);

  /* --- 3. szinergiák --- */
  const t3=await p.evaluate(()=>{const o={};portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:0,mag:444});portyaArculatKihagy();const F=S.futam;
    const xi=slots.map((sl,i)=>sl&&sl.player&&sl.pos!=="KP"?i:-1).filter(i=>i>=0);
    const n=i=>slots[i].player.n;
    o.ures=portyaSzinergiak(F).length;
    F.legendak=[{n:n(xi[0]),klub:"AC Milan",korszak:"80"},{n:n(xi[1]),klub:"AC Milan",korszak:"80"}];
    o.klub=portyaSzinergiak(F).map(x=>x.k);o.m1=Math.round(portyaSzinergiaMul(F)*1000)/1000;
    F.legendak.push({n:n(xi[2]),klub:"Ajax",korszak:"80"});o.harom=portyaSzinergiak(F).map(x=>x.k);o.m2=Math.round(portyaSzinergiaMul(F)*1000)/1000;
    /* nemzet: 3+ azonos, köztük legenda */
    const nat=portyaNat(n(xi[0]));o.nat=nat;const azonos=xi.filter(i=>portyaNat(n(i))===nat).length;o.azonos=azonos;
    o.nemzet=portyaSzinergiak(F).some(x=>x.k==="nemzet")===(azonos>=3&&!!nat);
    /* a gólesélybe kötve */
    const R=portyaKorszakSzabaly(F);o.perc=Math.round(portyaKorszakPerc("own")/((R&&R.own)||1)/((R&&R.takt&&S.tactics.active===R.takt)?R.tm:1)*1000)/1000;
    o.mul=Math.round(portyaSzinergiaMul(F)*1000)/1000;
    F.fazis="terkep";F.narr=F.emelet;portyaKepernyo();o.sav=!!document.querySelector("#portyaBody .ptySzin .ptyKe");
    F.legendak=[];return o;});
  const nz=t3.klub.indexOf("nemzet")>=0?1.03:1;
  ok(t3.ures===0&&t3.klub[0]==="klub"&&t3.m1===Math.round(1.04*nz*1000)/1000&&t3.harom.indexOf("korszak")>=0&&t3.m2>=1.092&&t3.m2<=1.12&&t3.nemzet&&t3.perc===t3.mul&&t3.sav,
    "3. szinergiák: klubhűség +4%, korszak-hármas +5% (nemzet, ha 3+ azonos), legfeljebb +12%, a gólesélyben és a sávban",t3);

  /* --- 4. az időutazó --- */
  await p.evaluate(()=>{localStorage.removeItem("evaKamOff30_0");portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:0,mag:555});portyaArculatKihagy();});
  await p.waitForTimeout(500);
  const t4=await p.evaluate(()=>{const F=S.futam,o={};o.doboz=!!document.getElementById("ptyNarr");o.szoveg=(document.querySelector(".ptyNarrSz")||{}).textContent||"";
    o.felvetel=_kamNaplo.indexOf("elo:idoutazo")>=0;o.fut=!!_ptyNarrFut;
    const B=document.getElementById("portyaBody"),nr=document.getElementById("ptyNarr"),map=B.querySelector(".ptyTerkep");
    o.fole=!!(nr&&map&&(nr.compareDocumentPosition(map)&Node.DOCUMENT_POSITION_FOLLOWING));
    document.getElementById("ptyNarrOk").click();o.utana=!document.getElementById("ptyNarr")&&F.narr===1;
    /* a következő korszak */
    ptyBosshoz();portyaEredmeny(3,0);if(F.fazis==="jutalom")portyaZsakmanyValaszt(-1);if(F.fazis==="emeletVege")portyaUjEmelet();
    portyaKepernyo();o.e2=F.emelet;o.ujra=!!document.getElementById("ptyNarr");o.sz2=(document.querySelector(".ptyNarrSz")||{}).textContent||"";
    /* kamerák nélkül állókép */
    localStorage.setItem("evaKamOff30_0","1");portyaKepernyo();o.statikus=!!document.querySelector(".ptyNarrKepW.statikus");
    return o;});
  ok(t4.doboz&&/50-es évek/.test(t4.szoveg)&&/Gólzápor/.test(t4.szoveg)&&t4.felvetel&&t4.fut&&t4.fole&&t4.utana,"4. az időutazó a korszak elején: 3D időkapu-felvétel, tanács (a kor szabálya, a legenda); az „Értem\" után eltűnik",t4);
  ok(t4.e2===2&&t4.ujra&&/60-as évek/.test(t4.sz2)&&t4.statikus,"4. a következő korszakban újra jön; kamerák nélkül állókép",t4);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
