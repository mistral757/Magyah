/* 🎥 1.0.13.8.01 — a 3D jelenetek jegyzetei (C csomag)
   Amit mér:
     1. (jmxdtz7q02e7w) az ellenfél szereplői a konkrét ellenfél valódi keretéből jönnek, poszt szerint: a kapusa a
        keret kapusa, a védői védők, egy jelenetben senki nem szerepel kétszer (a hét védős Szólóban sem), az ellenfél
        gólszerzője nem áll be még egyszer; a mi támadó jelenetünkben (gól) is a valódi védők és kapus állnak;
        valódi keret nélküli ellenfélnél a régi (kitalált) szereplők maradnak;
     2. (jmxdtcgq74rjj) a Sebészi passz saját 3D felvezetést kap (sebesz): négyes védősor, a passz a két középső védő
        között vágja ketté a sort, a 3D kirajzolja a vágást (F.szike, a kimenetelben átskálázva);
     3. (jmxdt9njl82ik) gólnál a kapus ~90%-ban a labda felé vetődik (nem éri el vagy lekési), ~10% rossz felé;
     4. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9773);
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

  /* --- 1. a valódi ellenfél --- */
  const t1=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:6060,gyorsKeret:true});const F=S.futam;F.fazis="terkep";ptyKovMeccs();
    const opp=evaEllenfelNev(),L=evaEllKeret(opp)||[];const nevek=new Set(L.map(x=>x.n));const poz=n=>{const x=L.find(y=>y.n===n);return x?x.pos[0]:null;};
    const o={opp,keret:L.length};
    /* a mi gólunk: a kapus és a hét védő (Szóló) */
    const ev={t:"gol",side:"us",p:slots[10].player.n,min:30,seq:3};evaKontextus(ev);
    const kap=evaJatekos(`${opp} kapusa`,"them").n,ved=[1,2,3,4,5,6,7].map(i=>evaJatekos(i===1?`${opp} védője`:`${opp} védője ${i}`,"them").n);
    o.kap=[kap,poz(kap)];o.ved=ved.map(n=>[n,poz(n)]);o.mindValodi=[kap].concat(ved).every(n=>nevek.has(n));
    o.egyedi=new Set(ved).size===7&&ved.indexOf(kap)<0;o.elso4Vedo=ved.slice(0,4).every(n=>["KV","JV","BV"].indexOf(poz(n))>=0);
    o.ujra=evaJatekos(`${opp} védője 3`,"them").n===ved[2];
    /* az ő gólszerzőjük nem áll be még egyszer */
    const cs=L.filter(x=>x.pos[0]==="CS").sort((a,b)=>b.ovr-a.ovr)[0];
    const ev2={t:"golKapott",side:"them",p:cs?cs.n:"X",min:40,seq:5};evaKontextus(ev2);
    const tam=["csatára","játékosa","játékosa 2","rúgója"].map(r=>evaJatekos(`${opp} ${r}`,"them").n);
    o.tam=tam;o.tamEgyedi=new Set(tam).size===4&&tam.indexOf(ev2.p)<0&&tam.every(n=>nevek.has(n));
    /* a 3D szereplők is ezek */
    const c=evaKontextus(ev),R=kamSzereplok(c);o.kamOk=!!(R.kap&&R.kap.fig&&R.v4&&R.v4.fig);
    /* valódi keret nélkül a régi */
    o.kitalalt=evaJatekos("Kitalált FC kapusa","them").n==="Kitalált FC kapusa";
    return o;});
  ok(t1.keret>=11&&t1.mindValodi&&t1.kap[1]==="KP"&&t1.elso4Vedo,"1. a mi támadásunkban is a valódi kapus és a valódi védők állnak (poszt szerint)",t1);
  ok(t1.egyedi&&t1.ujra,"1. egy jeleneten belül senki nem szerepel kétszer (hét védő is), és a kiosztás állandó",{ved:t1.ved,kap:t1.kap});
  ok(t1.tamEgyedi,"1. az ellenfél támadásában a valódi támadók, a gólszerzőjük nem áll be még egyszer",t1.tam);
  ok(t1.kamOk&&t1.kitalalt,"1. a 3D szereplők ebből jönnek; valódi keret nélkül a régi szereplők maradnak",t1);

  /* --- 2. Sebészi passz --- */
  const t2=await p.evaluate(()=>{const ev={t:"gol",side:"us",p:slots[10].player.n,skill:"mf_surgeon",skillP:slots[7].player.n,min:55,seq:11};
    const c=evaKontextus(ev),sk=evaSkillSablon(ev)?EVA_SKILL_SABLON[ev.skill]:"gol";
    const arch=kamArchetipus(sk,ev,c);const F0=kamForgatokonyv(c,ev,sk);const sz0=F0.szike&&Object.assign({},F0.szike);
    const L=kamLabdaUt(F0.labda,.62),v2=kamUt(F0.sz.v2.ut,.62),v3=kamUt(F0.sz.v3.ut,.62);
    const J=kamKimenetel(F0,c,ev,sk);
    return {sk,arch,vedok:["v1","v2","v3","v4"].every(k=>!!F0.sz[k]),sz0,szike:J.szike,
      resben:Math.min(v2[2],v3[2])<L[1]&&L[1]<Math.max(v2[2],v3[2]),skill:J.skill&&J.skill.nev};});
  ok(t2.sk==="skSebesz"&&t2.arch==="sebesz"&&t2.vedok,"2. a Sebészi passz saját 3D felvezetése (négyes védősor)",t2);
  ok(t2.resben&&t2.sz0&&t2.szike&&t2.szike.t1<t2.sz0.t1&&/SEBÉSZI/.test(t2.skill||""),"2. a passz a két középső védő között vágja ketté a sort; a vágás (szike) a kimenetelben is",t2);

  /* --- 3. a kapus a labda felé --- */
  const t3=await p.evaluate(()=>{let n=0,fele=0,rossz=0,kozep=0,rovid=0,kes=0;
    for(let i=0;i<300;i++){const ev={t:"gol",side:"us",p:slots[10].player.n,min:i%90,seq:i};
      const c=evaKontextus(ev),J=kamKimenetel(kamForgatokonyv(c,ev,"gol"),c,ev,"gol");
      if(!J.halo||J.zic)continue;const kap=J.sz.kap.ut;const V=kap[kap.length-1],D=kap[kap.length-2];
      const Yg=J.halo.y;if(Math.abs(Yg)<.8){kozep++;continue;}
      n++;if(Math.sign(V[2])===Math.sign(Yg)){fele++;if(D[0]>J.halo.t+.04)kes++;else rovid++;}else rossz++;}
    return {n,fele,rossz,kozep,arany:fele/Math.max(1,n),rovid,kes};});
  ok(t3.n>100&&t3.arany>=0.84&&t3.arany<=0.96&&t3.rovid>0&&t3.kes>0,"3. gólnál a kapus ~90%-ban a labda felé vetődik (rövid vagy lekési), a többi rossz felé",t3);

  ok(errs.length===0,"4. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
