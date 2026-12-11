/* 👑 1.0.13.13.00 — PORTYA P4: BOSS-EREKLYÉK HÁTRÁNNYAL, HŐFOK A PAKLIBAN, A LAPOK 3D JELENETE
   KIMONDOTT KÉRÉS: „Akkor most p2-p4 is kész, vagy még nem? Ha nem akkor nyomasd." (a terv P4-e:
   docs/portya-pakli-1-0-13-12-00.md)
   Amit mér:
     1. az emelet végén (az 1. és a 2. boss után) 3 boss-ereklye, determinisztikusan; egy választható vagy kihagyható,
        emeletenként egyszer; a választott a térképen látszik;
     2. mindegyik hatása és ára: Energiaital (6 ⚡, de +6 fáradás) · Taktikai tábla (7 lap, de nincs lap-jutalom) ·
        Vasfegyelem (az átok nem ront, de +30% Fejlesztőközpont) · Főszponzor (×1,5 érme, de Öltözői feszültség a kézben) ·
        Sztáredző (+2 a kezdőknek, de −2 Hit-plafon) · Szerencsepatkó (+20 pont 🎲, de a vereség két átok);
     3. Hőfok: 1-től Csalódottság a kezdőpakliban, 3-tól több csel, 5-től 4 ⚡, 7-től +4 fáradás, 9-től 2 lap a jutalomban;
        a Hőfok-választó leírja;
     4. a lapok 3D jelenete: a menetben kijátszott, illő lap a saját gólnál (a gólok fele, determinisztikusan) a lap
        mozdulatát kéri (lap_hosszu → nagylabda; a 🎲-lap csak ha bejött), a HUD-on a lap neve; a lejátszó a lap jelenetét
        kéri; a 3D lejátszás fut; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9786);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.PTY_TLAP_KEZI=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  const t=await p.evaluate(()=>{const o={};portyaUjFutam({osztaly:"bombazok",mag:808,gyorsKeret:true,hofok:0});const F=S.futam;
    /* 1. az emelet vége */
    const N=ptyBosshoz();portyaEredmeny(3,0);o.fazis=F.fazis;
    o.aj=portyaBossErAjanlat(F);o.ajUjra=JSON.stringify(portyaBossErAjanlat(F))===JSON.stringify(o.aj);portyaKepernyo();
    o.gombok=document.querySelectorAll("#portyaBody [data-ptybosser]").length;
    const k=o.aj[0];document.querySelector(`#portyaBody [data-ptybosser="${k}"]`).click();
    o.valasztott=F.bossEr.slice();o.masodszor=(portyaBossErValaszt(o.aj[1]),F.bossEr.length);o.nincsTobb=!document.querySelector("#portyaBody [data-ptybosser]");
    portyaUjEmelet();portyaKepernyo();o.sav=!!document.querySelector("#portyaBody .ptyBossErSav");
    /* 2. a hatások — közvetlenül */
    const set=L=>{F.bossEr=L;_ptyMenet={tag:null};};
    ptyKovMeccs();
    set([]);const A0=portyaMenetAll();o.alap=[A0.e,A0.kez.length];
    set(["energia"]);o.energia=portyaMenetAll().e;
    set(["tabla"]);o.tabla=[portyaMenetAll().kez.length,portyaJutalomAjanlat(F,{id:"zz",t:"meccs"}).tlap];
    set(["szponzor"]);o.szponzor=[portyaMenetAll().kez.filter(x=>x==="oltozo").length>A0.kez.filter(x=>x==="oltozo").length,portyaErmeSzorzo()];
    set(["vasfegyelem"]);const A1=portyaMenetAll();A1.sz[1]="tapogat";A1.atokM[1]=["oltozo"];o.vas=[portyaMenetMul("own",10,0,0),portyaFejlAr(F,"csapat")];
    set([]);const A2=portyaMenetAll();A2.sz[1]="tapogat";A2.atokM[1]=["oltozo"];o.vasNelkul=[Math.round(portyaMenetMul("own",10,0,0)*100)/100,portyaFejlAr(F,"csapat")];
    set(["patko"]);o.patko=[portyaKockaP("hosszu"),portyaKockaP("biroi")];
    const P0=portyaPakli(F).length;F.fazis="meccs";portyaEredmeny(0,2);o.patkoAtok=portyaPakli(F).length-P0;
    /* energia fáradás */
    set(["energia"]);ptyKovMeccs();const sl=slots.find(x=>x&&x.player);F.eron={};portyaEredmeny(1,0);o.enFarad=100-portyaEron(sl.player.n);
    if(F.fazis==="jutalom")portyaJutalomValaszt(-1);
    /* sztáredző */
    const F2=F;F2.bossErVolt=null;F2.fazis="emeletVege";F2.bossEr=[];const hm=F2.hitMax,r0=portyaR(slots.find(x=>x&&x.player).player);
    const AJ=portyaBossErAjanlat(F2);o.sztarVan=AJ.indexOf("sztaredzo")>=0;
    if(o.sztarVan){portyaBossErValaszt("sztaredzo");o.sztar=[F2.hitMax-hm,portyaR(slots.find(x=>x&&x.player).player)-r0];}
    return o;});
  ok(t.fazis==="emeletVege"&&t.aj.length===3&&new Set(t.aj).size===3&&t.ajUjra&&t.gombok===4,"1. az emelet végén 3 boss-ereklye (és a kihagyás), determinisztikusan",t);
  ok(t.valasztott.length===1&&t.masodszor===1&&t.nincsTobb&&t.sav,"1. egy választható, emeletenként egyszer; a térképen látszik",t);
  ok(t.energia===t.alap[0]+1&&t.tabla[0]===t.alap[1]+1&&t.tabla[1]===null&&t.szponzor[0]&&t.szponzor[1]===1.5,"2. Energiaital +1 ⚡ · Taktikai tábla +1 lap, de nincs lap-jutalom · Főszponzor ×1,5 érme, de átok a kézben",t);
  ok(t.vas[0]===1&&t.vasNelkul[0]===0.92&&t.vas[1]===Math.round(t.vasNelkul[1]*1.3)&&Math.abs(t.patko[0]-0.55)<1e-9&&Math.abs(t.patko[1]-0.7)<1e-9&&t.patkoAtok===2,"2. Vasfegyelem (az átok nem ront, +30% ár) · Szerencsepatkó (+20 pont, a vereség két átok)",t);
  ok(t.enFarad===16&&(!t.sztarVan||(t.sztar[0]===-2&&t.sztar[1]===2)),"2. az Energiaital ára: +6 fáradás; a Sztáredző +2 a kezdőknek, −2 Hit-plafon",t);

  /* 3. Hőfok */
  const t3=await p.evaluate(()=>{const o={};const H=h=>{portyaUjFutam({osztaly:"beton",mag:31,gyorsKeret:true,hofok:h});return S.futam;};
    let F=H(0);o.p0=portyaPakli(F).filter(x=>x==="csalodott").length;ptyKovMeccs();_ptyMenet={tag:null};o.e0=portyaMenetAll().e;
    let v0=0;for(let i=0;i<300;i++)if(portyaSzandekHuz({id:"h"+i,t:"meccs"},1,0,0).valt)v0++;o.v0=v0;o.j0=portyaLapAjanlat(F,{id:"j",t:"meccs"}).length;
    F=H(9);o.p9=portyaPakli(F).filter(x=>x==="csalodott").length;ptyKovMeccs();_ptyMenet={tag:null};o.e9=portyaMenetAll().e;
    let v9=0;for(let i=0;i<300;i++)if(portyaSzandekHuz({id:"h"+i,t:"meccs"},1,0,0).valt)v9++;o.v9=v9;o.j9=portyaLapAjanlat(F,{id:"j",t:"meccs"}).length;
    const sl=slots.find(x=>x&&x.player);F.eron={};portyaEredmeny(1,0);o.f9=100-portyaEron(sl.player.n);
    try{localStorage.setItem(PORTYA_HOFOK_KEY,"9");}catch(e){}o.ui=portyaHofokHtml();
    return o;});
  ok(t3.p0===0&&t3.p9===1&&t3.e0===5&&t3.e9===4&&t3.v9>t3.v0+20&&t3.j0===3&&t3.j9===2&&t3.f9===14&&/a pakliban: 1-től/.test(t3.ui),"3. Hőfok: Csalódottság, több csel, 4 ⚡, +4 fáradás, 2 lapos jutalom; a választó leírja",t3);

  /* 4. 3D */
  const t4=await p.evaluate(async()=>{const o={};portyaUjFutam({osztaly:"bombazok",mag:44,gyorsKeret:true,hofok:0});ptyKovMeccs();
    _ptyMenet={tag:null};const A=portyaMenetAll();A.kez=["hosszu","szelso","busz"];A.e=5;
    portyaMenetAlkalmaz(1,["szelso"],0,0);
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    let van=0,nincs=0,kulonb=0;const evk=[];
    for(let i=0;i<40;i++){const ev={t:"gol",side:"us",p:xi[9],min:5+(i%25),seq:i+1};const r=portyaLapJelenet(ev);if(r)van++;else nincs++;if(r!==portyaLapJelenet(Object.assign({},ev)))kulonb++;if(r&&evk.length<1)evk.push(ev);}
    o.arany=[van,nincs,kulonb];
    o.masik=portyaLapJelenet({t:"gol",side:"us",p:xi[9],min:50,seq:3});   /* a 2. menetben nincs lap */
    o.ellen=portyaLapJelenet({t:"gol",side:"them",p:"X",min:10,seq:3});
    o.tizi=portyaLapJelenet({t:"gol",side:"us",p:xi[9],min:10,seq:3,alt:"tizenegyes"});
    /* 🎲 csak ha bejött */
    _ptyMenet={tag:null};const B=portyaMenetAll();B.kez=["hosszu"];B.e=5;portyaMenetAlkalmaz(1,["hosszu"],0,0);B.kocka[1]=[false];
    let kv=0;for(let i=0;i<20;i++)if(portyaLapJelenet({t:"gol",side:"us",p:xi[9],min:10,seq:100+i}))kv++;o.kockaRossz=kv;
    B.kocka[1]=[true];kv=0;for(let i=0;i<20;i++)if(portyaLapJelenet({t:"gol",side:"us",p:xi[9],min:10,seq:100+i}))kv++;o.kockaJo=kv;
    const ev=Object.assign({},evk[0]||{t:"gol",side:"us",p:xi[9],min:10,seq:1});const c=evaKontextus(ev);
    o.arch=[kamArchetipus("lap_hosszu",ev,c),kamArchetipus("lap_szelso+",ev,c),kamArchetipus("lap_csapda",ev,c)];
    const F0=kamForgatokonyv(c,ev,"lap_hosszu");const J=kamKimenetel(F0,c,ev,"lap_hosszu");o.hud=J.skill&&J.skill.nev;o.kim=J.kim;
    const cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:300px;height:300px";document.body.appendChild(cv);_kamNaplo.length=0;
    await new Promise(res=>{const h=kamFelvetel(cv,c,ev,"elo",()=>res(),{sk:"lap_szelso",teljes:true});setTimeout(()=>{try{h.stop();}catch(e){}res();},1400);});
    o.naplo=_kamNaplo.slice();cv.remove();return o;});
  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  ok(t4.arany[0]>=10&&t4.arany[1]>=10&&t4.arany[2]===0&&t4.masik===null&&t4.ellen===null&&t4.tizi===null,"4. a kijátszott lap a saját gólok felénél kéri a jelenetét (determinisztikusan); más menetben, ellenfélnél, tizenegyesnél nem",t4);
  ok(t4.kockaRossz===0&&t4.kockaJo>=5,"4. a 🎲-lap jelenete csak, ha bejött",t4);
  ok(t4.arch.join()==="nagylabda,beadas,kontra"&&/HOSSZÚ LABDA|TÁVOLSÁGI LÖVÉS|DARU-LABDA|VILLÁMGYORS INDÍTÁS|VÁRATLAN AKKORD|UGRÁS A PRÉDÁRA|ÍJ ÉS NYÍL|NEHÉZTÜZÉRSÉG|SHOWTIME/.test(t4.hud||"")   /* 1.0.13.18.00 — a lap neve a stílusé */&&t4.kim==="gol"&&t4.naplo.indexOf("elo:beadas")>=0,"4. a lap mozdulata (archetípus), a HUD-on a lap neve, a 3D lejátszás fut",t4);
  ok(/const lid=portyaLapJelenet\(ev\);if\(lid\)\{_szrSk="lap_"\+lid/.test(src),"4. a lejátszó a lap jelenetét kéri (a skill és a szerep után)");
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
