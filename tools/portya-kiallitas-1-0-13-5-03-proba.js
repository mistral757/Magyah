/* 🐞 1.0.13.5.03 — Portya: kiállítás után a következő meccs a Hiányzók panelen át is elindul
   KIMONDOTT KÉRÉS (🐞 jegyzet jmxdjj05obhnb): „1. fordulós hiba, szólj a fejlesztőnek üzenettel a kiállítás után"
   és szóban: „kiállítás után nem engedi a meccset lejátszani az automatikus cserével. Beakad a game."
   Amit mér:
     1. a teljes lánc: egy meccsen kiállítás (a mérő kényszerített pirosa) → a játékos eltiltva → a következő Portya-meccs
        kezdőrúgásánál a Hiányzók panel → „Kezdőrúgás →" (automatikus pótlás) → a meccs fut;
     2. a panel „← Mégsem indítom el" gombja után a kezdőrúgás újra a Portya-meccset indítja (eddig: „⛔ A 1. forduló
        menetrendje hibás … Szólj a fejlesztőnek");
     3. a panel „⚙️ Irány a HUB" gombja után a HUB-ból a Portya-képernyőre jössz vissza, onnan a meccs elindul;
     4. háló: a bajnoki startRound Portyában a Portya-meccset indítja, menetrend-hiba nélkül;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9763);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}
    window._sorok=[];});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{const _al=window.addLine;window.addLine=function(t){window._sorok.push(String(t).replace(/<[^>]+>/g,""));return _al.apply(this,arguments);};});
  const w=ms=>p.waitForTimeout(ms);
  const menetrendHiba=()=>p.evaluate(()=>window._sorok.some(t=>/menetrendje hibás|Szólj a fejlesztőnek/.test(t)));
  /* a meccs végéig (a félidei megálló és a felugrók kezelésével) */
  const vegig=async()=>{for(let i=0;i<300;i++){await w(250);
    const v=await p.evaluate(()=>{const b=document.querySelector('#ptyFelido [data-ptyfel="terv"]');if(b)b.click();
      const g=document.getElementById("htSubGoBtn");if(g&&g.offsetParent)g.click();
      const sw=document.getElementById("skillAssignWrap"),sc=document.getElementById("scSkill");
      if(!S.playing&&sc&&!sc.classList.contains("hide")&&sw&&!sw.classList.contains("hide")){const x=[...sw.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent);if(x){x.click();return false;}}
      if(!S.playing){const ov=[...document.querySelectorAll('[role="dialog"],.modal,[id$="Modal"],#chPop')].filter(e=>!e.classList.contains("hide")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0);
        for(const o of ov){const B=[...o.querySelectorAll("button")].filter(x=>x.offsetParent&&!x.disabled&&!/ne mutass|🔕/i.test(x.textContent));if(B.length){(B.find(x=>/Rendben|Tovább|Szuper|Kész|Bezár/i.test(x.textContent))||B[B.length-1]).click();return false;}}}
      if(!S.playing&&!(S.utoMeccs&&_utoTartas)&&S.futam&&S.futam.fazis!=="meccs")return true;return false;});if(v)return true;}return false;};
  const meccshez=()=>p.evaluate(()=>{const F=S.futam;F.hit=10;ptyKovMeccs();portyaKepernyo();document.getElementById("ptyMeccsBtn").click();return portyaElo();});
  const kick=()=>p.evaluate(()=>{const k=document.getElementById("kickBtn");k.click();return {abs:!document.getElementById("absPanel").classList.contains("hide"),pl:S.playing};});

  /* --- 1. a teljes lánc valódi kiállítással --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:44,gyorsKeret:true});});
  await meccshez();await w(300);
  await p.evaluate(()=>{MERES_PIROS={min:10};});
  await p.evaluate(()=>document.getElementById("kickBtn").click());
  const v1=await vegig();
  if(process.env.DBG)console.log("DBG",await p.evaluate(()=>JSON.stringify({uto:S.utoMeccs,utoT:_utoTartas,pl:S.playing,fazis:S.futam.fazis,
    lat:[...document.querySelectorAll("body > *, .screen, [id^=sc], [id$=Modal], [id$=Panel], .card")].filter(e=>!e.classList.contains("hide")&&e.offsetParent&&e.getBoundingClientRect().height>0).map(e=>e.id||e.className).slice(0,30),
    scSkill:(document.getElementById("scSkill")||{}).className,chem:(document.getElementById("scChem")||{}).className,vis:[...document.querySelectorAll("[id]")].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>200).map(e=>e.id).slice(0,40),
    gomb:[...document.querySelectorAll("button")].filter(b=>b.offsetParent&&!b.disabled).map(b=>(b.id||"")+":"+b.textContent.trim().slice(0,25)).slice(-25)})));
  const r1=await p.evaluate(()=>{MERES_PIROS=null;const ki=Object.keys(S.unavailable||{}).filter(n=>S.unavailable[n].reason!=="injury");
    return {ki,piros:window._sorok.some(t=>/PIROS LAP|MÁSODIK SÁRGA/.test(t)),fazis:S.futam.fazis};});
  ok(v1&&r1.piros&&r1.ki.length>=1,"1. egy meccs kiállítással: a játékos eltiltva",r1);
  if(r1.fazis==="jutalom")await p.evaluate(()=>portyaJutalomValaszt(-1));
  await meccshez();await w(300);
  const k1=await kick();
  await p.evaluate(()=>document.getElementById("absGoBtn").click());await w(1500);
  const f1=await p.evaluate(()=>({uto:!!S.utoMeccs,utoT:_utoTartas,mElo:!!_mElo,mez:mezKerdesKell(),modal:[...document.querySelectorAll("[id$=Modal],[role=dialog],.card")].filter(e=>!e.classList.contains("hide")&&e.offsetParent).map(e=>e.id).join(","),pl:S.playing,ido:(document.getElementById("sbClock")||{}).textContent,fazis:S.futam.fazis,sor:window._sorok.slice(-4)}));
  ok(k1.abs&&f1.pl&&!(await menetrendHiba()),"1. a következő meccsen a Hiányzók panel, „Kezdőrúgás →\" az automatikus pótlással: a meccs fut",{k1,f1});
  await vegig();

  /* --- 2. „← Mégsem" után --- */
  await p.evaluate(()=>{const F=S.futam;if(F.fazis==="jutalom")portyaJutalomValaszt(-1);S.unavailable[slots[5].player.n]={reason:"red",matchesLeft:1};});
  await meccshez();await w(300);
  const k2=await kick();
  await p.evaluate(()=>document.getElementById("absBackBtn").click());await w(300);
  const e2=await p.evaluate(()=>({elo:portyaElo(),cimke:document.getElementById("kickBtn").textContent}));
  const k2b=await kick();
  await p.evaluate(()=>document.getElementById("absGoBtn").click());await w(1500);
  const f2=await p.evaluate(()=>({pl:S.playing}));
  ok(k2.abs&&e2.elo&&/Portyázók|PORTYA|—/.test(e2.cimke)&&k2b.abs&&f2.pl&&!(await menetrendHiba()),"2. „← Mégsem indítom el\" után a kezdőrúgás újra a Portya-meccset indítja (nincs menetrend-hiba)",{k2,e2,k2b,f2});
  await vegig();

  /* --- 3. „⚙️ HUB" után --- */
  await p.evaluate(()=>{const F=S.futam;if(F.fazis==="jutalom")portyaJutalomValaszt(-1);S.unavailable[slots[5].player.n]={reason:"red",matchesLeft:1};});
  await meccshez();await w(300);
  await kick();
  await p.evaluate(()=>document.getElementById("absHubBtn").click());await w(500);
  const h3=await p.evaluate(()=>({hub:!document.getElementById("scHub").classList.contains("hide")}));
  await p.evaluate(()=>hubMidSeasonReturn());await w(300);
  const r3=await p.evaluate(()=>({pty:!document.getElementById("scPortya").classList.contains("hide"),gomb:!!document.getElementById("ptyMeccsBtn")}));
  await p.evaluate(()=>document.getElementById("ptyMeccsBtn").click());await w(300);
  const k3=await kick();
  await p.evaluate(()=>document.getElementById("absGoBtn").click());await w(1500);
  const f3=await p.evaluate(()=>({pl:S.playing}));
  ok(h3.hub&&r3.pty&&r3.gomb&&k3.abs&&f3.pl&&!(await menetrendHiba()),"3. „⚙️ Irány a HUB\" után a Portya-képernyőre jössz vissza, és a meccs elindul",{h3,r3,k3,f3});
  await vegig();

  /* --- 4. háló --- */
  await p.evaluate(()=>{const F=S.futam;if(F.fazis==="jutalom")portyaJutalomValaszt(-1);S.unavailable={};});
  await meccshez();await w(300);
  const r4=await p.evaluate(()=>{_portyaElo=false;startRound();return {pl:S.playing};});await w(800);
  ok(r4.pl&&!(await menetrendHiba()),"4. a bajnoki startRound Portyában a Portya-meccset indítja, menetrend-hiba nélkül",r4);
  await vegig();

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
