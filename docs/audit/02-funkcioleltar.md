# 2. Funkcióleltár

*0. fázis – projektállapot-felmérés · állapot: `caa14a7`*

Jelölés: **✅ működik** · **⚠️ működik, de korlátos vagy hibás** · **❌ nincs**

Ellenőrzés módja: kódolvasás, valamint minden lap betöltése fej nélküli Chromiumban, konzolhibák
figyelésével. A nyilvános lapok hibátlanul betöltődnek. A belépős lapokat csak a hálózati
hozzáférés nélküli águkon lehetett kipróbálni (lásd K-04).

## 2.1 Kezdőlap (`/`)

| Funkció | Állapot | Megjegyzés |
|---|---|---|
| Mai dátum, ISO-hét | ✅ | |
| „Most”: hányadik óra / szünet, mennyi van hátra, folyamatjelző | ✅ | 15 mp-enként frissül |
| Csengetési rend | ✅ | `kozos/adatok.js` |
| Közös visszaszámlálók (nyilvános dátumok) | ✅ | lejártak maguktól eltűnnek |
| Saját visszaszámlálók | ✅ | csak az adott eszközön |
| Belépve: hirdetések (szerkesztő írhat/törölhet) | ✅ | realtime frissül |
| Belépve: saját mai órák A/B csoport szerint | ✅ | |
| Belépve: naptár közelgő eseményei a visszaszámlálók között | ✅ | 45 napra előre |
| Modulcsempék | ✅ | a jegyzetek csempéjének szövege kézzel írt |
| Offline ZIP-letöltés linkje | ✅ | |

## 2.2 Cisco parancstár (`/parancstar/`)

| Funkció | Állapot | Megjegyzés |
|---|---|---|
| 75 kártya, 11 kategória + Mind | ✅ | lásd a [tudásleltárt](04-tudasleltar.md) |
| Ékezet- és kisbetű-független keresés, több szóra | ✅ | találatkiemelés a címben, leírásban és a kódsorban |
| Kategóriaszűrő gombsor + oldalsáv tartalomjegyzékkel | ✅ | görgetéskövető kiemeléssel |
| Szintaxiskiemelés: IOS, PC, GUI-lépés, Python | ✅ | |
| Soronkénti magyarázat, ki/be kapcsolható (`M`) | ✅ | a másolásba nem kerül bele |
| Blokk másolása, egy sor másolása kattintással, Enter = első találat | ✅ | `file://`-on is (tartalék módszer) |
| Kártyák közti hivatkozások (`[szöveg](#id)`) | ✅ | törött hivatkozás nincs |
| Közvetlen link kártyára (`#cmd-<id>`) | ✅ | régi linkek átirányítva |
| Alhálózat-kalkulátor, másolható `ip address` / `network` sorral | ✅ | /31, /32 kezelve |
| Segédlet-táblázatok (maszk, port, AD, címtartomány, hibakeresés, buktatók) | ✅ | |
| Közös menü a többi modullal | ⚠️ | csak egy „haza” ikon; a hub fejléce itt nincs |

## 2.3 Linux parancstár (`/linux/`)

| Funkció | Állapot | Megjegyzés |
|---|---|---|
| 60 kártya, 12 kategória + Mind | ✅ | ugyanaz a motor, mint a Ciscónál |
| Jogosultság-jelzés kártyánként (root / bárki / vegyes) | ✅ | |
| „Saját adatok”: USER, IP, GW, IF, DNS, PORT beírása, minden parancsba behelyettesítve | ✅ | böngészőben tárolva |
| chmod-kalkulátor (bitek, oktális, `ls -l` alak, mappa/fájl jelentés) | ✅ | |
| Bash-, conf-, SQL-kiemelés | ✅ | |
| Linux terminálgyakorlás | ❌ | a terminálgyakorló csak IOS-t ismer |

## 2.4 Jegyzetek (`/jegyzetek/`)

| Funkció | Állapot | Megjegyzés |
|---|---|---|
| 5 jegyzet: Egy- és többterületű OSPF; Linux 1–3 (történet, jellemzők, felépítés) | ✅ | 31 rész összesen |
| Blokktípusok: bekezdés, lista, kiemelt doboz, táblázat, kódblokk | ✅ | |
| „Gyakorold kvízzel” gomb (jegyzet → kvíz az adott témából) | ✅ | |
| Nyomtatás | ✅ | |
| Tárgyak jegyzet nélkül: *Hálózat programozása és IoT*, *IKT projektmunka II.* | ⚠️ | „Még nincs jegyzet” |
| Ábrák, diagramok | ❌ | csak szöveg és táblázat |

