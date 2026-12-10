/* 👕 1.0.13.16.14 — node tools/mez/mezbeir.js <kulcs→mez json> [--felulir] — a közös mezlista blokkjába; magyar ábécérend, mint a szinkron (beepit.js blokkIr) */
const fs=require("fs"),path=require("path");const p=path.join(__dirname,"../../index.html");let s=fs.readFileSync(p,"utf8");
const K="/*MEZ-ALAP:KEZD*/",V="/*MEZ-ALAP:VEG*/";const i=s.indexOf(K)+K.length,j=s.indexOf(V);
const T=JSON.parse(s.slice(i,j)),U=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),fel=process.argv[3]==="--felulir";
let db=0,kihagy=[];for(const n in U){if(T[n]&&!fel){kihagy.push(n);continue;}T[n]=U[n];db++;}
const k=Object.keys(T).sort((x,y)=>x.localeCompare(y,"hu"));
fs.writeFileSync(p,s.slice(0,i)+"{\n"+k.map(n=>" "+JSON.stringify(n)+":"+JSON.stringify(T[n])).join(",\n")+"\n}"+s.slice(j));
console.log("beírva",db,"összesen",k.length,"kihagyva (már volt)",JSON.stringify(kihagy));
