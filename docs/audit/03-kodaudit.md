# 3. Kódaudit

*0. fázis – projektállapot-felmérés · állapot: `caa14a7`*

**Súlyosság:** 🔴 magas · 🟠 közepes · 🟡 alacsony · ⚪ megjegyzés

**Módszer:** minden fájl átolvasása; szintaxis-ellenőrzés (`node --check`) minden JS-fájlon;
a tartalomfájlok betöltése Node-ban és gépi ellenőrzése (egyedi azonosítók, hivatkozások,
kérdésszerkezet); az IOS-összevető kipróbálása 30 parancson; minden lap betöltése fej nélküli
Chromiumban, konzolhibák figyelésével.

## 3.0 Összegzés

A kód **jó minőségű, egységes stílusú és kiválóan kommentezett**. Magas súlyosságú hibát nem
találtam. A problémák nagy része nem hiba, hanem **olyan szerkezeti döntés, amely egy
osztályoldalnak megfelelt, egy több modulból álló tanulóplatformnak viszont már szűk lesz**:
öt külön témalista, csak összesített haladás, közös globális névtér, két párhuzamos felületi
réteg, és nincs teszt.

| | 🔴 | 🟠 | 🟡 | ⚪ |
|---|---|---|---|---|
| Funkcionális hiba (K) | 0 | 2 | 4 | 0 |
| Biztonság (B) | 0 | 1 | 2 | 3 |
| Technikai adósság (T) | 0 | 4 | 5 | 2 |

### Ami kifejezetten jó (ezt meg kell őrizni)

* **A tartalom elválik a motortól.** Új parancshoz, kérdéshez vagy jegyzethez csak adatfájlt kell
  szerkeszteni, és minden adatfájl tetején ott a formátum leírása.
* **Egy motor, két parancstár.** A Linux parancstár kódismétlés nélkül a Cisco motorját használja.
* **Következetes kimeneti escape.** Minden `innerHTML`-be kerülő adat `esc()`-en megy át, a
  `rich()` előbb escape-el, csak utána formáz. A naptárlinkek sémáját az adatbázis `https?://`-ra
  korlátozza. **XSS-t nem találtam.**
* **Az RLS-terv rendben van.** Az `anon` szerep semmit nem ér el; a szerepfüggvények
  `security definer` + üres `search_path` beállítással futnak; a profilon csak a név és a csoport
  írható; saját szerepet senki nem állíthat.
* **Offline-barát.** Nincs függőség, nincs build, `file://`-ról is működik.
* **A tartalom ép.** A 135 parancstár-kártya azonosítója egyedi, nincs törött kártyahivatkozás,
  minden kvízkérdés létező témára mutat, és mindegyikhez van magyarázat.
* **Akadálymentességi alapok:** ugrólink, `aria-pressed`, `aria-live`, billentyűparancsok,
  láthatóan kezelt fókusz.

---

## 3.1 Funkcionális hibák

### K-01 🟠 A próbavizsga parancsos kérdései nem követik a témaválasztást
`gyakorlo/gyakorlo.js:311–327` (`buildItems`)

A „Parancsbeírás” extra a teljes `PARANCSFELADATOK` listából húz, a kiválasztott témáktól
függetlenül. Aki csak Linux-témákra kér próbavizsgát, az is kap IOS- és OSPF-parancsot.
**Javítás:** a parancsfeladatokat a kiválasztott témák szerint szűrni (ehhez kell a közös
témamodell, lásd T-05), vagy amíg az nincs, csak akkor ajánlani a parancsos extrát, ha hálózati
téma is ki van jelölve.

### K-02 🟠 Az IOS-összevető heurisztika, nem parancsfa
`gyakorlo/ios.js:19–24`, `:74`

A rövidítést akkor fogadja el, ha legalább 3 betűs (vagy a `MIN` táblában megadott hosszú), és az
elvárt szó eleje. A valódi IOS viszont a **legrövidebb egyértelmű előtagot** fogadja el. A 30 esetes
próbán a gyakori rövidítéseket (`conf t`, `sh ip int br`, `int g0/0`, `no shut`, `copy run start`,
`ip add …`) helyesen kezeli. Eltérés:

| Beírás | Valódi IOS | Gyakorló |
|---|---|---|
| `int ra f0/1-4` | elfogadja | **elutasítja** („ra” csak 2 betű) |
| `sh ip ro` | elfogadja | **elutasítja** |
| `switchport mode a` | elfogadja | **elutasítja** |

