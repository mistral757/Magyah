# 🐞 Jegyzetek — 1.0.13.15.04

Hat jegyzet (mind a megbízható szerzőtől). Próbák: `tools/portya-jegyzetek-1-0-13-15-04-proba.js`,
`tools/jegyzetek-1-0-13-15-04-proba.js`.

## jmxgpcudigyxm, jmxgpdf0te8q6 — HUB-kártyák: hosszú nyomásos csere, felállás szerint
KIMONDOTT KÉRÉS: „A HUBban a csapat kártyás nézetében is működjön az, hogy ha egy kártyán hosszan tartom a lenyomást akkor
elindul a csere animáció és akkor itt még könnyebben lehet cserlegetni a játékosokat. Nagyon menő lenne!” — „Csak ehhez az
kell, hogy a felállásnak megfelelően legyenek elrendezve”
- **Felállás:** a kártyanézet kezdő 11-e egy kis pályán áll, minden lap a posztja helyén (`slots[i].xy`, mint a
  pályaképen). Elöl vannak a csatárok, alul a kapus, a jobb oldali játékosok jobbra.
- **Csere:** ugyanaz a gesztus és ugyanaz a csere, mint a listában (`hubDragInitBox`, `data-hubkey` a lapokon).
  - Érintéssel: hosszú nyomásra a lap „betölt” (kivilágosodik, megnő), majd felemelkedik. A másik lapra húzva a cél
    aranykeretet és ⇄ jelet kap; elengedve a két játékos helyet cserél.
  - Egérrel: megfogod és elhúzod.
  - A felemelt lap szabadon mozog (a listában csak függőlegesen).
  - A pad és a tartalékok lapjai is cserélhetők.
- **Koppintás:** a rövid koppintás továbbra is az adatlapot nyitja.
- **Javítás:** egérrel az arckép natív húzása megszakította a cserét; a lapok képei már nem húzhatók.

## jmxhbnkrnc4og — a bizonytalan lap eredménye felirattal
KIMONDOTT KÉRÉS: „Amikor portya meccs alatt olyan lapot játszok ki, aminek nem egyértelmű, hogy mi lesz a hatása, kijátszás
után azonnal legyen egy jel, ami határozottan felbukkan és jelzi, hogy bejött a pozitív vagy nem, és gyorsan kiierja az
effektet is. Akárcsak ilyen piros és zöld overlay szövegként is mehet. És a feedben is legyen ott.”
- **Bizonytalan lapok:**
  - a 🎲 kockalap: bejött vagy nem jött be;
  - a kettős lap: jó és rossz egyszerre;
  - a feltételes lap: a hatása a szándéktól vagy az állástól függ (Lakat, Villámkontra …).
- **A felirat:** kijátszáskor a képernyő felső harmadában bukkan fel, és kb. 3 másodperc után eltűnik.
  - Zöld „🎲 BEJÖTT!” vagy „✅ HAT!”.
  - Piros „🎲 NEM JÖTT BE” vagy „⚠️ GYENGÉBB HATÁS”.
  - Sárga „⚖️ KETTŐS HATÁS”.
  - Alatta a lap neve és a hatás, pl. „+60% gólesély”, „+25% gólesély · +10% kapott gól”.
- **A feed:** a menet sora is a hatással íródik: „🚀 Hosszú labda (🎲 bejött!) → +60% gólesély”.

## jmxhbztun84fs — a Boss ereje
KIMONDOTT KÉRÉS: „A Boss alapereje jóval gyengébb mint az alatta lévő meccseken a sima csapatoké. Ez béna.”
- **Az ok:** az emelet sorai −1,5-től +1,5-ig nőnek az alaphoz képest, a Boss viszont +0,5-ön állt.
- **Mostantól:** a Boss az emelet legerősebb sima sora fölött áll +1-gyel (`portyaBossD`, `PORTYA_BOSS_FELETT`). A
  12 soros emeleten ez +2,5, a végső Bossnál +3,5; az Időgép térképén ugyanígy.
- **Bot-mérés** (régi három osztály, okos lapjáték, 21 futam):

  | Mérés | Régi Boss (+0,5) | Új Boss (+2,5) |
  |---|---|---|
  | Teljes siker | 90,5% | 81% |
  | Boss elleni győzelem | — | 70% |

