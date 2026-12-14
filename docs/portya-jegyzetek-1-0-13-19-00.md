# Kártyagyűjtemény, legendás lapok és nyolc jegyzet — 1.0.13.19.00

KIMONDOTT KÉRÉS: „Dev jegyzetek + a kártya amire rányomsz, hogy megnézd, ne kerüljön feljebb a layoutban mint a többit
maradjon a helyén a sorrendben. Úgyis látszik a tartalma a külön kiemelésben."

KIMONDOTT KÉRÉS: „Folytasd és csekkold újra a dev jegyzeteket"

## 1. A legyező (D1)
A kézben megnézett lap a helyén marad: nem emelkedik ki, és nem kerül a többi fölé. Bal felső sarkában egy zöld ✓ jelzi,
hogy ezt nézed. A tartalma a részletnézetben olvasható.

## 2. A megerősített ikon neve (D2) — 🐞 jmxizrlo9g48
„Megerősített ikon kártyáján nem látszik a név."

Ha egy kártyán három vagy több sor van (skill, címke, jelek, potenciál, jellem), a kártya tömör módba vált (`jkZsufolt`
→ `jkTomor`), így a név ismét elfér. A megerősítés jele rövidebb lett: `⚡ 86→92`.

## 3. A HUB kártyanézete (D3) — 🐞 jmxj00s07e24o
„A hub játékosok kártya nézetében nem frissül a poszt illeszkedés szerinti értékre a kijelzett rating"

Karrierben a kezdők kártyája a poszton mért erőt mutatja (`playerStrength(p, poszt)`), mint a felállás.

## 4. A kapus átemelése 3D-ben (D4) — 🐞 jmxj3ierbcuqp
„Hibás néha a kapusátemelős gól animaciója. Néha kifejezetten úgy néz ki, mintha fölé emelné. És amúgy a hálóra is esik
felülről, látszólag, de amúgy gól."

Az ív 12 pontból áll, és a célzott cellánál fejeződik be, a léc alatt. A labda a gólvonal után a háló belsejében
ereszkedik, nem a tetejére esik.

## 5. Stílusképességek és értesítések a Portyában (D5) — 🐞 jmxjg2q5e1nvw
„Itt a csapatstílus képességekből mindegyiknél válogatni kell, hogy csak a hatásosak, portyában értelmezhetők maradjanak
benn. Ja és bizonyos értesítéseket itt ki kell venni. Pl. Megnyílta a második csapat filozófia, vagy scout fejlesztés
elérhető áron"

- A `PORTYA_KEP_TILT` listára került minden képesség, amely a Portyában nem hat: a karrier idejéhez, átigazolásához,
  edzőihez, korához vagy a sztárcsapat hosszú távú fejlődéséhez kötöttek.
- A tanító jelzések közül a Portyában csak öt marad (`PORTYA_JELZES_OK`): szerepek, rossz poszt, forma, középpályás
  szerep, élő csere. A második filozófia, a scout és a hasonló karrier-értesítések nem jelennek meg.
- A stílus-kártya számlálója (`styleCardTick`) a Portyában nem fut.

## 6. Kártyagyűjtemény a profilban (D6) — 🐞 jmxjiac7qbr9h
„Kártyagyűjtős felület a profilban. Oda mindig az adott, lezárt karrier vagy portya legjobb 3 játékosa, de minimum UR
kártyás játékosa kerül fel. Ugyanabból a játékosból nem lehet két kártya, mindig a legjobb felülírja a kevésbé jót, ha
új jön."

- Új profil-szekció: 🎴 Kártyagyűjtemény. A tárolója a profilé (`kartyaGyujt30_0`), nem egy karrieré.
- Mikor kerül fel kártya: a karrier lezárásakor és a Portya végén (győzelem, bukás vagy feladás után, futamonként
  egyszer).
- Kik kerülnek fel: a keret 3 legjobbja, és mellettük minden UR-szintű (98+) játékos.
- Egy játékosnak egy kártyája lehet. Új kártya csak akkor írja felül a régit, ha erősebb.
- A Portya végi összegző megmutatja, kik kerültek be most.

## 7. Legendás lapok és a draft-pörgetés (D7) — 🐞 jmxk4dzv98gy1
„Amikor már csak pluszos kártyák vannak, akkor az összes kártyát felajánlja fejlesztésre a játék, de valójában nem lehet
őket fejleszteni. Szerintem hainden kártya +-os már, akkor legyen az, hogy drágábban el lehet kezdeni legendássá
alakítani a kártyákat. Ja és játék közbeni három draftpörgetés eseménynél szintén legyen felscalelve a bedobott
játékosok, hogy annak megfelelően legyen hasznuk, hogy a csapatunk már erősebb közben"

- A lapfejlesztés listáján csak fejleszthető lap szerepel.
- Új Fejlesztőközpont-sor: ⭐ Legendássá alakítás, a „+” lapokból. Ára 110 + 40 × (eddigi legendás alakítások) 🪙, a
  sima fejlesztés kétszerese.
- A legendás lap (`id*`, „★” a név végén) hatása:
  - a jó irány 30%-kal erősebb, a rossz 30%-kal gyengébb;
  - a kockás lapok esélye 10 ponttal nagyobb;
  - ha a lap ⚡-t vagy húzást ad, eggyel többet ad; a szerep-boost ×1,3.
- A futam közbeni draft-pörgetés lapjai megkapják a kezdők eddigi átlagos Portya-fejlődését (`portyaKeretNoves`). A
  kártyán látszik („r+x”), és igazoláskor rá is kerül a játékosra.

## 8. Skill-tanítás tréningenként (D8) — 🐞 jmxk4f3hfc3x8
„A skilltanítás szekció tréning-sessiononként frissült skillekkel legyen, így elkerülhető hogy egy már eladott
játékosnak akarjunk skillt adni"

Minden belépés a Fejlesztőközpontba új tréning-alkalom (`E.ules`), új ajánlattal. Ha az ajánlott játékosok közül valaki
már nincs a kezdőben, az ajánlat azonnal újraképződik.

## 9. Magyartalan szövegek (D9) — 🐞 jmxjistv4hmvf
„A legutóbbi fejlesztésekkel bejött egy csomó magyartalan mondat. A karyták szövegeit át kell nézni. Tele van ilyen
hibákkal. És ha már itt járunk, akkor mehet egy általános AI-talanítás. Nagyon sok helyen felfedezhető a scrappy AI
szövegezés."

- Mind a 118 lapleírás (alap, „+”, legendás) újraírva, egyszerű, rövid mondatokkal
  (`tools/lapok/leirasok-1-0-13-18-02.txt`). A stílusonkénti hangulatszövegek egy része is átírva.
- A 24 csapatstílus-szerep leírása újraírva. Ezek a Portya győzelmi jutalmánál is megjelennek.
- A meccs mérlege (mstatModal):
  - az ellenfél neve elé névelő kerül („az Újvári Egyesültek ellen”), mondat elején nagybetűvel;
  - a „gázolt át a Portyázók” tárgy nélküli címe helyett eredményes cím jelenik meg;
  - a „gólkülönbséget nézegetni” mondatot lecseréltük.
- A győzelmi jutalom és a kártyagyűjtemény szövegei rövidebbek, kevesebb gondolatjellel.

## Próba
`tools/portya-jegyzetek-1-0-13-19-00-proba.js`
