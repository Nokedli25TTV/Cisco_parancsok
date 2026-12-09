# 5. Technikai fejlesztési terv

*0. fázis – projektállapot-felmérés · állapot: `caa14a7`*

Ez a dokumentum a [kódaudit](03-kodaudit.md) és a [tudásleltár](04-tudasleltar.md) alapján
rögzíti, **milyen sorrendben és milyen elvek mentén** érdemes a rendszert átalakítani. A
legfontosabb szempont: **a meglévő Cisco- és Linux-funkciók, valamint a felhasználók eddigi
haladása egyik lépésben se vesszen el.**

---

## 1. Architektúra-döntések

<a id="d1"></a>
### D1 – Marad a vanilla JS + statikus hosting + Supabase
A meglévő kód jó minőségű és függőségmentes. A platform fő hiányai (tartalommodell, haladás, labor)
nem keretrendszerkérdések. Egy React- vagy Vue-átírás a működő funkciók újraírását jelentené,
kézzelfogható nyereség nélkül. **Felülvizsgálat:** ha egy összetett szimulátor állapotkezelése
indokolja, az az egy modul kaphat könnyű könyvtárat, a platform többi része nem.

<a id="d2"></a>
### D2 – Az 1. fázisban nincs kötelező build lépés
A Node csak fejlesztői eszköz (tesztek, tartalomellenőrzés, CI). Élesben az fut, ami a repóban van,
így a GitHub Pages és a ZIP-letöltés változatlanul működik.

<a id="d3"></a>
### D3 – Offline: a PWA lesz az elsődleges út, a ZIP tartalék marad
A service worker egyszeri látogatás után net nélkül is kiszolgálja a nyilvános modulokat, és
frissít is. A ZIP (`file://`) a tartalék, ezért a scriptek **klasszikus scriptek maradnak**, egyetlen
`Platform` névtérben. ES-modult a `file://` nem tölt be (kódaudit T-04).

<a id="d4"></a>
### D4 – A tartalom JS-fájlokban marad, de egységes sémával
`file://`-ról JSON nem tölthető be, ezért a tartalom továbbra is JS-fájl. Az új elv:
minden elemnek **stabil azonosítója** van, minden elem **kompetenciákhoz** kötődik, a fájlok
**regisztrálnak** a névtérbe (nem globális konstanst hoznak létre), és a CI **sémára ellenőrzi**
őket. Ha később szerkesztőfelület vagy sokkal több tartalom jön, át lehet térni JSON/YAML-forrásra,
amelyből JS-fájl generálódik.

<a id="d5"></a>
### D5 – A haladás eseménynapló, offline-first, fiókhoz szinkronizálva
Az összesített számok (`ok/ossz`) helyett minden próbálkozás egy esemény. Az elsajátítás, a gyenge
témák és az ismétlési ütemezés ebből számolódik. Az események előbb helyben tárolódnak, és ha van
belépés, szinkronizálódnak. **A tanulási fiók független az osztálytagságtól:** bármely belépett
felhasználó a saját haladását látja, jóváhagyás nélkül is.

<a id="d6"></a>
### D6 – Az osztály-funkciók külön modulba kerülnek
A csengetési rend, a „most hányadik óra”, a naptár, az órarend és a hirdetések egy osztályhoz kötött
funkciók. Megmaradnak, de egy **„Osztály”** menücsoportba kerülnek, és a tanulóplatform magja nem
függ tőlük. A vizsga után kikapcsolhatók, a kezdőlap pedig fokozatosan **tanulási irányítópulttá**
válik (tudástérkép, esedékes ismétlés, gyenge pontok).

---

## 2. Egységes tartalommodell

### 2.1 Taxonómia: modul → témakör → kompetencia
Egyetlen közös lista váltja ki a mai öt témalistát (`CATEGORIES`, `TEMAK`, `PARANCSTEMAK`, `PAKLIK`,
`TARGYAK`):

