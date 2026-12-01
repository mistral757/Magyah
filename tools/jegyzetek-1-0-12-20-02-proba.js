/* 🤝 1.0.12.20.02 — A PÁRHARC IS 3D-BEN
   KIMONDOTT KÉRÉS (🐞 jmx54biyi2l4p): „PvP párharcban a régi 2ds jelenetek futottak valamiért"
   Amit mér (a „Mindkettő" kamera-móddal, ahol egyjátékosban a 3D után a rajz is jön):
     1. párharcban egy gól: a 3D jelenet fut (kamNaplo „elo:…"), lelátó-vágás („uto") és 2D ismétlés NINCS;
     2. a jelenet véget ér, és nem hosszabb, mint 6,5 mp (a párharc órája megy tovább);
     3. egyjátékosban a gól után ugyanott a lelátó-vágás és az ismétlés megmarad;
     4. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MROOT||"/home/user/Magyah",PORT=9731;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage();
  const errs=[];p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("evaKamMod30_0","both");}catch(e){}});   /* 1.0.11.22.00: az alap az „Új” — ez a próba a Mindkettőt (3D + rajzolt ismétlés) méri */
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("mpSoloBtn").click());await p.waitForTimeout(700);
  await p.evaluate(()=>{const b=document.getElementById("unlockWelBtn");if(b&&b.offsetParent)b.click();});
  await p.waitForLoadState("load");await p.waitForTimeout(2000);
  await p.evaluate(()=>{const b=document.getElementById("modeCareerPyrBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(500);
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
    openHubMidSeason();window.saveGame=()=>{};});
  await p.waitForTimeout(1500);
  await p.evaluate(()=>{[...document.querySelectorAll("button")].filter(x=>x.offsetParent&&/Rendben, vágjunk/.test(x.textContent)).forEach(x=>x.click());});await p.waitForTimeout(600);
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,500):""));if(!c)hiba++;};
  const w=ms=>p.waitForTimeout(ms);
  await p.evaluate(()=>{[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/Ne mutass több/.test(x.textContent)).forEach(x=>x.click());});
  const fut=async(duel)=>p.evaluate(async(duel)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));
    evaIdoSzorzo=1;mevKezd({});_mev.keret=8;_mev.anim=true;_mev.duel=duel;_kamNaplo.length=0;
    const ev={t:"gol",side:"us",p:slots[9].player.n,min:31,seq:duel?7:8,sor:"31'  GÓL! X (Y)  1:0"};_mev.lista.push(ev);
    const t0=performance.now();let ismetles=false,vege=null;evaKer(ev);
    for(let i=0;i<120;i++){await w(100);
      const el=$("evAnim");if(el&&el.classList.contains("evaReplayOn"))ismetles=true;
      if(!_evaFut&&(!el||el.classList.contains("hide"))){vege=Math.round(performance.now()-t0);break;}}
    const o={naplo:_kamNaplo.slice(),ismetles,vege};_mev.duel=false;try{evaLezar();}catch(e){}return o;},duel);
  const d=await fut(true);
  ok(d.naplo.some(x=>/^elo:/.test(x))&&!d.naplo.some(x=>/^uto:/.test(x))&&!d.ismetles,"1. párharcban a gól 3D-ben fut, lelátó-vágás és 2D ismétlés nélkül",d);
  ok(d.vege!=null&&d.vege<=6500,"2. a párharc-jelenet véget ér, legfeljebb 6,5 mp",d.vege);
  const sp=await fut(false);
  ok(sp.naplo.some(x=>/^uto:/.test(x))&&sp.ismetles,"3. egyjátékosban (Mindkettő módban) a lelátó-vágás és az ismétlés megmarad",sp);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
