# 🎚 A taktika saját csúszkái: 5 + 3, egyszerre 3 mozdítható, 100-tól 4 (1.0.13.0.00)

> KIMONDOTT KÉRÉS (🐞 jegyzet jmx4oirv16hu1): „A hangsúly csúszkákból legyen 3mal több alap járaton, az a 3+ az
> taktika specifikus csúszka legyen és kevésbé legyen hatékony az elején”
>
> A pontosítás: „Csuzskak: igen, 5 taktika mindegyikhez új 3 De. Ezek is az alap csuzskak közé jönnek, nem növelik az
> állítható csuszkák számát. Marad a 3. Ha a taktika 100at eléri ismertségeb, onnatól 4. Ezeknek a csuszkáknak au
> erejét a taktika ismertség és illeszkedés együttese fejleszti”
>
> A döntés: **„Fix 3, 100-tól 4”**.

## Mi változott
| | Eddig (3.9.330 – 1.0.12.20.02) | Mostantól (1.0.13.0.00) |
|---|---|---|
| Választható csúszka taktikánként | 5 általános | **5 általános + 3 a taktika sajátja (⭐) = 8** |
| Egyszerre mozdítható | ismertség-létra: 60 → 1, 70 → 2, 80 → 3, 89 → 4, 99 → 5 | **3 az ismertségtől függetlenül, 100-as ismertségtől 4** |
| 60-as ismertség alatt | nem volt csúszka (és gyors játékterv sem) | 3 mozdítható; a hatás kicsi, mert az ismertség-görbe alacsony |
| Az erő | ismertség-görbe × illeszkedés | ugyanaz; a ⭐ csúszkák haszna még ×0,6 → ×1 (az ismertséggel nő) |

A játékban **6** taktika van (Gyors kontra, Labdatartás, Totális futball, Buszparkolás, Hosszú labdák, Széljáték), nem 5.
Mind a hat kapott 3-3 saját csúszkát, összesen 18-at.

**Major lépés:** a futó karrierekben is megszűnik az 1…5-ös létra. Aki eddig 99-es ismertségen 5 csúszkát állított,
annál a lista első 3 (100-tól 4) mozdított csúszkája hat, a többi nem. Ugyanez a szabály, ami eddig is élt, ha a keret
szűkült. A panel és a gyors játékterv a 3-as / 4-es kerettel dolgozik.

## Az erő
- **Az általános csúszkák** nem változtak: a haszon `dialProCurve(lv) × fm`, a kár `dialConCurve(lv) / fm`.
  Az `lv` az ismertségből jön (60 → 1. fok, a taktika plafonja → 20. fok), az `fm` az illeszkedésből.
- **A saját (⭐) csúszkák** haszna ezen felül `tdSajatSzorzo() = 0,6 + 0,4 × (lv − 1) / 19`. Az elején ×0,6, a plafonon
  ×1. Az erejüket így „a taktika ismertség és illeszkedés együttese” fejleszti: az ismertség kétszer (a görbe és a
  szorzó), az illeszkedés a hasznot szorozza, a kárt osztja. A kár nem kap kedvezményt.
- Mért értékek (`tools/taktika-sajat-csuszkak-1-0-13-0-00-proba.js`, teljesen kihúzva):

| Eset | Érték |
|---|---|
| általános csúszka haszna, 60-as ismertség | +2,5% |
| saját csúszka haszna, 60-as ismertség | +1,5% (×0,6) |
| saját csúszka haszna, 95-ös ismertség | +17,93% |
| ugyanez jobb illeszkedéssel | +26,9% |
| saját csúszka kára, 95-ös ismertség | −7,21% |
| ugyanez jobb illeszkedéssel | −4,81% |

## A 18 saját csúszka
Mindegyik kétvégű, mint az általánosak. Mindkét végnek van haszna és kára. A meglévő csatornákra hatnak: saját /
ellenfél gólesély (perc- és állás-feltétellel), gól- és gólpassz-súly posztra, kontra-ablak, pontrúgás, lap, sérülés.

