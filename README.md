# Cisco_parancsok – rendszerüzemeltetési és hálózati tanulóplatform

Magyar nyelvű tanulóoldal Cisco-hálózatokhoz és Linux-szerverekhez. Az eredetileg egy osztálynak
készült oldal (parancstár, jegyzetek, gyakorló, osztálynaptár) folyamatosan alakul át egy
nyolcmodulos tanulóplatformmá, amely a technikusi vizsga után is használható.
Az irány és a lépések: [0. fázis – projektállapot-felmérés](docs/audit/README.md).

## Modulok

| Modul | Hol | Mit tud |
|---|---|---|
| Cisco parancstár | `parancstar/` | 75 kártya, keresés, magyarázatok, másolás, alhálózat-kalkulátor |
| Linux parancstár | `linux/` | 60 kártya, jogosultság-jelzés, saját adatok behelyettesítése, chmod-kalkulátor |
| Jegyzetek | `jegyzetek/` | tantárgyankénti vázlatok, a végükön kvíz az adott témából |
| Gyakorló | `gyakorlo/` | kvíz, IOS-terminál, alhálózat-számítás, tanulókártyák (Leitner), próbavizsga |
| Osztály | `osztaly/` | most hányadik óra, csengetési rend, visszaszámlálók, belépve hirdetések és mai órák |
| Naptár, Órarend | `naptar/`, `orarend/` | belépés és jóváhagyás után, élő frissítéssel |
| Fiók | `belepes/` | regisztráció, belépés, profil; adminnak tagkezelés és adatimport |

## Használat

* **Online:** az oldal a GitHub Pages-en fut, a `main` ágból.
* **Net nélkül:** a `main` ág ZIP-je kicsomagolva, az `index.html` megnyitásával. A parancstárak, a
  jegyzetek, a gyakorló és az Osztály oldal szerver nélkül is működik; a belépős részekhez internet
  kell.
* **Helyben, fejlesztéshez:** a repó gyökerében `python3 -m http.server 8000`, majd
  `http://localhost:8000/`. Build lépés és telepítendő függőség nincs.

## Tartalom szerkesztése

A tartalom el van választva a kódtól, ezért új tananyaghoz csak adatfájlt kell szerkeszteni.
Minden adatfájl elején ott a formátum leírása.

| Mit | Melyik fájl |
|---|---|
| Cisco-parancskártya | `parancstar/data.js` |
| Linux-parancskártya | `linux/data.js` |
| Jegyzet | `jegyzetek/data.js` |
| Kvízkérdés, terminálfeladat, tanulókártya | `gyakorlo/kerdesek.js` |
| Csengetési rend, közös visszaszámlálók | `kozos/adatok.js` |

A ` // ` magyarázattal ellátott parancssorokból a gyakorló automatikusan tanulókártyát készít.

**Figyelem:** a repó nyilvános. Név, órarend, dolgozatidőpont és más személyes adat nem kerülhet
bele: ezek a belépés mögött, az adatbázisban vannak.

## Belépős részek (Supabase)

* Az adatbázis szerkezete és jogosultsági szabályai: `supabase/schema.sql`. Futtatás: Supabase ›
  SQL Editor › az egész fájl bemásolása › Run. **Többször is lefuttatható**, adatot nem töröl; a
  séma változása után újra le kell futtatni.
* A `kozos/hub.js`-ben lévő kulcs a Supabase **nyilvános** (publishable) kulcsa, a böngészőbe szánták.
  A védelmet az adatbázis sorszintű szabályai (RLS) adják. A titkos (`service_role`) kulcs soha nem
  kerülhet a repóba.
* A Supabase JavaScript-könyvtára rögzített verziójú saját másolatból töltődik:
  [`kozos/vendor/`](kozos/vendor/README.md).

## Felépítés

* `kozos/`: közös fejléc és menü (`hub.js`), tervrendszer (`tema.css`, `hub.css`), adatbázis-kapcsolat
  (`fiok.js`), külső könyvtárak (`vendor/`)
* A parancstár motorja (`parancstar/app.js`) a Cisco- és a Linux-oldalt is kiszolgálja.
* Részletes térkép: [architektúra](docs/audit/01-architektura.md).

## Fejlesztés és kiadás

* A `main` ág azonnal élesbe megy, ezért a munka külön ágon folyik, és onnan kerül a `main`-be.
* Minden érdemi változás bekerül a [`CHANGELOG.md`](CHANGELOG.md)-be; a verziók címkék (`v0.9.0` …).
* Ütemterv: [technikai fejlesztési terv](docs/audit/05-fejlesztesi-terv.md). A következő lépés
  az automatikus tesztháló (1.1).
