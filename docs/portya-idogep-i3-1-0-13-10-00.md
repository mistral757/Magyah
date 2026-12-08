# ⏳ Portya — Időgép-kupa, I3: a jövőbeli önmagad, Legenda-album, szinergiák, az időutazó (1.0.13.10.00)

KIMONDOTT KÉRÉS: „Mehet az i2 és i3" — a terv: [kaland-mod-tervek.md](kaland-mod-tervek.md) 4.4–4.6; a döntés: I-5
([portya-1-0-13-3-00.md](portya-1-0-13-3-00.md)). Előzmények: [I1](portya-idogep-1-0-13-7-00.md),
[I2](portya-idogep-i2-1-0-13-9-00.md).

## 🪞 A döntő: a jövőbeli önmagad (I-5)

- Minden **megnyert portya** (Labirintus vagy Időgép) végén a győztes kezdő elmentődik (`magyah_portya_legjobb_v1`),
  ha a kezdő átlaga jobb a korábbi legjobbnál.
- Ettől kezdve az Időgép döntőjében nem az Idő Bajnoka, hanem **„<klub> (Jövő)"** vár, „A jövőbeli önmagad" néven.
  - A kezdője a mentett csapat. A nevek a jelenetekben, a gólszerzőknél és a meccs előtti stylist-listában is
    a valódiak (`findSquadByOppName` → `portyaJovoSquad`).
  - Az ereje a célréses görbéé (ugyanaz, mint az Idő Bajnokáé), hogy a nehézség ne ugorjon.
  - A döntő ellenfele a 6. korszak térképével rögzül (`F.jovo`), a futam közben nem változik.

## 📖 Legenda-album

- Akit valaha véglegesítettél (I2, Időhomok), az bekerül az albumba (`magyah_legenda_album_v1`, minden futamon át).
- A kártyán: a legjobb Rating, a poszt, a klub és idény, a korszak, és hogy hányszor véglegesítetted.
- A Portya kezdőlapján az Időgép alatt látszik. Ott áll az is, ki vár a döntőben.

## 🔗 Szinergiák (a kezdőben álló legendákkal)

| Szinergia | Feltétel | Gólesély |
|---|---|---|
| 🤝 Klubhűség | két legenda egy klubból (más idényből is), vagy egy legenda a saját klubodból | +4% |
| 🌍 Nemzet | 3+ azonos nemzetiségű a kezdőben, köztük legenda | +3% |
| 🕰️ Korszak-hármas | 3 legenda ugyanabból a korszakból | +5% |

- Együtt legfeljebb +12%.
- A sáv mutatja, mi él, és ha semmi, mit érdemes keresni.

## 🎩 Az időutazó — 3D

- Minden korszak elején, az első lépés előtt, a térkép fölött megjelenik az időutazó.
  - **3D-ben:** a középkörben kinyílik az időkapu (a földön lüktető gyűrűk és egy fényoszlop, a korszak színében), és
    ő kilép belőle (`KAM_FORGATO.idoutazo`, `F.portal`).
  - A tanácsa: a kor szabálya, a kor legendája és a tippje. Az utolsó korszakban a jövőbeli önmagad.
- Az „Értem — indulunk" után eltűnik (`F.narr`).
- Kikapcsolt kamerákkal állókép jelenik meg.

## Próba

`tools/portya-idogep-i3-1-0-13-10-00-proba.js`.

## 1.0.13.10.01 — az Időgép rejtve, a portya lezárása, három jegyzet

- **⏳ Az Időgép rejtve.** KIMONDOTT KÉRÉS: „vedd ki egyelőre a játékból az időutazó mód választásának lehetőségét.
  Elég gagyi." A Portya kezdőképernyőjén nincs Időgép-indítás (`PORTYA_IDOGEP_LATHATO = false`). A kód (I1–I3) és egy
  már futó Időgép-portya megmarad; a próbák bekapcsolják.
- **🔒 A portya lezárása.** KIMONDOTT KÉRÉS: „amikor egy portyát befejezel a végén legyen olyan opció, hogy lezárod, és
  akkor eltűnik a mentett portyák listájáról a kezdőlapon…"
  - A véget ért portya (győzelem, bukás, feladás) végén: **🔒 Lezárom a portyát**. Törli a Portya mentését, és a
    kezdőlapra visz.
  - Ott nincs Portya-sor, a csempe „Indulás →", innen indul az új.
  - A kezdőlap listájában a véget ért portya sorában is van 🔒 Lezárás.
- **🐞 jmxehn6p2iki5 — az olvasztás jelenete helyben.** A két ereklye összerepülése, a villanás és az új ereklye a
  kohó blokkjában játszódik le, ahol az olvasztást választottad. A többi gomb ilyenkor le van zárva, és a „Tovább" visz
  a térképre. A felső külön doboz megszűnt.
- **🐞 jmxehkieo49ge — kémia.**
  - A Portyában a kémia-építés egy lépése rögtön kész pár: párkémia, passzkémia, gyilkos páros és szárny is
    (`portyaKemLep`). A karrierben marad a fázisonkénti építés.
  - Máshonnan is jön kész pár: **🤝 Kémia-tréning** a Fejlesztőközpontban (50 🪙-tól), és **🤝 Kémia-láda** a győzelmi
    ládák között (a győzelmek ~35%-ánál, az érme helyett).
- **🐞 jmxef2sxdl5vx — a stadion nő.** A 3D stadion férőhelye minden lejátszott meccs után +2200 (3000-ről, legfeljebb
  80 000; a lelátó szintjei is ebből épülnek). A telítettsége a Hit aránya. A térképen is látszik
  („🏟️ 7400 · 80% tele").

Próba: `tools/portya-lezar-jegyzetek-1-0-13-10-01-proba.js`.
