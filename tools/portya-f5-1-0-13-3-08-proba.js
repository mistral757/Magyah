/* 🗺️ 1.0.13.3.08 — PORTYA F5: három emelet, tíz boss + a végső, trófeák, összeolvasztás, Hőfok, gyors meccs
   KIMONDOTT KÉRÉS: „Nézzük meg az f5öt, utána csinálok megint egy tesztjáékot"
   Amit mér:
     1. az emeletek: az 1. emelet bossa az 1. emelet köréből; legyőzve: az emelet vége, a trófea és +3 ❤️; a 2. emelet útja
        a célréses szabállyal áll be (legalább +0,5 az előzőhöz), más bossal; a 3. emelet tetején a végső boss („Az Ahanycapat
        1954"), ami a 3. boss után nyílik; legyőzve: győzelem, és nyílik a következő Hőfok;
     2. mind a 10 boss mechanikája a leírás szerint szoroz (Lisszabon, Csoda, Fekete Pók, Betonfal, Tizenegyes-rém
        + a büntetőpárbaj, Présgép, Gépezet, Isztambul, Fergie-idő, Passzlabirintus) és a végső boss három fázisa;
     3. a trófeák: nem jönnek véletlen kínálatban; a Rém kesztyűje mellett a döntetlen ingyen, a Fogaskerékkel +6 ismertség;
     4. az összeolvasztás: a 9. ereklyénél két azonos ritkaságú kiválasztva egy eggyel ritkábbá olvad, és az új is befér;
     5. a Hőfok: a választó csak nyitott fokoknál; −0,4 célrés fokonként; 2-től a boss 2. fázisa vezetés nélkül is; 4-től −1 ❤️;
     6. a gyors meccs: a sima meccs 2× tempóval és legfeljebb 3 jelenettel fut, utána visszaáll; kikapcsolható; a boss élőben;
     7. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9750);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");localStorage.removeItem("portyaHofok30_0");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */
  const r1=x=>Math.round(x*10)/10;

  /* --- 1. az emeletek --- */
  const e=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:2718,gyorsKeret:true});const F=S.futam,o={};
    o.e1=[F.emelet,F.terkep.boss.boss,!!F.terkep.vegso];o.alap1=F.alap;
    ptyBosshoz();F.hit=5;portyaEredmeny(2,0);if(F.fazis==="elenged")portyaElenged("uj");
    o.v1=[F.fazis,F.hit,portyaVan(PORTYA_TROFEA[o.e1[1]])];portyaKepernyo();o.gomb=!!document.getElementById("ptyEmeletBtn");
    const ms=portyaMyMs();document.getElementById("ptyEmeletBtn").click();
    o.e2=[F.emelet,F.terkep.boss.boss,!!F.terkep.vegso,F.fazis];o.alap2=F.alap;o.elvart2=Math.round((o.alap1+PORTYA_EMELET_NO)*10)/10;   /* 1.0.13.5.01-től rögzített görbe */
    ptyBosshoz();portyaEredmeny(2,0);if(F.fazis==="elenged")portyaElenged("uj");portyaUjEmelet();
    o.e3=[F.emelet,F.terkep.boss.boss,!!F.terkep.vegso,portyaEllNev(F.terkep.vegso)];
    ptyBosshoz();portyaEredmeny(2,0);if(F.fazis==="elenged")portyaElenged("uj");
    o.nyilt=JSON.stringify(portyaElerheto(F));o.vsor=F.terkep.sorok.length+1;o.f3=F.fazis;
    const V=ptyVegsohoz();o.V=V&&V.vegso;portyaEredmeny(3,0);o.vege=[F.allapot,F.ujHofok,portyaHofokMax()];
    portyaKepernyo();o.txt=(document.querySelector("#portyaBody .ptyVege")||{}).textContent;return o;});
  ok(e.e1[0]===1&&PORTYA_POOL(e).p1&&!e.e1[2],"1. 1. emelet: boss az 1. körből, nincs végső",e.e1);
  ok(e.v1[0]==="emeletVege"&&e.v1[1]===8&&e.v1[2]&&e.gomb,"1. emelet vége: trófea, +3 ❤️, „Fel a 2. emeletre\"",e.v1);
  ok(e.e2[0]===2&&e.e2[3]==="terkep"&&e.alap2===e.elvart2,"1. a 2. emelet útja a draftkori alaptól rögzítetten nő (+PORTYA_EMELET_NO, 1.0.13.5.01)",{a1:e.alap1,a2:e.alap2,elvart:e.elvart2});
  ok(e.e3[0]===3&&e.e3[2]&&e.e3[3]==="Az Ahanycapat 1954"&&e.f3==="terkep"&&e.nyilt===`[{"sor":${e.vsor},"j":0}]`,"1. 3. emelet: a végső boss („Az Ahanycapat 1954\") a 3. boss után nyílik",e);
  ok(e.V&&e.vege[0]==="gyozelem"&&e.vege[1]===1&&e.vege[2]===1&&/Ahanycapat/.test(e.txt)&&/Hőfok/.test(e.txt),"1. a végső boss legyőzve: győzelem, nyílik az 1. Hőfok",e.vege);

  /* --- 2. a mechanikák --- */
  const m=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:31,gyorsKeret:true,hofok:0});const F=S.futam;const _km=portyaKemiaMul;portyaKemiaMul=()=>1;
    F.emelet=3;   /* 1.0.13.5.01-től a teljes erejű mechanika a 3. emeleten él (az 1–2. emeleten enyhébb, lásd a 6. pontot) */
    const B=F.terkep.boss;B.stilus=null;F.fazis="meccs";F.poz={sor:F.terkep.sorok.length,j:0};F.ereklyek=[];F.buff=[];F.meccsTerv=null;
    const st=k=>{B.boss=k;_ptyF2={tag:null};};const own=(min,gf,ga)=>Math.round(portyaPercMul("own",min,gf,ga)*1000)/1000,opp=(min,gf,ga)=>Math.round(portyaPercMul("opp",min,gf,ga)*1000)/1000;
    const o={};
    st("lisszabon");o.lisz=[opp(10,0,0),opp(15,1,0)];
    st("csoda");opp(25,0,0);o.csoda=[opp(30,1,0),opp(35,1,0),opp(40,1,0)];
    st("feketepok");o.pok=own(10,0,0);st("betonfal");o.beton=[own(10,0,0),own(65,0,0)];
    st("tizenegyes");o.rem=own(10,0,0);
    S.tactics.active="busz";st("presgep");o.pres1=own(10,0,0);S.tactics.active="hosszu";st("presgep");o.pres2=own(10,0,0);
    st("isztambul");own(40,1,0);own(45,1,0);o.iszt=[opp(50,1,0),opp(65,1,0)];
    st("fergie");o.fergie=[opp(80,0,0),opp(85,0,0)];
    S.tactics.active="busz";st("passz");o.passz1=own(10,0,0);S.tactics.active="kontra";st("passz");o.passz2=own(10,0,0);
    /* gépezet: 2. félidőben a taktikádat verő stílus */
    S.tactics.active="busz";st("gepezet");B.stilus="busz";o.gep=[own(30,0,0),own(60,0,0)];B.stilus=null;
    /* végső */
    st("ahanycapat");o.vegso=[opp(10,0,0),opp(30,0,0),opp(75,0,1),own(75,0,1),opp(75,1,0)];
    /* büntetőpárbaj: determinisztikus, ~35% */
    let gy=0;for(let i=0;i<200;i++){F.mag=1000+i;const r=portyaRnd(F,"parbaj|B|0")();if(r<0.35)gy++;}o.parbaj=gy;
    portyaKemiaMul=_km;return o;});
  const fx=m;
  ok(fx.lisz[0]===1.2&&fx.lisz[1]===1,"2. Lisszabon: +20% nekik, amíg nem szerzel gólt",fx.lisz);
  ok(fx.csoda[0]===1.4&&fx.csoda[1]===1.4&&fx.csoda[2]===1,"2. A Csoda: a gólod után 10 percig +40% nekik",fx.csoda);
  ok(fx.pok===0.7&&fx.beton[0]===0.55&&fx.beton[1]===1&&fx.rem===0.8,"2. Fekete Pók −30%, Betonfal −45% a 60. percig, Tizenegyes-rém −20%",fx);
  ok(fx.pres1===0.75&&fx.pres2===1&&fx.passz1===0.65&&fx.passz2===0.98,"2. Présgép (kivéve hosszú/kontra), Passzlabirintus (kontrával −2%)",fx);
  ok(fx.iszt[0]===r1(1.6*1.35*1000)/1000||Math.abs(fx.iszt[0]-2.16)<0.01,"2. Isztambul: vezetés a szünetben → a 45–60. percben +60% (a dühön felül)",fx.iszt);
  ok(Math.abs(fx.iszt[1]-1.35)<0.01&&fx.fergie[0]===1&&fx.fergie[1]===2,"2. Fergie-idő: a 85. perctől ×2",fx.fergie);
  ok(fx.gep[0]===1&&fx.gep[1]===0.86,"2. A Gépezet: a második félidőben a taktikádat verő stílus (rossz párosítás)",fx.gep);
  ok(fx.vegso[0]===1.6&&fx.vegso[1]===1.25&&fx.vegso[2]===0.7&&fx.vegso[3]===0.7&&fx.vegso[4]===1,"2. Az Ahanycapat: 6:3 rohamkezdés, Puskás napja, a berni eső",fx.vegso);
  ok(fx.parbaj>45&&fx.parbaj<95,"2. a büntetőpárbaj ~35% (200 magból)",fx.parbaj);

  /* --- 3. trófeák --- */
  const t=await p.evaluate(()=>{const o={};let tr=0;const rnd=mulberry32(5);for(let i=0;i<300;i++)portyaEreklyeAjanl(rnd,3,i%2===0).forEach(k=>{if(PORTYA_EREKLYE[k].r==="B")tr++;});o.veletlen=tr;
    portyaUjFutam({osztaly:"beton",mag:77,gyorsKeret:true});const F=S.futam;ptyKovMeccs();F.ereklyek=["tr_tizenegyes"];const h=F.hit;portyaEredmeny(1,1);o.dontetlen=h-F.hit;
    ptyKovMeccs();F.ereklyek=["tr_gepezet"];const k=S.tactics.active;const l0=S.tactics.levels[k];portyaEredmeny(1,0);o.gyak=Math.round(S.tactics.levels[k]-l0);return o;});
  ok(t.veletlen===0&&t.dontetlen===0&&t.gyak===6,"3. trófea nem jön véletlenül; Rém kesztyűje: a döntetlen ingyen; Fogaskerék: +6 ismertség",t);

  /* --- 4. összeolvasztás --- */
  const o4=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ereklyek=[];
    /* 1.0.13.7.01-től 10 hely: a régi nyolcas listát más ereklyékből álló töltelék egészíti ki */
    const alap8=["kesztyu","cipo","hajra","keverogep","faklya","granit","gyuru","legmez"];
    const tolt=Object.keys(PORTYA_EREKLYE).filter(k=>["A","B"].indexOf(PORTYA_EREKLYE[k].r)<0&&!/^tr_/.test(k)&&alap8.indexOf(k)<0&&k!=="bemondo").slice(0,PORTYA_EREKLYE_MAX-8);
    alap8.concat(tolt).forEach(k=>portyaEreklyeKap(k,"terkep"));
    portyaEreklyeKap("bemondo","terkep");portyaKepernyo();const o={f:F.fazis};
    document.querySelector('#portyaBody [data-ptyolv="kesztyu"]').click();document.querySelector('#portyaBody [data-ptyolv="cipo"]').click();
    o.tilt=!!document.querySelector('#portyaBody [data-ptyolv="hajra"]:disabled');o.gomb=!document.getElementById("ptyOlvBtn").disabled;
    document.getElementById("ptyOlvBtn").click();
    o.uj=F.ereklyek.slice();o.db=F.ereklyek.length;o.fazis=F.fazis;
    o.ritka=F.ereklyek.filter(k=>alap8.concat(tolt,["bemondo"]).indexOf(k)<0).map(k=>PORTYA_EREKLYE[k].r);
    return o;});
  ok(o4.f==="elenged"&&o4.tilt&&o4.gomb,"4. a 9. ereklyénél: két Közönséges kijelölve, más ritkaság tiltva",o4);
  ok(o4.db===10&&o4.uj.indexOf("kesztyu")<0&&o4.uj.indexOf("cipo")<0&&o4.uj.indexOf("bemondo")>=0&&o4.ritka.join()==="R"&&o4.fazis==="terkep","4. összeolvasztva: egy Ritka lett belőlük, az új is befért (a plafonig, 1.0.13.7.01-től 10)",o4);

  /* --- 5. Hőfok --- */
  await p.evaluate(()=>{S.futam=null;portyaKepernyo();});
  const h=await p.evaluate(()=>{const o={};o.valaszto=document.querySelectorAll("#portyaBody [data-ptyhofok]").length;
    portyaUjFutam({osztaly:"beton",mag:5,gyorsKeret:true,hofok:0});o.cel0=S.futam.celres;
    localStorage.setItem("portyaHofok30_0","4");_ptyHofok=null;
    portyaUjFutam({osztaly:"beton",mag:5,gyorsKeret:true,hofok:4});o.cel4=S.futam.celres;o.hit4=S.futam.hitMax;
    portyaUjFutam({osztaly:"beton",mag:5,gyorsKeret:true,hofok:2});const F=S.futam;F.emelet=3;const B=ptyBosshoz();B.stilus=null;_ptyF2={tag:null};
    const _km=portyaKemiaMul;portyaKemiaMul=()=>1;F.ereklyek=[];F.buff=[];portyaPercMul("own",45,0,0);o.f2=Math.round(portyaPercMul("opp",50,0,0)/((PORTYA_BOSS[B.boss].opp||(()=>1))(50,0,0,{gfMin:null,on:true}))*100)/100;portyaKemiaMul=_km;
    S.futam=null;portyaKepernyo();o.valaszto2=document.querySelectorAll("#portyaBody [data-ptyhofok]").length;return o;});
  ok(h.valaszto===2&&h.valaszto2===5,"5. a Hőfok-választó a nyitott fokokkal (0–1, majd 0–4)",h);
  ok(Math.abs((h.cel0-h.cel4)-1.6)<0.01&&h.hit4===9,"5. 4. Hőfok: −1,6 célrés és −1 ❤️",h);
  ok(h.f2===1.35,"5. 2. Hőfoktól a boss 2. fázisa vezetés nélkül is él",h.f2);

  /* --- 6. gyors meccs --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:12,gyorsKeret:true,hofok:0});ptyKovMeccs();portyaKepernyo();});
  const g=await p.evaluate(()=>({gomb:(document.querySelector("#portyaBody [data-ptygyors]")||{}).textContent,seb:matchSpeed}));
  await p.evaluate(()=>document.getElementById("ptyMeccsBtn").click());await p.waitForTimeout(400);
  await p.evaluate(()=>document.getElementById("kickBtn").click());await p.waitForTimeout(700);
  const g2=await p.evaluate(()=>({seb:matchSpeed,keret:_mev&&_mev.keret,pl:S.playing}));
  let vege=false;for(let i=0;i<150&&!vege;i++){await p.waitForTimeout(300);
    await p.evaluate(()=>{const b=document.querySelector('#ptyFelido [data-ptyfel="terv"]');if(b)b.click();
      const ov=[...document.querySelectorAll('[role="dialog"],.modal,[id$="Modal"],#chPop')].filter(e=>!e.classList.contains("hide")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0);
      if(!S.playing)for(const o of ov){const B=[...o.querySelectorAll("button")].filter(x=>x.offsetParent&&!x.disabled&&!/ne mutass|🔕/i.test(x.textContent));if(B.length){(B.find(x=>/Rendben|Tovább|Szuper|Kész|Bezár/i.test(x.textContent))||B[B.length-1]).click();break;}}
      const w=document.getElementById("skillAssignWrap"),sc=document.getElementById("scSkill");
      if(sc&&!sc.classList.contains("hide")&&w&&!w.classList.contains("hide")){const x=[...w.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent);if(x)x.click();}});
    vege=await p.evaluate(()=>!S.playing&&!document.getElementById("scPortya").classList.contains("hide"));}
  const g3=await p.evaluate(()=>({seb:matchSpeed,meccs:S.futam.stat.meccs}));
  ok(/Gyors meccs: BE/.test(g.gomb||"")&&g2.seb===2&&g2.keret===3&&g2.pl,"6. gyors meccs: 2× tempó, legfeljebb 3 jelenet",{g,g2});
  ok(vege&&g3.seb===g.seb&&g3.meccs===1,"6. a meccs után a tempó visszaáll",{g3,elotte:g.seb});
  const g4=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;const N=ptyKovMeccs();portyaKepernyo();
    document.querySelector("#portyaBody [data-ptygyors]").click();const ki=portyaMeccsTerv().gyors===false&&!portyaGyorsKell();
    const B=ptyBosshoz();portyaKepernyo();return {ki,boss:B&&B.t,gombBoss:!!document.querySelector("#portyaBody [data-ptygyors]"),kell:portyaGyorsKell()};});
  ok(g4.ki&&g4.boss==="boss"&&!g4.gombBoss&&!g4.kell,"6. kikapcsolható; a boss mindig élőben (nincs gyors)",g4);

  ok(errs.length===0,"7. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
  function PORTYA_POOL(o){return {p1:["lisszabon","csoda","feketepok"].indexOf(o.e1[1])>=0};}})();