```js
Platform.tartalom.taxonomia({
  modulok: [
    { id: 'net', sorszam: 1, nev: 'Network Engineering' },
    { id: 'win', sorszam: 2, nev: 'Windows Server' },
    { id: 'lnx', sorszam: 3, nev: 'Linux Administration' }
    // … virt, cloud, prog, dbsec, lab
  ],
  temakorok: [
    { id: 'net.ospf', modul: 'net', nev: 'OSPF' }
  ],
  kompetenciak: [
    { id: 'net.ospf.mukodes',     temakor: 'net.ospf', nev: 'Elmagyarázza a szomszédságot, a DR/BDR-választást és a költséget' },
    { id: 'net.ospf.egyteruletu', temakor: 'net.ospf', nev: 'Egyterületű OSPF-et konfigurál és ellenőriz' },
    { id: 'net.ospf.tobbteruletu',temakor: 'net.ospf', nev: 'Többterületű OSPF-et konfigurál, útvonalat összevon' },
    { id: 'net.ospf.hibakereses', temakor: 'net.ospf', nev: 'OSPF-szomszédsági és -hirdetési hibát felderít és javít' }
  ]
});
```

A kompetencia egy **mérhető, cselekvő mondat** („konfigurál”, „felderít és javít”), nem téma.
Ettől lehet eldönteni, hogy valaki *tudja-e*.

### 2.2 Közös elem-boríték
Minden tananyagelem ugyanazt a néhány mezőt kapja meg. **A mai típusfüggő formátumok szinte
változatlanul maradnak**, így a meglévő tartalmat nem kell újraírni, csak kiegészíteni:

```js
{
  id: 'q.net.ospf.ad',            // stabil, soha nem változik; a szöveg javítása nem érinti
  tipus: 'kerdes',                // jegyzet | kerdes | parancsfeladat | kartya | parancstar | labor | kihivas
  szint: 2,                       // 1 elmélet · 2 irányított gyakorlás · 3 önálló labor · 4 komplex kihívás
  kompetenciak: ['net.ospf.mukodes'],
  // + a típus saját mezői, pl. kérdésnél a mai q, a, be, m
}
```

| Típus | Szint | Ma | Változás |
|---|---|---|---|
| `jegyzet` | 1 | `JEGYZETEK` | + `kompetenciak` |
| `kerdes` | 1–2 | `KERDESEK` (`t`, `q`, `a`/`be`, `m`) | + `id`, `kompetenciak`; a `t` a leképezésből jön |
| `parancsfeladat` | 2 | `PARANCSFELADATOK` | + `id`, `kompetenciak`; később Linux is |
| `kartya` | 2 | `KARTYAK` + generált | + `id`; a generált kártyák azonosítója lásd 2.4 |
| `parancstar` | referencia | `COMMANDS` | + `kompetenciak` (a „hol nézd meg” linkekhez) |
| `labor` | 3 | — | új: feladatleírás + ellenőrzési mód (lásd 6.) |
| `kihivas` | 4 | — | új: több kompetencia, hibás kiinduló állapot, időkorlát opcionális |

### 2.3 Leképezés a régi azonosítókról
Egy `atnevezesek.js` tábla mondja meg, melyik régi témaazonosító melyik kompetenciá(k)nak felel meg
(pl. `TEMAK: ospf-egy → net.ospf.mukodes, net.ospf.egyteruletu`). Ebből történik a régi
`localStorage`-haladás migrálása is.

### 2.4 A generált tanulókártyák azonosítója
A parancstár ` // ` magyarázatos soraiból továbbra is automatikusan készül kártya. Az azonosító a
kártya `id`-jából és a parancs normalizált szövegéből képződik (mint ma). Ha egy parancs szövege
javítás miatt megváltozik, **a tartalomellenőrző jelzi az eltűnt azonosítót**, és egy sor az
`atnevezesek.js`-ben átviszi a haladást az új azonosítóra.

---

## 3. Haladás és elsajátítás

### 3.1 Eseménynapló
```js
{ id: '0193a…',              // kliens által generált UUID → idempotens szinkron
  elem: 'q.net.ospf.ad',
  forras: 'kviz',            // kviz | vizsga | terminal | kartya | alhalo | labor | kihivas
  eredmeny: 1,               // 0–1 (részpontszám laboroknál)
  segitseg: false,
  ms: 5400,
  ido: '2026-12-09T10:15:00Z' }
```
Kezdetben `localStorage` (10 000 esemény is csak kb. 1 MB), később IndexedDB. A Leitner-dobozok
állapota az eseményekből újraszámolható, ezért külön szinkronizálni sem kell.

