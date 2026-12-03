/* 🎯🧱🐟💔🔁 1.0.13.1.00 — ÖT JEGYZET + „amiben még nincs, annak legyen" (3D)
   KIMONDOTT KÉRÉS (🐞 jmx6dyoknburc): „Új gól animáció. Szólóhoz különösen, de amúgy is jöhet. A vegsőkig ziccerig
     játszott gól. Vagy egy az egybe a kapussal közelről, vagy a kapust is lecselezve. 2-3 új változat.
     + Távoli gól olyantól is akinek nincs ilyen képessége"
   KIMONDOTT KÉRÉS (🐞 jmx57wpg39dxb): „Legyen értesítés a sikertelen kihívásról is úgy mint a sikeresról saját kis ablakban."
   KIMONDOTT KÉRÉS (🐞 jmx57scau2uws): „Tökéletes beadásnak nincs saját animációja, csukafejesnél fordítva érkezett a
     játékos, így olyan volt mintha berepült volna talppal és azzal rúgott volna gólt"
   KIMONDOTT KÉRÉS (🐞 jmx54kecma682): „mikor az ellenfél blokkol, az az animáció továbbra is hibás. Az ellenfél játékosa
     nagyok furcsán terem ott a játékosunk előtt"
   KIMONDOTT KÉRÉS: „bővítsd ízlés szerint az animációkat 3d, vagy egyszerűen amiben még nincs, annak legyen"
   Amit mér:
     1. az elbukott kihívás saját felugró ablakot kap (❌, „Kihívás elbukva", a büntetés); utána a sikeres a régi;
     2. a Csukafejes valódi lejátszásban: a vetődő csatár feje MINDEN kameraállásban a kapu felé mutat (a régi,
        képre rögzített forgatás mellett a mérés kimutatja a fordított képkockákat); a kapus vetődése is a labda felé;
     3. a blokk: a védő legfeljebb ~7 m/s-mal ér a blokk-pontra (a régi: 20+ m/s „ugrás"), a lövés pillanatában a
        lövő és a kapu között áll, és nem megy át a lövőn;
     4. a Tökéletes beadás saját felvezetés: csavart ív (≥ 1,5 m oldalirányú eltérés), aranyszínű célvonal, a labda
        a befejező homlokán (~3 m), két felugró védő, gól;
     5. ziccer: a Szóló mindig ziccerrel végződik, mindhárom változat előfordul; mindegyikben a labda a célzott
        cellába megy, a futás ≤ 11 m/s, és a változat jellemzője teljesül (közelről a kijött kapus mellett, átemelés a
        földön fekvő kapus fölött, kicselezés: a kapus a földön, a lövő mellette, üres kapu);
     6. a sima gólok között van távoli lövés (gólpassz nélkül is) és ziccer;
     7. a csere 3D jelenetet kap (tábla, be/ki szám), a rajzolt módban továbbra sincs; a lejátszás lezárul;
     8. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9731);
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

  /* ---------- 1. az elbukott kihívás felugrója ---------- */
  const r1=await p.evaluate(async()=>{const o={};const w=ms=>new Promise(r=>setTimeout(r,ms));
    const _cs=challengeSatisfied,_ap=applyChallengePunishment;
    challengeSatisfied=()=>false;applyChallengePunishment=()=>"−2 morál a keretnek";
    try{_chPopQ.length=0;_chPopOn=false;
      const ch={desc:"Nyerj 3 meccset zsinórban",scope:"short",type:"winStreak",reward:{desc:"pénz"},punishment:{desc:"morál"}};
      o.met=resolveChallenge(ch);await w(400);
      const el=document.getElementById("chPop");
      o.lat=!!el&&!el.classList.contains("hide");o.buk=el&&el.classList.contains("chPopBukott");
      o.ic=el.querySelector(".chPopIc").textContent;o.kick=el.querySelector("#chPopKick").textContent;
      o.rewK=el.querySelector("#chPopRewK").textContent;o.rew=el.querySelector("#chPopRew").textContent;
      o.btn=el.querySelector("#chPopBtn").textContent;o.desc=el.querySelector("#chPopDesc").textContent;
      o.keret=getComputedStyle(el.querySelector(".chPopCard")).borderTopColor;
      chPopClose();await w(400);
      chPopShow({desc:"Lőj 5 gólt",scope:"short"},"+1 M €");await w(400);
      o.siker={buk:el.classList.contains("chPopBukott"),ic:el.querySelector(".chPopIc").textContent,kick:el.querySelector("#chPopKick").textContent,
        rewK:el.querySelector("#chPopRewK").textContent};
      chPopClose();await w(300);
    }finally{challengeSatisfied=_cs;applyChallengePunishment=_ap;}
    return o;});
  ok(r1.met===false&&r1.lat&&r1.buk&&r1.ic==="❌"&&r1.kick==="Kihívás elbukva"&&r1.rewK==="Büntetés"&&/morál/.test(r1.rew)&&/Nyerj 3/.test(r1.desc),
     "1a. az elbukott kihívás saját ablakot kap: ❌ · Kihívás elbukva · a büntetés",r1);
  ok(!r1.siker.buk&&r1.siker.ic==="🏆"&&r1.siker.kick==="Kihívás teljesítve"&&r1.siker.rewK==="Jutalom","1b. utána a sikeres ugyanúgy, mint eddig",r1.siker);

  /* ---------- lejátszó-segéd: egy esemény 3D-ben, a forgatás-napló gyűjtésével ---------- */
  const lejatszik=async(ev,max)=>p.evaluate(async([ev,max])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));
    document.querySelectorAll("#chPop").forEach(e=>e.classList.add("hide"));
    evaIdoSzorzo=1;mevKezd({});_mev.keret=8;_mev.anim=true;_kamNaplo.length=0;window.__kamRot=[];
    _mev.lista.push(ev);const t0=performance.now();evaKer(ev);let vege=null;
    while(performance.now()-t0<max){await w(100);const el=document.querySelector(".evaPop,#evaPop");
      if(!_evaFut&&(!el||el.classList.contains("hide"))){vege=Math.round(performance.now()-t0);break;}}
    const o={naplo:_kamNaplo.slice(),rot:window.__kamRot.slice(),vege};window.__kamRot=null;
    try{evaLezar();}catch(e){}try{mevVege();}catch(e){}return o;},[ev,max]);

  /* ---------- 2. a csukafejes iránya, valódi lejátszásban, több tükrözéssel ---------- */
  const p9=await p.evaluate(()=>slots[9].player.n);
  const rot=[];
  for(let seq=1;seq<=6;seq++){const o=await lejatszik({t:"gol",side:"us",p:p9,min:30+seq,seq,skill:"fw_header",sor:`${30+seq}'  GÓL! X  1:0`},14000);rot.push(o);}
  const cs=rot.flatMap(o=>o.rot.filter(x=>x.k==="lo"&&Math.abs(x.r)>=60&&x.cel!=null&&Math.abs(x.cel)>2));
  const csJo=cs.filter(x=>Math.sign(x.kep)===Math.sign(x.cel)).length,csRegiJo=cs.filter(x=>Math.sign(Math.sin(x.r*Math.PI/180))===Math.sign(x.cel)).length;   /* a régi: a képre rögzített szög */
  ok(cs.length>=20&&csJo===cs.length,"2a. a Csukafejes: a vízszintes csatár feje minden képkockán a kapu felé (6 tükrözés, valódi lejátszás)",
     {kepkocka:cs.length,jo:csJo,regi_kepre_rogzitve_jo:csRegiJo,archok:rot.map(o=>o.naplo.join(">"))});
  const kp=rot.flatMap(o=>o.rot.filter(x=>x.k==="kap"&&Math.abs(x.r)>=60&&x.cel!=null&&Math.abs(x.cel)>2));
  ok(kp.length>=5&&kp.every(x=>Math.sign(x.kep)===Math.sign(x.cel)),"2b. a kapus vetődése is a vetődés irányába dől, bárhonnan nézzük",{kepkocka:kp.length,jo:kp.filter(x=>Math.sign(x.kep)===Math.sign(x.cel)).length});

  /* ---------- 3. a blokk ---------- */
  const r3=await p.evaluate(()=>{const p9=slots[9].player.n,p5=slots[5].player.n;const out=[];
    const fut=(ev,sk)=>{const c=evaKontextus(ev);const F0=kamForgatokonyv(c,ev,sk);return kamKimenetel(F0,c,ev,sk);};
    const evek=[];for(let s=1;s<=8;s++){evek.push([{t:"blokk",side:"them",p:p5,min:20+s,seq:s},"blokk"]);
      evek.push([{t:"loves",side:"us",p:p9,min:40+s,seq:s,alt:"blokkolva"},"loves"]);evek.push([{t:"blokk",side:"us",p:p5,min:60+s,seq:s},"blokk"]);}
    evek.forEach(([ev,sk])=>{const F=fut(ev,sk);const sec=F.ms*KAM_LASSU/1000,v=F.sz.v1,lo=F.sz.lo;if(!v||F.lovesT==null)return;
      const tR=F.lovesT,k0=Math.max(0,tR-.35);let vmax=0,at=false;
      for(let t=k0;t<tR+.03;t+=.004){const a=kamUt(v.ut,t),b=kamUt(v.ut,t+.004);vmax=Math.max(vmax,Math.hypot(b[1]-a[1],b[2]-a[2])/(.004*sec));
        const l=kamUt(lo.ut,t);if(Math.hypot(a[1]-l[1],a[2]-l[2])<.35)at=true;}
      const vR=kamUt(v.ut,tR),lR=kamUt(lo.ut,tR),L=kamLabdaUt(F.labda,tR);
      out.push({ev:ev.t+(ev.alt?"/"+ev.alt:""),arch:F.arch,kim:F.kim,vmax:+vmax.toFixed(1),elol:vR[1]>L[0]+.8&&vR[1]<52,tav:+(vR[1]-L[0]).toFixed(2),at});});
    return out;});
  const blokkMax=Math.max(...r3.map(x=>x.vmax));
  ok(r3.length>=20&&r3.every(x=>x.kim==="blokk")&&blokkMax<=7.6&&r3.every(x=>x.elol&&!x.at),
     "3. a blokk: a védő ≤ 7,6 m/s-mal ér a helyére, a lövéskor a labda és a kapu között áll, nem megy át a lövőn",{n:r3.length,vmax:blokkMax,minta:r3.slice(0,6)});

  /* ---------- 4. a tökéletes beadás ---------- */
  const r4=await p.evaluate(()=>{const p9=slots[9].player.n,p7=slots[7].player.n;
    const ev={t:"gol",side:"us",p:p9,min:52,seq:3,skill:"mf_cross",skillP:p7,alt:"fejes"};const sk=evaSkillSablon(ev);
    const c=evaKontextus(ev);const F=kamKimenetel(kamForgatokonyv(c,ev,sk),c,ev,sk);
    const b=F.bead,tR=F.lovesT,P0=kamLabdaUt(F.labda,b.t),P1=kamLabdaUt(F.labda,tR);
    let dev=0,zmax=0;for(let i=1;i<40;i++){const t=b.t+(tR-b.t)*i/40,L=kamLabdaUt(F.labda,t),w=i/40;
      const ex=P0[0]+(P1[0]-P0[0])*w,ey=P0[1]+(P1[1]-P0[1])*w;dev=Math.max(dev,Math.hypot(L[0]-ex,L[1]-ey));zmax=Math.max(zmax,L[2]);}
    const ugr=["v1","v2"].map(k=>Math.max(...F.sz[k].ut.map(q=>q[4]||0)));
    return {sk,arch:F.arch,kim:F.kim,cel:!!F.celIv,dev:+dev.toFixed(2),zmax:+zmax.toFixed(2),fejZ:+P1[2].toFixed(2),ugr,halo:!!F.halo,hud:(c._info||[]).slice(0,2),skill:F.skill&&F.skill.nev};});
  ok(r4.sk==="skBeadas"&&r4.arch==="tokeletes"&&r4.cel&&r4.dev>=1.5&&r4.zmax>=3.2&&r4.fejZ>=2.8&&r4.ugr.every(z=>z>=.5)&&r4.halo&&/TÖKÉLETES/.test(r4.skill||""),
     "4. a Tökéletes beadás: saját felvezetés, csavart ív, célvonal, fejes ~3 m-en, két felugró védő, gól",r4);

  /* ---------- 5. ziccer ---------- */
  const r5=await p.evaluate(()=>{const p9=slots[9].player.n;const out=[];
    for(let s=1;s<=24;s++){const ev={t:"gol",side:"us",p:p9,min:10+s,seq:s,skill:"fw_szolo",skillN:3+(s%4)};
      const sk="skSzolo";const c=evaKontextus(ev);const F=kamKimenetel(kamForgatokonyv(c,ev,sk),c,ev,sk);
      const zic=kamZiccer({arch:F.arch,sz:F.sz},ev,sk,"gol",false);
      const [Yg,Zg]=kamCel3D(c),tG=F.halo&&F.halo.t,G=tG!=null?kamLabdaUt(F.labda,tG):null;
      const sec=F.ms*KAM_LASSU/1000;let vmax=0;const k0=F.vagas.length?0:0;
      /* a ziccer-futás: a Szóló cikcakkja (x 44-ig) után a lövésig */
      let t0z=.02;while(t0z<F.lovesT&&kamUt(F.sz.lo.ut,t0z)[1]<43.9)t0z+=.004;
      for(let t=t0z;t<F.lovesT;t+=.004){const a=kamUt(F.sz.lo.ut,t),b2=kamUt(F.sz.lo.ut,t+.004);vmax=Math.max(vmax,Math.hypot(b2[1]-a[1],b2[2]-a[2])/(.004*sec));}
      const kS=kamUt(F.sz.kap.ut,F.lovesT),lS=kamUt(F.sz.lo.ut,F.lovesT);
      let atZ=null;if(zic==="emel"){for(let t=F.lovesT;t<tG;t+=.002){const L=kamLabdaUt(F.labda,t);if(L[0]>=kS[1]){atZ=L[2];break;}}}
      const kG=kamUt(F.sz.kap.ut,tG);
      out.push({zic,cel:G?+(Math.hypot(G[0]-52.75,G[1]-Yg,G[2]-Zg)).toFixed(2):null,vmax:+vmax.toFixed(1),kapX:+kS[1].toFixed(1),kapR:+(kS[3]||0).toFixed(0),kapZ:+(kS[4]||0).toFixed(2),
        kapGR:+(kG[3]||0).toFixed(0),loKapY:+Math.abs(lS[2]-kS[2]).toFixed(2),atZ:atZ!=null?+atZ.toFixed(2):null,hud:(c._info||[])[0]});}
    return out;});
  const vs=new Set(r5.map(x=>x.zic));
  const jel=x=>x.zic==="kozel"?(x.kapX>=48.3):x.zic==="emel"?(x.atZ!=null&&x.atZ>=1.2&&Math.abs(x.kapGR)>=80):x.zic==="kapus"?(Math.abs(x.kapR)>=80&&x.loKapY>=1.2):false;
  ok(r5.every(x=>x.zic)&&vs.size===3,"5a. a Szóló mindig ziccerrel végződik, mindhárom változat előfordul",[...vs]);
  ok(r5.every(x=>x.cel!=null&&x.cel<.05),"5b. a labda mindig a célzott cellába megy",r5.map(x=>x.cel));
  ok(r5.every(x=>x.vmax<=11.5),"5c. a futás a kapusig ≤ 11,5 m/s",Math.max(...r5.map(x=>x.vmax)));
  ok(r5.every(jel)&&r5.every(x=>/ZICCER/.test(x.hud||"")),"5d. a változatok jellemzője: közelről a kijött kapus mellett · átemelés a fekvő kapus fölött · kicselezés",
     r5.filter(x=>!jel(x)).slice(0,4).concat(r5.slice(0,3)));

  /* ---------- 6. a sima gólok: távoli lövés (gólpassz nélkül is) és ziccer ---------- */
  const r6=await p.evaluate(()=>{const p9=slots[9].player.n;const db={};let zic=0,n=0;
    for(let s=1;s<=60;s++)for(const passz of [false,true]){const ev={t:"gol",side:"us",p:p9,min:s%90,seq:s+(passz?100:0)};
      const c=evaKontextus(ev);c.passz=passz;const F0=kamForgatokonyv(c,ev,"gol");const z=kamZiccer(F0,ev,"gol","gol",false);
      const k=(passz?"P:":"N:")+F0.arch;db[k]=(db[k]||0)+1;if(z)zic++;n++;}
    return {db,zic,n};});
  const r6b=await p.evaluate(()=>{const p9=slots[9].player.n;const out=[];
    for(let s=1;s<=60&&out.length<8;s++){const ev={t:"gol",side:"us",p:p9,min:s%90,seq:s};const c=evaKontextus(ev);c.passz=false;
      const F0=kamForgatokonyv(c,ev,"gol");if(F0.arch!=="tavoliSolo")continue;const F=kamKimenetel(F0,c,ev,"gol");
      const lo=kamUt(F.sz.lo.ut,F.lovesT);let minD=99;for(let u=F.lovesT*.5;u<=F.lovesT;u+=.01){const a=kamUt(F.sz.lo.ut,u),v=kamUt(F.sz.v1.ut,u);minD=Math.min(minD,Math.hypot(a[1]-v[1],a[2]-v[2]));}
      out.push({gx:+(52.5-lo[1]).toFixed(1),minD:+minD.toFixed(2),pa:F.labda.some(q=>Math.abs(q[1]-27)<1&&q[0]<.3),halo:!!F.halo});}
    return out;});
  ok(r6b.length>=5&&r6b.every(x=>x.gx>=22&&x.minD>=1.2&&x.halo),"6b. a gólpassz nélküli távoli gól: ≥ 22 m-ről, a védőbe nem tolja bele",r6b);
  ok((r6.db["N:tavoliSolo"]||0)>=10&&(r6.db["P:tavoli"]||0)>=5&&r6.zic>=10,"6. a sima gólok között van távoli lövés (gólpassz nélkül is) és ziccer",r6);

  /* ---------- 7. a csere ---------- */
  const [pin,pout]=await p.evaluate(()=>[slots[9].player.n,slots[8].player.n]);
  const r7=await lejatszik({t:"csere",side:"us",p:pin,p2:pout,min:61,seq:1,sor:"61'  🔁 Csere"},12000);
  ok(r7.naplo.some(x=>/csereBe/.test(x))&&r7.vege!=null,"7a. a csere 3D jelenetet kap, és lezárul",{naplo:r7.naplo,vege:r7.vege});
  const r7b=await p.evaluate(()=>{const ev={t:"csere",side:"us",p:slots[9].player.n,p2:slots[8].player.n,min:62,seq:2};
    const c=evaKontextus(ev);const F=kamKimenetel(kamForgatokonyv(c,ev,"kamCsere"),c,ev,"kamCsere");
    return {arch:F.arch,kim:F.kim,tabla:F.tabla,hud:(c._info||[])[0]};});
  ok(r7b.arch==="csereBe"&&r7b.kim==="csere"&&r7b.tabla&&r7b.tabla.be>0&&r7b.tabla.ki>0&&/BE:.*KI:/.test(r7b.hud||""),"7b. a cseretábla a be- és a kiálló mezszámával",r7b);
  const r7c=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));localStorage.setItem("evaKamOff30_0","1");
    evaIdoSzorzo=1;mevKezd({});_mev.keret=8;_mev.anim=true;_kamNaplo.length=0;
    const ev={t:"csere",side:"us",p:slots[9].player.n,p2:slots[8].player.n,min:63,seq:3};evaKer(ev);await w(400);
    const o={fut:!!_evaFut,naplo:_kamNaplo.slice()};localStorage.setItem("evaKamOff30_0","0");try{evaLezar();}catch(e){}try{mevVege();}catch(e){}return o;});
  ok(!r7c.fut&&!r7c.naplo.length,"7c. rajzolt módban (kamera ki) a csere továbbra sem kap 2D jelenetet",r7c);

  /* ---------- képek (KEP=könyvtár) ---------- */
  if(KEP){fs.mkdirSync(KEP,{recursive:true});
    const kep=async(nev,ev,ms)=>{await p.evaluate(ev=>{document.querySelectorAll("#chPop").forEach(e=>e.classList.add("hide"));
      evaIdoSzorzo=1;mevKezd({});_mev.keret=8;_mev.anim=true;_mev.lista.push(ev);evaKer(ev);},ev);
      for(const t of ms){await p.waitForTimeout(t);await p.screenshot({path:path.join(KEP,`${nev}-${t}.png`)});}
      await p.evaluate(()=>{try{evaLezar();}catch(e){}try{mevVege();}catch(e){}});await p.waitForTimeout(300);};
    const p7=await p.evaluate(()=>slots[7].player.n);
    await kep("csuka",{t:"gol",side:"us",p:p9,min:33,seq:2,skill:"fw_header"},[2600,600,500]);
    await kep("beadas",{t:"gol",side:"us",p:p9,min:52,seq:3,skill:"mf_cross",skillP:p7,alt:"fejes"},[1600,900,700,600]);
    for(const s of [1,2,3,4,5,6])await kep("szolo"+s,{t:"gol",side:"us",p:p9,min:10+s,seq:s,skill:"fw_szolo",skillN:3},[3400,700,600]);
    await kep("blokk",{t:"blokk",side:"them",p:await p.evaluate(()=>slots[5].player.n),min:21,seq:1},[1800,400,400]);
    await kep("csere",{t:"csere",side:"us",p:pin,p2:pout,min:61,seq:1},[900,900,900]);}

  ok(errs.length===0,"8. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
