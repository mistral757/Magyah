# 🗺️ Új játékmód: futam-élmény a meglévő rendszerekből — tervek

> KIMONDOTT KÉRÉS: „Think out of the box. Egy új játékmódot szeretnék fejleszteni a játékhoz. Kicsit ilyen roguelike
> lenne. Soul Knightozok a napokban és valami hasonló élményt szeretnék. Runok. Nem karrier élmény, hanem Run élmény
> kell. Nem bajnokságon kell végigjutni, hanem stage-ken, Bossokkal, currencyvel, skillekkel, speciális, csak abban a
> runban működő cuccokkal, szinergiákkal, a draft élmény izgalmával. A játék eddigi meglévő mechanikáit használjuk.
> Mindent használunk, amink van, csak okosan. Trükkösen. Lehetne kicsit storybased is akár. […] Legalább 3 jól
> kidolgozott, működőképes tervet szeretnék látni. De lehetnek emellett nem kidolgozott, csak halvány tippek, ötletek is."

**Tartalom:**
- 0. Mitől roguelike a roguelike, és mit tudunk ebből már most
- 1. A közös alap (mind a négy terv erre épül)
- 2. „A" terv: Senkiből Legenda (történetes, egy játékossal indulsz)
- 3. „B" terv: A Kupalabirintus (tiszta roguelike: térkép, osztályok, ereklyék, bossok)
- 4. „C" terv: Az Időgép-kupa (korszakokon át, a legyőzöttektől „zsákmányolt” legendákkal)
- 5. „D" terv, félig kidolgozva: Szellemliga (aszinkron PvP, bolt és összeolvasztás)
- 6. Halvány ötletek
- 7. Összevetés, javaslat, döntések

**Névütközés:** a játékban a „Run” már foglalt. A karrier **Run-szintje** a kezdő osztálytól a D1-ig tartó utat méri
(lásd `A RUN-SZINT A LIGAPIRAMISBAN`). Az új módnak más név kell, különben a felületen és a kódban (`run…` függvények)
összekeveredik a kettő. Ebben a dokumentumban **futam** a neve. Játékbeli név-javaslatok: **Portya**,
**Expedíció**, **Vándorút**.

---

## 0. Mitől roguelike a roguelike — és mit tudunk ebből már most

A Soul Knight (és a műfaj: Slay the Spire, Hades, Super Auto Pets) élménye hét összetevőből áll. Mindegyikre van
már nálunk működő alkatrész:

| Az élmény összetevője | Soul Knight | Ami nálunk már megvan (és erre használjuk) |
|---|---|---|
| **Rövid, újrakezdhető futam** | 20–40 perc, halál = vége | a meccsmotor gyors módja (`matchSpeed`, végigjátszás), külön mentési helyek (`mentési helyek`, szobánként) |
| **Karakter egyedi képességgel** | lovag, tolvaj, mágus … | a 8 csapatstílus / filozófia (Bombázók, Beton, Villám, Tiki-taka, Harmónia, Gegen, Panzer, Sztárom a párom), az akció-képességek (Sortűz, Phalanx, Száguldás, Tankoljunk, Egyensúly), a Szóló, a Kígyó, a Csukafejes, a Szitálós |
| **Választás 1 a 3-ból** (buff, fegyver) | szobák után | a talizmán-húzás (kínálat, pity, szerencse), a skill-sorsolás, a nehéz kihívás 2-ből-3 jutalma, a kezdő draft |
| **Zsákmány** | fegyverek, ládák | a 6 szintű ládák (Közönséges → Mitikus, 5 fizetőeszköz), a scout-felfedezés, a sztárpiac, a legendás Magyah-igazolás |
| **Csak a futamban élő cuccok** | buffok, fegyverek | a talizmánok (alaphatás + special, 67%-ukon special, összeolvasztás), a boostok, a Champion-kártyák, a kölcsönjátékosok (számláló, visszaküldés) |
| **Szinergiák, build** | fegyver + buff kombók | a 28 szinergia-pár (a motorban él, saját 3D góllal), a hármas kombók terve, a csapatszerepek, a párkémia / szárny-kémia, a taktika-illeszkedés, a 8 csúszka |
| **Bossok, fázisokkal** | szint végi főellenség | a 350 történelmi keret (1940-es évek – 2020-as évek), a kupadöntők (kupa-HUB, ünneplés), az ellenfél-szorzók (`busOppMult`, `dialMul("opp")`, villám, kiállítás), a sorsdöntő meccs és a hős-skillek |
| **Meta-haladás + nehezítés** | kert, kristályok, új hősök | a nehézségi skála (célrés, 5.1 → 10.5), a mérföldkövek, a kártyapont, a Stylist (arcok, mezek, címer) |

