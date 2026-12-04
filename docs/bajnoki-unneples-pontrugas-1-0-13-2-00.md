# 🏆 Bajnoki ünneplés, az ellenfél pontrúgás-góljai, az ablakok a jelenetsáv alatt (1.0.13.2.00)

Három fejlesztői jegyzet. A jelenetekhez új 2D-s EVA-sablon nem készült: a bajnoki cím a meglévő kupa-ünneplést
kapja, az ellenfél pontrúgásai a meglévő 3D szöglet- és szabadrúgás-jelenetet.

## 1. A bajnoki cím ünneplése (🐞 jmx986qbb2t4q)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx986qbb2t4q): „Bajnoki győzelem után hiányzik a győzelmi animáció, ugyanaz kellene kb.
> Mint a kupagyőztesnél."

**Előzmény:** a jmwvwgbxqhkev jegyzetnél (1.0.12.7.00) kérdésként maradt nyitva az egyperces ünneplés. Az 1.0.12.11.00 csak a kupákra
hozta el (`kupaUnnepIndit`).

**Most:** a bajnokavatás (`showChampionScreen`) mindkét útja ugyanazt az ünneplést indítja a trófea-képernyő ELŐTT:
- a cím menet közben, matematikailag dől el;
- vagy a szezonzáráskor, az utolsó fordulóban / gólkülönbséggel.

A jelenetsor:
- a lefújás felirata: „BAJNOKOK! … pont, … gólarány — a(z) [liga] a miénk!”;
- a hősök: a szezon legtöbbszöri „meccs embere”, a csapat bajnoki gólkirálya, a gólpasszok mestere, és a kapitány;
- a lelátó, a sor az érmekkel, a trófeaemelés, a csapatstílus koreográfiája;
- a záró kép: „BAJNOKOK”.

További részletek:
- **A szint és a szín:** a szint a divízió rangja szerint nő: D6 → 2, D1 → 6, a szuperligák 7, piramis nélkül 4. A színt a divízió arculata adja.
- **A fejléc:** „[szezon] · bajnoki cím”, a cím a liga neve.
- **Átugrás:** az „Átugrom” után (vagy a végén) jön a bajnokavatás megszokott képernyője, a „Tovább”-ja pedig ugyanazt indítja, mint eddig (pl. a Run-záróképernyőt).
- **Ahol kimarad:** végigjátszásban és közös karrierben nincs ünneplés (`kuLehet`), mint a kupánál; ott csak a képernyő jön.

## 2. Az ellenfél pontrúgás-góljai (🐞 jmx7wozyidor2)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx7wozyidor2): „Az ellenfél is tudjon szabadrúgásból vagy szögletből gólt szerezni.
> Legyen erre animáció."

**Eddig:** minden kapott gól egy fajta nélküli „Gól: X” sor volt, így a jelenete is mindig sima lövés.

**Most:**
- **Arányok:** a kapott gólok 14%-a szögletből, fejjel születik (`OPP_SZOGLET_ARANY` = a saját fejes-szöglet gólok aránya, `SETPIECE_GOAL_SHARE`), 5%-a szabadrúgásból (`OPP_SZABAD_ARANY`).
- **A sor:** „Gól: X — szöglet után, fejjel”, illetve „Gól: X — szabadrúgásból, a sorfal fölött”.
- **A jelenet:** a lejátszó (`MEV_GOL_ALT`) ebből olvassa ki a fajtát. A 3D jelenet a szöglet-felvezetés fejes góllal, illetve a szabadrúgás (sorfal, csavart lövés). A rúgó és a fejelő az ellenfél mezében van, a védők és a sorfal a mieink.
- **Ami nem változik:** a gólok SZÁMA (csak a fajtájuk). Párharcban a közös lista dönt, ott a régi sor marad.

Mérve, valódi meccseken: 48 kapott gólból 3 szöglet és 3 szabadrúgás.

## 3. Az ablakok a jelenetsáv alatt (🐞 jmx7wkml64zse)
> KIMONDOTT KÉRÉS (🐞 jegyzet jmx7wkml64zse): „Menetrend és tabella megnyitásánál nincs megvsinálva, hogy amíg fent fut
> az animáció, addig lejjebb csússzon az ablak és utána vissza fel."

Az 1.0.12.18.00-s eltolás (`--jsavEltol`) eddig három dologra hatott: a lapra, a menü-ablakokra (`#scWindow` …) és a
ragadó sávokra. A saját rétegű ablakokra nem.

Mérve (mind a 27 jelenetsávos menüpont megnyitva, a sáv 210 px magas):

| Ablak | A kártya teteje eddig |
|---|---|
| menetrend-tabella | 36 px |
| akadémia | 10 px |
| meccserő | 10 px |
| talizmán | 10 px |
| láda | 10 px |

Mind az öt a sáv alá került.

Mostantól ezek, és a többi saját rétegű ablak is (kihívások, edzői elemzés, infópult, nehézség):
- a sáv alatt kezdődnek (224 px), a kártya rövidebb, hogy az alja is látsszon;
- a sáv eltűnésekor ugyanazzal a lágy mozgással csúsznak vissza (0,38 s), mint a lap.

Fekvő nézetben a fejléc magassága is hozzáadódik.

## Próbák
- Új: `tools/jegyzetek-1-0-13-2-00-proba.js`:
  1. az öt ablak a sáv alatt, utána visszacsúszik;
  2. a bajnoki ünneplés, utána a képernyő; végigjátszásban nincs;
  3. valódi meccseken a pontrúgás-gólok, és a 3D jelenet az ellenfél mezében;
  4. nincs oldalhiba.
- Zölden lefutott: `kupa-unneples-1-0-12-11-00`, `menetrend-1-0-12-2-03`, `parharc-menetrend`, `jelenetsav-1-0-12-4-00`,
  `menupont-jelenetek-1-0-12-11-00`, `navdokk-oltozo-1-0-12-18-00`, `figura-jelenet-1-0-12-8-00`, `kamerak-1-0-11-12-00`,
  `sima-gol-3-9-346`, `jegyzetek-1-0-13-1-00`.
- Korábban is bukó (a változtatástól függetlenül): `csapatszerepek-3-9-293`.
