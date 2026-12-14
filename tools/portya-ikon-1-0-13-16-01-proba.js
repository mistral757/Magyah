/* 👑 1.0.13.16.01 — VÁLTOZATOS IKONOK A PORTYA DRAFTJÁBAN
   KIMONDOTT KÉRÉS: „Az ikon játékosok mindig ugyanazok a portya draftban. Legyen változatosabb. Az értékelés 91+ legyen, de
   lehetnek közöttük felerősített játékosok is, akik ismertek."
   Amit mér (20 draft, 280 Ikon-lap):
     1. minden Ikon 91+, és mindig a kör legerősebb lapja;
     2. a felerősített Ikon ismert (legalább 3 keretben szerepel) és eredetileg 85–90-es (vagy valódi 91+-os, akit egy
        ugyanolyan erős sima lap miatt egy ponttal megemelünk, hogy az Ikon maradjon a legerősebb); a lapon jelölve
        („⚡ felerősítve 87→92"), és a játékos a felerősített Ratinggel lép be;
     3. változatos: legalább 80 különböző Ikon, a leggyakoribb a lapok kevesebb mint 8%-a; vannak valódi és
        felerősített Ikonok is (mindkettő legalább 25%);
     4. determinisztikus: ugyanaz a mag ugyanazt a kört adja;
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9778);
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
  await p.addInitScript(require("./portya/seged.js"));
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.removeItem("30-0-save-v1-portya");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const o={rossz:[],db:{},n:0,fel:0,valodi:0,belep:[]};
    for(let m=0;m<20;m++){portyaUjFutam({osztaly:"beton",mag:8100+m});portyaTervKesz();const F=S.futam;
      while(portyaDraftFut()){const L=F.draft.lapok,I=L.find(x=>x.csabito);
        if(I){o.n++;o.db[I.n]=(o.db[I.n]||0)+1;const R=portyaLapR(I);
          if(R<91)o.rossz.push([I.n,R,"91 alatt"]);
          if(L.some(x=>!x.csabito&&portyaLapR(x)>=R))o.rossz.push([I.n,"nem a legerősebb"]);
          if(I.felerositett){o.fel++;if(!(I.refEredeti>=85)||(I.refEredeti<91&&portyaIsmertDb(I.n)<3)||(I.refEredeti>=91&&!L.some(x=>!x.csabito&&portyaLapR(x)>=I.refEredeti))||CAREER_REF_BY_NAME[I.n].refOvr!==I.refEredeti)o.rossz.push([I.n,"felerősített hibás",I.refEredeti]);
            const h=portyaLapKartya(F,I,{meret:"kozep"});if(!/(felerősítve|⚡) \d+→\d+/.test(h))o.rossz.push([I.n,"nincs jelölve"]);
            if(o.belep.length<3&&F.hitMax>=PORTYA_CSABITO_MIN_HIT){const j=L.indexOf(I);const n=I.n;portyaDraftValaszt(j);
              const p=fullCareerRoster().find(x=>x&&x.n===n);o.belep.push([n,p&&p.ovr,R]);continue;}}
          else o.valodi++;}
        portyaDraftValaszt(0);}}
    const top=Object.entries(o.db).sort((a,c)=>c[1]-a[1]);o.kulonbozo=top.length;o.top=top.slice(0,5);o.topArany=Math.round(top[0][1]/o.n*1000)/10;delete o.db;
    /* determinizmus */
    portyaUjFutam({osztaly:"villam",mag:4242});portyaTervKesz();const a=JSON.stringify(portyaLapok(S.futam,3).map(x=>[x.n,x.ref]));
    portyaUjFutam({osztaly:"villam",mag:4242});portyaTervKesz();o.det=a===JSON.stringify(portyaLapok(S.futam,3).map(x=>[x.n,x.ref]));
    return o;});
  ok(r.rossz.length===0,"1–2. minden Ikon 91+ és a kör legerősebb lapja; a felerősített ismert, 85–90-es, a lapon jelölve",r.rossz.slice(0,6));
  ok(r.belep.length>0&&r.belep.every(x=>x[1]===x[2]),"2. a felerősített Ikon a felerősített Ratinggel lép be",r.belep);
  ok(r.kulonbozo>=80&&r.topArany<8&&r.fel/r.n>=0.25&&r.valodi/r.n>=0.25,"3. változatos: "+r.kulonbozo+" különböző Ikon, a leggyakoribb "+r.topArany+"%; valódi és felerősített is",{n:r.n,fel:r.fel,valodi:r.valodi,top:r.top});
  ok(r.det,"4. ugyanaz a mag ugyanazt a kört adja",r.det);
  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
