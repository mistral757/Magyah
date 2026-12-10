/* 🐞 1.0.13.15.04 — HUB-kártyák hosszú nyomásos cseréje és felállása; a karrier-piramis változatos mezőnye
   KIMONDOTT KÉRÉS (🐞 jmxgpcudigyxm): „A HUBban a csapat kártyás nézetében is működjön az, hogy ha egy kártyán hosszan tartom a
     lenyomást akkor elindul a csere animáció és akkor itt még könnyebben lehet cserlegetni a játékosokat. Nagyon menő lenne!"
   KIMONDOTT KÉRÉS (🐞 jmxgpdf0te8q6): „Csak ehhez az kell, hogy a felállásnak megfelelően legyenek elrendezve"
   KIMONDOTT KÉRÉS (🐞 jmxgphq2gfcrk): „Karrier módban szinte mindig ugyanazok a csapatok vannak d4, d3, d2ben stb. … Legyen olyan
     változatos az ellenféllista, mint portyázókban. Ne kösse a mezőny összetételét szorosan a csapatok tényleges ratingja.
     Persze érződjön a felfelé ívelő történet"
   Amit mér:
     1. a kártyanézet kezdő 11-e a felállás helyein áll (a lap közepe a slot xy-ja szerint: x balról jobbra, a kapus alul);
     2. egérrel megfogva és egy másik lapra húzva a két játékos helyet cserél (ugyanaz a csere, mint a listában); a rövid
        koppintás továbbra is az adatlapot nyitja;
     3. érintéssel: hosszú nyomás → a lap „betölt", felemelkedik (ghost), a célon a ⇄ jel; elengedve csere;
     4. a piramis SZÁMAI betűre a szigorú sorrendéi (a helyek Ratingje és nyers átlaga változatlan), a KLUBOK keverednek: 6
        világban a D4 klubjai átlagosan kevesebb mint felerészben egyeznek, és a kimaradók sem mindig ugyanazok;
     5. a felfelé ívelő történet: a klubok saját nyers ereje osztályról osztályra csökken (D1 > D2 > … > D6 átlagban);
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9769);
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
  const ctx=await b.newContext({viewport:{width:390,height:860},deviceScaleFactor:KEP?2:1,hasTouch:true});
  const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);

  /* --- 4–5. a piramis --- */
  const w=await p.evaluate(()=>{const o={rossz:[],d4:[],kimarad:[],raw:[0,0,0,0,0,0]};
    for(let s=1;s<=6;s++){const W=pyrBuildWorld(mulberry32(9000+s),0);
      const pool=pyrClubPool(mulberry32(9000+s)).sort((a,c)=>c.raw-a.raw);
      W.divs.forEach((d,i)=>{const vart=pool.slice(i*PYR_TEAMS,(i+1)*PYR_TEAMS).map(x=>Math.round(x.raw*10)/10);
        if(JSON.stringify(d.teams.map(t=>t.raw))!==JSON.stringify(vart))o.rossz.push([s,d.id,"raw"]);
        o.raw[i]+=d.teams.reduce((a,t)=>a+t.rawSajat,0)/d.teams.length/6;
        if(new Set(d.teams.map(t=>t.club)).size!==d.teams.length)o.rossz.push([s,d.id,"dupla klub"]);});
      o.d4.push(W.divs[3].teams.map(t=>t.club));
      const bent=new Set(W.divs.flatMap(d=>d.teams.map(t=>t.club)));o.kimarad.push(pool.filter(x=>!bent.has(x.club)).map(x=>x.club).sort().join("|"));}
    let j=0,n=0;for(let a=0;a<6;a++)for(let c=a+1;c<6;c++){const A=new Set(o.d4[a]),B=o.d4[c];j+=B.filter(x=>A.has(x)).length/16;n++;}
    o.atfedes=Math.round(j/n*100)/100;o.kimaradFele=new Set(o.kimarad).size;o.raw=o.raw.map(x=>Math.round(x*10)/10);delete o.d4;delete o.kimarad;return o;});
  ok(w.rossz.length===0,"4. a piramis számai betűre a szigorú sorrendéi, osztályonként nincs dupla klub",w);
  ok(w.atfedes<0.5&&w.kimaradFele>=5,"4. a klubok keverednek: a D4 átlagos átfedése 6 világ között < 50%, a kimaradók is változnak",w);
  ok(w.raw.every((x,i)=>i===0||x<w.raw[i-1]),"5. a felfelé ívelő történet: a klubok saját ereje osztályról osztályra csökken",w.raw);

  /* --- 1–3. a HUB kártyanézete --- */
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
    openHubMidSeason();window.saveGame=()=>{};localStorage.setItem("hubNezet30_0","kartya");});
  await p.waitForTimeout(1200);
  await p.evaluate(()=>{try{hubMenuExit();}catch(e){}renderHub();});await p.waitForTimeout(600);
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#guideTip,#guideDim").forEach(e=>e.style.display="none");
    const st=document.createElement("style");st.textContent="#chPop,#guideTip,#guideDim,.chPop,#mgmtModal{display:none!important}";document.head.appendChild(st);});
  const f=await p.evaluate(()=>{const P=document.querySelector("#hubKartyak .hubKPalya").getBoundingClientRect(),o={rossz:[]};
    slots.forEach((s,i)=>{if(!s.player)return;const k=document.querySelector(`#hubKartyak .hubKPalya [data-hubkey="slot:${i}"]`);if(!k){o.rossz.push([i,"nincs"]);return;}
      const r=k.getBoundingClientRect(),cx=(r.left+r.width/2-P.left)/P.width*100,cy=(r.top+r.height/2-P.top)/P.height*100;
      if(Math.abs(cx-s.xy[0])>2||Math.abs(cy-(5+s.xy[1]*0.88))>2)o.rossz.push([i,s.pos,Math.round(cx),Math.round(cy),s.xy]);
      if(r.top<P.top-1||r.bottom>P.bottom+1)o.rossz.push([i,"kilóg"]);});
    const kp=slots.findIndex(s=>s.pos==="KP");const kr=document.querySelector(`#hubKartyak [data-hubkey="slot:${kp}"]`).getBoundingClientRect();
    o.kapusLegalul=[...document.querySelectorAll("#hubKartyak .hubKPalya [data-hubkey]")].every(k=>k.getBoundingClientRect().top<=kr.top+1);
    return o;});
  ok(f.rossz.length===0&&f.kapusLegalul,"1. a kártyanézet kezdő 11-e a felállás helyein (slot xy), a kapus alul, semmi nem lóg ki",f);
  if(KEP){fs.mkdirSync(KEP,{recursive:true});await p.locator("#hubKartyak").screenshot({path:path.join(KEP,"j_hubpalya.png")});}

  /* --- 2. egérrel húzva csere, koppintva adatlap --- */
  await p.evaluate(()=>{const P=document.querySelector("#hubKartyak .hubKPalya");P.scrollIntoView({block:"center"});});await p.waitForTimeout(400);
  const pr=await p.evaluate(()=>{const a=slots.findIndex(s=>s.pos==="KV"),c=slots.findIndex((s,i)=>s.pos==="KV"&&i!==a);
    const A=document.querySelector(`#hubKartyak [data-hubkey="slot:${a}"]`).getBoundingClientRect(),C=document.querySelector(`#hubKartyak [data-hubkey="slot:${c}"]`).getBoundingClientRect();
    return {a,c,na:slots[a].player.n,nc:slots[c].player.n,ax:A.left+A.width/2,ay:A.top+A.height/2,cx:C.left+C.width/2,cy:C.top+C.height/2};});
  await p.mouse.move(pr.ax,pr.ay);await p.mouse.down();await p.waitForTimeout(700);   /* érintőképernyős környezetben az egér is hosszú nyomást vár */
  for(let i=1;i<=12;i++){await p.mouse.move(pr.ax+(pr.cx-pr.ax)*i/12,pr.ay+(pr.cy-pr.ay)*i/12);await p.waitForTimeout(25);}
  const kozben=await p.evaluate(()=>({ghost:!!document.querySelector(".jk.hubDragGhost"),cel:!!document.querySelector("#hubKartyak .jk.hubDragTo"),src:!!document.querySelector("#hubKartyak .jk.hubDragSrc")}));
  if(KEP)await p.screenshot({path:path.join(KEP,"j_huzas.png")});
  await p.mouse.up();await p.waitForTimeout(900);
  const ut=await p.evaluate(x=>({na:slots[x.a].player.n,nc:slots[x.c].player.n,nincsGhost:!document.querySelector(".hubDragGhost"),kartya:!document.getElementById("hubKartyak").classList.contains("hide")}),pr);
  ok(kozben.ghost&&kozben.cel&&kozben.src&&ut.na===pr.nc&&ut.nc===pr.na&&ut.nincsGhost&&ut.kartya,"2. egérrel megfogva (nyomva tartva) és ráhúzva: felemelt lap, a célon jelölés; elengedve a két játékos helyet cserél",{kozben,ut,pr:{na:pr.na,nc:pr.nc}});
  await p.waitForTimeout(500);
  const kop=await p.evaluate(()=>new Promise(r=>{try{plSheetClose();}catch(e){}const k=document.querySelector("#hubKartyak [data-hubkartya]");k.click();setTimeout(()=>r({nyitva:plSheetOpen()}),400);}));
  ok(kop.nyitva,"2. a rövid koppintás az adatlapot nyitja",kop);
  await p.evaluate(()=>{try{plSheetClose();}catch(e){}});await p.waitForTimeout(300);

  /* --- 3. érintéssel: hosszú nyomás --- */
  await p.evaluate(()=>{const P=document.querySelector("#hubKartyak .hubKPalya");P.scrollIntoView({block:"center"});});await p.waitForTimeout(400);
  const tr=await p.evaluate(()=>{const a=slots.findIndex(s=>s.pos==="CS"),c=slots.findIndex((s,i)=>s.pos==="CS"&&i!==a);
    const A=document.querySelector(`#hubKartyak [data-hubkey="slot:${a}"]`),C=document.querySelector(`#hubKartyak [data-hubkey="slot:${c}"]`);
    const ra=A.getBoundingClientRect(),rc=C.getBoundingClientRect();
    return {a,c,na:slots[a].player.n,nc:slots[c].player.n,ax:ra.left+ra.width/2,ay:ra.top+ra.height/2,cx:rc.left+rc.width/2,cy:rc.top+rc.height/2};});
  const ev=(t,x,y)=>p.evaluate(({t,x,y})=>{const el=document.elementFromPoint(x,y)||document.body;
    el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:7,pointerType:"touch",button:0,isPrimary:true}));
    if(t==="pointerup")window.dispatchEvent(new PointerEvent("pointerup",{clientX:x,clientY:y,pointerId:7,pointerType:"touch"}));},{t,x,y});
  await ev("pointerdown",tr.ax,tr.ay);await p.waitForTimeout(120);
  const arm=await p.evaluate(()=>!!document.querySelector("#hubKartyak .jk.hubDragArm"));
  await p.waitForTimeout(700);
  const lift=await p.evaluate(()=>!!document.querySelector(".jk.hubDragGhost"));
  for(let i=1;i<=8;i++){await ev("pointermove",tr.ax+(tr.cx-tr.ax)*i/8,tr.ay+(tr.cy-tr.ay)*i/8);await p.waitForTimeout(30);}
  const cel=await p.evaluate(()=>!!document.querySelector("#hubKartyak .jk.hubDragTo"));
  await ev("pointerup",tr.cx,tr.cy);await p.waitForTimeout(900);
  const tu=await p.evaluate(x=>({na:slots[x.a].player.n,nc:slots[x.c].player.n}),tr);
  ok(arm&&lift&&cel&&tu.na===tr.nc&&tu.nc===tr.na,"3. érintéssel: hosszú nyomásra betölt és felemelkedik, a célon jelölés, elengedve csere",{arm,lift,cel,tu,tr:{na:tr.na,nc:tr.nc}});

  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
