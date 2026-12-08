# 🃏 Portya: Taktikai pakli — átdolgozás (1.0.13.12.02)

KIMONDOTT KÉRÉS: „ez a kártya mechanika jelenleg csak még egyszerűbbé teszi a játékot, mert tudom mit akar
csinálni az ellenfél, és könnyedén tudok rá reagálni. Akkor talán jobban működne, ha a lapjaim között több lenne a
kettős hatású (negatív is), a semleges lap, a special lap, ami nem kifejezetten gólesélyekkel játszik, hanem sokkal
kevésbé megbízható módon hat, és lennének lapok, amiktől szabadulni kéne, vagy egyáltalán lenne egy handünk, ami nem
minden eseménynél frissül, hanem az van, ami van, és abból gazdálkodj egy meccsre..."

Az előzmény: [portya-pakli-1-0-13-12-00.md](portya-pakli-1-0-13-12-00.md) (P1). A P2–P4 terve ott marad érvényben.

## Mi változott

### Egy kéz egy meccsre
- **Mennyi:** a kezdőrúgáskor **6 lapot** húzol, és **5 ⚡** Lendületed van **az egész meccsre** (`PORTYA_MECCS_KEZ`, `PORTYA_MECCS_E`).
- **Nem frissül:** a 30. és a 60. percben nem jön új lap.
- **Ami elfogy és ami marad:** a kijátszott lap és ⚡ elfogy; ami megmarad, a következő menetben is a tiéd.

### Az ellenfél kevésbé kiszámítható
- **Mi látszik előre:** csak az **1. menet** szándéka látszik a meccsterven. A 2. és a 3. helyén **❔** áll.
- **A 2–3. menet az álláson múlik** (`portyaSzandekHuz`):
  - ha vezetsz, jönnek (Roham, Letámadás, Pontrúgás-csapda…);
  - ha vezetnek, lassítanak és bezárnak (Időhúzás, Beton…);
  - döntetlennél bármi jöhet.
- **Csel:** a szándék a menet felénél át is fordulhat. Ez sima meccsen 20%, elit és boss ellen 35% eséllyel történik. A feedben „🔄 Az ellenfél váltott!” jelzi.
- **A becslés** a jövő menetek szándékát nem ismeri, semlegesnek számol.

### Öt lapfajta (`PORTYA_LAP_TIP`)

| Fajta | Mit tud | Lapok |
|---|---|---|
| Taktika | tiszta, de szűk helyzetre jó | Kontra-csapda, Hideg fej, Türelem, Fejmosás |
| Kétélű | előny és hátrány egyszerre | Letámadás, Buszparkolás, Szélső-hajrá, Szoros emberfogás, Mindent bele, Kemény belépők |
| Semleges | a gólesélyhez nem nyúl | Szusszanás (+1 ⚡), Videóelemzés (+2 lap) |
| Kockázat 🎲 | a kijátszáskor dől el, bejön-e | Bírói nyomás (50%), Hosszú labda a csatárra (35%), Provokáció (50%) |
| Átok | amíg a kezedben van, minden menetben ront; ⚡-ért erre a meccsre „rendezed” | Öltözői feszültség, Csalódottság, Sérült kulcsember |

A kezdőpakli 12 lapos, benne egy átokkal (Öltözői feszültség).

### A pakli épül
- **Lap-jutalom:** győzelem után, a ládák előtt egy taktikai lapot választasz a háromból, vagy kihagyod („a pakli marad karcsú”).
- **Átkok:**
  - a **vereség** 😞 Csalódottságot tesz a pakliba;
  - az **elit és a boss** (csomópontonként egyszer) 🤕 Sérült kulcsembert.
- **Kidobás:** a 🏋️ Fejlesztőközpontban **🗑️ lapot dobhatsz ki** a pakliból. Az ára 35 🪙, és minden kidobás 15 🪙-vel drágább; legalább 4 lap marad.

## Döntések a háttérben
- **Determinizmus:** a húzás, a szándék, a csel és a 🎲 eredménye is a portya magjából jön (`portyaRnd`), így ugyanaz a meccs ugyanúgy fut.
- **Visszajátszás:** a menet döntése a meccs-visszajátszás naplójába kerül a menet eleji állással együtt (`k:"ptyM"`, `gf`, `ga`). Újratöltéskor ugyanaz a szándék jön.
- **A gép választása** (átugrás, automata, bot):
  - a kéz legfeljebb háromlapos részhalmazai közül választ, a meccsre szóló ⚡-on belül;
  - a mérce a győzelem + döntetlen/3;
  - a korai menetekben kis ár jár a ⚡-ért, hogy maradjon a későbbiekre.
- **A becslés:**
  - a 🎲-lapokat a várható értékükkel számolja;
  - a kézben maradó átkokat minden hátralevő menetre beszámítja.

## Próba
`tools/portya-pakli2-1-0-13-12-02-proba.js` (a P1 próbája helyett). A próbák közös segédje, a `tools/portya/seged.js` a lap-jutalmat kihagyja (`ptyLapKihagy`), kivéve, ha `window.PTY_TLAP_KEZI` be van kapcsolva.
