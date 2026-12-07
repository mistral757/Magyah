# 🗺️ Sikeres portya — 1.0.13.8.00

KIMONDOTT KÉRÉS (🐞 jegyzet jmxdthftnexd5): „Labirintus kupagyőzelem animáció csak a teljes portya legvégén legyen és az
legyen a címe, hogy sikeres portya. És odaillő legyen az animáció is. Hangulatos portyázós recap Vidi hangulatú
ugyanúgy statokkal."

## Mi változott

- **Csak a legvégén.** Eddig minden boss legyőzése után jött a kupa-ünneplés („LABIRINTUS KUPÁJA!"). Most a fullTime
  feltétele a portya vége (`S.futam.allapot==="gyozelem"`, a végső boss után) — az emeleti bossok után a szokásos
  emelet-vége képernyő jön, ünneplés nélkül. Ugyanez az Időgépben (a végső bajnok után).
- **A cím: SIKERES PORTYA.** A jelenetsor felirata, a trófea-képernyő címe és a portya záró lapja is.
- **Odaillő jelenetsor** (`portyaRecapAktusok`, a kupa-ünneplés motorján — `kupaUnnepIndit`, „Átugrom" gombbal):
  1. éjszakai lefújás — a csapat egymásnak ugrik, konfetti;
  2. **az út** — kanyargós ösvény az emeleteken (Időgépben a korszakokon) át, a csapat jelvénye végigmegy rajta, a
     legyőzött bossok zászlói sorban kibomlanak, a csúcson a serleg; alatta a mérleg;
  3. **a portya hősei** — a portya gólkirálya, a végső csata embere, a kapitány;
  4. **tábortűz** a csillagok alatt — a csapat a tűz körül, a serleg a kövön; az ereklyék, a legnagyobb fejlődés, a hit.
- **Összefoglaló statokkal** (`portyaRecapKepernyo`, a trófea-képernyő `PORTYA` arculattal — tábortűz-narancs):
  meccs, győzelem–döntetlen–vereség, gólarány, legyőzött bossok, maradt hit, ereklyék, Hőfok, idő; gólkirály,
  legnagyobb fejlődés, a keret csillaga, a legyőzött bossok listája. A „Tovább" a meccs utáni láncot folytatja.
- **A portya gólszerzői** gyűlnek (`F.golok`, `portyaGolJegyez` a lefújáskor) — a gólkirályhoz.

A „Vidi hangulatú" kifejezést a hangulatos, meleg (tábortüzes) összefoglalóként értelmeztem; ha egy konkrét képernyőre
gondoltál, szólj, és hozzáigazítom.

Próba: `tools/portya-sikeres-1-0-13-8-00-proba.js` (SHOT=1-gyel képeket is ment).

## 1.0.13.8.01 — a 3D jelenetek jegyzetei (C csomag)

- **🐞 jmxdtz7q02e7w — az ellenfél a valódi keretéből.** A jelenetek az ellenfél szereplőit eddig kitalált
  szerep-nevekből rajzolták („<csapat> védője 2", „<csapat> kapusa"). Most, ha az ellenfélnek van valódi kerete
  (`SQUADS`, „Klub (idény)" — karrier, kupák, Portya), a szerep a keret posztban illő játékosára fordul
  (`evaEllValodi`, `EVA_SZEREP_POSZT`): kapusa → kapus; védője 1…7 → középső, szélső védők, aztán a védekező
  középpályások; csatára → csatárok; játékosa → középpályások; rúgója → pontrúgó. A mi támadó jelenetünkben is
  (a kapus és a védők a valódiak). Egy jeleneten belül senki nem áll be kétszer, az ellenfél gólszerzője sem.
  Valódi keret nélkül a régi szereplők maradnak. 2D-ben is így (a szereplők ugyanonnan jönnek).
- **🐞 jmxdtcgq74rjj — a Sebészi passz saját 3D felvezetése** (`KAM_FORGATO.sebesz`): négyes védősor egy vonalban,
  a passzoló (a skill gazdája) felnéz, a passz a két középső védő között vágja ketté a sort, a csatár átlósan a
  résen fut be, a belső védők utánafordulnak. A passz útját vékony, izzó cián „vágás" rajzolja ki (`F.szike`).
- **🐞 jmxdt9njl82ik — a kapus a labda felé vetődik.** Gólnál eddig a gólok fele (és minden középre tartó) rossz
  felé vetődéssel ment. Most a gólok ~90%-ában a labda felé: fele részben nem éri el (rövid a vetődés), fele
  részben jó helyre, de lekési; középre tartó lövésnél arra dől, de nem ér le. ~10% marad rossz felé (és az öngól).
  A kapufánál is a labda felé vetődik. (Mérve 300 gólon: 92% a labda felé.)

Próba: `tools/jelenet3d-jegyzetek-1-0-13-8-01-proba.js`.

## 1.0.13.8.02 — kinézet (D csomag)

KIMONDOTT KÉRÉS (🐞 jegyzet jmxdtqectjgv0): „Arcszőrzet szint lehessen külön beállítani a játékos kinézet
customizációnál. Plusz szutykos stylist módban amikor az ellenfél játékosait meccs előtt customizálod, lehessen a
nevüket is customizálni"

- **🧔 Arcszőrzet-szint** — új sor a kinézet-szerkesztőben (az „Arcszőrzet" alatt): a fajta szerint / alig /
  halvány / közepes / dús / teljes. A fajtától független sűrűség: a borosta, a rövid és a körszakáll fedése, az
  állszakáll, a bajusz, a kecskeszakáll és a pamacs átlátszósága követi. Szint nélkül a régi kép
  (`FACE_MOD_MEZOK.szakallSzint`, 0–1).
- **✏️ Az ellenfél játékosainak neve** — a meccs előtti „Az ellenfél játékosai" listában (stylist-mód, mez-ablak →
  „Ezúttal a játékosokat is beállítom") minden játékos mellett ✏️: a megszokott név-ablak (teljes és rövid név).
  Stylist-módban a közös névlistán szereplő játékos neve a közös listára megy, a többié a saját gépeden; a mentés
  után a lista frissül.

Próba: `tools/kinezet-szakall-nev-1-0-13-8-02-proba.js`; igazítva: `kinezet-3-9-281` (+1 sor a szerkesztőben).
