# 🔋 Portya P2: erőnlét játékosonként · 🃏 P3: osztálypakli és lapfejlesztés (1.0.13.13.00)

KIMONDOTT KÉRÉS: „Akkor most p2-p4 is kész, vagy még nem? Ha nem akkor nyomasd." — a terv:
[portya-pakli-1-0-13-12-00.md](portya-pakli-1-0-13-12-00.md). A P2-re vonatkozó döntés: „2. Játékosonként".

Minden új szabály csak a Labirintusban él (ahol a pakli is), az Időgépben nem.

## P2 — Erőnlét (🔋)
- **Az erőnlét:** minden játékosnak 0–100 🔋 erőnléte van (`F.eron`), alapból 100.
- **A hatása:** **70 alatt** a Ratingje csökken, `(70 − 🔋) / 8`-cal. 30-nál ez −5, 0-nál −8,75. A levonás a `pOvr`-ben és a `pOvrDisplay`-ben történik, ezért a meccserőben, a HUB-ban és a pályán is látszik.
- **Fáradás és pihenés:**

  | Mi történik | 🔋 |
  |---|---|
  | Egy meccs, kezdőként | −14 (elit, boss: −18) |
  | Egy meccs, a padon vagy a keretben | +20 |
  | Nem-meccs csomópont (kitérő) | mindenki +10 |
  | Edzőtábor: 😴 Pihenés | mindenki +40, és +2 ❤️ (eddig +3 ❤️) |
  | Edzőtábor: 🏋️ Gyakorlás | a gyakorló −15 (+2 Rating) |
  | Új emelet | mindenki +50 |

- **A lapok erőnlét-ára** (`PORTYA_LAP_ERON`) a posztcsoportokra hat:
  - Letámadás: támadók és középpálya −8;
  - Szélső-hajrá: támadók −8;
  - Szoros emberfogás: védők −6;
  - Mindent bele: mindenki −6;
  - Kemény belépők: védők és középpálya −6;
  - Kontra-csapda, Hosszú labda: támadók −4;
  - Buszparkolás: védők −3;
  - Fejmosás: mindenki −3;
  - **Szusszanás: mindenki +6**.

  Az ár a lapon is látszik („🔋 −8 támadók, középpálya”).
- **Rotáció:**
  - **a pályán** minden játékos alatt erőnlét-csík van, a padlistán a 🔋 szám;
  - **a meccsterven** megjelenik a fáradt kezdők listája (a Rating-levonással) és a pihent padosoké;
  - **a 🔄 Rotálok gomb** csak ott cserél, ahol az azonos csoportú pados a posztján most erősebb a fáradt kezdőnél (`portyaRotacio`).

## P3 — Osztálypakli és lapfejlesztés
- **Osztályonkénti kezdőpakli** (`PORTYA_OSZTALY_PAKLI`): 12 lap, egy átokkal, benne az osztály saját lapjával:
  - 💥 **Ágyúzás** (Bombázók): +45% gólesély, +20% kapott;
  - 🔐 **Lakat** (Beton): ha vezetsz, −40% kapott; különben −15% kapott, −10% gólesély;
  - ⚡ **Villámkontra** (Villám): Roham vagy Letámadás ellen +45% gólesély, különben +10%.

  A lap-jutalom a saját osztálylapot kínálhatja, a másik osztályét soha.
- **Lapfejlesztés** („+” változat, `PORTYA_LAP_FEJL`): minden nem-átok lapnak van erősebb változata. Néhány példa:
  - Letámadás+: 1 ⚡;
  - Hosszú labda+: 50%;
  - Kontra-csapda+: hátrány nélkül;
  - Szusszanás+: +2 ⚡.

  Hol fejleszthetsz:
  - **Edzőtábor:** 🃏 Taktikai edzés, egy lap ingyen, a pihenés és a gyakorlás helyett;
  - **Fejlesztőközpont:** ⬆️ Lapfejlesztés, 50 🪙, és minden fejlesztés 20-szal drágább;
  - **elit lap-jutalom:** eleve fejlesztett lapokat kínál.

## Próbák
- `tools/portya-eronlet-1-0-13-13-00-proba.js`
- `tools/portya-pakli-p3-1-0-13-13-00-proba.js`
