/* 🔭🟨 1.0.13.6.01 — két jegyzet
   KIMONDOTT KÉRÉS (🐞 jegyzet jmxdii6u5ghnv): „A labirintus nézetnél ha rányomok bármelyik későbbi, még szürke ikonra,
   akkor jelezze ki, ott mi várható potenciálisan. Legyen ott a neve, hogy az mi, és hogy mi a pro és contra ha arra mész."
   KIMONDOTT KÉRÉS (🐞 jegyzet jmxdiaiv9ei27): „Sargalapos animáció nem jó. A bírónak harmadik keze lett és a
   szabálytalanságot elszenvedő játékos arcára áll rá."
   Amit mér:
     1. a szürke (nem elérhető) csomópontra koppintva előnézet: típus, név, ➕/➖ sor, „Ide megyek" nélkül; még egy
        koppintás bezárja; az elérhető csomópont a régi módon működik (kijelöl, második koppintás indul);
     2. a 3D lap-jelenet (sárga és piros): a bíró a sértettől legalább 3 m-re, a vétkes kamera felőli (−y) oldalán áll;
        a sértett feláll (dőlésszög 0); a lap rajzában nincs külön kar (a forrás nem húz vonalat a lap elé);
     3. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9765);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. előnézet --- */
  const e1=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:2718,gyorsKeret:true});const F=S.futam;F.fazis="terkep";portyaKepernyo();
    const T=F.terkep,el=portyaElerheto(F);let cel=null;
    T.sorok.forEach((row,r)=>row.forEach((N,j)=>{if(!cel&&r>=4&&N.t==="meccs")cel=[r,j];}));
    const o={elerheto:el.some(x=>x.sor===cel[0]&&x.j===cel[1])};
    document.querySelector(`[data-ptynode="${cel[0]}-${cel[1]}"]`).click();
    const k=document.querySelector("#portyaBody .ptyKov");
    o.van=!!k;o.txt=k&&k.textContent.slice(0,240);o.pro=document.querySelectorAll("#portyaBody .ptyProKontra .pro span").length;
    o.kontra=document.querySelectorAll("#portyaBody .ptyProKontra .kontra span").length;
    o.lep=!!document.getElementById("ptyLepBtn");o.jel=!!document.querySelector(".ptyNezJel");o.nez=!!document.querySelector(".ptyTN.nez");
    o.poz=JSON.stringify(F.poz);
    document.querySelector(`[data-ptynode="${cel[0]}-${cel[1]}"]`).click();o.bezar=!document.querySelector(".ptyNezJel");
    /* az elérhető a régi módon */
    const x=el[0];document.querySelector(`[data-ptynode="${x.sor}-${x.j}"]`).click();o.kij=!!document.getElementById("ptyLepBtn");
    document.querySelector(`[data-ptynode="${x.sor}-${x.j}"]`).click();o.lepett=F.poz.sor===x.sor;
    return o;});
  ok(!e1.elerheto&&e1.van&&/MECCS/.test(e1.txt)&&e1.pro>=2&&e1.kontra>=1&&!e1.lep&&e1.jel&&e1.nez&&e1.poz==='{"sor":-1,"j":-1}',"1. szürke csomópont: előnézet (típus, név, ➕/➖), „Ide megyek\" nélkül, a futam nem lép",e1);
  ok(e1.bezar&&e1.kij&&e1.lepett,"1. még egy koppintás bezárja; az elérhető csomópont a régi módon (kijelöl, indul)",e1);

  /* --- 2. a 3D lap-jelenet geometriája --- */
  const g2=await p.evaluate(()=>{const out={};
    ["sarga","piros"].forEach(t=>{
      const ev={sor:"x",t,side:"us",p:slots[5].player.n,min:45,seq:9};
      const c=evaKontextus(ev);
      const J=kamKimenetel(kamForgatokonyv(c,ev,""),c,ev,"");
      const v=s=>s?kamUt(s.ut,J.kartya?J.kartya.t:1):null;   /* a lap felmutatásának pillanatában */
      const bi=v(J.sz.biro),v1=v(J.sz.v1),lo=v(J.sz.lo);
      out[t]={tav:Math.hypot(bi[1]-v1[1],bi[2]-v1[2]),kamOldal:bi[2]<lo[2],felall:Math.abs(v1[3]||0)<1,kartya:!!J.kartya};});
    return out;}).catch(e=>({hiba:String(e).slice(0,300)}));
  const forras=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  const lapBlokk=forras.slice(forras.indexOf('else if(kim==="lap"){'),forras.indexOf('else if(kim==="serules"){'));
  const rajz=forras.slice(forras.indexOf("/* a lap a bíró kezében, a feje fölött */"),forras.indexOf("/* a VAR-jel:"));
  ok(/lo\[2\]-2\.0/.test(lapBlokk)&&/add\("v1"/.test(lapBlokk)&&/Math\.max\(v\[2\],lo\[2\]\)\+1\.8/.test(lapBlokk),"2. a bíró a vétkes kamera felőli oldalán, a sértett mögéjük áll fel (a jelenet terve)");
  ok(!/lineTo\(hx,hy\)|moveTo\(sx,sy\)/.test(rajz),"2. a lap rajzában nincs külön (harmadik) kar");
  ok(!g2.hiba&&g2.sarga.tav>=3&&g2.piros.tav>=3&&g2.sarga.kamOldal&&g2.piros.kamOldal&&g2.sarga.felall&&g2.sarga.kartya,"2. mérve (kamForgatokonyv + kamKimenetel): a bíró ≥3 m-re a sértettől, a kamera felőli oldalon; a sértett feláll; a lap megvan",g2);

  ok(errs.length===0,"3. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