## jmxhgnufneo7w — ereklyék és a Ráadás-óra
KIMONDOTT KÉRÉS: „Ha az ereklyeösszeolvasztas "semmit" eredményezne, azt ne engedje megcsinálni a game. És legyenek további
ereklyék kidolgozva, izgalmasabb mechanikákkal. És legyen egy új lapfsjta, amit meccs közben lehet kijátszani, és az a
funkciója, hogy egy további kartyakijatszasi lehetőséget kapsz azon az adott meccsen a 85. Percben.”
- **„Semmi” nincs többé:**
  - Csak az a ritkaság kínálható olvasztásra, amelynek a következő fokán van még meg nem lévő ereklye (`portyaOlvJelolt`).
  - Maga az olvasztás is megtagadja, ha nem tudna újat adni.
  - Az ok az volt, hogy Epikusból 3, Legendásból 1 ereklye létezett.
- **Új ereklyék** (az Epikus fok 3-ról 8-ra, a Legendás 1-ről 5-re nő):

  | Ereklye | Ritkaság | Hatás |
  |---|---|---|
  | ✨ Ikercsillag | Epikus | döntetlen állásnál +20% gólesély, −10% kapott |
  | 🏹 Ostromgép | Epikus | gólonként +15% gólesély hátrányban (max +45%) |
  | 🧊 Hidegvér | Epikus | a 80. perc után −30% kapott |
  | 🌬️ Második szél | Epikus | második félidő: +12% gólesély, −8% kapott |
  | 🗺️ Kincsestérkép | Epikus | +15 érme minden győzelemért |
  | 🪶 Főnixtoll | Legendás | egyszer feltámaszt 3 ❤️-tel, aztán elég |
  | 🥇 Aranylabda | Legendás | +15% gólesély, +1 ❤️ minden győzelemért |
  | ⏳ Időmester | Legendás | a 80. perc után +60% gólesély, −25% kapott |
  | 🎼 A karmester pálcája | Legendás | +1 ⚡ és +1 lap minden meccsen |

- **⏰ Ráadás-óra** (új semleges lap, 1 ⚡, a lap-jutalmak között):
  - A pályán nem hat. Kijátszva a 85. percben megáll a meccs, és jön egy 4. menet (85–90'): még egyszer kijátszhatsz lapot.
  - A 3. menet lapjai a 4.-ben is hatnak, az ellenfél szándéka a 3. menet (fordult) szándéka marad.
  - Átugrásnál és automatánál a gép dönt a 4. menetben is.
  - Ráadás-óra nélkül nincs 4. menet.

## jmxgphq2gfcrk — változatos mezőny a karrier-piramisban
KIMONDOTT KÉRÉS: „Karrier módban szinte mindig ugyanazok a csapatok vannak d4, d3, d2ben stb. Nincs benne változatosság.
Nézzünk mögé, mi az oka. Legyen olyan változatos az ellenféllista, mint portyázókban. Ne kösse a mezőny összetételét
szorosan a csapatok tényleges ratingja. Persze érződjön a felfelé ívelő történet”
- **Az ok:** a világ (`pyrBuildWorld`) a klubokat szigorú erősorrendben vágta 16-os osztályokra.
  - A D1 mindig az első 16, a D4 mindig ugyanaz a középmezőny.
  - A szezon klubonként sorsolt, de egy klub ereje idényről idényre alig mozog.
  - Mindig ugyanaz a leggyengébb 19 klub maradt ki.
- **Mostantól a számok változatlanok:** a helyek Ratingje és az osztályok nyers átlaga betűre a régi. Ebből számol a rés,
  a nehézség és a Run-plafon.
- **A klubok zajos sorrendben ülnek a helyekre:**
  - Az erősorrend szerinti helyezésük ±30%-os háromszög-zajt kap (`PYR_AZON_ZAJ`), ez kb. ±1–2 osztály.
  - Mérve 6 világon: a D4 klubjai átlagosan 19%-ban egyeznek, a kimaradók is változnak.
  - A felfelé ívelő történet megmarad: a klubok saját ereje átlagban osztályról osztályra csökken (83,4 → 79,3).
- **Érintettség:** a futó karriereket nem érinti (a világ a mentés része), csak az új karrierek mezőnye változatosabb.
