/* 🎽 1.0.13.11.00 — A CSAPATSTÍLUS-SZEREPEK 3D JELENETEI
   KIMONDOTT KÉRÉS (🐞 jegyzet jmxehwcp27bfh): „Kezdjük el szépen kidolgozni a csapatstílus szerepeket illő animációkat.
   Egyelőre mindegyikhez egyet. Nem feltétlenül csak gól-animációk játszanak ugyebár."
   Amit mér:
     1. mind a 24 szerep (8 stílus × 3) kiválasztható a saját helyzetében (evaSzerepFor): gól (a gólszerző / a gólpasszadó,
        a szerep feltételeivel), védekezés (a mi védőnk), letámadás (az Irányító a pályán); a feltétel nélkül nem jön
        (Nyitó a 2. gólnál, Befejező 30. percben, Peace on you! kapott gól nélkül);
     2. mind a 24-nek saját 3D felvezetése van (KAM_FORGATO.szr_*): a forgatókönyv és a kimenetel felépül, a szerep jele
        (ikon, szín, effekt, a gazda szereplője) és a HUD-név („🔓 NYITÓ") megvan, a pályák számértékei épek;
     3. a 3D lejátszás (kamFelvetel) a szerep-jelenettel hiba nélkül fut (minden effekt-fajta: kör, csík, ív, fal);
     4. a lejátszó a szerep jelenetét kéri (evaKov: _szrSk), a skill-jelenet elsőbbséget élvez; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9780);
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
    const holder=xi[9],masik=xi[8],vedo=xi[2];
    const o={kiv:{},nem:{},jel:{},hiba:[]};
    const eredeti=roleOf;
    const futtat=(stilus,map,ev,elotte)=>{S.style=Object.assign({},S.style||{},{key:stilus});window.roleOf=k=>map[k]||null;
      _mev={lista:(elotte||[]).concat([ev]),seq:99,anim:true};ev.seq=50;(elotte||[]).forEach((x,i)=>x.seq=i+1);
      const r=evaSzerepFor(ev);return r;};
    const gol=(p,min,pa,extra)=>Object.assign({t:"gol",side:"us",p,min,sor:`GÓL! ${shortName(p)}${pa?` (${shortName(pa)})`:""}`},extra||{});
    const gk=n=>Array.from({length:n},()=>({t:"gol",side:"us"})),gk2=n=>Array.from({length:n},()=>({t:"golKapott",side:"them"}));
    const esetek={
      nyito:["bombazok",{nyito:holder},gol(holder,20)],befejezo:["bombazok",{befejezo:holder},gol(holder,70),gk(1)],talalo:["bombazok",{talalo:masik},gol(holder,30,masik)],
      fal:["beton",{fal:vedo},{t:"blokk",side:"us",p:vedo,min:80}],arok:["beton",{arok:vedo},{t:"szereles",side:"us",p:vedo,min:10}],kereszttuz:["beton",{kereszttuz:vedo},{t:"szereles",side:"us",p:vedo,min:40}],
      b2b:["villam",{b2b:masik},gol(holder,30,masik)],legolas:["villam",{legolas:holder},gol(holder,30)],robben:["villam",{robben:holder},gol(holder,30)],
      stabil:["tikitaka",{stabil:masik},gol(holder,20,masik)],latnok:["tikitaka",{latnok:masik},gol(holder,60,masik)],aura:["tikitaka",{aura:holder},gol(holder,50)],
      peace:["harmonia",{peace:holder},gol(holder,50),gk2(1)],egyensuly:["harmonia",{egyensuly:holder},gol(holder,50)],agy:["harmonia",{agy:masik},gol(holder,50,masik)],
      iranyito:["gegen",{iranyito:masik},{t:"letamadas",side:"us",p:holder,min:30}],lesipuskas:["gegen",{lesipuskas:holder},gol(holder,30)],mergezett:["gegen",{mergezett:vedo},{t:"szereles",side:"us",p:vedo,min:30}],
      meszaros:["panzer",{meszaros:vedo},{t:"szereles",side:"us",p:vedo,min:30}],vezer:["panzer",{vezer:vedo},{t:"blokk",side:"us",p:vedo,min:60},[{t:"piros",side:"us"}]],falka:["panzer",{falka:vedo},{t:"szereles",side:"us",p:vedo,min:60},[{t:"piros",side:"us"}]],
      szolgalo:["sztar",{szolgalo:masik},gol(holder,30,masik)],testor:["sztar",{testor:vedo},{t:"blokk",side:"us",p:vedo,min:30}],orokos:["sztar",{orokos:holder},gol(holder,30)]};
    Object.keys(esetek).forEach(k=>{const [st,map,ev,el]=esetek[k];o.kiv[k]=futtat(st,map,ev,el);});
    /* feltétel nélkül nem */
    o.nem.nyito2=futtat("bombazok",{nyito:holder},gol(holder,40),gk(1));
    o.nem.befejezo30=futtat("bombazok",{befejezo:holder},gol(holder,30),gk(1));
    o.nem.peace0=futtat("harmonia",{peace:holder},gol(holder,50));
    o.nem.idegen=futtat("bombazok",{nyito:masik},gol(holder,10));
    /* 2. a forgatókönyvek és a kimenetel */
    Object.keys(esetek).forEach(k=>{try{const [st,map,ev]=esetek[k];S.style=Object.assign({},S.style||{},{key:st});window.roleOf=x=>map[x]||null;
      const e=Object.assign({},ev,{seq:7});const c=evaKontextus(e);const sk="szr_"+k;
      const arch=kamArchetipus(sk,e,c);const F0=kamForgatokonyv(c,e,sk);const J=kamKimenetel(F0,c,e,sk);
      const R=J.szerep,ok2=!!R&&!!J.sz[R.k]&&R.ic===ROLE_DEFS[k].ic&&!!R.szin&&J.skill&&J.skill.nev===(ROLE_DEFS[k].ic+" "+ROLE_DEFS[k].n).toUpperCase();
      const nan=Object.values(J.sz).some(s=>s.ut.some(pt=>pt.some(x=>typeof x==="number"&&!isFinite(x))))||J.labda.some(pt=>pt.some(x=>!isFinite(x)));
      o.jel[k]={arch,ok:ok2,fx:R&&R.fx,k:R&&R.k,nan,kim:J.kim};}catch(er){o.hiba.push(k+": "+String(er).slice(0,160));}});
    o.mag={};Object.keys(KAM_SZEREP).forEach(k=>{if(KAM_SZEREP[k].mag)o.mag[KAM_SZEREP[k].r]=1;});
    window.roleOf=eredeti;return o;});
  const K=Object.keys(t.kiv);const KAM2=t.mag;
  ok(K.length===24&&K.every(k=>t.kiv[k]===k||(t.kiv[k]===k+"2"&&KAM2[k])),   /* 1.0.13.11.02: ahol a mag választ, a második jelenet is jöhet */
    "1. mind a 24 szerep a saját helyzetében kiválasztódik",K.filter(k=>t.kiv[k]!==k).map(k=>[k,t.kiv[k]]));
  ok(Object.values(t.nem).every(x=>x===null),"1. a feltétel nélkül nem jön (Nyitó a 2. gólnál, Befejező a 30. percben, Peace kapott gól nélkül, nem a gazda)",t.nem);
  const J=Object.keys(t.jel);
  ok(t.hiba.length===0&&J.length===24&&J.every(k=>t.jel[k].arch==="szr_"+k&&t.jel[k].ok&&!t.jel[k].nan),"2. mind a 24-nek saját 3D felvezetése, a szerep jelével és HUD-nevével; a pályák épek",{hiba:t.hiba,rossz:J.filter(k=>!(t.jel[k].arch==="szr_"+k&&t.jel[k].ok&&!t.jel[k].nan)).map(k=>[k,t.jel[k]])});
  const fxek=new Set(J.map(k=>t.jel[k].fx));
  ok(["kor","csik","iv","fal"].every(x=>fxek.has(x))&&new Set(J.map(k=>t.jel[k].kim)).size>=3,"2. négyféle effekt (kör, csík, ív, fal), többféle kimenetel (gól, blokk, szerelés, labdaszerzés)",{fx:[...fxek],kim:[...new Set(J.map(k=>t.jel[k].kim))]});

  /* --- 3. a 3D lejátszás --- */
  const t3=await p.evaluate(async()=>{const out=[];
    const cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:360px;height:360px;z-index:9999";document.body.appendChild(cv);
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    for(const [k,ev] of [["nyito",{t:"gol",side:"us",p:xi[9],min:20}],["robben",{t:"gol",side:"us",p:xi[9],min:20}],["talalo",{t:"gol",side:"us",p:xi[9],min:20}],["fal",{t:"blokk",side:"us",p:xi[2],min:80}]]){
      ev.seq=3;const c=evaKontextus(ev);_kamNaplo.length=0;
      await new Promise(res=>{const h=kamFelvetel(cv,c,ev,"elo",()=>res(),{sk:"szr_"+k,teljes:true});setTimeout(()=>{try{h.stop();}catch(e){}res();},1600);});
      out.push([k,_kamNaplo.slice()]);}
    cv.remove();return out;});
  ok(t3.every(([k,n])=>n.indexOf("elo:szr_"+k)>=0),"3. a 3D lejátszás a szerep-jelenettel fut (kör, csík, ív, fal)",t3);

  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  ok(/if\(!ev\.skill&&kamBe\(\)&&kamAktiv\(ev\)\)\{const z=evaSzerepFor\(ev\)/.test(src)&&/\{sk:_szrSk\|\|sk,teljes:true\}/.test(src),"4. a lejátszó a szerep jelenetét kéri; a skill-jelenet elsőbbséget élvez");
  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
