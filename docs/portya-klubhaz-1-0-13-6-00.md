# 🏛️ Portya — egyszerű HUB, csapatstílus, Klubház, fejlődés (1.0.13.6.00)

KIMONDOTT KÉRÉS:

> „Legyen az egész felület sokkal egyszerűbb ebben a játékmódban. Ha átmész a HUB-ba, onnan mindent dobáljunk ki, ami
> nem érdekes ebben a játékmódban. Csak a csapategyensúly marad és a játékoslista. Menüben pedig ömlesztve menüpontok
> nélkül: taktika, csúszkák, szerepek, arculat, cserék.
> Plusz legyenek bevonva a csapatstílus szerepek is a játékba, minden győzelem után lehessen választani az alap jutalmak
> mellett, hogy kinyitsz egy csapatstílus szerepet, vagy pörgetsz egy újabb skillt.
> Minden szinten legyen két kötelező megálló, ahol mindegy milyen útvonalon mentél, ugyanaz történik: lehet választani,
> hogy egy csapatstílus képességet nyitsz meg, pörgetsz két átigazolási eseményt (itt öltöző események nem lehetnek, csak
> az izgalmas, nagy hatású események, amik játékosokat érintenek és nem anyagi természetűek, azaz itt a portyában van
> bármilyen értelmük), vagy pörgetsz 3 draftot, mindig random, hogy melyik játékosod helyére megy az aktuális draft, nem
> te választod ki.
> Plusz fontos lenne, hogy a taktika fejlődés itt is kinyíljon 100 fölötte Stage 2-től, és hogy a játékosok is viszonylag
> gyors tempóban fejlődjenek, stagen-ként annyit, amennyit egy szezon alatt fejlődnének, de ennek a mértéke a lejátszott
> meccsek számával arányosan növekedjen - azaz érje meg olyan útvonalat végigjárni, ahol meccsek vannak csak. És az Elite
> meccsek külön adjanak fejlődést. A fejlődés független legyen a meccsek kimenetelétől."

## 1. A HUB

A Portya saját oldalbetöltésben él, ezért a karrier HUB-ját ez nem érinti.

- A `body.ptyHub` osztály (`portyaHubEgyszerusit`) a CSS-ben mindent elrejt, csak két dolog marad:
  - a ⚖️ csapategyensúly (`#specBalanceBlock`);
  - a játékoslista (`#hubRoster`).
- A ☰ Menü egy lapos lista öt gombbal (`PORTYA_HUB_MENU`):
  - ⚙️ Taktika;
  - 🎚 Hangsúly-csúszkák;
  - 🎽 Csapatszerepek;
  - 🛡️ A klub arculata;
  - 🔁 Cserék a meccs alatt.

  A gombok a helyükről költöznek a `#ptyHubMenu` dobozba, így a kezelőjük ugyanaz marad.
- A vissza-gomb felirata „← Vissza a Portyára".

## 2. Csapatstílus és szerepek

- A Portya osztálya (Bombázók · Beton · Villám) ugyanaz a kulcs, mint a karrier csapatstílusa.
  - A draft végén a klub filozófiája ez lesz (`portyaStilusBe` → `S.style`, a Portya saját mentésében).
  - A képességfa hatásai és a szerepek a motorban ugyanúgy élnek, mint a karrierben.
  - Mérföldkő és stíluspont a Portyában nem gyűlik (a meglévő `futamMod`-kapuk).
- A három szerep zárva indul (`S.futam.szerepek`); a `roleKeysForStyle` Portyában csak a nyitottakat adja.
- **Győzelem után, a ládák előtt** jön a plusz jutalom (`portyaExtraHtml`). Az elit meccs után is.
  - 🎽 **Szerep-nyitás:** a zárt szerepek közül egy. A legjobb jelölt magától kapja meg (`roleCandidates`), és a 🎽 Szerepek menüben átírható. Ha mind a három nyitva, a „Kiosztott szerepek" szintje nő (3-ig).
  - ✨ **Skill-pörgetés:** a karrier skill-kereke, új „portya" okkal (`SKILL_REASON_TXT.portya`), kémia-ág nélkül. Utána vissza a ládákhoz.
  - Kihagyható.

## 3. A 🏛️ Klubház — két kötelező megálló emeletenként

