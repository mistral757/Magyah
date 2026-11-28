# 1.0.12.19.00 — Szóló és Tekeredik a kígyó, szárny-kémia korlátozás nélkül, jogtiszta nevek

## A kérések

**KIMONDOTT KÉRÉS (🐞 jegyzet jmx0fvizidtys):** „Új skillek: 1. Szóló: első olyan skill, amit el is lehet utasítani: nem kérem. A játékos, aki megkapja, önzővé válik. Gólpassz esély: -50% kidolgozottság függvényében eleinte -75%, relatív gólesély +25%, objektív gólesély: formafüggő módon -15-+25% között. Közepesnél rosszabb formában csökken az átlagoshoz képest is, közepesnél jobban, viszont jelentős többletet kap. Saját animáció, amiben 2-7 ellenfél játékost cselez le a szólója során. A csillagozással minden adat jelentősen javulhat. + Itt is mint a gyorsasági és lövőerő képességnél kap a játékos egy statisztikát, milyen volt az eddigi leghosszabb szólója (kicselezett játékosok száma)"

**KIMONDOTT KÉRÉS (🐞 jegyzet jmx0fzklpkqr8):** „2. Tekeredik a kígyó: középpályás és csatár kaphatja. Lövős képesség, ami a szögletrúgásra és beadásra is hatással van. Gólesély relatív +15%, objektív +5%, saját animáció, szogletrugo és szabadrúgás rugó csapatszerepben extra illeszkedést kap. + A Usain Bolt képesség nevét változtassuk: Júszéjn Bót + "Torghelle Sanyitol tanultam..." Képesség helyett "Thor Gellért Sanyitól tanultam..." Csak a jogtisztaság miatt"

**KIMONDOTT KÉRÉS (🐞 jegyzet jmx05cykg30uf):** „Szárny kémia: ne legyen korlátozás a párnál, hogy melyik szélen vannak a játékosok és nem kell hogy védő legyen az egyik. Azaz: jsz középpályás és bsz csatár, jv és bsz középpályás, bv és jsz csatár, ezek mind működő párosok legyenek."

## 🎭 Szóló (`fw_szolo`, csatár / középpályás)

- **Relatív gólesély:** a gólszerző sorsolásának súlya, vagyis KI lövi a gólt.
- **Objektív gólesély:** a csapat gólvárhatósága, amíg a pályán van, vagyis HÁNY gól esik.
- Minden érték a készültséggel (fr) és a csillaggal (★) együtt számol.

| | képlet | kész, ★ nélkül | 3★ |
|---|---|---|---|
| gólpassz-súly | 0,25 + 0,25 × fr + 0,08 × ★ (legfeljebb 0,92) | ×0,50 (−50%); az 1. fázison ×0,31 | ×0,74 |
| gólszerzési súly | 1 + 0,25 × fr × (1 + 0,3 × ★) | ×1,25 | ×1,475 |
| a csapat gólesélye, 1-es forma | −15% × fr ÷ (1 + 0,3 × ★) | −15% | −7,9% |
| a csapat gólesélye, 7,5-es forma | 0 | ±0 | ±0 |
| a csapat gólesélye, 14-es forma | +25% × fr × (1 + 0,3 × ★) | +25% | +47,5% |

- **A forma** a játékos tartós formája (1–14, `pformOf`). A két szél között lineáris: közepesnél rosszabb formában a csapat gólesélye az átlag alá csökken, jobb formában jelentős többletet kap.
- **Önzés:** ha ő szerzi a gólt, a gólpassz esélye feleződik (× (1 − 0,5 × fr)), mert maga viszi végig a labdát. Így a góljai többsége valódi szóló.
- **A szóló gólja:** gólpassz nélküli gólnál 85% eséllyel szóló lesz belőle.
  - A kicselezett védők száma 2–7; a készültség, a csillag és a forma tolja fölfelé.
  - A sor jelzi a képességet; ebből indul a jelenet.