Mivel nem ismeri a parancsfát, elvben kétértelmű rövidítést is elfogadhat. Módot sem követ:
`exit`, `end`, `do` és `?` nincs, a promptot a feladat adja. **Javítás:** rövid távon a `MIN`
táblát bővíteni a fenti esetekkel, és táblázatos tesztet írni hozzá. Hosszú távon (2. fázis) egy
kis IOS-parancsfa a módokkal, lásd a [fejlesztési tervet](05-fejlesztesi-terv.md).

### K-03 🟡 A beírós válaszok ékezetérzékenyek
`gyakorlo/gyakorlo.js:29` (`norm`)

A gyakorló `norm()` függvénye csak kisbetűsít és a szóközöket egységesíti. A parancstár
`norm()`-ja ezzel szemben az ékezeteket is eltávolítja. Az `időszelet` és a `három` elfogadott
válasz, az `idoszelet` és a `harom` nem. **Javítás:** a nem IOS beírós válaszoknál
ékezetfüggetlen összevetés (NFD + diakritikus jelek törlése), egyetlen közös `norm()` függvénnyel.

### K-04 🟡 Félrevezető üzenet, ha a Supabase-könyvtár nem tölthető le
`kozos/fiok.js:80`, `belepes/belepes.js:349`

Ha a jsDelivr nem érhető el (nincs net, iskolai szűrő, CDN-hiba), a `window.supabase` nem létezik,
és a lap azt írja: „Ez a rész még nincs bekapcsolva… beállítása folyamatban van”. A kulcs
közben be van állítva. **Javítás:** külön ágat kapjon a két eset: „nincs kulcs” és „nem sikerült
betölteni a kapcsolatot (van internet?)”.

### K-05 🟡 Az admin JSON-importja nem atomi
`belepes/belepes.js:315–318`

Előbb törli a teljes órarendet, utána külön kérésben szúrja be az újat. Ha a beszúrás elbukik
(rossz sor a JSON-ban, CHECK-hiba, hálózat), az órarend üres marad. **Javítás:** egyetlen
`security definer` RPC, amely egy tranzakcióban töröl és beszúr.

### K-06 🟡 Ismeretlen kódblokktípus megállítja a parancstár kirajzolását
`parancstar/app.js:462`, `:561`

Ha egy `data.js`-blokk `lang` értéke elírt (pl. `'iso'`), akkor a `HIGHLIGHTERS[lang]` `undefined`,
és a kivétel az egész lap kirajzolását megállítja. A soronkénti keresési hivatkozások (`:561`) is
azt feltételezik, hogy a kirajzolt sorok pontosan a `CODE_LANGS` blokkjai. **Javítás:** tartalék
kiemelő (sima escape) + figyelmeztetés a konzolon, és tartalomellenőrzés a CI-ban (T-08).

---

## 3.2 Biztonság

### B-01 🟠 A supabase-js verzió és integritás-ellenőrzés nélkül töltődik be
`belepes/index.html:36`, `naptar/index.html:89`, `orarend/index.html:37`, `kozos/kezdolap.js:298`

`https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`: ez mindig a legújabb 2.x verzió, `integrity`
(SRI) nélkül. Ez a harmadik féltől származó kód a lapon fut, és hozzáfér a belépési tokenhez. Egy
kompromittált csomagverzió vagy CDN így minden belépett felhasználót érint. Mellékhatás: offline a
belépős részek akkor sem mennek, ha volna mentett munkamenet. **Javítás:** pontos verzió +
`integrity` + `crossorigin`, vagy még jobb: a könyvtár saját másolata a repóban (`kozos/vendor/`).
Ez a PWA-nál is kell.

### B-02 🟡 A „létrehozta” mezőt a kliens felülírhatja
`supabase/schema.sql:40`, `:49`

A `letrehozta uuid default auth.uid()` csak alapérték. Egy szerkesztő a kérésben más felhasználó
azonosítóját is megadhatja, és az írási szabály ezt nem ellenőrzi. Hatás: hamis szerzőség (a
felület jelenleg nem írja ki a szerzőt). **Javítás:** `with check (... and letrehozta = auth.uid())`
beszúrásnál, vagy `before insert` trigger, amely felülírja.

### B-03 🟡 „Az első regisztráló az admin”
`supabase/schema.sql:107`

Élő adatbázisnál ez már lezárult kérdés. Új vagy visszaállított adatbázisnál (teszt-, átmeneti
vagy új Supabase-projekt) viszont versenyhelyzet: aki előbb regisztrál, admin lesz. **Javítás:** az
admint a telepítés után SQL-lel kijelölni, a triggerből pedig kivenni az automatikus admint, vagy
egy kapcsolóhoz kötni.