### 3.2 Elsajátítási szabály kompetenciánként
| Szint | Teljesül, ha (induló küszöbök, később hangolhatók) |
|---|---|
| 1 Elmélet | a hozzá tartozó jegyzet megnyitva, és az elméleti kérdésekből az utolsó 10 válasz legalább 80%-a jó |
| 2 Irányított gyakorlás | a gyakorló elemekből az utolsó 10 próbálkozás legalább 80%-a jó **segítség nélkül**, legalább **2 különböző napon** |
| 3 Önálló labor | legalább egy hozzá rendelt labor ellenőrzötten teljesítve |
| 4 Komplex kihívás | legalább egy olyan kihívás teljesítve, amely ezt a kompetenciát is tartalmazza |

* **„Elsajátítva” = az 1–3. szint is teljesül.** Ez az elvárás, amelyet megfogalmaztál: a kvíz
  önmagában nem elég.
* Ahol még nincs labor, ott a felület őszintén ezt írja: **„gyakorolva, labor még nincs”**, nem
  „elsajátítva”.
* **Felejtés:** ha egy elsajátított kompetenciát 30 napig nem érint gyakorlás, „felfrissítendő”
  jelzést kap, és bekerül az ismétlési sorba.
* A haladás **önbevallásos** (a labor ellenőrzését is a tanuló futtatja). Személyes tanulóeszköznél
  ez rendben van, csalás elleni védelem nem cél.

### 3.3 Supabase-séma vázlat (1.5. lépés)
```sql
create table if not exists public.kiserletek (
  id           uuid primary key,                       -- a kliens generálja: idempotens
  felhasznalo  uuid not null default auth.uid() references auth.users on delete cascade,
  elem         text not null check (char_length(elem) <= 120),
  forras       text not null check (forras in ('kviz','vizsga','terminal','kartya','alhalo','labor','kihivas')),
  eredmeny     real not null check (eredmeny between 0 and 1),
  segitseg     boolean not null default false,
  ms           integer check (ms >= 0),
  ido          timestamptz not null,
  feltoltve    timestamptz not null default now()
);
create index if not exists kiserletek_felh_ido_idx on public.kiserletek (felhasznalo, ido);

alter table public.kiserletek enable row level security;
revoke all on public.kiserletek from anon;
grant select, insert, delete on public.kiserletek to authenticated;

-- Mindenki csak a sajátját látja és írja – osztályszereptől függetlenül (D5)
create policy kiserlet_olvasas on public.kiserletek for select to authenticated
  using (felhasznalo = (select auth.uid()));
create policy kiserlet_iras on public.kiserletek for insert to authenticated
  with check (felhasznalo = (select auth.uid()));
create policy kiserlet_torles on public.kiserletek for delete to authenticated
  using (felhasznalo = (select auth.uid()));       -- „saját adataim törlése”
```
Módosítás nincs (csak hozzáírás). A törlés a saját adatok törléséhez kell.

---

## 4. Tesztelési stratégia

A tesztek **előbb jönnek, mint az átalakítás**: ezek garantálják, hogy a meglévő funkciók nem
vesznek el.

| Szint | Mit | Eszköz | Mikor fut |
|---|---|---|---|
| Egységteszt | `IOS.match` (táblázatos, a K-02 eseteivel), alhálózat-matek, jegyszámítás, Leitner-ütemezés, `norm()`, elsajátítás-számítás, migráció | `node:test` (a Node része, nincs függőség) | minden PR |
| Tartalomellenőrzés | egyedi azonosítók; élő hivatkozások (`[..](#id)`, `tema`, `kompetenciak`); feleletválasztósnál 4 különböző opció; van magyarázat; ismert `lang`; figyelmeztetés: helyes válasz = leghosszabb, ékezetes beírós válasz, eltűnt kártyaazonosító | Node-szkript (`vm`-ben tölti be a tartalomfájlokat) | minden PR |
| Végponttól végpontig | minden lap betölt konzolhiba nélkül `http://`-n **és `file://`-on**; kvíz, próbavizsga (időzítővel), terminálfeladat, kártyakör, parancstár-keresés és -másolás; régi `localStorage` → új formátum migráció | Playwright | minden PR |
| Adatbázis | `anon` semmit nem olvas; jóváhagyásra váró nem lát osztályadatot; mindenki csak a saját kísérleteit látja; szerkesztő nem hamisíthat szerzőt | Supabase CLI helyi példány + SQL-tesztek | a séma változásakor |

