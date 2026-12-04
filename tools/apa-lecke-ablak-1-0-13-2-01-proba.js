/* 🪟 1.0.13.2.01 — APA JEGYZETE (🐞 jmx6dlmidkq3c)
   KIMONDOTT KÉRÉS: „Meg volt nyitva a 15 meccs után a scout által talált játékosok oldala, de közben magyarázott
     nekem, hogy mire jó az átigazolási időszak, meg az események, és jött-ment föl-le a világító téglalap, hogy mit
     hol találok, de minden amit mutatott a megnyitott ablak alatt volt és persze nem látható :)))"
   Amit mér:
     1. menüből nyitott Megfigyelt játékosok ablak + az átigazolási lecke: az első lépés az ablak „← Vissza a menübe"
        gombja (látszik, nincs takarva) — nem a takart menüpont;
     2. a gombra koppintva a menübe érünk, és a lecke a menüpontokkal folytatódik — ezek is látszanak;
     3. a lecke közben megnyitott saját rétegű ablak (talizmán) mögé a lecke nem mutat: kis sávvá húzódik, rajta
        „← Vissza a menübe"; erre koppintva az ablak bezárul, és a kiemelés visszajön;
     4. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9761);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
const KEP=process.env.KEP||"";
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,900):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.JSAV_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evaKamMod30_0","uj");}catch(e){}});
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
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));S.kut=null;window.saveGame=()=>{};
    try{_chPopQ.length=0;_chPopOn=false;}catch(e){}try{renderHub();}catch(e){}});


  const tak=`(el=>{if(!el)return "nincs";const R=el.getBoundingClientRect();if(!R.width)return "rejtett";
      const x=R.left+R.width/2,y=R.top+Math.min(R.height/2,20);const T=document.elementsFromPoint(x,y).filter(e=>!e.closest("#kutLecke,#kutLDim,#jsav,#guideDim"));
      const t=T[0];return t&&(el.contains(t)||t.contains(el))?"latszik":"takarva:"+(t?((t.closest("[id]")||{}).id):"?");})`;
  const r=await p.evaluate(async(takS)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const tak=eval(takS);const o={};
    S.idx=15;twWindowOpen=()=>true;
    hubMenuToggle(true);await w(300);document.getElementById("hubWatchBtn").click();await w(600);try{jsavZar(true);}catch(e){}await w(300);
    kutLeckeIndit("piac");await w(800);
    let st=KUT_LECKE.piac.l[_kutL.i],c=kutLeckeCel(st);
    o.l1={i:_kutL.i,cel:c&&c.textContent.trim(),lat:tak(c),hiDb:document.querySelectorAll(".kutCelVillog").length,ablak:!$("scWindow").classList.contains("hide")};
    c.click();await w(900);
    st=KUT_LECKE.piac.l[_kutL.i];c=kutLeckeCel(st);
    o.l2={i:_kutL.i,cim:kutLeckeSzov(st.c),lat:tak(c),ablak:!$("scWindow").classList.contains("hide"),menu:kutMenuNyitva(),dim:!$("kutLDim").classList.contains("hide")};
    /* 3. a lecke közben a talizmán-ablak */
    talMenuOpen();await w(600);kutLeckeRajz();await w(200);
    const box=$("kutLecke");o.l3={var:box.classList.contains("var"),gomb:!!box.querySelector('[data-kl="menube"]'),takaro:!!kutMenuTakaro()};
    const g=box.querySelector('[data-kl="menube"]');if(g)g.click();await w(800);
    st=KUT_LECKE.piac.l[_kutL.i];c=kutLeckeCel(st);
    o.l4={tal:!$("talModal").classList.contains("hide"),var:$("kutLecke").classList.contains("var"),lat:tak(c),i:_kutL.i};
    try{kutLeckeZar();}catch(e){}
    return o;},tak);
  ok(r.l1.i===0&&/Vissza a menübe/.test(r.l1.cel||"")&&r.l1.lat==="latszik"&&r.l1.ablak,"1. nyitott ablak mellett a lecke előbb az ablak „← Vissza a menübe” gombját mutatja",r.l1);
  ok(r.l2.i>=1&&!r.l2.ablak&&r.l2.menu&&r.l2.lat==="latszik"&&/átigazolási időszak/i.test(r.l2.cim),"2. a menübe visszaérve a lecke a menüponttal folytatódik — látható",r.l2);
  ok(r.l3.var&&r.l3.gomb&&r.l3.takaro&&!r.l4.tal&&!r.l4.var&&r.l4.lat==="latszik","3. takaró ablak alá nem mutat: sáv + „← Vissza a menübe”, utána a kiemelés vissza",{l3:r.l3,l4:r.l4});
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
