# Portya: fejlődés, ereklyék és krónika — 1.0.13.17.00

Hét fejlesztői jegyzet egy csomagban (mind a megbízható szerzőtől), plusz a kért „légy kreatív” kiegészítések.

## A jegyzetek

### 📦 A láda játékosa (🐞 jmxi2yi2qgu4f)
KIMONDOTT KÉRÉS: „Nem lehet nem elfogadni a játékos jutalmat a győztes meccs utáni ládából, hiába 4 ratinggal gyengébb
az ajánlat. (Eleve nem kellene hogy ilyen ajánlat legyen egy jutalom ládában szerintem)"

- **Csak javítás.** A győzelem utáni láda, a Kincs, a Bolt és a Vándorló megfigyelő csak olyan játékost ajánl, aki
  erősebb annál, akit kiváltana (`portyaJatekosJutalom` → `portyaJavitE`). Ha a szokott sávban nincs ilyen, tágabb
  sávban keres. Ha ott sincs, a ládában nem lesz játékos.
- **Visszautasítható.** Kinyitás után az „Elviszem” mellett ott az „Otthagyom” gomb. A Kincs-csomópont játékosáról is
  te döntesz: „Leigazolom” vagy „Otthagyom”, ilyenkor +25 🪙 jár.

### 🤝 Összhang (🐞 jmxhr9icl9swb)
KIMONDOTT KÉRÉS: „Nem jó, hogy az összhang a portya módban annyira alacsony szintről indul. 35 körül legyen a kezdő, és
ez is gyorsítottan fejlődjön."

- **Az ok:** a draft vége bekapcsolta a `bondsSeeded` jelzőt, de magot nem vetett, így minden pár 0-ról indult.
- **Most:** `portyaOsszhangMag`. A karrier induló elemzése fut le (személyiség, közös klubmúlt) 25-ös padlóval. A sáv
  25–45, közös múlttal 62-ig, az átlag ~35–37.
- **Ütem:** a Portyában 2,2-szeres (`PORTYA_OSSZHANG_TEMPO`).
- **Futó portya:** a következő képernyőn kapja meg a magot; meglévő érték nem csökken.

### 🏟️ Stadion (🐞 jmxhr6ccugkw4)
KIMONDOTT KÉRÉS: „A stadion mérete nem változik, pedig a terv az volt, hogy minden meccs után teljesítményfüggően nő."

- **Az ok:** fix +2200/meccs volt, teljesítménytől függetlenül, és sehol nem jelent meg.
- **Most:** a növekedés teljesítményfüggő (`PORTYA_STAD_JAR`, `F.stad`), és az eredménysorban látszik:
  🏟️ +x férőhely.

  | Esemény | Férőhely |
  |---|---|
  | Minden meccs | +600 |
  | Győzelem | +1700 |
  | Gólkülönbség, gólonként (legfeljebb 4) | +350 |
  | Kapott gól nélkül | +500 |
  | Döntetlen | +500 |
  | Elit-skalp | +2200 |
  | Boss-skalp | +3800 |

- **Kiegészítés:** ha a férőhely átlépi a 3D lelátó szint-küszöbét (8 000 / 35 000), egy „🏗️ Új lelátó-gyűrű épült!”
  sor jelzi. A 3D jelenetben ekkor valóban új gyűrű épül.

### 🧬 Attribútumok és kémia-érés (🐞 jmxin2i048nqt)
KIMONDOTT KÉRÉS: „Portyázókban nincs attribútumfejlődés csak rating. Ez a passzkemia képességet jelentősen rontja. Meg a
taktika illeszkedést is. Szóval javítsuk! Legyen attribútumfejlodes és a csapatstílus kémiák épülése legyen gyorsított
az alaphoz képest (gyorsabban érjenek össze a kémia létrejötte után)"

- **Attribútumok:** a meccsenkénti fejlődési adag (`portyaFejlodes`) mostantól attribútumot is épít
  (`portyaAttrFejl`). Ez a karrier lassú, szezonra méretezett üteme mellett jár.

  | Attribútum | Szorzó |
  |---|---|
  | A poszt fő attribútuma | ×0,5 |
  | Passz | ×1,2 |
  | A többi (a sebesség kivételével) | ×0,6 |

  A specializációs sávon belül marad.
- **Mérve (1.0.13.17.02, Portya-bot, okos játék):** a változások előtt 81% volt a siker. A fő attribútum ×2,2-vel 100%
  lett, mert a fő attribútum a meccserőbe is beszámít, a Rating-fejlődés tetejére még egyszer. Fő ág nélkül 80%,
  ×0,5-tel 85%. Ezért lett szelíd a fő ág. A napló és az eredménysor mutatja: 🧬 N attribútumpont.
- **Kémia-érés:** a kémiák összeérése a Portyában a közös meccs-igény harmada (`portyaEresNeed`, legalább 2).
  Ez a passzkémia felzárkózására, a gyilkos párosra és a szárnyra vonatkozik. A felépítés eddig is azonnali volt.

