/* 🃏 1.0.13.3.05 — PORTYA: az új draft (valódi lapok szintekkel, skillek, kémia, újrakeverés, lapfordítás)
   KIMONDOTT KÉRÉS (🐞 jmxd0k1ks38i7): „nagyon gagyi élmény így, hogy full ismeretlen játékosok vannak. Fun-abb lenne, ha
     közepesen jó és nagyon jó és legendás játékosok között menne a draftnál a húzás. De az valahogy sokkal izgalmasabb
     kellene legyen. A draft halál unalmas jelenleg."
   KIMONDOTT KÉRÉS (🐞 jmxd0nby9lcdt): „A skillek is a portya elején már meg kellene jelenjenek valahogy, kémiák"
   Amit mér:
     1. körönként 3 lap + az Ikon; a lapok az adatbázis valódi játékosai (CAREER_PLAYERS), a kör posztjára, a legjobb
        idényük klubjával és idényével; a szint a legjobb idény szerint (Ezüst ≤ 80 · Arany 81–87 · Legendás 88+, az Ikon
        88+); a Portya-Rating = a legjobb idény valódi Ratingje (1.0.13.5.02-től; eddig × 0,9 − 3); a legendás és az Ikon mindig skillel jön, a skill a posztnak való;
     2. az eloszlás (sok kör, nem kedvelt poszt): ~60% Ezüst, ~30% Arany, ~10% Legendás; a garancia: 4 legendás nélküli
        kör után a következőben biztosan van;
     3. a választás: a játékos Ratingje a lapé, a skillje a skill-tárba kerül;
     4. a kémia: azonos klub és idény 3 (Xavi–Messi, Puskás–Di Stéfano), azonos klub más idényben 2, azonos nemzet 1;
        játékosonként legfeljebb 3; a lap előre jelzett kémiája = a választás utáni növekmény; a motor-szorzó a kémia
        szerint (+10% / −6% teljesnél);
     5. az újrakeverés: 2 alkalom, új lapok, a 3. tiltott; újratöltés után ugyanazok a lapok;
     6. a felület: a lapok egymás után fordulnak fel (késleltetés), a pályán a mostani poszt kiemelve, kémia-sáv;
     7. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9746);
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
  await p.addInitScript(()=>{window.HANG_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","ismerem");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());
  await p.waitForLoadState("load");await p.waitForTimeout(2500);

  /* --- 1. a lapok --- */
  const l=await p.evaluate(()=>{portyaUjFutam({osztaly:"bombazok",mag:777});portyaTervKesz();
    const F=S.futam,o={rossz:[],korok:0};
    for(let kor=0;kor<F.draft.korok.length;kor++){const K=F.draft.korok[kor];F.draft.kor=kor;const L=portyaLapok(F,kor);o.korok++;
      if(L.length!==4||L.filter(x=>x.csabito).length!==1||!L[3].csabito)o.rossz.push([kor,"db"]);
      L.forEach(x=>{const ref=CAREER_REF_BY_NAME[x.n];
        if(!ref||ref.refOvr!==(x.felerositett?x.refEredeti:x.ref))o.rossz.push([kor,x.n,"nem valódi / ref"]);   /* 👑 1.0.13.16.01 — a felerősített Ikon eredetije */
        if(x.csabito&&x.ref<91)o.rossz.push([kor,x.n,"ikon 91 alatt"]);
        if(x.r!==Math.round(x.ref))   /* 1.0.13.5.02-től a valódi Rating (eddig ×0,9 − 3) */o.rossz.push([kor,x.n,"r"]);
        const sz=x.ref>=88?"L":x.ref>=81?"A":"E";if(!x.csabito&&x.sz!==(x.ref>=92?"I":sz)&&!(x.sz==="I"))o.rossz.push([kor,x.n,"szint"]);
        if(x.csabito&&x.ref<85)o.rossz.push([kor,x.n,"ikon gyenge"]);
        if(K.t==="xi"&&x.pos!==K.pos&&!(ref&&ref.pos.indexOf(K.pos)>=0))o.rossz.push([kor,x.n,"poszt",x.pos,K.pos]);
        if(!x.klub||!x.szezon)o.rossz.push([kor,x.n,"eredet"]);
        if((x.ref>=88||x.csabito)&&!x.skill)o.rossz.push([kor,x.n,"skill hiányzik"]);
        if(x.skill){const sk=portyaSkillById(x.skill);if(!sk||!(sk.anyCat||sk.cat===portyaRoleCat(x.pos)))o.rossz.push([kor,x.n,"skill poszt"]);}});}
    F.draft.kor=0;return o;});
  ok(l.korok===14&&l.rossz.length===0,"1. 14 kör: 3 lap + Ikon, valódi játékosok a posztra, eredettel, szint és Rating a legjobb idényből, a legendás skillel",l.rossz.slice(0,5));

  /* --- 2. az eloszlás és a garancia --- */
  const d=await p.evaluate(()=>{const c={E:0,A:0,L:0};let max=0;
    for(let m=0;m<60;m++){portyaUjFutam({osztaly:"beton",mag:5000+m});portyaTervKesz();const F=S.futam;let sor=0;
      while(portyaDraftFut()){const K=F.draft.korok[F.draft.kor],L=F.draft.lapok;
        const kedv=K.t==="xi"&&PORTYA_OSZTALY.beton.poszt.indexOf(K.pos)>=0;
        const vanL=L.some(x=>!x.csabito&&x.sz==="L");
        if(!kedv&&K.t==="xi"&&!(F.draft.legNelkul>=4))L.filter(x=>!x.csabito).forEach(x=>c[x.sz]=(c[x.sz]||0)+1);
        sor=vanL?0:sor+1;max=Math.max(max,sor);
        portyaDraftValaszt(L.findIndex(x=>!x.csabito));}}
    const n=c.E+c.A+c.L;return {E:Math.round(c.E/n*100),A:Math.round(c.A/n*100),L:Math.round(c.L/n*100),n,max};});
  ok(Math.abs(d.E-60)<=8&&Math.abs(d.A-30)<=8&&Math.abs(d.L-10)<=5,"2. az eloszlás ~60 / 30 / 10% (nem kedvelt poszton)",d);
  ok(d.max<=4,"2. legfeljebb 4 kör telik el legendás lap nélkül",d.max);

  /* --- 3. a választás --- */
  const v=await p.evaluate(()=>{portyaUjFutam({osztaly:"villam",mag:4242});portyaTervKesz();const F=S.futam;
    const L=F.draft.lapok,j=L.findIndex(x=>!x.csabito&&x.skill)>=0?L.findIndex(x=>!x.csabito&&x.skill):L.findIndex(x=>x.skill);
    const lap=L[j],K=F.draft.korok[0];portyaDraftValaszt(j);const sl=slots[K.i];
    return {r:lap.r,ovr:sl.player.ovr,n:lap.n,be:sl.player.n,skill:lap.skill,van:(S.skills[lap.n]||[]).some(x=>x.skill&&x.skill.id===lap.skill),csab:!!lap.csabito,hit:F.hit};});
  ok(v.be===v.n&&v.ovr===v.r&&v.van,"3. a választott játékos a helyén, a lap Ratingjével és skilljével",v);

  /* --- 4. a kémia --- */
  const k=await p.evaluate(()=>{const o={};
    const keres=re=>CAREER_PLAYERS.find(p=>re.test(p.n)&&careerPool[p.n]);
    const X=keres(/^Xavi$/),M=keres(/^Lionel Messi$/),P=keres(/^Puskás Ferenc$/),D=keres(/^Alfredo Di Stéfano$/);
    o.xm=X&&M?portyaKapocs(X.n,M.n):null;o.pd=P&&D?portyaKapocs(P.n,D.n):null;
    /* azonos klub, más idény; azonos nemzet, más klub */
    const E=n=>portyaEredet(n);
    const L=CAREER_PLAYERS.filter(p=>careerPool[p.n]&&E(p.n));
    let klub=null,nemzet=null;
    for(let i=0;i<L.length&&(!klub||!nemzet);i++)for(let j=i+1;j<Math.min(L.length,i+400);j++){const a=L[i],b2=L[j],A=E(a.n),B=E(b2.n);
      if(!klub&&A.club===B.club&&A.season!==B.season)klub=[a.n,b2.n];
      if(!nemzet&&A.club!==B.club&&portyaNat(a.n)&&portyaNat(a.n)===portyaNat(b2.n))nemzet=[a.n,b2.n];}
    o.klub=klub&&portyaKapocs(...klub);o.nemzet=nemzet&&portyaKapocs(...nemzet);
    const K3=portyaKemia([X.n,M.n,keres(/^Gerard Piqué$/)?keres(/^Gerard Piqué$/).n:X.n,"x","y"]);o.cap=Object.values(K3.egyeni).every(x=>x<=3);
    /* előrejelzés vs. növekmény a draftban */
    portyaUjFutam({osztaly:"bombazok",mag:91});portyaTervKesz();const F=S.futam;const el=[];
    for(let r=0;r<8;r++){const L2=F.draft.lapok;let j=0,best=-1;L2.forEach((x,i)=>{if(x.csabito)return;const kk=portyaLapKemia(F,x);if(kk>best){best=kk;j=i;}});
      const elott=portyaKemia().ossz;const jos=portyaLapKemia(F,L2[j]);portyaDraftValaszt(j);el.push([jos,portyaKemia().ossz-elott]);}
    o.elore=el.every(x=>x[0]===x[1]);o.el=el;
    _ptyKemCache={k:null,pct:0};const pc=portyaKemia().pct;o.mul=[portyaKemiaMul("own"),portyaKemiaMul("opp"),1+0.1*pc,1-0.06*pc];
    return o;});
  ok(k.xm===3&&k.pd===3,"4. azonos klub és idény = 3 (Xavi–Messi, Puskás–Di Stéfano)",{xm:k.xm,pd:k.pd});
  ok(k.klub===2&&k.nemzet===1&&k.cap,"4. azonos klub más idényben = 2, azonos nemzet = 1, játékosonként legfeljebb 3",k);
  ok(k.elore&&Math.abs(k.mul[0]-k.mul[2])<1e-9&&Math.abs(k.mul[1]-k.mul[3])<1e-9,"4. a lap előre jelzett kémiája = a növekmény; a motor-szorzó a kémia szerint",k);

  /* --- 5–6. újrakeverés, újratöltés, felület --- */
  await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:31});portyaTervKesz();portyaDraftValaszt(0);portyaDraftValaszt(0);portyaKepernyo();});
  await p.waitForTimeout(1500);
  const u=await p.evaluate(()=>{_ptyLapSig=null;portyaKepernyo();   /* 1.0.13.7.01: egy már felfordított lapsor másodszor nem fordul — itt egy friss kiosztást nézünk */
    const F=S.futam,o={};const nev=()=>F.draft.lapok.map(x=>x.n).join("|");
    const L=[...document.querySelectorAll("#portyaBody .ptyLap.kartya")];o.kesl=L.map(x=>parseFloat(x.style.animationDelay));
    o.anim=getComputedStyle(L[0]).animationName;
    o.kiemelt=!!document.querySelector("#portyaBody .ptyPalya .ptyPJ.most");o.kemSav=!!document.querySelector("#portyaBody .ptyKem");
    const a=nev();document.getElementById("ptyKeverBtn").click();const b2=nev();document.getElementById("ptyKeverBtn").click();const c=nev();
    o.valt=a!==b2&&b2!==c;o.tilt=document.getElementById("ptyKeverBtn").disabled;o.k=F.draft.keveres;
    document.getElementById("ptyKeverBtn").click();o.harmadik=F.draft.keveres;o.lapok=c;return o;});
  ok(u.kesl.length===4&&u.kesl.every((x,i)=>i===0||x>u.kesl[i-1])&&u.anim==="ptyFordit","6. a lapok egymás után fordulnak fel",u.kesl);
  ok(u.kiemelt&&u.kemSav,"6. a pályán a mostani poszt kiemelve, kémia-sáv",u);
  ok(u.valt&&u.tilt&&u.k===2&&u.harmadik===2,"5. két újrakeverés, utána tiltva",u);
  await p.evaluate(()=>goHomeScreen());await p.waitForLoadState("load");await p.waitForTimeout(2000);
  await p.evaluate(()=>document.getElementById("heWayPortya").click());await p.waitForLoadState("load");await p.waitForTimeout(2500);
  const ut=await p.evaluate(()=>({lapok:S.futam.draft.lapok.map(x=>x.n).join("|"),gomb:document.getElementById("ptyKeverBtn").disabled}));
  ok(ut.lapok===u.lapok&&ut.gomb,"5. újratöltés után ugyanazok a lapok, az újrakeverés elfogyott",ut);

  ok(errs.length===0,"7. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
