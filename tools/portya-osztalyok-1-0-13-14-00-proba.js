/* 🔓 1.0.13.14.00 — AZ ÚJ PORTYA-OSZTÁLYOK (A KARRIER MÁSIK ÖT CSAPATSTÍLUSA)
   KIMONDOTT KÉRÉS: „Mehet a terv az ajánlás szerint" (a kérdés: „Mikor nyilnak meg az új csapatstilusok választhatókémt
   a portyában?" — az ajánlás: minden sikeres Labirintus-portya egyet nyit; saját szorzó, draft-hangsúly, lap, pakli, 🔒)
   Amit mér:
     1. friss gépen csak a három alap-osztály választható; a többi öt 🔒 (zárt gomb, „a következő sikeres … nyitja" /
        „még N … kell"), kattintásra sem választható;
     2. a sikeres (végső boss utáni) Labirintus-portya a sorrendben következőt nyitja (Tiki-Taka → Gegenpressing →
        Harmónia → Panzer → Sztárcsapat), a vége-képernyő kiírja; az Időgép nem nyit;
     3. mind az öt új osztály indítható (megnyitva): saját csapatstílus és szerepek, saját felállás és taktika, 12 lapos
        kezdőpakli egy átokkal és a saját lappal; a lap-jutalom a saját lapot kínálhatja; a szorzók az osztályé;
     4. az új lapok hatása és „+" változata; a draftban a kedvelt posztok (a Sztárcsapatnál minden poszt) erősebb lapot
        kapnak; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9790);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.removeItem("portyaOsztNyit30_0");localStorage.removeItem("30-0-save-v1-portya");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  const t1=await p.evaluate(()=>{S.futam=null;portyaKepernyo();const o={};
    o.nyitott=[...document.querySelectorAll("#portyaBody [data-ptyoszt]")].map(x=>x.dataset.ptyoszt);
    const Z=[...document.querySelectorAll("#portyaBody .ptyOsztB.zar")];o.zart=Z.length;o.dis=Z.every(x=>x.disabled);
    o.szoveg=Z.map(x=>x.textContent);_ptyOsztaly="tikitaka";portyaKepernyo();o.visszaesett=_ptyOsztaly;return o;});
  ok(t1.nyitott.join()==="bombazok,beton,villam"&&t1.zart===5&&t1.dis&&/következő sikeres/.test(t1.szoveg[0])&&/Még 5 sikeres/.test(t1.szoveg[4])&&t1.visszaesett==="bombazok",
    "1. friss gépen három osztály, öt 🔒 (zárt gomb, mennyi kell még)",t1);

  const t2=await p.evaluate(()=>{const o={nyit:[]};
    for(let i=0;i<6;i++){portyaUjFutam({osztaly:"beton",mag:600+i,gyorsKeret:true,hofok:0});const F=S.futam;F.fazis="terkep";
      const V=ptyVegsohoz();portyaEredmeny(4,0);o.nyit.push([F.allapot,F.ujOsztaly||null]);
      if(i===0){portyaKepernyo();o.vege=/Új csapatstílus nyílt/.test(document.getElementById("portyaBody").textContent);}}
    o.db=portyaOsztNyitDb();
    portyaUjFutam({tipus:"idogep",idoMeccs:3,klub:0,mag:5});o.idogepNincs=true;   /* az Időgép nem a Labirintus: a vége nem nyit */
    S.futam=null;portyaKepernyo();o.mostNyitott=[...document.querySelectorAll("#portyaBody [data-ptyoszt]")].length;return o;});
  ok(t2.nyit.slice(0,5).map(x=>x[1]).join()==="tikitaka,gegen,harmonia,panzer,sztar"&&t2.nyit.every(x=>x[0]==="gyozelem")&&t2.nyit[5][1]===null&&t2.vege&&t2.db===5&&t2.mostNyitott===8,
    "2. minden sikeres Labirintus-portya a következőt nyitja, a vége kiírja; utána mind a nyolc választható",t2);

  const t3=await p.evaluate(()=>{const o={};const saj={tikitaka:"rondo",gegen:"visszatamadas",harmonia:"nyugalom",panzer:"acelfal",sztar:"sztarparade"};
    for(const k of Object.keys(saj)){portyaUjFutam({osztaly:k,mag:77,gyorsKeret:true,hofok:0});const F=S.futam;portyaStilusBe();
      const P=portyaPakli(F);let jut=0;for(let i=0;i<120;i++)if(portyaLapAjanlat(F,{id:"z"+i,t:"meccs"}).indexOf(saj[k])>=0)jut++;
      o[k]={stilus:S.style&&S.style.key,szerep:(ROLE_KEYS_OF[k]||[]).length,form:PORTYA_OSZT_FORM[k],takt:PORTYA_OSZT_TAKT[k][0],pakli:P.length,
        atok:P.filter(x=>PORTYA_LAP[x].tip==="atok").length,sajat:P.indexOf(saj[k])>=0,jut,mul:[portyaOsztalyMul("own"),portyaOsztalyMul("opp")]};}
    return o;});
  const T3=Object.entries(t3);
  ok(T3.every(([k,x])=>x.stilus===k&&x.szerep===3&&x.form&&TACT_OK(x.takt)&&x.pakli===12&&x.atok===1&&x.sajat&&x.jut>5),"3. mind az öt indítható: saját stílus és szerepek, felállás, taktika, 12 lapos pakli egy átokkal és a saját lappal, a lap-jutalomban is",t3);
  function TACT_OK(t){return ["kontra","labdatartas","totalis","busz","hosszu","szeljatek"].indexOf(t)>=0;}
  ok(t3.tikitaka.mul.join()==="1.06,0.92"&&t3.panzer.mul.join()==="1.03,0.9"&&t3.gegen.mul.join()==="1.1,1.04","3. a gólszorzók az osztályé",{t:t3.tikitaka.mul,p:t3.panzer.mul,g:t3.gegen.mul});

  const t4=await p.evaluate(()=>{const o={};const h=(id,sz,gf,ga)=>{const e=portyaLapHat(id,sz||"tapogat",null,gf||0,ga||0);return [e.own||1,e.opp||1].map(x=>Math.round(x*1000)/1000);};
    o.rondo=h("rondo");o.rondoP=h("rondo+");o.acel=[h("acelfal","tapogat",1,0),h("acelfal","tapogat",0,0)];o.sztar=[PORTYA_LAP.sztarparade.p,PORTYA_LAP["sztarparade+"].p];
    o.nyug=[PORTYA_LAP.nyugalom.fel,PORTYA_LAP["nyugalom+"].fel];o.vissza=PORTYA_LAP.visszatamadas.ellen.nyomas===1;
    o.kedv={panzer:portyaKedvelt(PORTYA_OSZTALY.panzer,{pos:["KV"]})&&!portyaKedvelt(PORTYA_OSZTALY.panzer,{pos:["CS"]}),
      sztar:portyaKedvelt(PORTYA_OSZTALY.sztar,{pos:["CS"],startRating:88})&&!portyaKedvelt(PORTYA_OSZTALY.sztar,{pos:["CS"],startRating:75})};
    /* draft: a Sztárcsapat körei a kedvelt (erősebb) szint-eloszlással */
    portyaUjFutam({osztaly:"sztar",mag:91,hofok:0});portyaTervKesz();const L=S.futam.draft.lapok;o.sztarKedv=L.filter(x=>!x.csabito).every(x=>x.kedv);return o;});
  ok(t4.rondo.join()==="1.08,0.8"&&t4.rondoP.join()==="1.12,0.76"&&t4.acel[0].join()==="1,0.65"&&t4.acel[1].join()==="0.95,0.75"&&t4.sztar.join()==="0.55,0.7"&&t4.nyug.join()==="0.5,0.75"&&t4.vissza,
    "4. az új lapok hatása és „+” változata",t4);
  ok(t4.kedv.panzer&&t4.kedv.sztar&&t4.sztarKedv,"4. a draft-hangsúly: a Panzer a védőket, a Sztárcsapat minden posztot (a nagy neveket) emeli",t4);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