- **Csúcs:** a leghosszabb szóló a játékos mindenkori csúcsa (`S.topSolo`).
  - Új csúcsnál külön sor jön.
  - Látszik a statisztikában („Leghosszabb szóló: N csel”).
  - A mentés és a betöltés is viszi.
- **🙅 Nem kérem:** az első visszautasítható képesség (`refusable`).
  - A kiosztásnál felül egy „Nem kérem — senki ne kapja meg” gomb van. Ha a gép osztotta ki, a gomb „X se kapja meg”, és visszaveszi.
  - Megerősítés után a jutalom elmarad (`S.skillNemKerem` számolja).
  - Végigjátszásnál a gép elfogadja.
- **Jelenetek:**
  - **2D:** a lövő cikcakkban N védő mellett lép el, mindegyik becsúszik és kifelé bukik. A felirat a cselek számát mondja, a sarokban „N CSEL” látszik.
  - **3D:** saját felvezetés (`szolo`) N védővel (v1–v7). Az első felvétel oldalról, széles, minden kicselezett látszik; a befejezés előtt mögüli kép jön.

## 🐍 Tekeredik a kígyó (`mf_kigyo`, középpályás / csatár)

- **Relatív gólesély +15%:** combo goalw 1,15.
- **Objektív +5%:** a csapat gólvárhatósága, amíg pályán van.
- **Szöglet és beadás:**
  - a pontrúgásból eső gólok aránya ×1,15;
  - a beadói / szögletrúgói gólpassznál saját sora van („kígyózva fordult be…”).
- **Csapatszerep:** a Szöglet-rúgó és a Szabadrúgás-lövő alkalmassága ×1,4 (a többi képességhez hasonlóan a készültséggel, +20% / ★).
- **Jelenetek:**
  - **2D:** a 16-os sarkáról kifelé induló, aztán visszakanyarodó lövés; a zöld szaggatott „kígyó” mutatja a nyomát, a kapus a kifelé induló labdát követi.
  - **3D:** a távoli lövés felvezetése, a labda banán-ívben tér vissza (`fx:"kigyo"`).

## ⚡ Szárny-kémia korlátozás nélkül

- Bármely két szélső ember (JV, BV, JSZ, BSZ) párt alkothat, bármelyik oldalon, védő nélkül is: JSZ+BSZ, JV+BSZ, BV+JSZ.
- A kész párok száma marad: egyszerre legfeljebb 2 él (eddig szárnyanként egy), egy ember egy kész párban van.
- A bejelentés megmondja, hogy a pár egy oldalon áll vagy „a két szárnyon keresztbe”.

## ✏️ Jogtiszta nevek

- „Usain Bolt” → **Júszéjn Bót**, a jelenet címe „JÚSZÉJN BÓT!”.
- „Torghelle Sanyitól tanultam tisztán szerelni” → **Thor Gellért Sanyitól tanultam tisztán szerelni**, a jelenet címe „THOR GELLÉRT-ISKOLA!”.
- A képesség-azonosítók (`sp_bolt`, `df_torghelle`) maradnak, így a meglévő mentések nem sérülnek.

## Ami nem változott

- A párharc (PvP) közös eseménylistája az új csapatszorzót nem kapja meg. A gólszerző súlya és a jelenetek ott is élnek.

## Próba

`tools/kepessegek-szolo-kigyo-1-0-12-19-00-proba.js`: 9/9.
1. nevek;
2. szárny-párok és a 2-es korlát;
3. Szóló-számok (−75%→−50%, +25%, −15…+25%, 3★, kiállítva nem hat);
4. Kígyó-számok és szerepek;
5. „Nem kérem” (csak a Szólónál);
6. a csúcs a statisztikában, a mentésben és a betöltésben;
7. 12 valódi meccs Szóló/Kígyó gólokkal (2–7 csel, a csúcs a legnagyobb);
8. jelenetek (2D és 3D);
9. nincs oldalhiba.
