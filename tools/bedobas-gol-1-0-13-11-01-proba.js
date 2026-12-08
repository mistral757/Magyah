/* 🤾 1.0.13.11.01 — A HOSSZÚ BEDOBÁSBÓL SZÜLETŐ GÓL
   KIMONDOTT KÉRÉS: „egy ideje zavar már, hogy nincsen hosszú bedobásból születő gól animáció (és feed szöveg hozzá).
   Nagyon kicsi eséllyel, de legyen."
   Amit mér:
     1. a motorban: kijelölt bedobó nélkül is kis eséllyel (BEDOBAS_GOL_P ≈ 1,2% a gólpasszos gólokon) egy (szélső) védő
        hosszú bedobásából születik a gól; a gól sora „<bedobó> HOSSZÚ BEDOBÁSA A KAPU ELÉ — FEJJEL! GÓL! <gólszerző>
        (<bedobó>)", utána egy (több változatú) feed-sor; a külön bedobás-esemény már nem jön (a gól jelenete maga a
        bedobás);
     2. a gól sora a „bedobasgol" fajtát adja (a FEJJEL előtt), a 3D felvezetése a saját bedobasGol (nekifutás, lapos
        bedobás, csúsztatás, fejes), a bedobó a gólpasszadó figurája;
     3. a 3D lejátszás hiba nélkül fut; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9781);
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

  const src=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  const ag=src.slice(src.indexOf("const _grTh=genRoleTaker(\"throw\""),src.indexOf("if(duelGoal){const _a=active.findIndex"));
  ok(/else if\(Math\.random\(\)<BEDOBAS_GOL_P\)/.test(ag)&&/\["JV","BV","KV"\]/.test(ag)&&/BEDOBAS_GOL_P=0\.012/.test(src),"1. a motor: kijelölt bedobó nélkül is ~1,2% eséllyel egy védő hosszú bedobásából (a gólpasszos gólokon)");
  ok(/HOSSZÚ BEDOBÁSA A KAPU ELÉ — FEJJEL! GÓL!/.test(src)&&!/Hosszú bedobásból!<\/b> \$\{esc\(shortName\(asstName\)\)\} a tizenhatosba hajította[^\n]*t:"bedobas"/.test(src),"1. a gól saját sora, és a régi külön bedobás-esemény nem jön");

  const t=await p.evaluate(async()=>{portyaUjFutam({osztaly:"beton",mag:5,gyorsKeret:true});S.futam.fazis="terkep";ptyKovMeccs();
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n),o={};
    const sor=`52'  ${shortName(xi[1])} HOSSZÚ BEDOBÁSA A KAPU ELÉ — FEJJEL! GÓL! ${shortName(xi[9])} (${shortName(xi[1])})  1:0`;
    let alt=null;for(const [re,a] of MEV_GOL_ALT)if(re.test(sor)){alt=a;break;}o.alt=alt;
    o.feed=BEDOBAS_GOL_TXT.length;o.feedPelda=BEDOBAS_GOL_TXT[0]("A","B").replace(/<[^>]+>/g,"");
    const ev={t:"gol",side:"us",p:xi[9],alt,min:52,seq:4,sor};const c=evaKontextus(ev);
    o.arch=kamArchetipus("gol",ev,c);o.passz=evaGolPasszNev(ev)===shortName(xi[1]);
    const J=kamKimenetel(kamForgatokonyv(c,ev,"gol"),c,ev,"gol");o.kim=J.kim;o.fejes=KAM_FEJES_ARCH.has("bedobasGol");o.ru=!!J.sz.ru;o.t2=!!J.sz.t2;
    const cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:300px;height:300px";document.body.appendChild(cv);_kamNaplo.length=0;
    await new Promise(res=>{const h=kamFelvetel(cv,c,ev,"elo",()=>res(),{sk:"gol",teljes:true});setTimeout(()=>{try{h.stop();}catch(e){}res();},1500);});
    o.naplo=_kamNaplo.slice();cv.remove();return o;});
  ok(t.alt==="bedobasgol"&&t.feed>=4&&/bedob/i.test(t.feedPelda),"2. a gól sora a bedobasgol fajtát adja; több változatú feed",t);
  ok(t.arch==="bedobasGol"&&t.passz&&t.kim==="gol"&&t.fejes&&t.ru&&t.t2,"2. a 3D felvezetés a saját bedobasGol (bedobó, csúsztató, fejes befejezés)",t);
  ok(t.naplo.indexOf("elo:bedobasGol")>=0,"3. a 3D lejátszás fut",t.naplo);
  ok(errs.length===0,"3. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
