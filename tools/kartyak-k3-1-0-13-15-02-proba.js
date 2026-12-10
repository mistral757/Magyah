/* 🎴 1.0.13.15.02 — A KÁRTYÁK A JÁTÉK TÖBBI RÉSZÉN (K3)
   KIMONDOTT KÉRÉS: „ezek a kártyák ugye a sima módban a szezonkártya témával valahogy össze kéne hogy egyeztetődjenek. És
   ezek a kártyák minél több helyen megjeleníthetővé kéne váljanak. hUB, felállás, igazolás, stb."
   Amit mér:
     1. a szint: a karrierben a Rating szintje és a szezonkártya közül a magasabb, a lapon a szezonkártya jele;
     2. HUB: a 📋 Lista · 🎴 Kártyák váltó; alapból lista; kártyanézetben a kezdő 11 a felállás soraiban (mini lapok),
        a pad és a tartalék kis lapokon; a választás megmarad; koppintásra az adatlap nyílik;
     3. az adatlap 🎴 gombja: nagy lap a képernyő közepén, felfordulva, POT-tal és jellemmel; koppintásra bezárul;
     4. az igazolási ajánlat képernyőjén a jelölt kártyája: felmérés nélkül szürke, felmérve a POT szintjével;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9765);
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
  const p=await (await b.newContext({viewport:{width:390,height:860},deviceScaleFactor:KEP?2:1})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;});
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
    openHubMidSeason();window.saveGame=()=>{};});
  await p.waitForTimeout(1500);

  /* --- 1. a szint --- */
  const t=await p.evaluate(()=>{const p0=slots[0].player,e=careerPool[p0.n];const r=Math.round(pOvr(p0));
    e.cardTier=null;const a=jkJatekosTier(p0,r);
    e.cardTier="godlike";const b2=jkJatekosTier(p0,r);const html=jkJatekos(p0,{meret:"kozep"});
    e.cardTier="silver";const c=jkJatekosTier(p0,r);e.cardTier=null;
    return {r,a,vart:jkTierR(r),b:b2,szk:/🃏 GODLIKE/.test(html),c,cvart:jkMax(jkTierR(r),"ezust")};});
  ok(t.a===t.vart&&t.b==="ur"&&t.szk&&t.c===t.cvart,"1. a szint: Rating vagy szezonkártya, a magasabb; a lapon a szezonkártya jele",t);

  /* --- 2. HUB --- */
  const h=await p.evaluate(()=>{const kap=document.getElementById("hubNezetKapcs"),gr=document.getElementById("hubKartyak"),box=document.getElementById("hubRoster");
    const o={kap:!!kap,lista:!!gr&&gr.classList.contains("hide")&&!box.classList.contains("hide")};
    kap.querySelector("[data-hn=kartya]").click();
    o.tarolt=localStorage.getItem("hubNezet30_0");o.kartya=!gr.classList.contains("hide")&&box.classList.contains("hide");
    o.sorok=[...gr.querySelectorAll(".hubKPalya .hubKHely")].length;   /* 🎴 1.0.13.15.04 — a lapok a felállás helyein */
    o.mini=gr.querySelectorAll(".hubKPalya .jk.jk-mini").length;o.xi=slots.filter(s=>s.player).length;
    o.pad=gr.querySelectorAll(".hubKRacs .jk.jk-kis").length;o.padVart=hubRosterEntries().filter(x=>x.type!=="slot").length;
    o.arc=[...gr.querySelectorAll(".jk")].every(k=>k.querySelector(".jkArc img"));
    o.kapusLent=(()=>{const L=[...gr.querySelectorAll(".hubKPalya .jk")];const kp=L.find(k=>/KP/.test(k.querySelector(".jkPoz").textContent)&&k.querySelector(".jkPoz").textContent.trim()==="KP");
      return !!kp&&L.every(k=>k.getBoundingClientRect().top<=kp.getBoundingClientRect().top+1);})();
    renderHub();o.megmarad=!document.getElementById("hubKartyak").classList.contains("hide");
    return o;});
  ok(h.kap&&h.lista,"2. HUB: nézetváltó, alapból lista",h);
  ok(h.tarolt==="kartya"&&h.kartya&&h.mini===h.xi&&h.sorok===h.xi&&h.kapusLent&&h.pad===h.padVart&&h.arc&&h.megmarad,"2. kártyanézet: a kezdő 11 a felállás soraiban, a pad és a tartalék, arcokkal; újrarajzolás után is",h);
  if(KEP){fs.mkdirSync(KEP,{recursive:true});await p.addStyleTag({content:"#guideTip,#guideDim,.chPop,#chPop{display:none!important}"});
    await p.evaluate(()=>{try{hubMenuExit();}catch(e){}});await p.waitForTimeout(600);
    await p.evaluate(()=>{const g=document.getElementById("hubKartyak");document.querySelectorAll("body *").forEach(e=>{const cs=getComputedStyle(e);if((cs.position==="fixed"||cs.position==="sticky")&&!e.contains(g))e.dataset.kepRejt="1";});const st=document.createElement("style");st.id="kepRejt";st.textContent="[data-kep-rejt]{visibility:hidden!important}";document.head.appendChild(st);});
    await p.locator("#hubKartyak").screenshot({path:path.join(KEP,"k3_hub.png")});
    await p.evaluate(()=>{const st=document.getElementById("kepRejt");if(st)st.remove();});}
  const s=await p.evaluate(()=>new Promise(r=>{document.querySelector("#hubKartyak [data-hubkartya]").click();setTimeout(()=>{
    const nyitva=plSheetOpen(),gomb=document.querySelector("#plSheetHead [data-jknagy]");r({nyitva,gomb:!!gomb});},400);}));
  ok(s.nyitva&&s.gomb,"2. koppintásra az adatlap nyílik, rajta a 🎴 gomb",s);

  /* --- 3. a nagy nézet --- */
  const n=await p.evaluate(()=>new Promise(r=>{document.querySelector("#plSheetHead [data-jknagy]").click();setTimeout(()=>{
    const nz=document.getElementById("jkNez"),k=nz&&nz.querySelector(".jk");
    const o={lat:!!nz&&!nz.classList.contains("hide")&&getComputedStyle(nz).position==="fixed",nagy:k&&k.classList.contains("jk-nagy"),fordul:k&&k.classList.contains("jkFordul"),
      pot:!!(k&&k.querySelector(".jkPot")),jellem:!!(k&&k.querySelector(".jkTrait")),r:k&&k.querySelector(".jkR").textContent,
      rv:String(Math.round(pOvr(_plSheetLoc.p)))};
    r(o);},300);}));
  ok(n.lat&&n.nagy&&n.fordul&&n.pot&&n.jellem&&n.r===n.rv,"3. a 🎴: nagy lap, felfordulva, Rating, POT, jellem",n);
  if(KEP){await p.waitForTimeout(900);await p.screenshot({path:path.join(KEP,"k3_nagy.png")});}
  const z=await p.evaluate(()=>{document.getElementById("jkNez").click();return document.getElementById("jkNez").classList.contains("hide");});
  ok(z,"3. koppintásra bezárul",z);
  await p.evaluate(()=>{try{plSheetClose();}catch(e){}localStorage.setItem("hubNezet30_0","lista");});

  /* --- 4. az igazolási ajánlat --- */
  const a=await p.evaluate(()=>{const c=Object.assign({},careerPool[Object.keys(careerPool).find(n=>!slots.some(s=>s.player&&s.player.n===n))]);
    c.pos=c.pos.slice();c.estimatedPOT=c.estimatedPOT||2500;c._potRevealed=false;
    const k0=twAjanlatKartya(c,false),k1=twAjanlatKartya(c,true);
    const d=document.createElement("div");d.innerHTML=k0+k1;const [x,y]=d.querySelectorAll(".jk");
    return {szurke:x.classList.contains("t-szurke"),nincsPot:!x.querySelector(".jkPot"),
      tier:JK_SOR.find(t=>y.classList.contains("t-"+t)),vart:jkMax(jkTierPot(c.estimatedPOT),jkSzezonTier(c.n)),pot:!!y.querySelector(".jkPot")};});
  ok(a.szurke&&a.nincsPot&&a.tier===a.vart&&a.pot,"4. az ajánlat kártyája: felmérés nélkül szürke, felmérve a POT szintjével",a);
  const a2=await p.evaluate(()=>{try{TW=TW||{};}catch(e){}const n=Object.keys(careerPool).find(x=>!slots.some(s=>s.player&&s.player.n===x));
    const c=Object.assign({},careerPool[n]);c.pos=c.pos.slice();
    try{twConfirmBuy(c,()=>{});}catch(e){return {hiba:String(e)};}
    return {kartya:!!document.querySelector("#twBody .twKartya .jk")};});
  ok(a2.kartya,"4. az ajánlat képernyőjén ott a kártya",a2);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