### 🎽 A csapatstílus saját fejlődése (🐞 jmxhqza1mkk7l)
KIMONDOTT KÉRÉS: „Mivel nem fejlődik a csapatstílus a portya módban, így a csapatstílus csuszkák használhatatlanok.
Legyen egy sajátos fejlődése ebben a módban is a csapatstílusnak, ami a szerepek, taktikailleszkedés, eddig gyűjtött
képességek, képességgólok stb által akkumulálódik, és minden lejátszott meccsel is automatikusan fejlődik, győzelemmel
extrán."

- **Az ok:** a Portya stílusa üres fával, mérföldkövek nélkül indul, ezért a szint örökre 1 volt. Az 1. szinten a
  csúszka rossz üzlet: haszon 2,5%, kár 6%.
- **Most:** a stílusnak saját XP-je van (`F.stilXp` + állapot, `PORTYA_STILXP`). Két részből áll.

  | Forrás | Stílus-XP |
  |---|---|
  | Meccs | +6 |
  | Győzelem | +8 |
  | Elit-skalp | +10 |
  | Boss-skalp | +16 |
  | Taktika-illeszkedés 50% fölött, minden 10 százalékpontért | +4 |
  | Képességgól | +3 |
  | Nyitott szerep (állapot) | +40 |
  | Szerepszint (állapot) | +30 |
  | Skill a keretben (állapot) | +5 |

- **A szint:** a karrier küszöbgörbéjén jön, ×1,4-szer nyújtva. A `styleLevel` a Portyában ezt adja, így a csúszkák
  és a szinthez kötött stílus-elemek (pl. a Villám szárnya) is nyílnak.
- **Megjelenés:** a térképen chip mutatja (🎽 stílus N. szint · %), a szintlépést napló-sor jelzi, az eredménysorban
  +XP látszik.
- **Mérve:** a draft után ~2–3. szint, egy erős futam végére 12–14.

### 🧿 Ereklyék panel (🐞 jmxivhi039fcr)
KIMONDOTT KÉRÉS: „Kéne egy ereklyék menüpont a hUBba, de az elérhető lenne a térkép nézetből is. Itt látszódna az
ereklyék összhatása"

A HUB menüben új pont van (🧿 Ereklyék), a térképen pedig egy „Ereklyék és összhatás” gomb. A panel tartalma:

- **Egy átlagos meccsen:** a 90 perc × három állás átlaga, a gólesély és a kapott gól szorzója. Ugyanaz a számítás,
  amit a motor vödrönként hív (`portyaEreklyeMul`), így a panel nem mutathat mást, mint a meccs.
- **Csúcspillanat és leggyengébb pont:** a perc és az állás, ahol az ereklyék együtt a legtöbbet, illetve a
  legkevesebbet adják.
- **Helyzetek táblája:** kezdés, félidő, vezetés, hátrány, hajrá, elit, boss.
- **Egyéb hatások:** érme, Hit, pajzs, lendület a mostani sorozattal.
- **Ereklyénként:** mennyit tesz hozzá az átlaghoz.
- **Boss-ereklyék** és **ideiglenes hatások.**

### 📜 A portya végi összegző (🐞 jmxhp50j0hgfc)
KIMONDOTT KÉRÉS: „Beszűrődött egy kis jogvédett tartalom a portya végi animációba, ahol az összegzőn, az útvonalon a
jogvédett nevekkel vannak a csapatok. Meg amúgy is elég gagyi lett az az ábra. Valami fantáziadúsabb legyen, ami ne csak
a Bossokkal foglalkozzon, hanem statokat összegezzen a runbol, amik érdekességek"

- **Nevek:** a bossokat mindenhol a saját becenevük és ikonjuk jelöli (`portyaBossAzon`). Ez vonatkozik az első
  feliratra, a krónikára, a záróképernyő „Legyőzve” sorára és a kupa-fejlécre is. Régi naplónál a becenevet a név
  alapján keresi vissza.
- **📜 A krónika:** minden lejátszott meccs egy kő a kanyargós ösvényen, emeletenként egy kanyarral.
  - A kő színe az eredmény, a mérete a lőtt gól.
  - Az elit 💀, a boss a saját ikonjával jelenik meg.
  - A legnagyobb győzelemnél és a boss-skalpoknál cédula pattan fel, a csapat jelvénye pedig végigmegy az ösvényen.
- **🔢 „A portya számokban”:** hat csempe pattan fel egymás után. Választékuk:
  - legnagyobb győzelem, leghosszabb sorozat, kapott gól nélküli meccsek, gól/meccs;
  - a stadion növekedése, a csapatstílus szintje, képességgólok, megszerzett érme, a legritkább ereklye.
- **A záróképernyő** is kapott egy sort a fenti számokból.

## Próba
`tools/portya-jegyzetek-1-0-13-17-00-proba.js` — 18 állítás (N1–N7 + oldalhiba).
