# Változásnapló

Minden érdemi változás ide kerül. A formátum a [Keep a Changelog](https://keepachangelog.com/hu/1.1.0/)
ajánlását követi, a verziózás [SemVer](https://semver.org/lang/hu/) szerinti:

* a **javítás** a harmadik számot növeli (0.9.0 → 0.9.1),
* az **új funkció** a másodikat (0.9 → 0.10),
* az **1.0.0** az 1. fázis vége, a közös platformalap
  ([fejlesztési terv](docs/audit/05-fejlesztesi-terv.md#5-az-1-fázis-lépései)).

A hibakódok (K-01, B-02 …) a [kódauditra](docs/audit/03-kodaudit.md) utalnak.

## [Kiadatlan] – 1.0. lépés: gyorsjavítások

A `main` ágra kerüléskor ebből lesz a **0.10.0**.

### Új
- **Osztály oldal** (`osztaly/`): ide kerültek az osztályhoz kötött napi információk, amelyek
  eddig a kezdőlapon voltak: „most hányadik óra van”, csengetési rend, visszaszámlálók, belépve a
  hirdetések, a mai óráid és a közelgő események, valamint a naptár és az órarend csempéje.
- **Kétcsoportos menü:** Tanulás (Kezdőlap, Cisco, Linux, Jegyzetek, Gyakorló) | Osztály
  (Osztály, Naptár, Órarend).

### Változott
- **A kezdőlap a tanulásé:** a modulcsempék kerültek előre, az osztály-funkciók egy külön
  szakaszból érhetők el. A saját visszaszámlálók megmaradnak, csak az Osztály oldalon látszanak.
- **A supabase-js saját másolatból töltődik** (2.120.0, `kozos/vendor/`), nem a jsDelivr CDN-ről
  verzió nélkül. Így a lapon csak a repóban látható kód fut, és a CDN kiesése nem viszi magával a
  belépést. *(B-01)*

### Javítva
- **Próbavizsga:** parancsbeírás és alhálózat-számítás csak hálózati téma mellett kerül a
  kérdések közé, és csak a kijelölt témákból. Csak Linux-témáknál a két gomb letiltva látszik, a
  felület meg is mondja, miért. *(K-01)*
- **Terminál és IOS-válaszok:** az ellenőrző elfogadja az `int ra f0/1-4`, `sh ip ro` és
  `sw mo a` rövidítést, ahogy a valódi IOS is. A konfigurációs módban kétértelmű `ip ro` továbbra
  sem jó. *(K-02)*
- **Beírós válaszok:** az ékezet nem számít (`idoszelet` = `időszelet`, `harom` = `három`). *(K-03)*
- **Belépős lapok:** ha a kapcsolat könyvtára nem töltődik be, „Nem sikerült kapcsolódni” üzenet
  jelenik meg „Újra” gombbal, nem a félrevezető „még nincs bekapcsolva”. Az Osztály oldal
  hálózati hibánál nem írja azt, hogy lejárt a belépés. *(K-04)*
- **Parancstár:** egy elírt kódblokktípus (`lang`) nem állítja meg a lap kirajzolását. A blokk
  kiemelés nélkül jelenik meg, a konzol figyelmeztet. *(K-06)*
- **Adatbázis:** az esemény és a hirdetés szerzőjét (`letrehozta`) mindig az adatbázis tölti ki,
  és utólag sem írható át más felhasználóra. Tag törlésekor a bejegyzései szerző nélkül
  megmaradnak. *(B-02)* **Élesítéshez a `supabase/schema.sql`-t újra le kell futtatni** (a fájl
  többször is futtatható, adatot nem töröl).
- **Csengetési rend:** a „10.” óra száma nem folyik össze az időponttal.

### Dokumentáció
- [0. fázis: projektállapot-felmérés](docs/audit/README.md): architektúratérkép, funkcióleltár,
  kódaudit, tudásleltár, technikai fejlesztési terv.
- `README.md`, `CHANGELOG.md`, `kozos/vendor/README.md`.

## [0.9.0] – 2026-10-13 – Osztályoldal

Az első, egy osztálynak készült változat. A git-előzmény alapján utólag összefoglalva.

### Új
- 2026-09-18 – **Packet Tracer parancstár:** kereshető Cisco-parancskártyák magyarázattal,
  másolással.
- 2026-09-20 – **Segédlet kategória:** alhálózat-kalkulátor, táblázatok, vizsgamenet.
- 2026-10-06 – **Osztályoldal:** kezdőlap (most hányadik óra, csengetési rend,
  visszaszámlálók), jegyzetek, gyakorló (kvíz, terminál, alhálózat, tanulókártyák, próbavizsga
  rendes és szigorú jegyhatárokkal).
- 2026-10-06 – **Belépős részek:** Supabase-séma szerepekkel és RLS-sel, fiók, naptár, órarend,
  hirdetések.
- 2026-10-13 – **Linux parancstár:** 60 kártya, jogosultság-jelzés, saját adatok,
  chmod-kalkulátor, offline működés.

[Kiadatlan]: https://github.com/Nokedli25TTV/Cisco_parancsok/compare/v0.9.0...HEAD
[0.9.0]: https://github.com/Nokedli25TTV/Cisco_parancsok/releases/tag/v0.9.0
