/* 🗺️ 1.0.13.17.00 — a 2026-12-10/11-i jegyzetek próbája (láda, összhang, stadion, attribútum, stílus, ereklyék, összegző)
   futtatás: node tools/portya-jegyzetek-1-0-13-17-00-proba.js */
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=path.join(__dirname,".."),PORT=9873;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";const abs=path.join(ROOT,f);
  if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
let hiba=0;const ok=(c,m)=>{console.log((c?"✓ ":"✗ ")+m);if(!c)hiba++;};
(async()=>{await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
 const errs=[];p.on("pageerror",e=>errs.push(String(e.stack||e).slice(0,400)));
 await p.addInitScript(()=>{window.HANG_TESZT=true;});
 await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
 const R=await p.evaluate(()=>{const o={};
  portyaUjFutam({osztaly:"bombazok",mag:4242});portyaTervKesz();
  while(portyaDraftFut()){const L=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].r-a[0].r);portyaDraftValaszt(L[0][1]);}
  const F=S.futam;
  /* N2 — összhang */
  const nev=fullCareerRoster().filter(Boolean).map(p=>p.n);let s=0,c=0;
  for(let i=0;i<nev.length;i++)for(let j=i+1;j<nev.length;j++){s+=bondRaw(nev[i],nev[j]);c++;}
  o.bondAtl=s/c;o.bondMin=Math.min(...nev.flatMap((a,i)=>nev.slice(i+1).map(b2=>bondRaw(a,b2))));
  o.osszhangMag=F.osszhangMag;
  /* N5 — stílus kezdetben */
  o.stilL0=styleLevel();o.dialPro0=dialProCurve(styleLevelOfFast(S.style));
  /* N1 — jutalom: játékos csak javítás */
  let rossz=0,db=0;
  for(let t=0;t<40;t++){const A=portyaJutalomAjanlat(F,{id:"t"+t,t:"meccs"});const j=A.lapok.find(x=>x.t==="jatekos");if(!j)continue;db++;
    const e=careerPool[j.n],H=portyaCsereHely(e);if(!H||e.startRating<=Math.round(H.o))rossz++;}
  o.jutDb=db;o.jutRossz=rossz;
  /* N3/N4/N5 — meccsek: győzelem, vereség, boss */
  const meccs=(gf,ga)=>{let g=0;while(F.fazis!=="meccs"&&g++<40){
      if(F.fazis==="terkep"){const el=portyaElerheto(F);const m=el.find(x=>{const N=portyaTNode(F,x.sor,x.j);return N&&(N.t==="meccs"||N.t==="elit"||N.t==="boss");})||el[0];portyaLep(m.sor,m.j);}
      else if(F.fazis==="csomopont"){if(F.ajanlat&&F.ajanlat.tip==="allomas"){F.ajanlat.kesz={};}portyaCsomopontVege();}
      else if(F.fazis==="jutalom"){if(F.ajanlat.extra&&!F.ajanlat.extra.kesz){portyaExtraValaszt("kihagy");continue;}if(Array.isArray(F.ajanlat.tlap)&&!F.ajanlat.tlapKesz){portyaLapValaszt(-1);continue;}portyaJutalomValaszt(-1);}
      else if(F.fazis==="arculat")portyaArculatKihagy();
      else if(F.fazis==="emeletVege")portyaUjEmelet();
      else if(F.fazis==="elenged")portyaElenged(F.ereklyek[0]);
      else break;}
    const st0=portyaStadion(F).kap,x0=portyaStilXpOssz(F);
    portyaEredmeny(gf,ga);portyaGolJegyez({[slots.find(sl=>sl&&sl.player).player.n]:gf});
    return {stad:portyaStadion(F).kap-st0,xp:portyaStilXpOssz(F)-x0,ut:F.utolso};};
  const e0=careerPool[slots.find(sl=>sl&&sl.player&&sl.pos!=="KP").player.n];const a0=Object.assign({},e0.attrs);
  const v1=meccs(4,0),v2=meccs(0,1);
  o.stadGy=v1.stad;o.stadV=v2.stad;o.xpGy=v1.xp;o.xpV=v2.xp;o.utStad=v1.ut.stad;o.utXp=v1.ut.stilXp;
  for(let t=0;t<14&&F.allapot==="fut";t++)meccs(3,1);
  o.stilL=styleLevel();o.stilChip=portyaStilChip(F);o.dialPro=dialProCurve(styleLevelOfFast(S.style));
  const a1=e0.attrs;o.attrNo=Object.keys(a1).reduce((s,k)=>s+(a1[k]-a0[k]),0);
  o.eresSzarny=szarnyRipeNeed();o.eresPassz=passChemRipeNeed();o.eresGp=gpDuoRipeNeed();
  /* N6 — ereklye panel */
  F.ereklyek=["cipo","hajra","granit","lendulet"];
  portyaEreklyePanel();const P=document.getElementById("ptyErkPanel");
  o.panel=!!P;o.panelTxt=P?P.textContent:"";const tdA=P?P.querySelectorAll("table tr").length:0;o.panelSor=tdA;
  const A=portyaErkAtlag(F.ereklyek);o.atlOwn=A.own;o.atlOpp=A.opp;
  P&&P.remove();
  try{portyaHubEgyszerusit();}catch(e){o.hubHiba=String(e);}
  o.hubBtn=!!document.getElementById("hubEreklyeBtn");
  /* N1 — nyitás után Otthagyom */
  F.fazis="jutalom";F.ajanlat=portyaJutalomAjanlat(F,{id:"x1",t:"meccs"});F.ajanlat.extra=null;F.ajanlat.tlap=null;F.ajanlat.nyit=0;
  o.otthagy=/Otthagyom/.test(portyaJutalomHtml(F));
  /* N1 — kincs játékos: döntés */
  const n=portyaJatekosJutalom(mulberry32(5),-2,3);
  F.fazis="csomopont";F.ajanlat={tip:"kincs",tart:{t:"jatekos",n}};
  portyaKincsNyit();o.kincsDont=!!F.ajanlat.jatDont&&!F.ajanlat.kesz;
  const bent=portyaKeretNevek().has(n);portyaKincsJat(false);o.kincsMaradt=!bent&&!portyaKeretNevek().has(n)&&!!F.ajanlat.kesz;
  /* N7 — összegző: valódi klubnév sehol */
  F.naplo.push({t:"boss",nev:`${PORTYA_BOSS.betonfal.club} (${PORTYA_BOSS.betonfal.season})`,gf:2,ga:1,erme:40});
  const Rs=portyaRecapStat(F);
  const ad={c:{col:"#ff8a3d",winCol:"#ffd9a8"},recap:Rs,xi:slots.filter(sl=>sl&&sl.player).map(sl=>sl.player),klub:"Teszt",hosok:[],gf:2,ga:1,opp:"A Betonfal"};
  const akt=portyaRecapAktusok(ad);
  const html=akt.map(a=>a.felirat+a.svg()).join("");
  const klubok=Object.values(PORTYA_BOSS).map(B=>B.club);
  o.recapNev=klubok.filter(k=>html.indexOf(k)>=0);
  o.recapAkt=akt.length;o.recapSzam=/SZÁMOKBAN/.test(html);o.recapBecenev=/A Betonfal/.test(html);
  o.bossLista=Rs.bossLista;
  return o;});
 console.log(JSON.stringify(R));
 ok(R.osszhangMag===1&&R.bondAtl>=31&&R.bondAtl<=40,`N2: az összhang ~35-ről indul (átlag ${R.bondAtl.toFixed(1)}, legkisebb ${R.bondMin})`);
 ok(R.bondMin>=25,"N2: egyetlen pár sem 25 alatt");
 ok(R.jutDb>10&&R.jutRossz===0,`N1: a láda játékosa mindig javítás (${R.jutDb} ajánlatból ${R.jutRossz} gyengébb)`);
 ok(R.otthagy,"N1: kinyitás után is van „Otthagyom”");
 ok(R.kincsDont&&R.kincsMaradt,"N1: a Kincs játékosáról te döntesz, és otthagyható");
 ok(R.stadGy>R.stadV&&R.stadV>0,`N3: a stadion teljesítményfüggően nő (győzelem +${R.stadGy}, vereség +${R.stadV})`);
 ok(R.utStad===R.stadGy,"N3: az eredménysor mutatja a stadion-növekedést");
 ok(R.attrNo>0,`N4: az attribútumok nőnek a Portyában (+${R.attrNo} pont)`);
 ok(R.eresSzarny<=5&&R.eresPassz<=5&&R.eresGp<=5,`N4: a kémiák összeérése rövid (szárny ${R.eresSzarny}, passz ${R.eresPassz}, gyilkos páros ${R.eresGp})`);
 ok(R.xpGy>R.xpV&&R.xpV>0,`N5: stílus-XP minden meccsen, győzelemmel extra (${R.xpGy} vs ${R.xpV})`);
 ok(R.stilL0<=3&&R.stilL>=R.stilL0+5,`N5: a csapatstílus szintje nő (${R.stilL0} → ${R.stilL})`);
 ok(R.dialPro>R.dialPro0,`N5: a csúszkák haszna nő a szinttel (${R.dialPro0.toFixed(1)}% → ${R.dialPro.toFixed(1)}%)`);
 ok(R.panel&&R.panelSor>=8&&/átlagos meccsen/.test(R.panelTxt),"N6: az Ereklyék panel kirajzol (átlag, helyzetek)");
 ok(R.atlOwn>1.08&&R.atlOpp<0.95,`N6: az összhatás a motor számításából (gól ×${R.atlOwn.toFixed(2)}, kapott ×${R.atlOpp.toFixed(2)})`);
 ok(R.hubBtn,"N6: van Ereklyék menüpont a Portya HUB-ján");
 ok(R.recapNev.length===0,`N7: az összegzőben nincs valódi klubnév (${R.recapNev.join(", ")||"egy sem"})`);
 ok(R.recapBecenev&&R.recapSzam&&R.recapAkt>=4,"N7: becenév, krónika és „számokban” jelenet");
 ok(errs.length===0,"nincs oldalhiba"+(errs.length?": "+errs.join(" | "):""));
 await b.close();srv.close();console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");process.exit(hiba?1:0);})();
