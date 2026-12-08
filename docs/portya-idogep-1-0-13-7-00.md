# ⏳ Portya — Időgép-kupa, I1: a váz (1.0.13.7.00)

KIMONDOTT KÉRÉS: „Kezdhetjük az időgép kupa fejlesztést közben."

- A terv: [kaland-mod-tervek.md](kaland-mod-tervek.md), 4. fejezet („C" terv).
- A korábbi döntések: [portya-1-0-13-3-00.md](portya-1-0-13-3-00.md), I-1 … I-6.
- A mostani két döntés:

| # | Döntés |
|---|---|
| I-7 | **Egyenes út** korszakonként (nem térkép): N meccs a kor kereteivel, aztán a kor legendája. |
| I-8 | A Labirintusból **csak a motor** jön: Hit, célréses nehézség, gyors meccs, egyszerű HUB, meccsszám-arányos fejlődés, taktika 99 fölött. Nincs ereklye, Klubház, Fejlesztőközpont, osztály, klub-kémia. |

## A fázisok

| Fázis | Tartalom |
|---|---|
| **I1** ✓ (1.0.13.7.00) | Mód-választó, meccsszám korszakonként, kis mai klub + címer, 6 korszak + döntő a kor kereteivel és bossával, zsákmány-legendák 3 meccses időkölcsönben. |
| **I2** ✓ (1.0.13.9.00) | ⏳ Időhomok: hosszabbítás, véglegesítés. Korszak-szabályok (6). Paradoxon (I-4). |
| **I3** ✓ (1.0.13.10.00) | A döntő a korábbi legjobb portya ellen (I-5), Legenda-album, szinergiák (klubhűség, nemzet, korszak-hármas), az időutazó-narrátor 3D-ben. |

## I1 — a működés

- **Indítás** (a Portya kezdőlapján): ⏳ Időgép-kupa.
  - Választható a meccsek száma korszakonként, a boss előtt: **3 / 4 / 5** (I-1). Ez nagyjából 25 / 31 / 37 meccs.
  - A nehézségi fokozat és a Hőfok közös a Labirintussal.
- **A klub** (I-3): 3 ajánlat a 2020-as évek leggyengébb keretei közül, például Freiburg 22/23, Bologna 23/24, Inter Miami 2023.
  - A klub **valódi kerete** áll fel, a valódi Ratingekkel, 4-3-3-ban, Kontrával.
  - Utána a Stylist-címer jön (az Arculat lépés).
- **A korszakok:**

  | # | Korszak | A boss (a meglévő mechanikával) |
  |---|---|---|
  | 1 | 📻 Az 50-es évek | Az Ahanycapat 1954 |
  | 2 | 🎸 A 60-as évek | A Betonfal (Inter 1964/65) |
  | 3 | 🕺 A 70-es évek | A Gépezet (Hollandia 1974) |
  | 4 | 📼 A 80-as évek | A Présgép (Milan 1988/89) |
  | 5 | 💿 A 90-es évek | Fergie-idő (Man United 1998/99) |
  | 6 | 📱 A 2000-es és 2010-es évek | A Passzlabirintus (Barcelona 2010/11) |
  | — | ⌛ A döntő az időn kívül | Az Idő Bajnoka (Barcelona 2014/15). Az I3-ban a korábbi legjobb portyád jön ide. |

  - Az ellenfelek a kor valódi keretei; ha egy korban kevés van, a szomszédos évekből jön kiegészítés.
  - Az út a Labirintus térképes motorja, soronként egy csomóponttal (`portyaIdogepTerkep`).
- **Nehézség:** célréses, mint a Labirintusé.
  - Az alap a kész keret meccsereje mínusz a fokozat célrése, korszakonként `+PORTYA_IDO_NO`.
  - A sorok ereje −1,5-től indul, a boss +0,5, a döntő +1.
- **Zsákmány (4.3):** minden győzelem után, a boss után is, 1 a 3-ból a legyőzött csapat keretéből.
  - A legjobb 8 közül sorsol, a **valódi Ratingjével**.
  - **Időkölcsönbe** jön `PORTYA_KOLCSON_MECCS` = 3 meccsre (I-2), a posztja leggyengébb kezdője helyére. A csere ▲/▼ sorral látszik.
  - Lejárat után „visszahúzza az idő", és a régi embered visszaáll.
  - A zsákmány elutasítható.
  - A térképen a ⏳ Időkölcsön-sáv mutatja, ki van nálad, és hány meccsre.
- **Képernyő:**
  - a fejléc „⏳ IDŐGÉP · 📻 Az 50-es évek";
  - a lépés-sáv „Klub · Címer · Korszakok · Döntő";
  - a korszak-sáv (📻🎸🕺📼💿📱⌛);
  - az időutazó beszél;
  - korszak vége: „Tovább: A 60-as évek".

## Az összhang és a kölcsön

A karrier összhang-rendszere minden érkezőt 8 meccsre a keret szintjének 66%-ára tesz. Egy 3 meccses legenda így mindig idegen maradna, és a régi embered kötései is elvesznének, amíg távol van.

Ezért az Időgépben:
- a kölcsönzött **azonnal a keret beállt szintjén** áll mindenkivel (`portyaKolcsonBeilleszt`);
- a régi embered **kötései elmentődnek**, és visszatéréskor visszaállnak.

Mérve: egy legenda érkezése +0,3…+2,6 meccserőt ad (átlag ~+1), 3 meccsre.

## A nehézség

`PORTYA_IDO_NO` = **+3,25** korszakonként. Bot-mérés: Haladó, okos meccsterv, 4 meccs korszakonként, 20–24 futam.

| Korszakonkénti növekedés | Siker |
|---|---|
| +1,5 | 100% |
| +2,5 | 100% |
| **+3,25** | **71–88%** |
| +4 | 20% |

A zsákmánnyal és a nélküle játszó bot eredménye a zajon belül van, mert a legenda csak 3 meccsre erősít. Ezen az I2-es ⏳ Időhomok változtat (hosszabbítás, véglegesítés): onnantól a zsákmány-gazdálkodás dönt.

## Próba

`tools/portya-idogep-1-0-13-7-00-proba.js`. Ellenőrzi:
- az indítást és a klubválasztást;
- a valódi keretet;
- a 6 korszak kereteit és bossait, és a döntőt;
- a zsákmányt és az időkölcsön lejártát;
- a mentést;
- a végigjátszást a győzelemig.