**A felismerés:** nem kell új motor. Minden kész, egymás mellett, a karrierbe bekötve. A feladat az, hogy egy
**futam-keretbe** rendezzük őket, és a karrier lassú, egész szezonos ritmusát gyors, döntésről döntésre haladó
ritmusra cseréljük.

Két rejtett kincs, ami ezt olcsóvá teszi:
1. **A Kezdő út kapuzó motorja** (`S.kut`, `kutMenuKapu`, szakaszok, feladatok, leckék, a menüpontok fokozatos
   nyitása, „nagy jelzés” szakasz-végen) egy **kész szakaszos haladás-rendszer**. Egy futam fejezetei / emeletei ugyanígy
   működhetnek: cél, teljesítés, nyitás, ünnepélyes jelzés.
2. **A kupa-párharc gépezete** (`EURO_COMPS`, egymeccses döntő, kupa-HUB, kupa-ünneplés 7 szinttel) egy **kész
   boss-harc keret**: egyetlen, nagy tétű meccs, ünnepléssel a végén.

---

## 1. A közös alap (mind a négy terv erre épül)

### 1.1 Technikai váz
- **Nem új `gameMode`.** A 351 `gameMode==="career"` feltétel miatt egy új mód mindenhonnan kiesne. A futam egy
  **karrier-almód**: `gameMode="career"` + `S.futam={tipus,mag,…}`, pontosan úgy, ahogy a Kezdő út `S.kut`-ként él a
  karrierben. A kapuzás (`kutMenuKapu`-minta) dönti el, mi látszik a menüben.
- **Saját mentési hely** (`futam`), a karrierek mellett. A futam vége (győzelem vagy bukás) után a hely kiürül.
  Ami megmarad, az a meta-állapot: külön kulcs, mentési helytől független.
- **Mag (seed):** minden futamnak van egy mag-ja. A jelenetek már most determinisztikusak (`kamMag`, `faceHash`).
  Ha a térkép, a draft és az események is a magból jönnek, a futam **megosztható** (az átviteli kód már létezik),
  és készülhet **napi futam** (mindenkinek ugyanaz).
- **A meccs tempója:** a sima csomópont gyors szimuláció. Csak a döntő pillanatok (gól, nagy védés) kapnak 3D
  jelenetet, a nyitó és záró kép marad. A boss-meccs élőben megy, teljes 3D-vel, és az óra áll a jelenetekre.
  Egy futam így **45–75 perc**.

### 1.2 A három „erőforrás” (a Soul Knight HP / pajzs / energia mintájára)
| | Mi az | Miből épül |
|---|---|---|
| ❤️ **Hit** (életerő) | a szurkolók hite; vereség −2, döntetlen −1, 0-nál vége a futamnak | a lelátó-rendszer (szurkolói hangulat, lelátó-reakciók) adja a látványt |
| 🛡️ **Kegyelem** (pajzs) | egy vereség hitvesztését elnyeli | a talizmánok Kegyelmi kártyája (most: elbukott kihívás büntetését engedi el) |
| ⚡ **Lendület** (energia) | ebből „sütöd el” az akció-képességeket és a csúszka-terveket a meccs előtt | a morál és a forma (most is meccsről meccsre mozog) |

### 1.3 Valuták
- **Futam-érme** 🪙 (csak a futamban): gól, tiszta lap, győzelem, esemény ad, a bolt viszi. A ládák befizetési
  valutáinak logikája (ár × szorzó) újrahasznosítható.
- **Meta-valuta** 💠 (a futamok között marad): a futam végén a megtett úttal arányosan. Ebből nyílnak az új
  osztályok, kezdő hősök, ereklyék, kezdő bónuszok, és a következő nehézségi fokozat.

### 1.4 Nehezítés: a „Hőfok”
A meglévő **nehézségi skála** (célrés, `nf` 5.1 → 10.5) a kész „ascension”-rendszer. A meta-menüben fokozatonként nyílik:
- **Hőfok 0:** 5.1-es mezőny;
- **Hőfok 1–10:** egy-egy fokozattal erősebb, és minden fokozat egy plusz szabályt hoz (pl. drágább bolt, kevesebb
  Hit, a bossnak két fázisa van, a draftban csak 2 kártya).

A szabályok a meglévő szorzókkal megírhatók.

---

## 2. „A" terv: **Senkiből Legenda** — történetes vándorút, egyetlen játékossal indulsz

