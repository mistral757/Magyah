# 📖 Nyitott mód: minden nyitva, a tanítás a pillanathoz kötve (1.0.12.20.00)

> KIMONDOTT KÉRÉS: „csináld meg azt, hogy PvPben és a már játszottam a játékkal módban ne legyen az a tanítás kinyitós
> elv, mint a single player még nem ismerem a játékot módjában, viszont a tanítás részeit ugyanúgy leadja, amint rámész
> az érintett menüpontra, funkcióra, kapsz skillt, talizmánt, stb. Azaz hogy amikor valami promptolja a tanítás
> lefuttatását, akkor megtanítjuk, de közben minden nyitva van és mindent úgy csinálsz ahogy akarsz. Minden létező
> tanításunkra keresd meg, mi lehet prompt rá és készítsd el"

## Kinek melyik mód
| Mód | Kapuzás (fokozatos nyitás) | Kezdő út-kártya, feladatok | Leckék |
|---|---|---|---|
| 🌱 Most kezdem (egyjátékos) | igen — változatlan | igen | a szakaszokkal + az eseményekre |
| ⚽ Játszottam már | **nincs — minden nyitva** | nincs | **a pillanathoz kötve, egyszer** |
| Közös karrier (PvP) | **nincs — minden nyitva** | nincs | **a pillanathoz kötve, egyszer** |
| 🏆 Ismerem | nincs | nincs | nincs (mint eddig) |

Egy korábbi „Játszottam már” karrier is átáll (a kapu nyitva, a kártya eltűnik), egy régi közös karrierben a nyitott
állapot az első alkalommal születik meg. A mentésben `S.kut.nyitott` (a már meglévő `S.kut` mezőn belül).

## Mi indítja a leckét (minden létező tanításra)
**Menüpontok — az első megnyitás a lecke HOZZÁ tartozó része** (a nagy leckék „☰ Menü → gomb → …” szakasza a következő
menü-lépésig, `kutTemaTabla`):

| Menüpont | A lecke (rész) |
|---|---|
| Felállás · Taktika · Edző · A klub arculata | Az első tizenegy |
| Edzésterv · Összhangépítés · Kapitány | Edzés, összhang és a meccs |
| Meccserő-bontás · Hangsúly-csúszkák | A meccs számai |
| Csapatszerepek (→ kapitány, cserék, presetek) | A csapat lelke |
| Talizmánok · Ládák · Menedzsment (kihívások) | Szerencse és kockázat |
| Boost-központ · Stadion, merch, PR · Scout, ügynökség, sajtó · Keretbővítés | Erőforrás és a mezőny |
| Ifiakadémia (→ nemzetközi kupa) | Hosszú táv |
| 🛒 Vásárlás (ingyenes próba-igazolás) · 🔍 Klub-szemle · 🎯 Képesség-keresés | Az átigazolás |

**Más pillanatok:**
| Pillanat | A lecke (rész) |
|---|---|
| az első játékos-adatlap bezárása (átigazolási időszakon kívül) | a keret alapjai: posztok, csere, megbízás |
| koppintás a büdzsé-sávra | a pénz és az ⚖️ erőmérleg |
| koppintás a ⚖️ csapategyensúly-mérőre | A csapategyensúly |
| koppintás a Run szintre vagy a kupára | A kupák |
| az első átigazolási időszak a HUB-on | az átigazolási időszak + a többi út (esemény, felfedezett, sztár piac, stáb, eladási ajánlatok) |
| az időszakban az első adatlap | az eladás két útja (a próba-üzemmóddal: gyors eladás zárva, piacra percek nélkül) |
| az első szezonzárás után a HUB | A szezon vége |
| az első talizmán-húzás | A talizmán-húzás |
| az első kihívás-ajánlat | A kihívások |
| a korai (nulladik szintű) stílus-ajánlat | Korai csapatstílus |
| a csapatstílus választása / utána | A klub filozófiája · Stíluspont és képességfa |
| a jutalom-képernyők első megjelenése (párkémia, passzkémia, gyilkos páros, szárny, fejlesztés, jutalom-skill) | a hat jutalom-lecke |
| a scout első felfedezése | A scout felfedezése |

