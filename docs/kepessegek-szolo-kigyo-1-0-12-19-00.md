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

---

## 1.0.12.19.01 — négy jegyzet: csúszka, edző-lecke, gólvonal-jelenet, tétlen buborékok

### 🎚️ A hangsúly-csúszkák nem csúsznak el az ujj alól
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx1vl0j14tix): „Hangsúly csúszkás felület elcsúszik lefelé, amint elkezdek húzni egy
> csúszká ezért elcsúszik az ujjam alól. Idegesítő, béna."

A húzás közbeni élő frissítés (és az elengedéskori újrarajzolás) a csúszka fölötti sorok magasságát változtatta, ezért
a csúszka 38–275 px-t ugrott. Most minden frissítés **horgonyt tart** (`horgonyTart`): a frissítés előtt megjegyzi a
megfogott csúszka helyét, utána a görgethető szülőt (`gorgetoSzulo`) pont annyival görgeti vissza, amennyit elmozdult.
Mérve: húzás közben és elengedéskor is ≤ 1 px.

### 👔 Az edző-tanítás az első leckében
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx1vjpwqa0kb): „Az edzőről szóló tanítást vegyük be az első leckébe. Már onnantól kezdve
> legyen nyitva. Plusz a tanításban van egy hiba. Miután megnézzük az edző elemzését, és bezárjuk az elemzés ablakát,
> utána még az edző ablakát is be kéne zárni, mielőtt a következő tanításra lépnénk."

- Az edző lépései (menü → Edző → elemzés → az elemzés bezárása) a „Meccs számai" leckéből az „Első tizenegy" leckébe
  kerültek; az edző menüpont a Kezdő úton kezdettől nyitva (`kutNyitva("edzo")`).
- Új lépés az elemzés után: „Most az edző ablakát is zárd be" — a lecke csak az edző-ablak bezárása után lép tovább.

### 🛡️ Gólvonal-mentés: kicselezett kapus, mentés az utolsó pillanatban
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx1qcfqw52eq): „Gólvonalról ment animációja inkább legyen az, hogy a játékos kicselezi a
> kapust, rálövi és az utolsó pillanatban odaér a védő és kifejeli, kiblokkolja."

- **3D** — új felvezetés: `KAM_FORGATO.kapusCsel`. A csatár egyedül tör kapura, a kapus kijön (≈ 47 m-ig) és a lábára
  veti magát; a csatár oldalra húzza a labdát, megkerüli — a kapus a földön marad (a kimenetel nem vetteti újra). A
  védő hátulról sprintel vissza, és pont a labdával együtt ér a vonalra, fejjel/testtel kivágja.
- **2D** — a `blokk` sablon gólvonal-ága újraírva: a kapus figura is a képen, ugyanez a történet; a csel oldala az
  esemény magjából (`evaGvOldal`), a jelenet 2900 ms (a sablon új `durF` mezője: hossz a kontextusból).

### 💬 Tétlen buborékok: félig átlátszók, kisebbek, a fej mellett
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx1iz4dc6uyu): „Amikor megkérdezi a játékosunk, hogy akarjuk-e, hogy kicsit eltűnjenek,
> akkor azért szoktam rányomni, mert annak a karakternek a szövegbuborékja sokkal nagyobb teret foglal. 1. A
> szövegbuborékok legyenek minden esetben félig transzparensek. 2. Legyenek kisebbek, és amikor egyedül van a játékos,
> akkor legyen a szövegbuborékja a játékos feje mellett, ne fölötte."

- Minden tétlen buborék (és a farka) 66%-os átlátszatlanságú, enyhe elmosással; 11,5 px-es betű, legfeljebb 220 px széles.
- Az egyedül álló játékosnál (a kérdés és az egyéni jelenet) a buborék a fej MELLÉ kerül (`oeBuborekOldal`): a figura
  valódi helyéből számolva, a fej magasságában; dekázásnál balra (a labda jobbra pattog), egyébként ahol hely van; a
  farka oldalról mutat a fejre. A páros jelenet és a benéző figura buboréka marad a fej fölött / alatt.

**Próba:** `tools/jegyzetek-1-0-12-19-01-proba.js` (7/7). A `felvezetok-1-0-11-13-00` próba a `kapusCsel` felvezetést
is méri.

---

## 1.0.12.19.03 — három jegyzet: kötelező lecke-feladatok, átigazolási lecke próbával, olcsóbb scout és ügynökség