> A te ötleted, átgondolva: egy játékos útja egy saját klubig, és onnan a csúcsig. A karrierből ismert rendszerek
> fejezetről fejezetre **nyílnak meg**, mint egy RPG képességfája.

### 2.1 Az élmény egy mondatban
Egy ismeretlen fiatal vagy, egy bőrönddel. Öt fejezet alatt barátokat szerzel, klubot váltasz, saját csapatot
alapítasz, filozófiát választasz, és a végén legendás csapatokkal mérkőzöl. Minden futam más történet, mert más a
hősöd, mások a társaid és más az útvonal.

### 2.2 A hős — a futam „karaktere”
A futam elején **3 hősből választasz 1-et** (a meta-haladással egyre több nyílik). Minden hős egy poszt, egy
**egyedi kezdő képesség**, és egy **hiba**:

| Hős | Poszt | Egyedi képesség (meglévő) | Hiba (meglévő mechanikából) |
|---|---|---|---|
| A Cselgép | szélső | **Szóló** (önző: −gólpassz, +gól, formafüggő) | gyenge szerelés → több kapott gól, ha ő a pályán |
| A Fejelő | csatár | **Csukafejes** | lassú → a Villám-ellenfelek ellen gyengébb |
| Az Ágyú | védő | **Ágyúgolyó** (szabadrúgás) | lapveszély (fegyelmi visszaesés) |
| A Karmester | középpályás | **Sebészi passz** + kapitányság korán | kicsi a gólsúlya |
| A Fal | kapus | **Szöcske** / bravúrok | nem lehet kapitány a 3. fejezetig |
| Az Örökifjú (meta) | bármi | **ICE COLD** (tizenegyes) | 33 éves: fejezetenként öregszik |

A hős a futam alatt **XP-t gyűjt**: játékperc, gól, gólpassz, MVP. A hírnév a **Sztárom a párom** filozófia
**Híresség**-rendszeréből jön: kommentátori megjegyzés, meccs embere, rangadó. Szintlépéskor 1-et választasz 3
képesség-fejlesztésből (a skillfa és a skill-sorsolás újrahasznosítva).

### 2.3 A fejezetek (a stage-ek)
Minden fejezet **3–5 meccs + 1–2 nem-meccs csomópont + 1 boss**. A fejezet célja a történetből jön, és a teljesítése
nyit meg új rendszert (a Kezdő út kapuzó motorja).

| # | Fejezet | Cél (stage-cél) | Mi nyílik meg | Boss |
|---|---|---|---|---|
| 1 | **A jövevény** — egy D6-os grundcsapat próbajátékosa | érj el **bizalmat** (kezdőcsapatba kerülés: a meccs-rating mozgatja), és szerezz **egy barátot** (párkémia ≥ 2. fázis egy társsal) | a **kémia-képernyő** és a **barát** (a párkémia panel) | **A Nemezis**: a riválisklub sztárja; meg kell előznöd a meccs embere versenyben |
| 2 | **Az átigazolás** — a barátoddal együtt egy nagyobb klubhoz | **draft**: a klub 11 emberéből 3 kör „1 a 3-ból”, kik legyenek a szövetségeseid; kapitányság | **kapitány**, **csapatszerepek** (szabadrúgás-, tizenegyes-rúgó) | **A rangadó**: a helyi rivális egy kupameccsen (kupa-párharc keret) |
| 3 | **Az alapítás** — a szövetségeseiddel saját klubot alapítotok | válassz **5–6 embert** a vándorútról, a többit **kígyó-draft** tölti ki 3 rivális alapító ellen (ők is húznak: izgalom, elvihetik a kiszemeltet) | **Stylist** (név, címer, mez — a saját klub megszületik), **felállás**, **taktika** + csúszkák | **Az első bajnoki rangadó** |
| 4 | **A filozófia** — a csapat kitalálja, ki ő | **csapatstílus-választás** (1 a 3 felajánlottból, a keretedhez illők közül); egy **szinergia** bekapcsolása (2. stílus) | **stílus-skillfa** (sűrítve), **akció-képesség**, **szinergia-gól** | **A stílus próbája**: a választott stílus ellenpólusa (pl. Tiki-takára Beton-busz) |
| 5 | **A legendák útja** — elágazó útvonal a csúcs felé | 2–3 elágazás: Európa (kupák), a Szuperliga, vagy a „sötét út” (Átkos meccsek, nagy zsákmány) | **sztárpiac**, **ládák**, **talizmán-összeolvasztás** | **Végső boss**: egy **legendás csapat** a 350 történelmi keretből (pl. 1954 Aranycsapat), két fázissal |

