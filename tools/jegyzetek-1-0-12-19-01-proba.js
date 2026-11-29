/* 🎚️👔🛡️💬 1.0.12.19.01 — NÉGY ÚJ JEGYZET
   KIMONDOTT KÉRÉS (🐞 jmx1vl0j14tix): „Hangsúly csúszkás felület elcsúszik lefelé, amint elkezdek húzni egy csúszká ezért
     elcsúszik az ujjam alól. Idegesítő, béna."
   KIMONDOTT KÉRÉS (🐞 jmx1vjpwqa0kb): „Az edzőről szóló tanítást vegyük be az első leckébe. Már onnantól kezdve legyen nyitva.
     Plusz a tanításban van egy hiba. Miután megnézzük az edző elemzését, és bezárjuk az elemzés ablakát, utána még az edző
     ablakát is be kéne zárni, mielőtt a következő tanításra lépnénk."
   KIMONDOTT KÉRÉS (🐞 jmx1qcfqw52eq): „Gólvonalról ment animációja inkább legyen az, hogy a játékos kicselezi a kapust,
     rálövi és az utolsó pillanatban odaér a védő és kifejeli, kiblokkolja."
   KIMONDOTT KÉRÉS (🐞 jmx1iz4dc6uyu): „…1. A szövegbuborékok legyenek minden esetben félig transzparensek. 2. Legyenek
     kisebbek, és amikor egyedül van a játékos, akkor legyen a szövegbuborék a játékos feje mellett, ne fölötte."
   Amit mér:
     1. a hangsúly-ablak minden csúszkája húzás közben és elengedéskor is legfeljebb 2 px-t mozdul a képernyőn;
     2. az edző-lépések (menü → Edző → elemzés → elemzés bezárása → az edző ablakának bezárása) az első leckében
        vannak, a „fejlodes" leckében nincsenek; az edző a Kezdő úton kezdettől nyitva;
     3. a gólvonal-jelenet 3D-ben: kapus-csel felvezetés, a kapus kijön (x < 48,5) és a földön marad, a csatár
        megkerüli, a védő a labdával együtt ér a vonalra (≤ 1,2 m); 2D-ben: a kapus figura is a képen, a jelenet
        hosszabb (≥ 2600 ms), és a labda a vonalnál a védőhöz ér;
     4. a tétlen buborék félig átlátszó (alfa < 0,8), kisebb (betű ≤ 12 px, szélesség ≤ 230 px), és az egyedül álló
        játékosnál a feje MELLETT van (vízszintesen nem fedik egymást, függőlegesen a fej magasságában);
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah",PORT=9691;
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.JSAV_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","kezdo");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("mpSoloBtn").click());await p.waitForTimeout(700);
  await p.evaluate(()=>{const b=document.getElementById("unlockWelBtn");if(b&&b.offsetParent)b.click();});
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{
    beginNewGame();
    const sq=SQUADS.filter(x=>!x.wc&&x.players&&x.players.length>=18)[0];
    const _sc=showChemistry;showChemistry=()=>{};
    S.pyr=null;S.idx=0;pyrPickSq={club:"draft",season:"",players:sq.players.slice(0,15)};
    pyrPickFromDraft=true;pyrPickDiv=null;pyrPendingSpeed=pyrWantedSpeed;
    renderPyrDivPick();pyrConfirmDiv();showChemistry=_sc;
    if(!careerPool)careerPool=initCareerPlayerPool({stars:2.5});
    slots.forEach((sl,i)=>{if(sl.player)return;const src=sq.players[i%sq.players.length];
      const pl={n:src.n,ovr:src.ovr,pos:(src.pos||[sl.pos]).slice(),age:26};sl.player=pl;sl.fit=fitFor(pl,sl);});
    slots.forEach(sl=>{if(!sl.player)return;
      if(!careerPool[sl.player.n])careerPool[sl.player.n]={n:sl.player.n,pos:sl.player.pos.slice(),age:26,startRating:sl.player.ovr,peak:sl.player.ovr,pot:3000};
      const e=careerPool[sl.player.n];if(!e.attrs)initPlayerAttrs(e);});
    if(captainIdx<0)captainIdx=0;if(!coach)coach=COACHES[0];if(!scout)scout=generateScout();
    startFirstSeason();
    for(const id of ["talDrawLater","guideTipOk"]){const x=document.getElementById(id);if(x&&x.offsetParent)x.click();}
    openHubMidSeason();window.saveGame=()=>{};
    const m=document.getElementById("mgmtOk");if(m&&m.offsetParent)m.click();
    S.bondsSeeded=true;S.guideOn=false;});
  await p.waitForTimeout(2500);
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));S.kut=null;window.saveGame=()=>{};try{renderHub();}catch(e){}});
  await p.evaluate(()=>{document.querySelectorAll("#chPop").forEach(e=>e.remove());document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));S.kut=null;window.saveGame=()=>{};try{renderHub();}catch(e){}});
  /* 1. hangsúly-csúszkák */
  const r1=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o=[];
    S.tactics=S.tactics||{};S.tactics.active=Object.keys(TACTICS)[0];S.tactics.levels=S.tactics.levels||{};S.tactics.levels[S.tactics.active]=80;try{renderHub();}catch(e){}
    hubMenuExit();hubMenuToggle(true,true);const g=document.getElementById("hubDialBtn").closest(".hubGroup");if(!g.classList.contains("open"))g.querySelector(".accHead").click();
    document.getElementById("hubDialBtn").click();await w(800);
    const Q=k=>document.querySelector(`#hubDialPicker input[data-dial="${k}"],#hubDialPicker input[data-tdial="${k}"]`);
    const keys=[...document.querySelectorAll("#hubDialPicker input.dlRange,#hubDialPicker input.tdRange")].map(sl=>sl.getAttribute("data-dial")||sl.getAttribute("data-tdial"));
    let max=0;
    for(const key of keys){const sl=Q(key);sl.scrollIntoView({block:"center"});await w(200);
      const t0=sl.getBoundingClientRect().top;
      for(const v of [3,6,10]){const c=Q(key);c.value=String(v);c.dispatchEvent(new Event("input",{bubbles:true}));await w(50);max=Math.max(max,Math.abs(Q(key).getBoundingClientRect().top-t0));}
      Q(key).dispatchEvent(new Event("change",{bubbles:true}));await w(180);
      const d=Math.abs(Q(key).getBoundingClientRect().top-t0);max=Math.max(max,d);o.push(key+":"+Math.round(d));
      const c2=Q(key);c2.value="0";c2.dispatchEvent(new Event("change",{bubbles:true}));await w(150);}
    try{document.getElementById("hubDialClose").click();}catch(e){}
    return {db:keys.length,max:Math.round(max*10)/10,o:o.slice(0,6)};});
  ok(r1.db>=4&&r1.max<=2,"1. a hangsúly-csúszkák húzás közben és elengedéskor sem csúsznak el (≤ 2 px)",r1);
  /* 2. edző-lecke */
  const r2=await p.evaluate(()=>{const lep=k=>KUT_LECKE[k].l.map(x=>(x.el||"")+"|"+(x.c||""));
    const e=lep("elso11"),f=lep("fejlodes");
    const iE=e.findIndex(x=>/^hubCoachBtn/.test(x)),iA=e.findIndex(x=>/^edzoElemzesBtn/.test(x)),iO=e.findIndex(x=>/^edzoElemOk/.test(x)),iC=e.findIndex(x=>/^hubCoachClose/.test(x));
    const S0=S.kut;S.kut={fazis:0};let ny=false;try{ny=kutNyitva("edzo");}finally{S.kut=S0;}
    return {iE,iA,iO,iC,fejlEdzo:f.filter(x=>/hubCoach|edzoElem/.test(x)).length,ny};});
  ok(r2.iE>=0&&r2.iA>r2.iE&&r2.iO>r2.iA&&r2.iC>r2.iO&&r2.fejlEdzo===0&&r2.ny,"2. az edző-tanítás az első leckében, az elemzés után az edző ablaka is bezárul; az edző kezdettől nyitva",r2);
  /* 3. gólvonal */
  const r3=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const p9=slots[9].player.n;
    const ev={t:"golvonal",side:"them",p:p9,min:52,seq:4};const sk=EVA_TIPUS_SABLON.golvonal;const c=evaKontextus(ev);
    const F0=kamForgatokonyv(c,ev,sk);const arch=F0.arch;const F=kamKimenetel(F0,c,ev,sk);
    const kapMin=Math.min(...F.sz.kap.ut.map(q=>q[1])),kapVeg=kamUt(F.sz.kap.ut,1);
    const tG=F.csucs;const L=kamUt(F.labda,tG),V=kamUt(F.sz.v1.ut,tG),lo=kamUt(F.sz.lo.ut,F.lovesT);
    const d=Math.hypot(L[1]-V[1],L[2]-V[2]);
    /* 2D */
    const T=EVA_SABLON[sk];const dur2=T.durF?T.durF(c):T.dur;const svg=T.svg(c);
    return {sk,arch,kim:F.kim,kapMin:+kapMin.toFixed(2),kapVeg:kapVeg.map(x=>+(+x).toFixed(2)),loX:+lo[1].toFixed(2),labdaX:+L[1].toFixed(2),d:+d.toFixed(2),dur2,kapus2:/id="evaKapus"/.test(svg)};});
  ok(r3.arch==="kapusCsel"&&r3.kim==="golvonal"&&r3.kapMin<48.5&&r3.kapVeg[1]<49&&Math.abs(r3.kapVeg[3])>=60&&r3.loX>r3.kapVeg[1],"3a. 3D: a kapus kijön, vetődik és a földön marad, a csatár már mögötte (megkerülte)",r3);
  ok(r3.labdaX>=51&&r3.d<=1.2,"3b. 3D: a védő a labdával együtt ér a gólvonalra",r3);
  ok(r3.kapus2&&r3.dur2>=2600,"3c. 2D: a kapus is a képen, a jelenet hosszabb (kicselezés + mentés)",r3);
  /* 4. tétlen buborékok */
  const r4=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    for(const nev of ["kerdes","egyedul"]){
      const R=Math.random;Math.random=()=>0.5;_oeTok++;clearTimeout(_oeT);oeTorol();
      const tok=++_oeTok;let hb=null;(nev==="kerdes"?oeKerdes(tok):oeJelenet(tok)).catch(e=>{hb=String(e);});setTimeout(()=>{Math.random=R;},50);
      let b=null;for(let i=0;i<40&&!b;i++){await w(150);b=document.querySelector("#oeIdle .oeBub.on");}
      if(!b){o[nev]={nincs:true,hb};continue;}
      await w(350);
      const A=document.querySelector("#oeIdle .oeA"),r=b.getBoundingClientRect(),a=A.getBoundingClientRect(),cs=getComputedStyle(b);
      const alfa=+((cs.backgroundColor.match(/rgba\([^)]*,\s*([\d.]+)\)/)||[0,1])[1]);
      const fejY=a.top+Math.min(a.height*0.2,46);
      o[nev]={alfa,fs:parseFloat(cs.fontSize),sz:Math.round(r.width),oldal:/oeBubOldal/.test(b.className),
        vizsz:r.right<=a.left+a.width*0.25||r.left>=a.right-a.width*0.25,fejMag:r.top<=fejY&&r.bottom>=fejY};
      _oeTok++;oeTorol();await w(300);}
    return o;});
  const jo=x=>x&&!x.nincs&&x.alfa<0.8&&x.fs<=12&&x.sz<=230&&x.oldal&&x.vizsz&&x.fejMag;
  ok(jo(r4.kerdes)&&jo(r4.egyedul),"4. a tétlen buborék félig átlátszó, kisebb, és az egyedül álló játékos feje mellett van",r4);
  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
