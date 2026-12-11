# Portya: több lap, stílusonkénti kártyák, kártyák a kézben, stílus-mesterség — 1.0.13.18.00

KIMONDOTT KÉRÉS: „Növeljük a kártyák számát, marmint azt, hogy hány féle kártya van a játékban. És kicsit folytassuk a
Slay the Spire inspirációt azzal, hogy minden csapatstílus a saját kártyáit kapja mindig, kinézetre legalábbis, funkcióra
lehetnek ugyanazok, csak a leírás és a kártya kinézete legyen speciális. Legyenek a kártyák kézben tartott poziban, és
legyenek tényleg karyták. Az új kártyák funkciói pl.: 1. Az egyik cspaatilus szereppel rendelkező játékos kap egy boostot
(random). Megerősödik a csapatszerepe 50%-kal. Ára -4 erőnlét. 2. Színészkedés - 50% esély, hogy bejön, és akkor több lap
az ellenfélnek és nekünk több pontrúgás. Ha nem jön be, akkor nekünk több lap és -15% gólesély a támadóknak. Ehhez
hasonlók még jöhetnek. +Dev jegyzetek"

KIMONDOTT KÉRÉS (🐞 jegyzet jmxiw34bm4zvj): „Itt is legyen egy runok közötti fejlődési rendszer ami csapatstílusonként ad
for-okat. Pl bele lehessen nyúlni a kezdő pakliba."

## 1. Új lapok (18 + fejlesztett változataik)
43 féle lapból 61 lett (a fejlesztettek nélkül), a jutalom-készletben 16 helyett 34 van.

| Lap | ⚡ | Hatás |
|---|---|---|
| 🎽 Szerep a reflektorban | 1 | Egy véletlen, kiosztott csapatstílus-szerep a meccs hátralevő részére +50% (fejlesztve +75%). A gazdája −4 🔋. Szerep nélkül kis gólesély. |
| 🎭 Színészkedés | 1 | 🎲 50%: az ellenfél lapjai ×2,2, a mi pontrúgásaink ×2. Ha nem jön be: a mi lapjaink ×1,5 és −15% gólesély. |
| 🎯 Begyakorolt pontrúgás | 1 | Pontrúgás ×2, +5% gólesély. |
| ✋ Taktikai fault | 0 | −12% kapott gól, ×1,5 lapunk. |
| 🧤 Kapus előre! | 0 | Csak hátrányban, a 3. menettől. 🎲 30%: +80% gólesély. Ha nem: +50% az övék. |
| 🃏 Csere-joker | 1 | +12% gólesély, a támadók +8 🔋. |
| 🔍 Kiszúrt gyenge pont | 1 | +18% gólesély. |
| ©️ Kapitányi szó | 0 | Egy átkot rendez a kézből, +1 ⚡. |
| ⏳ Időhúzás | 1 | Csak vezetésnél: −30% kapott, −40% gólesély, ×1,3 lap. |
| 🚩 Lescsapda | 1 | 🎲 55%: −40% kapott. Ha nem: +30% az övék. |
| 🦅 Magas labdaszerzés | 1 | +20% / +5% kapott, a középpálya −6 🔋. |
| 🌪️ Viharos kezdés | 1 | Csak az 1. menetben: +30% / +5% kapott. |
| 🔥 Utolsó roham | 1 | A 3. menettől: +45% / +25% kapott. |
| 🧃 Frissítő szünet | 0 | Mindenki +8 🔋, húz 1 lapot. |
| 📺 VAR-kérés | 1 | 🎲 50%: pontrúgás ×1,6 és −10% kapott. Ha nem: ×1,4 lapunk. |
| 📢 A tizenkettedik ember | 1 | +10% / −8% kapott, az ellenfél lapjai ×1,4. |
| ↔️ Szélső folyosók | 1 | Beton ellen +35%, különben +10%. |
| 🧱 Dupla blokk | 1 | Pontrúgás-csapda vagy Roham ellen −30% kapott, különben −10%. |

**Új motorhorgok**
- `szerep` → `roleVal` × `portyaSzerepBoost`, a kijátszás menetétől a meccs végéig;
- `oppLap` → az ellenfél kiállításának esélye;
- `pont` → a különleges események gyakorisága, és bennük a 11-es és a szabadrúgás súlya (`portyaMenetKulcs`).

**Új feltételek:** `vezet`, `menetMin`, `menetMax` (`portyaLapJatszhato`).

## 2. Stílusonkénti lapok
A funkció közös, a név és a hangulat-szöveg viszont a futó stílusé.
- **Forrás:** `tools/lapok/skin-1-0-13-18-00.txt`, 8 stílus × 37 lap.
- **Getter:** a lap `n` mezője getter, így a kártyán, a naplóban, az overlayen és a paklilistában is a stílus neve áll.
  Példák: a Bombázóknál a Letámadás „Ostromgyűrű”, a Tiki-Takánál „Labdavadászat”.
- **Karrier:** a karrierben az alapnév marad.
- **Keret:** a keret is a stílusé (`PORTYA_LAP_KERET`): két szín, egy háttérminta és egy jelvény.

| Stílus | Keret | Minta |
|---|---|---|
| Bombázók | narancs tüzérségi | figyelmeztető csíkok |
| Beton | szürke | betonszemcse |
| Villám | sárga-kék | cikcakk |
| Tiki-Taka | türkiz | körhullám |
| Gegenpressing | vörös | karomnyom |
| Harmónia | zöld-krém | — |
| Panzer | olajzöld | terepminta |
| Sztár | lila-arany | csillámpor |

## 3. Valódi kártyák, a kézben
- **Kártyaarc (`portyaLapKartyaHtml`):**
  - költség-drágakő, név-szalag, kép-ablak a stílus mintájával és jelvényével;
  - típus-szalag, krémszínű szövegdoboz (hatás, hangulat, erőnlét-ár, feltétel);
  - „✓ X ellen” címke.
- **Méret:** a `--kw` változó adja; minden betű ehhez arányos.
- **Menet-képernyő:**
  - **legyező:** a lapok ívben dőlnek, egymásra csúsznak; a kijelölt kiemelkedik és felragyog;
  - **részletnézet:** alatta nagyban olvasható, benne a „most nem játszható” ok is;
  - **lágy tiltás:** a nem játszható lap szürke, csak megnézhető.
- **Kártyarácsok:** a jutalom, a fejlesztés, a kidobás és a mesterség ugyanezeket a kártyákat használja.

## 4. 🎓 Stílus-mesterség (jmxiw34bm4zvj)
- **Mesterpont stílusonként** (localStorage `portyaMester30_0`): minden Labirintus-futam végén
  (elért emelet − 1) + bossok + 3 a sikerért + Hőfok/2, legalább 1. A záróképernyő mutatja.
- **Költés a kezdőképernyőn**, az osztály alatt:
  - kezdőpakli-csere: bármely lap bármelyikre a saját készletből, 2 pont;
  - 🧹 átok nélküli kezdés: 4 pont;
  - ⬆️ fejlesztett osztálylap: 3 pont;
  - 🪙 +40 érme szintenként, 3 szintig: 2 pont;
  - ❤️ +1 Hit: 5 pont;
  - ⚡ +1 Lendület: 6 pont;
  - 🖐️ +1 lap a kézben: 6 pont.
- **Rang:** Újonc → Legenda.
- **Pillanatkép:** a futam induláskor pillanatképet vesz (`F.mester`).

## Próba
`tools/portya-lapok-1-0-13-18-00-proba.js` — 16 állítás.