### 2.4 A meccsek, amikor csak egy játékos a tiéd (1–2. fejezet)
**Probléma:** a meccsmotor csapatot szimulál, a hős hatása egy a 11-ből.

**Megoldás meglévő eszközökkel:**
- A hős a **kijelölt sztár**: a Sztárom a párom súlyai, a Szóló gólsúlya és a szerepkiosztás teszi őt a meccs
  középpontjává.
- A **meccs előtti döntés** is a tiéd. 1 a 3-ból választasz a hős „meccs-tervéből”, ezek a meglévő csúszkák egy-egy
  rögzített állása: „Végig a szélen”, „Hátul segítek”, „Lövöm, ha lehet”.
- **Meccs közben 1–2 „pillanat”:** az óra megáll egy jelenetnél, és dönthetsz („Lövöd vagy passzolod?”). A párharc
  már tud ilyet, a sorsdöntő pillanatok és a clutch-hős logikája szintén.
- **A meccs értékelése** a hős szemével: a mx-elemzés (`mxVege`) mondja meg, mennyit tett hozzá.

### 2.5 Csak a futamban élő cuccok
- **Babonák** (a talizmánok átnevezve, futamra): pl. „Szerencsezokni: a hős első lövése +x%”, „A nagymama sálja:
  idegenben +1 morál”. Alaphatás + special, összeolvaszthatók.
- **Ígéretek** (a kihívás-motorból): „Ha a következő 3 meccsen gólt szerzel, a barátod is jön a következő klubba”.
  A kihívás jutalma és büntetése itt a történetet viszi.
- **Öltözői események** (az öltöző-napló és az átigazolási események kaszinó-pörgetője): a vándorút véletlen
  „szobái”, pl. „Az edző kedvence”, „Botrány a sajtóban”, „Egy ügynök keres”.

### 2.6 Szinergiák
A futamban szinergiát ad:
- a **hős képessége + a barát posztja** (szárny-kémia, Csukafejes + tökéletes beadó);
- a **párkémia** (a barát a futam elejétől végig veled van);
- a **stílus-pár** (28 szinergia);
- a **babonák** egymással (a talizmánok kombói).

A cél: a 4. fejezetre egy olyan csapat álljon össze, aminek **története** van.

### 2.7 Bukás, hossz, meta
- **Bukás:** elfogy a Hit, vagy a hős **bizalma** nullára esik (szerződésbontás).
- **Hossz:** 18–24 meccs, ~60–80 perc.
- **Meta:**
  - új hősök;
  - „Legenda-könyv”: a futamok végén megszületett klubok gyűjteménye, címerrel, mezzel, a hős arcával (Stylist);
  - kezdő babonák;
  - a Hőfok.

### 2.8 Mibe kerül (becslés)
| Rész | Meglévő alap | Új munka |
|---|---|---|
| fejezet-motor, kapuzás | Kezdő út (`S.kut`) | fejezet-definíciók, célok |
| a hős | Híresség, Szóló, szerepek, skill-sorsolás | hős-XP, szintlépés-választó |
| klubváltás, draft | kezdő draft, careerPool, SQUADS | „1 a 3-ból” draft-kör, kígyó-draft AI-riválisokkal |
| alapítás | Stylist, klubarculat | az alapítás jelenete (3D-ben) |
| boss | kupa-párharc, kupa-ünneplés | boss-szabályok (lent, a B tervben) |

Ez a legnagyobb a négy terv közül (**L**), mert a hős-centrikus 1–2. fejezet új nézőpont a motorban.

---

## 3. „B" terv: **A Kupalabirintus** — tiszta roguelike, térképpel

> A legközelebb a Soul Knight / Slay the Spire élményhez. Rövid, újrajátszható, buildekről szól. **Ezt javaslom
> elsőnek** (lásd 7.).

### 3.1 Az élmény egy mondatban
Választasz egy **osztályt** (filozófiát), draftolsz egy keretet, és egy elágazó térképen három emeleten át harcolsz
a Labirintus Kupájáért. Minden emelet végén egy legendás csapat a boss. Minden döntés a buildről szól: kit veszel,
melyik ereklyét viszed, melyik stílust párosítod.

