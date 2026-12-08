# 🎽 A csapatstílus-szerepek 3D jelenetei (1.0.13.11.00)

KIMONDOTT KÉRÉS (🐞 jegyzet jmxehwcp27bfh): „Kezdjük el szépen kidolgozni a csapatstílus szerepeket illő animációkat.
Egyelőre mindegyikhez egyet. Nem feltétlenül csak gól-animációk játszanak ugyebár. Mert nem mindegyik a gólt vagy a
gólpasszt hozza be a képbe."

Mind a 24 szerep (8 stílus × 3) kapott egy saját 3D felvezetést (`KAM_SZEREP`, `KAM_FORGATO.szr_*`). Csak 3D-ben
(CLAUDE.md).

## Mikor jön?

Akkor, amikor a szerep a meccsen tényleg dolgozik (`evaSzerepFor`, a jelenet lejátszásakor, a meccs addigi eseményeiből).
Ha az eseménynek skill-jelenete is van, az elsőbbséget élvez. A kimenetel a régi (gól, blokk, szerelés, labdaszerzés);
a felvezetés a szerepé.

| Stílus | Szerep | Esemény | A jelenet |
|---|---|---|---|
| Bombázók | 🔓 Nyitó | az első gól, ha ő lövi | a megdermedt védősor előtt egy érintésből |
| | 🎯 Befejező | gól a 60. perctől 1–2 gólos vezetésnél | az alapvonalról visszagurított labda, nyugodt befejezés |
| | 🎁 Tálaló | gólpassz | rózsaszín ívű „ajándék-passz" |
| Beton | 🧱 Fal | blokk/szerelés (a 75. perctől is) | három védő falat alkot (áttetsző fal) |
| | 🕳️ Árok | szerelés az első 25 percben | korai becsúszás |
| | ⚔️ Kereszttűz | szerelés a 35–60. percben | két védő két oldalról |
| Villám | 🔁 Box-to-box | gólpassz | a saját térfélről végigfutja a pályát (csík) |
| | 🏹 Legolas | gól/gólpassz | sprint a szélen (zöld csík) |
| | 💨 Robben berobban | gól | befelé húz a jobb szélről, a védő elcsúszik |
| Tiki-taka | 🧭 Stabil kezdés | gólpassz az 1. félidőben | rövid hátsó passzok, aztán a hosszú átlós |
| | 👁️ Lát a pályán | gólpassz | mélyről a hosszú, kiugrató ív |
| | ✨ Aurafarmer | gól | a védők hátrálnak előle (aura-gyűrűk) |
| Harmónia | 🕊️ Peace on you! | gól kapott gól után | két védőn rohan át, azok eldőlnek |
| | ⚖️ Egyensúly | gól | a saját térfélen labdát szerez, aztán végigviszi |
| | 🧠 Agy | gólpassz | a középpályáról indító függőleges passz |
| Gegenpressing | 🎛️ Irányító | letámadás (a pályán van) | ő irányít, ketten letámadják a labdást |
| | 🎣 Lesi Puskás | gól | a kapus kiüti a lövést, ő lesben áll a kipattanónál |
| | 🐁 Mérgezett egér | szerelés | cikázva érkezik hátulról (csík) |
| Panzer | 🪓 A Mészáros | szerelés | kemény becsúszás, a támadó repül |
| | 🎖️ A Vezér | blokk/szerelés emberhátrányban | a két társ köré zár |
| | 🐺 A Falka | szerelés emberhátrányban | hárman körbezárják a támadót |
| Sztár | 🤝 A Szolgáló | gólpassz | lövőhelyzetből is passzol |
| | 🛡️ A Testőr | blokk/szerelés | vállal lépi le a támadót (fal) |
| | 👑 Az Örökös | gól | a sztár passzol, az örökös fejezi be |

## A szerep jele a 3D képen

- **Fénygyűrű** a gazda lábánál.
- **Ikon** a feje fölött.
- **A szerep színe.**
- **Effekt** a szereptől függően:
  - kör: kifelé futó gyűrűk;
  - csík: a gazda nyoma;
  - ív: a passz szaggatott íve;
  - fal: áttetsző fal.
- **HUD:** a szerep neve, például „🔓 NYITÓ".

## Szereplők

| Esemény | A gazda |
|---|---|
| gól | `lo` |
| gólpassz | `pa` (`c.skFig`) |
| védekezés | `v1`, a mi védőnk (az ellenfél támad) |
| letámadás | az Irányító `pa`, a letámadó `lo` |

## Próba

`tools/szerep-jelenetek-1-0-13-11-00-proba.js`. Ellenőrzi:
- mind a 24 kiválasztását a saját helyzetében, és azt, hogy a feltétel nélkül nem jön;
- a forgatókönyvet és a kimenetelt;
- a jelet és a HUD-nevet;
- a tényleges 3D lejátszást.

