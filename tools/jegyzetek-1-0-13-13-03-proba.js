/* 🐞 1.0.13.13.03 — NÉGY JEGYZET
   jmxfzxjqs8uyx: „Az átigazolási eseményben pörgetett játékos, akit kapunk, mindig legyen scalelve a csapatunk erejéhez.
     Tehát egy ikon ne 90es legyen amikor minden jatkosom 105+ hanem sokkal inkább mondjuk 110-120as."
   jmxfzteb6jm3r: „Fejlesztőklzpontban a döntéseidnél kérjen megerősítést. És mindenhol, ami új funkció…"
   jmxfzr0it9fgc: „Ollora gólnál és reptér gólnál nincs sajátos animáció"
   jmxfzq119fuaq: „A tessék zolika skill gól animációjában hiányzik az előkészítő játékos. A feedet és magát a skillt is
     javítsuk… önzetlen játékos… különösen 1 embernek, akivel a legjobb az összhang+kémiák kombója."
   Amit mér:
     1. a kezdők átlaga ~110 mellett az Ikon cél-Ratingje +5…+15, az Álomigazolásé +2…+7 fölött; az elfogadott érkező
        portyaR-je a cél (a különbség Rating-bónusz); 
     2. a Fejlesztőközpont (és a lap-jutalom, a kidobás, a tábor, a boss-ereklye) gombja előbb a megerősítőt nyitja; a
        Mégse nem vesz; az Igen vesz;
     3. 3D: az Ollóra és a Reptér saját befejezése (a lövő forog / magasra emelkedik, oldalról), vágás nélkül a lövésnél;
     4. Zolika: a 3D jelenet (zolika) a passzadóval (pa = a gólpasszadó figurája); a kedvenc a legjobb összhang+kémia
        társ, akinek a gólpassz-súlya ×2,5; a feed „önzetlenül tálcán kínálta … a kedvencének"; a skill leírása;
        nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9789);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  const t1=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:33,gyorsKeret:true,hofok:0});const F=S.futam;ptyKovMeccs();const o={};
    slots.forEach(sl=>{if(sl&&sl.player)portyaRatingPlusz(sl.player.n,110-portyaR(sl.player));});o.atl=portyaXiAtl();
    const rnd=mulberry32(5);const ik=[],al=[];for(let i=0;i<30;i++){const a=portyaAtigGen(F,rnd,"ikon");if(a)ik.push(a.cel);const b2=portyaAtigGen(F,rnd,"alom");if(b2)al.push(b2.cel);}
    o.ik=[Math.min(...ik),Math.max(...ik),ik.length];o.al=[Math.min(...al),Math.max(...al),al.length];
    /* elfogadás: az érkező a célon */
    F.fazis="csomopont";const ev=portyaAtigGen(F,mulberry32(9),"ikon");ev.lat=1;F.ajanlat={tip:"allomas",ag:"esem",esem:{lista:[ev],i:0}};
    portyaAtigValasz(0);const pl=fullCareerRoster().find(x=>x&&x.n===ev.n);o.erk=pl?[portyaR(pl),ev.cel]:null;return o;});
  ok(t1.atl===110&&t1.ik[0]>=115&&t1.ik[1]<=125&&t1.ik[2]>=10&&t1.al[0]>=112&&t1.al[1]<=117,"1. a cél-Rating a csapathoz skálázva (110-es átlagnál: Ikon 115–125, Álomigazolás 112–117)",t1);
  ok(t1.erk&&t1.erk[0]===t1.erk[1],"1. az elfogadott ikon Ratingje a cél",t1.erk);

  /* 2. megerősítés */
  const t2=await p.evaluate(async()=>{window.PTY_NINCS_MEGEROSITES=false;const F=S.futam,o={};F.fazis="terkep";F.ajanlat=null;F.erme=500;portyaFejlesztNyit(true);
    const lat=()=>!document.getElementById("hubTacticConfirmModal").classList.contains("hide");
    const e0=F.erme;document.querySelector('#portyaBody [data-ptyfejl="csapat"]').click();o.nyit=lat();o.szoveg=document.getElementById("hubTacticConfirmTitle").textContent;
    o.nemVett=F.erme===e0;document.getElementById("hubTacticConfirmNo").click();o.megse=!lat()&&F.erme===e0;
    document.querySelector('#portyaBody [data-ptyfejl="csapat"]').click();document.getElementById("hubTacticConfirmYes").click();await new Promise(r=>setTimeout(r,100));o.vett=F.erme<e0;
    const kb=document.querySelector('#portyaBody [data-ptykidob]');kb.click();o.kidob=lat();document.getElementById("hubTacticConfirmNo").click();
    const lf=document.querySelector('#portyaBody [data-ptyfejl^="lapf:"]');lf.click();o.lapf=lat();document.getElementById("hubTacticConfirmNo").click();
    portyaFejlesztNyit(false);F.fazis="csomopont";F.ajanlat={tip:"tabor",L:[]};portyaKepernyo();
    document.querySelector('#portyaBody [data-ptytabor="piheno"]').click();o.tabor=lat();document.getElementById("hubTacticConfirmNo").click();o.taborNem=!F.ajanlat.kesz;
    F.fazis="terkep";F.ajanlat=null;window.PTY_NINCS_MEGEROSITES=true;return o;});
  ok(t2.nyit&&/megveszed/.test(t2.szoveg)&&t2.nemVett&&t2.megse&&t2.vett,"2. a Fejlesztőközpont előbb megerősítést kér; Mégse: nincs vétel; Igen: vétel",t2);
  ok(t2.kidob&&t2.lapf&&t2.tabor&&t2.taborNem,"2. a lap-kidobás, a lapfejlesztés és az Edzőtábor is megerősítést kér",t2);

  /* 3–4. 3D és Zolika */
  const t3=await p.evaluate(async()=>{const o={};const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    const fel=sk=>{const ev={t:"gol",side:"us",p:xi[3],min:30,seq:5,sor:`GÓL! ${shortName(xi[3])} (${shortName(xi[8])})`};const c=evaKontextus(ev);
      const J=kamKimenetel(kamForgatokonyv(c,ev,sk),c,ev,sk);const lo=J.sz.lo.ut;
      return {rotMax:Math.max(...lo.map(p=>Math.abs(p[3]||0))),zMax:Math.max(...lo.map(p=>p[4]||0)),
        vagLovesnel:J.vagas.filter(v=>v.ig>J.lovesT+1e-6&&v.ig<(J.halo?J.halo.t:1)-1e-6).length,nev:J.skill&&J.skill.nev,kim:J.kim};};
    o.ollo=fel("skOllo");o.repter=fel("skRepter");
    const ev={t:"gol",side:"us",p:xi[9],min:30,seq:5,skill:"fw_dribble",skillP:xi[8],sor:`GÓL! ${shortName(xi[9])} (${shortName(xi[8])})`};
    const c=evaKontextus(ev);o.zArch=kamArchetipus("skZolika",ev,c);const J=kamKimenetel(kamForgatokonyv(c,ev,"skZolika"),c,ev,"skZolika");
    o.zPa=!!J.sz.pa&&J.sz.pa.fig===kamSzereplok(c).pa.fig&&!!c.skFig&&J.sz.pa.fig===c.skFig;o.zNev=J.skill&&J.skill.nev;
    /* a kedvenc */
    const z=xi[8];S.skills=S.skills||{};S.skills[z]=[{skill:SKILLS.find(s=>s.id==="fw_dribble"),stagesNeeded:1,stagesCompleted:1}];
    const kedv=zolikaKedvenc(z),mas=xi.find(n=>n!==z&&n!==kedv&&slots.find(sl=>sl.player&&sl.player.n===n).pos!=="KP");
    o.kedv=!!kedv;o.mult=[zolikaAssistMult(z,kedv),zolikaAssistMult(z,mas),zolikaAssistMult(mas,kedv)];
    o.feed=zolikaFeed({skill:{name:"Tessék, Zolika!"},stagesNeeded:1,stagesCompleted:1},z,kedv).replace(/<[^>]+>/g,"");
    o.desc=SKILLS.find(s=>s.id==="fw_dribble").desc;
    const cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:300px;height:300px";document.body.appendChild(cv);_kamNaplo.length=0;
    for(const sk of ["skOllo","skRepter","skZolika"]){const e2=sk==="skZolika"?ev:{t:"gol",side:"us",p:xi[3],min:30,seq:5};
      await new Promise(res=>{const h=kamFelvetel(cv,evaKontextus(e2),e2,"elo",()=>res(),{sk,teljes:true});setTimeout(()=>{try{h.stop();}catch(e){}res();},900);});}
    o.naplo=_kamNaplo.slice();cv.remove();return o;});
  ok(t3.ollo.rotMax>=140&&t3.ollo.zMax>=3&&t3.ollo.vagLovesnel===0&&t3.ollo.nev==="OLLÓRA!"&&t3.ollo.kim==="gol","3. Ollóra: hanyatt ollózás (forgás, talp a magasban), vágás nélkül a lövésnél",t3.ollo);
  ok(t3.repter.zMax>=1.7&&t3.repter.vagLovesnel===0&&t3.repter.nev==="REPTÉR!","3. Reptér: mindenki fölé emelkedik, vágás nélkül a fejesnél",t3.repter);
  ok(t3.zArch==="zolika"&&t3.zPa&&t3.zNev==="TESSÉK, ZOLIKA!","4. Zolika 3D: saját jelenet, benne az előkészítő (a gólpasszadó figurája)",t3);
  ok(t3.kedv&&t3.mult.join()==="2.5,1,1"&&/önzetlenül tálcán kínálta a kedvencének/.test(t3.feed)&&/Önzetlen/.test(t3.desc),"4. a kedvenc (összhang+kémia) ×2,5 gólpassz-súly; a feed és a leírás önzetlen",t3);
  ok(["elo:szoglet","elo:beadas","elo:zolika"].every(x=>t3.naplo.indexOf(x)>=0),"3–4. a 3D lejátszás fut",t3.naplo);
  ok(errs.length===0,"nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