### 3.2 Osztályok = a 8 filozófia
A futam elején **1 osztály a 3 felajánlottból** (a meta nyitja a többit). Az osztály ad:
- egy **kezdő akció-képességet**: Bombázók → **Sortűz**, Panzer → **Tankoljunk**, Harmónia → **Egyensúly**,
  Villám → **Száguldás**, Beton → **Phalanx**, Tiki-taka → **passzrekord**, Gegen → **letámadás-gól**,
  Sztárom a párom → **a kijelölt sztár és a Híresség** (a sztár köré épül a build);
- egy **taktikát** (a 6 közül, kész ismertséggel);
- egy **passzívot** (a stílus 1. szintű skilljei).

A futam közben **szintlépésnél** jön a **2. és a 3. stílus** (a stílus-slotok már léteznek). A szinergia-párok így
**menet közben** kapcsolnak be. Ez a build-építés gerince: „Villámmal kezdtem, a 2. emeleten Gegent vettem mellé →
bekapcsolt a pár szinergiája”.

### 3.3 A draft (a „fegyverválasztás”)
- **Kezdés:** 11 kör, posztonként „1 a 3-ból” a careerPool-ból és a történelmi keretekből, vegyesen. A kártyák
  ritkasága a ládák 6 szintje szerint (Közönséges → Mitikus) látszik.
- **Menet közben:** minden győzelem után **„1 a 3-ból” jutalom**:
  - egy játékos;
  - egy ereklye;
  - vagy futam-érme.

  Ritkábban egy edző (a `COACHES` listából, az edző-szintezéssel) vagy egy stábtag (személyi edző).

### 3.4 A térkép
Három emelet, emeletenként 7–9 csomópont, elágazó utakkal (a Slay the Spire mintájára). A csomópont-típusok, mind
meglévő rendszerből:

| Ikon | Csomópont | Mi történik | Miből épül |
|---|---|---|---|
| ⚽ | **Meccs** | gyors szimuláció; jutalom: 1 a 3-ból | meccsmotor |
| 💀 | **Elit meccs** | erős ellenfél egy **Átokkal** (pl. „a második félidőben 10 emberrel kezd”); jutalom: biztos ereklye | ellenfél-szorzók, kiállítás |
| ❓ | **Esemény** | öltözői esemény, kaszinó-pörgető, „ördögi alku” (pl. +2 Rating a sztárnak, cserébe a POT-ja feleződik) | öltöző-napló, átigazolási események |
| 🛒 | **Bolt** | játékos, ereklye, skill-újrasorsolás futam-érméért | sztárpiac, ládák |
| 🏕️ | **Edzőtábor** | vagy Hit-visszatöltés, vagy egy skill szintlépése, vagy összhang-edzés egy párnak | edzésterv, összhang-edzés |
| 📦 | **Kincs** | láda nyitása (a 6 szint esélyeivel) | ládarendszer |
| 👑 | **Boss** | élő meccs, teljes 3D, két fázis | kupa-párharc + boss-szabályok |

### 3.5 Ereklyék = talizmánok, futamra hangolva
A talizmán-rendszer (alaphatás + special, Tiszta talizmán ×1,25, összeolvasztás, pity) **szóról szóra** ereklye-rendszer.
- **Csak a futamban élnek.**
- **Két új fajta:**
  - **Átkos ereklye:** nagy pro + nagy con, a talizmán pro/con párosai alapján, pl. „Kockázati tőke”;
  - **Szinergia-ereklye:** csak két meghatározott stílus mellett él.
- **Összeolvasztás:** két azonos ereklyéből egy erősebb (a talizmán-fúzió kész).

### 3.6 A bossok — a játék legjobb tartalma: a 350 történelmi keret
Minden boss egy **legendás csapat**, és egy **boss-mechanika**. A mechanikák mind a meglévő szorzókkal írhatók:

| Boss (példa) | Mechanika | Ellenszer (a játékos döntése) | Meglévő alkatrész |
|---|---|---|---|
| **A Betonfal** (catenaccio-korszak) | 60. percig buszt állít: a gólesélyed felezett | pontrúgás-csúszka, Ágyúgolyó, Kígyó | `busOppMult`, setpiece-csatorna |
| **A Gépezet** (totális futball) | minden félidőben taktikát vált | széles csúszka-terv, Harmónia | taktika-váltás, `dialMul` |
| **A Galaktikusok** | 3 sztár: +gólsúly; de lapveszély | letámadás (Gegen) | kiállítás-rendszer |
| **A Villámok** | 70. perc után durva sebesség | erős védővonal, Fogd meg a söröm | villám, `villamFadeOpp` |
| **2. fázis (minden bossnál)** | ha félidőben vezetsz, a boss „feldühödik”: +ellenfél-gólesély, Mindent bele csúszka | a Sorsdöntő meccs hős-skilljei (Mire várunk még?) itt kapnak értelmet | sorsdöntő meccs, clutch |

