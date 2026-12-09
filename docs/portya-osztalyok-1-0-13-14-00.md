# 🔓 Portya: az új csapatstílus-osztályok (1.0.13.14.00)

KIMONDOTT KÉRÉS: „Mehet a terv az ajánlás szerint". A kérdés ez volt: „Mikor nyilnak meg az új csapatstilusok
választhatókémt a portyában?"

**Az ajánlás:**
- minden végigvitt Labirintus-portya egy új stílust nyit;
- mindegyik saját gólszorzót, draft-hangsúlyt, lapot és kezdőpaklit kap;
- a zárt stílus 🔒 jelzéssel látszik a kezdőképernyőn.

## Előtte
A Portyában csak a három indulási osztály volt választható (💥 Bombázók, 🧱 Beton, ⚡ Villám). A karrier másik öt
csapatstílusa soha nem nyílt meg, bár a szerepeik és a 3D jeleneteik megvoltak.

## A megnyitás
- **Sorrend** (`PORTYA_OSZT_NYIT`): 🌀 Tiki-Taka → 🧲 Gegenpressing → ☯️ Harmónia → 🛡️ Panzer → ⭐ Sztárcsapat.
- **Mi nyit:** a végső boss legyőzése, vagyis a sikeres Labirintus-portya. Az Időgép nem nyit.
- **Hol tárolódik:** a gépen, a `portyaOsztNyit30_0` kulcson, ugyanúgy, mint a Hőfok.
- **A vége-képernyő** kiírja: „🔓 Új csapatstílus nyílt a Portyában: …”.
- **A kezdőképernyőn** a zárt osztály szürke, 🔒 jelzéssel és a hiányzó portyák számával („A következő sikeres
  Labirintus-portya nyitja” / „Még N sikeres Labirintus-portya kell hozzá”). Nem választható; a programból indítva
  (próbák, bot) a zárolás nem számít.

## Az öt új osztály

| Osztály | Gólszorzó (saját / kapott) | Draft-hangsúly | Felállás · taktika | Saját lap |
|---|---|---|---|---|
| 🌀 Tiki-Taka | ×1,06 / ×0,92 | VKP, KKP, TKP | 4-3-3 · Labdatartás | 🔁 **Rondó** (1 ⚡): +8% gólesély, −20% kapott |
| 🧲 Gegenpressing | ×1,10 / ×1,04 | CS, ÁÉ, szélsők, VKP | 4-2-3-1 · Totális | 🧲 **Visszatámadás** (1 ⚡, kétélű): +30% / +8% kapott, kioltja a Letámadást |
| ☯️ Harmónia | ×1,05 / ×0,95 | KV, KKP, CS (a gerinc) | 4-4-2 · Totális | ☯️ **Nyugalom** (1 ⚡): a szándék feleződik, +5% gólesély |
| 🛡️ Panzer | ×1,03 / ×0,90 | KP, védők | 4-4-2 · Buszparkolás | 🛡️ **Acélfal** (1 ⚡): −25% kapott (vezetésnél −35%), különben −5% gólesély |
| ⭐ Sztárcsapat | ×1,08 / ×1,02 | minden poszt (több legendás lap) | 4-3-3 · Gyors kontra | ⭐ **Sztárparádé** (1 ⚡, 🎲 55%): +60% gólesély, ha nem jön be: +5% kapott |

**Ami minden új osztálynál közös:**
- 12 lapos kezdőpakli, egy átokkal és a saját lappal (`PORTYA_OSZTALY_PAKLI`);
- a saját lap „+” változata (`PORTYA_LAP_FEJL`) és erőnlét-ára (`PORTYA_LAP_ERON`);
- a saját lap csak a saját osztály lap-jutalmában jön;
- 3D jelenet a lapokhoz: a Rondó tiki-taka passzokkal, a Visszatámadás letámadással, a Sztárparádé csellel fut le;
- a csapatstílus, a szerepek és a szerepek 3D jelenetei a karrierből jönnek.

## Mérés (bot, okos meccsterv, okos lapok, `FEJL=jo`, Hőfok 0)

| Osztályok | Portya | Siker | Sima gy% | Elit gy% | Boss gy% |
|---|---|---|---|---|---|
| A régi három | 21 | 90,5% | 79 | 83 | 83 |
| Az öt új (osztályonként 4) | 20 | 75,0% | 74 | 76 | 81 |

Osztályonként a végigvitt portyák: Tiki-Taka 4/4, Gegenpressing 3/4, Harmónia 3/4, Panzer 2/4, Sztárcsapat 3/4. Ekkora
mintán ez zajon belül van. Az új osztályok nem könnyebbek a régieknél, inkább kicsit nehezebbek, ami „kiérdemelt”
stílusként vállalható.

A mérés közben két bot-hibát javítottam a játékon kívül:
- a bot csak három osztályt léptetett;
- ha egy szerepre nem volt alkalmas jelölt, a bot nem nyomta meg a „Kinyitom gazda nélkül” gombot.

## Próba
`tools/portya-osztalyok-1-0-13-14-00-proba.js`
