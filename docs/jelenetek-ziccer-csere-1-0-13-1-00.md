# 🎯 Ziccer-gólok, Tökéletes beadás, csere-jelenet, blokk- és csukafejes-javítás, bukott kihívás ablak (1.0.13.1.00)

Öt fejlesztői jegyzet és egy általános kérés. A jelenetek **csak 3D-ben** készültek (CLAUDE.md, 1.0.12.19.02-től).

> KIMONDOTT KÉRÉS: „bővítsd ízlés szerint az animációkat 3d, vagy egyszerűen amiben még nincs, annak legyen"

## 1. Ziccer-befejezések (🐞 jmx6dyoknburc)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx6dyoknburc): „Új gól animáció. Szólóhoz különösen, de amúgy is jöhet. A vegsőkig
> ziccerig játszott gól. Vagy egy az egybe a kapussal közelről, vagy a kapust is lecselezve. 2-3 új változat.
> + Távoli gól olyantól is akinek nincs ilyen képessége"

Három új befejezés a 3D kimenetelben (`kamZiccer`). A lövő a kapusig viszi a labdát. A futás hossza a távolságból
jön, a csúcs legfeljebb ~9 m/s.

| Változat | HUD-felirat | Mi történik |
|---|---|---|
| `kozel` | 🎯 ZICCER — KÖZELRŐL, A KAPUS MELLETT | a kapus kijön (~4 m-re a gólvonaltól), a lövő 6 m-ről laposan mellette lő be; a kapus későn vetődik; kapu mögötti kép |
| `emel` | 🎯 ZICCER — ÁTEMELI A KIFUTÓ KAPUST | a kapus kirohan és a lövő lábára veti magát, a lövő átemeli (a labda ~1,3 m-rel a fekvő kapus fölött); oldalnézet |
| `kapus` | 🎯 ZICCER — A KAPUST IS KICSELEZI | a kapus a lábára vetődik, a lövő oldalra húzza a labdát, megkerüli, és az üres kapuba gurít; a visszarohanó védő elkésik |

**Mikor jön:**
- a **Szóló** mindig ziccerrel végződik (a kicselezett védők után a kapus jön);
- a kiugratás, egyedül, vágta, kontra és hosszú labda felvezetésű gólok 60%-a;
- a sima (passz / csel / egy-kettő / kidolgozás) gólok negyede.

A változatot az esemény magja dönti el, ugyanaz a gól mindig ugyanúgy néz ki. A labda a célzott cellába megy, mint
minden gólnál (próba méri).

**Távoli gól képesség nélkül:** a sima gólok egy része mostantól távoli lövés.
- Gólpassz nélkül a harmaduk. Ez az új `tavoliSolo` felvezetés: a lövő maga hozza fel a labdát, egy csellel elteszi maga elől a védőt, és 22 m-nél messzebbről lő.
- Gólpasszal a hatoduk (a meglévő `tavoli` felvezetés).

A többi sima gól új eloszlása:
- gólpassz nélkül: csel, illetve vágta (ebből lehet ziccer);
- gólpasszal: passz, illetve kiugratás.

## 2. A Tökéletes beadás saját jelenete (🐞 jmx57scau2uws, 1. fele)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx57scau2uws): „Tökéletes beadásnak nincs saját animációja, csukafejesnél fordítva
> érkezett a játékos, így olyan volt mintha berepült volna talppal és azzal rúgott volna gólt"

Új felvezetés: `KAM_FORGATO.tokeletes`.
- A beadó mélyről, a szélről, egy érintéssel ível.
- A labda egyetlen **csavart íven** érkezik: a kapu felé tekeredik, a mért oldalirányú eltérés 2,6 m, a csúcsa ~5 m. Közben két felugró védő fölött száll el, és pontosan a befejező homlokára jön (~3 m).
- A beadás előtt felvillan az **aranyszínű célvonal** (a labda teljes útja szaggatott vonalként). A repülés alatt a megtett rész eltűnik.
- Kamera: oldalról a beadásig, utána a kapu mögül, hogy az egész ív és a fejes látsszon.

## 3. A csukafejes iránya (🐞 jmx57scau2uws, 2. fele) — és a kapus vetődése
**A hiba:** a figurák dőlésszöge a KÉPEN volt rögzítve (−85° = a feje balra). Az oldalvonali kamera viszont olyan
oldalról nézett, ahol a kapu a kép jobb oldalán van, így a csatár feje a kapuval szemben dőlt. A mérés szerint a
régi kódban mind a 428 vízszintes képkocka fordított volt.

