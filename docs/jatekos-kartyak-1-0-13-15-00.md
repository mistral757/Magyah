# 🎴 Játékos-kártyák (1.0.13.15.00-tól)

KIMONDOTT KÉRÉS: „Növelné a játék immerziot, ha a draftnál (legyen az portya vagy sima) ténylegesen játékos kártyák
lennének. Készítsünk kártya modelleket különböző méretű megjelenéshez. A sima draftnál mivel nem tudjuk a játékosok
értékelését, alapból mindenki karytája szürke és csak felforsitas után kap szint + POT számot. Portyánál a játékos
ratingja adja a színt, de az arc mindig legyen ott, plusz ami még ráfér a mérettől függően. Lehetne a portya draftnál
mindig egy pakli nyitás animáció az egyes draft köröknel, mindig felirat a csomagoláson, hogy milyen pozira jön a nyitás,
aztán egyesével vegiglapozhatók a kártyák (Yu-Gi-Oh szerűen), és kiválasztható, melyiket akarod. A sima draftnál pedig
lehessen választani, hogy lista nézetben kéred a draft köröket vagy csapatpakli csomagolásosan … A kártyaszínek legyenek
többszintűek. … fehér és bronz alulra, felülre pedig gyémánt a lila alá, a lila fölé pedig fekete-arany, majd utána a
piros, végül csillogós UR (Yu-Gi-Oh) hatású. … ezek a kártyák ugye a sima módban a szezonkártya témával valahogy össze
kéne hogy egyeztetődjenek. És ezek a kártyák minél több helyen megjeleníthetővé kéne váljanak. hUB, felállás, igazolás,
stb."

A munka három részben készül:
- **K1:** a kártyamodell és a Portya-draft csomagja;
- **K2:** a sima draft csomag-nézete;
- **K3:** a kártyák a játék többi részén, és a szezonkártya-összehangolás.

## K1 — a kártyamodell (`jkKartya`)

### Kilenc szint
fehér · bronz · ezüst · arany · gyémánt · lila · fekete-arany · piros · **UR**, és a szürke a még fel nem mért lap.

| Szint | Rating (`jkTierR`) | POT (`jkTierPot`) | Szezonkártya (`JK_SZEZON`) |
|---|---|---|---|
| Fehér | < 70 | < 1250 | — |
| Bronz | 70–74 | 1250–1629 | — |
| Ezüst | 75–79 | 1630–2229 (medián fölött) | Ezüst |
| Arany | 80–84 | 2230–3039 (P75) | Gold |
| Gyémánt | 85–87 | 3040–3699 (P90) | Diamond |
| Lila | 88–90 | 3700–4399 | Stellar |
| Fekete-arany | 91–93 | 4400–5259 | Mítikus |
| Piros | 94–97 | 5260–6499 (P99) | Gyilkos, Vadista szandál |
| UR | 98+ | 6500+ | GODLIKE |

A POT-határok a mért draft-eloszlásra épülnek (medián 1630, P75 2230, P90 3040, P99 5260).

A szintek megjelenése:
- az arany fölött végigfut a lapon egy fény-sáv;
- a gyémántnak csiszolt mintája van;
- a fekete-aranynak aranyszegélye;
- a pirosnak lángoló fénye;
- az UR sötét lap holografikus szivárvány-fóliával, csillámokkal és szivárvány-kerettel.

### Négy méret
A méret az em-alapú skála, egy betűméret állítja:

| Méret | Hol | Mi van rajta |
|---|---|---|
| mini | pálya | Rating, poszt, arc, név |
| kis | listák | + zászló, klub · idény, szint |
| közép | draft | + skill, jelvények (kémia, ár, kedvelt), szezonkártya |
| nagy | lapozó, adatlap | ugyanez nagyban |

- **Az arc** mindig rajta van: `faceImgHtml`, a klub mezében, alul elhalványuló portréként.
- **A hátlap** a klub vagy a csomag színeiben van, aranyszegélyes MAGYAH-jellel.
- **A felfordulás** (`jkFordul`) a hátlapról az előlapra vált; a lila fölötti lap ilyenkor felvillan (`jkVillan`).

### A csomag (`jkCsomag`)
Fóliacsomag cakkos szélekkel és mozgó fénnyel. Rajta a márka, az ikon, a cím, a kör és a lapok száma. Bontáskor
megrázkódik, a teteje leszakad, a teste lecsúszik.

