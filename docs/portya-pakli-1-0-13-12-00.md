# 🃏 Portya: Taktikai pakli — P1 (1.0.13.12.00)

KIMONDOTT KÉRÉS: „A portya most nagyon egysíkú a taktikai részében. Nem nagyon kell piszkálni a felállást, a
taktikát, a csuszkákat. Beállítod jóra. Elindítod a meccset a legnagyobb win % beállításon, döntesz egy dolgot
meccs közben. És átveszed a jutalmat stb. Kéne valami, ami a Slay the Spire-ben pl. Annyira izgalmassá és nehézzé
teszi a játékot. Hogy ára legyen minden döntésednek, hogy a döntéseid tenyleg döntés szagúak legyenek."

A választások: „1. 3+ 1 a félidőben egy special. 2. Játékosonként 3. maradnak a csuszkák".
- 1: három menet, és a félidei különleges döntés (`PORTYA_FELIDO`) marad mellette.
- 2: az erőnlét játékosonként, a P2 része.
- 3: a csúszkák maradnak.

## A teljes terv

| Fázis | Mi | Állapot |
|---|---|---|
| **P1** | 3 menet (0., 30., 60. perc) · az ellenfél szándéka · ⚡ Lendület · 10 lapos kezdőpakli | ✓ ez a verzió; átdolgozva: 1.0.13.12.02 |
| P2 | Játékosonkénti erőnlét; a lapoknak erőnlét-ára van (a kijelölt játékosok fáradnak) · rotáció · Edzőtábor hármas választás | ✓ 1.0.13.13.00 |
| P3 | Paklitépítés: lap-jutalom győzelem után (1 a 3-ból, kihagyható) · lap eltávolítása / fejlesztése · átoklapok · osztályonkénti kezdőpakli | ✓ 1.0.13.12.02 (jutalom, átok, kidobás) · 1.0.13.13.00 (fejlesztés, osztálypakli) |
| P4 | Boss-ereklyék hátránnyal · Hőfok-módosítók · a lapok 3D jelenete | ✓ 1.0.13.13.00 |

## P1 — ami bekerült

### A meccs három menete
A Labirintus-portya meccseit (az Időgépben nincs pakli) a 0., 30. és 60. percben a játék megállítja. Mindegyik
megállásnál új **menet** kezdődik:
- 3 ⚡ Lendület;
- 5 lap a paklidból;
- az ellenfél **szándéka** erre a menetre.

A 45. perces félidei különleges döntés változatlanul megmarad.

### Az ellenfél szándéka (`PORTYA_SZANDEK`)
A meccsterven előre látszik mind a három menet szándéka („Az ellenfél terve: 1. menet ⚔️ Roham · …”). A
szándékot a portya magja sorsolja (`portyaSzandek`), és a csomóponton tárolja (`N.sz3`). Elit és boss ellen nincs
Tapogatózás.

| Szándék | Hatás |
|---|---|
| 👀 Tapogatózás | nincs |
| ⚔️ Roham | +35% az ő gólesélyük |
| 🧱 Beton | −35% a te gólesélyed |
| 🧲 Letámadás | −20% a te gólesélyed, +10% az övék |
| 🟥 Kemény játék | −10% a te gólesélyed, +60% lap |
| 🎯 Pontrúgás-csapda | +25% az ő gólesélyük |
| ⏳ Időhúzás | mindkét gólesély −25% |

### A kezdőpakli (`PORTYA_LAP`, `PORTYA_KEZDOPAKLI`, 10 lap)

| Lap | ⚡ | Hatás |
|---|---|---|
| 🧲 Letámadás ×2 | 2 | +25% gólesély; kioltja az ő Letámadásukat |
| 🚌 Buszparkolás | 1 | −35% kapott gól, −30% saját gólesély |
| 🪤 Kontra-csapda | 1 | Roham ellen +40% gólesély és −10% kapott; különben −5% gólesély |
| 🧊 Hideg fej | 1 | az ellenfél szándékának hatása feleződik |
| 💨 Szélső-hajrá | 2 | +30% gólesély, +10% kapott |
| 🧭 Türelem ×2 | 1 | +10% gólesély, −10% kapott; a Beton felét bontja |
| 🔒 Szoros emberfogás | 1 | −20% kapott; kioltja a Pontrúgás-csapdát |
| 📣 Fejmosás | 0 | +15% gólesély; csak hátrányban, és meccsenként egyszer játszható (kimerül) |

### A menet képernyője (`#ptyMenet`)
- **Fent:** a szándék, a három menet sora és a ⚡.
- **Középen:** a kéz; a lap kijelölhető, ha van rá ⚡, és megfelel a feltételének.
- **Lent:** a becslés a meccs hátralevő részére: „győzelem X% lap nélkül → Y% ezzel · döntetlen · vereség”.
- **A gomb:** „Lap nélkül megyek →” vagy „Kijátszom (n) →”.

### Szabályok a háttérben
- **Húzás:** a húzás és a keverés determinisztikus (`portyaRnd`, a meccs azonosítójával).
- **Pakli:** a kijátszott lapok a dobópakliba kerülnek; ha a húzópakli elfogy, a dobópakli visszakeveredik.
- **Visszajátszás:** a döntés a meccs-visszajátszás naplójába kerül (`mUIDontes`, `k:"ptyM"`), így újratöltés után ugyanúgy fut le.
- **Automatikus lépés:** a ⏭ átugrásnál és az automatikus játéknál a rendszer a legjobb kijátszást választja (`portyaMenetAuto`, részhalmaz-keresés).
- **A hatás helye:** a lapok és a szándék a `portyaPercMul`-ban hatnak, 5 percenként. A „kemény” szándék a lapszorzóban hat.
- **Térkép:** a térképen a „🃏 Taktikai pakli” lenyitható listája mutatja a paklit.

## Próba
`tools/portya-pakli-1-0-13-12-00-proba.js`. Amit mér:
- a szándékok;
- a szorzók;
- a lapok érvényessége, a kimerülés és a húzás;
- egy valódi meccs a 0/30/60 perces megállásokkal és a félidővel;
- az automatikus kijátszás és a visszajátszás forrása;
- hogy az Időgépben nincs pakli.

A régi meccsjátszó próbák a `tools/portya/seged.js` automatikus „Lap nélkül megyek” kattintásával futnak.