A boss előtt az **edzői elemzés** (`mx`, gólforrások) „felderítési jelentést” ad: megmondja a boss gyengéjét. A
játékos dönt.

**Végső boss:** egy **minden idők XI** a 350 keretből, vagy (meta-titok) **a te egyik korábbi futamod
csapata** (lásd D terv: szellemek).

### 3.7 Hossz, bukás, meta
- **Hossz:** 3 emelet × ~6 meccs + 3 boss ≈ **20 meccs**, ~50–70 perc.
- **Bukás:** a Hit elfogy.
- **Meta:**
  - új osztályok;
  - kezdő ereklyék;
  - a Hőfok 0–10 (a nehézségi skála);
  - „Trófeaterem”: a legyőzött bossok kupái, a kupa-ünneplés trófeaképernyőjével.

### 3.8 Mibe kerül (becslés)
| Rész | Meglévő alap | Új munka |
|---|---|---|
| futam-keret, mentés | `S.kut` mintája, mentési helyek | `S.futam`, a meta-tár |
| térkép | — | térkép-generátor (magból), térkép-képernyő |
| draft, 1 a 3-ból | talizmán-kínálat, skill-sorsolás, kezdő draft | egységes „választó” felület |
| ereklyék | talizmán-motor | futam-élettartam, átkos és szinergia-fajta |
| bossok | SQUADS, kupa-párharc, szorzók | boss-szabályok, 2. fázis, felderítési jelentés |
| osztályok | 8 stílus, akció-képességek, stílus-slotok | menet közbeni stílus-felvétel |

Közepes méret (**M**). A legtöbb rész kész, a térkép és a választó felület az új.

---

## 4. „C" terv: **Az Időgép-kupa** — korszakokon át, a legyőzöttektől „zsákmányolt” legendákkal

> Ez a legeredetibb, és a játék **egyedi kincsére**, a 350 történelmi keretre épül. Ilyet más focijáték nem tud.

### 4.1 A történet
Egy titokzatos kupa: **az Időgép-kupa**. A klubod (a Magyah, egy névtelen mai csapat) korszakról korszakra utazik,
és mindegyikben a kor legnagyobbjaival mérkőzik. A szabály egyszerű: **akit legyőzöl, annak egy játékosa veled
tarthat**, de csak kölcsönbe, mert az idő visszahúzza.

### 4.2 A korszakok (a stage-ek)
Hat korszak, mindegyikben 3–4 meccs a kor kereteiből és egy **korszak-boss** (a kor legendás csapata).
Minden korszaknak **saját szabálya** van, a meglévő mechanikákkal:

| Korszak | Keretek (db) | A korszak szabálya | Meglévő alkatrész |
|---|---|---|---|
| **1950-es évek** | 6 (+1 a 40-es évekből) | nincs csere, kötött WM-felállás; a gól több (a mezőny laza) | cserék kikapcsolása, felállás-zár |
| **1960-as évek** | 17 | catenaccio-bossok (busz); a kapusok erősebbek | `busOppMult` |
| **1970-es évek** | 24 | a totális futball: a taktika-ismertség gyorsabban nő | taktika-ismertség üteme |
| **1980-as évek** | 31 | kemény belépők: több lap, több sérülés | kiállítás, sérülés-esélyek |
| **1990-es évek** | 55 | a hazaadás-szabály: a busz-csúszka gyengébb; a Bosman: a bolt olcsóbb | csúszka-szorzó, bolt |
| **2000-es / 2010-es évek** | 80 + 85 | Gegen és Tiki-taka korszak; VAR: több VAR-esemény | stílusok, VAR-esemény |
| **Döntő: az időn kívül** | mind | **Minden idők XI** vagy a 2020-as évek szuper-bossa | — |

### 4.3 A zsákmány: legendák kölcsönbe (a Soul Knight „fegyverfelvétele”)
- Minden győzelem után a legyőzött csapat XI-éből **1 a 3-ból**: ő **időkölcsönbe** jön hozzád.
- Az **időkölcsön** a meglévő **kölcsön-mechanika** (számláló, visszaküldés, nem eladható): **3 meccs** után
  „visszahúzza az idő”.
- Az **Időhomok** ⏳ (a futam-valuta) hosszabbít egy kölcsönt, vagy **véglegesít** egy legendát (drága).
  Ez az örök dilemma: kit tartasz meg?
