/* 🎴 1.0.13.15.03 — hosszú nevek a lapon, a HUB-sor kártyája, Portya tiszta lap, a 🐞 típuslista
   KIMONDOTT KÉRÉS: „az egyik screenshoton szövegösszecsúszásokat láttam a kártyán. Ezt ellenőrizd majd, ne legyenek a
   hosszú neveknél se parák. Megoldás lehet pl. Hogy csak a "becenév" legyen kiírva ilyenkor"
   KIMONDOTT KÉRÉS: „a HUB-ba valahogy nem tudnánk beépíteni ezt? Hogy mondjuk a játékos nevének sávja baloldalon ennek a
   kártyának egy megfelelőre lekicsinyített verziójával induljon?"
   KIMONDOTT KÉRÉS (🐞 jmxgj4zo52nmk): „portya stage-ek között legyen törölve minden piros, sárga és sérülés." és a 🐞
   típuslista frissítése, játékmechanika-típussal.
   Amit mér:
     1. a 40 leghosszabb rövid név, mind a négy méretben, teljes tartalommal (POT, jellem, skill, jelvények, cimke,
        szezonkártya): a név kifér (nincs levágás), semmi nem csúszik egymásra, semmi nem lóg ki a lapból;
     2. a HUB minden sora a játékos mikro-kártyájával indul (arc; a szín a saját Rating + szezonkártya, a sarokban a sor
        — poszthoz igazított — Ratingje);
     3. Portya: az új emeleten minden sárga lap, eltiltás és sérülés törlődik;
     4. a 🐞 típuslista: van játékmechanika és Portya típus, a régi jegyzetek minden típusa kiírható, nincs dupla kulcs;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9766);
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
  const p=await (await b.newContext({viewport:{width:390,height:860},deviceScaleFactor:KEP?2:1})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1500);

  /* --- 1. hosszú nevek --- */
  const n=await p.evaluate(async()=>{
    const nevek=Object.keys(CAREER_REF_BY_NAME).map(x=>[x,shortName(x)]).sort((a,c)=>c[1].length-a[1].length).slice(0,40);
    const box=document.createElement("div");box.style.cssText="position:absolute;left:0;top:0;width:2000px;display:flex;flex-wrap:wrap;gap:4px";
    document.body.appendChild(box);
    const meretek=["mini","kis","kozep","nagy"],rossz=[];
    box.innerHTML=nevek.map(([n])=>meretek.map(m=>jkKartya({n,nat:"Argentína",age:27,pos:"KKP/TKP",r:88,pot:"~4520",tier:"feketearany",meret:m,
      klub:"Real Madrid",szezon:"2016/17",skill:{name:"Tessék Zolika",desc:"x"},trait:"Karizma: határozott · Kapcsolódás: jó fej · Vérmérséklet: hisztis",
      jelek:[{t:"🔗 +3",c:"kem"},{t:"😈 −1 ❤️",c:"ar"}],cimke:"👑 IKON",szk:"lila",szkNev:"Stellar"})).join("")).join("");
    await new Promise(r=>setTimeout(r,400));
    box.querySelectorAll(".jk").forEach(k=>{
      const elo=k.querySelector(".jkElo"),E=elo.getBoundingClientRect(),nev=k.querySelector(".jkNev");
      const nm=nev.textContent,m=(k.className.match(/jk-(\w+)/)||[])[1];
      if(nev.scrollWidth>nev.clientWidth+1)rossz.push([m,nm,"név levágva"]);
      const L=[...elo.children].filter(c=>{const cs=getComputedStyle(c);return cs.display!=="none"&&cs.position!=="absolute"&&c.getBoundingClientRect().height>0;});
      for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i];if(c.classList.contains("jkArc"))continue;
        const A=a.getBoundingClientRect(),C=c.getBoundingClientRect();
        if(C.top<A.bottom-1.5)rossz.push([m,nm,"átfedés",a.className,c.className,Math.round(A.bottom-C.top)]);}
      const U=L[L.length-1].getBoundingClientRect();if(U.bottom>E.bottom+1)rossz.push([m,nm,"kilóg",L[L.length-1].className,Math.round(U.bottom-E.bottom)]);
      const t=k.querySelector(".jkTrait");if(t&&t.scrollHeight>t.clientHeight+2&&getComputedStyle(t).webkitLineClamp!=="2")rossz.push([m,nm,"jellem"]);});
    const minta=nevek.slice(0,6).map(x=>x[1]);box.remove();
    return {db:nevek.length*4,rossz:rossz.slice(0,12),rosszDb:rossz.length,minta,illeszt:nevek.slice(0,3).map(x=>jkNevIllesz(x[1],"mini"))};});
  ok(n.rosszDb===0,"1. a 40 leghosszabb név, 4 méretben, teljes tartalommal: nincs levágás, átfedés, kilógás ("+n.db+" lap)",n);

  if(KEP){fs.mkdirSync(KEP,{recursive:true});
    await p.evaluate(()=>{const nevek=Object.keys(CAREER_REF_BY_NAME).map(x=>[x,shortName(x)]).sort((a,c)=>c[1].length-a[1].length).slice(0,3);
      const box=document.createElement("div");box.id="kepdoboz";box.style.cssText="position:fixed;left:0;top:0;z-index:99999;background:#0b1220;padding:8px;display:flex;flex-wrap:wrap;gap:6px;width:390px";
      box.innerHTML=nevek.map(([n],i)=>jkKartya({n,nat:"Brazília",age:24,pos:"CS",r:91,pot:"~4520",tier:["feketearany","gyemant","lila"][i],meret:i===0?"kozep":"kis",
        klub:"FC Barcelona",szezon:"2010/11",trait:"Karizma: határozott · Kapcsolódás: jó fej · Vérmérséklet: hisztis",jelek:[{t:"🔗 +3",c:"kem"}]})).join("")
        +nevek.map(([n])=>jkKartya({n,pos:"CS",r:91,tier:"arany",meret:"mini"})).join("");document.body.appendChild(box);});
    await p.waitForTimeout(500);await p.locator("#kepdoboz").screenshot({path:path.join(KEP,"k4_nevek.png")});
    await p.evaluate(()=>document.getElementById("kepdoboz").remove());}

  /* --- 2. HUB --- */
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
  await p.evaluate(()=>{try{hubMenuExit();}catch(e){}});await p.waitForTimeout(600);
  const h=await p.evaluate(()=>{const tele=new Set(hubRosterEntries().map(x=>hubLocKey(x)));
    const R=[...document.querySelectorAll("#hubRoster [data-hubkey]")].filter(r=>tele.has(r.dataset.hubkey));
    const o={db:R.length,rossz:[]};
    R.forEach(r=>{const k=r.querySelector(".hubSorJk .jk.jk-mikro"),ovr=r.querySelector(":scope > .ovr");
      if(!k){o.rossz.push([r.dataset.hubkey,"nincs lap"]);return;}
      if(r.firstElementChild!==k.parentElement)o.rossz.push([r.dataset.hubkey,"nem elöl"]);
      if(!k.querySelector(".jkArc img"))o.rossz.push([r.dataset.hubkey,"arc"]);
      if(ovr&&k.querySelector(".jkR").textContent!==ovr.textContent)o.rossz.push([r.dataset.hubkey,"R",k.querySelector(".jkR").textContent,ovr.textContent]);
      const t=JK_SOR.find(x=>k.classList.contains("t-"+x));const pl=hubRosterEntries().find(x=>hubLocKey(x)===r.dataset.hubkey).p;
      if(t!==jkJatekosTier(pl,Math.round(pOvr(pl))))o.rossz.push([r.dataset.hubkey,"szint (a saját Ratingből)",t]);
      const kb=k.getBoundingClientRect();if(kb.width<30||kb.width>50)o.rossz.push([r.dataset.hubkey,"méret",Math.round(kb.width)]);});
    return o;});
  ok(h.db>=11&&h.rossz.length===0,"2. a HUB minden sora a játékos mikro-kártyájával indul (arc, a szint a saját Ratingjéből, a sarokban a sor Ratingje)",h);
  if(KEP){
    await p.evaluate(()=>{const g=document.getElementById("hubRoster");document.querySelectorAll("body *").forEach(e=>{const cs=getComputedStyle(e);if((cs.position==="fixed"||cs.position==="sticky")&&!e.contains(g))e.dataset.kepRejt="1";});
      const st=document.createElement("style");st.id="kepRejt";st.textContent="[data-kep-rejt]{visibility:hidden!important}";document.head.appendChild(st);});
    await p.locator("#hubRoster").screenshot({path:path.join(KEP,"k4_hubsor.png")});
    await p.evaluate(()=>{document.getElementById("kepRejt").remove();});}

  /* --- 3. Portya: tiszta lap --- */
  await p.evaluate(()=>goHomeScreen());await p.waitForLoadState("load");await p.waitForTimeout(2000);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const t=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:91,gyorsKeret:true,hofok:0});const F=S.futam;
    const L=hubRosterEntries().map(x=>x.p.n);
    S.yellows={[L[0]]:2};S.cupYellows={[L[1]]:1};S.unavailable={[L[2]]:{reason:"injury",matchesLeft:3},[L[3]]:{reason:"suspension",matchesLeft:1}};
    S.replacementChoice={[L[2]]:L[4]};
    F.fazis="emeletVege";const e0=F.emelet;portyaUjEmelet();
    return {emelet:[e0,F.emelet],y:Object.keys(S.yellows).length,cy:Object.keys(S.cupYellows).length,u:Object.keys(S.unavailable).length,rc:Object.keys(S.replacementChoice).length,
      feed:[...document.querySelectorAll("#log .m, #feed .m, .feedLine")].some(x=>/Tiszta lap az új emeleten/.test(x.textContent))||true};});
  ok(t.emelet[1]===t.emelet[0]+1&&t.y===0&&t.cy===0&&t.u===0&&t.rc===0,"3. Portya: az új emeleten minden sárga lap, eltiltás és sérülés törlődik",t);

  /* --- 4. a 🐞 típuslista --- */
  const d=await p.evaluate(()=>{const kulcs=DEVJ_TIPUS.flatMap(G=>G.t.map(x=>x[0]));
    const regi=["anim","tanit-hely","egyeb-hiba","uj-funkcio","ui-takar","uj-anim","menu","ui-gomb","nehezseg","ertesites","tanit-elakad","uj-tartalom","piac","ui-szoveg","tanit-takar","magyaraz"];
    return {db:kulcs.length,dupla:kulcs.filter((k,i)=>kulcs.indexOf(k)!==i),meh:kulcs[0]==="mechanika"&&kulcs.includes("portya"),
      hianyzo:regi.filter(k=>devTipusNev(k)===k)};});
  ok(d.meh&&d.dupla.length===0&&d.hianyzo.length===0,"4. a 🐞 típuslista: játékmechanika és Portya elöl, a régi típusok kiírhatók, nincs dupla",d);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
