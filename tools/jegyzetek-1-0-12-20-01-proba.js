/* 🤝🐟 1.0.12.20.01 — KÉT ÚJ JEGYZET
   KIMONDOTT KÉRÉS (🐞 jmx4zke831l91): „PvPben csak a felső két tanítási szintet lehessen választani. Ne legyen ellenfél
     erősség visszatartás, mert nincsenek fokozatosan kinyíló funckiok."
   KIMONDOTT KÉRÉS (🐞 jmx4yuykj29sj): „Nincs külön csukafejes animáció"
   Amit mér:
     1. PvP (MP.active): a „Most kezdem" gomb rejtve és tiltva; az elmentett „kezdo" helyett „halado" látszik, a
        „kezdo" nem állítható be; a localStorage érintetlen; egyjátékosban minden a régi;
     2. PvP-ben nincs ellenfél-visszafogás (kutFekK = 0), egyjátékos „Most kezdem"-ben 5.1-től van;
     3. a Csukafejes 3D-ben saját mozdulat: a fejes pillanatában a csatár vízszintesen (≥ 80°) a levegőben, a labda
        mellmagasságban (≈ 1 m), utána a földön fekszik; a vágás oldalról mutatja; a sima fejes (beadás) a régi;
     4. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah",PORT=9721;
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
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));window.saveGame=()=>{};});
  const r1=await p.evaluate(()=>{const o={};const a0=MP.active;localStorage.setItem("magyah_tudas_v1","kezdo");
    try{
      MP.active=true;kutTudasRender();
      const kb=document.querySelector('#qkTudasGrid button[data-tudas="kezdo"]');
      o.pvp={tudas:kutTudas(),rejtve:kb.classList.contains("hide")&&kb.disabled,sel:(document.querySelector("#qkTudasGrid button.sel")||{}).dataset};
      o.pvp.sel=o.pvp.sel&&o.pvp.sel.tudas;
      kutTudasAllit("kezdo");o.pvp.tarolt=localStorage.getItem("magyah_tudas_v1");o.pvp.utana=kutTudas();
      o.fekPvp=(()=>{const P0=S.pyr;S.pyr=Object.assign({},P0||{},{fok:{nf:7,s:1}});const k=kutFekK();S.pyr=P0;return k;})();
      MP.active=false;kutTudasRender();
      o.sp={tudas:kutTudas(),latszik:!kb.classList.contains("hide")&&!kb.disabled};
      o.fekSp=(()=>{const P0=S.pyr;S.pyr=Object.assign({},P0||{},{fok:{nf:7,s:1}});const k=kutFekK();S.pyr=P0;return k;})();
    }finally{MP.active=a0;}
    return o;});
  ok(r1.pvp.tudas==="halado"&&r1.pvp.rejtve&&r1.pvp.sel==="halado"&&r1.pvp.tarolt==="kezdo"&&r1.pvp.utana==="halado"&&r1.sp.tudas==="kezdo"&&r1.sp.latszik,
     "1. PvP-ben csak a felső két szint választható; az egyjátékos beállítás érintetlen",r1);
  ok(r1.fekPvp===0&&r1.fekSp>0,"2. PvP-ben nincs ellenfél-visszafogás (egyjátékosban 7.1-en van)",{pvp:r1.fekPvp,sp:r1.fekSp});
  const r3=await p.evaluate(()=>{const p9=slots[9].player.n;
    const fut=(ev,sk)=>{const c=evaKontextus(ev);const F0=kamForgatokonyv(c,ev,sk);return kamKimenetel(F0,c,ev,sk);};
    const ev={t:"gol",side:"us",p:p9,min:33,seq:5,skill:"fw_header"};const sk=evaSkillSablon(ev);
    const F=fut(ev,sk);const tR=F.lovesT;
    const lo=kamUt(F.sz.lo.ut,tR),loV=kamUt(F.sz.lo.ut,1),L=kamUt(F.labda,tR);
    const vag=F.vagas[F.vagas.length-1];
    const ev2={t:"gol",side:"us",p:p9,min:33,seq:5,alt:"fejes"};const F2=fut(ev2,"gol");const lo2=kamUt(F2.sz.lo.ut,F2.lovesT);
    return {sk,arch:F.arch,rot:lo[3],z:+(+lo[4]).toFixed(2),lz:+(+L[3]).toFixed(2),rotV:loV[3],zV:loV[4],vag:vag.n,halo:!!F.halo,
      sima:{arch:F2.arch,rot:lo2[3],z:+(+lo2[4]).toFixed(2)}};});
  ok(r3.sk==="skCsuka"&&Math.abs(r3.rot)>=80&&r3.z>=0.5&&r3.lz<=1.4&&Math.abs(r3.rotV)>=80&&r3.zV===0&&r3.vag==="oldal"&&r3.halo,
     "3a. a Csukafejes: vízszintes vetődés a levegőben, mellmagasságú labda, a végén a földön; oldalnézet; gól",r3);
  ok(Math.abs(r3.sima.rot)<30&&r3.sima.z>=0.7,"3b. a sima fejes (beadás) a régi mozdulat",r3.sima);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
