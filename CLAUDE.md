# Magyah — munkaszabályok

## Verziószám — MINDEN commit előtt

Olvasd el és kövesd: **[docs/VERZIOZAS.md](docs/VERZIOZAS.md)**.

- Forma: `1.0.MAJOR.MINOR.PATCH`, a PATCH kétjegyű (00, 01 …).
- Döntés: major = a futó karrierek szerződése vagy egy alaprendszer logikája
  változik · minor = új, a játékos számára látható rendszer vagy
  funkciócsomag (az első commitja; a folytatások patchek) · patch = minden más.
- Két helyen, egyszerre: `index.html` (`const APP_VERSION`) és
  `version.json` (`verzio`). A `version.json` `v` mezője befagyott
  (`3.9.369`), azt soha ne írd át.
- `./tools/check.sh` ellenőrzi a formát és az egyezést.
- A commit üzenete a számmal kezdődik: `1.0.4.8.04: …`.

## Jelenetek — CSAK 3D-ben fejlesztünk (1.0.12.19.02-től)

KIMONDOTT KÉRÉS: „2d animációkat ezen túl nem kell fejleszteni."
Új jelenetet, jelenet-változtatást vagy jelenet-javítást csak a 3D-s kamerás jelenetben
(`KAM_FORGATO`, `kamKimenetel`, kamerák) készíts. A 2D-s `EVA_SABLON` jeleneteket ne bővítsd, ne
írd át és ne igazítsd az új 3D-s jelenetekhez. A meglévő 2D-s kód marad, ahogy van (a régi próbák
futnak rajta). Ha egy 3D-s változás miatt egy 2D-s próba bukik, a próbát igazítsd, ne a 2D jelenetet.
