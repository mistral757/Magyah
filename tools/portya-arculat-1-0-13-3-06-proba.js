/* 🛡️ 1.0.13.3.06 — PORTYA: gyors klubarculat a draft után
   KIMONDOTT KÉRÉS (🐞 jmxd09s9y2thc): „Nem lehetett csapatnevet választani. A portya elején kéne máris a draft után bedobni
     a játékos számára az ötletet, hogy készítse el a klub arculatot gyorsan, ha akarja. … Választasz két főszínt, és annak
     a segítségével megnézed a 10 presetet, amik elég menők ahhoz, hogy ne akarj részletesen belemenni."
   Amit mér:
     1. a draft után az arculat-lépés jön (a lépés-sávban „Arculat"): név, névötletek, két színsor, 10 preset — mind a
        10 címer és mez a két kiválasztott színből;
     2. „Kész": a név, a színek, a címer és a hazai / idegenbeli mez a klubé lesz; a fejléc az új nevet mutatja; a térkép jön;
     3. „Most kihagyom": a név és a színek maradnak, a térkép jön;
     4. újratöltés az arculat-lépés közben: ugyanott folytatódik;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9747);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const draft=()=>p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:Math.floor(Math.random()*1e6)});portyaTervKesz();while(portyaDraftFut())portyaDraftValaszt(0);portyaKepernyo();});

  /* --- 1. --- */
  await draft();
  const a=await p.evaluate(()=>{const F=S.futam;
    document.querySelector('#portyaBody [data-ptyarcsz="c1:#1d7a3a"]').click();document.querySelector('#portyaBody [data-ptyarcsz="c2:#ffffff"]').click();
    const P=[...document.querySelectorAll("#portyaBody [data-ptyarcp]")];
    const szinek=P.map(b=>{const h=b.innerHTML.toLowerCase();return h.indexOf("#1d7a3a")>=0&&h.indexOf("#ffffff")>=0;});
    return {fazis:F.fazis,lepes:(document.querySelector("#portyaBody .ptyLepes li.most")||{}).textContent,nev:!!document.getElementById("ptyArcNev"),
      otlet:document.querySelectorAll("#portyaBody [data-ptyarcnev]").length,sz1:document.querySelectorAll('#portyaBody [data-ptyarcsz^="c1:"]').length,
      sz2:document.querySelectorAll('#portyaBody [data-ptyarcsz^="c2:"]').length,preset:P.length,mind:szinek.every(Boolean),svg:P.every(b=>b.querySelectorAll("svg").length>=2)};});
  ok(a.fazis==="arculat"&&/Arculat/.test(a.lepes)&&a.nev&&a.otlet>=6&&a.sz1>=12&&a.sz2>=12,"1. a draft után az arculat-lépés: név, ötletek, két színsor",a);
  ok(a.preset===10&&a.svg&&a.mind,"1. 10 preset, mindegyik címer + mez a két választott színből",a);

  /* --- 4. újratöltés közben --- */
  await p.evaluate(()=>{const i=document.getElementById("ptyArcNev");i.value="Próba Vitézek";i.dispatchEvent(new Event("input"));document.querySelector('#portyaBody [data-ptyarcp="4"]').click();});
  await p.evaluate(()=>goHomeScreen());await p.waitForLoadState("load");await p.waitForTimeout(2000);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>({fazis:S.futam.fazis,v:S.futam.arcVaz,input:(document.getElementById("ptyArcNev")||{}).value}));
  ok(r.fazis==="arculat"&&r.v&&r.v.nev==="Próba Vitézek"&&r.v.preset===4&&r.v.c1==="#1d7a3a"&&r.input==="Próba Vitézek","4. újratöltés után ugyanott, a beírt névvel és a választásokkal",r);

  /* --- 2. Kész --- */
  const k=await p.evaluate(()=>{document.getElementById("ptyArcKesz").click();
    return {tn:teamName,col:S.teamCol,cr:S.ident.crest,home:S.ident.kit&&S.ident.kit.home,away:S.ident.kit&&S.ident.kit.away,own:S.ident.colorsOwn,
      fazis:S.futam.fazis,hdr:document.getElementById("hdrTeamName").textContent,terkep:!!document.querySelector("#portyaBody .ptyTerkep")};});
  ok(k.tn==="Próba Vitézek"&&k.hdr==="Próba Vitézek"&&k.col[0]==="#1d7a3a"&&k.col[1]==="#ffffff"&&k.own,"2. a név és a színek a klubé, a fejléc az új nevet mutatja",k);
  ok(k.cr&&k.cr.shape==="square"&&k.home&&k.home.pat==="pin"&&k.away&&k.away.c1==="#f2f4f7"&&k.fazis==="terkep"&&k.terkep,"2. a választott preset címere és mezei, utána a térkép",k);

  /* --- 3. kihagyás --- */
  await draft();
  const s=await p.evaluate(()=>{const tn=teamName,col=JSON.stringify(S.teamCol);document.getElementById("ptyArcKihagy").click();
    return {tn0:tn,tn:teamName,col0:col,col:JSON.stringify(S.teamCol),fazis:S.futam.fazis};});
  ok(s.tn===s.tn0&&s.col===s.col0&&s.fazis==="terkep","3. kihagyásnál marad a név és a szín, jön a térkép",s);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
