/* 🐞 1.0.13.15.04 — Portya-jegyzetek: a Boss ereje, a bizonytalan lap jele, az olvasztás, új ereklyék, a Ráadás-óra
   KIMONDOTT KÉRÉS (🐞 jmxhbztun84fs): „A Boss alapereje jóval gyengébb mint az alatta lévő meccseken a sima csapatoké. Ez béna."
   KIMONDOTT KÉRÉS (🐞 jmxhbnkrnc4og): „Amikor portya meccs alatt olyan lapot játszok ki, aminek nem egyértelmű, hogy mi lesz a
     hatása, kijátszás után azonnal legyen egy jel, ami határozottan felbukkan és jelzi, hogy bejött a pozitív vagy nem, és
     gyorsan kiierja az effektet is. Akárcsak ilyen piros és zöld overlay szövegként is mehet. És a feedben is legyen ott."
   KIMONDOTT KÉRÉS (🐞 jmxhgnufneo7w): „Ha az ereklyeösszeolvasztas "semmit" eredményezne, azt ne engedje megcsinálni a game.
     És legyenek további ereklyék kidolgozva, izgalmasabb mechanikákkal. És legyen egy új lapfsjta, amit meccs közben lehet
     kijátszani, és az a funkciója, hogy egy további kartyakijatszasi lehetőséget kapsz azon az adott meccsen a 85. Percben."
   Amit mér:
     1. a Boss az emelet minden sima meccsénél erősebb (12 soron +2,5, a végső +3,5), mindhárom emeleten;
     2. a bizonytalan lap: kijátszáskor felirat (zöld: bejött, piros: nem, sárga: kettős) a hatással; a feed sora is a
        hatással; a biztos lap nem ad feliratot;
     3. az olvasztás: ha a következő fokon minden ereklye megvan, az a ritkaság nem kínálható, és maga az olvasztás is
        megtagadja; amikor van jelölt, működik;
     4. az új ereklyék (5 Epikus, 4 Legendás) hatnak: Ostromgép, Időmester, Kincsestérkép, Aranylabda, Főnixtoll, karmester;
     5. a Ráadás-óra: valódi meccsen a 85. percben megáll a 4. menetre, a 3. menet lapjai tovább hatnak; nélküle nincs 4.;
     6. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9767);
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
  const p=await (await b.newContext({viewport:{width:375,height:834},deviceScaleFactor:KEP?2:1})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_MENET_KEZI=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");localStorage.removeItem("30-0-save-v1-portya");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. a Boss --- */
  const bo=await p.evaluate(()=>{const o=[];
    for(let e=1;e<=3;e++){const T=portyaTerkepGen(1000+e,80,e);let mx=-99,mxE=-99;
      T.sorok.forEach(row=>row.forEach(N=>{if(N.t==="meccs")mx=Math.max(mx,N.ovr);if(N.t==="elit")mxE=Math.max(mxE,N.ovr);}));
      o.push({e,boss:T.boss.ovr,d:T.boss.d,sima:mx,elit:mxE,vegso:T.vegso?T.vegso.d:null});}
    return o;});
  ok(bo.every(x=>x.boss>x.sima&&Math.abs(x.d-2.5)<1e-9)&&bo[2].vegso===3.5,"1. a Boss az emelet minden sima meccsénél erősebb (+2,5; a végső +3,5)",bo);

  /* --- 2. a bizonytalan lap jele --- */
  const j=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:4321,gyorsKeret:true,hofok:0});ptyKovMeccs();const o={};
    _ptyMenet={tag:null};const A=portyaMenetAll();A.kez=["hosszu","biroi","letamadas","turelem","szusszanas","video"];A.e=5;
    A.sz[1]="tapogat";A.valt[1]=null;
    const rnd0=portyaRnd;let kocka=true;window.portyaRnd=(F,c)=>/^kocka/.test(c)?()=>kocka?0:0.99:rnd0(F,c);
    const sorok=[],a0=addLine;window.addLine=function(h){sorok.push(String(h));return a0.apply(this,arguments);};
    portyaMenetAlkalmaz(1,["hosszu","letamadas"],0,0);
    const el=document.getElementById("ptyLapJel");
    o.jel1=el?[...el.querySelectorAll(".ptyLapJelS")].map(x=>[x.className,x.textContent]):null;o.be=el&&el.classList.contains("be");
    o.feed1=sorok.filter(t=>/1\. menet/.test(t)).pop()||"";window.addLine=a0;
    kocka=false;A.sz[2]="tapogat";A.valt[2]=null;portyaMenetAlkalmaz(2,["biroi"],0,0);
    o.jel2=[...document.querySelectorAll("#ptyLapJel .ptyLapJelS")].map(x=>[x.className,x.textContent]);
    A.sz[3]="tapogat";A.valt[3]=null;document.getElementById("ptyLapJel").innerHTML="";portyaMenetAlkalmaz(3,["turelem"],0,0);
    o.jel3=document.getElementById("ptyLapJel").innerHTML;
    window.portyaRnd=rnd0;return o;});
  const j1=j.jel1||[];
  ok(j.be&&j1.length===2&&/jo/.test(j1[0][0])&&/BEJÖTT/.test(j1[0][1])&&/\+60% gólesély/.test(j1[0][1])&&/vegyes/.test(j1[1][0])&&/\+25% gólesély/.test(j1[1][1])&&/\+10% kapott gól/.test(j1[1][1]),
    "2. a kockalap zölden: BEJÖTT + a hatás; a kettős lap sárgán, mindkét hatással",j);
  ok(j.jel2.length===1&&/rossz/.test(j.jel2[0][0])&&/NEM JÖTT BE/.test(j.jel2[0][1])&&/−10% gólesély/.test(j.jel2[0][1])&&j.jel3==="","2. a bedőlt kockalap pirosan, a hatással; a biztos lap nem ad feliratot",j);
  ok(/→ \+60% gólesély/.test(j.feed1||"")&&/bejött/.test(j.feed1||""),"2. a feed sora is a hatással",j.feed1);
  if(KEP){await p.evaluate(()=>{const _a=S.auto;portyaLapJelez(1,["hosszu","mindent","provokacio"],[true,null,false],"tapogat",0,0);});
    await p.waitForTimeout(450);await p.screenshot({path:path.join(KEP,"j_lapjel.png")});}

  /* --- 3. az olvasztás --- */
  const o3=await p.evaluate(()=>{const F=S.futam,o={};
    const E=Object.keys(PORTYA_EREKLYE).filter(k=>PORTYA_EREKLYE[k].r==="E"),Lk=Object.keys(PORTYA_EREKLYE).filter(k=>PORTYA_EREKLYE[k].r==="L");
    o.dbE=E.length;o.dbL=Lk.length;
    F.ereklyek=[E[0],E[1]].concat(Lk);F.fazis="elenged";F.fuggo={ereklye:"cipo",vissza:"terkep"};
    o.html1=portyaOlvasztHtml(F);_ptyOlv=[E[0],E[1]];o.olv1=portyaOlvaszt(true);o.maradt=F.ereklyek.slice();
    F.ereklyek=[E[0],E[1],Lk[0]];F.fazis="elenged";F.fuggo={ereklye:"cipo",vissza:"terkep"};
    o.html2=/data-ptyolv/.test(portyaOlvasztHtml(F));_ptyOlv=[E[0],E[1]];o.olv2=portyaOlvaszt(true);
    o.uj=F.ereklyek.filter(k=>PORTYA_EREKLYE[k].r==="L"&&k!==Lk[0]);return o;});
  ok(o3.dbE>=8&&o3.dbL>=5&&o3.html1===""&&o3.olv1===false&&o3.html2&&o3.olv2&&o3.uj.length===1,"3. az olvasztás: ha minden Legendás megvan, nem kínálható és nem fut le; ha van jelölt, egy új Legendást ad",o3);

  /* --- 4. az új ereklyék --- */
  const o4=await p.evaluate(()=>{const F=S.futam,o={};const R=k=>PORTYA_EREKLYE[k];
    o.ostrom=[R("ostrom").f("own",50,0,2),R("ostrom").f("own",50,0,5),R("ostrom").f("opp",50,0,2)];
    o.ido=[R("idomester").f("own",85,0,0),R("idomester").f("opp",85,0,0),R("idomester").f("own",70,0,0)];
    o.iker=[R("ikercsillag").f("own",10,1,1),R("ikercsillag").f("opp",10,1,1),R("ikercsillag").f("own",10,2,1)];
    /* Kincsestérkép, Aranylabda, Főnixtoll az eredményben */
    F.ereklyek=["kincster","aranylabda","fonix"];F.hit=3;F.hitMax=10;
    let N=ptyKovMeccs();const e0=F.erme;portyaEredmeny(1,0);o.erme=F.erme-e0;o.hit=F.hit;ptyExtraKihagy();
    N=ptyKovMeccs();F.hit=1;portyaEredmeny(0,3);o.fonix={hit:F.hit,allapot:F.allapot,van:F.ereklyek.indexOf("fonix")>=0};
    _ptyMenet={tag:null};F.ereklyek=["karmester"];const A=portyaMenetAll();o.karmester=[A.e,A.kez.length,PORTYA_MECCS_E,PORTYA_MECCS_KEZ];
    return o;});
  ok(Math.abs(o4.ostrom[0]-1.3)<1e-9&&Math.abs(o4.ostrom[1]-1.45)<1e-9&&o4.ostrom[2]===1&&o4.ido[0]===1.6&&o4.ido[1]===0.75&&o4.ido[2]===1&&o4.iker[0]===1.2&&o4.iker[1]===0.9&&o4.iker[2]===1,
    "4. Ostromgép (+15%/gól, max +45%), Időmester (80' után), Ikercsillag (döntetlennél)",o4);
  ok(o4.hit===4&&o4.fonix.hit===3&&o4.fonix.allapot==="fut"&&!o4.fonix.van&&o4.karmester[0]===o4.karmester[2]+1&&o4.karmester[1]===o4.karmester[3]+1,
    "4. Aranylabda (+1 ❤️ győzelemért), Főnixtoll (egyszer feltámaszt, elég), a karmester (+1 ⚡, +1 lap)",o4);

  /* --- 5. a Ráadás-óra valódi meccsen --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:77,gyorsKeret:true,hofok:0});const F=S.futam;const P=portyaPakli(F);P.length=0;for(let i=0;i<12;i++)P.push("raadas");
    ptyKovMeccs();portyaKepernyo();matchSpeed=4;const T=portyaMeccsTerv();if(T)T.gyors=false;document.getElementById("ptyMeccsBtn").click();});
  await p.waitForTimeout(400);
  await p.evaluate(()=>document.getElementById("kickBtn").click());await p.waitForTimeout(700);
  const lat={},kart={};let vege=false;
  for(let i=0;i<500&&!vege;i++){await p.waitForTimeout(120);
    const r=await p.evaluate(()=>{const o={};const w=document.getElementById("ptyMenet");
      if(w){const c=w.querySelector(".ptyDrK").textContent;o.c=c;o.perc=_engMin!=null?_engMin:null;
        if(/1\. menet/.test(c)){const B=w.querySelector("[data-ptymlap]");if(B)B.click();}
        document.getElementById("ptyMenetOk").click();}
      const fb=document.querySelector('#ptyFelido [data-ptyfel="terv"]');if(fb)fb.click();
      const ov=[...document.querySelectorAll('[role="dialog"],.modal,[id$="Modal"],#chPop')].filter(e=>!e.classList.contains("hide")&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0&&e.id!=="ptyMenet");
      if(!S.playing)for(const x of ov){const B=[...x.querySelectorAll("button")].filter(y=>y.offsetParent&&!y.disabled&&!/ne mutass|🔕/i.test(y.textContent));if(B.length){(B.find(y=>/Rendben|Tovább|Szuper|Kész|Bezár/i.test(y.textContent))||B[B.length-1]).click();break;}}
      const sw=document.getElementById("skillAssignWrap"),sc=document.getElementById("scSkill");
      if(sc&&!sc.classList.contains("hide")&&sw&&!sw.classList.contains("hide")){const x=[...sw.querySelectorAll("*")].find(e=>e.onclick&&e.offsetParent);if(x)x.click();}
      o.vege=!S.playing&&!document.getElementById("scPortya").classList.contains("hide");return o;});
    if(r.c){const k=/Ráadás/.test(r.c)?"raadas":(r.c.match(/(\d)\. menet/)||[])[1];lat[k]=r.c;}vege=r.vege;}
  ok(lat["1"]&&lat["2"]&&lat["3"]&&lat.raadas&&/85–90'/.test(lat.raadas)&&vege,"5. a Ráadás-óra után a 85. percben megáll a 4. menetre (85–90'), a meccs végigfut",lat);
  const m4=await p.evaluate(()=>{const A=_ptyMenet;const o={dontve4:!!(A&&A.dontve&&A.dontve[4])};
    /* a 3. menet lapjai tovább hatnak a 4.-ben */
    const F=S.futam;F.fazis="terkep";F.ajanlat=null;ptyKovMeccs();_ptyMenet={tag:null};const B=portyaMenetAll();B.sz={1:"tapogat",2:"tapogat",3:"tapogat",4:"tapogat"};B.valt={};B.jat={1:[],2:[],3:["hosszu"],4:[]};B.kocka={3:[true],4:[]};B.dontve={1:1,2:1,3:1,4:1};B.extra85=true;
    o.m4=Math.round(portyaMenetMul("own",87,0,0)*100)/100;o.idx=portyaMenetIdx(87);
    B.extra85=false;B.dontve[4]=false;o.nincs=[portyaMenetIdx(87),portyaMenetKell(4)];return o;});
  ok(m4.m4===1.6&&m4.idx===4&&m4.nincs[0]===3&&m4.nincs[1]===false,"5. a 4. menetben a 3. menet lapjai tovább hatnak; Ráadás-óra nélkül nincs 4. menet",m4);

  ok(errs.length===0,"6. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