- Az emelet 10 sor (`PORTYA_SOROK`): a 4. és a 8. sor egyetlen 🏛️ csomópont (`portyaAllomasSorok`), így minden út átmegy rajta. A meccs-sorok száma nem csökkent.
- Három út, egyet kell választani. Továbbmenni csak választás után lehet.
  - **Csapatstílus-képesség:** 3 ajánlat a klub fájából. Kimaradnak a Portyában értelmetlenek: stáb, piac, kedvezmény, mérföldkő, sztár-ajánlat, szerepszint (`PORTYA_KEP_TILT`). Egy szint nyílik, legfeljebb 3-ig.
  - **Két átigazolási esemény** (`PORTYA_ATIG`): csak játékosokról szólnak, pénz és öltöző nélkül. Mindegyik pörgetéssel jön, és a cserét ▲ zöld / ▼ piros sor mutatja.

    | Esemény | Hatás |
    |---|---|
    | 🌟 Álomigazolás | a kezdők átlaga +2…+7 |
    | 👑 Ikon érkezik | 90+, a legjobb idénye erejével |
    | 🔥 Csúcsformában | +3 Rating egy kezdőnek |
    | 🔁 Cserebeajánlás | +1…+5-ös ember a te emberedért, elfogadható vagy elutasítható |
    | 🌱 Robbanó tehetség | fiatal játékos érkezik |
    | ✈️ Elvágyódás | egy nem-legjobb kezdő elmegy, a helyére hasonló jön |

  - **Három draft-pörgetés:** a sors kijelöli a kezdő egyik helyét; körönként másikat.
    - Arra a posztra 3 lap jön a Portya-draft lapjaiból: 5% Ezüst, 45% Arany, 50% Legendás (`portyaLapokFor`).
    - Egyet választasz, vagy marad, aki van. Az új a kijelölt ember helyére áll.

## 4. Taktika 99 fölött

A `tacticCeil` Portyában a 2. emelettől 125, a 3.-tól 150 (`portyaTaktPlafon`). A meccsenkénti gyakorlás és a Fejlesztőközpont eddig vihet.

## 5. Fejlődés

- Minden lejátszott meccs után a pályán végző tizenegy minden tagja megkapja a **szezonnyi** fejlődése 1/6-át (`PORTYA_FEJL_REF`).
  - Győzelem, döntetlen és vereség után egyformán.
  - Az **elit és a boss** meccs dupla.
- Egy emeleten átlagosan ~6 meccs van, tehát egy átlagos út egy szezonnyit ad; a csupa-meccs út többet.
- A szezonnyi fejlődés kor szerint (`portyaSzezonFejl`):

  | Kor | Szezonnyi fejlődés |
  |---|---|
  | ≤21 | 4 |
  | 22–24 | 3 |
  | 25–27 | 2 |
  | 28–30 | 1,2 |
  | 31+ | 0,6 |

- A törtek játékosonként gyűlnek (`F.fejl`); egész pontnál +1 Rating. Az eredménysáv és a napló mutatja, ki fejlődött.

## A nehézség újramérve

A fejlődés, a Klubház, a szerepek és a képességek erősítik a csapatot. Ezért az emeletenkénti növekedés (`PORTYA_EMELET_NO`) **+4,75-ről +10-re** nőtt.

Bot-mérés: Haladó, okos meccsterv, 20-20 futam. A „fejlesztés nélkül" bot nem költ a Fejlesztőközpontban, a Klubházat és a plusz jutalmat kihagyja; a meccsenkénti fejlődést ő is megkapja.

| Emeletenkénti növekedés | Fejlesztés nélkül | Jó gazdálkodással |
|---|---|---|
| +6,5 | 95% | 100% |
| +8 | 85% | 100% |
| **+10 (választott)** | **35%** (boss 44%) | **95%** (boss 77%) |
| +12 | 0% | 80% |

## Próba

`tools/portya-klubhaz-1-0-13-6-00-proba.js`. Ellenőrzi:
- a HUB-ot;
- a stílust;
- a plusz jutalmat (szerep, szint, skill-kerék);
- a térképet (1000 mag);
- a Klubház három ágát;
- a taktika-plafont;
- a fejlődést.

## 1.0.13.6.01 — két jegyzet

- **🔭 Előnézet a térképen.** KIMONDOTT KÉRÉS (🐞 jegyzet jmxdii6u5ghnv): „A labirintus nézetnél ha rányomok bármelyik
  későbbi, még szürke ikonra, akkor jelezze ki, ott mi várható potenciálisan. Legyen ott a neve, hogy az mi, és hogy mi a
  pro és contra ha arra mész."
  - A szürke csomópontra koppintva a térkép fölött ugyanaz a részlet jön, mint az elérhetőnél: típus, név, erő, átok, játékstílus, boss-felderítés.
  - Mellé ➕/➖ sor jár (`PORTYA_PROKONTRA`):
    - a csomópont fajtájának haszna és ára;
    - a meccserő-különbség;
    - hogy a mostani taktikád jó vagy rossz az ellenfél stílusa ellen.
  - Nincs „Ide megyek" gomb, a futam nem lép. Még egy koppintás bezárja.
  - Az elérhető csomópontok a régi módon működnek.