**Feltétel:** az egységtesztekhez a logikát el kell választani a DOM-tól. Az `IOS` már ilyen; az
alhálózat-matek (`kozos/halozat.js`), a pontozás és a haladás-motor ilyen modulokba kerül.

**Kiadási folyamat:** mivel a `main` azonnal élesbe megy, a munka ágon folyik, PR-ral és zöld CI-jal
kerül a `main`-be. Verziózás SemVer szerint, `CHANGELOG.md`-vel: a jelenlegi állapot `v0.9.0`
(„Osztályoldal”), az 1. fázis vége `v1.0.0` („platformalap”).

---

## 5. Az 1. fázis lépései

Minden lépés külön PR, és mindegyik után működőképes az oldal.

| # | Lépés | Tartalom | Kész, ha |
|---|---|---|---|
| **1.0** | Gyorsjavítások + alapdokumentáció | K-01, K-03, K-04, K-06, B-01, B-02, K-02 `MIN`-tábla; `README.md`, `CHANGELOG.md`, `v0.9.0` címke a mostani állapotra | a felsorolt hibák javítva, a viselkedés máshol változatlan |
| **1.1** | Tesztháló | `package.json` (csak fejlesztői függőség: Playwright), `tests/`, tartalomellenőrző, GitHub Actions | a CI zöld; az audit gépi ellenőrzései automatikusan futnak |
| **1.2** | Közös mag | `Platform` névtér; egy fejléc és menü minden lapon (Cisco és Linux is); közös segédek; `tema-indito.js`; `kozos/halozat.js`; betűk és supabase-js saját tárhelyről; „Tanulás” / „Osztály” menücsoport (D6) | nincs duplikált segéd; minden lapon ugyanaz a menü; e2e zöld `http`-n és `file://`-on |
| **1.3** | Taxonómia + tartalommodell | `taxonomia.js`; minden elem `id` + `kompetenciak`; leképezés a régi témákról; bővített tartalomellenőrző | minden kérdés, feladat, kártya és jegyzet legalább egy kompetenciához tartozik; a gyakorló témaválasztója a taxonómiából épül |
| **1.4** | Haladás-motor | eseménynapló, elsajátítás-számítás, **Tudástérkép** nézet (modul → témakör → kompetencia, 4 szint), régi kulcsok migrálása | a meglévő haladás megmarad; a tudástérkép mutatja a gyenge pontokat |
| **1.5** | Fiókszinkron | `kiserletek` tábla + RLS + tesztek; offline sor; jóváhagyás nélküli tanulási fiók | két eszközön ugyanaz a haladás; az RLS-tesztek zöldek |
| **1.6** | PWA | manifest, service worker, telepíthetőség; a ZIP tartalék marad | egy látogatás után net nélkül is megy minden nyilvános modul; az új verzió magától frissül |

Miért ez a sorrend: **teszt az átalakítás előtt**, **tartalommodell a haladás előtt** (a haladás a
stabil azonosítókra épül), **helyi haladás a szinkron előtt** (offline-first).

A K-05, B-03, B-05, B-06, T-09 és T-10 pont akkor kerül sorra, amikor az érintett részhez úgyis
hozzányúlunk (1.2, illetve 1.5).

---

## 6. Beépített gyakorló vagy külső eszköz? – javaslat

**Egyetértek a kombinációval.** Hogy ne legyen eseti a döntés, ezt az elvet javaslom:

> **A platform adja a tananyagot, a feladatot és az ellenőrzést. A futtatókörnyezet ott legyen,
> ahol a valóságban és a vizsgán is lesz.**

Beépített gyakorló akkor készüljön, ha a feladat **determinisztikusan ellenőrizhető**, és **a
böngészőben valósághűen futtatható**. Minden másnál a külső eszköz a környezet, a platform pedig az
ellenőrzést adja.

