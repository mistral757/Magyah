# 🗺️ Portya: hosszabb, izzadósabb Labirintus (1.0.13.12.02)

KIMONDOTT KÉRÉS: „a labirintus elején gyakorlatilag egy meccs után el lehet evickelni meccs nélkül fejlesztésekkel,
ami szintén nem jó. A labirintus eleje legyen izzadósabb, több meccses eseménnyel tarkított. Talán hosszabb kellene
legyen a labirintus még ennél is"

## Mi változott
- **Hosszabb emelet:** emeletenként **12 sor** a bossig, eddig 10 volt (`PORTYA_SOROK`). Ebből 10 a rendes sor, kettő a 🏛️ Klubház, az **5. és a 10.** sorban (`portyaAllomasSorok`).
- **Izzadós kezdés:** minden emelet **első három sora csupa ⚽ meccs** (`PORTYA_KEZDO_MECCS`). Az első Klubházig így legalább három meccsen kell átjutni, és kitérő nincs. A térkép-ellenőrző (`portyaTerkepErvenyes`) ezt is megköveteli.
- **Több elit fér el:** az elitek felső határa a hosszabb emeleten 4.
- **A fejlődés követi a hosszt:** a meccsenkénti fejlődés alapja 6-ról **7,5**-re nő (`PORTYA_FEJL_REF`). A hosszabb emeleten több a meccs, így egy átlagos út továbbra is nagyjából egy szezonnyi fejlődést ad.
- **Kulcsár szövege:** „Tizenkét sor, aztán a boss … Az első 3 sor csupa meccs — itt még nincs kibúvó.”
- **Régi mentések:** a régi, 10 soros térképek változatlanul futnak tovább, a régi Klubház-sorokkal (4. és 8.).

## Mérés
Bot, 24-24 futam, okos meccsterv és jó gazdálkodás (`FEJL=jo`), a 12 soros Labirintuson, az átdolgozott paklival:

| Bot | Siker | Meccs / futam | Sima gy% | Elit gy% | Boss gy% |
|---|---|---|---|---|---|
| Pakli nélkül | 95,8% | 24,9 | 87 | 68 | 85 |
| Szándék és átok, lapok nélkül | 100% | 24,5 | 75 | 68 | 82 |
| Okos lapokkal (lap-jutalom, átok kidobása) | 83,3% | 25,3 | 83 | 55 | 78 |

- **Hosszabb út:** a futamonkénti meccsszám ~19-ről ~25-re nőtt.
- **A pakli már nem könnyít:**
  - lapok nélkül 12 ponttal kevesebb sima meccset nyer a bot, mint a pakli nélküli játékban;
  - a jó kijátszás ennek csak egy részét hozza vissza.
- **Zaj:** a futam-sikerben 24 futamnál a 4-5 futamnyi eltérés zajon belül van.
- **A végeredmény:** a jól gazdálkodó bot még így is többnyire végigér. Ha ez sok, a következő lépés az emeletenkénti erősödés (`PORTYA_EMELET_NO`) vagy a P2 (erőnlét).
