/* 🎽 1.0.13.11.02 — A MÁSODIK JELENET MIND A 24 SZEREPHEZ
   KIMONDOTT KÉRÉS: „jöhet az összes többi csapatstílus szerep" → a választás: „Második jelenet mindegyikhez".
   Amit mér:
     1. mind a 24 szerepnek van második jelenete (KAM_SZEREP.<szerep>2), a gazda szerepe (r) helyes;
     2. az új helyzetek kiválasztódnak: Fal → szöglet utáni tisztázás, Árok → gólvonal, Kereszttűz → gólpassz, Box-to-box és
        Egyensúly → védekezés, Legolas → gólpassz, Robben → lövés, Stabil kezdés és Agy → kidolgozás, Mérgezett egér →
        letámadás, Mészáros és Peace on you! → a saját lapja, Vezér → egy társ kiállítása, Testőr → az ellenfél lapja;
     3. ahol a mag választ (Nyitó, Befejező, Tálaló, Lát a pályán, Aurafarmer, Irányító, Lesi Puskás, Falka, Szolgáló,
        Örökös), sok eseményből mindkét jelenet előfordul, és ugyanaz az esemény mindig ugyanazt kapja;
     4. mind a 24 második jelenet felépül (forgatókönyv + kimenetel), a jel ikonja és HUD-neve a gazda szerepéé, a
        pályák épek; a Testőr a mi mezünkben (v2) áll;
     5. a 3D lejátszás néhány második jelenettel fut (lap, szöglet, kidolgozás, gólvonal); nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9782);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  const t=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:77,gyorsKeret:true});const F=S.futam;F.fazis="terkep";ptyKovMeccs();
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    const holder=xi[9],masik=xi[8],vedo=xi[2],o={van:{},hely:{},mag:{},stab:true,epit:{},hiba:[]};
    const eredeti=roleOf;
    const ALL=Object.values(ROLE_KEYS_OF).flat();
    ALL.forEach(k=>{const D=KAM_SZEREP[k+"2"];o.van[k]=!!D&&D.r===k;});
    const futtat=(stilus,map,ev,elotte)=>{S.style=Object.assign({},S.style||{},{key:stilus});window.roleOf=k=>map[k]||null;
      _mev={lista:(elotte||[]).concat([ev]),seq:99,anim:true};if(ev.seq==null)ev.seq=50;(elotte||[]).forEach((x,i)=>x.seq=i+1);return evaSzerepFor(ev);};
    const gol=(p,min,pa)=>({t:"gol",side:"us",p,min,sor:`GÓL! ${shortName(p)}${pa?` (${shortName(pa)})`:""}`});
    const helyek={
      fal2:["beton",{fal:vedo},{t:"szoglet",side:"us",p:vedo,alt:"tisztazas",min:30}],arok2:["beton",{arok:vedo},{t:"golvonal",side:"us",p:vedo,min:50}],
      kereszttuz2:["beton",{kereszttuz:masik},gol(holder,30,masik)],b2b2:["villam",{b2b:vedo},{t:"szereles",side:"us",p:vedo,min:30}],
      legolas2:["villam",{legolas:masik},gol(holder,30,masik)],robben2:["villam",{robben:holder},{t:"loves",side:"us",p:holder,alt:"vedve",min:30}],
      stabil2:["tikitaka",{stabil:masik},{t:"kidolgozas",side:"us",p:holder,min:20}],agy2:["harmonia",{agy:masik},{t:"kidolgozas",side:"us",p:holder,min:60}],
      egyensuly2:["harmonia",{egyensuly:vedo},{t:"szereles",side:"us",p:vedo,min:30}],mergezett2:["gegen",{mergezett:holder},{t:"letamadas",side:"us",p:holder,min:30}],
      meszaros2:["panzer",{meszaros:vedo},{t:"sarga",side:"us",p:vedo,min:30}],peace2:["harmonia",{peace:vedo},{t:"piros",side:"us",p:vedo,min:30}],
      vezer2:["panzer",{vezer:masik},{t:"piros",side:"us",p:vedo,min:30}],testor2:["sztar",{testor:masik},{t:"sarga",side:"them",p:"X",min:30}]};
    Object.keys(helyek).forEach(k=>{const [st,map,ev]=helyek[k];o.hely[k]=futtat(st,map,Object.assign({},ev));});
    /* a mag választ */
    const magok={nyito:["bombazok",{nyito:holder},m=>gol(holder,m)],befejezo:["bombazok",{befejezo:holder},m=>gol(holder,61+m%20),[{t:"gol"}]],talalo:["bombazok",{talalo:masik},m=>gol(holder,m,masik)],
      latnok:["tikitaka",{latnok:masik},m=>gol(holder,m,masik)],aura:["tikitaka",{aura:holder},m=>gol(holder,m)],iranyito:["gegen",{iranyito:masik},m=>({t:"letamadas",side:"us",p:holder,min:m})],
      lesipuskas:["gegen",{lesipuskas:holder},m=>gol(holder,m)],falka:["panzer",{falka:vedo},m=>({t:"szereles",side:"us",p:vedo,min:m}),[{t:"piros",side:"us"}]],
      szolgalo:["sztar",{szolgalo:masik},m=>gol(holder,m,masik)],orokos:["sztar",{orokos:holder},m=>gol(holder,m)]};
    Object.keys(magok).forEach(k=>{const [st,map,mk,el]=magok[k];const db={};
      for(let i=1;i<=24;i++){const ev=mk(i);ev.seq=50+i;ev.min=ev.min||i;const r=futtat(st,map,ev,el?el.map(x=>Object.assign({},x)):null);db[r]=(db[r]||0)+1;
        const r2=futtat(st,map,Object.assign({},ev),el?el.map(x=>Object.assign({},x)):null);if(r2!==r)o.stab=false;}
      o.mag[k]=db;});
    /* 4. a felépítés */
    const ev0={gol:k=>gol(holder,30,KAM_SZEREP[k].k==="pa"?masik:null)};
    ALL.forEach(base=>{const k=base+"2";try{const D=KAM_SZEREP[k];
      const ev=helyek[k]?Object.assign({},helyek[k][2]):(D.k==="v1"?{t:"szereles",side:"us",p:vedo,min:30}:D.k==="pa"&&k==="iranyito2"?{t:"letamadas",side:"us",p:holder,min:30}:ev0.gol(k));
      ev.seq=9;const c=evaKontextus(ev);const sk="szr_"+k;const F0=kamForgatokonyv(c,ev,sk);const J=kamKimenetel(F0,c,ev,sk);
      const R=J.szerep;const nan=Object.values(J.sz).some(s=>s.ut.some(pt=>pt.some(x=>typeof x==="number"&&!isFinite(x))))||J.labda.some(pt=>pt.some(x=>!isFinite(x)));
      o.epit[k]={arch:F0.arch,ok:!!R&&!!J.sz[R.k]&&R.ic===ROLE_DEFS[base].ic&&J.skill&&J.skill.nev===(ROLE_DEFS[base].ic+" "+ROLE_DEFS[base].n).toUpperCase(),nan,kim:J.kim};
      if(k==="testor2"){const Rs=kamSzereplok(c);o.testorKit=Rs.v2.kit===c.vedoKit&&c.vedoKit!==c.loKit;}}catch(er){o.hiba.push(k+": "+String(er).slice(0,160));}});
    window.roleOf=eredeti;return o;});
  const V=Object.keys(t.van);
  ok(V.length===24&&V.every(k=>t.van[k]),"1. mind a 24 szerepnek van második jelenete",V.filter(k=>!t.van[k]));
  const H=Object.keys(t.hely);
  ok(H.length===14&&H.every(k=>t.hely[k]===k),"2. az új helyzetek a második jelenetet kapják (14 szerep)",H.filter(k=>t.hely[k]!==k).map(k=>[k,t.hely[k]]));
  const M=Object.keys(t.mag);
  ok(M.length===10&&M.every(k=>(t.mag[k][k]||0)>=3&&(t.mag[k][k+"2"]||0)>=3)&&t.stab,"3. ahol a mag választ, mindkét jelenet előfordul (10 szerep), és ugyanaz az esemény mindig ugyanazt kapja",t.mag);
  const E=Object.keys(t.epit);
  ok(t.hiba.length===0&&E.length===24&&E.every(k=>t.epit[k].arch==="szr_"+k&&t.epit[k].ok&&!t.epit[k].nan)&&t.testorKit,"4. mind a 24 második jelenet felépül, a gazda szerepének jelével és nevével; a Testőr a mi mezünkben",
    {hiba:t.hiba,rossz:E.filter(k=>!(t.epit[k].arch==="szr_"+k&&t.epit[k].ok&&!t.epit[k].nan)).map(k=>[k,t.epit[k]]),testor:t.testorKit,kim:[...new Set(E.map(k=>t.epit[k].kim))]});

  const t5=await p.evaluate(async()=>{const out=[];const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    const cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:300px;height:300px";document.body.appendChild(cv);
    for(const [k,ev] of [["meszaros2",{t:"sarga",side:"us",p:xi[2],min:30}],["fal2",{t:"szoglet",side:"us",p:xi[2],alt:"tisztazas",min:30}],["stabil2",{t:"kidolgozas",side:"us",p:xi[9],min:20}],["arok2",{t:"golvonal",side:"us",p:xi[2],min:40}]]){
      ev.seq=3;const c=evaKontextus(ev);_kamNaplo.length=0;
      await new Promise(res=>{const h=kamFelvetel(cv,c,ev,"elo",()=>res(),{sk:"szr_"+k,teljes:true});setTimeout(()=>{try{h.stop();}catch(e){}res();},1400);});
      out.push([k,_kamNaplo.slice()]);}
    cv.remove();return out;});
  ok(t5.every(([k,n])=>n.indexOf("elo:szr_"+k)>=0),"5. a 3D lejátszás a második jelenetekkel fut (lap, szöglet, kidolgozás, gólvonal)",t5);
  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
