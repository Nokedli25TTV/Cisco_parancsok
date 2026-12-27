# Cisco_parancsok – rendszerüzemeltetési és hálózati tanulóplatform

Magyar nyelvű tanulóoldal Cisco-hálózatokhoz és Linux-szerverekhez. Az eredetileg egy osztálynak
készült oldal folyamatosan alakul át egy
nyolcmodulos tanulóplatformmá, amely a technikusi vizsga után is használható.
Az irány és a lépések: [0. fázis – projektállapot-felmérés](docs/audit/README.md).

## Modulok

| Modul | Hol | Mit tud |
|---|---|---|
| Kezdőlap | `index.html` | tanulási irányítópult: köszöntés, a saját eredményeid, kiemelt versenyfelkészítő, modulok |
| Cisco parancstár | `parancstar/` | 75 kártya, keresés, magyarázatok, másolás, alhálózat-kalkulátor |
| Linux parancstár | `linux/` | 60 kártya, jogosultság-jelzés, saját adatok behelyettesítése, chmod-kalkulátor |
| Jegyzetek | `jegyzetek/` | tantárgyankénti vázlatok, a végükön kvíz az adott témából |
| Gyakorló | `gyakorlo/` | kvíz és próbavizsga (szabadon választható témák és kérdésszám), IOS-terminál, alhálózat-számítás, tanulókártyák (Leitner) |
| Versenyfelkészítő | `verseny/` | OSZTV írásbeli, két szakmához. **Rendszerüzemeltető** (alapértelmezett): 60 kérdés, 60 perc, 120 pont, négy részben (alapismeretek, hálózatok, Windows Server és Linux, felhő). **Infokommunikációs:** 4 × 20 kérdés, 4 × 30 perc. Mindkettőhöz témagyakorlás és végtelen számolós feladat. A rendszerüzemeltetőnél párosítás, kiegészítés és szakmai angol is, külön gyakorolhatóan, valamint a 2022–2026-os versenyek kérdései statisztikával (Korábbi versenyek). Ajánlott gyakorlás: hibalista, gyenge és még nem gyakorolt témák |
| Statisztika | `statisztika/` | a Gyakorló és a Versenyfelkészítő eredményei egy helyen: napi aktivitás, sorozat, felkészültség-becslés a versenyre, próbaverseny- és próbavizsga-előzmények, témánkénti eredmény trenddel |

## Használat