- **Anakronizmus:** egy 1950-es legenda a mai motorban él. A kártyája (Rating, attribútumok) a SQUADS-ból jön,
  az arca a Stylistból, a meze a saját korszakáé (a mez-rendszer).

### 4.4 Szinergiák az időn át
- **Klubhűség:** két legenda ugyanabból a klubból (más korszakból) → párkémia azonnal 2. fázison.
- **Nemzet:** 3+ azonos nemzetiségű → csapat-bónusz (a nemzetiség-adat a keretekben él).
- **Korszak-hármas:** 3 legenda ugyanabból a korszakból → a korszak szabálya **nálad is** él (pl. 70-es évek:
  gyorsabb taktika-tanulás).
- **„Mester és tanítvány”:** a mai fiatal (az akadémia-logika) egy legenda mellett gyorsabban fejlődik
  (személyi edző mechanika).

### 4.5 Bossok és történet
- **A korszak-boss:** a kor ikonikus csapata, a 3.6-os boss-mechanikákkal (a Betonfal a 60-as években, a Gépezet a
  70-esekben …).
- **Történet-szálak** a jelenetsávban és 3D jelenetekben: „Az időutazó” (egy titokzatos edző, aki minden korszak
  elején megjelenik és tanácsot ad: ő a narrátor).
- **A végső csavar:** a döntő ellenfele **a te klubod a jövőből**, a meta-mentésben tárolt korábbi futamaid legjobb
  csapata (lásd D terv: szellemek).

### 4.6 Hossz, bukás, meta
- **Hossz:** 6 korszak × 4 meccs ≈ **24 meccs**, ~60–80 perc.
- **Bukás:** a Hit elfogy, vagy egy **paradoxon**: ha egyszerre túl sok legenda van a pályán (pl. 6+), a Hit
  meccsenként fogy. Ez hajtja a kölcsön-dilemmát.
- **Meta:**
  - **Legenda-album:** minden legenda, akit valaha véglegesítettél, a kártyájával;
  - kezdő korszak-választás;
  - Hőfok.

### 4.7 Mibe kerül (becslés)
A SQUADS, a kölcsön, a mezek, a nehézség készen állnak. Új munka:
- a **korszak-szabályok** (6–7 darab, szorzókkal);
- az **időkölcsön** (a kölcsön-számláló átnevezése és a hosszabbítás);
- a **korszakonkénti ellenfél-kiválasztás** (a keretek évszám szerint);
- a **narrátor-jelenetek** (3D).

Méret: **M**. A B terv bossaira épül, ezért B után nagyon olcsó.

---

## 5. „D" terv (félig kidolgozva): **Szellemliga** — aszinkron PvP, a Super Auto Pets mintájára

- **A mag:** 10 győzelemig vagy 3 vereségig tart. Minden kör: bolt (5 játékos és 2 ereklye, újrasorsolás érméért),
  majd egy meccs egy **másik játékos ugyanebben a körben elmentett csapata** (a „szelleme”) ellen.
- **Összeolvasztás:** 3 azonos kártya → 1 csillagos változat. A **Champion-kártya** (+Rating) és a talizmán-fúzió
  logikája kész.
- **Miért jó:** a PvP párharc motorja már szinkronizál két gépet. A szellemhez csak egy kis tároló kell (a
  Firebase már be van kötve a jegyzetekhez). Valódi ellenfél, valós időben várakozás nélkül.
- **Kockázat:** a tároló biztonsága (bárki írhat; a jegyzetekhez hasonló szerző-szűrés kell), és a csalás (egy
  mentett csapat hamisítható) → szerver-oldali ellenőrzés vagy „csak barátok szellemei” mód.

---

## 6. Halvány ötletek (nem kidolgozva)

1. **Napi futam:** mindenkinek ugyanaz a mag; a ranglista a Hit és a meccsszám alapján. Az átviteli kód a megosztást
   már tudja.
2. **Egy meccs = egy labirintus:** a 90 percet hat 15 perces „szobára” bontja. Minden szoba után 1 a 3-ból döntés:
   csere, csúszka, akció-képesség elsütése. A futam egyetlen hosszú meccs.
3. **Kapus-futam:** csak a kapust irányítod; a bravúrok és a tizenegyes-párbajok a „harcok”. A Szöcske és a
   büntetőpárbaj kész.
4. **Akadémia-futam:** csak 16–18 évesek; a POT gyorsan nő, de a meccsek kegyetlenek. Az ifiakadémia célzási
   rendszere a draft.
5. **Fordított futam:** a legerősebb kerettel indulsz, és minden emeleten **el kell adnod** egy játékost (az eladási
   rendszer). Ki marad a végére?
