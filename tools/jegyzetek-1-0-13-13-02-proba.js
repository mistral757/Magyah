/* 🐞 1.0.13.13.02 — KÉT JEGYZET
   jmxfz153f3urn: „A portya közben megszerzett kémiapárok nem látszanak a felálláson"
   jmxfytk6o3nlg: „Távoli gólok animációinál lövés közben szokott kameraváltás lenni. Nagyon rossz. És néha túl gyors a
     labda, nem lehet követni."
   Amit mér:
     1. a Portya pályarajzán a kész párkémia saját (rózsaszín) vonalat kap, a kémia-sávon a párok száma; a félkész pár nem;
     2. a távoli gól 3D kimenetelében (tavoli, tavoliSolo) a rúgás és a háló között nincs vágás (egy kapu mögötti
        felvétel), a labda repülése ≥ 560 ms; a többi gól (passz) változatlan rövid repülésű, a Szitálós a saját
        egy-felvételes útján marad; a 3D lejátszás fut; nincs oldalhiba. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.env.MAGYAH_ROOT||"/home/user/Magyah",PORT=+(process.env.PORT||9788);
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

  const t1=await p.evaluate(()=>{portyaUjFutam({osztaly:"beton",mag:33,gyorsKeret:true,hofok:0});ptyKovMeccs();const o={};
    const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    let par=null;for(let a=0;a<xi.length&&!par;a++)for(let c=a+1;c<xi.length;c++)if(!portyaKapocs(xi[a],xi[c])){par=[xi[a],xi[c]];break;}
    let fel=null;for(let a=0;a<xi.length&&!fel;a++)for(let c=a+1;c<xi.length;c++)if(!portyaKapocs(xi[a],xi[c])&&!(xi[a]===par[0]&&xi[c]===par[1])){fel=[xi[a],xi[c]];break;}
    const db0=portyaParDb(),v0=(portyaPalyaHtml(-1).match(/class="kp"/g)||[]).length;
    const pr=addChemPair(par[0],par[1],CHEM_PAIR_NEED);pr.built=1;addChemPair(fel[0],fel[1],1);
    const h=portyaPalyaHtml(-1);o.vonal=(h.match(/class="kp"/g)||[]).length-v0;o.db=portyaParDb()-db0;
    portyaKepernyo();o.sav=/💞 \d+ párkémia/.test((document.querySelector("#portyaBody .ptyKem")||{}).textContent||"");
    return o;});
  ok(t1.vonal===1&&t1.db===1&&t1.sav,"1. a kész párkémia rózsaszín vonala a pályán, a kémia-sávon a száma; a félkész pár nem",t1);

  const t2=await p.evaluate(async()=>{const o={tav:[],passz:[]};const xi=slots.filter(sl=>sl&&sl.player).map(sl=>sl.player.n);
    for(let i=1;i<400&&(o.tav.length<6||o.passz.length<3);i++){
      const ev={t:"gol",side:"us",p:xi[9],min:20,seq:i,sor:i%2?`GÓL! ${shortName(xi[9])} (${shortName(xi[8])})`:`GÓL! ${shortName(xi[9])}`};
      const c=evaKontextus(ev);const F0=kamForgatokonyv(c,ev,"gol");const J=kamKimenetel(F0,c,ev,"gol");
      const tR=J.lovesT,tG=J.halo&&J.halo.t;if(tR==null||tG==null)continue;
      const vag=J.vagas.filter(v=>v.ig>tR+1e-6&&v.ig<tG-1e-6).length;
      const rec={arch:J.arch,vag,repul:Math.round((tG-tR)*J.ms),utolso:J.vagas[J.vagas.length-1].n};
      if(/^tavoli/.test(J.arch)&&o.tav.length<6)o.tav.push(rec);else if(J.arch==="passz"&&o.passz.length<3)o.passz.push(rec);}
    /* a 3D lejátszás egy távolival */
    const ev={t:"gol",side:"us",p:xi[9],min:20,seq:1};let e2=null;
    for(let i=1;i<400;i++){const e={t:"gol",side:"us",p:xi[9],min:20,seq:i,sor:`GÓL! ${shortName(xi[9])}`};if(kamArchetipus("gol",e,evaKontextus(e))==="tavoliSolo"){e2=e;break;}}
    const cv=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:300px;height:300px";document.body.appendChild(cv);_kamNaplo.length=0;
    await new Promise(res=>{const h=kamFelvetel(cv,evaKontextus(e2||ev),e2||ev,"elo",()=>res(),{sk:"gol",teljes:true});setTimeout(()=>{try{h.stop();}catch(e){}res();},1500);});
    o.naplo=_kamNaplo.slice();cv.remove();return o;});
  ok(t2.tav.length>=4&&t2.tav.every(r=>r.vag===0&&r.repul>=560&&r.utolso==="kapu"),"2. távoli gól: a rúgás és a háló között nincs vágás (kapu mögötti felvétel), a labda repülése ≥ 560 ms",t2.tav);
  ok(t2.passz.filter(r=>r.repul<480).length>=2,"2. a többi gól (passz) a régi tempóban (a ziccer-befejezésnek saját hossza van)",t2.passz);
  ok(t2.naplo.some(x=>/elo:tavoli/.test(x)),"2. a 3D lejátszás fut",t2.naplo);
  ok(errs.length===0,"2. nincs oldalhiba",errs.slice(0,5));
  console.log(hiba?`✗ ${hiba} hiba`:"✓ minden rendben");
  await b.close();srv.close();process.exit(hiba?1:0);})();
