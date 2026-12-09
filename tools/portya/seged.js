/* 🗺️ 1.0.13.3.02 — a Portya-próbák közös segédje: a lapba injektálva (addInitScript) a térképes futamot a következő
   meccs-csomópontig (vagy a bossig) viszi. A nem-meccs csomópontokat a legsemlegesebb úton zárja le. */
module.exports=function(){
  /* 1.0.13.13.03 — a Portya döntései megerősítést kérnek (askConfirm): a próbák alapból kihagyják; a megerősítés próbája
     visszakapcsolja (window.PTY_NINCS_MEGEROSITES=false). */
  window.PTY_NINCS_MEGEROSITES=true;
  window.ptyKovMeccs=function(){
    const F=S.futam;
    for(let k=0;k<80&&F.allapot==="fut";k++){
      if(F.fazis==="meccs")return portyaNode();
      if(F.fazis==="arculat"){portyaArculatKihagy();continue;}   /* 1.0.13.3.06-tól a draft után */
      if(F.fazis==="emeletVege"){portyaUjEmelet();continue;}   /* 1.0.13.3.08-tól: három emelet */
      if(F.fazis==="fejleszt"){portyaFejlesztNyit(false);continue;}   /* 1.0.13.5.01-től: a Fejlesztőközpont */
      if(F.fazis==="terkep"){const el=portyaElerheto(F);
        const m=el.find(x=>{const t=portyaTNode(F,x.sor,x.j).t;return t==="meccs"||t==="boss";})||el[0];
        portyaLep(m.sor,m.j);continue;}
      if(F.fazis==="jutalom"){portyaJutalomValaszt(-1);continue;}
      if(F.fazis==="elenged"){portyaElenged("uj");continue;}
      if(F.fazis==="csomopont"){const A=F.ajanlat;
        if(A.tip==="esemeny"&&!A.kesz){const O=PORTYA_ESEMENY[A.e].o(A.A);portyaEsemenyValaszt(O.length-1);}
        if(F.fazis==="csomopont")portyaCsomopontVege();continue;}}
    return portyaNode();};
  /* 1.0.13.6.00 — győzelem után a ládák előtt a plusz jutalom (szerep / skill): a próbák kihagyják */
  window.ptyExtraKihagy=function(){const F=S.futam;if(F&&F.fazis==="jutalom"&&F.ajanlat&&F.ajanlat.extra&&!F.ajanlat.extra.kesz){portyaExtraValaszt("kihagy");return true;}return false;};
  window.ptyBosshoz=function(){
    for(let k=0;k<20;k++){const N=window.ptyKovMeccs();if(!N)return null;if(N.t==="boss")return N;portyaEredmeny(2,0);}
    return null;};
  /* 1.0.13.3.08 — a végső bossig: az emeletek bossait 3:0-val legyőzi, és feljebb lép */
  window.ptyVegsohoz=function(){
    for(let k=0;k<12;k++){const N=window.ptyBosshoz();if(!N)return null;if(N.vegso)return N;
      portyaEredmeny(3,0);const F=S.futam;
      if(F.fazis==="elenged")portyaElenged("uj");
      if(F.fazis==="emeletVege")portyaUjEmelet();}
    return null;};
  /* 1.0.13.12.00 — a taktikai pakli menet-képernyője (#ptyMenet): a régi próbák meccsei ne akadjanak meg rajta —
     „Lap nélkül megyek". A pakli próbája kikapcsolja (window.PTY_MENET_KEZI=true). */
  setInterval(()=>{try{if(window.PTY_MENET_KEZI)return;const b=document.getElementById("ptyMenetOk");if(b)b.click();}catch(e){}},150);
  /* 1.0.13.12.02 — győzelem után a ládák előtt egy taktikai lap a háromból: a próbák kihagyják (ptyLapKihagy, vagy a
     jutalom-lépésben a ptyKovMeccs). A pakli próbája kézzel választ (window.PTY_TLAP_KEZI=true). */
  window.ptyLapKihagy=function(){const F=S.futam;if(F&&F.fazis==="jutalom"&&F.ajanlat&&Array.isArray(F.ajanlat.tlap)&&!F.ajanlat.tlapKesz){portyaLapValaszt(-1);return true;}return false;};
  const _ex=window.ptyExtraKihagy;window.ptyExtraKihagy=function(){const r=_ex();if(!window.PTY_TLAP_KEZI)window.ptyLapKihagy();return r;};};
