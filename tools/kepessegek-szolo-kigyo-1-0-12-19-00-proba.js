/* 🎭🐍⚡✏️ 1.0.12.19.00 — KÉT ÚJ KÉPESSÉG, SZÁRNY-KÉMIA KORLÁTOZÁS NÉLKÜL, JOGTISZTA NEVEK
   KIMONDOTT KÉRÉS (🐞 jmx0fvizidtys): „Szóló: első olyan skill, amit el is lehet utasítani: nem kérem. A játékos, aki
     megkapja, önzővé válik. Gólpassz esély: -50% kidolgozottság függvényében eleinte -75%, relatív gólesély +25%, objektív
     gólesély: formafüggő módon -15-+25% között. […] Saját animáció, amiben 2-7 ellenfél játékost cselez le a szólója
     során. A csillagozással minden adat jelentősen javulhat. + […] statisztikát, milyen volt az eddigi leghosszabb
     szólója (kicselezett játékosok száma)"
   KIMONDOTT KÉRÉS (🐞 jmx0fzklpkqr8): „Tekeredik a kígyó: középpályás és csatár kaphatja. Lövős képesség, ami a
     szögletrúgásra és beadásra is hatással van. Gólesély relatív +15%, objektív +5%, saját animáció, szogletrugo és
     szabadrúgás rugó csapatszerepben extra illeszkedést kap. + A Usain Bolt képesség nevét változtassuk: Júszéjn Bót +
     "Torghelle Sanyitol tanultam..." Képesség helyett "Thor Gellért Sanyitól tanultam..." Csak a jogtisztaság miatt"
   KIMONDOTT KÉRÉS (🐞 jmx05cykg30uf): „Szárny kémia: ne legyen korlátozás a párnál, hogy melyik szélen vannak a
     játékosok és nem kell hogy védő legyen az egyik. Azaz: jsz középpályás és bsz csatár, jv és bsz középpályás, bv és
     jsz csatár, ezek mind működő párosok legyenek."
   Amit mér:
     1. az új nevek (Júszéjn Bót, Thor Gellért Sanyitól…) — a régi név sehol;
     2. szárny-kémia: JSZ+BSZ, JV+BSZ, BV+JSZ is pár; két nem-szélső nem; legfeljebb 2 kész pár;
     3. Szóló: gólpassz −75% → −50% a készültséggel, gól +25%, a forma −15% … +25%, 3★ jelentősen jobb; a
        multSkillEffect és a csapat-szorzó (kiállítva nem hat);
     4. Kígyó: gól +15%, csapat +5%, pontrúgás-arány ×1,15, a szöglet- és szabadrúgás-rúgó alkalmassága ×1,4;
     5. „Nem kérem": a Szóló kiosztásánál ott a gomb, megnyomva senki nem kapja; más képességnél nincs ilyen gomb;
     6. a leghosszabb szóló csúcs (S.topSolo) a statisztikában, a mentésben és a betöltésben;
     7. valódi meccsek Szóló/Kígyó gólokkal: a sorok jelzik a képességet, 2–7 csel, a csúcs nő;
     8. a jelenetek: 2D sablon (skSzolo, skKigyo), 3D felvezetés (szolo N védővel, Kígyó csavart ív);
     9. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/user/Magyah",PORT=9684;
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,700):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;window.JSAV_TESZT=true;try{localStorage.setItem("magyah_tudas_v1","kezdo");}catch(e){}});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("mpSoloBtn").click());await p.waitForTimeout(700);
  await p.evaluate(()=>{const b=document.getElementById("unlockWelBtn");if(b&&b.offsetParent)b.click();});
  await p.waitForLoadState("load");await p.waitForTimeout(2500);
  await p.evaluate(()=>{
    beginNewGame();
    const sq=SQUADS.filter(x=>!x.wc&&x.players&&x.players.length>=18)[0];
    const _sc=showChemistry;showChemistry=()=>{};
    S.pyr=null;S.idx=0;pyrPickSq={club:"draft",season:"",players:sq.players.slice(0,15)};
    pyrPickFromDraft=true;pyrPickDiv=null;pyrPendingSpeed=pyrWantedSpeed;
    renderPyrDivPick();pyrConfirmDiv();showChemistry=_sc;
    if(!careerPool)careerPool=initCareerPlayerPool({stars:2.5});
    slots.forEach((sl,i)=>{if(sl.player)return;const src=sq.players[i%sq.players.length];
      const pl={n:src.n,ovr:src.ovr,pos:(src.pos||[sl.pos]).slice(),age:26};sl.player=pl;sl.fit=fitFor(pl,sl);});
    slots.forEach(sl=>{if(!sl.player)return;
      if(!careerPool[sl.player.n])careerPool[sl.player.n]={n:sl.player.n,pos:sl.player.pos.slice(),age:26,startRating:sl.player.ovr,peak:sl.player.ovr,pot:3000};
      const e=careerPool[sl.player.n];if(!e.attrs)initPlayerAttrs(e);});
    if(captainIdx<0)captainIdx=0;if(!coach)coach=COACHES[0];if(!scout)scout=generateScout();
    startFirstSeason();
    for(const id of ["talDrawLater","guideTipOk"]){const x=document.getElementById(id);if(x&&x.offsetParent)x.click();}
    openHubMidSeason();window.saveGame=()=>{};
    const m=document.getElementById("mgmtOk");if(m&&m.offsetParent)m.click();
    S.bondsSeeded=true;S.guideOn=false;});
  await p.waitForTimeout(2500);
  await p.evaluate(()=>{document.querySelectorAll("#chPop,#mgmtModal,#guideDim,#guideTip").forEach(e=>e.classList.add("hide"));S.kut=null;window.saveGame=()=>{};window.mezKerdesKell=()=>false;});
  const r=await p.evaluate(()=>{const o={};
    const sk=id=>SKILLS.find(x=>x.id===id);
    o.nev={bolt:sk("sp_bolt").name,thor:sk("df_torghelle").name,regi:document.documentElement.innerHTML.indexOf("Usain")>=0||SKILLS.some(x=>/Torghelle Sanyi/.test(x.name))};
    /* 2. szárny */
    const save=careerPool;const fake={};const mkp=(n,pos)=>{fake[n]={n,pos:[pos],attrs:{seb:80}};};
    ["A","B","C","D","E","F"].forEach((n,i)=>mkp("Sz"+n,["JSZ","BSZ","JV","BV","KP","CS"][i]));
    window.careerPool=Object.assign({},save,fake);careerPool=window.careerPool;
    o.szarny={jszBsz:szarnyFit("SzA","SzB"),jvBsz:szarnyFit("SzC","SzB"),bvJsz:szarnyFit("SzD","SzA"),kpCs:szarnyFit("SzE","SzF"),oldal:szarnyOldalTxt("SzA","SzB"),max:SZARNY_MAX_PAR};
    careerPool=save;window.careerPool=save;
    /* 3. Szóló */
    const nev=slots[9].player.n;const _sk=S.skills[nev];
    const def=sk("fw_szolo");
    const pf=pformState();const _pf=pf[nev];
    const ert=(done,need,st,forma)=>{S.skills[nev]=[{skill:def,stagesNeeded:need,stagesCompleted:done,stars:st}];pf[nev]=forma;const z=szoloErtek(nev);
      return {passz:+z.passz.toFixed(3),gol:+z.gol.toFixed(3),obj:+z.obj.toFixed(3),gw:+multSkillEffect(nev,"goalw").toFixed(3),aw:+multSkillEffect(nev,"assistw").toFixed(3)};};
    o.szolo={fel:ert(1,4,0,7.5),kesz:ert(4,4,0,7.5),rossz:ert(4,4,0,1),jo:ert(4,4,0,14),csillag3:ert(4,4,3,14),csillag3rossz:ert(4,4,3,1)};
    const act=slots.map((s,idx)=>({p:s.player,idx}));pf[nev]=14;   /* jó formában (3★): a csapat gólesélye nő */
    o.szolo.csapat=+kepCsapatMult(act,new Set()).toFixed(3);
    const pirosIdx=act.findIndex(a=>a.p&&a.p.n===nev);o.szolo.kiallitva=+kepCsapatMult(act,new Set([pirosIdx])).toFixed(3);
    /* 4. Kígyó */
    S.skills[nev]=[{skill:sk("mf_kigyo"),stagesNeeded:3,stagesCompleted:3}];pf[nev]=7.5;
    o.kigyo={gw:+multSkillEffect(nev,"goalw").toFixed(3),csapat:+kepCsapatMult(act,new Set()).toFixed(3),arany:+kigyoSzogletArany(act,new Set()).toFixed(3),
      fk:+genRoleSkillMult(nev,genRoleDef("fk")).m.toFixed(3),corner:+genRoleSkillMult(nev,genRoleDef("corner")).m.toFixed(3),
      kat:[sk("mf_kigyo").cat,sk("mf_kigyo").cat2]};
    if(_sk)S.skills[nev]=_sk;else delete S.skills[nev];if(_pf===undefined)delete pf[nev];else pf[nev]=_pf;
    /* 6. csúcs a statisztikában és a mentésben */
    S.topSolo={};S.topSolo[nev]=5;
    o.stat=hubStatZoneHtml(slots[9].player).indexOf("Leghosszabb szóló")>=0;
    return o;});
  ok(r.nev.bolt==="Júszéjn Bót"&&/^Thor Gellért Sanyitól/.test(r.nev.thor)&&!r.nev.regi,"1. az új nevek, a régiek sehol",r.nev);
  ok(r.szarny.jszBsz&&r.szarny.jvBsz&&r.szarny.bvJsz&&!r.szarny.kpCs&&r.szarny.max===2,"2. szárny-kémia oldaltól és védőtől függetlenül; legfeljebb 2 kész pár",r.szarny);
  const z=r.szolo;
  ok(Math.abs(z.fel.passz-0.3125)<.01&&Math.abs(z.kesz.passz-0.5)<.01&&Math.abs(z.kesz.gol-1.25)<.01&&z.kesz.obj===0&&Math.abs(z.rossz.obj+0.15)<.01&&Math.abs(z.jo.obj-0.25)<.01
     &&z.csillag3.gol>1.45&&z.csillag3.passz>0.7&&z.csillag3.obj>0.45&&z.csillag3rossz.obj>-0.08&&Math.abs(z.kesz.gw-1.25)<.01&&Math.abs(z.kesz.aw-0.5)<.01
     &&z.csapat>1&&z.kiallitva===1,
    "3. Szóló: gólpassz −75%→−50%, gól +25%, forma −15%…+25%, 3★ jelentősen jobb; a csapat-szorzó (kiállítva nem hat)",z);
  ok(Math.abs(r.kigyo.gw-1.15)<.01&&Math.abs(r.kigyo.csapat-1.05)<.01&&Math.abs(r.kigyo.arany-1.15)<.01&&Math.abs(r.kigyo.fk-1.4)<.01&&Math.abs(r.kigyo.corner-1.4)<.01&&r.kigyo.kat.join()=="KOZEPPALYAS,CSATAR",
    "4. Kígyó: gól +15%, csapat +5%, pontrúgás ×1,15, rúgó-szerepek ×1,4, középpályás és csatár",r.kigyo);
  /* 5. Nem kérem */
  const r5=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    const before=JSON.stringify(Object.keys(S.skills).map(k=>[k,(S.skills[k]||[]).length]));
    let vege=0;skillResumeCb=()=>{vege++;};
    $("scSkill").classList.remove("hide");renderSkillAssign(SKILLS.find(x=>x.id==="fw_szolo"),3,3);
    const g=document.querySelector("#skillAssignList .skNemKerem");o.gomb=!!g;
    if(g){g.click();await w(100);const y=document.getElementById("hubTacticConfirmYes");if(y)y.click();await w(100);}
    o.vege=vege;o.nemKerem=S.skillNemKerem||0;
    o.senki=Object.keys(S.skills).every(k=>!(S.skills[k]||[]).some(i=>i.skill&&i.skill.id==="fw_szolo"));
    skillResumeCb=()=>{};renderSkillAssign(SKILLS.find(x=>x.id==="fw_poacher"),3,3);o.masikNincs=!document.querySelector("#skillAssignList .skNemKerem");
    $("scSkill").classList.add("hide");skillResumeCb=null;
    return o;});
  ok(r5.gomb&&r5.vege===1&&r5.nemKerem>=1&&r5.senki&&r5.masikNincs,"5. „Nem kérem”: a Szólónál ott a gomb, megnyomva senki nem kapja; más képességnél nincs",r5);
  ok(r.stat,"6a. a leghosszabb szóló a játékos statisztikájában",r.stat);
  const src=require("fs").readFileSync(ROOT+"/index.html","utf8");
  ok(/topSolo:S\.topSolo/.test(src)&&/S\.topSolo=d\.S\.topSolo\|\|\{\}/.test(src),"6b. a csúcs a mentésben és a betöltésben is");
  /* 7. valódi meccsek */
  const r7=await p.evaluate(async()=>{const o={sor:[],kigyo:0,meccs:0};
    const sz=SKILLS.find(x=>x.id==="fw_szolo"),kg=SKILLS.find(x=>x.id==="mf_kigyo");
    slots.forEach((s,i)=>{if(!s.player)return;if(i>=8)S.skills[s.player.n]=[{skill:sz,stagesNeeded:2,stagesCompleted:2}];else if(i>=5)S.skills[s.player.n]=[{skill:kg,stagesNeeded:2,stagesCompleted:2}];});
    S.topSolo={};
    const _al=addLine;window.addLine=function(h,c,x,meta){if(meta&&meta.skill==="fw_szolo")o.sor.push(meta.skillN);if(meta&&meta.skill==="mf_kigyo")o.kigyo++;return _al.apply(this,arguments);};
    for(let m=0;m<12;m++){S.unavailable={};S.lastMatch=null;S.idx=m%10;S.auto=true;
      try{utoLancVege();mEloTorol();}catch(e){}
      playMatch();for(let i=0;i<600&&!S.lastMatch;i++)await new Promise(r=>setTimeout(r,25));if(S.lastMatch)o.meccs++;}
    window.addLine=_al;S.auto=false;
    o.csucs=Math.max(0,...Object.values(S.topSolo||{}));
    return o;});
  ok(r7.meccs>=6&&r7.sor.length>=1&&r7.sor.every(n=>n>=2&&n<=7)&&r7.csucs===Math.max(...r7.sor)&&r7.kigyo>=1,"7. valódi meccsek: Szóló-sorok 2–7 csellel, a csúcs a legnagyobb; Kígyó-sorok is",r7);
  /* 8. jelenetek */
  const r8=await p.evaluate(()=>{const o={};const nev=slots[9].player.n;
    const ev={t:"gol",side:"us",p:nev,skill:"fw_szolo",skillN:6,min:50,seq:2};
    o.sab=evaSkillSablon(ev);const c=evaKontextus(ev);const T=EVA_SABLON[o.sab];const svg=T.svg(c);const calls=[];T.mozgas((sel)=>calls.push(sel),c);
    o.vedok=calls.filter(x=>/evaSzV/.test(x)).length;
    const F=kamForgatokonyv(c,ev,o.sab);o.arch=F.arch;o.v3d=Object.keys(F.sz).filter(k=>/^v\d$/.test(k)).length;
    const ev2={t:"gol",side:"us",p:nev,skill:"mf_kigyo",min:51,seq:3};o.sab2=evaSkillSablon(ev2);
    const c2=evaKontextus(ev2);const F2=kamKimenetel(kamForgatokonyv(c2,ev2,o.sab2),c2,ev2,o.sab2);o.fx=F2.skill&&F2.skill.fx;
    const svg2=EVA_SABLON[o.sab2].svg(c2);o.iv=svg2.indexOf("evaKigyoIv")>=0;
    return o;});
  ok(r8.sab==="skSzolo"&&r8.vedok===6&&r8.arch==="szolo"&&r8.v3d===6&&r8.sab2==="skKigyo"&&r8.fx==="kigyo"&&r8.iv,"8. jelenetek: Szóló 6 védővel (2D és 3D), Kígyó csavart ívvel",r8);
  ok(errs.length===0,"9. nincs oldalhiba",errs.slice(0,3));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);
})();
