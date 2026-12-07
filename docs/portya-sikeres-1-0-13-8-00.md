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
