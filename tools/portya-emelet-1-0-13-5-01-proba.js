/* 🗺️ 1.0.13.5.01 — PORTYA: hosszabb emeletek, rögzített fejlődési görbe, 🏋️ Fejlesztőközpont, emeletenként erősödő boss
   + a négy új fejlesztői jegyzet (jmxdgmx93kk1a, jmxdgbgj5elqg, jmxdg6aq51jp3, jmxddd1u354cj)
   KIMONDOTT KÉRÉS: „Stagenként a bossig sokkal több meccs és fejlődési lehetőség kell. Így a bossfight kb random, hogy
   sikerül e. Legyen az az érzése az embernek, hogy lehet jól meg nem jól gazdálkodni odáig."
   Amit mér:
     1. az emeletes futam térképe 8 sor + boss (a régi, emelet nélküli hívás 5 sor marad); 1000 magból minden érvényes; az út
        közben van Edzőtábor; a sorok ereje egyenletesen nő (−1,5 … +1,5); a régi 5 soros futam útja is működik;
     2. a rögzített görbe: a 2. és 3. emelet alapja a draftkori alap + PORTYA_EMELET_NO × (emelet − 1), akármennyit
        erősödtél közben;
     3. a boss ereje emeletenként: az 1. emeleten a mechanika és a rossz párharc büntetése fele, a 2.-on 80%, a 3.-on és a
        végső bossnál teljes (jmxdgmx93kk1a);
     4. 🏋️ Fejlesztőközpont: a térképről nyílik, a csapatedzés minden kezdőt +1-gyel, az egyéni edzés +2-vel emel, a
        taktika +8 ismeretet, a skill-tanítás új skillt ad; az árak vásárlásonként nőnek; pénz nélkül tiltva; mentés és
        újratöltés után megmarad; vissza a térképre;
     5. a felállás (a draft-pálya) a Portya minden nézetében látszik, nem csukható (jmxdgbgj5elqg);
     6. a kezdőlapon a mentések között a Portya is ott van, Folytatás gombbal (jmxdg6aq51jp3); „Három út a kezdőrúgásig";
     7. a lehúzós frissítés csak a lap tetejéről indul: ha közben görgetett, nem frissít (jmxdg6aq51jp3);
     8. a teljes képernyőt koppintás nem kéri vissza magától (jmxdg6aq51jp3);
     9. a csapatszerepek alapból automatikusak; a kifejezett „nincs" megmarad (jmxddd1u354cj);
    10. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9761);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,600):""));if(!c)hiba++;};
  const errs=[];
  const ctx=await b.newContext({viewport:{width:375,height:834},hasTouch:true});
  const p=await ctx.newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");localStorage.removeItem("portyaHofok30_0");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);

  /* --- 6a. a kezdőlap szövege (még Portya-mentés nélkül) --- */
  const k0=await p.evaluate(()=>({cim:[...document.querySelectorAll("#heWaySect .heH")].map(e=>e.textContent).join("|"),
    chip:!!document.querySelector('#mpHomeRooms [data-portya]')}));
  ok(/Három út a kezdőrúgásig/.test(k0.cim)&&!k0.chip,"6. „Három út a kezdőrúgásig\"; Portya-mentés nélkül nincs Portya-sor",k0);

  /* --- 7. a lehúzós frissítés: görgetett lapon nem indul --- */
  const ptr=await p.evaluate(async()=>{
    const home=document.getElementById("mpViewHome");let frissult=0;const _f=window.heFrissit;window.heFrissit=()=>{frissult++;};
    /* a kezelő a heFrissit globált a hívás pillanatában oldja fel? — a modulban közvetlenül hívja, ezért a reload-ot fogjuk */
    const T=(y,x)=>new Touch({identifier:1,target:home,clientX:x||100,clientY:y});
    const huz=(tav,gorget)=>{home.dispatchEvent(new TouchEvent("touchstart",{touches:[T(100)],bubbles:true}));
      if(gorget)home.scrollTop=gorget;
      for(let d=10;d<=tav;d+=20)home.dispatchEvent(new TouchEvent("touchmove",{touches:[T(100+d)],bubbles:true}));
      const jel=document.getElementById("hePtr");const t=jel&&jel.classList.contains("on")?jel.textContent:"";
      home.scrollTop=0;
      /* elengedés helyett a jelzőt olvassuk: a touchend tényleg újratöltene */
      home.dispatchEvent(new TouchEvent("touchcancel",{touches:[],bubbles:true}));return t;};
    const o={};
    o.tetejen=huz(160,0);
    /* görgetett lapról indított húzás */
    const h0=document.getElementById("mpEntry").scrollHeight>document.getElementById("mpEntry").clientHeight;
    const sc=document.getElementById("mpEntry");   /* a kezdőlap görgetője */
    sc.scrollTop=300;const lent=sc.scrollTop>0;
    home.dispatchEvent(new TouchEvent("touchstart",{touches:[T(100)],bubbles:true}));
    sc.scrollTop=0;   /* visszagörgetés a tetejére, az ujj még lent */
    for(let d=10;d<=200;d+=20)home.dispatchEvent(new TouchEvent("touchmove",{touches:[T(100+d)],bubbles:true}));
    const jel=document.getElementById("hePtr");o.gorgetett=jel&&jel.classList.contains("on")?jel.textContent:"";
    home.dispatchEvent(new TouchEvent("touchcancel",{touches:[],bubbles:true}));
    o.lent=lent;o.gorgetheto=h0;
    /* felfelé induló mozdulat */
    home.dispatchEvent(new TouchEvent("touchstart",{touches:[T(300)],bubbles:true}));
    home.dispatchEvent(new TouchEvent("touchmove",{touches:[T(280)],bubbles:true}));
    for(let d=0;d<=200;d+=20)home.dispatchEvent(new TouchEvent("touchmove",{touches:[T(280+d)],bubbles:true}));
    o.felfele=jel&&jel.classList.contains("on")?jel.textContent:"";
    home.dispatchEvent(new TouchEvent("touchcancel",{touches:[],bubbles:true}));
    window.heFrissit=_f;return o;});
  ok(/Engedd el/.test(ptr.tetejen)&&ptr.lent&&ptr.gorgetett===""&&ptr.felfele==="","7. lehúzás csak a lap tetejéről: görgetett lapról vagy felfelé induló mozdulatra nincs frissítés",ptr);

  /* --- 8. a teljes képernyő: koppintás nem kéri vissza --- */
  const fs8=await p.evaluate(()=>{let kert=0;const el=document.documentElement,_r=el.requestFullscreen;
    el.requestFullscreen=function(){kert++;return Promise.resolve();};
    const _p=window.pwaInstalled;window.pwaInstalled=()=>true;
    Object.defineProperty(window,"innerHeight",{configurable:true,get:()=>300});
    fsVisszaNez();document.body.click();document.getElementById("mpViewHome").click();
    const g=document.getElementById("fsVisszaBtn");const o={kert,gomb:!!(g&&!g.classList.contains("hide"))};
    if(g)g.click();o.gombra=kert;
    window.pwaInstalled=_p;delete window.innerHeight;el.requestFullscreen=_r;fsVisszaNez();return o;});
  ok(fs8.kert===0&&fs8.gomb&&fs8.gombra===1,"8. a teljes képernyő elvesztése után a koppintás NEM kéri vissza, csak a gomb",fs8);

  /* --- belépés a Portyába --- */
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */

  /* --- 1. a térkép --- */
  const t=await p.evaluate(()=>{const o={};
    let rossz=0,tabor=0;for(let m=1;m<=1000;m++){const T=portyaTerkepGen(m,70,1+(m%3));if(!portyaTerkepErvenyes(T)||T.sorok.length!==PORTYA_SOROK)rossz++;
      if(T.sorok.slice(0,-1).some(r=>r.some(N=>N.t==="tabor")))tabor++;}
    o.rossz=rossz;o.tabor=tabor;
    const R=portyaTerkepGen(7,70);o.regi=R.sorok.length;o.regiBoss=R.boss.sor;
    o.sorD=[...Array(PORTYA_SOROK).keys()].map(r=>portyaSorD(r,PORTYA_SOROK));o.R=PORTYA_SOROK;
    portyaUjFutam({osztaly:"beton",mag:2718,gyorsKeret:true});const F=S.futam;
    o.n=F.terkep.sorok.length;o.boss=F.terkep.boss.sor;o.emelet=F.emelet;
    o.ovr=F.terkep.sorok.map((r,i)=>r.filter(N=>N.t!=="elit").map(N=>Math.round((N.ovr-F.alap)*100)/100)[0]);
    let meccs=0;for(let k=0;k<12;k++){const N=ptyKovMeccs();if(!N)break;if(N.t==="boss")break;meccs++;portyaEredmeny(2,0);}
    o.most=portyaNode()&&portyaNode().t;
    /* a meccs-csomópontok száma a bossig: a legtöbb-meccses út (DP) 200 magon */
    const legtobb=T=>{const S8=T.sorok,R=S8.length;let best=S8[R-1].map(N=>N.t==="meccs"||N.t==="elit"?1:0);
      for(let r=R-2;r>=0;r--)best=S8[r].map(N=>(N.t==="meccs"||N.t==="elit"?1:0)+Math.max(...N.ki.map(k=>best[k])));return Math.max(...best);};
    let ossz=0,min=99;for(let m=1;m<=200;m++){const x=legtobb(portyaTerkepGen(m,70,1));ossz+=x;min=Math.min(min,x);}
    o.meccsBossig={atl:ossz/200,min,moho:meccs};
    let ossz5=0;for(let m=1;m<=200;m++)ossz5+=legtobb(portyaTerkepGen(m,70));o.meccsRegi=ossz5/200;
    /* régi (5 soros) futam: emelet nélkül */
    portyaUjFutam({osztaly:"beton",mag:31,gyorsKeret:true});const G=S.futam;G.terkep=portyaTerkepGen(G.mag,G.alap);
    let L=0;for(let k=0;k<10;k++){const N=ptyKovMeccs();if(!N||N.t==="boss")break;L++;portyaEredmeny(2,0);}
    o.regiFut=[G.terkep.sorok.length,portyaNode()&&portyaNode().t,L];
    return o;});
  ok(t.rossz===0&&t.tabor===1000,"1. 1000 mag: minden emelet-térkép érvényes, 8 sor, és az út közben van Edzőtábor",{rossz:t.rossz,tabor:t.tabor});
  ok(t.regi===5&&t.regiBoss===5,"1. az emelet nélküli (régi) hívás 5 sor + boss marad",t);
  ok(t.n===t.R&&t.boss===t.R&&t.emelet===1&&t.sorD[0]===-1.5&&t.sorD[t.R-1]===1.5&&t.sorD.every((x,i)=>i===0||x>t.sorD[i-1]),"1. emeletes futam: PORTYA_SOROK sor (1.0.13.6.00-tól 10, a Klubházzal), a boss utána; a sorok ereje −1,5-től +1,5-ig egyenletesen nő",{n:t.n,sorD:t.sorD});
  ok(t.meccsBossig.atl>=t.meccsRegi+2.5&&t.meccsBossig.min>=4&&t.most==="boss","1. a bossig jóval több meccs: a legtöbb-meccses út átlagosan 2,5-del hosszabb, mint az 5 soros térképen, és legalább 4",{uj:t.meccsBossig,regi:t.meccsRegi,most:t.most});
  ok(t.regiFut[0]===5&&t.regiFut[1]==="boss","1. a régi, 5 soros térkép útja is a bossig visz",t.regiFut);

  /* --- 2. a rögzített görbe --- */
  const g=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:2718,gyorsKeret:true});const F=S.futam,o={a1:F.alap,b1:F.alap1};
    ptyBosshoz();
    slots.forEach(sl=>{if(sl&&sl.player)portyaRatingPlusz(sl.player.n,6);});   /* közben sokat erősödött */
    portyaEredmeny(2,0);if(F.fazis==="elenged")portyaElenged("uj");portyaUjEmelet();o.a2=F.alap;
    ptyBosshoz();portyaEredmeny(2,0);if(F.fazis==="elenged")portyaElenged("uj");portyaUjEmelet();o.a3=F.alap;o.no=PORTYA_EMELET_NO;
    o.ms=portyaMyMs();o.boss3=F.terkep.boss.ovr;return o;});
  const r1=x=>Math.round(x*10)/10;
  ok(g.b1===g.a1&&g.a2===r1(g.a1+g.no)&&g.a3===r1(g.a1+2*g.no),"2. az emeletek alapja: draftkori alap + PORTYA_EMELET_NO × (emelet − 1), a közbeni erősödéstől függetlenül",g);

  /* --- 3. a boss ereje emeletenként --- */
  const be=await p.evaluate(()=>{const _km=portyaKemiaMul;portyaKemiaMul=()=>1;
    portyaUjFutam({osztaly:"beton",mag:31,gyorsKeret:true,hofok:0});const F=S.futam;F.ereklyek=[];F.buff=[];F.meccsTerv=null;
    const B=F.terkep.boss;F.fazis="meccs";F.poz={sor:F.terkep.sorok.length,j:0};
    const m=(em,boss,stil)=>{F.emelet=em;B.boss=boss;B.stilus=stil||null;_ptyF2={tag:null};return Math.round(portyaPercMul("opp",10,0,0)*1000)/1000;};
    const o={};
    o.lisz=[1,2,3].map(e=>m(e,"lisszabon"));
    S.tactics.active="busz";const rossz=Object.keys(PORTYA_VERI).find(k=>PORTYA_VERI[k].indexOf("busz")>=0);
    o.parharc=[1,2,3].map(e=>m(e,"fergie",rossz));
    /* a végső boss mindig teljes */
    F.emelet=1;B.vegso=1;B.boss="lisszabon";B.stilus=null;_ptyF2={tag:null};o.vegso=Math.round(portyaPercMul("opp",10,0,0)*1000)/1000;B.vegso=0;
    portyaKemiaMul=_km;return o;});
  ok(be.lisz[0]===1.1&&be.lisz[1]===1.16&&be.lisz[2]===1.2&&be.vegso===1.2,"3. Lisszabon +20%: az 1. emeleten +10%, a 2.-on +16%, a 3.-on és a végső bossnál +20%",be);
  ok(be.parharc[0]===1.07&&be.parharc[1]===1.112&&be.parharc[2]===1.14,"3. rossz párharc a boss ellen: +7% / +11,2% / +14% nekik (jmxdgmx93kk1a)",be.parharc);

  /* --- 4. Fejlesztőközpont --- */
  const f=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:2718,gyorsKeret:true});const F=S.futam,o={};
    ptyKovMeccs();F.fazis="terkep";F.poz={sor:-1,j:-1};portyaKepernyo();
    o.gomb=!!document.getElementById("ptyFejlBtn");
    F.erme=10;document.getElementById("ptyFejlBtn").click();o.fazis=F.fazis;
    o.tiltva=!!document.querySelector('#portyaBody [data-ptyfejl="csapat"]:disabled');
    F.erme=2000;portyaKepernyo();
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player);const r0=xi.map(portyaR),ms0=portyaMyMs();
    const ar1=portyaFejlAr(F,"csapat");document.querySelector('#portyaBody [data-ptyfejl="csapat"]').click();
    o.csapat=xi.map((p2,i)=>portyaR(p2)-r0[i]);o.ms=Math.round((portyaMyMs()-ms0)*10)/10;o.ar=[ar1,portyaFejlAr(F,"csapat")];o.erme=2000-F.erme;
    const n=xi[0].n,re=portyaR(xi[0]);const ea=portyaFejlAr(F,"egyeni",n);
    document.querySelector(`#portyaBody [data-ptyfejl="egyeni:${CSS.escape(n)}"]`).click();o.egyeni=[portyaR(xi[0])-re,ea,portyaFejlAr(F,"egyeni",n)];
    const k=S.tactics.active,l0=portyaTaktSzint(k);document.querySelector('#portyaBody [data-ptyfejl="takt"]').click();o.takt=portyaTaktSzint(k)-l0;
    const SA=portyaSkillAjanlat(F);o.skAj=SA.length;const sn=SA[0]&&SA[0].n,sk0=sn?portyaSkillek(sn).length:0;
    const b=document.querySelector('#portyaBody [data-ptyfejl="skill:0"]');if(b)b.click();o.skill=sn?portyaSkillek(sn).length-sk0:0;
    o.palya=document.querySelectorAll("#portyaBody .ptyPalya .ptyPJ").length;
    o.edzes=JSON.parse(JSON.stringify(F.edzes));saveGame();try{saveGameFlush();}catch(e){}try{saveGameNow();}catch(e){}
    return o;});
  ok(f.gomb&&f.fazis==="fejleszt"&&f.tiltva,"4. a térképről nyílik; pénz nélkül a tétel tiltva",f);
  ok(f.csapat.every(x=>x===1)&&f.ms>=0.8&&f.ar[1]>f.ar[0]&&f.erme===f.ar[0],"4. csapatedzés: minden kezdő +1, a meccserő ~+1, a következő drágább",{csapat:f.csapat,ms:f.ms,ar:f.ar});
  ok(f.egyeni[0]===2&&f.egyeni[2]>f.egyeni[1],"4. egyéni edzés: +2, utána drágább",f.egyeni);
  ok(f.takt===8&&f.skAj===3&&f.skill===1,"4. taktika +8 ismeret; 3 skill-ajánlat, a tanítás új skillt ad",f);
  ok(f.palya===11,"5. a Fejlesztőközpontban is látszik a felállás",f.palya);
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */
  const f2=await p.evaluate(()=>{const F=S.futam;return {fazis:F&&F.fazis,edzes:F&&F.edzes&&[F.edzes.csapat,F.edzes.takt,F.edzes.skill],
    lathato:!!document.querySelector('#portyaBody [data-ptyfejl="csapat"]')};});
  ok(f2.fazis==="fejleszt"&&f2.edzes&&f2.edzes.join()==="1,1,1"&&f2.lathato,"4. újratöltés után a Fejlesztőközpontban folytatódik, az edzések megmaradtak",f2);
  const f3=await p.evaluate(()=>{document.getElementById("ptyFejlVissza").click();return {fazis:S.futam.fazis,palya:document.querySelectorAll("#portyaBody .ptyPalya .ptyPJ").length};});
  ok(f3.fazis==="terkep","4. „← Vissza a térképre\"",f3);

  /* --- 5. a felállás mindenhol --- */
  const v=await p.evaluate(()=>{const F=S.futam,o={};const db=()=>document.querySelectorAll("#portyaBody .ptyPalya .ptyPJ").length;
    const nyitott=()=>!document.querySelector("#portyaBody details .ptyPalya");
    portyaKepernyo();o.terkep=[db(),nyitott()];
    ptyKovMeccs();portyaKepernyo();o.meccs=[db(),nyitott()];
    portyaEredmeny(2,0);portyaKepernyo();o.jutalom=[F.fazis,db(),nyitott()];
    if(F.fazis==="jutalom")portyaJutalomValaszt(-1);
    const el=portyaElerheto(F);const x=el[0];portyaTNode(F,x.sor,x.j).t="kincs";portyaLep(x.sor,x.j);o.csomopont=[F.fazis,db(),nyitott()];
    return o;});
  ok([v.terkep,v.meccs].every(x=>x[0]===11&&x[1])&&v.jutalom[1]===11&&v.jutalom[2]&&v.csomopont[1]===11&&v.csomopont[2],"5. a felállás a térképen, a meccs előtt, a jutalomnál és a csomópontnál is látszik, nem csukható (jmxdgbgj5elqg)",v);

  /* --- 9. csapatszerepek --- */
  const sz=await p.evaluate(()=>{const o={};const keep=S.genRoles;
    S.genRoles={};o.alap=GEN_ROLES.map(d=>genRoleSetting(d.k));
    S.genRoles={pen:""};o.nincs=genRoleSetting("pen");
    S.genRoles=null;o.ures=genRoleSetting("fk");S.genRoles=keep;return o;});
  ok(sz.alap.every(x=>x==="auto")&&sz.nincs===""&&sz.ures==="auto","9. a csapatszerepek alapból automatikusak, a kifejezett „nincs\" megmarad (jmxddd1u354cj)",sz);

  /* --- 6b. a Portya a kezdőlap mentései között --- */
  const chip=await p.evaluate(()=>{try{saveGameNow();}catch(e){}const box=document.createElement("div");box.id="tmpProba";
    const h=mpPortyaChipHtml();return {van:/Portya/.test(h)&&/data-portya/.test(h)&&/Adattörlés/.test(h),h:h.replace(/\s+/g," ").slice(0,200)};});
  ok(chip.van,"6. a kezdőlap mentései között ott a Portya, Folytatás és Adattörlés gombbal (jmxdg6aq51jp3)",chip);
  /* a kezdőlapra vissza: a sor ott van, és a Folytatás a Portyába visz */
  await p.evaluate(()=>{try{saveGameNow();}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */
  const hm=await p.evaluate(()=>{try{mpDrawRoomChips([]);}catch(e){}const b=document.querySelector('#mpHomeRooms [data-portya]');
    return {gomb:!!b,szoveg:(b&&b.closest(".mpRoomRow")||{}).textContent};});
  ok(hm.gomb,"6. a kezdőlapon megjelenik a Portya-sor",hm);
  if(hm.gomb){await p.evaluate(()=>document.querySelector('#mpHomeRooms [data-portya]').click());
    await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{portyaMenetMul=()=>1;});   /* 1.0.13.12.00: a menet szándéka (taktikai pakli) itt nem számít — a próba a bossokat / átkokat / ereklyéket méri */
    const be2=await p.evaluate(()=>({portya:!document.getElementById("scPortya").classList.contains("hide"),fut:!!(S.futam&&S.futam.allapot==="fut")}));
    ok(be2.portya&&be2.fut,"6. a „▶ Folytatás\" visszatölti a Portyát",be2);}

  ok(errs.length===0,"10. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