| Terület | Beépítve (böngészőben) | Külső eszközzel | Ellenőrzés |
|---|---|---|---|
| IOS-parancsok, CLI-módok | **mini IOS-parancsfa**: módok, rövidítés, `?`, `do`, néhány `show`-kimenet (a mai terminál továbbfejlesztése) | – | automatikus |
| Hálózati labor, topológia | – | **Packet Tracer** (a vizsgán is ez van) | a tanuló beilleszti a `show running-config` / `show ip route` kimenetét, a platform szabályokkal ellenőrzi |
| Hibakeresés | **forgatókönyvek**: tünet + `show`-kimenetek → diagnózis → javító parancs | hibás `.pkt` fájl letöltése PT-hez | automatikus / beillesztett kimenet |
| VLSM, címtervezés | **teljesen beépített** | – | automatikus |
| Linux-parancsok | irányított Linux-terminál (mint az IOS-é, előre megírt kimenetekkel) | – | automatikus |
| Linux-labor | – | **saját VM** (VirtualBox, VMware, Proxmox) | **ellenőrző szkript** a VM-en (felhasználó, jog, szolgáltatás, port), amely ellenőrzőkódot ad; ezt a tanuló visszamásolja |
| Windows Server | – | VM (Hyper-V, VirtualBox), próbaverzió | PowerShell-ellenőrző szkript, ugyanígy |
| Python | **Pyodide** (WASM), tesztesetekkel | – | automatikus |
| SQL | **SQLite WASM** mintaadatbázissal | MariaDB a Linux-VM-en | lekérdezés eredményének összevetése |
| Cloud | fogalmak, architektúra- és költségfeladatok | ingyenes keret / sandbox, opcionálisan | kvíz + önbevallás |

**Amit nem javaslok megépíteni:**

* **Saját, teljes IOS-emulátort.** Évek munkája volna, a Packet Tracer ingyenes, és a vizsgán is az
  van. A mini parancsfa a *parancsok begyakorlására* szolgál, a hálózatépítés a PT-ben történik.
* **Packet Tracer-fájlok (`.pkt`/`.pka`) beolvasását.** Ezek zárt, titkosított formátumok. A
  beillesztett `show`-kimenet egyszerűbb, és a vizsgán is ezt kell tudni olvasni.
* **Központi labor-szervereket** (VM-ek hosztolása a tanulóknak). Ez költséges és üzemeltetést
  igényel, ráadásul idegeneknek távoli shellt adni komoly biztonsági kockázat. A tanuló saját VM-je
  ingyenes, és pont azt gyakorolja, amit az üzemeltetőnek tudnia kell.
* Böngészőben futó teljes Linuxot (pl. v86) **egyelőre nem**; később érdemes megfontolni, ha a „VM
  nélkül, telefonról” gyakorlás fontossá válik.

**Az ellenőrző szkriptek szabályai:** rövidek és olvashatók legyenek, csak olvassanak (ne
módosítsanak), ne használjanak hálózatot, és a repóból töltődjenek le, hogy bárki átnézhesse, mit
futtat a gépén.

---

## 7. Előretekintés a 2. fázisra (Cisco és hálózatok)

Az 1. fázis után a hálózati modul kapja meg elsőként mind a 4 szintet, **mintatémának az OSPF-et**
választva (ahol már minden gyakorlási forma megvan):

1. **Mini IOS-parancsfa** a mostani `ios.js` helyett: módok, legrövidebb egyértelmű előtag, `?`,
   `do`, `exit`/`end`, kiválasztott `show`-kimenetek.
2. **Konfiguráció-ellenőrző:** beillesztett `show running-config` → szabályok (pl. „van `router ospf`,
   a `network` lefedi a 10.0.0.0/30-at, a G0/0 passzív”) → pontos visszajelzés.
3. **Első labor:** „Három router OSPF-fel” Packet Tracerben, a konfiguráció-ellenőrzővel.
4. **Első kihívás:** „Hibás OSPF-hálózat”: hibakeresési forgatókönyv + hibás `.pkt`.
5. **VLSM-tervező gyakorló** a közös `kozos/halozat.js`-re építve.
6. A hiányzó témák (VLAN/STP/EtherChannel, ACL/NAT, IPv6) gyakorlása ugyanebben a formában.