### B-04 ⚪ Nyitott regisztráció
Bárki regisztrálhat. Igaz, hogy jóváhagyásig semmit nem lát, de spam-fiókok keletkezhetnek.
Megfontolandó a Supabase Auth e-mail-megerősítése és CAPTCHA-ja (beállítás, nem kód). Ha a
platform később személyes tanulási fiókot ad mindenkinek, ennek fontossága nő.

### B-05 ⚪ Google Fonts futásidőben
Mind a 8 HTML-lap a Google-től tölti a betűkészletet. Ilyenkor a látogató IP-címe a Google-hoz
kerül (EU-s adatvédelmi szempont), és offline a lap tartalék betűvel jelenik meg. **Javítás:**
`woff2` fájlok saját tárhelyről (PWA-hoz is kell).

### B-06 ⚪ Nincs Content-Security-Policy
A GitHub Pages nem enged saját HTTP-fejlécet, de a `<meta http-equiv="Content-Security-Policy">`
működik. Mivel a lapok inline scriptet és stílust használnak (témaindító, Linux-átnevezés,
`style=""`), ehhez előbb ki kell szervezni ezeket. Másodlagos védelmi vonal, a T-02 rendezése után
érdemes bevezetni.

---

## 3.3 Technikai adósság és architektúra

### T-01 🟠 Két párhuzamos felületi réteg
* **Hub-réteg:** `kozos/hub.js` + `kozos/hub.css` (1024 sor): kezdőlap, jegyzetek, gyakorló,
  belépős lapok.
* **Parancstár-réteg:** `parancstar/app.js` saját fejléccel és témaváltóval + `parancstar/style.css`
  (1263 sor): Cisco, Linux.

Következmény: a Cisco és a Linux lapon nincs közös menü, és a segédfüggvények kétszer léteznek
(`esc`: `parancstar/app.js:28` és `kozos/hub.js:42`; tárolás, témaváltás, másolás). Minden új modulnál
el kell dönteni, melyik réteghez tartozik. **Irány:** egy közös mag (fejléc, téma, tárolás,
segédek), amelyre a parancstár is épül.

### T-02 🟡 Másolt fejrészek
A témaindító inline script és a Google Fonts `<link>` 8 HTML-fájlban szó szerint ismétlődik.
**Irány:** közös `kozos/tema-indito.js` (a `<head>`-ben, szinkron), a betűk saját tárhelyről.

### T-03 🟡 Két alhálózat-számoló
`parancstar/app.js` `calcSubnet()` (kezeli a /31-et és a /32-t, típust is ad) és
`gyakorlo/gyakorlo.js` `subnetOf()` (nem kezeli). Ugyanaz a matematika két helyen, eltérő
szélső esetekkel. **Irány:** egy tiszta, DOM-mentes `kozos/halozat.js` (IP-matek, VLSM később),
tesztekkel. Ez lesz a 2. fázis VLSM-gyakorlójának alapja is.

### T-04 🟠 Közös globális névtér
<a id="t-04"></a>
Minden script felső szintű `const`-okat deklarál (`COMMANDS`, `CATEGORIES`, `norm`, `toIp`, `$`,
`main`…), egyetlen globális névtérben. A gyakorló már 6 scriptet tölt be egymás mellé. Ha két
script azonos nevű felső szintű konstanst deklarál, a második `SyntaxError`-ral el sem indul, és
vele kiesik a modul. Ma még nincs ütközés, de minden új modullal nő az esélye.