## Szabályok
- Minden rész és lecke **egyszer** jön; ha az egész leckét (vagy a részt) már látta, nem ismétlődik.
- Futó lecke közben nem indul új; a közbejövő ablakot (célkitűzés, mérföldkő-kártya, tipp) megvárja.
- A lecke alatt minden funkció **ugyanúgy használható** — a lecke csak mutat és magyaráz; bármikor bezárható
  („Kihagyom a leckét”).
- ☰ Menü → 🧭 Vezetés: „📖 Leckék” kapcsoló (kikapcsolva nincs lecke), és minden lecke újranézhető.

## 🔄 Frissítés a kezdőlapon
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx4kd50qb9ft): „Kezdőlapon jelenleg nem lehet frissíteni. Nem reagál a fentről lefelé
> csúsztató frissítő gesztusra és nincs gomb amit meg lehetne nyomni a frissítéshez"

A kezdőlap alsó sorában „🔄 Frissítés” gomb; a kezdőlap tetején lefelé húzva („⬇ Húzd lejjebb…” → „🔄 Engedd el…”)
ugyanez. A játék előbb ment, a service worker frissítését kéri, utána újratölt (a HTML hálózat-első, tehát a friss
verzió jön). A telepített appban a böngésző saját húzós frissítése nem él — ez pótolja.

## Próba
`tools/nyitott-leckek-1-0-12-20-00-proba.js` (10/10): a tudásszintek, a PvP, a rész-tábla, a menüpontok (egyszer),
a nem-menü pillanatok, az átigazolás a próbával, az eseményes leckék, a kapcsoló, a frissítés-gomb. Külön végigjárva
a 20 menüpont-rész a végigkattintós robottal: elakadás nélkül.

---

## 1.0.12.20.01 — két jegyzet

### 🤝 PvP-ben csak a felső két szint, és nincs visszafogás
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx4zke831l91): „PvPben csak a felső két tanítási szintet lehessen választani. Ne legyen
> ellenfél erősség visszatartás, mert nincsenek fokozatosan kinyíló funckiok."

- A közös karrier beállítójában („Mennyire ismered a játékot?”) a „🌱 Most kezdem” rejtve és tiltva; ha az volt
  elmentve, a választó a „⚽ Játszottam már”-t mutatja (`kutPvpBeallit`). Az egyjátékos beállítás érintetlen marad.
- Közös karrierben az első idényi ellenfél-visszafogás (1.0.12.17.00, `kutFekK`) kifejezetten 0 — eddig is csak a
  Kezdő úthoz kötődött, most a PvP külön is ki van zárva.

### 🐟 Saját csukafejes-jelenet (3D)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx4yuykj29sj): „Nincs külön csukafejes animáció"

A Csukafejes skill gólja a 3D-ben saját mozdulatot kapott (`kamKimenetel`, `sk==="skCsuka"`): a csatár nekifut,
vízszintesen előrevetődik (≈ 85°, 0,75 m magasan), a mellmagasságban (≈ 1 m) érkező labdát a levegőben fekve fejeli,
aztán hasra érkezik és a földön csúszik; a labda alacsonyan megy be. A vágás a vetődés előtt oldalnézetre vált, és a
csatárt meg a labdát követi. A sima fejes (beadás, szöglet) a régi.

**Próba:** `tools/jegyzetek-1-0-12-20-01-proba.js` (5/5).

---

## 1.0.12.20.02 — a párharc is 3D-ben
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx54biyi2l4p): „PvP párharcban a régi 2ds jelenetek futottak valamiért"

Az ok: a kamera-kapcsoló (`kamAktiv`) a párharcot 1.0.11.12.00 óta szándékosan kizárta, mert ott az óra nem áll meg a
jelenetre. Mostantól a párharcban is a 3D jelenet fut, de rövid változatban: csak a teljes jelenet (felvezetés +
kimenetel), a gól utáni lelátó-vágás és a 2D ismétlés elmarad (`kamParharc`). Mérve egy gól: párharcban ~5,0 mp
(egyjátékosban, „Mindkettő” módban 9,3 mp). A párharc sora változatlan: egyszerre legfeljebb egy jelenet vár.

**Próba:** `tools/jegyzetek-1-0-12-20-02-proba.js` (4/4); a `kamerak-1-0-11-12-00` próba 1. pontja az új szabályt méri.