- **🟨 A 3D lap-jelenet.** KIMONDOTT KÉRÉS (🐞 jegyzet jmxdiaiv9ei27): „Sargalapos animáció nem jó. A bírónak harmadik
  keze lett és a szabálytalanságot elszenvedő játékos arcára áll rá." Csak a 3D jelenet változott (`kamKimenetel` „lap" ága és a lap rajza); a 2D nem.
  - **Harmadik kéz:** a figura képén már ott a két kar, a külön rajzolt felemelt kar volt a harmadik. A lapot most a bíró saját keze tartja a teste mellett, vállmagasság fölé emelve; csak az ujjak látszanak a lap alján.
  - **Az arcára lépett:** a sértett eddig a vétkes mellett feküdt, a bíró pedig pont oda állt.
    - A sértett most feltápászkodik, és a kettejük mögé, odébb lép.
    - A bíró a vétkes kamera felőli oldalára áll, így a lapja sem takarja el az arcokat.
    - Mérve a lap pillanatában: a bíró 7–10 m-re van a sértettől.

Próba: `tools/portya-elonezet-sargalap-1-0-13-6-01-proba.js`.

## 1.0.13.7.01 — a Portya felületi jegyzetei (A csomag)

- **🐞 jmxdsv69u2uhi** — a Portyában nem ugranak fel a tanító jelenetek és tanítások (`PORTYA_JSAV_TILT`, `kutTeachKapu`).
- **🐞 jmxdt2xwzgftt** — a térkép-csomópont részlete a térkép **alatt** (`#ptyReszlet`), és a lap simán odagördül
  (`portyaGorget`); a döntések után a lap a következő tennivalóhoz gördül.
- **🐞 jmxdu2pq05c3d** — a Klubház képesség-lapja koppintásra kinyílik: leírás, mind a 3 szint (megvan / ezt nyitod),
  a mért feltétel; csak a „✓ Ezt nyitom meg" nyitja meg.
- **🐞 jmxdu662kf2nw** — legfeljebb **10** ereklye (`PORTYA_EREKLYE_MAX`). A tele tarisznya képernyője:
  A) 🔥 összeolvasztás (ritkasági létra, ritkaság szerinti csoportok, „kohó": [1.] + [2.] → [? eggyel ritkább]),
  B) 🗑️ elengedés. Az olvasztás után a következő képernyő tetején egy jelenet: a két ereklye összerepül, villanás,
  előugrik az új (`portyaOlvKeszHtml`).
- **🐞 jmxdtna6f48wy** — a Klubház átigazolási eseményeiben az érkező (Álomigazolás, Ikon, Robbanó tehetség) a
  **keretbe** jön (üres, illő padhely, különben a tartalék-keret), senki nem megy el érte; a Cserebeajánlás és az
  Elvágyódás természeténél fogva csere marad. A pörgetés a karrier **félkarú rablója** (`kasSvg`, ugyanaz a menet:
  besétál → rántás → pörgés → a tárcsák az esemény jelén állnak meg → JACKPOT); az esemény lapja addig rejtve.
- **🐞 jmxdsi6bjkwyg** — „a draft játékosai egyfélék": 40 draft mérése szerint néhány legendás csapat (Milan, Bayern,
  Inter, Real) a pool-arányának 2–3-szorosával jött, mert minden kör Ikon-lapja egy ~30 fős, 92+-os körből húz.
  Most a húzás klub szerint súlyoz (egy körben ugyanaz a klub csak végszükségben; a draftban már látott klubok
  súlya 1/(1+1,5·n)). Draftonként (56 lap) az eltérő klubok száma 38 → 44, egy klub legfeljebb 5,6 → 4,1 lap.
- **🐞 jmxdshq0q7m80** — a lapfordítás finomhibái: a „both" kitöltés miatt a zárolt Ikon lap teljes fényerővel
  látszott; a záró kulcskocka „none" volt (az utolsó képkockán ugrott); minden újrarajzolás újrafordította a lapsort.
  Most „backwards" kitöltés, egyforma perspektívájú kulcskockák, és ugyanaz a lapsor másodszor nem fordul (`.csend`).

Próba: `tools/portya-jegyzetek-1-0-13-7-01-proba.js`; igazítva: `portya-jegyzetek-1-0-13-3-03` (a részlet alul),
`portya-klubhaz-1-0-13-6-00` (előbb kinyílik a lap), `portya-f3f4`, `portya-f5` (10 ereklye), `portya-draft` (friss lapsor).
