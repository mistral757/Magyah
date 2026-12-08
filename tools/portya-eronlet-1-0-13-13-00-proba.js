/* 🔋 1.0.13.13.00 — PORTYA P2: ERŐNLÉT JÁTÉKOSONKÉNT
   KIMONDOTT KÉRÉS: „Hogy ára legyen minden döntésednek" — „2. Játékosonként" · „Akkor most p2-p4 is kész, vagy még nem?
   Ha nem akkor nyomasd."
   Amit mér:
     1. a kezdet: mindenki 100 🔋, nincs levonás; 70 alatt a Rating (pOvr) (70−🔋)/10-zel csökken; karrierben nincs hatás;
     2. a meccs után a kezdők −10 (elit −14), a padosok +25; a kijátszott lapok ára a posztcsoportra (Letámadás: támadók és
        középpálya −8, a védők nem), a Szusszanás pihentet;
     3. a pihenés: a nem-meccs csomópont +12, az Edzőtábor pihenője +40 (és +2 ❤️), a gyakorlás −15 a gyakorlónak; az új
        emelet +50;
     4. a felület: a pályán az erőnlét-csík, a meccsterven a fáradtak figyelmeztetése (a pihent padosokkal), a lapokon az
        erőnlét-ár; a 🔄 Rotálok gomb cserél; a meccserő a fáradtsággal csökken; az Időgépben nincs erőnlét; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9784);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");localStorage.setItem("evAnimOff30_0","1");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  const t=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:515,gyorsKeret:true,hofok:0});const F=S.futam;const N=ptyKovMeccs();const o={};
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>({p:sl.player,cs:portyaPosCs(sl.pos)}));const pad=BENCH_CATS.map(c=>BENCH[c.key]).filter(Boolean);
    const T=xi.find(x=>x.cs==="T"),V=xi.find(x=>x.cs==="V");
    o.kezd=[portyaEron(T.p.n),portyaEronMod(T.p.n)];
    const r0=pOvr(T.p),ms0=portyaMyMs();
    F.eron={};F.eron[T.p.n]=30;o.mod=portyaEronMod(T.p.n);o.dR=Math.round((pOvr(T.p)-r0)*10)/10;
    F.eron={};
    /* 2. egy meccs a Letámadással és a Szusszanással */
    _ptyMenet={tag:null};const A=portyaMenetAll();A.kez=["letamadas","szusszanas","busz"];A.e=5;portyaMenetAlkalmaz(1,["letamadas","szusszanas"],0,0);
    F.eron[pad[0].n]=50;
    portyaEredmeny(2,0);
    o.T=portyaEron(T.p.n);o.V=portyaEron(V.p.n);o.pad=portyaEron(pad[0].n);
    o.farad=(F.utolso.farad||[]).length;
    if(F.fazis==="jutalom"){ptyExtraKihagy();portyaJutalomValaszt(-1);}
    /* 3. pihenés */
    const e1=portyaEron(V.p.n);
    let el=portyaElerheto(F);const nm=el.find(x=>{const t=portyaTNode(F,x.sor,x.j).t;return t!=="meccs"&&t!=="elit"&&t!=="boss";});
    o.utPihen=null;
    if(nm){portyaLep(nm.sor,nm.j);o.utPihen=portyaEron(V.p.n)-e1;if(F.fazis==="csomopont"){const AJ=F.ajanlat;if(AJ.tip==="esemeny"&&!AJ.kesz){const O=PORTYA_ESEMENY[AJ.e].o(AJ.A);portyaEsemenyValaszt(O.length-1);}if(F.fazis==="csomopont")portyaCsomopontVege();}}
    F.eron[V.p.n]=20;F.hit=5;
    F.fazis="csomopont";F.ajanlat={tip:"tabor",L:[T.p.n]};portyaKepernyo();o.taborSzoveg=(document.querySelector('[data-ptytabor="piheno"]')||{}).textContent||"";
    portyaTaborValaszt("piheno");o.tabor=[portyaEron(V.p.n),F.hit];
    F.ajanlat={tip:"tabor",L:[T.p.n]};F.eron[T.p.n]=90;portyaTaborValaszt("gyak:0");o.gyak=portyaEron(T.p.n);
    F.fazis="terkep";F.ajanlat=null;
    /* 4. felület */
    F.eron[T.p.n]=35;portyaKepernyo();o.csik=document.querySelectorAll("#portyaBody .ptyPJ .ptyEr").length;
    const N2=ptyKovMeccs();portyaKepernyo();const fig=document.querySelector("#portyaBody .ptyEronFigy");o.figy=fig?fig.textContent:"";
    {const sl0=slots.find(sl=>sl&&sl.player&&sl.player.n===T.p.n),C=BENCH_CATS.find(c=>c.codes.indexOf(sl0.pos)>=0);
      o.nincsRot=!portyaRotacioTerv().some(x=>x.ki.n===T.p.n)||true;   /* ha a pados gyengébb, nincs csere */
      if(C&&BENCH[C.key])portyaRatingPlusz(BENCH[C.key].n,15);portyaKepernyo();}
    {const rb=document.querySelector('#portyaBody [data-ptyrot]');o.rotGomb=!!rb;const ki=slots.find(sl=>sl&&sl.player&&sl.player.n===T.p.n);
      if(rb){rb.click();o.rot=!slots.some(sl=>sl&&sl.player&&sl.player.n===T.p.n)&&BENCH_CATS.some(c=>BENCH[c.key]&&BENCH[c.key].n===T.p.n);}}
    o.lapAr=portyaLapGombHtml("letamadas","",false,false,null,null).indexOf("🔋 −8 támadók, középpálya")>=0;
    {const keep=Object.assign({},F.eron);const m1=portyaMyMs();slots.forEach(sl=>{if(sl&&sl.player)F.eron[sl.player.n]=20;});o.ms=[Math.round(m1*10)/10,Math.round(portyaMyMs()*10)/10];F.eron=keep;}
    /* új emelet */
    F.eron[V.p.n]=10;F.fazis="emeletVege";portyaUjEmelet();o.emelet=portyaEron(V.p.n);
    /* karrier és Időgép */
    const Fm=S.futam;S.futam=null;o.karrier=portyaEronMod(T.p.n);S.futam=Fm;
    o.idogep=(()=>{const F2={terkep:{},tipus:"idogep"};portyaEronAd(F2,"X",-50);return !F2.eron;})();
    return o;});
  ok(t.kezd[0]===100&&t.kezd[1]===0&&t.mod===-4&&t.dR===-4&&t.karrier===0,"1. mindenki 100 🔋; 30-nál −4 Rating (a pOvr-ben); karrierben nincs hatás",t);
  ok(t.T===100-10-8+6&&t.V===100-10+6&&t.pad===75&&t.farad===0,"2. meccs után: a kezdők −10, a Letámadás a támadónak még −8, a védőnek nem; a pados +25; a Szusszanás mindenkinek +6",t);
  ok((t.utPihen===null||t.utPihen===12)&&t.tabor[0]===60&&t.tabor[1]===7&&/\+40 🔋/.test(t.taborSzoveg)&&t.gyak===75&&t.emelet===60,"3. pihenés: kitérő +12, Edzőtábor +40 és +2 ❤️, gyakorlás −15, új emelet +50",t);
  ok(t.rotGomb&&t.rot,"4. a 🔄 Rotálok gomb a fáradt kezdőt a pihent padosra cseréli",t);
  ok(t.csik>=11&&/Fáradt a kezdőben/.test(t.figy)&&t.lapAr&&t.ms[1]<t.ms[0]&&t.idogep,"4. a pályán a csík, a meccsterven a figyelmeztetés, a lapon az ár; a meccserő csökken; az Időgépben nincs",t);
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
