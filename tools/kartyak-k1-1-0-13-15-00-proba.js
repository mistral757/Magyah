/* 🎴 1.0.13.15.00 — JÁTÉKOS-KÁRTYÁK, K1: A MODELL ÉS A PORTYA-DRAFT CSOMAGJA
   KIMONDOTT KÉRÉS: „Növelné a játék immerziot, ha a draftnál (legyen az portya vagy sima) ténylegesen játékos kártyák
   lennének. Készítsünk kártya modelleket különböző méretű megjelenéshez. … Lehetne a portya draftnál mindig egy pakli
   nyitás animáció az egyes draft köröknel, mindig felirat a csomagoláson, hogy milyen pozira jön a nyitás, aztán
   egyesével vegiglapozhatók a kártyák (Yu-Gi-Oh szerűen), és kiválasztható, melyiket akarod. … A kártyaszínek legyenek
   többszintűek … fehér és bronz alulra … gyémánt a lila alá … fekete-arany, majd utána a piros, végül csillogós UR"
   Amit mér:
     1. a kilenc szint sorrendje és határai (Rating és POT), a szezonkártya-leképezés;
     2. a kártya négy méretben: az arc mindig rajta, a Rating, a poszt, a zászló; a hátlap; a szürke lap „?";
     3. a Portya-draft köre lezárt csomaggal indul (felirat: a poszt, a kör, a lapok száma); a bontás után a lapozó egy nagy
        kártyát mutat (felfordul), ◀ ▶, „Őt választom" választ; „Mind egyben" → áttekintés a lapsorral; új kör → új csomag;
     4. automatikus játékban és a próbákban (webdriver, PTY_PACK_TESZT nélkül) rögtön az áttekintés; a régi lapsor-gombok
        ([data-ptylap], .ptyLap.kartya) megmaradnak; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9791);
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

  const t1=await p.evaluate(()=>({sor:JK_SOR.join(),r:[69,70,75,80,85,88,91,94,98,110].map(jkTierR),
    pot:[1000,1250,1630,2230,3040,3700,4400,5260,6500].map(jkTierPot),sz:Object.keys(JK_SZEZON).map(k=>k+">"+JK_SZEZON[k]).join(),max:[jkMax("arany","lila"),jkMax(null,"bronz"),jkMax("ur","piros")]}));
  ok(t1.sor==="feher,bronz,ezust,arany,gyemant,lila,feketearany,piros,ur"&&t1.r.join()==="feher,bronz,ezust,arany,gyemant,lila,feketearany,piros,ur,ur"&&t1.pot.join()==="feher,bronz,ezust,arany,gyemant,lila,feketearany,piros,ur",
    "1. a kilenc szint (fehér → UR), a Rating- és a POT-határok",t1);
  ok(/silver>ezust/.test(t1.sz)&&/diamond>gyemant/.test(t1.sz)&&/mythic>feketearany/.test(t1.sz)&&/godlike>ur/.test(t1.sz)&&t1.max.join()==="lila,bronz,ur","1. a szezonkártya ugyanezen a nyelven; a magasabb szint nyer",t1);

  const t2=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:5,gyorsKeret:true});const n=Object.keys(careerPool).find(k=>careerPool[k].nat);const e=careerPool[n];const o={};
    const d=document.createElement("div");document.body.appendChild(d);
    ["mini","kis","kozep","nagy"].forEach(m=>{d.innerHTML=jkKartya({n,nat:e.nat,age:e.age,pos:"CS",r:89,tier:"lila",meret:m,klub:"Barcelona",szezon:"2009/10"});
      const k=d.firstChild;o[m]={w:Math.round(k.getBoundingClientRect().width),arc:!!k.querySelector(".jkArc img"),r:k.querySelector(".jkR").textContent,poz:k.querySelector(".jkPoz").textContent,zaszlo:!!k.querySelector(".jkNat"),cls:k.className};});
    d.innerHTML=jkKartya({n,pos:"KV",r:null,tier:null,meret:"kozep",hat:true});const h=d.firstChild;o.hat={hat:h.classList.contains("jkHat"),szurke:h.classList.contains("t-szurke"),r:h.querySelector(".jkR").textContent,logo:!!h.querySelector(".jkHatlap .jkLogo")};
    d.remove();return o;});
  ok(["mini","kis","kozep","nagy"].every((m,i,a)=>t2[m].arc&&t2[m].r==="89"&&t2[m].poz==="CS"&&/t-lila/.test(t2[m].cls)&&(i===0||t2[m].w>t2[a[i-1]].w)),"2. négy méret, növekvő szélességgel; az arc, a Rating, a poszt mindegyiken",t2);
  ok(t2.kozep.zaszlo&&t2.hat.hat&&t2.hat.szurke&&t2.hat.r==="?"&&t2.hat.logo,"2. a zászló; a hátlap (MAGYAH-jel), a szürke lap „?”",t2.hat);

  const t4=await p.evaluate(()=>{portyaUjFutam({osztaly:"bombazok",mag:4242});portyaTervKesz();portyaKepernyo();
    return {fazis:portyaPackAll(S.futam).fazis,csomag:!!document.querySelector("#portyaBody .jkCsomag"),lapok:document.querySelectorAll("#portyaBody [data-ptylap]").length,
      rejt:document.querySelector("#portyaBody .ptyLapok").classList.contains("rejt"),kartya:document.querySelectorAll("#portyaBody .ptyLap.kartya .jk").length};});
  ok(t4.fazis==="attekint"&&!t4.csomag&&!t4.rejt&&t4.lapok===4&&t4.kartya===4,"4. próbában (webdriver) rögtön az áttekintés; a lapsor-gombok kártyákkal",t4);

  const t3=await p.evaluate(async()=>{window.PTY_PACK_TESZT=true;_ptyPack={sig:null};portyaKepernyo();const o={};const F=S.futam;
    const cs=document.querySelector("#portyaBody .jkCsomag");o.zart=[portyaPackAll(F).fazis,!!cs,cs&&cs.textContent,document.querySelector("#portyaBody .ptyLapok").classList.contains("rejt")];
    cs.click();o.nyit=portyaPackAll(F).fazis;await new Promise(r=>setTimeout(r,1400));
    const P=portyaPackAll(F);o.lapoz=[P.fazis,P.i,!!document.querySelector("#portyaBody .jkLapozo .jk.jk-nagy.jkFordul")];
    document.querySelector('#portyaBody [data-ptypack="kov"]').click();o.kov=[P.i,document.querySelector("#portyaBody .jkLapozoSzam").textContent];
    document.querySelector('#portyaBody [data-ptypack="elo"]').click();o.elo=P.i;
    /* a választás a lapozóból */
    const kor0=F.draft.kor,nev=F.draft.lapok[0].n;document.querySelector('#portyaBody [data-ptypick="0"]').click();
    o.pick=[F.draft.kor===kor0+1,F.draft.valasztott.indexOf(nev)>=0];
    o.uj=[portyaPackAll(F).fazis,!!document.querySelector("#portyaBody .jkCsomag")];
    document.querySelector('#portyaBody [data-ptypack="mind"]').click();o.mind=[portyaPackAll(F).fazis,document.querySelector("#portyaBody .ptyLapok").classList.contains("rejt"),!!document.querySelector('#portyaBody [data-ptypack="ujra"]')];
    S.auto=true;_ptyPack={sig:null};o.auto=portyaPackAll(F).fazis;S.auto=false;window.PTY_PACK_TESZT=false;return o;});
  ok(t3.zart[0]==="zart"&&t3.zart[1]&&/Kezdő/.test(t3.zart[2])&&/kör/.test(t3.zart[2])&&/LAP/.test(t3.zart[2])&&t3.zart[3],"3. a kör lezárt csomaggal indul (poszt, kör, lapok száma), a lapsor rejtve",t3.zart);
  ok(t3.nyit==="nyit"&&t3.lapoz[0]==="lapoz"&&t3.lapoz[1]===0&&t3.lapoz[2]&&t3.kov[0]===1&&/2 \//.test(t3.kov[1])&&t3.elo===0,"3. bontás → lapozó: nagy kártya felfordul, ◀ ▶",t3);
  ok(t3.pick.every(Boolean)&&t3.uj[0]==="zart"&&t3.uj[1]&&t3.mind[0]==="attekint"&&!t3.mind[1]&&t3.mind[2]&&t3.auto==="attekint","3. „Őt választom” választ, új kör új csomag; „Mind egyben” → áttekintés; automatánál rögtön áttekintés",t3);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
