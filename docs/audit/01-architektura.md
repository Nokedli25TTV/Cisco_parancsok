# 1. Architektúratérkép

*0. fázis – projektállapot-felmérés · állapot: `caa14a7` (2026-10-13)*

## 1.1 Összkép

A projekt **build lépés és függőség nélküli statikus webhely** (vanilla HTML + CSS + JS),
amely a GitHub Pages-en fut a publikus `main` ágból. A belépős részek háttere a **Supabase**
(PostgreSQL + Auth + Realtime), amelyet a böngésző közvetlenül, a nyilvános kulccsal ér el.
A védelmet a sorszintű szabályok (RLS) adják.

| Réteg | Technológia | Megjegyzés |
|---|---|---|
| Megjelenítés | HTML, CSS (saját tervrendszer, CSS-változók, sötét/világos téma) | 3 stíluslap: `kozos/tema.css`, `kozos/hub.css`, `parancstar/style.css` |
| Logika | Vanilla JS, klasszikus `<script>` (nem ES-modul), `'use strict'` | Minden lap a saját scriptjeit tölti be, közös globális névtérben |
| Tartalom | JS-adatfájlok (`data.js`, `kerdesek.js`) | Elválik a motortól, de JS-ként, nem JSON-ként |
| Helyi tárolás | `localStorage` | Gyakorlási haladás, téma, saját visszaszámlálók, saját adatok |
| Háttér | Supabase: `profilok`, `esemenyek`, `hirdetesek`, `orarend` | Csak az osztály-funkciókhoz; tanulási adat nincs benne |
| Külső függőség | jsDelivr (`@supabase/supabase-js@2`), Google Fonts | Mindkettő futásidőben, internetről |
| Offline mód | Letöltött ZIP, `file://`-ról megnyitva | A nyilvános modulok szerver nélkül is mennek |

Méret: 28 követett fájl, kb. 12 700 sor (ebből kb. 9 500 JavaScript), kb. 530 KB. Ebből kb. 260 KB (49%) tartalom.

## 1.2 Könyvtárszerkezet és felelősségek

```
/
├── index.html              Kezdőlap (osztályoldal): most hányadik óra, visszaszámlálók, modulcsempék
├── kozos/                  Közös réteg (a „hub”)
│   ├── tema.css            Tervrendszer: színek, betűk, kategóriaszínek (minden lap használja)
│   ├── hub.css             A hub-lapok komponensei (fejléc, csempék, panelek, gyakorló, naptár…)
│   ├── hub.js              Hub IIFE: fejléc+menü, téma, store (localStorage), esc/rich, shuffle, dayKey, Supabase-konfig
│   ├── fiok.js             Fiok IIFE: Supabase-kliens, munkamenet, profil, szerepek, kapu(), figyel() (realtime)
│   ├── adatok.js           Nyilvános adatok: CSENGETES, VISSZASZAMLALOK
│   └── kezdolap.js         Kezdőlap logikája + belépve hirdetések, mai órák, közelgő események
├── parancstar/             Parancstár-MOTOR (Cisco és Linux közös) + Cisco tartalom
│   ├── index.html          Cisco parancstár lap (saját fejléc, nem a hub-é)
│   ├── app.js              Motor: szintaxiskiemelés (ios/pc/gui/python/bash/conf/sql), kártyák, keresés,
│   │                       tartalomjegyzék, másolás, eszközök (alhálózat-, chmod-kalkulátor, saját adatok)
│   ├── data.js             CATEGORIES (12), COMMANDS (75 kártya)
│   └── style.css           A parancstár saját stílusai
├── linux/
│   ├── index.html          Linux parancstár: a Cisco motort használja, CATEGORIES/COMMANDS átnevezéssel
│   └── data.js             VALTOZOK, LINUX_CATEGORIES (13), LINUX_COMMANDS (60 kártya)
├── jegyzetek/
│   ├── data.js             TARGYAK (4), JEGYZETEK (5)
│   └── jegyzetek.js        Jegyzetmegjelenítő, hash-útvonal (#id)
├── gyakorlo/
│   ├── kerdesek.js         TEMAK, KERDESEK (143), PARANCSFELADATOK (40), PARANCSTEMAK, PAKLIK, KARTYAK (49)
│   ├── ios.js              IOS IIFE: parancs-összevetés rövidítésekkel (IOS.match, IOS.display)
│   └── gyakorlo.js         Kvíz, terminál, alhálózat-gyakorló, Leitner-kártyák, próbavizsga, statisztika
├── belepes/belepes.js      Belépés/regisztráció, profil, admin: tagok, szerepek, JSON-import
├── naptar/naptar.js        Események (dolgozat, beadandó, vizsga…), teendők pipálása, realtime
├── orarend/orarend.js      Heti órarend A/B csoporttal, szerkesztés, realtime
└── supabase/schema.sql     Táblák, szerepfüggvények, trigger, admin RPC-k, RLS, realtime publikáció
```

