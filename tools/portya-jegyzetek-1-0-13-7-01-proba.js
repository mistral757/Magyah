/* 🐞 1.0.13.7.01 — a Portya felületi jegyzetei (A csomag)
   Amit mér:
     1. (jmxdsv69u2uhi) a Portyában a tanító jelenetsáv és a tanítások nem ugranak fel (edzés, boost, piac …);
     2. (jmxdt2xwzgftt) a térkép koppintásakor a részlet a térkép alatt (#ptyReszlet) jelenik meg, és a lap odagördül;
     3. (jmxdu2pq05c3d) a Klubház képesség-választása: a lap koppintásra kinyílik (leírás, mind a 3 szint, a mért
        feltétel), és csak a „✓ Ezt nyitom meg" gomb nyitja meg;
     4. (jmxdu662kf2nw) legfeljebb 10 ereklye; a tele tarisznya képernyője: A) összeolvasztás (ritkasági létra, kohó,
        ritkaság szerinti csoportok), B) elengedés; az olvasztás után a jelenet (#ptyOlvKesz);
     5. (jmxdtna6f48wy) az átigazolási eseményben az érkező a keretbe jön (a kezdő tizenegy nem változik, senki nem
        megy el); a pörgetés a félkarú rabló (#ptyKaszino), az esemény lapja a tárcsák megállásáig rejtve;
     6. (jmxdsi6bjkwyg) a draft klub szerint változatos: egy körben ritka a két azonos klubú lap; a látott klubokat a
        draft számolja (klubLat);
     7. (jmxdshq0q7m80) a lapfordítás: „backwards" kitöltés (a zárolt lap halvány marad), ugyanaz a lapsor másodszor
        nem fordul;
     8. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9771);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.KASZINO_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. tanítások --- */
  const t1=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:3301,gyorsKeret:true});let hiv=0;
    const o={mod:futamMod(),lat:PORTYA_JSAV_TILT.map(k=>jsavMutat(k,()=>{hiv++;}))};o.hiv=hiv;return o;});
  ok(t1.mod&&t1.lat.every(x=>x===false)&&t1.hiv===0,"1. a Portyában a tanító jelenetek nem ugranak fel",t1);

  /* --- 2. a térkép részlete alul, odagördül --- */
  const t2=await p.evaluate(async()=>{const F=S.futam;F.fazis="terkep";portyaKepernyo();window.scrollTo(0,0);
    const n=document.querySelector("#portyaBody .ptyTN.elr");n.click();
    await new Promise(r=>setTimeout(r,900));
    const R=document.getElementById("ptyReszlet"),map=document.querySelector("#portyaBody .ptyTerkep");
    const rr=R&&R.getBoundingClientRect();
    return {van:!!R,alatta:!!(R&&map&&(R.compareDocumentPosition(map)&Node.DOCUMENT_POSITION_PRECEDING)),
      lathato:!!rr&&rr.top<innerHeight&&rr.bottom>0,gomb:!!(R&&R.querySelector("#ptyLepBtn"))};});
  ok(t2.van&&t2.alatta&&t2.lathato&&t2.gomb,"2. a csomópont részlete a térkép alatt, és a lap odagördül",t2);

  /* --- 3. Klubház: kinyitható képesség-lap --- */
  const t3=await p.evaluate(()=>{const F=S.futam;
    for(let k=0;k<60;k++){if(F.fazis==="csomopont"&&F.ajanlat&&F.ajanlat.tip==="allomas")break;
      if(F.fazis==="terkep"){const el=portyaElerheto(F);const x=el.find(z=>portyaTNode(F,z.sor,z.j).t==="allomas")||el[0];portyaLep(x.sor,x.j);continue;}
      if(F.fazis==="meccs"){portyaEredmeny(2,0);continue;}
      if(F.fazis==="jutalom"){if(F.ajanlat.extra&&!F.ajanlat.extra.kesz)portyaExtraValaszt("kihagy");portyaJutalomValaszt(-1);continue;}
      if(F.fazis==="csomopont"){portyaCsomopontVege();continue;}
      if(F.fazis==="elenged"){portyaElenged("uj");continue;}
      if(F.fazis==="emeletVege"){portyaUjEmelet();continue;}}
    portyaKepernyo();window._klubN=portyaTNode(F,F.poz.sor,F.poz.j);
    document.querySelector('[data-ptyall="kep"]').click();const A=F.ajanlat,k0=A.kep[0];
    const o={tip:A.tip,kartyak:document.querySelectorAll("[data-ptykepnyit]").length,gombElotte:!!document.querySelector("[data-ptykep]")};
    document.querySelector(`[data-ptykepnyit="${k0}"]`).click();
    const R=document.querySelector(".ptyKepReszlet");
    o.reszlet=!!R;o.szintek=R?R.querySelectorAll(".ptyKepSzint li").length:0;o.mert=!!(R&&R.querySelector(".ptyKepMert"));
    o.gomb=!!document.querySelector(`[data-ptykep="${k0}"]`);o.nemNyitott=!A.kesz;
    const lv0=styleTraitLevelIn(S.style,k0);document.querySelector(`[data-ptykep="${k0}"]`).click();
    o.nyitott=!!A.kesz&&styleTraitLevelIn(S.style,k0)===lv0+1;return o;});
  ok(t3.tip==="allomas"&&t3.kartyak===3&&!t3.gombElotte&&t3.reszlet&&t3.szintek===3&&t3.mert&&t3.gomb&&t3.nemNyitott&&t3.nyitott,
    "3. a képesség-lap kinyílik (leírás, 3 szint, a mért feltétel), és csak a megerősítés nyitja meg",t3);

  /* --- 5. átigazolási esemény: a keretbe, félkarú rablóval --- */
  const t5a=await p.evaluate(()=>{const F=S.futam,N=window._klubN;
    F.ajanlat=portyaCsomopontAjanlat(F,N);portyaKepernyo();document.querySelector('[data-ptyall="esem"]').click();
    const A=F.ajanlat;
    /* egy biztos Álomigazolás az első helyre */
    const ev=portyaAtigGen(F,mulberry32(5),"alom");if(!ev)return {nincs:1};A.esem.lista[0]=ev;A.esem.i=0;portyaKepernyo();
    window._xi0=slots.map(sl=>sl&&sl.player&&sl.player.n).join("|");window._keret0=portyaKeretNevek().size;
    document.querySelector("[data-ptyporget]").click();
    const o={gep:!!document.getElementById("ptyKaszino"),gombEltunt:!document.querySelector("[data-ptyporget]"),lat0:!!ev.lat,
      ki:ev.regi||null,uj:ev.n};
    /* egy közbeeső újrarajzolás nem viszi el a gépet */
    portyaKepernyo();o.gepMarad=!!document.querySelector("#ptyKasHely #ptyKaszino");return o;});
  await p.waitForTimeout(3600);
  const t5b=await p.evaluate(()=>{const A=S.futam.ajanlat,ev=A.esem.lista[A.esem.i];
    return {lat:!!ev.lat,rejt:!!document.querySelector("#portyaBody .ptyKasEredm.rejt"),eredm:!!document.querySelector("#portyaBody .ptyKasEredm")};});
  await p.waitForTimeout(2200);
  const t5c=await p.evaluate(()=>{const A=S.futam.ajanlat,ev=A.esem.lista[A.esem.i];
    const o={rejt:!!document.querySelector("#portyaBody .ptyKasEredm.rejt"),nyer:!!document.querySelector("#ptyKaszino.nyer"),
      be:!!document.querySelector("#portyaBody .ptyKasEredm .ptyCsBe"),ki:!!document.querySelector("#portyaBody .ptyKasEredm .ptyCsKi")};
    document.querySelector('[data-ptyatig="0"]').click();
    o.kesz=ev.kesz;o.xi=slots.map(sl=>sl&&sl.player&&sl.player.n).join("|")===window._xi0;
    o.bent=portyaKeretNevek().has(ev.n);o.keret=portyaKeretNevek().size-window._keret0;return o;});
  ok(!t5a.nincs&&t5a.gep&&t5a.gombEltunt&&!t5a.lat0&&t5a.gepMarad,"5. a pörgetés a félkarú rabló; az újrarajzolás a gépet a helyén hagyja",t5a);
  ok(t5b.lat&&t5b.eredm&&t5b.rejt&&!t5c.rejt&&t5c.nyer,"5. az esemény lapja a tárcsák megállásáig rejtve, utána JACKPOT és előjön",{t5b,t5c});
  ok(t5c.be&&!t5c.ki&&t5c.xi&&t5c.bent&&t5c.keret===1&&!t5a.ki,"5. az Álomigazolás a keretbe jön: a kezdők nem változnak, senki nem megy el (+1 fő)",{t5a,t5c});

  /* --- 4. ereklyék: 10, A) olvasztás · B) elengedés, a jelenet --- */
  const t4=await p.evaluate(()=>{const F=S.futam;F.fazis="terkep";F.ajanlat=null;F.ereklyek=[];
    const by=r=>Object.keys(PORTYA_EREKLYE).filter(k=>PORTYA_EREKLYE[k].r===r&&!/^tr_/.test(k));
    const K=by("K"),R=by("R");   /* 5 Közönséges + az Epikusok + a Legendás + 1 Ritka = 10; a 11. egy másik Ritka */
    K.concat(by("E"),by("L"),R.slice(0,1)).slice(0,10).forEach(k=>portyaEreklyeKap(k,"terkep"));
    const o={max:PORTYA_EREKLYE_MAX,db:F.ereklyek.length};
    const uj=R[1];portyaEreklyeKap(uj,"terkep");o.fazis=F.fazis;portyaKepernyo();
    const B=document.getElementById("portyaBody");
    o.fej=/Tele a tarisznya/.test(B.textContent);o.A=/A\) 🔥 Összeolvasztás/.test(B.textContent);o.B=/B\) 🗑️ Elengedés/.test(B.textContent);
    o.letra=B.querySelectorAll(".ptyLetraFok").length;o.letraVan=B.querySelectorAll(".ptyLetraFok.van").length;
    o.koho=!!B.querySelector(".ptyKoho");o.gomb0=document.getElementById("ptyOlvBtn").disabled;
    B.querySelector(`[data-ptyolv="${K[0]}"]`).click();B.querySelector(`[data-ptyolv="${K[1]}"]`).click();
    o.tele=document.querySelectorAll("#portyaBody .ptyKohoH.tele").length;o.kesz=!!document.querySelector("#portyaBody .ptyKoho.kesz");
    o.gomb1=!document.getElementById("ptyOlvBtn").disabled;
    document.getElementById("ptyOlvBtn").click();
    o.utan=F.ereklyek.length;o.fazis2=F.fazis;o.bent=F.ereklyek.indexOf(uj)>=0;
    o.jelenet=!!document.getElementById("ptyOlvKesz");o.jelTxt=(document.getElementById("ptyOlvKesz")||{}).textContent;
    return o;});
  ok(t4.max===10&&t4.db===10&&t4.fazis==="elenged","4. tíz ereklye fér el, a tizenegyedik az elengedő képernyőre visz",t4);
  ok(t4.fej&&t4.A&&t4.B&&t4.letra===3&&t4.letraVan>=1&&t4.koho&&t4.gomb0,"4. a tele tarisznya: A) összeolvasztás (létra, kohó) · B) elengedés",t4);
  ok(t4.tele===3&&t4.kesz&&t4.gomb1&&t4.utan===10&&t4.fazis2==="terkep"&&t4.bent&&t4.jelenet&&/Összeolvasztás!/.test(t4.jelTxt),"4. két egyforma a kohóba → olvasztás, az új is befér, és ott a jelenet",t4);

  /* --- 6. draft-változatosság --- */
  const t6=await p.evaluate(()=>{let korok=0,dupla=0,klubLat=0;
    for(let m=1;m<=8;m++){portyaUjFutam({osztaly:"villam",mag:m*131});portyaTervKesz();let g=0;
      while(portyaDraftFut()&&g++<30){const D=S.futam.draft;const kl=D.lapok.map(L=>L.klub).filter(Boolean);korok++;
        if(new Set(kl).size<kl.length)dupla++;klubLat=Math.max(klubLat,Object.keys(D.klubLat||{}).length);portyaDraftValaszt(0);}}
    return {korok,dupla,arany:dupla/korok,klubLat};});
  ok(t6.korok>50&&t6.arany<0.08&&t6.klubLat>0,"6. a draft körei klub szerint változatosak (két azonos klubú lap ritka), a látott klubok számolva",t6);

  /* --- 7. a lapfordítás --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"villam",mag:9});portyaTervKesz();const F=S.futam;F.hitMax=1;F.hit=1;_ptyLapSig=null;portyaKepernyo();});
  await p.waitForTimeout(2200);
  const t7=await p.evaluate(()=>{const L=[...document.querySelectorAll("#portyaBody .ptyLap.kartya")];
    const z=L.find(x=>x.disabled);const o={fill:getComputedStyle(L[0]).animationFillMode,zarOp:z?+getComputedStyle(z).opacity:null};
    portyaKepernyo();o.csend=[...document.querySelectorAll("#portyaBody .ptyLap.kartya")].every(x=>x.classList.contains("csend")&&getComputedStyle(x).animationName==="none");
    document.getElementById("ptyKeverBtn").click();o.ujFordul=[...document.querySelectorAll("#portyaBody .ptyLap.kartya")].every(x=>!x.classList.contains("csend"));return o;});
  ok(t7.fill==="backwards"&&t7.zarOp!==null&&t7.zarOp<0.6&&t7.csend&&t7.ujFordul,"7. a fordítás után a lap a saját stílusán áll (a zárolt halvány), ugyanaz a lapsor nem fordul újra, a keverés igen",t7);

  ok(errs.length===0,"8. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
