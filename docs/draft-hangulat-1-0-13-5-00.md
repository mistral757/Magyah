# 🃏 A draft hangulata a sima draftban · 1.0.13.5.00

KIMONDOTT KÉRÉS: „Nagyon szuper lett a draft hangulata. Ezt vigyük át a sima draftra is"

A felhasználó döntése (a kérdésre: mi alapján kapjon szintet a lap a karrier draftjában, ahol az erő rejtett):
**„Felméréskor fordul”**.

## Mi változik
- **A pörgetés landolása** villan (`#spinCard.dLandolt`).
- **A kipörgetett keret jelöltjei kártya-sorok:** kétvonalas keret, lekerekítve, egymás után befordulva (soronként 0,09 mp
  késleltetéssel, legfeljebb 1,4 mp-ig).
- **A karrier draftjában** a lapok leforditva jönnek (🂠 ?). A **👁 Felmérés** fordítja meg a lapot, és a POT-becslés szerinti szint
  ekkor derül ki:

  | Szint | POT-becslés |
  |---|---|
  | 🥈 Ezüst | 2230 alatt (a draft felső negyede alatt) |
  | 🥇 Arany | 2230–3039 (a felső negyed) |
  | 💜 Legendás | 3040–3999 (a felső tized) |
  | 👑 Ikon | 4000-től („sztár”) |

  A legendás és az ikon lap csillog.
- **Klasszikus módban** (ahol a Rating látszik) a lapok rögtön szinttel jönnek, a Rating szerint, mint a Portyában: ≤80, 81–87, 88–91,
  92+. Vak módban nincs szint.

## Mi NEM változik
A draft mechanikája változatlan:
- a felmérési keret (a scout csillagaiból);
- a lenyíló doboz és az „Őt választom”;
- a posztválasztás, a pad, a családtag-kör;
- az edző tippje.

A szint csak megjelenés: semmilyen rejtett információt nem árul el, amit a felmérés eddig ne mutatott volna meg.

## Kód
- `draftLapSzint`, `draftLapAllit` és a `DRAFT_SZINT` a `renderSquad` előtt.
- A sor szintje a meglévő `updateOvrDisplay` frissítőn megy, ugyanazon az úton, amelyen a felmérés a POT-ot kiírja.
- CSS: `.prow.dKartya`, `.dsz-E/A/L/I`, `.dFordul`. A „kevesebb mozgás” beállítás mellett nincs animáció.

Próba: `tools/draft-hangulat-1-0-13-5-00-proba.js`.
Ellenőrzi:
- valódi karrier-indítással a kártya-sorokat, a befordulást és a leforditott lapokat;
- hogy a felmérés megfordítja a lapot, és a szint egyezik a POT-becsléssel;
- hogy a többi lap rejtve marad;
- hogy a választás a régi úton megy;
- hogy klasszikus módban a lapok a Rating szerinti szinttel jönnek;
- hogy nincs oldalhiba.