6. **Edző-osztályok:** a `COACHES` edzői mint karakterek, saját edző-képességgel és edző-XP-vel.
7. **Átok-modifikátorok** (Hades „Heat”-je): választható nehezítések a futam elején, a jutalom szorzójáért:
   „Nincs csere”, „Minden piros lap kétszer annyit ér”, „A Hit 5-ről indul”.
8. **Közös futam** (a közös karrier szobája): két játékos ugyanazt a futamot vezeti, egymás mellett. Az egyik a
   védelmet, a másik a támadást draftolja, és a bossnál együtt döntenek.
9. **A jelenetsáv szereplői mint NPC-k:** a Scout, az Edző, a Stylist kereskedőként, kincsőrként, kihívóként
   jelenik meg a térképen (a jelenetsáv kivágott karakterei már megvannak).
10. **Sötét út:** egy elágazás, ahol minden meccs elit és minden jutalom átkos ereklye. A kockázat-szerető build útja.
11. **Az ellenfél is draftol:** a riválisok a draft-körökben **előtted** vihetik el a kiszemeltet, és a végén veled
    játszanak. Bosszúmeccs.
12. **Futam-mérföldkövek:** „Nyerj Hit-veszteség nélkül egy emeletet”, „Győzd le a Betonfalat busz-csúszka nélkül”.
    A mérföldkő-motor és a felugrója kész.
13. **Legenda-kártya mint jutalom a karrierbe:** a futamban véglegesített legenda a karrierben egyszer
    **Legendás Magyah-igazolásként** (a ládák csúcsjutalma) megjelenhet. Összeköti a két módot, de nem borítja a
    karrier egyensúlyát (egyszeri, ritka).

---

## 7. Összevetés, javaslat, döntések

| | A — Senkiből Legenda | B — Kupalabirintus | C — Időgép-kupa | D — Szellemliga |
|---|---|---|---|---|
| Az élmény | történet, RPG-fejlődés | tiszta roguelike, build | felfedezés, nosztalgia, zsákmány | versengés |
| A Soul Knight-hoz | közepes | **nagyon közel** | közel | távolabb (autobattler) |
| Újrajátszhatóság | közepes (a történet ismétlődik) | **magas** | magas | **nagyon magas** |
| Egyediség | jó | jó | **kiemelkedő** (350 keret) | jó |
| Méret | L | **M** | M (B után S–M) | M + szerver |
| Kockázat | a hős-nézőpont új a motorban | a térkép-UI | a korszak-szabályok egyensúlya | tároló, csalás |

**Javaslat: B → C → A, a D később.**
1. **A B terv építi fel a közös alapot:** futam-keret, mentés, meta, térkép, „1 a 3-ból” választó, ereklyék,
   bossok, Hőfok. Ez minden más módnak is kell.
2. **A C terv a B-re „téma-csomagként” ül rá:** ugyanaz a térkép és boss-motor, de korszakokkal, időkölcsönnel.
   Kis plusz munka, nagy egyediség.
3. **Az A terv** a legnagyobb, és a legtöbbet akkor ad, ha már van mire építeni (a hős egy osztály lehet a B-ből).

**Egy MVP (első játszható változat) a B tervből, 4 lépésben:**
1. Futam-keret: `S.futam`, saját mentési hely, Hit, futam-érme, vége-képernyő.
2. Draft és választó: 11 körös kezdő draft és a győzelem utáni „1 a 3-ból”.
3. Térkép: 1 emelet, 4 csomópont-típus (meccs, elit, bolt, boss) és egy boss (Betonfal).
4. Ereklyék: a talizmán-motorból 10 futam-ereklye; meta: 1 új osztály nyitható.

Utána jön a 3 emelet, az összes csomópont-típus, a 4–6 boss és a Hőfok.

**Amiről neked kell döntened:**
1. **Melyik terv(ek)** — elfogadod a B → C → A sorrendet?
2. **A mód neve:** Portya, Expedíció, Vándorút, vagy más? (A „Run” foglalt.)
3. **A tempó:** a sima csomópont gyors szimuláció legyen 3D-s kiemelésekkel (javaslat), vagy minden meccs élőben?
4. **A meta erőssége:** csak új lehetőségeket nyisson (osztály, ereklye), vagy nyers erőt is (kezdő +Rating)?
   A műfajban az előbbi az egészségesebb.
5. **Kapcsolat a karrierrel:** legyen-e a 6/13. ötlet (egy legenda átjöhet a karrierbe), vagy maradjon teljesen külön?
