/* 🐞 1.0.13.19.00 — a 8 jegyzet (legyező, zsúfolt kártya, HUB-rating, átemelés, Portya-képességek, kártyagyűjtemény,
   legendás lap + draft-skálázás, skill-ajánlat frissülése, magyartalan szövegek) — futtatás: node tools/portya-jegyzetek-1-0-13-19-00-proba.js */
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||path.join(__dirname,".."),PORT=9876;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";const abs=path.join(ROOT,f);
  if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
let hiba=0;const ok=(c,m,x)=>{console.log((c?"✓ ":"✗ ")+m+(c||x===undefined?"":" · "+JSON.stringify(x)));if(!c)hiba++;};
(async()=>{await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
 const errs=[];p.on("pageerror",e=>errs.push(String(e.stack||e).slice(0,400)));
 await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.removeItem("kartyaGyujt30_0");}catch(e){}});
 await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1500);
 /* --- szövegek és tisztán logikai részek (karrier nélkül is) --- */
 const T=await p.evaluate(()=>{const o={};
  o.letamadas=PORTYA_LAP.letamadas.d;o.leg=PORTYA_LAP["letamadas*"]&&PORTYA_LAP["letamadas*"].d;
  o.gyengebb=Object.keys(PORTYA_LAP).filter(k=>/gyengebb\b/.test(PORTYA_LAP[k].d||"")).length;
  o.verd=[];o.verdA=[];for(const k of ["nagygyozelem","sima_w","sima_l","hajra_w","nagyon_d","nagygyozelem_rival"])for(let i=0;i<12;i++){
    o.verd.push(matchVerdictTxt(k,{opp:"Újvári Egyesültek",score:"4:0"}));o.verdA.push(matchVerdictTxt(k,{opp:"az ellenfél",score:"1:0"}));}
  o.zs=[jkZsufolt({skill:1,cimke:1,jelek:["x"]}),jkZsufolt({skill:1})];
  const cs=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(e){return [];}}).filter(t=>/ptyLegyezo .ptyKartya.on/.test(t));
  o.css=cs.filter(t=>!/::after/.test(t)).join(" ");o.pipa=cs.some(t=>/::after/.test(t)&&/✓/.test(t));
  o.lapl=PORTYA_FEJL.lapl.ar(0);o.lapf=PORTYA_FEJL.lapf.ar(0);
  o.kov=[portyaLapKovetkezo("letamadas"),portyaLapKovetkezo("letamadas+"),portyaLapKovetkezo("letamadas+",true),portyaLapKovetkezo("letamadas*",true)];
  return o;});
 ok(/^Gólesélyed \+25%/.test(T.letamadas)&&/★ Legendás/.test(T.leg||"")&&T.gyengebb===0,"D9 a lapok leírása új, magyaros; a legendás lap jelölt",T);
 {const rossz=T.verd.filter(t=>/Újvári/.test(t)&&!/(^|[Aa]z )Újvári/.test(t)),dupla=T.verdA.filter(t=>/az az|Az az/.test(t));
  ok(T.verd.some(t=>/az Újvári/.test(t))&&!rossz.length&&!dupla.length&&!T.verd.some(t=>/nézegetni/.test(t)),"D9 a mérleg névelővel illeszti az ellenfél nevét",{rossz,dupla});}
 ok(T.zs[0]===true&&T.zs[1]===false,"D2 a zsúfolt kártya tömör módba vált",T.zs);
 ok(!/translateY|z-index:\s*[1-9]/.test(T.css)&&T.pipa,"D1 a kiválasztott lap nem emelkedik ki, csak ✓ jelet kap",T.css.slice(0,300));
 ok(T.lapl>T.lapf&&T.kov[0]==="letamadas+"&&T.kov[1]==null&&T.kov[2]==="letamadas*"&&T.kov[3]==null,"D7 a „+” lap csak legendássá fejleszthető, drágábban",T);
 /* --- Portya --- */
 await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
 const P=await p.evaluate(()=>{const o={};
  portyaUjFutam({osztaly:"gegen",mag:4321,gyorsKeret:true,hofok:0});const F=S.futam;
  o.tilt=[portyaJelzesTiltva("style:choose"),portyaJelzesTiltva("style:roles")];
  o.kepTilt=["guardiola","speedEarly","inheritP"].every(k=>PORTYA_KEP_TILT.indexOf(k)>=0);
  /* skill-ajánlat: tréningenként új */
  F.fazis="terkep";portyaFejlesztNyit(true);const a1=JSON.stringify(portyaSkillAjanlat(F));
  portyaFejlesztNyit(false);portyaFejlesztNyit(true);const a2=JSON.stringify(portyaSkillAjanlat(F));
  o.ules=portyaEdzes(F).ules;o.ajValt=a1!==a2||a1==="[]";o.ajStabil=JSON.stringify(portyaSkillAjanlat(F))===a2;
  portyaFejlesztNyit(false);
  /* legendás fejlesztés a pakliban */
  const Pk=portyaPakli(F);const i=Pk.findIndex(id=>PORTYA_LAP_FEJL[id]);
  if(i>=0){Pk[i]=Pk[i]+"+";o.leg=portyaLapFejleszt(F,i,true);o.legLap=PORTYA_LAP[o.leg]&&PORTYA_LAP[o.leg].n;}
  /* draft-skálázás */
  const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);S.ratingAdj=S.ratingAdj||{};xi.forEach(n=>S.ratingAdj[n]=(S.ratingAdj[n]||0)+6);
  o.noves=portyaKeretNoves();
  /* kártyagyűjtemény */
  const u1=kgyFelvesz("portya"),G=kgyMind();o.kgy=Object.keys(G).length;o.kgyMind3=u1.length>=3;
  const top=u1[0];G[top].r=1;localStorage.setItem(KGY_KEY,JSON.stringify(G));const u2=kgyFelvesz("portya");
  o.felulir=u2.indexOf(top)>=0&&kgyMind()[top].r>1;o.nemDupla=Object.keys(kgyMind()).length===o.kgy;
  o.sec=/kgyRacs/.test(kgySecHtml())&&/Kártyagyűjtemény/.test(profSecHtml("kartyak","🎴 Kártyagyűjtemény",kgySecHtml(),false));
  return o;});
 ok(P.tilt[0]===true&&P.tilt[1]===false&&P.kepTilt,"D5 a Portyában csak a hasznos jelzések és stílusképességek maradnak",P);
 ok(P.ules===2&&P.ajValt&&P.ajStabil,"D8 a skill-ajánlat tréningenként frissül, egy alkalmon belül állandó",P);
 ok(/\*$/.test(P.leg||"")&&/★/.test(P.legLap||""),"D7 a „+” lapból legendás lap lesz",P);
 ok(P.noves===6,"D7 a draft-pörgetés lapjai a keret fejlődésével nőnek",P.noves);
 ok(P.kgyMind3&&P.felulir&&P.nemDupla&&P.sec,"D6 a kártyagyűjtemény: top 3 felkerül, az erősebb felülír, nincs dupla",P);
 /* D3 — HUB kártyanézet: a rating a poszt-illeszkedés szerint (karrierben) — a kódban */
 const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
 ok(/r:Math\.round\(playerStrength\(x\.p,slots\[x\.idx\]\.pos\)\)/.test(src),"D3 a HUB-kártya a poszton mért erőt mutatja");
 ok(/zic==="emel"/.test(src)&&!/Math\.min\(1\.95/.test(src),"D4 az átemelés íve nem a léc fölé visz");
 ok(!errs.length,"nincs oldalhiba",errs);
 await b.close();srv.close();console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");process.exit(hiba?1:0);})();
