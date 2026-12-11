/* 🗺️ 1.0.13.3.02 — PORTYA, F3 + F4: térkép, bossok, ereklyék, csomópontok (az első végigjátszható emelet)
   KIMONDOTT KÉRÉS: „Mehet f3+f4" (roadmap F3: „A térkép (1 emelet) és az első bossok", F4: „Ereklyék, Esemény,
   Edzőtábor, Kincs → ELSŐ JÁTSZHATÓ VÁLTOZAT"; L-7: „8 ereklye (a 9. érkezésekor elengedés)")
   Amit mér:
     1. a térkép-generátor 1000 maggal minden szabályt betart (5 sor, 2–4 csomópont, az 1. sor Meccs, az 5. Edzőtábor
        vagy Bolt, Elit a 2. sortól és legfeljebb 2, van Bolt és Esemény, nincs Bolt két egymás utáni sorban, minden
        csomópont elérhető és továbbvezet); ugyanaz a mag ugyanazt a térképet adja; mindkét boss előfordul;
     2. a boss-mechanikák mérve hatnak (vödrönkénti szimuláció a motor λ-iból): a Betonfal ellen a 60. percig ~−45% saját
        gól, utána nincs; a Fekete Pók ellen végig ~−30%; a 2. fázis: szünetbeli vezetésnél a 2. félidőben +35% nekik;
     3. az elit átkai (Sáros pálya, Villámrajt, Fáradt lábak, Busz) a leírásuk szerint szoroznak;
     4. az ereklyék: a szorzók hatnak (Legendás mez +12% / −8%); a 9. ereklye az elengedő képernyőre visz, az elengedés
        és az „újat nem kérem" működik, 8 fölé soha nem megy; a Hamiskártya −2 Hit-határ; a pajzs (Kegyelem-érem) elnyel
        egy vereséget; a Lóhere mellett a döntetlen ingyen; az Átkozott serleg mellett a vereség −3;
     5. a csomópontok a felületről: Bolt (ereklye-vétel, érme fogy, a megvett tétel jelölve), Esemény (döntés → eredmény),
        Edzőtábor (pihenés +3 ❤️), Kincs (nyitás), győzelem után a jutalom-választó;
     6. újratöltés a Bolt közepén: ugyanaz a kínálat, a megvett tétel megvett marad; a térképen ugyanott állsz;
     7. a boss legyőzése: győzelem, vége-képernyő; az ünneplés adatai (kuPortyaAdat) a boss becenevével;
     8. 45 teljes portya bottal (minden csomópont-típus, legalább 8 féle esemény) hiba nélkül ér véget;
     9. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9743);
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
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */
  await p.evaluate(()=>portyaUjFutam({osztaly:"beton",mag:31337,gyorsKeret:true}));await p.waitForTimeout(500);

  /* --- 1. a generátor --- */
  const g=await p.evaluate(()=>{let rossz=0,boss={},elit=0,tip={};
    for(let m=1;m<=1000;m++){const T=portyaTerkepGen(m,74);if(!portyaTerkepErvenyes(T))rossz++;boss[T.boss.boss]=(boss[T.boss.boss]||0)+1;
      [].concat(...T.sorok).forEach(N=>{tip[N.t]=(tip[N.t]||0)+1;if(N.t==="elit"&&!PORTYA_ATOK[N.atok])rossz++;if((N.t==="meccs"||N.t==="elit")&&!(N.nev&&N.ovr))rossz++;});}
    const a=JSON.stringify(portyaTerkepGen(42,74)),b2=JSON.stringify(portyaTerkepGen(42,74)),c=JSON.stringify(portyaTerkepGen(43,74));
    /* a szabály-ellenőrző maga is fog: egy rontott térképet elutasít */
    const R=portyaTerkepGen(7,74);R.sorok[0][0].t="bolt";const fog1=!portyaTerkepErvenyes(R);
    const R2=portyaTerkepGen(8,74);R2.sorok[2].forEach(N=>N.t="elit");const fog2=!portyaTerkepErvenyes(R2);
    return {rossz,boss,tip,det:a===b2,mas:a!==c,fog1,fog2};});
  ok(g.rossz===0,"1. 1000 mag: minden térkép érvényes",g);
  ok(g.det&&g.mas,"1. ugyanaz a mag → ugyanaz a térkép, más mag → más",g);
  ok(g.fog1&&g.fog2,"1. az ellenőrző a rontott térképet elutasítja");
  ok(g.boss.betonfal>300&&g.boss.feketepok>300,"1. mindkét boss előfordul",g.boss);
  ok(["meccs","elit","esemeny","bolt","tabor","kincs"].every(k=>g.tip[k]>0),"1. minden csomópont-típus előfordul",g.tip);

  /* --- 2–3. a mechanikák, vödrönkénti szimulációval --- */
  const m=await p.evaluate(()=>{
    const _km=portyaKemiaMul;portyaKemiaMul=()=>1;   /* 1.0.13.3.05-től a kémia is szoroz — itt kivéve, a vizsgált hatás tisztán */
    const F=S.futam;const pois=l=>{let L=Math.exp(-l),k=0,q=1;do{k++;q*=Math.random();}while(q>L);return k-1;};
    const allit=N=>{F.fazis="meccs";F.poz={sor:N.sor,j:N.j};};
    const B=F.terkep.boss;
    const ar=(N,opt)=>{allit(N);let o1=0,o2=0,a2=0,n=4000;const L={lf:1.6,la:1.2};
      for(let k=0;k<n;k++){let gf=opt&&opt.vezet?1:0,ga=0;
        for(let b=0;b<18;b++){const min=b*5;const mo=portyaPercMul("own",min,gf,ga),ma=portyaPercMul("opp",min,gf,ga);
          const x=pois(L.lf/18*mo),y=pois(L.la/18*ma);if(min<60)o1+=x;else o2+=x;if(min>=45)a2+=y;if(!(opt&&opt.fix)){gf+=x;ga+=y;}}
        _ptyF2={tag:null};}
      return {elott:o1/n,utan:o2/n,a2:a2/n};};
    const kontroll=(()=>{let o1=0,o2=0,a2=0,n=4000;for(let k=0;k<n;k++)for(let b=0;b<18;b++){const x=pois(1.6/18),y=pois(1.2/18);if(b*5<60)o1+=x;else o2+=x;if(b*5>=45)a2+=y;}return {elott:o1/n,utan:o2/n,a2:a2/n};})();
    const orig=B.boss,origSt=B.stilus;B.stilus=null;   /* 1.0.13.3.04-től: a mechanika a stílus-párosítás nélkül */
    const _em=F.emelet;F.emelet=3;   /* 1.0.13.5.01-től a teljes erejű mechanika a 3. emeleten (lent enyhébb) */
    B.boss="betonfal";const bf=ar(B,{fix:1});
    B.boss="feketepok";const fp=ar(B,{fix:1});
    B.boss="betonfal";const f2=ar(B,{vezet:1,fix:1});
    B.boss=orig;B.stilus=origSt;F.emelet=_em;
    /* az elit átkai: közvetlen szorzók */
    const E={sor:1,j:0,t:"elit",ovr:72,nev:"X (1)",id:"t"};F.terkep.sorok[1][0]=Object.assign(F.terkep.sorok[1][0],{});
    const N1=F.terkep.sorok[1][0],regi={t:N1.t,atok:N1.atok,nev:N1.nev,ovr:N1.ovr,stilus:N1.stilus};
    Object.assign(N1,{t:"elit",nev:N1.nev||"Real Madrid CF (2001/02)",ovr:72,stilus:null});allit(N1);   /* 1.0.13.3.04-től: a stílus-párosítás nélkül */
    const at={};
    for(const a of ["sar","villamrajt","faradt","busz"]){N1.atok=a;
      at[a]={own10:portyaPercMul("own",10,0,0),opp10:portyaPercMul("opp",10,0,0),own75:portyaPercMul("own",75,0,0),opp30:portyaPercMul("opp",30,0,0),ownHatrany:portyaPercMul("own",30,0,1)};}
    Object.assign(N1,regi,{stilus:regi.stilus});F.fazis="terkep";F.poz={sor:-1,j:-1};
    portyaKemiaMul=_km;
    return {kontroll,bf,fp,f2,at};});
  const r=(a,b)=>Math.round(a/b*100)/100;
  ok(Math.abs(r(m.bf.elott,m.kontroll.elott)-0.55)<0.06&&Math.abs(r(m.bf.utan,m.kontroll.utan)-1)<0.08,"2. a Betonfal: a 60. percig ~0,55× saját gól, utána ~1×",{elott:r(m.bf.elott,m.kontroll.elott),utan:r(m.bf.utan,m.kontroll.utan)});
  ok(Math.abs(r(m.fp.elott+m.fp.utan,m.kontroll.elott+m.kontroll.utan)-0.7)<0.06,"2. a Fekete Pók: végig ~0,7× saját gól",r(m.fp.elott+m.fp.utan,m.kontroll.elott+m.kontroll.utan));
  ok(Math.abs(r(m.f2.a2,m.kontroll.a2)-1.35)<0.1&&Math.abs(r(m.bf.a2,m.kontroll.a2)-1)<0.1,"2. a 2. fázis: szünetbeli vezetésnél a 2. félidőben ~1,35× nekik (vezetés nélkül ~1×)",{vezet:r(m.f2.a2,m.kontroll.a2),nem:r(m.bf.a2,m.kontroll.a2)});
  const A=m.at;
  ok(A.sar.own10===0.8&&A.sar.opp10===0.8&&A.villamrajt.opp10===1.3&&A.villamrajt.opp30===1&&A.faradt.own75===0.85&&A.faradt.own10===1&&A.busz.ownHatrany===0.7&&A.busz.own10===1,"3. az elit négy átka a leírás szerint",A);

  /* --- 4. ereklyék --- */
  const e=await p.evaluate(()=>{const F=S.futam,o={};
    const _km=portyaKemiaMul;portyaKemiaMul=()=>1;   /* 1.0.13.3.05-től a kémia is szoroz — itt kivéve, a vizsgált hatás tisztán */
    const N=ptyKovMeccs();N.stilus=null;F.ereklyek=[];o.alap=[portyaPercMul("own",30,0,0),portyaPercMul("opp",30,0,0)];
    F.ereklyek=["legmez"];o.legmez=[portyaPercMul("own",30,0,0),portyaPercMul("opp",30,0,0)].map(x=>Math.round(x/1*1000)/1000);
    /* 8 hely: 8 ereklye, a 9. az elengedőbe visz */
    F.ereklyek=[];const _t8=["kesztyu","cipo","bemondo","villamkezd","persely","hajra","keverogep","faklya"];   /* 1.0.13.7.01-től 10 hely */
    _t8.concat(Object.keys(PORTYA_EREKLYE).filter(k=>["A","B"].indexOf(PORTYA_EREKLYE[k].r)<0&&!/^tr_/.test(k)&&_t8.indexOf(k)<0&&k!=="granit"&&k!=="gyuru").slice(0,PORTYA_EREKLYE_MAX-8)).forEach(k=>portyaEreklyeKap(k,"meccs"));
    o.nyolc=F.ereklyek.length;
    portyaEreklyeKap("granit","meccs");o.fazis9=F.fazis;o.fuggo=F.fuggo&&F.fuggo.ereklye;o.meg8=F.ereklyek.length;
    portyaElenged("cipo");o.utan=F.ereklyek.slice();o.vissza=F.fazis;
    portyaEreklyeKap("gyuru","meccs");portyaElenged("uj");o.uj=F.ereklyek.indexOf("gyuru")<0&&F.ereklyek.length===PORTYA_EREKLYE_MAX;o.max=PORTYA_EREKLYE_MAX;
    /* hamiskártya, pajzs, lóhere, serleg */
    F.ereklyek=[];F.hitMax=10;F.hit=10;portyaEreklyeKap("hamis","meccs");o.hamis=[F.hitMax,F.hit];
    F.ereklyek=[];F.hitMax=10;F.hit=10;F.kegyelem=0;portyaEreklyeKap("kegyerem","meccs");o.pajzs0=F.kegyelem;
    const h0=F.hit;portyaEredmeny(0,1);o.pajzs=[h0-F.hit,F.kegyelem,F.utolso.pajzs];
    ptyKovMeccs();F.ereklyek=["lohere"];const h1=F.hit;portyaEredmeny(1,1);o.lohere=h1-F.hit;
    F.hit=10;const Ns=ptyKovMeccs();F.ereklyek=["serleg"];F.kegyelem=0;const h2=F.hit;portyaEredmeny(0,2);o.serleg=h2-F.hit;o.serlegVart=Ns&&Ns.t==="boss"?5:3;
    F.ereklyek=[];portyaKemiaMul=_km;
    return o;});
  ok(e.alap[0]===1&&e.alap[1]===1&&e.legmez[0]===1.12&&e.legmez[1]===0.92,"4. a Legendás mez: +12% gólesély, −8% kapott",e);
  ok(e.nyolc===e.max&&e.fazis9==="elenged"&&e.fuggo==="granit"&&e.meg8===e.max,"4. a tarisznya fölötti ereklye az elengedő képernyőre visz (1.0.13.7.01-től 10 hely)",e);
  ok(e.utan.indexOf("cipo")<0&&e.utan.indexOf("granit")>=0&&e.utan.length===e.max&&e.vissza==="meccs"&&e.uj,"4. az elengedés és az „újat nem kérem\" működik",e);
  ok(e.hamis[0]===8&&e.hamis[1]===8,"4. a Hamiskártya: −2 Hit-határ",e.hamis);
  ok(e.pajzs0===1&&e.pajzs[0]===0&&e.pajzs[1]===0&&e.pajzs[2]===true,"4. a pajzs elnyel egy vereséget",e.pajzs);
  ok(e.lohere===0&&e.serleg===e.serlegVart,"4. Lóhere: a döntetlen ingyen · Átkozott serleg: a vereség eggyel több (−3, bossnál −5)",{lohere:e.lohere,serleg:e.serleg,vart:e.serlegVart});

  /* --- 5. a csomópontok a felületről --- */
  await p.evaluate(()=>portyaUjFutam({osztaly:"villam",mag:2024,gyorsKeret:true}));
  const cs=await p.evaluate(()=>{const F=S.futam,o={};
    F.hit=5;F.hitMax=10;F.erme=500;F.ereklyek=[];
    /* egy kézzel kitett csomópont a következő sorba: típusonként */
    const tesz=t=>{const el=portyaElerheto(F);const x=el[0];const N=portyaTNode(F,x.sor,x.j);N.t=t;portyaLep(x.sor,x.j);return N;};
    tesz("bolt");const A=F.ajanlat;o.bolt={tip:A.tip,jat:A.jat.length,ere:A.ere.length};
    const ar=A.ere[0].ar,e0=F.erme;document.querySelector('#portyaBody [data-ptybolt="e:0"]').click();
    o.bolt.vett=[e0-S.futam.erme===ar,S.futam.ereklyek.indexOf(A.ere[0].k)>=0,!!document.querySelector('#portyaBody [data-ptybolt="e:0"]').disabled];
    return o;});
  ok(cs.bolt.tip==="bolt"&&cs.bolt.jat>=1&&cs.bolt.ere===3&&cs.bolt.vett.every(Boolean),"5. a Bolt: kínálat, a vásárlás levonja az árat, az ereklye megvan, a tétel lezárul",cs.bolt);
  if(KEP){fs.mkdirSync(KEP,{recursive:true});await p.screenshot({path:path.join(KEP,"bolt.png"),fullPage:true});}

  /* --- 6. újratöltés a Bolt közepén --- */
  const elotte=await p.evaluate(()=>({aj:JSON.stringify(S.futam.ajanlat),poz:S.futam.poz,erme:S.futam.erme,ere:S.futam.ereklyek.slice()}));
  await p.evaluate(()=>goHomeScreen());await p.waitForLoadState("load");await p.waitForTimeout(2000);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */
  const utana=await p.evaluate(()=>({aj:JSON.stringify(S.futam.ajanlat),poz:S.futam.poz,erme:S.futam.erme,ere:S.futam.ereklyek.slice(),
    bolt:!!document.querySelector('#portyaBody [data-ptybolt]'),elad:!!document.querySelector('#portyaBody [data-ptybolt="e:0"]:disabled')}));
  ok(utana.bolt&&utana.elad&&utana.aj===elotte.aj&&JSON.stringify(utana.poz)===JSON.stringify(elotte.poz)&&utana.erme===elotte.erme&&JSON.stringify(utana.ere)===JSON.stringify(elotte.ere),
    "6. újratöltés után ugyanaz a bolt, a megvett tétel megvett marad",{elotte:{poz:elotte.poz,erme:elotte.erme},utana:{poz:utana.poz,erme:utana.erme,bolt:utana.bolt,elad:utana.elad}});

  const cs2=await p.evaluate(()=>{const F=S.futam,o={};
    document.getElementById("ptyTovabbBtn").click();o.terkep=F.fazis;
    const tesz=t=>{const el=portyaElerheto(F);const x=el[0];const N=portyaTNode(F,x.sor,x.j);N.t=t;portyaLep(x.sor,x.j);return N;};
    /* Edzőtábor: pihenés */
    F.hit=5;tesz("tabor");document.querySelector('#portyaBody [data-ptytabor="piheno"]').click();o.tabor=[F.hit,!!document.getElementById("ptyTovabbBtn")];
    document.getElementById("ptyTovabbBtn").click();
    /* Esemény: az első döntés */
    if(F.poz.sor<4){tesz("esemeny");const A=F.ajanlat;o.esemeny=A.e;document.querySelector('#portyaBody [data-ptyesem="0"]').click();
      o.esemenyKesz=!!(F.ajanlat&&F.ajanlat.kesz)||F.fazis==="elenged";if(F.fazis==="elenged")portyaElenged("uj");document.getElementById("ptyTovabbBtn").click();}
    /* Kincs */
    if(F.poz.sor<4){tesz("kincs");const e0=F.erme,r0=F.ereklyek.length;document.getElementById("ptyKincsBtn").click();
      if(F.ajanlat.jatDont)document.querySelector('[data-ptykincs="be"]').click();   /* 1.0.13.17.00 — a Kincs játékosáról döntés */
      o.kincs=!!F.ajanlat.kesz&&(F.erme>e0||F.ereklyek.length>r0||/csatlakozik/.test(F.ajanlat.kesz.txt));
      if(F.fazis==="elenged")portyaElenged("uj");document.getElementById("ptyTovabbBtn").click();}
    return o;});
  ok(cs2.terkep==="terkep"&&cs2.tabor[0]===7&&cs2.tabor[1],"5. az Edzőtábor: pihenés +2 ❤️ (1.0.13.13.00-tól a Labirintusban, mellé +40 🔋)",cs2);
  ok(cs2.esemenyKesz!==false&&cs2.kincs!==false,"5. az Esemény döntése és a Kincs nyitása lezárul",cs2);
  /* győzelem után a jutalom-választó a felületen */
  const j=await p.evaluate(()=>{portyaUjFutam({osztaly:"bombazok",mag:606,gyorsKeret:true});const F=S.futam;const N=ptyKovMeccs();if(!N||N.t==="boss")return {kihagyva:1};
    portyaEredmeny(3,0);ptyExtraKihagy();portyaKepernyo();const o={fazis:F.fazis,lapok:document.querySelectorAll("#portyaBody [data-ptylada]").length};   /* 1.0.13.5.02-től ládák */
    const L=F.ajanlat.lapok,i=L.findIndex(x=>x.t==="erme");const e0=F.erme;
    if(i>=0){document.querySelector(`#portyaBody [data-ptylada="${i}"]`).click();document.querySelector(`#portyaBody [data-ptyjut="${i}"]`).click();}else document.getElementById("ptyJutSkip").click();
    o.utan=F.fazis;o.erme=F.erme-e0;return o;});
  ok(!j.kihagyva&&(j.fazis==="jutalom"&&j.lapok>=2&&j.utan==="terkep"),"5. győzelem után jutalom-választó, a választás vissza a térképre",j);

  /* --- 7. a boss --- */
  const bo=await p.evaluate(()=>{const F=S.futam;F.hit=10;F.hitMax=10;const B=ptyVegsohoz();if(!B)return {nincs:1};   /* 1.0.13.3.08-tól: a végső boss */
    portyaKepernyo();const feld=(document.querySelector("#portyaBody .ptyFeld")||{}).textContent||"";
    portyaEredmeny(2,0);portyaKepernyo();
    const A=kuPortyaAdat(2,0,B.nev,null,{});
    return {all:F.allapot,feld,vege:!!document.getElementById("ptyUjBtn"),kicker:A&&A.kicker,bossok:F.stat.bossok,becenev:B.becenev};});
  ok(bo.all==="gyozelem"&&bo.vege&&bo.bossok>=1,"7. a boss legyőzése: győzelem, vége-képernyő",bo);
  ok(/Felderítés/.test(bo.feld)&&/2\. fázis/.test(bo.feld)&&bo.kicker&&bo.kicker.indexOf(bo.becenev)>=0,"7. felderítés a boss előtt, az ünneplés a boss becenevével",bo);
  if(KEP)await p.screenshot({path:path.join(KEP,"vege.png"),fullPage:true});

  /* --- 8. bot: 45 teljes portya --- */
  const bot=await p.evaluate(()=>{
    const _al=addLine;addLine=()=>{};
    const pois=l=>{let L=Math.exp(-l),k=0,q=1;do{k++;q*=Math.random();}while(q>L);return k-1;};
    const sim=()=>{const Nd=portyaNode(),MS=buildMatchSnapshot(),L=matchLambdas(MS,Nd.ovr,0);let gf=0,ga=0;
      for(let b=0;b<18;b++){const min=b*5;gf+=pois(L.lf/18*portyaPercMul("own",min,gf,ga));ga+=pois(L.la/18*portyaPercMul("opp",min,gf,ga));}return [gf,ga];};
    const o={n:0,vege:0,hiba:[],tip:{},esem:{},max8:true};
    for(let n=0;n<45;n++){try{
      portyaUjFutam({osztaly:["bombazok","beton","villam"][n%3],mag:5000+n,gyorsKeret:true});const F=S.futam;let k=0;
      while(F.allapot==="fut"&&k++<900){
        if(F.fazis==="terkep"){const el=portyaElerheto(F),x=el[(n+k)%el.length];portyaLep(x.sor,x.j);o.tip[portyaTNode(F,x.sor,x.j).t]=(o.tip[portyaTNode(F,x.sor,x.j).t]||0)+1;continue;}
        if(F.fazis==="meccs"){const [a,c]=sim();portyaEredmeny(a,c);continue;}
        if(F.fazis==="jutalom"){portyaJutalomValaszt(k%F.ajanlat.lapok.length);continue;}
        if(F.fazis==="elenged"){portyaElenged(F.ereklyek[k%PORTYA_EREKLYE_MAX]);continue;}
        if(F.fazis==="emeletVege"){portyaUjEmelet();continue;}   /* 1.0.13.3.08 */
        if(F.fazis==="arculat"){portyaArculatKihagy();continue;}
        if(F.fazis==="csomopont"){const A=F.ajanlat;
          if(A.tip==="bolt"){A.ere.forEach((x,i)=>{if(F.fazis==="csomopont"&&F.erme>=x.ar)portyaVesz("e:"+i);});if(F.fazis==="csomopont")portyaCsomopontVege();continue;}
          if(A.tip==="esemeny"&&!A.kesz){o.esem[A.e]=1;const O=PORTYA_ESEMENY[A.e].o(A.A);let i=O.findIndex(z=>!z.kell||F.erme>=z.kell);portyaEsemenyValaszt(i<0?O.length-1:i);continue;}
          if(A.tip==="tabor"&&!A.kesz){portyaTaborValaszt(["piheno","gyak:0","csapat"][k%3]);if(!F.ajanlat.kesz)portyaTaborValaszt("csapat");continue;}
          if(A.tip==="kincs"&&A.jatDont){portyaKincsJat(true);continue;}   /* 1.0.13.17.00 */
          if(A.tip==="kincs"&&!A.kesz){portyaKincsNyit();continue;}
          portyaCsomopontVege();continue;}
        o.hiba.push("fázis: "+F.fazis);break;}
      o.n++;if(F.allapot==="gyozelem"||F.allapot==="bukas")o.vege++;else o.hiba.push(n+": "+F.allapot+"/"+F.fazis);
      if(F.ereklyek.length>PORTYA_EREKLYE_MAX)o.max8=false;}catch(e){o.hiba.push(String(e.stack||e).slice(0,300));}}
    addLine=_al;return o;});
  ok(bot.n===45&&bot.vege===45&&bot.hiba.length===0&&bot.max8,"8. 45 bot-portya hiba nélkül véget ér, soha nincs a plafonnál (10) több ereklye",{vege:bot.vege,hiba:bot.hiba.slice(0,3)});
  ok(["meccs","elit","esemeny","bolt","tabor","kincs","boss"].every(t=>bot.tip[t]>0)&&Object.keys(bot.esem).length>=8,"8. minden csomópont-típus és legalább 8 féle esemény előfordult (a meccsek véletlenek, ezért nem mindig mind a 10)",{tip:bot.tip,esem:Object.keys(bot.esem).length});

  ok(errs.length===0,"9. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
