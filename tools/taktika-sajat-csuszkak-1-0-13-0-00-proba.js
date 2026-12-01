/* 🎚 1.0.13.0.00 — A TAKTIKA 3 SAJÁT CSÚSZKÁJA
   KIMONDOTT KÉRÉS (🐞 jmx4oirv16hu1): „A hangsúly csúszkákból legyen 3mal több alap járaton, az a 3+ az taktika
     specifikus csúszka legyen és kevésbé legyen hatékony az elején" + a válasz: „Ezek is az alap csuzskak közé jönnek,
     nem növelik az állítható csuszkák számát. Marad a 3. Ha a taktika 100at eléri ismertségeb, onnatól 4. Ezeknek a
     csuszkáknak au erejét a taktika ismertség és illeszkedés együttese fejleszti" + a döntés: „Fix 3, 100-tól 4".
   Amit mér:
     1. a mozdítható darab: 40, 60, 80, 99-es ismertségnél 3, 100-tól 4 (az ismertségtől függetlenül van 3);
     2. minden taktikának 8 választható csúszkája van (5 általános + 3 saját), a kulcsok egyediek, és csak a motor
        által kezelt csatornákra mennek;
     3. mind a 18 saját csúszka mindkét végén a megírt irányba hat (a saját csatornáján);
     4. az erő: a saját csúszka haszna az elején kisebb (×0,6), az ismertséggel és az illeszkedéssel nő; a kár az
        illeszkedéssel csökken;
     5. a keret: 3 mozdított mellett a 4. nem mozdul (100 alatt), 100-tól igen;
     6. a panel 8 kártyát mutat, ebből 3 ⭐ saját; a mentés kivonata a saját csúszka nevét is kiírja;
     7. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah",PORT=9741;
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
  const r=await p.evaluate(()=>{const o={};
    S.tactics=S.tactics||{};S.tactics.levels=S.tactics.levels||{};
    const setL=(k,L)=>{S.tactics.active=k;S.tactics.levels[k]=L;tdMemoClear();};
    /* 1 */ o.db=[40,60,80,99,100,110].map(L=>tdMaxFor(L,"kontra"));
    /* 2 */ const T=Object.keys(TACTICS);o.taktikak=T.length;o.lista=T.map(k=>tdLista(k).length);
    const kulcs=[];T.forEach(k=>tdLista(k).forEach(d=>kulcs.push(d.k)));o.egyedi=new Set(kulcs).size===TACTIC_DIALS.length+3*T.length;
    const CS=new Set(["own","opp","goalw","assistw","setpiece","counter","card","inj"]);
    o.csatorna=T.every(k=>(TD_SAJAT[k]||[]).length===3&&TD_SAJAT[k].every(d=>["L","R"].every(p=>d[p].fx.length&&d[p].fx.every(f=>CS.has(f.ch)&&f.sajat))));
    /* 3 */ const ctxOf=f=>{const c={min:f.minFrom!=null?80:(f.minTo!=null?20:50),gf:f.lead==="up"?1:(f.lead==="down"?0:0),ga:f.lead==="down"?1:0,red:false,injured:false};
      if(f.cat)c.pos=f.cat[0]==="CSATAR"?"CS":(f.cat[0]==="KOZEPPALYAS"?"KKP":"KV");if(f.pos)c.pos=f.pos[0];return c;};
    const rossz=[];
    T.forEach(k=>{setL(k,95);TD_SAJAT[k].forEach(d=>{["L","R"].forEach(p=>{const v=p==="R"?10:-10;
      const st=tdStore(k);tdLista(k).forEach(x=>{st[x.k]=0;});st[d.k]=v;tdMemoClear();try{dialMatchReset();}catch(e){}
      d[p].fx.forEach(f=>{const m=dialMul(f.ch,ctxOf(f));const ok=f.d>0?m>1.0001:m<0.9999;if(!ok)rossz.push(k+"/"+d.k+"/"+p+"/"+f.ch+"="+m.toFixed(4));});
      st[d.k]=0;});});});
    o.rossz=rossz;
    /* 4 */ const pro=(k,dk,L,fit)=>{setL(k,L);const st=tdStore(k);tdLista(k).forEach(x=>{st[x.k]=0;});st[dk]=10;tdMemoClear();
      if(fit!=null){const MM=tdMemo();MM.fit=fit;MM.fm=tdFitMultOf(fit);}
      const d=tdDialAny(dk),pole=d.R;const ps=pole.fx.map(f=>tdPct(f,10)*100);st[dk]=0;return {pro:ps.find((x,i)=>pole.fx[i].m==="pro"),con:ps.find((x,i)=>pole.fx[i].m==="con")};};
    const ge=pro("kontra","vonal",60,0.5),sa=pro("kontra","ko_ind",60,0.5),sa95=pro("kontra","ko_ind",95,0.5),saFit=pro("kontra","ko_ind",95,1.0);
    o.ero={ge60:+ge.pro.toFixed(2),sa60:+sa.pro.toFixed(2),sa95:+sa95.pro.toFixed(2),saFit:+saFit.pro.toFixed(2),con95:+sa95.con.toFixed(2),conFit:+saFit.con.toFixed(2)};
    /* 5 */ setL("kontra",80);let st=tdStore("kontra");tdLista("kontra").forEach(x=>{st[x.k]=0;});
    o.harom=["vonal","tempo","ko_ind"].map(dk=>tdSet(dk,5));o.negyedik=tdSet("ko_bef",5);
    setL("kontra",100);o.negyedik100=tdSet("ko_bef",5);
    /* 6 */ setL("kontra",100);renderHubDialPanel();
    o.kartya=document.querySelectorAll("#hubDialBody input.tdRange").length;o.csillag=[...document.querySelectorAll("#hubDialBody .dlN")].filter(e=>/^⭐/.test(e.textContent)).length;
    const M=tdMentes("Próba");o.kivonat=tdMentesKivonat(M);
    tdLista("kontra").forEach(x=>{st[x.k]=0;});
    return o;});
  ok(JSON.stringify(r.db)==="[3,3,3,3,4,4]","1. mozdítható: 3 az ismertségtől függetlenül, 100-tól 4",r.db);
  ok(r.lista.every(x=>x===8)&&r.egyedi&&r.csatorna,"2. minden taktikánál 8 választható (5 + 3 saját), egyedi kulcsok, kezelt csatornák",{t:r.taktikak,lista:r.lista});
  ok(!r.rossz.length,"3. mind a 18 saját csúszka mindkét végén a megírt irányba hat",r.rossz.slice(0,6));
  ok(r.ero.sa60<r.ero.ge60*0.75&&r.ero.sa95>r.ero.sa60*2&&r.ero.saFit>r.ero.sa95&&r.ero.conFit<r.ero.con95,"4. a saját csúszka haszna az elején kisebb, az ismertséggel és az illeszkedéssel nő; a kár az illeszkedéssel csökken",r.ero);
  ok(r.harom.every(Boolean)&&!r.negyedik&&r.negyedik100,"5. 3 mozdított mellett a 4. csak 100-as ismertségtől mozdul",r);
  ok(r.kartya===8&&r.csillag===3&&/Mélységi labda/.test(r.kivonat),"6. a panel 8 kártya (3 ⭐), a mentés kivonata a saját csúszkát is kiírja",{k:r.kartya,cs:r.csillag,kiv:r.kivonat});
  ok(errs.length===0,"7. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