Nem követett (`.gitignore`): `Suli/` (iskolai forrásanyag, órarend), `_teszt/` (helyi felületteszt
álcaadatbázissal), `.claude/`.

## 1.3 Laponkénti betöltési sorrend és függőségek

```mermaid
flowchart LR
  subgraph pub["Nyilvános modulok (offline is működnek)"]
    IDX["index.html"] --> HUB["kozos/hub.js"]
    IDX --> ADAT["kozos/adatok.js"]
    IDX --> KEZD["kozos/kezdolap.js"]
    PT["parancstar/index.html"] --> PTD["parancstar/data.js"]
    PT --> APP["parancstar/app.js"]
    LX["linux/index.html"] --> LXD["linux/data.js"]
    LX --> APP
    JG["jegyzetek/index.html"] --> HUB
    JG --> JGD["jegyzetek/data.js"]
    JG --> JGJS["jegyzetek/jegyzetek.js"]
    GY["gyakorlo/index.html"] --> HUB
    GY --> PTD
    GY --> LXD
    GY --> KER["gyakorlo/kerdesek.js"]
    GY --> IOS["gyakorlo/ios.js"]
    GY --> GYJS["gyakorlo/gyakorlo.js"]
  end
  subgraph priv["Belépős modulok"]
    BE["belepes/"] --> FIOK["kozos/fiok.js"]
    NA["naptar/"] --> FIOK
    OR["orarend/"] --> FIOK
  end
  KEZD -.->|"csak ha már belépett"| FIOK
  FIOK --> CDN["jsDelivr: supabase-js@2"]
  FIOK --> SB[("Supabase")]
```

Fontos kapcsolódási pontok:

* **A parancstár-motor két oldalt szolgál ki.** A `linux/index.html` egy inline scripttel
  átnevezi a Linux adatait (`const CATEGORIES = LINUX_CATEGORIES`), hogy a motor ugyanazokat a
  globális neveket lássa.
* **A gyakorló a parancstár adataiból készít tanulókártyát.** A `gyakorlo/index.html` betölti a
  `parancstar/data.js`-t és a `linux/data.js`-t is (együtt kb. 177 KB), és a ` // ` magyarázattal
  ellátott parancssorokból automatikusan kártyát gyárt (490 Cisco + 264 Linux).
* **A jegyzetek a gyakorlóra mutatnak**: a jegyzet `tema` mezője → `gyakorlo/#kviz=<téma>`.
* **A kezdőlap a gyakorló statisztikáját olvassa** (`hub-gyakorlo` kulcs → „legutóbbi próbavizsga”).
* **A Cisco és a Linux lap nem a hub fejlécét használja**, hanem a parancstár sajátját
  (csak egy „haza” ikon), ezért ott nincs közös menü.

## 1.4 Globális „szerződések” (amit a scriptek egymástól várnak)