* **Online:** az oldal a GitHub Pages-en fut, a `main` ágból.
* **Alkalmazásként, net nélkül is:** a kezdőlap alján a „Telepítsd alkalmazásként” kártyáról
  (részletek: [Telepítés](#telepítés-és-net-nélküli-használat)).
* **Fájlból:** a `main` ág ZIP-je kicsomagolva, az `index.html` megnyitásával. A parancstárak, a
  jegyzetek, a gyakorló, a versenyfelkészítő és a statisztika szerver nélkül is működik.
* **Helyben, fejlesztéshez:** a repó gyökerében `python3 -m http.server 8000`, majd
  `http://localhost:8000/`. Build lépés és telepítendő függőség nincs.

## Telepítés és net nélküli használat

Az oldal telepíthető webalkalmazás (PWA): külön ikonról, böngészősáv nélkül nyílik, és minden
lapja működik net nélkül is.

* **Android, Windows, Mac, Linux (Chrome, Edge):** a kezdőlap alján a „Telepítés” gomb. Ha nem
  látszik, a böngésző menüjében van a telepítés.
* **iPad, iPhone:** a Megosztás menüben a Főképernyőhöz adás. Utána **egyszer netkapcsolattal
  is meg kell nyitni az új ikonról**, mert a telepített alkalmazás a Safaritól külön tárol.
* **Ellenőrzés:** a kártyán zöld pont és a „Net nélkül is kész” felirat jelzi, hogy minden lap
  el van mentve (kb. 1,7 MB).
* **Eredmények:** eszközönként külön maradnak, a gép és a tablet között nincs szinkron.
* **Frissítés:** netkapcsolattal mindig a friss oldal jelenik meg, és a mentett másolat a
  háttérben követi (legfeljebb 10 percenként). Tartalom szerkesztésekor nincs vele teendő.
* **Új fájlnál** (szkript, stílus, lap, betű): fel kell venni a `sw.js` `FAJLOK` listájára.
  Ha kimarad, a `tesztek/pwa.test.js` jelzi.

## Kezdőlap és navigáció

* **Asztali gépen** a menü a fejlécben van, a kezdőlap irányítópult: köszöntés a mai dátummal,
  a saját eredményeid, a kiemelt versenyfelkészítő, a négy tanulási modul és gyors gyakorlás.
* **Telefonon** (és fekvő telefonon) a menü egy lebegő alsó sávba kerül: Kezdőlap, Tanulás,
  Verseny, Több. A Tanulás és a Több alulról felnyíló panelt nyit. A sáv minden lapon
  ott van, a parancstárakon is.
* **Csak valódi adat:** a kezdőlap a böngészőben mentett eredményeket mutatja (gyakorló,
  tanulókártyák, versenyfelkészítő), és csak akkor, ha vannak. Kitalált statisztika nincs.
  Alattuk a „Részletes statisztika” link a [Statisztika](#statisztika) oldalra visz.
* Képernyőképek: [`docs/kepek/kezdolap-2/`](docs/kepek/kezdolap-2/).

![Kezdőlap asztali gépen](docs/kepek/kezdolap-2/asztali-sotet.jpg)

## Kvíz és próbavizsga

* **Beállítás:** a témák tantárgyanként csoportosítva, csoportonként egy kattintással ki-be
  kapcsolhatók; mellettük a kérdések száma és az eddigi eredményed. A kérdésszám csúszkával,
  ± gombbal vagy gyors értékkel állítható, de legfeljebb annyi, ahány kérdés a kijelölt
  témákban van. A legutóbbi beállítás megmarad.
* **Kvíz:** válasz után rögtön látszik a megoldás és a magyarázat. Billentyűvel is megy
  (1–4, Enter), és van „Nem tudom” gomb.
* **Próbavizsga:** időre megy, közben nincs visszajelzés, a kérdések között szabadon lehet
  ugrálni. A végén százalék, jegy rendes és szigorú határokkal, témánkénti bontás és a hibák
  listája, amelyet egy gombbal újra lehet gyakorolni.
* Képernyőképek: [`docs/kepek/kviz/`](docs/kepek/kviz/).

![Kvíz beállítása asztali gépen](docs/kepek/kviz/asztali-beallitas-sotet.jpg)

## Versenyfelkészítő: ajánlott gyakorlás

A menü „Ajánlott gyakorlás” része a saját eredményeidből dolgozik (csak ezen az eszközön,
szakmánként külön):

* **Hibáid ismétlése:** minden elrontott kérdés (gyakorlásban és próbaversenyen is) a
  hibalistára kerül. Ami kétszer egymás után sikerül, lekerül róla. Egy kör legfeljebb 20
  kérdés, a többször elrontottak elöl. A számolós feladatok mindig új számokkal jönnek,
  ezért ezek nem kerülnek a listára.
* **Gyenge témák:** témánként a legutóbbi 10 válaszod számít, így a fejlődés hamar
  látszik. A 80% alatti témák közül a három leggyengébb jelenik meg, és egy kattintással
  10 kérdés indul belőlük.
* **Még nem gyakoroltad:** azok a témák, amelyekben még egy kérdést sem oldottál meg.
* A próbaverseny eredményénél látszik, hol veszett a legtöbb pont, és a hibás kérdések
  azonnal újragyakorolhatók. A kezdőlap Verseny-kártyáján „Hibáim” gomb jelenik meg, ha
  van mit ismételni.
* Az ajánlás szabályai a `verseny/ajanlo.js`-ben vannak, egységtesztekkel.

## Versenyfelkészítő: korábbi versenyek

A rendszerüzemeltetői versenyfelkészítő „Korábbi versenyek” csempéje (`verseny/#korabbi`) a
2022 és 2026 közötti öt írásbeli forduló mind a 708 kérdését feldolgozza:

* **Saját szöveggel.** A kérdések ugyanazt a tudást kérik, és ugyanaz a helyes válasz, de a
  megfogalmazás, a rossz válaszok és a magyarázat saját: a hivatalos feladatlap szövege nem
  kerül a nyilvános repóba. Ahol a hivatalos megoldókulcs hibás volt, a magyarázat jelzi.
* **Ismétlődés.** Ha ugyanaz a kérdés több évben is szerepelt, egy kérdés lesz belőle az
  összes előfordulással (78 ilyen van). Minden kérdés fogalmat is kapott (pl. OSPF, NAT,
  DHCP), így látszik a hasonló kérdések visszatérése is: 2026-ban a kérdések 87%-a olyan
  fogalomról szólt, amely korábban már szerepelt.
* **Statisztika:** évenként, mennyi ismétlődött; téma × év hőtérkép; az ismétlődő kérdések
  listája; a visszatérő fogalmak évek szerint; a feladatsorok felépítése.
* **Gyakorlás:** évenként, csak az ismétlődők, csak a visszatérő fogalmak, vagy csak a
  2025-ben és 2026-ban is előforduló fogalmak; fogalmanként egy kattintással. A kérdések a
  rendszerüzemeltetői bank részei, ezért a témagyakorlásban és a próbaversenyben is
  megjelennek, a próbaverseny pedig csak ezekből is összeállítható. A kérdés fejléce mutatja,
  melyik évben szerepelt (pl. „OSZTV 2024, 2025”).
* A statisztika számítása a `verseny/korabbi.js`-ben van; a teszt ellenőrzi, hogy mind a
  708 előfordulás pontosan egyszer szerepel.

## Statisztika

A `statisztika/` oldal a Gyakorló és a Versenyfelkészítő eredményeit mutatja egy helyen.
Csak az ezen az eszközön, a böngészőben mentett adatból dolgozik; ahol nincs adat, ott ezt
írja ki.

* **Összesítés:** megoldott feladatok, gyakorlási napok, sorozat és a mostani hét.
* **Napi aktivitás:** az utolsó 30 nap oszlopdiagramon, 6 hét táblázatban, és modulonként.
* **Felkészültség (becslés):** a teljes feladatsorra várható pontszám, részenként is, és a
  verseny napjáig hátralévő idő. Ez **becslés**, és így készül: témánként a legutóbbi 10
  válaszod aránya, két „átlagos” válasz súlyával az átlagod felé húzva (két válaszból így
  sem lesz 0% vagy 100%); a még nem gyakorolt témák az átlagodat kapják; egy részen belül a
  témák egyenlő súllyal számítanak. Legalább 20 válasz kell hozzá, és kiírja, hány témában
  van legalább 3 válaszod.
* **Próbaversenyek, próbavizsgák:** vonaldiagram és táblázat (a legutóbbi 50). A
  próbaversenynél a részenkénti eredmény is.
* **Témák részletesen:** válaszok, arány, a legutóbbi 10 válasz, trend (legalább 6 válasz
  után: az újabb és a régebbi fele között legalább 40 százalékpont a különbség) és az utolsó
  gyakorlás napja. Rendezhető, a téma neve a gyakorlását nyitja.
* A napi aktivitást, az utolsó gyakorlás napját és a részenkénti bontást 2026 decembere óta
  menti az oldal; a korábbi eredmények összesítve látszanak.
* A számítások a `kozos/haladas.js`-ben vannak, egységtesztekkel (`tesztek/haladas.test.js`).
  A napi napló kulcsa `hub-aktivitas`: `{ napok: { 'ÉÉÉÉ-HH-NN': { forrás: [jó, összes] } } }`.
* Képernyőképek (mintaadatokkal): [`docs/kepek/statisztika/`](docs/kepek/statisztika/).

![Statisztika: felkészültség és próbaversenyek, asztali gépen](docs/kepek/statisztika/asztali-felkeszultseg-vilagos.jpg)

## Tartalom szerkesztése

A tartalom el van választva a kódtól, ezért új tananyaghoz csak adatfájlt kell szerkeszteni.
Minden adatfájl elején ott a formátum leírása.

| Mit | Melyik fájl |
|---|---|
| Cisco-parancskártya | `parancstar/data.js` |
| Linux-parancskártya | `linux/data.js` |
| Jegyzet | `jegyzetek/data.js` |
| Kvízkérdés, terminálfeladat, tanulókártya | `gyakorlo/kerdesek.js` |
| Kvízkérdés, amely a Gyakorlóban és a Versenyben is megjelenik (órai anyagok: Linux 1–8. és parancsok, Cisco-fejezetek; Windows Server, virtualizáció, felhő). `rsz: false`: csak a Gyakorlóban | `kozos/tananyag-kerdesek.js` |
| Versenykérdés, infokommunikációs (több helyes válasszal is) | `verseny/feladatok.js` |
| Versenykérdés, rendszerüzemeltető (és a közös kérdések átvétele) | `verseny/feladatok-rsz.js` |
| Párosítás, kiegészítés és szakmai angol (rendszerüzemeltető) | `verseny/feladatok-rsz-tipusok.js` |
| A korábbi versenyek kérdései saját szöveggel, előfordulással és fogalommal (rendszerüzemeltető) | `verseny/feladatok-korabbi.js` |
| Számolós versenyfeladat (új számokkal minden alkalommal) | `verseny/generatorok.js` |

A ` // ` magyarázattal ellátott parancssorokból a gyakorló automatikusan tanulókártyát készít.

A kiegészítős feladat válaszát a gép kis- és nagybetűtől, ékezettől, felesleges szóköztől és a
záró ponttól függetlenül veti össze az elfogadott alakokkal (`be: [...]`). Ide minden
elfogadható változatot fel kell sorolni (pl. `copy running-config startup-config`, `wr`). A
pontozás és az összevetés a `verseny/ertekeles.js`-ben van.

A versenykérdések saját feladatok a verseny témaköreiből; hivatalos feladatlapot ne másolj be,
mert a repó nyilvános.

**Figyelem:** a repó nyilvános. Név, órarend, dolgozatidőpont és más személyes adat nem kerülhet
bele.

## Felépítés

* `kozos/`: közös fejléc, menü és telefonos alsó sáv (`hub.js`), tervrendszer (`tema.css`,
  `hub.css`), az alsó sáv és a lapváltás stílusa (`navsav.css`), a kezdőlap (`kezdolap.css`,
  `kezdolap.js`), a tanulási statisztika közös része (`haladas.js`), a betűtípusok (`betuk/`,
  SIL Open Font License) és az alkalmazás ikonjai (`ikonok/`)
* `manifest.webmanifest`, `sw.js`, `kozos/pwa.js`: telepítés és net nélküli működés
* Új menüpont: egy sor a `hub.js` `MENU` listájába (fejléc); ha telefonon is kell, a `ALSO`
  lista megfelelő paneljébe is (`panel: […]`), a rövid leírása pedig a `LEIRAS`-ba.
* A parancstár motorja (`parancstar/app.js`) a Cisco- és a Linux-oldalt is kiszolgálja.
* `tesztek/`: automatikus tesztek a Node beépített tesztfuttatójával (lásd lent).
* Részletes térkép: [architektúra](docs/audit/01-architektura.md).

## Fejlesztés és kiadás

* A `main` ág azonnal élesbe megy, ezért a munka külön ágon folyik, és onnan kerül a `main`-be.
* Minden érdemi változás bekerül a [`CHANGELOG.md`](CHANGELOG.md)-be; a verziók címkék (`v0.9.0` …).
* **Tesztek:** `node --test tesztek/*.test.js` (Node 18 vagy újabb, telepítés nélkül). Ellenőrzik a
  versenykérdések szerkezetét és pontozhatóságát (mindkét szakmáét, azt is, hogy a rendszerüzemeltetői
  próba minden részéhez elég kérdés van), a párosítós és kiegészítős feladatokat és a pontozásukat,
  az ajánlót (hibalista, gyenge témák), a statisztika számításait (napló, sorozat, trend,
  becslés), a net nélküli mentés fájllistáját, a közös kérdésbankot és a bekötéseit (Gyakorló, Verseny, jegyzetek), és minden
  számolós generátort 400-szor lefuttatnak (négy különböző, értelmes válasz, ép ábra). Kérdés,
  jegyzet vagy generátor szerkesztése után futtasd le.
* Ütemterv: [technikai fejlesztési terv](docs/audit/05-fejlesztesi-terv.md). A következő lépés
  az automatikus tesztháló (1.1).