## K1 — a Portya-draft csomagja
- **A csomag:** minden kör egy lezárt csomag. A felirata a hely és a poszt („Kezdő · Középcsatár”), a kör, és a lapok
  száma („3 + 1 IKON LAP”). A színe a poszt csoportjáé: kapus sárga, védő kék, középpályás zöld, csatár piros.
- **A bontás:** koppintásra megy, utána jön a **lapozó**:
  - egyszerre egy nagy kártya látszik, amely az első megnézéskor a hátlapjáról fordul fel;
  - lapozni ◀ ▶ gombbal vagy söpréssel lehet, a pöttyök mutatják, mit láttál már;
  - bármelyik lapnál ott a „✅ Őt választom”;
  - a végén (vagy a „⏩ Mind egyben” gombbal) jön az **áttekintés**: a kör minden lapja egymás mellett, onnan is
    választható, és a „🎴 Újra végiglapozom” visszavisz a lapozóba.
- **A lapok:**
  - a színük a Rating szintje;
  - az Ikon 👑 IKON cimkét és az árát („😈 −1 ❤️”) viseli;
  - jelvény mutatja a kedvelt posztot (az osztály ikonjával) és a kémia-növekményt („🔗 +2”);
  - rajtuk a klub és az idény, valamint a skill.
- **Az állapot** csak a képernyőé: újratöltés után a kör csomagja újra lezárva jön. Automatikus játékban és a
  próbákban rögtön az áttekintés látszik (`PTY_PACK_TESZT` kapcsolja be a próbában).

Próba: `tools/kartyak-k1-1-0-13-15-00-proba.js`

## K2 — a sima draft csapatpaklija (1.0.13.15.01)
- **A nézet:** a draft tetején választható: 📋 Lista vagy 🎴 Csapatpakli. A választás megmarad (`draftNezet30_0`).
  - Alapból a csapatpakli jön; a gépi próbákban a lista.
- **Egy draft, két arc:** a két nézet ugyanannak a `renderSquad`-hívásnak két felülete. A felmérési keret, a felmért
  nevek, az edző tippje és a választás közös. A nézetváltás nem rajzol újra, így a keret nem sorsolódik újra.
- **A csomag:**
  - a kipörgetett klub két színében, a klub mezével;
  - rajta a klub neve, az idény, a kör (vagy a pad-kategória) és a lapok száma.
- **A lapok:**
  - Kibontás után egyesével lapozhatók (◀ ▶, söprés, pöttyök; a felmért lap pöttye aranykeretes).
  - A karrierben a lap **szürke**:
    - rajta az arc, a név, a poszt, a zászló, a klub · idény · kor;
    - alatta a jellem (karizma, kapcsolódás, vérmérséklet);
    - a Rating helyén „?”.
  - A **👁 Felmérés** megfordítja a lapot:
    - a POT-becslés szerinti szint (`jkTierPot`) és a POT ott a lapon;
    - a lila fölötti lap felvillan;
    - a lista sora is átfordul.
  - Klasszikus módban a lap rögtön a Rating szintjével jön (vakon szürke).
  - Jelvények: „👔 az edző tippje”, „már nálad”, „nincs szabad posztja”.
- **A választás:** az „✅ Őt választom” a lap alatt van, a lista útját járja (posztválasztás a pályán, vagy a pad).

Próba: `tools/kartyak-k2-1-0-13-15-01-proba.js`

## K3 — a kártyák a játék többi részén (1.0.13.15.02)
- **A szint és a szezonkártya:**
  - A karrierben a lap színe a mostani Rating szintje (`jkTierR`) és a szezonkártya (`JK_SZEZON`) közül a magasabb.
    Egy GODLIKE szezonkártyás játékos lapja tehát UR, akkor is, ha a Ratingje lejjebb csúszott.
  - A lapon ott a szezonkártya jele (🃏 Gold, 🃏 GODLIKE …).
  - Klasszikus módban a lap színe a Rating szintje (vakon szürke), a Portyában a Portya-Rating szintje.
- **HUB — a felállás kártyákon:**
  - A keretlista fölött 📋 Lista · 🎴 Kártyák váltó van. A választás megmarad (`hubNezet30_0`); alapból a lista.
  - Kártyanézetben a **kezdő 11 a felállás soraiban** áll, mini lapokon, zöld gyepen: elöl a csatárok, hátul a kapus.
  - Alatta a cserepad és a tartalékok kis lapokon.
  - Egy lapra koppintva ugyanaz a játékos-adatlap nyílik, mint a listából.
