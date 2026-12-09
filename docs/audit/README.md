# 0. fázis – Projektállapot-felmérés

*IT Learning Platform · felmért állapot: `caa14a7` (2026-10-13) · készült: 2026-12-09*

A cél: mielőtt a projekt egy osztályoldalból nyolcmodulos rendszerüzemeltetési és hálózati
tanulóplatformmá alakul, legyen pontos képünk arról, mi van most, mi működik, és mi akadályozza a
bővítést. **Ebben a fázisban a kód nem változott**, csak ez a dokumentáció készült el.

| # | Dokumentum | Miről szól |
|---|---|---|
| 1 | [Architektúratérkép](01-architektura.md) | fájlok és felelősségek, betöltési sorrend, függőségek, tárolási kulcsok, Supabase, hosting |
| 2 | [Funkcióleltár](02-funkcioleltar.md) | modulonként: mi működik, mi korlátos, mi hiányzik |
| 3 | [Kódaudit](03-kodaudit.md) | 6 funkcionális hiba, 6 biztonsági és 11 technikai adóssági megállapítás, súlyossággal és helyszínnel |
| 4 | [Tudásleltár](04-tudasleltar.md) | a meglévő tartalom a 8 modulra és a 4 tanulási szintre vetítve |
| 5 | [Technikai fejlesztési terv](05-fejlesztesi-terv.md) | architektúra-döntések, egységes tartalommodell, haladásmodell, tesztstratégia, az 1. fázis lépései, szimulátor-stratégia |

## Röviden

**Erős alapokra épülünk.** A kód függőségmentes, jól kommentezett, a tartalom elválik a motortól, a
kimenet következetesen escape-elt (XSS-t nem találtam), az adatbázis RLS-szabályai átgondoltak, és
minden nyilvános modul offline is működik. **Magas súlyosságú hiba nincs.**

**Mennyi tartalom van:** 135 parancstár-kártya (75 Cisco, 60 Linux), 5 jegyzet, 143 kvízkérdés,
40 IOS-terminálfeladat, 803 tanulókártya, végtelen alhálózat-feladat.

**A tanulási szintek szerint:** a hálózati *irányított gyakorlás* erős, a Linux közepes, a többi
hat modul gyakorlatilag üres. **Önálló labor és komplex kihívás sehol nincs ellenőrzött formában**,
pedig az „elsajátított” cél pont ezt igényli. A következő lépés tehát nem a kérdések számának
növelése, hanem a 3. és a 4. szint felépítése.

**A bővítés fő akadályai** (nem hibák, hanem kinőtt szerkezet):

1. **Öt külön témalista, közös azonosító nélkül**, és a kérdéseknek nincs saját azonosítójuk. Emiatt
   ma nem köthető össze, hogy egy jegyzet, egy kérdés és egy parancsfeladat ugyanarról a
   kompetenciáról szól. *(T-05)*
2. **A haladás csak összesítés és csak helyben tárolódik:** témánként két szám a `localStorage`-ban,
   időpont és elemszintű előzmény nélkül, a fiókhoz kötés nélkül. *(T-06, T-07)*
3. **Nincs tesztháló**, a `main` ágra kerülő commit azonnal élesbe megy. *(T-08)*
4. **Két párhuzamos felületi réteg és közös globális névtér:** a Cisco- és a Linux-lapon nincs közös
   menü, és a segédfüggvények kétszer léteznek. *(T-01, T-04)*

**Gyorsan javítható hibák:** a próbavizsga a témaválasztástól függetlenül kér IOS-parancsot (K-01);
az IOS-összevető néhány érvényes rövidítést elutasít (K-02); a beírós válaszok ékezetérzékenyek
(K-03); a supabase-js verziórögzítés és integritás-ellenőrzés nélkül töltődik a CDN-ről (B-01).

## Javasolt irány

* **Marad a vanilla JS + GitHub Pages + Supabase**, nincs keretrendszerváltás és kötelező build
  lépés. A Node csak tesztelésre és ellenőrzésre kell. *(D1, D2)*
* **Offline:** a PWA lesz az elsődleges út, a ZIP tartalék marad. *(D3)*
* **Egy taxonómia (modul → témakör → kompetencia) és stabil azonosító minden elemen.** A mai
  formátumok maradnak, csak kiegészülnek. *(D4)*
* **A haladás eseménynapló:** offline-first, fiókhoz szinkronizálva, osztálytagságtól függetlenül.
  „Elsajátítva” csak akkor, ha az elmélet, az irányított gyakorlás és az önálló labor is
  teljesül. *(D5)*
* **Az osztály-funkciók** (csengetés, naptár, órarend, hirdetések) **külön „Osztály” menübe
  kerülnek**, a kezdőlap pedig fokozatosan tanulási irányítópulttá válik. *(D6)*

**Beépített gyakorló vagy külső eszköz?** Kombináció, ezzel az elvvel: *a platform adja a
tananyagot, a feladatot és az ellenőrzést; a futtatókörnyezet ott legyen, ahol a valóságban is
lesz.* Beépítve: IOS mini-parancsfa, hibakeresési forgatókönyvek, VLSM, Python (Pyodide) és SQL
(SQLite WASM) a böngészőben. Külső eszközzel: Packet Tracer-laborok beillesztett
`show`-kimenettel, Linux- és Windows-laborok saját VM-en, ellenőrző szkripttel. Saját
IOS-emulátort és központi labor-szervert nem javaslok. Részletesen: [fejlesztési terv,
6. pont](05-fejlesztesi-terv.md#6-beépített-gyakorló-vagy-külső-eszköz--javaslat).

## Következő lépés

**1.0 – Gyorsjavítások és alapdokumentáció** (README, CHANGELOG, `v0.9.0` címke), utána
**1.1 – tesztháló**, és csak ezután az átalakítás. A teljes sorrend a [fejlesztési terv
5. pontjában](05-fejlesztesi-terv.md#5-az-1-fázis-lépései) van.

## A felmérés módszere

* Minden követett fájl átolvasása (28 fájl, kb. 12 700 sor).
* `node --check` minden JS-fájlon: szintaktikai hiba nincs.
* A tartalomfájlok betöltése Node-ban és gépi ellenőrzése: egyedi azonosítók, kártyahivatkozások,
  témahivatkozások, kérdésszerkezet, a helyes válasz hossz szerinti torzítása.
* Az `IOS.match` kipróbálása 30 gyakori parancson és rövidítésen.
* Minden lap betöltése fej nélküli Chromiumban, helyi szerverről, konzolhibák figyelésével: a
  nyilvános lapok hibátlanok. A belépős lapok a tesztkörnyezetben nem érték el a CDN-t, így ott csak
  a hálózat nélküli ág volt megfigyelhető (ebből jött a K-04).
* **Nem vizsgált:** az élő Supabase-projekt beállításai (Auth, e-mail-megerősítés, mentések), az
  élő adatok, valamint a nem követett `Suli/` és `_teszt/` mappák.