## 2.5 Gyakorló (`/gyakorlo/`)

| Funkció | Állapot | Megjegyzés |
|---|---|---|
| **Kvíz:** 143 kérdés, 7 téma; feleletválasztós és beírós; azonnali magyarázat | ✅ | a helyes válasz megjelenítéskor keveredik |
| Beírós válasz IOS-parancsként, rövidítéssel | ⚠️ | heurisztika (K-02) |
| Beírós válasz ékezet nélkül | ⚠️ | ékezetérzékeny (K-03) |
| **Terminál:** 40 feladat (IOS alapok 24, OSPF 16), többlépéses, prompttal | ✅ | |
| Terminál: hibánál jelzés, 2. hibánál tipp, megoldás kérhető, a segítséggel megoldott feladat újra előjön | ✅ | |
| Terminál: valódi módváltás (`exit`, `end`, `do`), `show` kimenet, `?` súgó | ❌ | a prompt adott, a parancsot csak összeveti |
| **Alhálózat-gyakorló:** végtelen véletlen feladat, 7 mező, javítással | ✅ | /16–/30 |
| VLSM / címkiosztás-tervezés | ❌ | |
| **Tanulókártyák:** 803 kártya (49 saját + 754 a parancstárakból generálva), Leitner 5 doboz (1/3/7/14/30 nap) | ✅ | |
| Kártya-haladás megmarad a parancstár szövegének javítása után | ⚠️ | az azonosító a parancs szövegéből készül (T-06) |
| **Próbavizsga:** időre (1 perc/kérdés), 10/20/30 kérdés, jegy kétféle határral, hibák átnézése | ✅ | |
| Próbavizsga: a parancsos kérdések követik a témaválasztást | ⚠️ | nem követik (K-01) |
| Témánkénti statisztika (jó/összes), utolsó 10 próbavizsga | ✅ | 2026 decemberétől: napi napló, utolsó gyakorlás napja, 50 próbavizsga, közös Statisztika oldal (`statisztika/`) |
| Gyenge témák kiemelése, személyre szabott ismétlés kvízkérdésekre | ❌ | |

## 2.6 Fiók és osztály-funkciók (belépős)

| Funkció | Állapot | Megjegyzés |
|---|---|---|
| Regisztráció (név, A/B csoport), belépés, kilépés | ✅ | Supabase Auth, e-mail + jelszó |
| Jelszó-visszaállítás | ❌ | a felület szerint „szólj az adminnak” |
| Profil: név és csoport módosítása | ✅ | |
| Admin: tagok jóváhagyása, szerep állítása, tag törlése | ✅ | RPC-n át, adatbázisban ellenőrizve |
| Admin: induló adatok betöltése JSON-ból (órarend + határidők) | ⚠️ | nem atomi (K-05) |
| Naptár: események létrehozása, szerkesztése, törlése (szerkesztő) | ✅ | típus, tárgy, időpont, többnapos, teendők, link |
| Naptár: teendők kipipálása | ✅ | csak helyben, eszközönként |
| Órarend: heti nézet, A/B csoport, „most” kiemelés, szerkesztés | ✅ | |
| Élő frissítés (realtime) | ✅ | naptár, órarend, hirdetések |
| Hibaüzenet, ha a Supabase-könyvtár nem tölthető le | ⚠️ | „még nincs bekapcsolva” üzenetet ír (K-04) |

## 2.7 Platformszintű képességek

| Képesség | Állapot | Megjegyzés |
|---|---|---|
| Sötét/világos téma, villanás nélkül | ✅ | minden lapon |
| Billentyűzetes használat, ugrólink, ARIA-állapotok | ✅ | jó alap; teljes akadálymentességi audit nem készült |
| Mobilnézet | ✅ | görgethető menü, oldalsáv elrejtve |
| Offline: ZIP, `file://` | ✅ | csak a nyilvános modulok |
| Offline: telepíthető alkalmazás (PWA), automatikus frissülés | ❌ | |
| Haladás szinkronizálása fiókhoz, több eszköz között | ❌ | minden haladás csak `localStorage`-ban |
| Egységes kompetencia- vagy témakörmodell | ❌ | öt külön témalista (T-05) |
| Tudásszint / „elsajátítva” jelzés | ❌ | |
| Automatizált tesztek, CI | ❌ | |
| Dokumentáció (README, változásnapló, verziók) | ❌ | a kódkommentek viszont kiválóak |