| Taktika | Csúszka | Bal vég (haszon / kár) | Jobb vég (haszon / kár) |
|---|---|---|---|
| Gyors kontra | Indítás | Biztonsági passz: ellenfél gólesélye ↓ / kontra-ablak ↓ | Mélységi labda: kontra-ablak ↑ / ellenfél gólesélye ↑ |
| | Csalogatás | Magas védekezés: saját gólesély az 1. félidőben ↑ / ellenfél, ha vezetsz ↑ | Mély csalogatás: ellenfél, ha vezetsz ↓ / saját az 1. félidőben ↓ |
| | Befejezés | Higgadt befejezés: csatárok gólsúlya ↑ / kontra-ablak ↓ | Első érintésre: saját gólesély a 70.-től ↑ / sérülés ↑ |
| Labdatartás | Passzsebesség | Türelmes kör: ellenfél ↓ / középpályás gólpassz ↓ | Gyors kombináció: középpályás gólpassz ↑ / sérülés ↑ |
| | Labdavesztés után | Visszarendeződés: lapok ↓ / kontra-ablak ↓ | Azonnali visszatámadás: ellenfél az 1. félidőben ↓ / lapok ↑ |
| | Építkezés | Hosszú kirúgás: csatárok gólsúlya ↑ / középpályás gólpassz ↓ | Hátulról építkezés: középpályás gólpassz ↑ / ellenfél ↑ |
| Totális futball | Helycserék | Fix posztok: sérülés ↓ / saját gólesély ↓ | Folyamatos rotáció: saját ↑ / ellenfél a 70.-től ↑ |
| | Szélső védők | Bent maradnak: ellenfél ↓ / szélső védők gólpassza ↓ | Felfutnak: szélső védők gólpassza ↑ / ellenfél ↑ |
| | Közös letámadás | Zónában: lapok ↓ / ellenfél az 1. félidőben ↑ | Egységben előre: ellenfél az 1. félidőben ↓ / ellenfél a 70.-től ↑ |
| Buszparkolás | Fal | Egy vonal: saját ↑ / ellenfél ↑ | Kettős fal: ellenfél ↓ / saját ↓ |
| | Időhúzás | Rendes tempó: lapok ↓ / ellenfél, ha vezetsz ↑ | Időhúzás: ellenfél, ha vezetsz ↓ / lapok ↑ |
| | Kitörés | Mindenki hátul: ellenfél ↓ / kontra-ablak ↓ | Egy ember elöl: kontra-ablak ↑ / ellenfél ↑ |
| Hosszú labdák | Célpont | Lapos ívek: középpályás gólpassz ↑ / csatárok gólsúlya ↓ | Magas labda a célpontra: csatárok gólsúlya ↑ / középpályás gólpassz ↓ |
| | Második labdák | Visszahúzódás: ellenfél ↓ / saját a 70.-től ↓ | Rárontás: saját az 1. félidőben ↑ / lapok ↑ |
| | Pontrúgások | Gyors folytatás: kontra-ablak ↑ / pontrúgás-gólok ↓ | Kiharcolt pontrúgások: pontrúgás-gólok ↑ / kontra-ablak ↓ |
| Széljáték | Beadások | Kapu elé gurítás: csatárok gólsúlya ↑ / pontrúgás-gólok ↓ | Magas beadás: szélsők gólpassza ↑ / csatárok gólsúlya ↓ |
| | Szélső párharcok | Visszapassz: sérülés ↓ / saját ↓ | Egy az egy ellen: saját ↑ / lapok ↑ |
| | Oldalváltás | Egy oldalon: ellenfél az 1. félidőben ↓ / saját a 70.-től ↓ | Gyors oldalváltás: saját a 70.-től ↑ / sérülés ↑ |

## A felület és a többi rendszer
- **Panel (Taktika → Hangsúly-csúszkák):** 8 kártya, a saját csúszkák neve mellett ⭐. A fejléc kimondja a szabályt
  („Egyszerre 3 mozdítható, 100-as ismertségtől 4”) és a saját csúszkák mostani szorzóját. Az összegző „3/4 mozdítható ·
  a 4. a 100-as ismertségnél”.
- **Gyors játékterv:** mind a 8 csúszkából választ, 60 alatt is megjelenik.
- **Saját beállítások (mentés):** a ⭐ csúszkák is mentődnek. Más taktikánál visszatöltve az öt általános átjön, a
  másik taktika saját csúszkái nem (az üzenet kimondja).
- **Összkép, elemzés, motor:** a `dialEach` és az összkép a `tdLista(taktika)`-n megy végig (5 + 3).
- A mentett forma nem változott (`S.tactics.dials[taktika][kulcs]`), új mentési mező nincs.

## Próbák
- Új: `tools/taktika-sajat-csuszkak-1-0-13-0-00-proba.js` (7/7).
- Az új szabályhoz igazítva: `taktika-utem-3-9-330`, `jatekterv-1-0-10-3-00` (1. és 5. pont),
  `csuszka-mentes-1-0-11-4-00` (4. pont: a 100-on mentett 4 csúszkából 61-en a 3 legerősebb), `csapatszerepek-3-9-293`
  (6. pont; a 7. pont korábban is bukott, a változtatástól függetlenül).
