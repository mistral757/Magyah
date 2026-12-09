/* 🎴 1.0.13.15.01 — A SIMA DRAFT CSAPATPAKLIJA (K2)
   KIMONDOTT KÉRÉS: „A sima draftnál pedig lehessen választani, hogy lista nézetben kéred a draft köröket vagy
   csapatpakli csomagolásosan, úgy hogy van ugyanilyen pakli csomagolás, rajta a csapat színei, adatok, mez, és ha
   kibontod, akkor egyesével lapozhatók végig a szürke kártyák csak játékos profil és név, alatta a személyes
   kapcsolódási és vezetői tulajdonságokkal, és ha megscoutolod, akkor fordul át és látszik meg a POT és kap szint a
   kártya."
   Amit mér:
     1. a nézetváltó ott van; webdriverben alapból lista (a régi próbák sorai látszanak), a választás megmarad;
     2. csapatpakli: a csomag a klub színeiben, a klub nevével, az idénnyel, a mezzel és a lapok számával; a sorok rejtve;
     3. bontás → lapozó: egy nagy, SZÜRKE lap (arc, név, jellem, Rating „?"), lapozás ◀ ▶, pöttyök;
     4. a felmérés megfordítja: a szint a POT-becslésből (jkTierPot), a POT a lapon, a keret fogy; a lista sora is fordult
        (közös állapot); a nézetváltás nem sorsolja újra a keretet;
     5. a választás a pakliból: a játékos a pályára kerül;
     6. klasszikus módban a lapok a Rating szintjével jönnek;
     7. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9763);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
const KEP=process.env.KEP||"";
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,600):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834},deviceScaleFactor:KEP?2:1})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("mpSoloBtn").click());await p.waitForTimeout(700);
  await p.evaluate(()=>{const b=document.getElementById("unlockWelBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(2500);
  await p.evaluate(()=>document.getElementById("qkGoBtn").click());await p.waitForTimeout(2500);
  await p.evaluate(()=>{const b=document.getElementById("scoutSpinBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(2500);
  await p.evaluate(()=>{const b=document.getElementById("scoutNextBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(1500);
  await p.evaluate(()=>{const b=document.getElementById("spinBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(2600);

  /* --- 1. --- */
  const a=await p.evaluate(()=>{const box=document.getElementById("squadList");
    return {mode:gameMode,kapcs:!!box.querySelector(".dNezet [data-dnezet=pakli]"),lista:!box.classList.contains("dPakliMod"),
      sorLat:[...box.querySelectorAll(".prow")].some(r=>r.offsetParent)};});
  ok(a.mode==="career"&&a.kapcs&&a.lista&&a.sorLat,"1. nézetváltó; webdriverben alapból lista",a);

  /* --- 2. --- */
  const c=await p.evaluate(()=>{const box=document.getElementById("squadList");box.querySelector("[data-dnezet=pakli]").click();
    const cs=box.querySelector(".dPakli .jkCsomag");
    return {mod:box.classList.contains("dPakliMod"),tarolt:localStorage.getItem("draftNezet30_0"),cs:!!cs,
      cim:cs&&cs.querySelector(".jkCsomagCim").textContent,klub:clubLabel(curSquad.club),al:cs&&cs.querySelector(".jkCsomagAl").textContent,szezon:curSquad.season,
      mez:!!(cs&&cs.querySelector(".jkCsomagIc svg")),db:cs&&cs.querySelector(".jkCsomagDb").textContent,n:box.querySelectorAll(".prow").length,
      c1:cs&&cs.style.getPropertyValue("--c1"),col:curSquad.col[0],sorRejt:[...box.querySelectorAll(".prow")].every(r=>!r.offsetParent)};});
  ok(c.mod&&c.tarolt==="pakli"&&c.cs&&c.cim===c.klub&&c.al.indexOf(c.szezon)>=0&&c.mez&&c.db===c.n+" LAP"&&c.c1===c.col&&c.sorRejt,"2. a csomag: klubszín, név, idény, mez, lapszám; a sorok rejtve",c);
  if(KEP){fs.mkdirSync(KEP,{recursive:true});{await p.addStyleTag({content:"#guideTip,#guideDim{display:none!important}"});await p.locator("#squadList").screenshot({path:path.join(KEP,"k2_csomag.png")});}}

  /* --- 3. --- */
  await p.evaluate(()=>document.querySelector("#squadList .dPakli .jkCsomag").click());await p.waitForTimeout(1500);
  const l=await p.evaluate(()=>{const box=document.getElementById("squadList"),k=box.querySelector(".dPakli .jkLapozo .jk");
    const o={lap:!!k,nagy:k&&k.classList.contains("jk-nagy"),szurke:k&&k.classList.contains("t-szurke"),arc:!!(k&&k.querySelector(".jkArc img")),
      r:k&&k.querySelector(".jkR").textContent,jellem:k&&/Karizma/.test((k.querySelector(".jkTrait")||{}).textContent||""),
      pot:!!(k&&k.querySelector(".jkPot")),pottyok:box.querySelectorAll(".dPakli .jkPottyok i").length,szam:(box.querySelector(".jkLapozoSzam")||{}).textContent};
    const n1=k&&k.querySelector(".jkNev").textContent;box.querySelector("[data-dlep=kov]").click();
    o.lapoz=box.querySelector(".dPakli .jk .jkNev").textContent!==n1&&/^2 \//.test(box.querySelector(".jkLapozoSzam").textContent);
    box.querySelector("[data-dlep=elo]").click();o.vissza=box.querySelector(".dPakli .jk .jkNev").textContent===n1;return o;});
  ok(l.lap&&l.nagy&&l.szurke&&l.arc&&l.r==="?"&&l.jellem&&!l.pot,"3. nagy, szürke lap: arc, név, jellem, a Rating rejtett",l);
  ok(l.pottyok>=5&&l.lapoz&&l.vissza,"3. lapozás ◀ ▶, pöttyök",l);
  if(KEP){await p.addStyleTag({content:"#guideTip,#guideDim{display:none!important}"});await p.locator("#squadList").screenshot({path:path.join(KEP,"k2_szurke.png")});}

  /* --- 4. --- */
  const f=await p.evaluate(()=>{const box=document.getElementById("squadList");
    const keret0=(document.getElementById("draftStatusMsg").textContent.match(/(\d+) játékos/)||[])[1];
    const g=[...box.querySelectorAll(".dPakli button")].find(x=>/Felmérés/.test(x.textContent)&&!x.disabled);if(!g)return {nincs:1,keret0};
    g.click();const k=box.querySelector(".dPakli .jkLapozo .jk"),nev=k.querySelector(".jkNev").textContent;
    const pot=+((k.querySelector(".jkPot")||{}).textContent||"").replace(/[^\d]/g,"");
    const tier=JK_SOR.find(t=>k.classList.contains("t-"+t));
    const row=[...box.querySelectorAll(".prow")].find(r=>r.dataset.szint);
    return {pot,tier,vart:jkTierPot(pot),fordul:k.classList.contains("jkFordul"),keret0,
      keret1:(document.getElementById("draftStatusMsg").textContent.match(/(\d+) játékos/)||[])[1],sorFordult:!!row,nev};});
  ok(f.pot>0&&f.tier===f.vart&&f.fordul,"4. a felmérés megfordítja: szint a POT-becslésből, POT a lapon",f);
  ok(+f.keret1===+f.keret0-1&&f.sorFordult,"4. a keret fogy, a lista sora is fordult (közös állapot)",f);
  if(KEP){await p.waitForTimeout(900);{await p.addStyleTag({content:"#guideTip,#guideDim{display:none!important}"});await p.locator("#squadList").screenshot({path:path.join(KEP,"k2_felmert.png")});}}
  const nv=await p.evaluate(()=>{const box=document.getElementById("squadList"),k0=document.getElementById("draftStatusMsg").textContent;
    box.querySelector("[data-dnezet=lista]").click();box.querySelector("[data-dnezet=pakli]").click();
    return {ugyanaz:document.getElementById("draftStatusMsg").textContent===k0,lap:!!box.querySelector(".dPakli .jkLapozo .jk:not(.t-szurke)")};});
  ok(nv.ugyanaz&&nv.lap,"4. a nézetváltás nem rajzol újra (a keret és a felmért lap megmarad)",nv);

  /* --- 5. --- */
  const v=await p.evaluate(()=>{const box=document.getElementById("squadList");const n0=slots.filter(s=>s.player).length;
    let pb=box.querySelector(".dPakli [data-dpick]");let lep=0;
    while(!pb&&lep<30){box.querySelector("[data-dlep=kov]").click();pb=box.querySelector(".dPakli [data-dpick]");lep++;}
    if(!pb)return {nincs:1};pb.click();
    const sl=slots.find(s=>s.el&&s.el.classList.contains("open-elig"));if(sl)sl.el.click();
    return {elotte:n0,utana:slots.filter(s=>s.player).length};});
  ok(v.utana===v.elotte+1,"5. a választás a pakliból: a játékos a pályára kerül",v);

  /* --- 6. --- */
  const k=await p.evaluate(()=>{const gm=gameMode,md=mode;gameMode="classic";mode="normal";
    const sq=SQUADS.find(q=>q.club==="FC Barcelona"&&q.season==="2010/11")||SQUADS[0];curSquad=sq;renderSquad();
    const box=document.getElementById("squadList");box.querySelector(".dPakli .jkCsomag").click();return new Promise(r=>setTimeout(()=>{
      const k=box.querySelector(".dPakli .jkLapozo .jk"),R=+k.querySelector(".jkR").textContent;
      const nev=k.querySelector(".jkNev").textContent,pl=curSquad.players.find(x=>shortName(x.n)===nev);
      const o={R,tier:JK_SOR.find(t=>k.classList.contains("t-"+t)),vart:jkTierR(R),egyezik:pl&&pl.ovr===R};gameMode=gm;mode=md;r(o);},1500));});
  ok(k.R>0&&k.tier===k.vart&&k.egyezik,"6. klasszikus módban a lap a Rating szintjével jön",k);
  if(KEP){await p.addStyleTag({content:"#guideTip,#guideDim{display:none!important}"});await p.locator("#squadList").screenshot({path:path.join(KEP,"k2_klasszikus.png")});}

  ok(errs.length===0,"7. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