## 1.0.13.11.01 — 🤾 a hosszú bedobásból született gól

KIMONDOTT KÉRÉS: „egy ideje zavar már, hogy nincsen hosszú bedobásból születő gól animáció (és feed szöveg hozzá).
Nagyon kicsi eséllyel, de legyen."

- **Esély:** a gólpasszos gólok ~1,2%-a (`BEDOBAS_GOL_P`) egy védő hosszú bedobásából születik, ha nincs kijelölt
  bedobó; a szélső védő előnyben. A kijelölt bedobó régi esélye (1–3%) megmarad.
- **Feed:**
  - a gól sora: „<bedobó> HOSSZÚ BEDOBÁSA A KAPU ELÉ — FEJJEL! GÓL! <gólszerző> (<bedobó>)";
  - utána egy négyváltozatú kommentár-sor (`BEDOBAS_GOL_TXT`).
  - A régi külön „bedobás"-esemény ilyenkor már nem jön, mert a gól jelenete maga a bedobás.
- **3D** (`KAM_FORGATO.bedobasGol`, a gól fajtája `bedobasgol`):
  - a bedobó (a gólpasszadó) hátrál, nekifut, és a feje fölül laposan a kapu elé dobja;
  - a rövid oldalon egy társ megcsúsztatja, a hosszún a befejező befejel (fejes kimenetel).
- A rajzolt (2D) jelenet nem változott (CLAUDE.md).

Próba: `tools/bedobas-gol-1-0-13-11-01-proba.js`.

## 1.0.13.11.02 — a második jelenet mind a 24 szerephez

KIMONDOTT KÉRÉS: „jöhet az összes többi csapatstílus szerep" — a választás: „Második jelenet mindegyikhez".

Minden szerep kapott egy második 3D felvezetést (`KAM_SZEREP.<szerep>2`, a gazda szerepe `r`). Kétféle van.

**Új helyzetben jön (14 szerep):**

| Szerep | Második jelenet — mikor | Mi történik |
|---|---|---|
| 🧱 Fal | szöglet utáni tisztázás | a védők fala a kapu előtt, ő fejel ki |
| 🕳️ Árok | gólvonal-mentés | a kapus lent, ő visszafut a vonalra |
| ⚔️ Kereszttűz | gólpassz | beadás a szélről (ív) |
| 🔁 Box-to-box | szerelés/blokk | a saját térfelére visszasprintel, és szerel |
| ⚖️ Egyensúly | szerelés/blokk | elmetszi a passzt |
| 🏹 Legolas | gólpassz | végigfut a szélen, visszagurít |
| 💨 Robben berobban | lövés | befelé húz és lő (a kimenetel a lövésé) |
| 🧭 Stabil kezdés | kidolgozás az 1. félidőben | rondó hármasban, aztán a kiugratás |
| 🧠 Agy | kidolgozás | megfordul és két vonalat vág ketté |
| 🐁 Mérgezett egér | letámadás | cikázva csap le a labdásra |
| 🪓 A Mészáros | a saját lapja | becsúszás, a sértett repül |
| 🕊️ Peace on you! | a saját lapja | meglöki az ellenfelet |
| 🎖️ A Vezér | egy társ kiállítása | odaáll a kiállított mellé, elvezeti |
| 🛡️ A Testőr | az ellenfél lapja a mi emberünkön | a mi mezünkben (v2) a vétkes és a sértett közé lép |

**A mag választ (10 szerep):** ugyanabban a helyzetben két felvezetés közül a meccs-esemény magja dönt, így ugyanaz az
esemény mindig ugyanazt kapja.

| Szerep | A második változat |
|---|---|
| Nyitó | távoli lövés |
| Befejező | a hosszú oldalon tolja be |
| Tálaló | sarokkal tálal |
| Lát a pályán | átlós oldalváltás |
| Aurafarmer | a védők megdermednek |
| Irányító | csapda a partvonalnál |
| Lesi Puskás | a védő vállán indul |
| Falka | sarokba szorítás a szélen |
| Szolgáló | az alapvonalról visszagurít |
| Örökös | szóló két védőn át, a sztár tapsol |

**Javítás:** a Kereszttűz és a Legolas gólpassza eddig a gólszerzős (vagy védő-) jelenetet kapta, rossz szereplőn a
jellel; most a passzadós második jelenetet.

Próba: `tools/szerep-jelenetek2-1-0-13-11-02-proba.js`; igazítva: `szerep-jelenetek-1-0-13-11-00` (a mag a második
jelenetet is választhatja).
