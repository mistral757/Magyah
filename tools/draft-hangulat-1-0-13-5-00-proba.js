/* 🃏 1.0.13.5.00 — A DRAFT HANGULATA A SIMA DRAFTBAN
   KIMONDOTT KÉRÉS: „Nagyon szuper lett a draft hangulata. Ezt vigyük át a sima draftra is"
   DÖNTÉS: „Felméréskor fordul" — a karrier draftjában a lapok leforditva (🂠 ?) jönnek, a 👁 Felmérés fordítja meg őket.
   Amit mér:
     1. karrier-draft (valódi indítás, pörgetés): minden jelölt kártya-sor, egymás után befordulva (növekvő késleltetés),
        mind leforditva (🂠 ?, szint-osztály nélkül) — az erő rejtett marad; a pörgetés landolása villan;
     2. a felmérés megfordítja a lapot: a szint a POT-becslésből (< 2230 Ezüst · < 3040 Arany · < 4000 Legendás · Ikon),
        a felirat és a keret egyezik, a fordulás animációja elindul; a többi lap leforditva marad;
     3. a mechanika változatlan: a felmérési keret fogy, a választás gombja megvan, a választott játékos a pályára kerül;
     4. klasszikus módban (látható Rating) a lapok rögtön szinttel jönnek, a Rating szerint (≤80 · 81–87 · 88–91 · 92+);
     5. nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9751);
const {chromium}=require("/opt/node22/lib/node_modules/playwright");
const srv=http.createServer((req,rp)=>{let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const abs=path.join(ROOT,f);if(!fs.existsSync(abs)||fs.statSync(abs).isDirectory()){rp.statusCode=404;rp.end();return;}
  rp.setHeader("content-type",f.endsWith(".html")?"text/html; charset=utf-8":"application/octet-stream");fs.createReadStream(abs).pipe(rp);});
const KEP=process.env.KEP||"";
(async()=>{
  await new Promise(r=>srv.listen(PORT,"127.0.0.1",r));
  const b=await chromium.launch({args:["--no-sandbox"]});
  let hiba=0;const ok=(c,t,d)=>{console.log((c?"  ✓ ":"  ✗ ")+t+(d!==undefined?" · "+JSON.stringify(d).slice(0,600):""));if(!c)hiba++;};
  const errs=[];
  const p=await (await b.newContext({viewport:{width:375,height:834}})).newPage();
  p.on("pageerror",e=>errs.push(String(e)));
  await p.addInitScript(()=>{window.HANG_TESZT=true;});
  await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:"load"});await p.waitForTimeout(1200);
  await p.evaluate(()=>document.getElementById("mpSoloBtn").click());await p.waitForTimeout(700);
  await p.evaluate(()=>{const b=document.getElementById("unlockWelBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(2500);
  await p.evaluate(()=>document.getElementById("qkGoBtn").click());await p.waitForTimeout(2500);
  await p.evaluate(()=>{const b=document.getElementById("scoutSpinBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(2500);
  await p.evaluate(()=>{const b=document.getElementById("scoutNextBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(1500);
  await p.evaluate(()=>{const b=document.getElementById("spinBtn");if(b&&b.offsetParent)b.click();});await p.waitForTimeout(2600);

  /* --- 1. --- */
  const a=await p.evaluate(()=>{const R=[...document.querySelectorAll("#squadList .prow")];
    return {mode:gameMode,db:R.length,kartya:R.every(r=>r.classList.contains("dKartya")),
      kesl:R.map(r=>parseFloat(r.style.animationDelay)),
      rejtett:R.every(r=>!/dsz-/.test(r.className)&&(r.querySelector(".dSzint")||{}).textContent==="🂠 ?"),
      land:document.getElementById("spinCard").classList.contains("dLandolt"),anim:R[0]&&getComputedStyle(R[0]).animationName};});
  ok(a.mode==="career"&&a.db>=5&&a.kartya&&a.kesl.every((x,i)=>i===0||x>=a.kesl[i-1])&&a.kesl[a.kesl.length-1]>0&&a.anim==="dBefordul","1. karrier-draft: kártya-sorok, egymás után befordulva",a);
  ok(a.rejtett&&a.land,"1. mind leforditva (🂠 ?), a pörgetés landolása villan",a);
  if(KEP){fs.mkdirSync(KEP,{recursive:true});await p.screenshot({path:path.join(KEP,"elotte.png"),fullPage:true});}

  /* --- 2–3. a felmérés --- */
  const f=await p.evaluate(()=>{const R=[...document.querySelectorAll("#squadList .prow")];
    const row=R.find(r=>!r.classList.contains("dis"))||R[0];
    row.querySelector(".candHead,div").click();
    const gomb=[...row.querySelectorAll("button")].find(x=>/Felmérés/.test(x.textContent)&&!x.disabled);
    const ovr0=row.querySelector(".ovr").textContent;if(!gomb)return {nincsGomb:1};
    gomb.click();
    const pot=+(row.querySelector(".ovr").textContent.replace(/[^\d]/g,""));
    const sz=row.dataset.szint,vart=pot>=4000?"I":pot>=3040?"L":pot>=2230?"A":"E";
    const nevek={E:"EZÜST",A:"ARANY",L:"LEGENDÁS",I:"IKON"};
    const tobbi=R.filter(r=>r!==row).every(r=>!r.dataset.szint);
    const valaszt=[...row.querySelectorAll("button")].some(x=>/Őt választom/.test(x.textContent));
    return {ovr0,pot,sz,vart,cimke:row.querySelector(".dSzint").textContent,nev:nevek[sz],fordul:row.classList.contains("dFordul"),
      osztaly:row.classList.contains("dsz-"+sz),tobbi,valaszt,maradt:(document.getElementById("draftStatusMsg").textContent.match(/(\d+) játékos/)||[])[1]};});
  ok(f.ovr0==="?"&&f.pot>0&&f.sz===f.vart&&f.osztaly&&f.cimke.indexOf(f.nev)>=0&&f.fordul,"2. a felmérés megfordítja a lapot: szint a POT-becslésből, felirat, keret, fordulás",f);
  ok(f.tobbi&&f.valaszt,"2–3. a többi lap leforditva marad; a választás gombja megvan",f);
  if(KEP)await p.screenshot({path:path.join(KEP,"utana.png"),fullPage:true});
  const v=await p.evaluate(()=>{const row=[...document.querySelectorAll("#squadList .prow")].find(r=>[...r.querySelectorAll("button")].some(x=>/Őt választom/.test(x.textContent)));
    const nev=[...row.querySelectorAll("button")].find(x=>/Őt választom/.test(x.textContent));const n0=slots.filter(s=>s.player).length;nev.click();
    const sl=slots.find(s=>s.el&&s.el.classList.contains("open-elig"));if(sl)sl.el.click();
    return {elotte:n0,utana:slots.filter(s=>s.player).length};});
  ok(v.utana===v.elotte+1,"3. a választás a régi úton: a játékos a pályára kerül",v);

  /* --- 4. klasszikus mód --- */
  const k=await p.evaluate(()=>{const gm=gameMode,md=mode;gameMode="classic";mode="normal";
    const sq=SQUADS.find(q=>q.club==="FC Barcelona"&&q.season==="2010/11")||SQUADS[0];curSquad=sq;renderSquad();
    const R=[...document.querySelectorAll("#squadList .prow")];
    const o=R.map(r=>{const ovr=+r.querySelector(".ovr").textContent;const vart=ovr>=92?"I":ovr>=88?"L":ovr>=81?"A":"E";return [ovr,r.dataset.szint,vart];});
    gameMode=gm;mode=md;return {db:o.length,jo:o.every(x=>x[1]===x[2]),pl:o.slice(0,6),van:o.some(x=>x[1]==="L"||x[1]==="I")};});
  ok(k.db>=10&&k.jo&&k.van,"4. klasszikus módban rögtön szinttel, a Rating szerint (a Barça 2010/11-ben legendás és ikon is)",k);

  ok(errs.length===0,"5. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
