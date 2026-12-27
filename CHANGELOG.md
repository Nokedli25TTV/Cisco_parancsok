# Változásnapló

Minden érdemi változás ide kerül. A formátum a [Keep a Changelog](https://keepachangelog.com/hu/1.1.0/)
ajánlását követi, a verziózás [SemVer](https://semver.org/lang/hu/) szerinti:

* a **javítás** a harmadik számot növeli (0.9.0 → 0.9.1),
* az **új funkció** a másodikat (0.9 → 0.10),
* az **1.0.0** az 1. fázis vége, a közös platformalap
  ([fejlesztési terv](docs/audit/05-fejlesztesi-terv.md#5-az-1-fázis-lépései)).

A hibakódok (K-01, B-02 …) a [kódauditra](docs/audit/03-kodaudit.md) utalnak.

## [Kiadatlan]

### Eltávolítva
- **Osztály, Naptár és Órarend:** a három oldal (`osztaly/`, `naptar/`, `orarend/`) megszűnt,
  velük a menüpontjaik, a kezdőlap „Osztály” része, a csengetési rend és a visszaszámlálók
  (`kozos/adatok.js`), az admin adatimportja és a csoportválasztás a fióknál. A telefonos
  alsó sáv négy elemű: Kezdőlap, Tanulás, Verseny, Több. Az adatbázis tábláihoz nem nyúltunk.
- **Belépés:** a Fiók oldal (`belepes/`), a „Belépés” gomb, a Supabase-kapcsolat
  (`kozos/fiok.js`, `kozos/vendor/`) és az adatbázis leírása (`supabase/schema.sql`) is
  megszűnt, mert már egyik oldal sem használta. Az oldal külső szerverrel nem tart
  kapcsolatot (a Google-betűkészleten kívül). A böngészőben maradt fiókadatokat
  (név, munkamenet) az oldal törli; a tanulási eredmények maradnak.

### Új
- **Telepíthető alkalmazás, net nélküli működés (PWA):** az oldal tabletre, telefonra és gépre
  is telepíthető, és minden lapja működik net nélkül, a próbaverseny is.
  - A kezdőlap alján telepítőkártya: ahol a böngésző engedi, „Telepítés” gomb, iPaden és
    iPhone-on útmutató; alatta látszik, hogy minden lap el van-e mentve. A telefonos „Több”
    panel is ide visz (eddig a ZIP-et töltötte le; az a kártya alatt maradt meg).
  - Netkapcsolattal mindig a friss oldal jön, a mentett másolat csak net nélkül vagy nem
    válaszoló hálózatnál (3 másodperc) lép be. Verziószámot nem kell léptetni.
  - A betűtípusok az oldallal együtt töltődnek be (`kozos/betuk/`), így net nélkül is
    ugyanaz a megjelenés, és az oldal már a Google szerverét sem hívja.
  - Új fájlok: `sw.js`, `manifest.webmanifest`, `kozos/pwa.js`, `kozos/ikonok/`,
    `kozos/betuk/`, `tesztek/pwa.test.js`.
- **Témagyakorlás új beállítója** (Versenyfelkészítő, `#tema`): ugyanaz az elrendezés,
  mint a Gyakorló kvízénél. Témák részenként jelölőnégyzettel (a rész fejléce az egész
  részt kijelöli), témánként az eddigi eredmény és a szűréshez illő feladatszám;
  kérdésszám léptetővel, csúszkával és gyors értékekkel (5–50, Mind); kapcsolók a
  feladattípusokhoz, a szakmai angolhoz, a korábbi versenyek kérdéseihez és a számolós
  feladatokhoz; összegzés és indítás (telefonon alul rögzítve). A beállítás szakmánként
  megmarad. A beállító stílusa közös fájlba került (`kozos/beallito.css`), a Gyakorló és
  a Verseny is ezt használja.
- **Korábbi versenyek** (rendszerüzemeltető, `verseny/#korabbi`): a 2022–2026-os OSZTV
  írásbeli fordulók mind a 708 kérdése saját szöveggel, 617 bejegyzésben (az ismétlődők
  összevonva, 3 ábrás kérdés csak a statisztikában). Minden kérdésnél: előfordulások
  (év, rész, sorszám), téma és fogalom.
  - **Statisztika:** évenként, a kérdések hány százaléka szerepelt már korábban szó szerint
    (11–22%) vagy fogalmában (68–87%); téma × év hőtérkép; 78 ismétlődő kérdés; visszatérő
    fogalmak évek szerint (öt évben: OSPF, IPv6-címek, NAT, DHCP, alhálózatok, EtherChannel,
    STP, trönk, VPN …); a feladatsorok felépítése évenként.
  - **Gyakorlás:** év, ismétlődés, visszatérő fogalom és a 2025–2026-os fogalmak szerint,
    fogalmanként is. A kérdések bekerültek a rendszerüzemeltetői bankba (témagyakorlás,
    próbaverseny), a próbaversenynél „Csak a korábbi versenyek kérdései” választható. A
    kérdés fejléce mutatja az évet.
  - A hivatalos megoldókulcs elírását a magyarázat jelzi (kv-234: /21-es maszk).
  - Az 5 válaszos kérdéseknél a billentyűzet e és 5 gombja is jelöl.
  - Új fájlok: `verseny/feladatok-korabbi.js`, `verseny/korabbi.js`,
    `tesztek/korabbi.test.js`.
- **Statisztika oldal** (`statisztika/`, a menüben a Verseny után, telefonon a Tanulás
  panelen): a Gyakorló és a Versenyfelkészítő eredményei egy helyen. Csak az ezen az
  eszközön mentett, valódi adatot mutatja; ahol nincs adat, ott ezt írja ki.
  - **Összesítés:** megoldott feladatok, gyakorlási napok, sorozat (hány egymást követő
    napon gyakoroltál; a mai nap estig nem szakítja meg), és a mostani hét;
  - **napi aktivitás:** oszlopdiagram az utolsó 30 napról, heti összesítés 6 hétre, és
    modulonként, mennyit gyakoroltál;
  - **felkészültség (becslés):** várható pontszám a teljes feladatsorra, részenként is
    (pl. „≈ 75 pont a 120-ból”), és hány nap van a versenyig. Témánként a legutóbbi 10
    válasz számít, az átlagod felé húzva, hogy két válaszból ne legyen 0% vagy 100%; a
    még nem gyakorolt témák az átlagodat kapják. Csak 20 válasz után jelenik meg, és
    kiírja, hány témában van elég adat;
  - **próbaverseny-előzmények:** vonaldiagram a próbák eredményéről (teli pont: teljes
    feladatsor, üres: egy rész) és táblázat időtartammal, részenkénti százalékkal;
  - **témák részletesen:** témánként a válaszok száma, aránya, a legutóbbi 10 válasz,
    trend (javul, romlik, stabil, legalább 6 válasz után) és mikor gyakoroltad utoljára.
    Sorba rendezhető (tananyag szerint, leggyengébb elöl, legrégebben gyakorolt elöl), a
    téma neve a gyakorlását nyitja;
  - **Gyakorló:** a kvíztémák tantárgyanként, a próbavizsgák eredménye, és a tanulókártyák
    dobozonként, a mára esedékesekkel;
  - a diagramok egérrel és billentyűzettel (Tab) is olvashatók, és minden értékük
    táblázatban is megvan; telefonon a témák soronként egy blokkba rendeződnek.
- **Új közös modul: `kozos/haladas.js`.** Ezzel rögzít a Gyakorló és a Verseny, és ebből
  számol a Statisztika: napi napló (`hub-aktivitas`, 400 napig), témánként az utolsó
  gyakorlás napja, sorozat, heti összesítés, trend és becslés, **13 új egységteszttel**.
  A szakmák leírása (`verseny/szakmak.js`) külön fájlba került, **4 új teszttel**.
- **46 új hálózati kérdés** saját megfogalmazásban, a rendszerüzemeltető négy legvékonyabb
  hálózati témájába (köztük 2 párosítás és 5 kiegészítés):
  - **hálózatfelügyelet** (5 → 20): CDP és LLDP, syslog-szintek és -üzenetek, időbélyeg,
    SNMP (MIB, get és trap, közösségi név), NTP (stratum, port), forgalomfigyelés, porttükrözés;
  - **vezeték nélküli hálózat** (4 → 19): csatornák és sávok, rejtett SSID, CSMA/CA, vezérlő
    és lightweight AP, PoE, gonosz iker, WPS, vendéghálózat, csatornaszélesség, Packet Tracer
    AP, zavarforrások, RADIUS, Wi-Fi-generációk;
  - **DHCP, DNS, NAT** (11 → 19): MX-rekord, kizárt címek, `default-router`, inside global,
    `ip nat inside/outside`, bérleti idő, névfeloldási hiba, `show ip nat translations`;
  - **eszközök és IOS** (12 → 20): `enable secret`, SSH-előfeltételek és kulcsgenerálás,
    `logging synchronous`, mentés TFTP-re, gyári visszaállítás, `show version`,
    jelszó-visszaállítás.
  A rendszerüzemeltető bankja így 659 → 705 kérdés, a hálózatok része 189 → 235. Új
  egységteszt őrzi, hogy minden témában legalább 12 kérdés legyen.
- **Ajánlott gyakorlás a Versenyben** (mindkét szakmánál), a saját eredményeid alapján:
  - **hibalista:** minden elrontott kérdés felkerül rá, gyakorlásból és próbaversenyről is.
    Ami kétszer egymás után sikerül, lekerül róla. A „Hibáid ismétlése” egy körben legfeljebb
    20 kérdést ad, a többször elrontottakat elöl. A számolós feladatok nem kerülnek rá, mert
    mindig új számokkal jönnek;
  - **gyenge témák:** témánként a legutóbbi 10 válasz számít, így a javulás hamar látszik. A
    három leggyengébb, 80% alatti téma jelenik meg, és egy kattintással 10 kérdés indul
    belőlük;
  - **még nem gyakorolt témák:** egy kattintással 10 kérdés, témánként felváltva;
  - a menü régi „Ezeket gyakorold” sorát az új „Ajánlott gyakorlás” panel váltja;
  - **próbaverseny eredménye:** „A legtöbb pontot itt vesztetted” (a három legrosszabb téma) és
    „A hibásak gyakorlása” gomb. A gyakorlókörök végén „A hibásak újra” gomb, és kiírja, hány
    kérdés került fel a hibalistára, illetve le róla;
  - a kezdőlap Verseny-kártyáján „Hibáim (N)” gomb, ha van mit ismételni;
  - új útvonalak: `#hibak`, `#gyenge`, `#erintetlen`. A szabályok a `verseny/ajanlo.js`-ben
    vannak, **11 új egységteszttel**. A korábbi statisztika megmarad, és tovább bővül.
- **A Gyakorló régi Linux-kérdései a Versenyben is:** a Linux 1–3. (történet, jellemzők,
  felépítés) és a Linux-parancsok 82 kérdése stabil azonosítóval átkerült a közös kérdésbankba.
  A Gyakorlóban minden ugyanott marad, a statisztika is. A Versenybe 55 kerül át: 21 az
  alapismeretek „Operációs rendszerek” témájába, 34 a Linux-üzemeltetésbe. A beírósakból
  kiegészítés lesz. Kimarad 27 kérdés, amely órai érdekesség (pl. „a tananyag szerint”), vagy
  amelynek a Versenyben már van megfelelője (`rsz: false`).
- **35 új alapismereti kérdés** saját megfogalmazásban: Git (`status`, ágak, `.gitignore`),
  CSS és HTML, SQL (`ORDER BY`, `COUNT`), reszponzív oldal, kritikus út és mérföldkő, Ohm-
  törvény és teljesítmény, mérőműszer, dióda, biztosíték, védőföldelés, számrendszerek
  (hexa, Mb/s és MB/s, UTF-8, színkód, MAC-cím), T568A/B, keresztkábel, SFP, érpárak,
  árnyékolás, patch panel, mentéstípusok, `tasklist`, visszaállítási pont, NVMe, PCIe.
  A rendszerüzemeltető bankja így 569 → 659 kérdés, az alapismeretek 90 → 146.
- **Új feladattípusok a Versenyben (rendszerüzemeltető):** párosítás és kiegészítés, saját
  feladatokkal:
  - **párosítás:** a bal oldali elemekhez legördülő listából kell kiválasztani a jobb oldali
    párt (betűjellel), néhol egy felesleges elemmel. Pontot csak a hibátlan párosítás ér,
    gyakorlásnál a jó párok száma is látszik;
  - **kiegészítés:** a parancsot vagy értéket be kell gépelni. A gép kis- és nagybetűtől,
    ékezettől, felesleges szóköztől és záró ponttól függetlenül veti össze több elfogadott
    alakkal (pl. `copy running-config startup-config`, `write memory`, `wr`);
  - **szakmai angol** külön címkével: angol hibaüzenetek és szakszavak értelmezése (16
    feleletválasztós), angol–magyar és rövidítés-párosítás (7), rövidítések kifejtése (7);
  - összesen **81 új feladat:** 25 párosítás, 26 kiegészítés és 30 szakmai angol, mind a négy
    részben (alapismeretek +21, hálózatok +27, hálózati OS +22, felhő +11). A rendszerüzemeltető
    bankja így 569 kérdés;
  - a próbaverseny is húz belőlük. A kitöltés újratöltés után is megmarad, beadáskor a gép
    figyelmeztet a hiányos párosításra, és az átnézés típusonként mutatja a helyes megoldást;
  - **Témagyakorlás:** új „Feladattípus” szűrő (feleletválasztás, párosítás, kiegészítés) és
    „Csak szakmai angol” kapcsoló. A menüben új „Feladattípusok” sor indít egy-egy 10 kérdéses
    gyakorlást az összes témából (`#tema=par`, `#tema=kieg`, `#tema=angol`);
  - a pontozás külön modulba került (`verseny/ertekeles.js`), **10 új egységteszttel**
    (azonosítók, szerkezet, elfogadott válaszok, a pontozás minden típusra).
- **Windows Server, virtualizáció és felhő** a közös kérdésbankban és a jegyzetekben, saját
  megfogalmazásban, általános szakmai tudásból (nem hivatalos feladatlapokból):
  - **99 új kvízkérdés** rövid magyarázattal, 8 új gyakorlótémában, két új tárgycsoportban.
    Szerverek – Windows: Windows Server: telepítés és kezelés (12) · Active Directory
    és csoportházirend (14) · DNS, DHCP, fájlszerver (14). Felhő és virtualizáció:
    Virtualizáció és konténerek (13) · Felhő: modellek és alapfogalmak (11) · Azure és AWS
    szolgáltatások (12) · Felhő üzemeltetése (11) · DevOps és felhőbiztonság (12);
  - a kérdések a Versenyben is megjelennek a rendszerüzemeltető témái között: a III. Hálózati
    OS rész 125 → 178, a IV. Felhő rész 33 → 79 kérdésre bővült, összesen 488 kérdés van;
  - **8 új jegyzet** két új tárgyban: Windows Server 1–3. (kiadások és kezelés; Active
    Directory és GPO; DNS, DHCP, fájlszerver) · Virtualizáció és konténerek · Felhő 1–4.
    (modellek; Azure és AWS; üzemeltetés; DevOps és biztonság). Mindegyik végén „Gyakorold
    kvízzel” gomb;
  - **42 új tanulókártya:** két új pakli (Windows Server és AD 18; Felhő és virtualizáció 18),
    és 6 új port a Portszámok pakliban (Kerberos, LDAP, LDAPS, SMB, Global Catalog, WinRM).
- **Jegyzetek és kérdések az órai anyagokból** (Linux-diák, Cisco-fejezetek, Cisco-jegyzet),
  saját megfogalmazásban:
  - **10 új jegyzet:** EIGRP · STP és EtherChannel · WAN-technológiák · Soros vonal és PPP ·
    ACL-ek és tűzfalak (ZPF-fel) · Linux 4. A Linux fájljai · 5. Disztribúciók ·
    6. Rendszerindulás és felületek · 7. Shell, folyamatok, szövegkezelés ·
    8. Felhasználók és jogosultságok. Mindegyik végén „Gyakorold kvízzel” gomb;
  - **163 kvízkérdés** rövid magyarázattal, 10 új gyakorlótémában. Ugyanezek a kérdések a
    Versenyben is megjelennek a rendszerüzemeltető témái között (Hálózatok +82, Hálózati OS +81),
    így ott most 389 kérdés van;
  - **21 új terminálfeladat** (EIGRP, PPP és CHAP, zóna alapú tűzfal) és **28 új tanulókártya**
    két új pakliban (Linux könyvtárak és fájlok; EIGRP, PPP, tűzfal).
- **Versenyfelkészítő a rendszerüzemeltető szakmához** (Informatikai rendszer- és
  alkalmazás-üzemeltető technikus, 5 0612 12 02), ez lett az alapértelmezett. A 2026/27-es
  szabályzat tervezete és a 2023–2026-os feladatsorok alapján
  ([követelményfelmérés](docs/verseny/osztv-2027-kovetelmenyfelmeres.md)):
  - **próbaverseny:** egy feladatsor négy részben (I. Alapismeretek 16, II. Hálózatok 24,
    III. Hálózati operációs rendszerek 12, IV. Felhőszolgáltatások 8 kérdés), 60 perc, 120 pont,
    folyamatos számozással; vagy egy rész külön, 20 kérdés 20 perc alatt;
  - **pontozás:** minden kérdés 2 pont, és csak a hibátlan megoldás ér pontot (a 2025-ös és
    2026-os feladatlapok szabálya). Az eredménynél látszik, megvan-e a 60% (72 pont), a
    vizsgafelmentés határa;
  - **226 kérdés:** 127 új (Windows Server és Active Directory, Linux-üzemeltetés,
    virtualizáció, Azure és AWS, felhős üzemeltetés és DevOps, valamint STP, EtherChannel, ACL,
    NAT, HSRP, VPN, hálózatfelügyelet, Wi-Fi, programozás, web, SQL, Git, biztonság) és 99 az
    infokommunikációs bank informatikai és hálózati kérdései közül; 6 számolós feladattípus
    (alhálózat, maszk, számrendszer, átviteli idő, teljes szövevényes hálózat, teljesítmény);
  - a menüben a verseny napja (2027. január 18., hétfő, 10:00) és a hátralévő napok.
- **Szakmaváltó** a Verseny oldalon. Az infokommunikációs változat változatlanul megmaradt; a két
  szakma eredményei külön tárolódnak, a félbehagyott próbaverseny a saját szakmájában folytatódik.
- **Kezdőlap 2.0 – tanulási irányítópult.** A „Mit gyakorolsz ma?” helyén:
  - **köszöntés** a mai dátummal és a héttel (belépve a keresztneveddel), alatta a csengetési
    rend szerinti állapot („3. óra · még 12 perc”, „Szünet · 4. óra 6 perc múlva”) és a
    legközelebbi visszaszámláló (a közösek és a sajátjaid közül);
  - **a saját eredményeid**, csak ha vannak: kvíz-pontosság, esedékes tanulókártyák, legutóbbi
    próbavizsga. Adat nélkül nincs szám, csak egy rövid útmutatás. A fő gomb mindig a
    legfontosabb következő lépéshez visz: félbehagyott próbaverseny, esedékes kártyák, gyakorlás;
  - **kiemelt versenyfelkészítő** kártya: a feladatsoronkénti eredmény (csak a már gyakorolt
    részeké), a legutóbbi próbaverseny, a félbehagyott próbaverseny folytatása, és közvetlen
    linkek (Próbaverseny, Témák, Számolás);
  - **négy egyforma modulkártya** (Cisco parancstár, Linux parancstár, Jegyzetek, Gyakorló)
    színes borítórajzzal, **gyors gyakorlás** (Kvíz, Terminál, Alhálózat, Tanulókártyák,
    Próbavizsga) és külön **Osztály** szakasz (Osztályoldal, Naptár, Órarend).
- **Lebegő alsó navigációs sáv telefonon** (minden lapon, a parancstárakon is): Kezdőlap,
  Tanulás, Verseny, Osztály, Több. A kiemelés animálva csúszik az aktív elemre; a Tanulás és a
  Több alulról felnyíló panelt nyit (Több: Naptár, Órarend, Belépés, téma váltása, letöltés).
  Bezárás: X, a háttérre koppintás vagy Esc; a fókusz a panelben marad, utána visszatér.
  iPhone-on figyel a kijelző alsó sávjára (safe area), fekvő telefonon alacsonyabb, gépelés
  közben lecsúszik.
- **Finom mozgás:** a kártyák belépő animációja, emelkedés és lenyomás-visszajelzés, rövid
  átúszás a lapok között (Chrome, Edge, Safari 18+). Csökkentett mozgás beállításnál mindez
  kikapcsol.
- **Versenyfelkészítő** (`verseny/`, menüben: Verseny) az OSZTV „Infokommunikációs
  hálózatépítő és üzemeltető” írásbeli fordulójára, a valódi formátumban: négy feladatsor
  (Információtechnológiai alapok, Hálózati ismeretek I., Távközlés-elektronikai alapok,
  Távközlési hálózatok és rendszerek), mindegyikben 15 kétpontos és 5 négypontos kérdés, több
  helyes válasszal is.
  - **Próbaverseny:** mind a négy feladatsor 120 percre, fülekkel váltva, vagy egy feladatsor 30
    percre; időkorlát nélkül is. A végén pontszám feladatsoronként (200-ból), és a kérdések
    átnézése: mit jelöltél, mi lett volna a helyes, magyarázat. Bezárás után folytatható.
  - **Pontozás:** a hivatalos szabály („a helyes válasz kihagyása vagy rossz válasz megjelölése
    pontlevonással jár, a minimum 0”) a mi értelmezésünkben: a kérdés pontja egyenlően oszlik el a
    helyes válaszok között, minden megjelölt rossz válasz levon egy részt.
  - **Témagyakorlás:** témakörönként, kérdésenként azonnali megoldással és magyarázattal.
  - **Számolás:** 28 feladattípus mindig új számokkal (feszültségosztó, vegyes kapcsolás,
    szinuszos jel leolvasása, RLC, dB, műveleti erősítő, reflexió, optikai teljesítménymérleg, AM,
    PCM, alhálózat …), a kapcsolási rajzokat és a jelalakokat a lap rajzolja; ellenőrzés után
    lépésenkénti levezetés.
  - 191 saját kérdés (nem a hivatalos feladatlapokból), statisztika a gyenge témákról.
- **Automatikus tesztek** (`tesztek/`, `node --test tesztek/*.test.js`): a versenykérdések
  szerkezete és pontozhatósága, a számolós generátorok kimenete.

### Változott
- A Gyakorló és a Verseny mostantól naponta is rögzíti, mennyit gyakoroltál, és témánként az
  utolsó gyakorlás napját; a próbaversenynél a részenkénti pontszámot is. A korábbi
  eredmények megmaradnak, összesítve látszanak.
- A próbavizsgákból és a próbaversenyekből a legutóbbi 50 marad meg (eddig 10, illetve 15).
  A menüben továbbra is a legutóbbi 10 látszik, mellette „Részletes statisztika” link.
- **Kezdőlap:** „Részletes statisztika” link a saját eredményeid alatt, ha van eredményed.
- **Gyakorló: új kvíz és próbavizsga.**
  - **Beállítás:** a témák tantárgyanként csoportosítva, egy kattintással ki-be kapcsolhatók.
    Minden témánál látszik a kérdések száma és az eddigi eredményed. A kérdésszám szabadon
    állítható csúszkával, ± gombokkal vagy gyors értékekkel (kvíz: 5–50, vizsga: 10–60, és
    „Mind”), de legfeljebb annyi, ahány kérdés a kijelölt témákban van. Az oldal megjegyzi a
    legutóbbi beállítást. Telefonon az indítógomb alul marad.
  - **Kvíz:** a haladásjelző kérdésenként zöldre vagy pirosra vált. Nagyobb kérdés és
    válaszkártyák, „Nem tudom” gomb. Telefonon a Tovább gomb alul marad, és nem takarja el a
    magyarázatot.
  - **Próbavizsga:** a haladásjelzőn bármelyik kérdésre oda lehet ugrani, és látszik, hány
    kérdésre válaszoltál. Megerősítés után ki is lehet lépni.
  - **Eredmény:** százalékos gyűrű, témánkénti bontás, a hibák vagy az összes kérdés
    átnézése, valamint „Hibák gyakorlása” és „Új kör ugyanígy” gomb.
- A Gyakorlóban a kérdésekben és a válaszokban is kódként és félkövéren jelenik meg a jelölt
  szöveg (eddig csak a magyarázatban).
- A Verseny rendszerüzemeltető témáinak neve követi a bővülést: „Forgalomirányítás, OSPF, EIGRP”,
  „ACL, tűzfal, port-security”, „Redundancia, WAN, PPP, VPN”.
- **Kezdőlap:** a kiemelt versenyfelkészítő kártya a kiválasztott szakma formáját, részeit és
  eredményeit mutatja (alapból: 60 kérdés · 60 perc · 120 pont).
- **Fejléc:** a tartalommal egy szélességű (1200 px), jobb szélén a belépett tag monogramja és
  keresztneve, egyébként „Belépés”. Telefonon a fejlécben már csak a márka, a fiók és a
  témaváltó van, a menü az alsó sávba került.

### Javítva
- **Gyakorló:** a válasz utáni visszajelzés címe („Helyes!”, „Nem jó …”) most már valóban zöld,
  illetve piros; egy általánosabb stílusszabály eddig szürkére írta felül.

## [0.10.0] – 2026-12-09 – 1.0. lépés: gyorsjavítások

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

[Kiadatlan]: https://github.com/Nokedli25TTV/Cisco_parancsok/compare/v0.10.0...HEAD
[0.10.0]: https://github.com/Nokedli25TTV/Cisco_parancsok/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/Nokedli25TTV/Cisco_parancsok/releases/tag/v0.9.0
