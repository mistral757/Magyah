# ⏳ Portya — Időgép-kupa, I2: Időhomok, korszak-szabályok, paradoxon (1.0.13.9.00)

KIMONDOTT KÉRÉS: „Mehet az i2 és i3" — a terv: [kaland-mod-tervek.md](kaland-mod-tervek.md) 4.2, 4.3, 4.6; a döntés: I-4
([portya-1-0-13-3-00.md](portya-1-0-13-3-00.md)). Az I1: [portya-idogep-1-0-13-7-00.md](portya-idogep-1-0-13-7-00.md).

## ⏳ Időhomok — a futam valutája

| Szerzés | ⏳ |
|---|---|
| győzelem | +2 |
| döntetlen | +1 |
| kapott gól nélkül (győzelem / döntetlen) | +1 |
| boss legyőzése | +3 |

| Költés | Ár | Hatás |
|---|---|---|
| **Hosszabbítás** | 3 ⏳ | az időkölcsön +2 meccs |
| **Véglegesítés** | 6 + (Rating − 80) ⏳ | a legenda a portya végéig marad; a régi embered a tartalék-keretbe kerül; a Legenda-albumba is bekerül |

A sáv (a térképen és a korszak végén) mutatja az Időhomokot, a kölcsönöket a két gombbal, a véglegeseket és a
paradoxon-számlálót. A zsákmány-képernyő is elmondja a lehetőségeket.

## 📜 Korszak-szabályok

Minden korszaknak saját szabálya és egy kedvelt taktikája van (a meglévő motorral, `portyaKorszakPerc`,
`portyaKorszakMult`):

| Korszak | Szabály | A kor taktikája (+6%) |
|---|---|---|
| 📻 50-es évek | ⚽ Gólzápor — mindkét gólesély +15% | — |
| 🎸 60-as évek | 🧱 Catenaccio — mindkét gólesély −15% | Park the bus |
| 🕺 70-es évek | 🌀 Totális futball — a taktika-ismertség kétszer gyorsabban nő | Totális futball |
| 📼 80-as évek | 🟨 Kemény belépők — 60%-kal több sárga lap | Hosszú labdák |
| 💿 90-es évek | 🙅 Hazaadás-szabály — a Park the bus 12%-kal gyengébb | Gyors kontra |
| 📱 2000/2010-es évek | 📺 VAR és labdatartás — kétszer annyi VAR-ellenőrzés | Labdatartás |

A szabály a térképen és a meccs előtt látszik („📜 A kor szabálya"), a korszak végén a következőé.

## 🌀 Paradoxon (I-4)

Ha egy meccsen **6 vagy több legenda** (időkölcsönzött vagy véglegesített) áll a kezdőben, a meccs után **−1 ❤️**.
5-nél a sáv figyelmeztet. Ez hajtja a dilemmát: kit tartasz meg, és kit ültetsz le a HUB-ban.

## A nehézség

Bot (Haladó, okos meccsterv, 4 meccs korszakonként, 3 × 24 futam):

| Bot | Siker |
|---|---|
| homok-költés nélkül | 67% és 79% (két futás) |
| hosszabbít, ha a kölcsön jobb a régi embernél; véglegesít, ha telik | 58% |

24 futamnál a különbség a zajon belül van: az Időhomok nem teszi könnyűvé a portyát (a legenda ~+1 meccserőt ad), a
korszak-szabályok nagyjából semlegesek. Az I1-ben 71–88% volt.

## Próba

`tools/portya-idogep-i2-1-0-13-9-00-proba.js`.