**A javítás:** az irányos figuránál (`s.irany`) a szög VILÁG-irány.
- `ax:"x"`: a negatív szög a kapu felé dönt.
- `ax:"y"`: a pozitív szög a +y felé dönt.
- A rajz minden képkockán a kamera szerint fordítja meg az előjelet.

Így kap irányt a vetődő csatár (csukafejes), a kapus vetődése, a blokkoló védő és a ziccerek kapusa. Az új kódban
6 tükrözés mellett 428/428 képkockán a kapu felé mutat a csatár feje, a kapus vetődése pedig 95/95 képkockán a
vetődés irányába dől.

## 4. A blokk (🐞 jmx54kecma682)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx54kecma682): „mikor az ellenfél blokkol, az az animáció továbbra is hibás. Az
> ellenfél játékosa nagyok furcsán terem ott a játékosunk előtt"

**A mért hiba:**
- A blokk-pont rögzített volt (a lövés helye + 3,1 m).
- A védő a lövés előtti ~0,13 mp-ben odaugrott, mért csúcssebessége 16–21 m/s volt.
- A `blokk` eseménynél ráadásul hátrafelé ugrott, mert a felvezetés a labdára tette (37,4), a blokk-pont pedig mögötte volt.

**Most:**
- A blokk-pont 2,4 m-rel a labda előtt van.
- A védő annyival korábban indul, amennyi a távolsághoz kell.
- Az átlagsebessége legfeljebb 4,5 m/s, a mért csúcs 7,2 m/s.
- Ha a lövő mellett vagy mögött áll, előbb oldalt megkerüli; nem megy át rajta.
- A lövés pillanatában a labda és a kapu között áll, és a lövő felé dől.
- A `vedekezes` felvezetésben a védő eleve a labda elé zár (39,6).

## 5. A csere 3D jelenete (új — „amiben még nincs, annak legyen")
A meccs-esemény **csere** (`MEV_TIPUS.csere`) eddig sorba állt, de nem volt hozzá sablon, így a lejátszó csendben eldobta.

Most csak 3D jelenetet kap (`KAM_CSAK3D`, `csereBe` felvezetés):
- a negyedik játékvezető a felezővonalnál felmutatja a **cseretáblát** (▲ a beálló mezszáma zölden, ▼ a lecserélté pirosan);
- a lecserélt játékos levonul, a két játékos összecsap, a beálló berohan;
- a HUD-on: „🔁 BE: … · KI: …".

A rajzolt („Régi") módban a csere továbbra sem kap jelenetet, 2D-t nem fejlesztünk. A „Mindkettő" módban nincs
rajzolt ismétlése.

## 6. Az elbukott kihívás ablaka (🐞 jmx57wpg39dxb)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx57wpg39dxb): „Legyen értesítés a sikertelen kihívásról is úgy mint a sikeresról
> saját kis ablakban."

Ugyanaz a felugró, mint a teljesítésé (`chPopShow(ch,outcome,{bukott:true})`). Ugyanúgy sorba áll, nem állítja meg
a játékot, és végigjátszásnál 4,5 mp után magától eltűnik.

A kudarc ruhája:
- piros keret és sugarak, ❌, „Kihívás elbukva";
- a jutalom helyén a **Büntetés** (vagy „📜 elengedve — Kegyelmi kártya");
- „Rendben, tovább" gomb;
- saját, ereszkedő hang (`kihivasBukott`);
- a Pixel témában „MISSION FAILED" és ✖ ✖ ✖.

Az érvénytelenített kihívás (büntetés nélkül lezárult) nem kap ablakot, mint eddig.

## Próbák
- Új: `tools/jegyzetek-1-0-13-1-00-proba.js` (1–8. pont, valódi lejátszással és a kimenetel mérésével).
- Az új felvezetésekhez igazítva: `felvezetok-1-0-11-13-00` (a `tokeletes`, `tavoliSolo`, `csereBe` felvezetés)
  és `tavoli-bomba-1-0-12-16-01` (a `tavoliSolo` is távoli).
- Zölden lefutott: a 12 régi jelenetpróba (skill: jelenet), a kamera-, felvezetés-, 3D-, szinergia-, egyensúly-,
  Szóló-, gólvonal-, csukafejes- és párharc-próbák.
- Korábban is bukó próbák (a változtatástól függetlenül): `csapatszerepek-3-9-293`, `tanitas-vezetes-1-0-11-22-00`.
