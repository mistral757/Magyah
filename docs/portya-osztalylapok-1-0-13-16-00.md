# 🎴 Csapatstílus-lapok — osztályonként három (1.0.13.16.00)

KIMONDOTT KÉRÉS: „Legyenek csapatstílus specifikus kártyák is, 3-3 mindegyikben, amik közül 1 kezdő, 1 megszerezhető, 1
pedig különleges jutalom bizonyos heat fölött, és akkor bekerül a megszerezhetők közé."

## A három lap
| Osztály | Kezdő (a kezdőpakliban) | Megszerezhető (lap-jutalom) | Különleges (Hőfok 3+ boss) |
|---|---|---|---|
| 💥 Bombázók | Ágyúzás | 🎆 Tűzijáték — 🎲 50%: +75% gólesély | 💣 Bombazápor — +50%, hátrányban +80% (2 ⚡) |
| 🧱 Beton | Lakat | 🧱 Zárt sorok — −22% kapott, Roham ellen −35% | 🏗️ Vasbeton — −40% kapott, kioltja a Rohamot és a Letámadást (2 ⚡) |
| ⚡ Villám | Villámkontra | 🏃 Gyorsindítás — nem vezetve +28%, vezetve +10% | 🌩️ Villámcsapás — 🎲 60%: +100% gólesély, kockázat nélkül |
| 🌀 Tiki-Taka | Rondó | 🔄 Labdabirtoklás — a szándékuk ⅓-dal gyengül, −15% kapott | 🎻 Tiki-taka mesterfok — +20%, −30% kapott, szándék fele (2 ⚡) |
| 🧲 Gegenpressing | Visszatámadás | ⚡ Ellenpressz — +38%, +12% kapott | ⏱️ Nyolc másodperc — +30%, −5% kapott, kioltja a Rohamot és a Letámadást |
| ☯️ Harmónia | Nyugalom | 🕊️ Belső béke — 0 ⚡: +1 ⚡ és 1 új lap | 🎐 Tökéletes összhang — a szándékuk nem hat, +15%, −10% kapott (2 ⚡) |
| 🛡️ Panzer | Acélfal | 🪖 Páncélzat — −22% kapott, több lap | ⛓️ Lánctalp — +10%; −25% kapott, vezetve −50% (2 ⚡) |
| ⭐ Sztárcsapat | Sztárparádé | 🌟 Kulcsjátékos — 🎲 65%: +45% | 🏅 Aranylabdás pillanat — 🎲 80%: +90% |

Mindhárom lap fejleszthető („+”: az Edzőtábor, a Fejlesztőközpont és az elit jutalma).

## Hogyan jutsz hozzájuk
- **Kezdő:** a kezdőpakliban van, és a lap-jutalmak között is jöhet.
- **Megszerezhető:** csak a saját osztály lap-jutalmai között jön, győzelem után 1 a 3-ból.
- **Különleges:** 🔥 Hőfok 3-tól (`PORTYA_KULON_HOFOK`) az első boss-győzelem különleges jutalma, futamonként egyszer.
  - A lap rögtön a pakliba kerül, az emelet végén „🌟 Különleges jutalom” kártya mutatja.
  - Onnantól minden portyán, minden Hőfokon a megszerezhetők között van. A feloldás helyben marad meg
    (`portyaKulonLap30_0`).
- **A választón:** a kezdőképernyőn minden osztály gombján ott a három lap. A különleges 🔒, amíg nincs feloldva
  („Hőfok 3+ boss”).

## Próba
`tools/portya-osztalylapok-1-0-13-16-00-proba.js`

## 1.0.13.16.01 — változatos Ikonok a draftban
KIMONDOTT KÉRÉS: „Az ikon játékosok mindig ugyanazok a portya draftban. Legyen változatosabb. Az értékelés 91+ legyen, de
lehetnek közöttük felerősített játékosok is, akik ismertek."
- **Az ok** (mérve, 40 draft, 560 Ikon-lap): az Ikon a poszt 92+-os játékosai közül jött, ez összesen 30 név. Baresi a
  lapok 13,5%-a volt, Beckenbauer 13%, Maldini 9%; mindössze 52 különböző Ikon fordult elő.
- **Mostantól az Ikon két körből jön:**
  - **Valódi Ikon:** a poszt 91+ Ratingű játékosai (`PORTYA_IKON_MIN`).
  - **Felerősített ismert játékos:** aki legalább 3 keretben szerepel az adatbázisban (`PORTYA_IKON_ISMERT_DB`), és a
    Ratingje 85–90, pl. Casillas, Sergio Ramos, Xabi Alonso, Kaká, Piqué. 91–93-ra erősítve jön, és mindig a kör sima
    lapjai fölé.
    - A lapon jelölve: „⚡ felerősítve 87→92”.
    - A játékos a felerősített Ratinggel lép be.
    - A súlyuk `PORTYA_IKON_FEL_SULY` = 0,15.
  - Ha egy valódi 91-es mellett ugyanolyan erős sima lap is van a körben, az Ikont egy ponttal megemeljük, hogy ő maradjon a
    legerősebb.
- **Egy draftban** a már látott Ikon súlya erősen csökken (`ikonLat`), a klub-súlyozás marad.
- **Mérve** (40 draft):

  | Mérés | Előtte | Utána |
  |---|---|---|
  | Különböző Ikon | 52 | 142 |
  | A leggyakoribb név aránya | 13,5% | 4,5% |
  | Felerősített Ikon | — | 51% |
  | Valódi Ikon | 100% | 49% |

  Minden Ikon 91+, és mindig a kör legerősebb lapja.
- **Próba:** `tools/portya-ikon-1-0-13-16-01-proba.js`.