### 🧭 A lecke nem lép tovább, amíg a kötelező feladat nincs kész
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx28m5wzzux): „Továbblépett a tanítás anélkül, hogy minden feltétel teljesült volna benne
> (3. Leckénél még nem teljesült, hogy érjem el a az első rövid átigazolási időszakot, de továbblépett."

Az ok: „A csapat lelke” szakaszhoz 6 feladatból 5 kellett, így az első átigazolási időszak kihagyható volt (a jegyzet a
6. fordulóból jött). Mostantól a szakaszt szándékosan elnyújtó feladatok **kötelezők** (`kot:1`): a gólok („Rúgj még 3
gólt”), a 3 gólpassz, az első átigazolási időszak és a talizmán (🐞 jmwxxrkr0fzxi). Az „N a M-ből” szabály csak a
megnézős feladatokra szól (`kutSzKesz`). A kártyán a kötelező feladat mellett „· kötelező” áll. Az edző tartalék-
továbblépése (a szakasz határfordulója) változatlan.

### 🎓 Az átigazolási lecke: be a típusok mögé, ingyenes próbával
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx2carhx8925): „Átigazolási időszakos tanítás. Nem jó. Be kéne vigyen az egyes átigazolási
> típusok mögé, kipróbálni egy licitet, stb. (ingyenesen, a próbálkozások elhasználása nélkül). Majd pedig amikor az
> eladást ecseteli, akkor a példa játékosnál ne engedje a gyors eladást, hanem lehessen piacra, eladásra kínálni a példa
> játékost, függetlenul a percek számától, jelezve, hogy más játékos esetében kelleni fog az 500p. És végül az
> átigazolási időszak lezárására nem kell odavigyen. Az ember azt magától is megtalálja majd. Így viszont jelenleg arra
> késztet, hogy zárd le, mielőtt bármit csináltál volna..."

- **Próba-üzemmód** (`kutPiacProba`): amíg a lecke fut, a vásárlás próba. A poszt-választás nem kérdez és nem költ
  felderítést; az ajánlatnál **🎓 Próba-tárgyalás** áll (`twProbaTargyalas`). Ugyanazokkal az esélyekkel dönt, mint
  élesben, de nem fogyaszt kísérletet, kihívás-zsetont, pénzt, és nem igazol. A végén megmondja, mi lett volna, és mind
  a négy kimenetel esélyét a mostani scouttal. Minden próba-képernyőn van „Vissza a HUB-ba”.
- **A lecke menete:** menü → 🛒 Vásárlás (poszt → jelölt → 👁/📝 → ár → próba-tárgyalás → eredmény → vissza) →
  🔍 Klub-szemle (belülről) → 🎯 Képesség-keresés (belülről, ha elérhető) → a többi út a menüben (esemény, felfedezett,
  sztár piac, stáb, eladási ajánlatok) → eladás a példa játékoson → összegzés.
- **Eladás:** a lecke alatt a gyors eladás zárva („· a leckében zárva”). A példa játékos a lejátszott percektől
  függetlenül piacra tehető, és a gomb alatt ott a szabály: máskor 500 lejátszott perc kell. A lecke a piacra bocsátást
  ki is próbáltatja, utána megmutatja a levétel útját.
- **A lezárás gombjához a lecke nem visz.** Az összegzés csak annyit mond: ha végeztél, az időszakot te zárod le.

### 💰 Olcsóbb scout- és ügynökség-fejlesztés, főleg az első két idényben
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx2cyijq1dq8): „Scout és ügynökség fejlesztés aránytalanul drágább minden másnál.
> Jelentősen megvehetőbbé kell tenni őket főleg 1-2. szezonban"

MÉRVE (1. idény, büdzsé 6080): a scout fél csillagja 2500 volt (a büdzsé 41%-a), az ügynökségé 3000 (49%). Most:
- az alapszorzó 1,15 → 0,86 (−25%);
- az ügynökség a scout-ár 2× helyett **1,5×**-e;
- a stadionhoz hasonló **idényszorzó**: 1. idény 0,4 · 2. idény 0,5 · 3. idény 0,75 · utána 1. Ez a kezdő kedvezmény
  (−50% / −33%) mellé jön.

Mérve az 1. idényben: a scout 500–900, az ügynökség 600–900 (a büdzsé ~10–15%-a).

**Próba:** `tools/jegyzetek-1-0-12-19-03-proba.js` (8/8). Igazítva: `fejlesztes-arak` (az új árszabály),
`piac-lecke-1-0-12-2-01` és `lecke-vegig-1-0-12-15-00` (az új lecke-menet).
