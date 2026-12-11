/* 🃏 1.0.13.18.00 — új lapok, stílusonkénti lapok, kártyák a kézben, stílus-mesterség — futtatás: node tools/portya-lapok-1-0-13-18-00-proba.js */
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||path.join(__dirname,".."),PORT=9874;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";const abs=path.join(ROOT,f);
  if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
let hiba=0;const ok=(c,m,x)=>{console.log((c?"✓ ":"✗ ")+m+(c||x===undefined?"":" · "+JSON.stringify(x)));if(!c)hiba++;};
(async()=>{await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
 const errs=[];p.on("pageerror",e=>errs.push(String(e.stack||e).slice(0,400)));
 await p.addInitScript(()=>{window.HANG_TESZT=true;});
 await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1500);
 const elotte=await p.evaluate(()=>({n:PORTYA_LAP.letamadas.n}));
 await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
 const R=await p.evaluate(()=>{const o={};
  o.alapLap=Object.keys(PORTYA_LAP).filter(k=>!PORTYA_LAP[k].fej).length;o.jut=PORTYA_LAP_JUT.length;
  const indul=osz=>{portyaUjFutam({osztaly:osz,mag:4321});portyaTervKesz();
    while(portyaDraftFut()){const L=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].r-a[0].r);portyaDraftValaszt(L[0][1]);}
    const F=S.futam;if(F.fazis==="arculat")portyaArculatKihagy();const el=portyaElerheto(F);portyaLep(el[0].sor,el[0].j);return F;};
  /* stílus-skin */
  indul("bombazok");o.bombNev=PORTYA_LAP.letamadas.n;o.bombFl=PORTYA_LAP.letamadas.fl;o.bombPlusz=PORTYA_LAP["letamadas+"].n;
  _ptyLapStilus="tikitaka";o.tikiNev=PORTYA_LAP.letamadas.n;_ptyLapStilus=null;
  o.skinDb=Object.keys(PORTYA_LAP_SKIN).map(k=>Object.keys(PORTYA_LAP_SKIN[k]).length);
  /* a szerep-boost: egy kiosztott szerep */
  let F=S.futam;const rk=(ROLE_KEYS_OF[S.style.key]||[])[0];F.szerepek=[rk];
  const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);roleAssign(rk,xi[5]);
  const A=portyaMenetAll();A.kez=["reflektor","szineszkedes","idohuzasunk","viharos","kapuselore","kapitanyszo","oltozo"];A.e=9;
  const v0=roleVal(rk);
  o.felt={idohuzas:portyaMenetErvenyes(1,["idohuzasunk"],0,0),viharos:portyaMenetErvenyes(1,["viharos"],0,0),kapus1:portyaMenetErvenyes(1,["kapuselore"],0,1)};
  portyaMenetAlkalmaz(1,["reflektor","kapitanyszo"],0,0);
  _engMin=10;const v1=roleVal(rk);
  o.szerep={key:rk,v0,v1,boost:portyaSzerepBoost(rk),eron:A.szerepEron&&A.szerepEron[xi[5]]};
  o.atokRendezve=A.kez.indexOf("oltozo")<0;o.e=A.e;
  /* a Színészkedés mindkét ága */
  A.kocka[2]=null;A.dontve[2]=false;
  portyaMenetSzandek(2,0,0);A.jat[2]=["szineszkedes"];A.dontve[2]=true;A.kocka[2]=[true];_engMin=40;
  o.jo={oppLap:portyaMenetKulcs("oppLap"),pont:portyaMenetKulcs("pont")};
  A.kocka[2]=[false];o.rossz={lap:portyaMenetLapMult(),own:Math.round(portyaLapHat("szineszkedes",A.sz[2],false).own*100)/100};
  /* a kéz: legyező, részletnézet, a nem játszható csak megnézhető */
  A.kez=["joker","idohuzasunk","pontrugas","frissito","lescsapda"];A.dontve[3]=false;
  portyaMenetMutat(3,0,0,()=>{});
  const L=document.querySelectorAll("#ptyMenet .ptyLegyezo .ptyKartya");o.kezDb=L.length;o.rot=L[0]&&L[0].style.getPropertyValue("--rot");
  document.querySelectorAll("#ptyMenet [data-ptymlap]")[1].click();   /* Időhúzás: 0:0-nál nem játszható */
  o.tiltKij=!!document.querySelector('#ptyMenet [data-ptymlap="1"].on');o.reszlet=(document.querySelector("#ptyMenet .ptyLapReszlet")||{}).textContent||"";
  document.querySelectorAll("#ptyMenet [data-ptymlap]")[0].click();
  o.kij=!!document.querySelector('#ptyMenet [data-ptymlap="0"].on');
  o.keret=getComputedStyle(document.querySelector("#ptyMenet .ptyKartya")).getPropertyValue("--k1").trim();
  document.getElementById("ptyMenet").remove();
  /* mesterség: a futam vége mesterpontot ad */
  F.allapot="bukas";F.emelet=2;F.stat.bossok=1;portyaKepernyo();
  o.mPont=F.mesterKapott;o.mTar=portyaMester("bombazok").pont;
  portyaKepernyo();o.mEgyszer=portyaMester("bombazok").pont===o.mTar;
  /* vásárlás és csere, aztán új futam */
  const x=portyaMester("bombazok");x.pont=20;portyaMesterIr("bombazok",x);
  portyaMesterVesz("bombazok","atok");portyaMesterVesz("bombazok","energia");portyaMesterVesz("bombazok","kez");portyaMesterVesz("bombazok","erme");
  portyaMesterCsere("bombazok",1,"pontrugas");
  o.mUtana=portyaMester("bombazok");
  portyaUjFutam({osztaly:"bombazok",mag:999});F=S.futam;o.ermeStart=F.erme;
  portyaTervKesz();while(portyaDraftFut()){const L2=S.futam.draft.lapok.map((x,i)=>[x,i]).filter(([x])=>!x.csabito).sort((a,b)=>b[0].r-a[0].r);portyaDraftValaszt(L2[0][1]);}
  const P=portyaPakli(F);o.pakli=P.slice();
  if(F.fazis==="arculat")portyaArculatKihagy();const el=portyaElerheto(F);portyaLep(el[0].sor,el[0].j);
  const A2=portyaMenetAll();o.kez2=A2.kez.length;o.e2=A2.e;
  return o;});
 console.log(JSON.stringify(R));
 ok(R.alapLap>=60&&R.jut>=34,`új lapok: ${R.alapLap} féle lap (fejlesztett nélkül), ${R.jut} a jutalom-készletben`);
 ok(elotte.n==="Letámadás"&&R.bombNev==="Ostromgyűrű"&&R.tikiNev==="Labdavadászat"&&R.bombPlusz==="Ostromgyűrű+"&&/tizenhatost/.test(R.bombFl),"stílusonkénti név és hangulat (karrierben az alapnév)",R);
 ok(R.skinDb.length===8&&R.skinDb.every(n=>n===37),"8 stílus × 37 lap skin",R.skinDb);
 ok(R.szerep.v1!==R.szerep.v0&&R.szerep.boost===1.5&&R.szerep.eron===4,`Szerep a reflektorban: a szerep ereje ${R.szerep.v0} → ${R.szerep.v1}, a gazdája −4 🔋`,R.szerep);
 ok(R.atokRendezve&&R.e===9-1+1,"Kapitányi szó: egy átkot rendez, +1 ⚡",R);
 ok(R.jo.oppLap>2&&R.jo.pont===2,"Színészkedés bejött: több lap nekik, több pontrúgás",R.jo);
 ok(R.rossz.lap>=1.5&&R.rossz.own===.85,"Színészkedés nem jött be: több lapunk, −15% gólesély",R.rossz);
 ok(!R.felt.idohuzas&&R.felt.viharos&&!R.felt.kapus1,"feltételek: Időhúzás csak vezetésnél, Viharos kezdés az 1. menetben, Kapus előre csak a 3.-tól",R.felt);
 ok(R.kezDb===5&&/deg/.test(R.rot),"a kéz legyezőben (dőlt kártyák)",R);
 ok(!R.tiltKij&&/most nem játszható/.test(R.reszlet)&&R.kij,"a nem játszható lap csak megnézhető, a játszható kijelölhető",R);
 ok(!!R.keret,"a kártya a stílus keretszínét kapja",R.keret);
 ok(R.mPont===1+1+0+0&&R.mEgyszer,`stílus-mesterség: a futam végén +${R.mPont} mesterpont, egyszer`,R);
 ok(R.mUtana.perk.atok===1&&R.mUtana.perk.energia===1&&R.mUtana.perk.kez===1&&R.mUtana.csere[1]==="pontrugas","mesterségek és kezdőpakli-csere eltárolva",R.mUtana);
 ok(R.pakli.indexOf("oltozo")<0&&R.pakli[1]==="pontrugas"&&R.ermeStart===40,"az új futam a mesterséggel indul (átok nélkül, cserélt lap, +40 🪙)",R);
 ok(R.kez2===7&&R.e2===6,"+1 lap a kézben, +1 ⚡",R);
 ok(errs.length===0,"nincs oldalhiba"+(errs.length?": "+errs.join(" | "):""));
 await b.close();srv.close();console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");process.exit(hiba?1:0);})();