- **Az adatlap 🎴 gombja:** a játékos nagy lapja a képernyő közepén, felfordulva (a lila fölött felvillan). Rajta:
  - a Rating, a poszt, a zászló;
  - a POT (pontos vagy becsült);
  - a jellem;
  - a szezonkártya jele.

  Koppintásra bezárul.
- **Igazolás:** az ajánlat képernyőjén ott a jelölt lapja a klubja színeiben.
  - Ha még nem mérted fel, a lap szürke (a Rating rejtett, mint a listában).
  - Felmérve a POT-becslés szintjével és a POT-tal jelenik meg; a szezonkártya itt is felemelheti.

Próba: `tools/kartyak-k3-1-0-13-15-02-proba.js`

## 1.0.13.15.03 — hosszú nevek, HUB-sor kártyája, jegyzet jmxgj4zo52nmk

### Hosszú nevek a lapon
KIMONDOTT KÉRÉS: „az egyik screenshoton szövegösszecsúszásokat láttam a kártyán. Ezt ellenőrizd majd, ne legyenek a hosszú
neveknél se parák. Megoldás lehet pl. Hogy csak a "becenév" legyen kiírva ilyenkor"
- A lapon a rövid név (becenév) áll, teljes név a súgóban (title).
- **Zsugorítás:** ha a név a mérethez hosszú, a betű zsugorodik, legfeljebb 0,5-re. A hossz a széles betűkkel súlyozott.
  Mérethatárok: mini 8, kis 10, közép és nagy 12 egység.
- **Rövidítés:** ha 0,62-n sem férne el, egy tag marad belőle: az első (ha legalább 3 betűs), különben a leghosszabb.
  Szóköz és kötőjel mentén is darabol, így „Papírzsebkendő Jean” → PAPÍRZSEBKENDŐ, „Vrájt-Filipszilonos” → VRÁJT.
- **Jellem:** legfeljebb két sor.
- **Mini lap:** a poszt címkét kap, így a sötét hajon is olvasható.
- **Próba:** a 40 leghosszabb név mind a négy méretben, teljes tartalommal (160 lap). Nincs levágás, átfedés, kilógás.

### A HUB-sor kártyája
KIMONDOTT KÉRÉS: „a HUB-ba valahogy nem tudnánk beépíteni ezt? Hogy mondjuk a játékos nevének sávja baloldalon ennek a
kártyának egy megfelelőre lekicsinyített verziójával induljon?"
- A keretlista minden sora a játékos **mikro-kártyájával** indul (kb. 40 × 57 px): az arc a mezben, a szint színében
  és csillogásával, a sarokban a Rating.
- **A szín** a játékos saját Ratingjéből és szezonkártyájából jön. Egy rossz posztra állított 87-es is gyémánt marad.
- **A szám a sarokban** ugyanaz, amit a sor jobb széle mutat (a poszthoz igazított Rating).

### 🐞 jmxgj4zo52nmk — Portya: tiszta lap emeletenként, és a jegyzet-típusok
- KIMONDOTT KÉRÉS: „portya stage-ek között legyen törölve minden piros, sárga és sérülés.”
  - Az új emeletre (és az Időgép új korszakába) lépve minden sárga lap, eltiltás és sérülés törlődik (`portyaTisztaLap`).
  - A feed kiírja, mi törlődött.
- KIMONDOTT KÉRÉS: „Kéne egy játékmechanika hibátípus ide a legördülő menüben … az eddig jegyzetek jellege alapján frissítsd a
  legördülő menü témapontjait”.
  - Az eddigi 143 jegyzet alapján új típusok:
    - Játékmechanika;
    - Portya / Labirintus;
    - 3D jelenet: kamera, vágás, tempó (külön a figuráktól);
    - Meccs-feed / kommentár;
    - Skill / csapatstílus / szerep / kémia;
    - Kártya / draft;
    - Talizmán / ereklye;
    - Telefon / böngésző.
  - Ötletnek új: Portya-ötlet, Játékélmény (unalmas, nincs tétje), Játékmechanika átalakítása, HUB / menü.
  - A leggyakoribbak elöl. A régi kulcsok megmaradtak, így a régi jegyzetek típusa is kiírható.

Próba: `tools/kartyak-nevek-1-0-13-15-03-proba.js`