Az ES-modul önmagában nem megoldás, mert `file://`-ról nem töltődik be, és az offline ZIP elromlana
([architektúra 1.7](01-architektura.md#17-hosting-és-kiadás)). **Irány:** egyetlen `Platform`
névtér (ahogy a `Hub` és a `Fiok` már most is IIFE), a tartalom pedig regisztrációval kerül be
(`Platform.tartalom.add(...)`), nem globális konstansokkal.

### T-05 🟠 Öt külön témalista, közös azonosító nélkül
| Hol | Lista | Példa azonosító |
|---|---|---|
| Parancstár | `CATEGORIES`, `LINUX_CATEGORIES` | `routing`, `jogok` |
| Kvíz | `TEMAK` | `ospf-egy` |
| Terminál | `PARANCSTEMAK` | `ios` |
| Kártyák | `PAKLIK` | `ospf` |
| Jegyzetek | `TARGYAK` (+ `tema` mező) | `halozat` |

Ugyanaz a szakmai téma (OSPF) négy különböző azonosítóval szerepel, és a kvízkérdéseknek
**egyáltalán nincs saját azonosítójuk**. Ez **a fő akadálya** a „csak akkor elsajátított, ha
elmélet + gyakorlás + labor is megvan” szabálynak: ma nem lehet összekötni, hogy egy kérdés, egy
parancsfeladat és egy jegyzet ugyanarról a kompetenciáról szól. **Irány:** egyetlen taxonómia
(modul → témakör → kompetencia) és stabil azonosító minden tananyagelemen. Lásd a
[fejlesztési tervet](05-fejlesztesi-terv.md#2-egységes-tartalommodell).

### T-06 🟠 A haladás csak összesítés, és törékeny azonosítókra épül
`gyakorlo/gyakorlo.js:40–48`, `:783`, `:799`

* A `hub-gyakorlo` témánként csak két számot tárol (`ok`, `ossz`): nincs időpont és nincs
  elemszintű előzmény. Így nem lehet a gyenge témákat időben követni („javult-e?”), és nem lehet
  kérdésszintű ismétlést ütemezni.
* A tanulókártya azonosítója a parancs **szövegéből** készül (`pt|<kártya>|<parancs>`). Ha a
  parancstárban kijavítunk egy elírást, az addigi haladás elveszik.
* A haladás csak `localStorage`-ban van: böngészőcsere vagy -törlés után elveszik, és a fiók nem tárol
  semmit belőle.

**Irány:** eseménynapló (kísérletek), stabil elemazonosítókkal, helyben és a fiókban is.

### T-07 🟡 A fiók osztálytagsághoz kötött
A jóváhagyásra váró felhasználó semmit nem lát (`kapu()`), és minden adat osztályszintű. A vizsga
után használt, személyes tanulóplatformhoz olyan fiók kell, amely osztálytagság nélkül is ér
valamit (saját haladás). Az osztály-funkciók (naptár, órarend, hirdetések) jogosultsága ettől
független maradhat.

### T-08 🟡 Nincs teszt, CI, linter, README, változásnapló, verzió
Minden ellenőrzés kézi. A `main` ágra kerülő commit azonnal élesbe megy. A jelentés ellenőrzései
(egyedi azonosítók, hivatkozások, IOS-összevetés) gond nélkül automatizálhatók, mert a
tartalomfájlok és az `IOS` modul Node-ban betölthetők.

### T-09 🟡 A kérdésbankban a helyes válasz gyakran a leghosszabb
A 99 feleletválasztós kérdésből **55-ben (56%)** a helyes válasz egyértelműen a leghosszabb (négy
opciónál a véletlen kb. 25% volna). Tapasztalt vizsgázó ebből tippel. **Irány:**
tartalomellenőrző figyelmeztetés, és a rossz válaszok kiegészítése hasonló hosszúra.

### T-10 ⚪ Teljesítmény
Jelenleg rendben: helyben minden lap kb. 0,2–0,4 s alatt kész, a Cisco parancstár 75 kártyája kb.
8 800 DOM-elem. A gyakorló viszont csak a tanulókártyák miatt betölti mindkét parancstár adatát
(kb. 177 KB). 5–10-szeres tartalomnál (8 modul) a „minden adat minden lapon, minden kártya
egyszerre kirajzolva” modell lassulni fog. **Irány:** modulonkénti lusta betöltés, és a hosszú
listák fokozatos kirajzolása.

### T-11 ⚪ Tananyag-hézagok a jegyzetekben
Két tárgynak (*Hálózat programozása és IoT*, *IKT projektmunka II.*) nincs jegyzete, a hálózati
jegyzet csak OSPF-ről szól. Ez tartalmi, nem kódbeli kérdés; részletesen a
[tudásleltárban](04-tudasleltar.md).

---

## 3.4 Javasolt sorrend

1. **Gyorsjavítások**, kis kockázattal, egy körben: K-01, K-03, K-04, K-06, B-01, B-02, és a K-02
   `MIN`-tábla-bővítése.
2. **Tesztháló** (T-08), mielőtt bármi nagyobbhoz nyúlunk, hogy az átalakítás ne törje el a meglévő
   funkciókat.
3. **Közös mag** (T-01, T-02, T-03, T-04).
4. **Egységes tartalommodell és haladás** (T-05, T-06, T-07): erre épül minden további fázis.
5. K-05, B-03, B-05, B-06, T-09, T-10: a fenti lépések mellé, amikor az érintett részhez nyúlunk.

A részletes ütemezés a [technikai fejlesztési tervben](05-fejlesztesi-terv.md) van.