Minden script klasszikus scriptként fut, így a felső szintű `const` nevek **egyetlen közös
globális névtérben** vannak. Ez most működik, de ez az a pont, ahol a bővítés törékennyé válik
(lásd: [kódaudit T-04](03-kodaudit.md#t-04)).

| Név | Ki adja | Ki használja |
|---|---|---|
| `Hub` (`root`, `config`, `esc`, `rich`, `store`, `shuffle`, `dayKey`, `setFiokHint`) | `kozos/hub.js` | minden hub-lap, `fiok.js`, `gyakorlo.js`, `jegyzetek.js` |
| `Fiok` (`db`, `kapu`, `betolt`, `figyel`, `tag/szerkeszto/admin`, `hiba`) | `kozos/fiok.js` | belépés, naptár, órarend, kezdőlap |
| `CATEGORIES`, `COMMANDS` | `parancstar/data.js` (Linuxon az inline átnevezés) | `parancstar/app.js`, `gyakorlo.js` |
| `VALTOZOK`, `LINUX_CATEGORIES`, `LINUX_COMMANDS` | `linux/data.js` | `app.js` (kitölthető értékek), `gyakorlo.js` |
| `TEMAK`, `KERDESEK`, `PARANCSFELADATOK`, `PARANCSTEMAK`, `PAKLIK`, `KARTYAK` | `gyakorlo/kerdesek.js` | `gyakorlo.js` |
| `IOS` (`match`, `display`) | `gyakorlo/ios.js` | `gyakorlo.js` |
| `TARGYAK`, `JEGYZETEK` | `jegyzetek/data.js` | `jegyzetek.js` (a kezdőlap csempéjén a `notesMeta` szöveg kézzel írt, nem ebből számolódik) |
| `CSENGETES`, `VISSZASZAMLALOK` | `kozos/adatok.js` | `kezdolap.js`, `orarend.js` |

## 1.5 Helyi tárolás (`localStorage` kulcsok)

Ezek a kulcsok a felhasználók böngészőjében már adatot tárolnak. **Bármilyen átalakításnál
migrálni kell őket, nem eldobni.**

| Kulcs | Tartalom | Írja |
|---|---|---|
| `hub-gyakorlo` | `{ temak: { <téma>: { ok, ossz } }, vizsgak: [{ d, pct, n }] }` (utolsó 10 vizsga) | gyakorló |
| `hub-kartyak` | `{ <kártyaId>: { b: doboz 1–5, d: esedékesség } }` | gyakorló (Leitner) |
| `hub-visszaszamlalok` | saját visszaszámlálók | kezdőlap |
| `hub-pipak` | naptári teendők kipipálása (`<eseményId>:<index>`) | naptár |
| `hub-fiok` | `{ nev, szerep }`: csak a fejléc kiírásához | hub, fiók |
| `hub-csoport` | kiválasztott A/B csoport | órarend, kezdőlap |
| `parancstar-valtozok` | Linux „saját adatok” (USER, IP, GW, IF, DNS, PORT) | parancstár-motor |
| `pt-cheatsheet-theme` | `dark` / `light` | minden lap |
| `pt-cheatsheet-notes` | magyarázatok ki/be | parancstár-motor |

## 1.6 Háttér: Supabase

**Táblák:** `profilok` (név, A/B csoport, szerep), `esemenyek` (naptár), `hirdetesek`, `orarend`.

**Szerepek:** `varakozo` → `tag` (olvas) → `szerkeszto` (ír) → `admin` (tagkezelés).
A legelső regisztráló automatikusan admin lesz.

**Védelem:**

* `anon` szerepnek semmihez nincs joga (`revoke all`).
* A szerepfüggvények (`tag_e`, `szerkeszto_e`, `admin_e`) `security definer` +
  `search_path = ''` beállítással futnak, így a szabályok nem hivatkoznak körkörösen önmagukra.
* A profilon csak a `nev` és a `csoport` oszlop írható (oszlopszintű `grant`). A szerepet csak a
  `szerep_beallitas` RPC módosíthatja, és saját magát senki nem állíthatja át.
* A realtime publikáció az `esemenyek`, `hirdetesek` és `orarend` táblákat figyeli.

**Ami hiányzik a tanulóplatformhoz:** nincs tábla a tanulási haladásnak, és a fiók jelenleg
**osztálytagsághoz kötött**: a jóváhagyásra váró felhasználó semmit nem lát. Egy hosszú távú,
személyes tanulóplatformhoz a fióknak az osztálytól függetlenül is működnie kell (lásd:
[fejlesztési terv, D5](05-fejlesztesi-terv.md#d5)).

## 1.7 Hosting és kiadás

* **GitHub Pages**, publikus repóból, a `main` ágról. A `main` ágra kerülő commit azonnal élesbe megy.
* Nincs CI, nincs teszt, nincs verziócímke. A változásnaplót a commitüzenetek adják (9 commit,
  2026-09-18 és 2026-10-13 között).
* Offline terjesztés: a kezdőlap a `main` ág ZIP-jére mutat. Kicsomagolás után `file://`-ról
  is működnek a nyilvános modulok, a `hub.js` a mappalinkeket `index.html`-re írja át.

> **Építészeti kényszer, amit minden döntésnél figyelembe kell venni:** `file://`-ról a
> böngészők **nem töltenek be ES-modult** (`type="module"`), és **`fetch()`-csel JSON-t sem**.
> Ezért működik ma az offline ZIP: minden klasszikus script, és minden tartalom JS-fájl. Ha
> modulokra vagy JSON-tartalomra térünk át, az offline módot más úton (PWA vagy build lépés)
> kell megoldani.
