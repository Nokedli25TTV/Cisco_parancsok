'use strict';

/* =========================================================================
 * Verseny – feladatok-rsz.js
 *
 * Az „Informatikai rendszer- és alkalmazás-üzemeltető technikus”
 * (5 0612 12 02) szakma tartalma. A feladatok.js, a generatorok.js és a
 * ../kozos/tananyag-kerdesek.js UTÁN kell betölteni, mert onnan veszi át a
 * közös kérdéseket és számolós feladatokat.
 *
 * Az előválogató (2026/27-es szabályzat): 60 perc, 120 pont, tesztfeladatok.
 * A részek aránya a 2025-ös és 2026-os feladatsorok pontjai alapján:
 * I. Alapismeretek 16 · II. Hálózatok 24 · III. Hálózati OS 12 · IV. Felhő 8
 * kérdés, kérdésenként 2 pont. Részletek: docs/verseny/.
 *
 * A feladatok SAJÁT kérdések: a verseny témáit és formáját követik, de nem a
 * hivatalos feladatlapok szövegét.
 *
 * A párosítások, a kiegészítések és a szakmai angol kérdések a
 * feladatok-rsz-tipusok.js-ben vannak (RSZ_TIPUSOS); azt ELŐBB kell betölteni.
 *
 * RSZ_RESZEK:  { id, rom, nev, db }  – db: ennyi kérdés kerül a teljes próbába
 * RSZ_TEMAK:   { id: '<rész>-…', resz, nev }
 * RSZ_ATVETEL: az infokommunikációs bankból átvett témák → rendszerüzemeltetői téma
 * A közös kérdések (EIGRP, PPP, tűzfal, Linux 1–8. és parancsok, Windows
 * Server, virtualizáció, felhő …) témáját a TANANYAG_TEMAK `rsz` mezője adja
 * meg, kérdésenként felülírhatóan (kozos/tananyag-kerdesek.js).
 * RSZ_SAJAT:   új kérdések, ugyanabban az alakban, mint a feladatok.js-ben
 *   { id: '<rész>-NNN', t: 'téma id', q, a: ['JÓ', …], m, jo? }
 *   – az ELSŐ `jo` darab válasz a helyes (alapból 1), megjelenítéskor keveredik
 *   – itt minden kérdés 2 pontot ér, és csak a hibátlan megoldás ér pontot
 *   – az id soha ne változzon
 * ========================================================================= */

const RSZ_RESZEK = [
  { id: 'alap',  rom: 'I.',   nev: 'Alapismeretek',                     db: 16 },
  { id: 'halo',  rom: 'II.',  nev: 'Hálózatok',                         db: 24 },
  { id: 'nos',   rom: 'III.', nev: 'Hálózati operációs rendszerek',     db: 12 },
  { id: 'felho', rom: 'IV.',  nev: 'Felhőszolgáltatások',               db: 8 }
];

const RSZ_TEMAK = [
  { id: 'alap-hw',      resz: 'alap',  nev: 'Hardver, tárolók, hordozható eszközök' },
  { id: 'alap-kabel',   resz: 'alap',  nev: 'Csatlakozók, kábelezés' },
  { id: 'alap-os',      resz: 'alap',  nev: 'Operációs rendszerek' },
  { id: 'alap-bizt',    resz: 'alap',  nev: 'Informatikai biztonság' },
  { id: 'alap-szam',    resz: 'alap',  nev: 'Számrendszerek, adatmennyiség' },
  { id: 'alap-fejl',    resz: 'alap',  nev: 'Programozás, web, adatbázis, projekt' },
  { id: 'alap-elek',    resz: 'alap',  nev: 'Elektrotechnikai alapok' },
  { id: 'halo-cim',     resz: 'halo',  nev: 'IPv4 és IPv6 címzés' },
  { id: 'halo-proto',   resz: 'halo',  nev: 'Protokollok, rétegek, topológia' },
  { id: 'halo-eszk',    resz: 'halo',  nev: 'Eszközök és IOS' },
  { id: 'halo-rout',    resz: 'halo',  nev: 'Forgalomirányítás, OSPF, EIGRP' },
  { id: 'halo-sw',      resz: 'halo',  nev: 'Kapcsolás, VLAN, STP, EtherChannel' },
  { id: 'halo-szolg',   resz: 'halo',  nev: 'DHCP, DNS, NAT' },
  { id: 'halo-bizt',    resz: 'halo',  nev: 'ACL, tűzfal, port-security' },
  { id: 'halo-red',     resz: 'halo',  nev: 'Redundancia, WAN, PPP, VPN' },
  { id: 'halo-men',     resz: 'halo',  nev: 'Hálózatfelügyelet (CDP, syslog, SNMP, NTP)' },
  { id: 'halo-wifi',    resz: 'halo',  nev: 'Vezeték nélküli hálózat' },
  { id: 'nos-win',      resz: 'nos',   nev: 'Windows Server és szerepkörök' },
  { id: 'nos-ad',       resz: 'nos',   nev: 'Active Directory, DNS, DHCP, GPO' },
  { id: 'nos-linux',    resz: 'nos',   nev: 'Linux üzemeltetés' },
  { id: 'nos-virt',     resz: 'nos',   nev: 'Virtualizáció, konténerek' },
  { id: 'felho-alap',   resz: 'felho', nev: 'Szolgáltatási és telepítési modellek' },
  { id: 'felho-szolg',  resz: 'felho', nev: 'Azure és AWS szolgáltatások' },
  { id: 'felho-uzem',   resz: 'felho', nev: 'Skálázás, rendelkezésre állás, költség' },
  { id: 'felho-devops', resz: 'felho', nev: 'DevOps, konténer, felhőbiztonság' }
];

/* Az infokommunikációs bank témái, amelyek itt is tananyagok */
const RSZ_ATVETEL = {
  'it-hw': 'alap-hw',
  'it-mobil': 'alap-hw',
  'it-port': 'alap-kabel',
  'it-os': 'alap-os',
  'it-bizt': 'alap-bizt',
  'it-szam': 'alap-szam',
  'it-halo': 'halo-proto',
  'halo-cim': 'halo-cim',
  'halo-proto': 'halo-proto',
  'halo-eszk': 'halo-eszk',
  'halo-rout': 'halo-rout',
  'halo-sw': 'halo-sw',
  'halo-szolg': 'halo-szolg'
};

/* Átvett témán belül kihagyott (elavult) kérdések, és a más témákból egyenként
 * átvett, ide is illő kérdések */
const RSZ_KIHAGY = ['it-062'];
const RSZ_EGYENKENT = { 'elek-001': 'alap-elek', 'elek-004': 'alap-elek', 'elek-005': 'alap-elek' };

/* A számolós feladatok közül ezek tartoznak ide */
const RSZ_GEN_ATVETEL = {
  'g-szamrendszer': 'alap-szam',
  'g-atviteli-ido': 'alap-szam',
  'g-dc-teljesitmeny': 'alap-elek',
  'g-full-mesh': 'halo-proto',
  'g-alhalo': 'halo-cim',
  'g-maszk': 'halo-cim'
};

const RSZ_SAJAT = [

  /* =====================================================================
   * I. ALAPISMERETEK
   * ===================================================================== */

  /* ---------- Informatikai biztonság ---------- */
  { id: 'alap-001', t: 'alap-bizt', q: 'Egy webes űrlap a beírt szöveget változtatás nélkül illeszti be egy SQL-lekérdezésbe. Melyik támadásnak van így kitéve az oldal?',
    a: ['SQL-befecskendezés (SQL injection)', 'Elosztott szolgáltatásmegtagadás (DDoS)', 'ARP-mérgezés', 'Adathalászat (phishing)'],
    m: 'A támadó SQL-utasítást ír a mezőbe, és az az adatbázison lefut. Védekezés: paraméterezett lekérdezés (prepared statement) és a bemenet ellenőrzése, így a beírt szöveg mindig adat marad.' },
  { id: 'alap-002', t: 'alap-bizt', q: 'Néhány sikertelen bejelentkezés után a fiók 15 percre zárolódik. Mi ellen véd ez elsősorban?',
    a: ['Jelszótalálgatás (brute force)', 'SQL-befecskendezés', 'Lehallgatás titkosítatlan hálózaton', 'Zsarolóvírus'],
    m: 'A brute force támadás rengeteg jelszót próbál végig. A zárolás és a késleltetés ezt lassítja le annyira, hogy reménytelen legyen. Erős jelszó és kétfaktoros hitelesítés mellett még hatásosabb.' },
  { id: 'alap-003', t: 'alap-bizt', jo: 2, q: 'Mely szokások nehezítik meg a fiókok feltörését?',
    a: ['Hosszú, minden szolgáltatáshoz egyedi jelszó (jelszókezelővel)', 'Kétfaktoros hitelesítés bekapcsolása', 'Ugyanaz az erős jelszó minden fiókhoz', 'A jelszavak elmentése egy szöveges fájlba az asztalon'],
    m: 'Ha egy szolgáltatásból kiszivárog a jelszó, az ismételt jelszóval a többi fiók is elesik. A második tényező (pl. telefonos kód) a kiszivárgott jelszót is használhatatlanná teszi.' },
  { id: 'alap-004', t: 'alap-bizt', q: 'Mi a különbség a titkosítás és a hash (lenyomat) között?',
    a: ['A titkosított adat a kulccsal visszafejthető, a hashből az eredeti adat nem állítható vissza', 'A hash kulccsal visszafejthető, a titkosítás nem', 'Mindkettő visszafordíthatatlan', 'Nincs különbség, ugyanannak két neve'],
    m: 'A hash egyirányú függvény, ezért tárolják a jelszavakat hash-elve (sóval). A titkosítás célja, hogy a jogosult visszafejthesse az adatot.' },
  { id: 'alap-005', t: 'alap-bizt', q: 'Mit ír elő a mentésekre a 3-2-1 szabály?',
    a: ['3 példány, legalább 2 különböző adathordozón, ebből 1 a telephelyen kívül', 'Naponta 3, hetente 2, havonta 1 mentés', '3 lemez RAID 5-ben, 2 tartaléklemez, 1 szalag', 'A mentést 3 napig, 2 hétig vagy 1 hónapig kell őrizni'],
    m: 'A három példányból egy az élő adat. A különböző adathordozó egy típushibától, a külső helyszín (vagy felhő) tűztől, lopástól és zsarolóvírustól véd. A RAID nem mentés.' },

  /* ---------- Programozás, web, adatbázis, projekt ---------- */
  { id: 'alap-020', t: 'alap-fejl', q: 'Melyik Git-parancs küldi fel a helyi commitokat a távoli tárolóba (például GitHubra)?',
    a: ['`git push`', '`git pull`', '`git commit`', '`git clone`'],
    m: 'A `git commit` csak helyben rögzít. A `git pull` letölti és beolvasztja a távoli változásokat, a `git clone` lemásolja az egész tárolót.' },
  { id: 'alap-021', t: 'alap-fejl', q: 'Mit csinál a `git clone <url>` parancs?',
    a: ['Lemásolja a távoli tárolót a teljes előzménnyel együtt a helyi gépre', 'Új ágat hoz létre', 'Visszavonja az utolsó commitot', 'Összefésül két ágat'],
    m: 'Ágat a `git branch` vagy a `git switch -c` hoz létre, összefésülni a `git merge` tud, visszavonni a `git revert` vagy a `git reset`.' },
  { id: 'alap-022', t: 'alap-fejl', q: 'Melyik HTML-elem hoz létre hivatkozást egy másik oldalra?',
    a: ['`<a href="…">`', '`<link href="…">`', '`<p href="…">`', '`<img src="…">`'],
    m: 'Az `<a>` (anchor) a kattintható hivatkozás. A `<link>` a fejlécben külső erőforrást, például CSS-fájlt kapcsol az oldalhoz, az `<img>` képet jelenít meg.' },
  { id: 'alap-023', t: 'alap-fejl', q: 'Mit jelent, hogy egy weboldal reszponzív?',
    a: ['Az elrendezése a képernyő méretéhez igazodik (telefon, tablet, asztali gép)', 'A szerver gyorsabban válaszol', 'Csak érintőképernyőn használható', 'Szerveroldali programnyelven készült'],
    m: 'Eszközei a CSS media query, a rugalmas rács (flexbox, grid) és a keretrendszerek rácsrendszere, például a Bootstrapé.' },
  { id: 'alap-024', t: 'alap-fejl', q: 'Hány oszlopra osztja a sort a Bootstrap rácsrendszere?',
    a: ['12', '10', '16', '24'],
    m: 'A 12 osztható 2-vel, 3-mal, 4-gyel és 6-tal, ezért könnyű vele feleket, harmadokat, negyedeket kirakni. Például a `col-md-6` közepes képernyőtől fél sort foglal.' },
  { id: 'alap-025', t: 'alap-fejl', q: 'Melyik SQL-utasítással lehet adatokat lekérdezni egy táblából?',
    a: ['`SELECT`', '`UPDATE`', '`INSERT`', '`DROP`'],
    m: '`INSERT`: új sor, `UPDATE`: módosítás, `DELETE`: sor törlése, `DROP`: egész tábla vagy adatbázis törlése.' },
  { id: 'alap-026', t: 'alap-fejl', jo: 2, q: 'Mely SQL-utasítások változtatják meg a táblában tárolt adatsorokat?',
    a: ['`UPDATE`', '`DELETE`', '`SELECT`', '`GRANT`'],
    m: 'A `SELECT` csak olvas. A `GRANT` jogosultságot ad egy felhasználónak, a tárolt adatsorokhoz nem nyúl.' },
  { id: 'alap-027', t: 'alap-fejl', q: 'Mi az elsődleges kulcs (primary key) egy adatbázistáblában?',
    a: ['Olyan mező (vagy mezők), amely minden rekordot egyértelműen azonosít', 'A tábla első oszlopa, bármilyen értékkel', 'A tábla eléréséhez szükséges jelszó', 'Egy másik tábla rekordjára mutató mező'],
    m: 'Értéke egyedi és nem lehet üres (NULL). A másik táblára mutató mező a külső kulcs (foreign key), ezzel kapcsolódnak a táblák.' },
  { id: 'alap-028', t: 'alap-fejl', q: 'Mit ábrázol a Gantt-diagram?',
    a: ['A projekt feladatait időtengelyen: mikor kezdődnek, meddig tartanak, és melyik melyikre épül', 'A hálózat fizikai topológiáját', 'Az adatbázistáblák közti kapcsolatokat', 'Egy program utasításainak végrehajtási sorrendjét'],
    m: 'A táblák kapcsolatait az ER-diagram, a program lépéseit a folyamatábra mutatja.' },
  { id: 'alap-029', t: 'alap-fejl', q: 'Mi a különbség a fordított (compiled) és az értelmezett (interpreted) programnyelv között?',
    a: ['A fordított nyelv programja futás előtt gépi kóddá alakul, az értelmezett nyelvét futás közben hajtja végre az értelmező', 'Az értelmezett program mindig gyorsabb', 'A fordított nyelvhez nem kell fordítóprogram', 'Nincs különbség, csak a fájlkiterjesztés más'],
    m: 'Jellemzően fordított: C, C++, Go. Jellemzően értelmezett: Python, JavaScript, PHP. A C# és a Java köztes kódra fordul, amit futtatókörnyezet hajt végre.' },
  { id: 'alap-030', t: 'alap-fejl', q: 'Melyik HTTP-állapotkód jelenti, hogy a kért oldal nem található?',
    a: ['404', '200', '301', '500'],
    m: '200: rendben, 301: végleg átköltözött (átirányítás), 403: tiltott, 404: nem található, 500: belső szerverhiba.' },

  /* ---------- Elektrotechnikai alapok ---------- */
  { id: 'alap-040', t: 'alap-elek', q: 'Egy 12 V-os tápegységre 240 Ω-os ellenállást kötünk. Mekkora áram folyik?',
    a: ['50 mA', '20 mA', '5 mA', '0,5 A'],
    m: 'Ohm törvénye: I = U / R = 12 V / 240 Ω = 0,05 A = **50 mA**.' },
  { id: 'alap-041', t: 'alap-elek', q: 'Miért kell előtét-ellenállás egy LED elé?',
    a: ['Korlátozza a LED áramát, különben a LED tönkremegy', 'Megfordítja a LED polaritását', 'Megnöveli a LED nyitófeszültségét', 'Váltakozó feszültséggé alakítja a tápot'],
    m: 'A LED nyitóirányban szinte rövidzárként viselkedik. Az ellenállás értéke: R = (U táp − U LED) / I LED. A LED-et nyitóirányba kell kötni, a hosszabb láb az anód (+).' },
  { id: 'alap-042', t: 'alap-elek', q: 'Mire kell figyelni, ha egy áramkörben multiméterrel ellenállást mérünk?',
    a: ['Az áramkör legyen feszültségmentes', 'A műszert árammérő állásba kell kapcsolni', 'A műszert a tápegységgel sorosan kell bekötni', 'Csak bekapcsolt áramkörön mér pontosan'],
    m: 'Az ellenállásmérő saját telepről mér. Feszültség alatt hamis eredményt ad, és a műszer is károsodhat. Árammérésnél sorosan, feszültségmérésnél párhuzamosan kötjük be a műszert.' },
  { id: 'alap-043', t: 'alap-elek', q: 'Mi a kondenzátor kapacitásának mértékegysége?',
    a: ['farad (F)', 'henry (H)', 'ohm (Ω)', 'coulomb (C)'],
    m: 'A henry az induktivitás, a coulomb a töltés mértékegysége. A gyakorlatban µF, nF és pF nagyságú kondenzátorok vannak. Egy felpúposodott elektrolitkondenzátor az alaplapon vagy a tápban hibára utal.' },

  /* ---------- Programozás, web, adatbázis, projekt (bővítés) ---------- */
  { id: 'alap-050', t: 'alap-fejl', q: 'Mit mutat meg a `git status` parancs?',
    a: ['Mely fájlok módosultak, melyek vannak commitra előkészítve, és melyeket nem követ a Git', 'A távoli tároló legfrissebb commitjait', 'A telepített Git verzióját', 'Az összes eddigi commit listáját'],
    m: 'A commitok listáját a `git log` mutatja. A módosított fájlt a `git add` készíti elő (stage), a `git commit` pedig elmenti a helyi tárolóba.' },
  { id: 'alap-051', t: 'alap-fejl', q: 'Mire való a Gitben egy új ág (branch)?',
    a: ['Egy változtatás a fő ágtól elkülönítve készülhet, és csak kész állapotban kerül vissza (merge)', 'A tároló biztonsági mentésére egy másik szerverre', 'A régi commitok végleges törlésére', 'Arra, hogy a tárolót csak olvasni lehessen'],
    m: 'Létrehozás és átváltás: `git switch -c uj-funkcio` (régebben `git checkout -b`). A kész ágat a `git merge` olvasztja be, GitHubon jellemzően egy pull requesten keresztül.' },
  { id: 'alap-052', t: 'alap-fejl', q: 'Mire való a `.gitignore` fájl egy Git-tárolóban?',
    a: ['Felsorolja, mely fájlokat és mappákat ne kövessen a Git (például jelszót tartalmazó beállítófájlt, naplókat)', 'A tárolóból kitiltott felhasználók listája', 'A fordításkor figyelmen kívül hagyott hibák listája', 'A törölt commitok gyűjtőhelye'],
    m: 'Ami egyszer bekerült egy nyilvános tárolóba, az az előzményekben is megmarad. Ezért a titkos kulcsokat, a `.env` fájlt és a fordítás kimenetét eleve ki kell zárni.' },
  { id: 'alap-053', t: 'alap-fejl', q: 'Melyik CSS-tulajdonság állítja be a szöveg színét?',
    a: ['`color`', '`background-color`', '`font-color`', '`text-color`'],
    m: 'A `font-color` és a `text-color` nem létező tulajdonság. A háttér színe `background-color`, a betűméret `font-size`. Példa: `p { color: #333; }`.' },
  { id: 'alap-054', t: 'alap-fejl', q: 'Mi a különbség a CSS-ben a `.menu` és a `#menu` szelektor között?',
    a: ['A `.menu` a `class="menu"` osztályú elemeket jelöli (több is lehet), a `#menu` az `id="menu"` azonosítójú elemet (oldalanként egy)', 'A `.menu` csak linkekre, a `#menu` csak képekre vonatkozik', 'A `#menu` megjegyzés, a böngésző figyelmen kívül hagyja', 'Nincs különbség, mindkettő az osztályt jelöli'],
    m: 'Az azonosítónak az oldalon belül egyedinek kell lennie, az osztály sok elemen ismétlődhet. A Bootstrap is osztályokkal dolgozik (pl. `btn btn-primary`).' },
  { id: 'alap-055', t: 'alap-fejl', q: 'Melyik HTML-szerkezet készít pontokkal jelölt (nem számozott) felsorolást?',
    a: ['`<ul>`, benne `<li>` elemekkel', '`<ol>`, benne `<li>` elemekkel', '`<list>`, benne `<item>` elemekkel', '`<table>`, benne `<tr>` elemekkel'],
    m: 'Az `ul` (unordered list) pontokkal, az `ol` (ordered list) számozva jelenik meg. A lista elemei mindkettőben `li`-k.' },
  { id: 'alap-056', t: 'alap-fejl', q: 'Melyik lekérdezés adja vissza a `diakok` tábla összes sorát név szerint ábécérendben?',
    a: ['`SELECT * FROM diakok ORDER BY nev;`', '`SELECT * FROM diakok SORT BY nev;`', '`SELECT * FROM diakok GROUP BY nev;`', '`SELECT nev FROM diakok WHERE ABC;`'],
    m: 'Az `ORDER BY` alapból növekvő sorrendbe (`ASC`) rendez, fordítva: `ORDER BY nev DESC`. A `GROUP BY` csoportosít, és összesítő függvényekkel (`COUNT`, `SUM`) együtt használják.' },
  { id: 'alap-057', t: 'alap-fejl', q: 'Mit ad vissza a `SELECT COUNT(*) FROM diakok;` lekérdezés?',
    a: ['A `diakok` tábla sorainak számát', 'A tábla oszlopainak számát', 'A tábla összes adatát', 'A legnagyobb azonosítót a táblában'],
    m: 'Feltétellel is használható: `SELECT COUNT(*) FROM diakok WHERE osztaly = \'13A\';`. További összesítő függvények: `SUM`, `AVG`, `MIN`, `MAX`.' },
  { id: 'alap-058', t: 'alap-fejl', q: 'Mi a szerepe egy reszponzív oldalon a `<meta name="viewport" content="width=device-width, initial-scale=1">` sornak?',
    a: ['A mobilböngésző a készülék valódi szélességével jeleníti meg az oldalt, nem egy lekicsinyített asztali nézettel', 'Letiltja az oldal megjelenítését mobilon', 'Megadja az oldal keresőknek szánt leírását', 'Betölti a Bootstrap CSS-fájlját'],
    m: 'E sor nélkül a telefon egy kb. 980 px széles asztali oldalt rajzol, és összezsugorítja, így a media query-k sem a valódi képernyőméretre reagálnak. A keresőknek szóló leírás a `<meta name="description">`.' },
  { id: 'alap-059', t: 'alap-fejl', q: 'Mi a kritikus út egy projekt ütemtervében?',
    a: ['Azoknak az egymásra épülő feladatoknak a sora, amelyek bármelyikének csúszása a teljes projektet késlelteti', 'A projekt legdrágább feladata', 'A projektvezető által jóváhagyott feladatok listája', 'Az a feladat, amelyet elsőként kell elkezdeni'],
    m: 'A kritikus úton lévő feladatoknak nincs tartalékidejük. A többi feladat valamennyit csúszhat anélkül, hogy a határidő veszélybe kerülne. A Gantt-diagramon általában kiemelt színnel jelölik.' },
  { id: 'alap-060', t: 'alap-fejl', q: 'Mi a mérföldkő (milestone) egy projekt ütemtervében?',
    a: ['Fontos ellenőrzési pont nulla időtartammal, például „a szerver üzemkész”', 'A projekt leghosszabb feladata', 'A projekt teljes költségvetése', 'Egy feladat, amelyet szükség esetén ki lehet hagyni'],
    m: 'A Gantt-diagramon jellemzően rombusz jelöli. A mérföldkövek segítenek ellenőrizni, hogy a projekt tartja-e az ütemtervet.' },

  /* ---------- Elektrotechnikai alapok (bővítés) ---------- */
  { id: 'alap-061', t: 'alap-elek', q: 'Egy 230 V-os hálózatról működő készülék 2 A áramot vesz fel. Mekkora a teljesítménye (ohmos terhelést feltételezve)?',
    a: ['460 W', '115 W', '232 W', '920 W'],
    m: 'P = U · I = 230 V · 2 A = **460 W**. Egy szünetmentes tápegység (UPS) méretezésénél ezért kell összeadni a rákötött eszközök teljesítményét.' },
  { id: 'alap-062', t: 'alap-elek', q: 'Egy ellenálláson 5 V feszültség esik, és 20 mA áram folyik át rajta. Mekkora az ellenállása?',
    a: ['250 Ω', '100 Ω', '4 Ω', '2,5 kΩ'],
    m: 'R = U / I = 5 V / 0,02 A = **250 Ω**. Mindig alapmértékegységre (V, A) váltva számolj: 20 mA = 0,02 A.' },
  { id: 'alap-063', t: 'alap-elek', q: 'Mit mér a multiméter „V~” (ACV) állásban?',
    a: ['Váltakozó feszültséget', 'Egyenfeszültséget', 'Áramerősséget', 'Ellenállást'],
    m: 'Az egyenfeszültség állása a „V=” vagy DCV, ezzel mérhető például egy elem vagy a számítógép-tápegység kimenete. A hálózati 230 V váltakozó feszültség.' },
  { id: 'alap-064', t: 'alap-elek', q: 'Mit tárol a kondenzátor?',
    a: ['Elektromos töltést, vagyis energiát elektromos térben', 'Energiát mágneses térben', 'Kémiai energiát, mint egy akkumulátor', 'Hőenergiát, mint egy hűtőborda'],
    m: 'Mágneses térben a tekercs tárol energiát, kémiai formában az akkumulátor. A nagy kondenzátorok kikapcsolás után is töltve maradhatnak, ezért a tápegységet nem szabad szétszedni.' },
  { id: 'alap-065', t: 'alap-elek', q: 'Mi a dióda legfontosabb tulajdonsága?',
    a: ['Az áramot csak az egyik irányba (nyitóirányban) vezeti', 'Mindkét irányba egyformán vezet', 'Felerősíti a jelet', 'Energiát tárol, mint egy akkumulátor'],
    m: 'Ezért használják egyenirányításra: a tápegységben így lesz a váltakozó áramból egyenáram. A LED is dióda, amely nyitóirányban fényt bocsát ki. Erősíteni a tranzisztor tud.' },
  { id: 'alap-066', t: 'alap-elek', q: 'Mi a biztosíték (olvadóbiztosító) feladata?',
    a: ['Túl nagy áramnál megszakítja az áramkört, így megelőzi a vezetékek túlmelegedését és a tüzet', 'Állandó szinten tartja a feszültséget', 'Áramszünetkor átveszi az ellátást', 'Kiszűri a hálózati zajt'],
    m: 'Az olvadóbiztosító egyszer használatos, a kismegszakító visszakapcsolható. Áramszünetkor a UPS segít, zavarszűrésre a túlfeszültség-védős elosztó való.' },
  { id: 'alap-067', t: 'alap-elek', q: 'Mi a védőföldelés célja egy számítógép fémházán?',
    a: ['Ha hiba miatt feszültség kerül a házra, az áram a földbe folyik, és lekapcsol a védelem, így a ház érintése nem veszélyes', 'Növeli a számítógép teljesítményét', 'Csökkenti a ventilátorok zaját', 'Erősíti a Wi-Fi jelét'],
    m: 'A háromeres tápkábel zöld-sárga ere a védőföld. Az áram-védőkapcsoló (FI-relé) a földbe elfolyó áramot érzékeli, és lekapcsolja az áramkört.' },

  /* ---------- Számrendszerek, adatmennyiség ---------- */
  { id: 'alap-068', t: 'alap-szam', q: 'Hány bitnek felel meg pontosan egy hexadecimális számjegy?',
    a: ['4', '2', '8', '16'],
    m: '16 = 2⁴, ezért egy hexa számjegy (0–F) pontosan 4 bit, egy bájt pedig két hexa számjegy (pl. 1111 1111 = FF). Egy oktális számjegy 3 bitnek felel meg.' },
  { id: 'alap-069', t: 'alap-szam', q: 'Az internetszolgáltató 100 Mb/s letöltési sebességet ígér. Elméletileg legfeljebb hány megabájt jön le másodpercenként?',
    a: ['12,5 MB', '100 MB', '800 MB', '1 MB'],
    m: 'A kis b a bit, a nagy B a bájt, és 1 bájt = 8 bit: 100 Mb/s ÷ 8 = **12,5 MB/s**. A valóságban a protokollok többletadata miatt ennél valamivel kevesebb.' },
  { id: 'alap-070', t: 'alap-szam', q: 'Melyik karakterkódolás tudja egyszerre a magyar ékezetes betűket, a cirill betűket és az emojikat is?',
    a: ['UTF-8 (Unicode)', 'ASCII', 'ISO-8859-2 (Latin-2)', 'Windows-1250'],
    m: 'Az ASCII 7 bites, ékezetek nélkül. A Latin-2 és a Windows-1250 egy bájton csak a közép-európai betűket fedi le. Az UTF-8 változó hosszúságú (1–4 bájt), a mai weboldalak túlnyomó többsége ezt használja.' },
  { id: 'alap-071', t: 'alap-szam', q: 'Milyen színt ad a weboldalon a `#FF0000` színkód?',
    a: ['Tiszta vöröset', 'Tiszta zöldet', 'Fehéret', 'Feketét'],
    m: 'A kód három bájt: vörös, zöld és kék (RGB), mindegyik 00–FF, azaz 0–255. Az FF0000-ban a vörös a maximumon van, a másik kettő 0. A `#FFFFFF` fehér, a `#000000` fekete, a `#00FF00` zöld.' },
  { id: 'alap-072', t: 'alap-szam', q: 'Miről látszik azonnal, hogy egy bináris szám páros?',
    a: ['Az utolsó (legkisebb helyi értékű) bitje 0', 'Az első bitje 1', 'Páros számú 1-es van benne', 'Pontosan 8 bitből áll'],
    m: 'Az utolsó bit helyi értéke 2⁰ = 1, az összes többié páros szám. Például 1010₂ = 10, páros; 1011₂ = 11, páratlan.' },
  { id: 'alap-073', t: 'alap-szam', q: 'Hány bites a MAC-cím, és hány hexadecimális számjeggyel írják le?',
    a: ['48 bit, 12 hexadecimális számjegy', '32 bit, 8 hexadecimális számjegy', '64 bit, 16 hexadecimális számjegy', '128 bit, 32 hexadecimális számjegy'],
    m: 'Például `00:1A:2B:3C:4D:5E`: 6 bájt, bájtonként 2 hexa számjegy. Az első 3 bájt a gyártó azonosítója (OUI). Az IPv4-cím 32, az IPv6-cím 128 bites.' },

  /* ---------- Csatlakozók, kábelezés ---------- */
  { id: 'alap-074', t: 'alap-kabel', q: 'Miben különbözik a T568A és a T568B bekötési szabvány?',
    a: ['A narancs és a zöld érpár helye fel van cserélve', 'A T568B csak optikai kábelhez való', 'A T568A-ban csak 4 ér van bekötve', 'A T568B árnyékolt, a T568A árnyékolatlan kábelhez készült'],
    m: 'T568B: narancsfehér, narancs, zöldfehér, kék, kékfehér, zöld, barnafehér, barna. A T568A-ban a narancs és a zöld pár helyet cserél. Ha a kábel két vége azonos szabvány szerint készül, egyenes kábel lesz, ha különböző szerint, keresztkábel.' },
  { id: 'alap-075', t: 'alap-kabel', q: 'A hagyományos szabály szerint melyik kapcsolathoz kell keresztkábel (crossover)?',
    a: ['Két számítógép közvetlen összekötéséhez', 'Számítógép és switch között', 'Router és switch között', 'Számítógép és fali aljzat között'],
    m: 'Azonos szerepű eszközök (PC–PC, switch–switch, PC–router) közé kereszt-, különbözők (PC–switch, router–switch) közé egyenes kábel kell. A mai eszközök többsége támogatja az Auto-MDIX-et, és magától átáll, de a vizsgákon a szabályt kérdezik.' },
  { id: 'alap-076', t: 'alap-kabel', q: 'Mi az SFP modul?',
    a: ['Cserélhető adó-vevő modul, amellyel egy switch vagy router portja optikai (vagy réz) kábelhez illeszthető', 'RAID-vezérlő bővítőkártya', 'A tápegység túlfeszültség-védelme', 'Vezeték nélküli hozzáférési pont'],
    m: 'Az SFP (Small Form-factor Pluggable) működés közben is cserélhető. A modul típusa szabja meg a közeget és a távolságot (például többmódusú szál rövid, egymódusú hosszú távra). Gyorsabb változatai az SFP+ (10 Gbit/s) és a QSFP.' },
  { id: 'alap-077', t: 'alap-kabel', q: 'Hány érpár van egy szabványos Cat5e vagy Cat6 UTP kábelben?',
    a: ['4 (8 ér)', '2 (4 ér)', '1 (2 ér)', '8 (16 ér)'],
    m: 'A 100 Mbit/s-os Ethernet csak 2 érpárt használ, a gigabites (1000BASE-T) mind a 4-et. Ezért egy hibásan krimpelt kábelen a kapcsolat gyakran 100 Mbit/s-ra esik vissza.' },
  { id: 'alap-078', t: 'alap-kabel', q: 'Mi a különbség az UTP és az árnyékolt (STP, F/UTP, S/FTP) csavart érpáras kábel között?',
    a: ['Az UTP árnyékolatlan, az árnyékolt kábelben fémfólia vagy fonat védi az érpárokat a zavaroktól', 'Az UTP optikai, az STP réz', 'Az UTP csak telefonhoz, az STP csak hálózathoz való', 'Az STP-ben nincsenek megcsavarva az erek'],
    m: 'Árnyékolt kábel erősen zavart (pl. ipari) környezetbe kell, és csak akkor ér valamit, ha az árnyékolás földelve van. Vigyázz: a kábelezésben az STP a Shielded Twisted Pair, a kapcsolásnál viszont a Spanning Tree Protocol rövidítése.' },
  { id: 'alap-079', t: 'alap-kabel', q: 'Mi a patch panel szerepe a rendezőszekrényben?',
    a: ['Ezen végződnek a falban futó kábelek, és rövid patch kábelekkel köthetők át a switch portjaira', 'Ez osztja el az áramot a szekrény eszközei között', 'Ez hűti a szekrényben lévő switcheket', 'Ez erősíti fel a hálózati jelet a hosszú kábeleken'],
    m: 'A fix kábelezés így nem mozdul, az átkötés csak a rövid patch kábeleken történik. Ettől rendezett és jól dokumentálható a szekrény, egy hibás port pedig gyorsan megtalálható.' },

  /* ---------- Operációs rendszerek ---------- */
  { id: 'alap-080', t: 'alap-os', q: 'Mi a különbség a növekményes (incremental) és a különbözeti (differential) mentés között?',
    a: ['A növekményes a legutóbbi bármilyen mentés óta, a különbözeti a legutóbbi teljes mentés óta változott fájlokat menti', 'A növekményes mindig mindent ment, a különbözeti csak a rendszerfájlokat', 'A különbözeti mentésből teljes mentés nélkül is visszaállítható minden', 'A kettő ugyanaz, csak a gyártók másként nevezik'],
    m: 'Visszaállításhoz növekményesnél a teljes mentés és az összes azóta készült növekményes kell, különbözetinél csak a teljes és az utolsó különbözeti. A növekményes kisebb és gyorsabban készül, a különbözeti gyorsabban állítható vissza.' },
  { id: 'alap-081', t: 'alap-os', q: 'Melyik Windows-parancs listázza ki a parancssorban a futó folyamatokat?',
    a: ['`tasklist`', '`ps aux`', '`taskmgr /list`', '`netstat`'],
    m: 'Folyamat leállítása: `taskkill /PID 1234` vagy `taskkill /IM notepad.exe`. Linuxon a `ps aux` és a `kill` a megfelelője. A `netstat` a hálózati kapcsolatokat mutatja.' },
  { id: 'alap-082', t: 'alap-os', q: 'Mit ment el a Windows rendszer-visszaállítási pontja?',
    a: ['A rendszerfájlok, a beállításjegyzék (registry) és a telepített programok állapotát, a személyes fájlokat nem', 'A felhasználók összes személyes fájlját', 'A teljes lemezt bitről bitre', 'Csak a böngésző könyvjelzőit'],
    m: 'Egy rosszul sikerült driver- vagy programtelepítés után vissza lehet vele állni. Mentésnek nem elég: a dokumentumokat külön (Fájlelőzmények, külső lemez, felhő) kell menteni.' },

  /* ---------- Hardver ---------- */
  { id: 'alap-083', t: 'alap-hw', q: 'Mi a különbség az M.2 csatlakozós SATA és NVMe SSD között?',
    a: ['Az NVMe a PCI Express buszon kommunikál, ezért többszörösen gyorsabb; az M.2 SATA olyan gyors, mint egy hagyományos SATA SSD', 'Az NVMe merevlemez, a SATA SSD', 'Csak a méretük különbözik, a sebességük azonos', 'Az M.2 SATA a gyorsabb, mert közvetlenül a processzorhoz csatlakozik'],
    m: 'A SATA III elméleti határa kb. 600 MB/s, egy PCIe 4.0 ×4-es NVMe SSD 7000 MB/s körül is tud. Vásárlás előtt meg kell nézni, hogy az alaplap M.2 foglalata melyiket támogatja.' },
  { id: 'alap-084', t: 'alap-hw', q: 'Melyik bővítőbuszon csatlakozik ma a videókártya az alaplaphoz?',
    a: ['PCI Express (×16-os foglalat)', 'AGP', 'SATA', 'ISA'],
    m: 'Az AGP és az ISA régi, ma már nem használt busz, a SATA a háttértárakhoz való. A PCIe sávokból (lane) áll: a ×16-os foglalat 16 sávot ad, egy hálózati kártyának ×1 vagy ×4 is elég.' },

  /* =====================================================================
   * II. HÁLÓZATOK
   * ===================================================================== */

  /* ---------- Kapcsolás, VLAN, STP, EtherChannel ---------- */
  { id: 'halo-200', t: 'halo-sw', q: 'Mit csinál a `spanning-tree portfast` parancs egy hozzáférési porton?',
    a: ['A port bekapcsoláskor azonnal továbbító állapotba lép, kihagyva a figyelő és tanuló állapotot', 'Letiltja a portot, ha BPDU érkezik rá', 'Megnöveli a port fizikai sebességét', 'Trönkké alakítja a portot'],
    m: 'Csak végponti eszköz (PC, nyomtató) felé szabad használni. Mellé a BPDU Guard való: ha mégis kapcsoló kerül a portra, letiltja azt, így nem alakulhat ki hurok.' },
  { id: 'halo-201', t: 'halo-sw', q: 'Mi történik egy BPDU Guarddal védett porton, ha BPDU érkezik rá?',
    a: ['A port err-disabled (hiba miatt letiltott) állapotba kerül', 'A port gyökérport lesz', 'A kapcsoló gyökérhíd lesz', 'A port trönk üzemmódba vált'],
    m: 'A BPDU azt jelzi, hogy kapcsoló került a hozzáférési portra. A port kézzel (`shutdown`, majd `no shutdown`) vagy errdisable recovery beállítással éleszthető újra.' },
  { id: 'halo-202', t: 'halo-sw', jo: 2, q: 'Mely protokollokkal alakítható ki dinamikusan EtherChannel?',
    a: ['LACP (IEEE 802.3ad)', 'PAgP (Cisco-saját)', 'VTP', 'HSRP'],
    m: 'Az LACP módjai active és passive, a PAgP-é desirable és auto. Mindkét oldalon ugyanazt a protokollt kell használni, és a portok sebessége, duplexe és VLAN-beállítása is egyezzen.' },
  { id: 'halo-203', t: 'halo-sw', q: 'Melyik LACP-módpárossal NEM jön létre EtherChannel?',
    a: ['passive – passive', 'active – active', 'active – passive', 'on – on (mindkét oldalon kézi bekapcsolás)'],
    m: 'Két passive oldal csak várja a másik kezdeményezését, így egyik sem indít tárgyalást. Ugyanígy a PAgP-ben két auto oldal sem hoz létre csatornát. Az on mód tárgyalás nélkül, kézzel kapcsolja össze a portokat.' },
  { id: 'halo-204', t: 'halo-sw', q: 'Mi a natív VLAN egy 802.1Q trönkön?',
    a: ['Az a VLAN, amelynek kereteit a trönk címke nélkül továbbítja', 'A felügyeleti VLAN, amelyen a kapcsoló IP-címe van', 'A legnagyobb azonosítójú VLAN', 'A hangforgalom (IP-telefonok) VLAN-ja'],
    m: 'Alapértelmezés szerint a VLAN 1. A trönk két végén egyeznie kell, biztonsági okból érdemes egy nem használt VLAN-ra állítani.' },
  { id: 'halo-205', t: 'halo-sw', q: 'Hogyan nevezik azt a megoldást, amikor egy router egyetlen fizikai interfészén, alinterfészekkel irányít forgalmat a VLAN-ok között?',
    a: ['Router-on-a-stick', 'Port mirroring (SPAN)', 'EtherChannel', 'Proxy ARP'],
    m: 'Minden VLAN-hoz egy alinterfész tartozik `encapsulation dot1Q <vlan>` paranccsal, a kapcsoló felőli port pedig trönk. A másik megoldás a 3. rétegbeli kapcsoló SVI-kkel (`interface vlan 10`).' },

  /* ---------- ACL, port-security ---------- */
  { id: 'halo-210', t: 'halo-bizt', q: 'Mi a port-security alapértelmezett megsértési módja (violation mode) Cisco kapcsolón?',
    a: ['shutdown: a port err-disabled állapotba kerül', 'protect: eldobja az idegen kereteket, naplózás nélkül', 'restrict: eldobja és naplózza az idegen kereteket', 'a port átvált trönk módba'],
    m: 'A protect csendben eldob, a restrict eldob, és számlálót meg syslog-üzenetet is küld, a shutdown (az alapértelmezés) letiltja a portot. A MAC-cím megtanulható dinamikusan vagy `sticky` módon is.' },
  { id: 'halo-211', t: 'halo-bizt', q: 'Mit jelent a 0.0.0.255 wildcard maszk egy ACL-ben?',
    a: ['Az első három oktettnek egyeznie kell, az utolsó bármi lehet', 'Csak az utolsó oktettnek kell egyeznie', 'Egyetlen hosztot jelöl', 'Minden címet jelöl'],
    m: 'A wildcard maszkban a 0 bit azt jelenti, hogy az a bit egyezzen, az 1 bit azt, hogy mindegy. Tehát egy /24-es hálózatot jelöl. Rövidítések: `host` = 0.0.0.0, `any` = 255.255.255.255.' },
  { id: 'halo-212', t: 'halo-bizt', q: 'Hová érdemes elhelyezni egy kiterjesztett (extended) ACL-t?',
    a: ['A forgalom forrásához minél közelebb', 'A célhoz minél közelebb', 'Mindig a WAN-interfész kimenő irányába', 'Mindegy, a helyének nincs jelentősége'],
    m: 'A kiterjesztett ACL forrást, célt, protokollt és portot is vizsgál, így a nem kívánt forgalmat már az elején eldobhatja. A standard ACL csak a forráscímet nézi, ezért azt a célhoz közel tesszük.' },
  { id: 'halo-213', t: 'halo-bizt', q: 'Mi történik azzal a csomaggal, amelyre egy ACL egyik sora sem illeszkedik?',
    a: ['Eldobódik, mert minden ACL végén ott egy kimondatlan „deny any”', 'Továbbítódik', 'A router visszaküldi a feladónak', 'Naplózódik, majd továbbítódik'],
    m: 'Ezért egy csak tiltásokból álló listához kell legalább egy `permit` sor, különben minden forgalom elakad.' },
  { id: 'halo-214', t: 'halo-bizt', q: 'Melyik számtartomány tartozik a számozott standard IPv4 ACL-ekhez?',
    a: ['1–99 (és 1300–1999)', '100–199 (és 2000–2699)', '200–299', '1000–1099'],
    m: 'A 100–199 és a 2000–2699 a kiterjesztett ACL-eké. Nevesített ACL-lel (`ip access-list standard NEV`) a számot el is lehet hagyni.' },

  /* ---------- DHCP, DNS, NAT ---------- */
  { id: 'halo-220', t: 'halo-szolg', q: 'Melyik paranccsal kapcsolható be a PAT (NAT overload), ha a belső hálózatot az 1-es ACL írja le, és a külső interfész a G0/1?',
    a: ['`ip nat inside source list 1 interface g0/1 overload`', '`ip nat outside source list 1 interface g0/1`', '`ip nat inside source static 1 g0/1`', '`ip nat pool 1 g0/1 overload`'],
    m: 'Ezen kívül a belső interfészen `ip nat inside`, a külsőn `ip nat outside` kell. Ellenőrzés: `show ip nat translations`.' },
  { id: 'halo-221', t: 'halo-szolg', q: 'Mire való a statikus NAT?',
    a: ['Egy belső címet állandóan ugyanarra a nyilvános címre fordít, így egy belső szerver kívülről is elérhető', 'Sok belső címet egyetlen nyilvános címre fordít, portszámok alapján', 'IP-címet oszt a klienseknek', 'Titkosítja a két telephely közti forgalmat'],
    m: 'A második a PAT (overload). Egyetlen port továbbítására a statikus NAT portos változata (port forwarding) is használható.' },

  /* ---------- Redundancia, WAN, VPN ---------- */
  { id: 'halo-230', t: 'halo-red', q: 'Mi az FHRP-protokollok (például a HSRP) feladata?',
    a: ['Az alapértelmezett átjáró redundanciája: egy virtuális IP-címet több router szolgál ki', 'Útvonalak cseréje autonóm rendszerek között', 'A hurkok megszüntetése kapcsolt hálózatban', 'IP-címek automatikus kiosztása'],
    m: 'A kliensek a virtuális címet kapják átjárónak. Ha az aktív router kiesik, a készenléti veszi át. HSRP: Cisco-saját, VRRP: szabványos, GLBP: terhelést is eloszt.' },
  { id: 'halo-231', t: 'halo-red', q: 'Két router egyszerre indul, és a HSRP-prioritásuk egyenlő (az alapértelmezett 100). Melyik lesz az aktív?',
    a: ['Amelyiknek nagyobb az interfész IP-címe', 'Amelyiknek kisebb az interfész IP-címe', 'Mindkettő aktív lesz', 'Egyik sem, amíg kézzel ki nem jelöljük'],
    m: 'Először a prioritás dönt (nagyobb nyer), egyenlőségnél a nagyobb IP-cím. A `standby <csoport> preempt` nélkül egy már aktív router akkor sem adja át a szerepet, ha nagyobb prioritású társ jelenik meg.' },
  { id: 'halo-232', t: 'halo-red', q: 'Mi jellemző a GRE-alagútra?',
    a: ['Más protokollok csomagjait IP-csomagba ágyazza, de önmagában nem titkosít', 'Mindig AES-sel titkosít', 'Csak IPv6-forgalmat tud vinni', 'Második rétegbeli hurokmegelőző protokoll'],
    m: 'A GRE-n multicast és így dinamikus forgalomirányító protokoll (például OSPF) is átmegy. Titkosításhoz IPsec-kel együtt használják (GRE over IPsec).' },
  { id: 'halo-233', t: 'halo-red', q: 'Egy munkatárs otthonról, a saját laptopjáról szeretné biztonságosan elérni a cég belső hálózatát. Melyik megoldás való erre?',
    a: ['Távoli elérésű (remote access) VPN-kliens', 'Site-to-site VPN a két telephely routere között', 'Statikus NAT a laptop címére', 'Port-security a cég kapcsolóján'],
    m: 'A remote access VPN egyes felhasználókat csatlakoztat (kliensprogrammal vagy böngészőből). A site-to-site VPN két hálózatot köt össze a határrouterek vagy tűzfalak között, a gépeken nem kell hozzá semmi.' },
  { id: 'halo-234', t: 'halo-red', q: 'Hol használják jellemzően a PPPoE-t?',
    a: ['DSL-alapú internet-előfizetésnél az ügyfél hitelesítésére és a kapcsolat felépítésére', 'A Wi-Fi titkosítására', 'VLAN-ok összekapcsolására', 'E-mailek továbbítására'],
    m: 'A PPPoE Ethernet-kereteken viszi a PPP-t, amely felhasználónévvel és jelszóval (PAP vagy CHAP) azonosít. Az MTU emiatt 1492 bájt.' },

  /* ---------- Hálózatfelügyelet ---------- */
  { id: 'halo-240', t: 'halo-men', q: 'Mi a különbség a CDP és az LLDP között?',
    a: ['A CDP Cisco-saját, az LLDP szabványos (IEEE 802.1AB), de mindkettő a közvetlen szomszédokat fedezi fel', 'A CDP útvonalakat cserél, az LLDP címeket oszt', 'A CDP titkosít, az LLDP nem', 'Az LLDP csak vezeték nélküli hálózatban működik'],
    m: 'Mindkettő 2. rétegbeli, és megmutatja a szomszéd nevét, típusát, portját és címét (`show cdp neighbors`, `show lldp neighbors`). A külső felé néző portokon biztonsági okból érdemes kikapcsolni.' },
  { id: 'halo-241', t: 'halo-men', q: 'Melyik a legsúlyosabb syslog-szint?',
    a: ['0 – emergencies', '7 – debugging', '4 – warnings', '5 – notifications'],
    m: 'A szintek 0-tól 7-ig: emergencies, alerts, critical, errors, warnings, notifications, informational, debugging. A kisebb szám a súlyosabb. A `logging trap 4` a 0–4. szintet küldi a syslog-szerverre.' },
  { id: 'halo-242', t: 'halo-men', q: 'Miért ajánlott az SNMPv3 a korábbi verziók helyett?',
    a: ['Felhasználónkénti hitelesítést és titkosítást is tud', 'Gyorsabb, mert TCP-t használ', 'Nem kell hozzá se közösségi név, se jelszó', 'Csak IPv6-on működik'],
    m: 'A v1 és a v2c csak nyílt szövegű közösségi nevet (community string) ismer. Az SNMP UDP-t használ: a lekérdezés a 161-es, a trap a 162-es portra megy.' },
  { id: 'halo-243', t: 'halo-men', q: 'Miért fontos, hogy a hálózati eszközök NTP-vel állítsák az órájukat?',
    a: ['Így a naplók időbélyegei összevethetők, és a tanúsítványok érvényessége is helyesen ellenőrizhető', 'Az NTP gyorsítja a forgalomirányítást', 'Az NTP osztja ki az IP-címeket', 'Nélküle nem működik a PoE'],
    m: 'Hibakeresésnél több eszköz naplóját kell egymás mellé tenni, ehhez egyező óra kell. Beállítás Cisco-eszközön: `ntp server <cím>`.' },

  /* ---------- Forgalomirányítás ---------- */
  { id: 'halo-250', t: 'halo-rout', q: 'Melyik parancs kell ahhoz, hogy egy Cisco router IPv6-csomagokat továbbítson az interfészei között?',
    a: ['`ipv6 unicast-routing`', '`ip routing`', '`ipv6 enable`', '`ipv6 address autoconfig`'],
    m: 'Az `ipv6 enable` csak link-local címet ad az interfésznek. Az IPv4-továbbítás (`ip routing`) a routereken alapból be van kapcsolva, a 3. rétegbeli kapcsolókon nem.' },
  { id: 'halo-251', t: 'halo-rout', q: 'Mi a szerepe az OSPF-ben a kijelölt routernek (DR) egy Ethernet-szegmensen?',
    a: ['Csökkenti a szomszédságok és a frissítések számát: a többi router csak vele és a BDR-rel cserél útvonal-információt', 'Ő a kliensek alapértelmezett átjárója', 'Ő osztja ki az IP-címeket', 'Ő számolja ki minden router útválasztó tábláját'],
    m: 'Választás: a nagyobb interfész-prioritás nyer (0 = soha nem lesz DR), egyenlőségnél a nagyobb router ID. Pont-pont kapcsolaton nincs DR-választás.' },
  { id: 'halo-252', t: 'halo-rout', q: 'Hogyan választja ki az OSPF a router ID-t, ha nincs kézzel megadva?',
    a: ['A legnagyobb loopback-címet, ennek híján a legnagyobb aktív fizikai interfészcímet', 'A legkisebb fizikai interfészcímet', 'Véletlenszerűen', 'A router MAC-címéből képzi'],
    m: 'Kézzel: `router-id 1.1.1.1` az OSPF-folyamatban. Változtatás után `clear ip ospf process` kell, hogy érvénybe lépjen.' },

  /* ---------- Címzés ---------- */
  { id: 'halo-260', t: 'halo-cim', q: 'Melyik IPv6-címtípus felel meg az IPv4 nyilvános címeinek?',
    a: ['Globális egyedi cím (2000::/3)', 'Link-local cím (fe80::/10)', 'Egyedi helyi cím (fc00::/7)', 'Többes küldésű cím (ff00::/8)'],
    m: 'A globális egyedi címek az interneten is irányíthatók. A link-local csak a helyi szegmensen érvényes, az egyedi helyi (ULA) a privát IPv4-címek megfelelője.' },
  { id: 'halo-261', t: 'halo-cim', q: 'Mi a SLAAC?',
    a: ['Állapot nélküli automatikus címkonfiguráció: a kliens a router hirdetéséből (RA) kapott előtagból maga képzi a címét', 'Egy IPv4-es DHCP-változat', 'A címfordítás IPv6-os neve', 'Az IPv6 hibajelző protokollja'],
    m: 'A cím interfészazonosító része EUI-64-gyel vagy véletlenszerűen keletkezik. Az állapotteljes DHCPv6 ezzel szemben a szerveren tartja nyilván a kiosztott címeket. A hibajelző protokoll az ICMPv6.' },

  /* ---------- Vezeték nélküli hálózat ---------- */
  { id: 'halo-270', t: 'halo-wifi', q: 'Melyik a legerősebb, ma ajánlott Wi-Fi-biztonsági szabvány?',
    a: ['WPA3', 'WPA2 TKIP-pel', 'WEP', 'Nyílt hálózat MAC-szűréssel'],
    m: 'A WEP és a TKIP percek alatt feltörhető, a MAC-szűrés pedig címhamisítással megkerülhető. A WPA2-AES még elfogadható, de a WPA3 a jobb választás.' },
  { id: 'halo-271', t: 'halo-wifi', q: 'Miben különbözik a WPA2-Personal és a WPA2-Enterprise?',
    a: ['A Personal közös jelszót (PSK) használ, az Enterprise felhasználónként hitelesít RADIUS-szerverrel (802.1X)', 'Az Enterprise gyorsabb, mert nem titkosít', 'A Personal csak 5 GHz-en működik', 'Nincs különbség, csak a termék neve más'],
    m: 'Az Enterprise módban egy kilépő dolgozó fiókja egyszerűen letiltható. Közös jelszónál ilyenkor mindenkinél cserélni kellene a jelszót.' },
  { id: 'halo-272', t: 'halo-wifi', q: 'Melyik frekvenciasávban működik a 802.11ac (Wi-Fi 5)?',
    a: ['5 GHz', '2,4 GHz', '900 MHz', '60 GHz'],
    m: 'A 802.11n (Wi-Fi 4) és a 802.11ax (Wi-Fi 6) 2,4 és 5 GHz-en is működik, a Wi-Fi 6E a 6 GHz-es sávot is használja. A 2,4 GHz messzebb ér, az 5 GHz gyorsabb, és kevésbé zsúfolt.' },

  /* =====================================================================
   * III. HÁLÓZATI OPERÁCIÓS RENDSZEREK
   * ===================================================================== */

  /* ---------- Windows Server és szerepkörök ---------- */
  { id: 'nos-001', t: 'nos-win', q: 'Mi a Server Core telepítési mód?',
    a: ['Grafikus asztal nélküli Windows Server, amely parancssorból, PowerShell-lel vagy távolról kezelhető', 'Olyan változat, amely csak tartományvezérlő lehet', 'Linux-kernelre épülő Windows Server', 'A Windows Server ingyenes próbaváltozata'],
    m: 'Kisebb a támadási felülete, kevesebb frissítés kell rá, és kevesebb erőforrást használ. Az alapbeállítások menüje az `sconfig`.' },
  { id: 'nos-002', t: 'nos-win', q: 'Melyik Windows Server-szerepkör szolgál ki weboldalakat?',
    a: ['IIS (Internet Information Services)', 'WSUS', 'WDS', 'AD CS'],
    m: 'A WSUS frissítéseket terjeszt, a WDS hálózaton keresztül telepít operációs rendszert, az AD CS tanúsítványokat ad ki.' },
  { id: 'nos-003', t: 'nos-win', q: 'Mire való a WSUS?',
    a: ['A Windows-frissítések központi letöltésére, jóváhagyására és a hálózat gépeire való terjesztésére', 'Operációs rendszerek hálózati (PXE) telepítésére', 'A felhasználói fiókok kezelésére', 'Távoli asztali kapcsolatok kiszolgálására'],
    m: 'A gépek nem egyenként töltik le a frissítéseket az internetről, a rendszergazda pedig eldöntheti, mi települjön. A klienseket csoportházirenddel lehet a WSUS-szerverre irányítani.' },
  { id: 'nos-004', t: 'nos-win', q: 'Melyik szolgáltatással telepíthető Windows a gépekre hálózaton keresztül, PXE-indítással?',
    a: ['WDS (Windows Deployment Services)', 'WSUS', 'IIS', 'DFS'],
    m: 'A kliens a hálózati kártyáról indul, és DHCP-n keresztül találja meg a WDS-szervert, ahonnan letölti a telepítő lemezképet.' },
  { id: 'nos-005', t: 'nos-win', q: 'Melyik parancs ellenőrzi és javítja a sérült Windows-rendszerfájlokat?',
    a: ['`sfc /scannow`', '`chkdsk /f`', '`ipconfig /flushdns`', '`gpupdate /force`'],
    m: 'A `chkdsk` a fájlrendszer hibáit javítja. Ha az `sfc` nem boldogul, a `DISM /Online /Cleanup-Image /RestoreHealth` a javításhoz használt komponenstárat állítja helyre.' },
  { id: 'nos-006', t: 'nos-win', q: 'Mire való a BitLocker?',
    a: ['A teljes meghajtó titkosítására, hogy egy ellopott lemezről se lehessen adatot olvasni', 'Fájlok tömörítésére', 'Kártevők keresésére', 'A lemez töredezettségmentesítésére'],
    m: 'A kulcsot jellemzően a TPM-chip őrzi. A helyreállítási kulcsot el kell menteni (például az AD-be vagy a Microsoft-fiókba), különben hardvercsere után elveszhet az adat.' },
  { id: 'nos-007', t: 'nos-win', q: 'Melyik porton fogadja alapértelmezés szerint a kapcsolatot a Távoli asztal (RDP)?',
    a: ['3389', '22', '445', '161'],
    m: 'A 22 az SSH, a 445 az SMB (fájlmegosztás), a 161 az SNMP portja. Az RDP-t közvetlenül az internet felé nem szabad kinyitni, inkább VPN mögül vagy RD Gateway-en keresztül érdemes elérni.' },
  { id: 'nos-008', t: 'nos-win', jo: 2, q: 'Mely állítások igazak az NTFS- és a megosztási jogosultságokra?',
    a: ['Ha valaki hálózaton át ér el egy megosztott mappát, a két jogosultság közül a szigorúbb érvényesül', 'Helyben bejelentkezve csak az NTFS-jogosultság számít', 'Hálózaton át mindig a megosztási jogosultság az erősebb', 'A kifejezett megtagadás (Deny) sosem írja felül az engedélyt'],
    m: 'Bevett gyakorlat a megosztáson tág jogot adni, és az NTFS-jogokkal szabályozni. Az ugyanazon a szinten kifejezetten megadott Deny felülírja az Allow-t.' },
  { id: 'nos-009', t: 'nos-win', q: 'Mit jelent egy megosztás nevének végén a `$` jel (például `Titkos$`)?',
    a: ['Rejtett megosztás: nem látszik a hálózati tallózásban, de a pontos névvel elérhető', 'Csak olvasható megosztás', 'Titkosított megosztás', 'Csak rendszergazda nyithatja meg'],
    m: 'A rejtett megosztás nem jelent védelmet, a hozzáférést jogosultságokkal kell szabályozni. A rendszer automatikus, adminisztratív megosztásai is ilyenek: `C$`, `ADMIN$`.' },
  { id: 'nos-010', t: 'nos-win', q: 'Mi jellemző a tartományra (domain) a munkacsoporttal (workgroup) szemben?',
    a: ['A fiókok és a házirendek központilag, a tartományvezérlőn vannak', 'Minden gép a saját helyi fiókjaival dolgozik', 'Legfeljebb 20 gép lehet benne', 'Nincs szükség hozzá DNS-re'],
    m: 'A munkacsoportban minden gépen külön fiók kell, ez kevés gépnél még kezelhető. A tartományban egy fiókkal bármelyik géphez be lehet jelentkezni, a beállításokat pedig csoportházirend teríti.' },

  /* ---------- Active Directory, DNS, DHCP, GPO ---------- */
  { id: 'nos-020', t: 'nos-ad', q: 'Melyik szolgáltatás nélkül nem működik az Active Directory, mert a kliensek ezzel találják meg a tartományvezérlőt?',
    a: ['DNS (SRV-rekordok)', 'DHCP', 'IIS', 'WSUS'],
    m: 'A tartományba léptetett kliens DNS-szervere ezért a tartományvezérlő (vagy egy AD-integrált DNS-szerver) legyen, ne az internetszolgáltatóé.' },
  { id: 'nos-021', t: 'nos-ad', q: 'Mi a szervezeti egység (OU) az Active Directoryban?',
    a: ['Tároló, amelybe felhasználók, csoportok és gépek rendezhetők, és amelyhez csoportházirend csatolható', 'Egy különálló AD-erdő', 'A biztonsági csoportok egyik fajtája', 'Egy DNS-zóna'],
    m: 'Az OU-k a szervezet felépítését követik (például Tanárok, Diákok, Gépterem). Kezelésük delegálható, és GPO-t csak OU-hoz (vagy tartományhoz, helyhez) lehet csatolni, csoporthoz nem.' },
  { id: 'nos-022', t: 'nos-ad', q: 'Milyen sorrendben alkalmazza a gép a csoportházirendeket (GPO)?',
    a: ['Helyi → hely (site) → tartomány → szervezeti egység; ütközésnél a később alkalmazott nyer', 'Szervezeti egység → tartomány → hely → helyi', 'Csak a tartományi GPO érvényes', 'Véletlenszerű sorrendben'],
    m: 'A rövidítése LSDOU. Az OU-hoz csatolt házirend tehát felülírja a tartományit, kivéve ha a tartományi Enforced (kényszerített), vagy ha az OU blokkolja az öröklést.' },
  { id: 'nos-023', t: 'nos-ad', q: 'Melyik paranccsal frissíthető azonnal a csoportházirend egy kliensen?',
    a: ['`gpupdate /force`', '`gpresult /r`', '`sfc /scannow`', '`ipconfig /renew`'],
    m: 'A `gpresult /r` megmutatja, mely GPO-k érvényesek a gépre és a felhasználóra. Egyes beállításokhoz (például szoftvertelepítés) újraindítás vagy újbóli bejelentkezés kell.' },
  { id: 'nos-024', t: 'nos-ad', q: 'Mit tartalmaz a SYSVOL mappa a tartományvezérlőn?',
    a: ['A csoportházirendek fájljait és a bejelentkezési szkripteket, amelyeket a tartományvezérlők egymás közt replikálnak', 'A felhasználók saját dokumentumait', 'A Windows-frissítések telepítőit', 'A DNS-szerver gyorsítótárát'],
    m: 'A kliensek a `\\\\tartomany\\SYSVOL` megosztásból olvassák a házirendeket, ezért minden tartományvezérlőn ugyanannak kell lennie benne.' },
  { id: 'nos-025', t: 'nos-ad', q: 'Melyik PowerShell-parancsmaggal hozható létre új felhasználó az Active Directoryban?',
    a: ['`New-ADUser`', '`New-LocalUser`', '`Set-ADUser`', '`Get-ADUser`'],
    m: 'A `New-LocalUser` helyi fiókot hoz létre, a `Set-ADUser` módosít, a `Get-ADUser` lekérdez. Tömeges létrehozás: `Import-Csv diakok.csv | ForEach-Object { New-ADUser … }`.' },
  { id: 'nos-026', t: 'nos-ad', q: 'Melyik PowerShell-parancsmag listázza a gép szolgáltatásait és azok állapotát?',
    a: ['`Get-Service`', '`Get-Process`', '`Get-ChildItem`', '`Get-Help`'],
    m: 'Indítás és leállítás: `Start-Service`, `Stop-Service`, `Restart-Service`. A `Get-Process` a futó folyamatokat, a `Get-ChildItem` egy mappa tartalmát listázza.' },
  { id: 'nos-027', t: 'nos-ad', q: 'Mire való a DHCP-ben a fenntartás (reservation)?',
    a: ['Egy adott MAC-című eszköz mindig ugyanazt az IP-címet kapja a hatókörből', 'Kizár egy címtartományt a kiosztásból', 'Minden kliens bérleti idejét meghosszabbítja', 'Két DHCP-szervert hangol össze'],
    m: 'Nyomtatóknak, hálózati eszközöknek kényelmes. A kizárás (exclusion) olyan tartomány, amit a szerver egyáltalán nem oszt ki, mert ott például statikus címek vannak.' },
  { id: 'nos-028', t: 'nos-ad', q: 'Mit tárol a DNS-ben a PTR-rekord?',
    a: ['Egy IP-címhez tartozó nevet (fordított keresés)', 'Egy névhez tartozó IPv4-címet', 'A tartomány levelezőszerverét', 'Egy név álnevét'],
    m: 'Az A-rekord IPv4-, az AAAA-rekord IPv6-címet ad, az MX a levelezőszervert, a CNAME az álnevet, az SRV egy szolgáltatás (például a tartományvezérlő) helyét.' },
  { id: 'nos-029', t: 'nos-ad', q: 'Mi a különbség az AD-ben a biztonsági és a terjesztési csoport között?',
    a: ['A biztonsági csoporthoz jogosultság rendelhető, a terjesztési csoport csak levelezési listaként használható', 'A terjesztési csoporthoz jogosultság is rendelhető, a biztonságihoz nem', 'A biztonsági csoport csak gépeket tartalmazhat', 'Nincs különbség'],
    m: 'A csoportok hatóköre is eltérhet: tartományi helyi, globális vagy univerzális. Bevett minta: a felhasználók globális csoportba, a globális csoport a tartományi helyi csoportba kerül, és ez kapja a jogot.' },
  { id: 'nos-030', t: 'nos-ad', q: 'Hány FSMO-szerepkör (műveleti főkiszolgálói szerep) van egy egytartományos AD-erdőben?',
    a: ['5', '3', '2', '7'],
    m: 'Erdőszintű: sémafőkiszolgáló, tartománynév-főkiszolgáló. Tartományszintű: RID-főkiszolgáló, PDC-emulátor, infrastruktúra-főkiszolgáló. Lekérdezés: `netdom query fsmo`.' },

  /* ---------- Linux üzemeltetés ---------- */
  { id: 'nos-040', t: 'nos-linux', q: 'Milyen jogosultságot ad a `chmod 640 jelentes.txt` parancs?',
    a: ['Tulajdonos: olvasás és írás · csoport: olvasás · mások: semmi', 'Tulajdonos: minden · csoport: olvasás · mások: semmi', 'Tulajdonos: olvasás · csoport: írás · mások: semmi', 'Mindenki olvashatja és írhatja'],
    m: 'Az olvasás 4, az írás 2, a futtatás 1 pontot ér. A 6 = 4 + 2 (rw-), a 4 (r--), a 0 (---), így az eredmény `rw-r-----`.' },
  { id: 'nos-041', t: 'nos-linux', q: 'Melyik paranccsal állítható át egyszerre egy fájl tulajdonosa és csoportja?',
    a: ['`chown anna:diakok fajl.txt`', '`chmod anna:diakok fajl.txt`', '`chgrp anna fajl.txt`', '`usermod -g diakok fajl.txt`'],
    m: 'A `chmod` jogosultságot állít, a `chgrp` csak a csoportot váltja, a `usermod` a felhasználói fiókot módosítja, fájlt nem. Mappára a `-R` kapcsolóval rekurzívan is működik.' },
  { id: 'nos-042', t: 'nos-linux', q: 'Melyik fájlban vannak a felhasználói fiókok adatai (név, UID, saját könyvtár, alapértelmezett shell)?',
    a: ['`/etc/passwd`', '`/etc/shadow`', '`/etc/group`', '`/etc/hosts`'],
    m: 'A jelszavak hash-e a csak a root által olvasható `/etc/shadow`-ban van, a csoportok az `/etc/group`-ban. Az `/etc/hosts` helyi névfeloldásra való.' },
  { id: 'nos-043', t: 'nos-linux', q: 'Mit csinál a `sudo apt update` parancs?',
    a: ['Frissíti a csomaglistát a tárolókból, de csomagot nem telepít és nem frissít', 'Minden csomagot a legújabb verzióra frissít', 'Új kernelt telepít', 'Törli a már nem használt csomagokat'],
    m: 'A tényleges frissítés az `apt upgrade` (vagy a `full-upgrade`), a felesleges csomagokat az `apt autoremove` törli. Ezért a szokásos sorrend: `apt update`, majd `apt upgrade`.' },
  { id: 'nos-044', t: 'nos-linux', q: 'Mikor fut le a `30 2 * * 1 /root/mentes.sh` crontab-bejegyzés?',
    a: ['Minden hétfőn 2:30-kor', 'Minden hónap 2-án 1:30-kor', 'Naponta 2:30-kor és 1:00-kor', 'Félóránként, minden második napon'],
    m: 'A mezők sorrendje: perc, óra, nap, hónap, a hét napja. A hét napjainál az 1 a hétfő, a 0 és a 7 a vasárnap. Saját bejegyzések szerkesztése: `crontab -e`, listázása: `crontab -l`.' },
  { id: 'nos-045', t: 'nos-linux', q: 'Melyik paranccsal indítható újra az Apache webszerver egy systemd-t használó rendszeren?',
    a: ['`systemctl restart apache2`', '`systemctl enable apache2`', '`journalctl -u apache2`', '`apt restart apache2`'],
    m: 'Az `enable` azt állítja be, hogy a szolgáltatás a rendszerindításkor elinduljon. A `status` megmutatja az állapotot, a `journalctl -u apache2` a naplót. Konfiguráció után elég lehet a `reload` is.' },
  { id: 'nos-046', t: 'nos-linux', q: 'Melyik paranccsal engedélyezhető az ufw tűzfalon a bejövő SSH-forgalom?',
    a: ['`sudo ufw allow 22/tcp`', '`sudo ufw deny 22/tcp`', '`sudo ufw enable 22`', '`sudo ufw open ssh`'],
    m: 'Működik a `sudo ufw allow ssh` is. Távoli gépen előbb az SSH-t kell engedélyezni, és csak utána bekapcsolni a tűzfalat (`ufw enable`), különben kizárjuk magunkat. Állapot: `ufw status`.' },
  { id: 'nos-047', t: 'nos-linux', q: 'Mit csinál az `ssh-copy-id anna@szerver` parancs?',
    a: ['Feltölti a helyi nyilvános kulcsot a szerveren Anna `authorized_keys` fájljába, így ezután kulccsal, jelszó nélkül lehet belépni', 'Letölti a szerver privát kulcsát a helyi gépre', 'Bármilyen fájlt átmásol a szerverre', 'Új kulcspárt generál'],
    m: 'A kulcspárt az `ssh-keygen` készíti el, fájlt az `scp` vagy az `sftp` másol. A privát kulcs soha nem hagyja el a saját gépet.' },
  { id: 'nos-048', t: 'nos-linux', q: 'Debian vagy Ubuntu rendszeren melyik könyvtárban vannak az Apache2 bekapcsolt virtuális hosztjai?',
    a: ['`/etc/apache2/sites-enabled/`', '`/var/www/html/`', '`/etc/apache2/mods-available/`', '`/var/log/apache2/`'],
    m: 'A beállítás a `sites-available` könyvtárba kerül, és az `a2ensite` kapcsolja be (linket tesz a `sites-enabled` könyvtárba). A `/var/www/html` az alapértelmezett webgyökér, a `/var/log/apache2` a napló.' },
  { id: 'nos-049', t: 'nos-linux', q: 'Melyik szolgáltatással osztható meg egy Linux-szerver mappája Windows-kliensek számára, SMB protokollon?',
    a: ['Samba', 'NFS', 'Apache2', 'Bind9'],
    m: 'A beállítások helye `/etc/samba/smb.conf`, a felhasználó jelszavát az `smbpasswd -a` adja meg. Az NFS főleg Linux- és Unix-kliensek felé használatos, a Bind9 DNS-szerver.' },
  { id: 'nos-050', t: 'nos-linux', q: 'Melyik paranccsal követhetők valós időben egy naplófájl végére írt új sorok?',
    a: ['`tail -f /var/log/syslog`', '`head -n 20 /var/log/syslog`', '`cat -n /var/log/syslog`', '`touch /var/log/syslog`'],
    m: 'A `tail -f` nyitva marad, és kiírja az új sorokat (kilépés: Ctrl+C). A systemd-naplónál ugyanez a `journalctl -f`.' },
  { id: 'nos-051', t: 'nos-linux', q: 'Mit csinál a `tcpdump -i eth0 port 53` parancs?',
    a: ['Kiírja az eth0 interfészen átmenő DNS-forgalom (53-as port) csomagjait', 'Lezárja az 53-as portot', 'Átirányítja a DNS-forgalmat egy másik szerverre', 'Beállítja az eth0 IP-címét'],
    m: 'A tcpdump parancssoros csomagelfogó. A `-w fajl.pcap` kapcsolóval fájlba ment, ami Wiresharkban megnyitható. Root jog kell hozzá.' },
  { id: 'nos-052', t: 'nos-linux', q: 'Melyik paranccsal jeleníthetők meg egy mai Linux-rendszeren az interfészek IP-címei?',
    a: ['`ip addr` (röviden `ip a`)', '`ipconfig /all`', '`ip route`', '`route print`'],
    m: 'Az `ip route` az útválasztó táblát mutatja. Az `ipconfig /all` és a `route print` windowsos parancs. A régi `ifconfig` sok rendszeren már nincs is telepítve.' },
  { id: 'nos-053', t: 'nos-linux', q: 'Melyik fájl parancsai futnak le a Bash minden interaktív indításakor az adott felhasználónál?',
    a: ['`~/.bashrc`', '`/etc/fstab`', '`~/.ssh/known_hosts`', '`/etc/crontab`'],
    m: 'Ide kerülnek az aliasok és a saját beállítások. A `~/.profile` (vagy `~/.bash_profile`) a bejelentkezéskor fut. Az `/etc/fstab` a csatolásokat, a `known_hosts` az ismert SSH-szerverek kulcsait tartalmazza.' },
  { id: 'nos-054', t: 'nos-linux', q: 'Mit csinál a `sudo` parancs?',
    a: ['Az utána írt parancsot más (alapértelmezés szerint root) jogosultsággal futtatja, ha ez a felhasználónak engedélyezett', 'Jelszó nélkül, véglegesen rootra vált', 'Kilistázza a rendszergazdákat', 'Csomagot telepít'],
    m: 'A felhasználó a saját jelszavát adja meg, és minden használat naplózódik. A szabályok az `/etc/sudoers` fájlban vannak, ezt a `visudo` paranccsal érdemes szerkeszteni. Debianon és Ubuntun a `sudo` csoport tagjai kapnak jogot.' },

  /* ---------- Virtualizáció, konténerek ---------- */
  { id: 'nos-060', t: 'nos-virt', q: 'Mi a különbség az 1-es és a 2-es típusú hipervizor között?',
    a: ['Az 1-es típusú közvetlenül a hardveren fut, a 2-es típusú egy telepített operációs rendszeren futó alkalmazás', 'A 2-es típusú közvetlenül a hardveren fut, az 1-es egy alkalmazás', 'Az 1-es csak Linuxot, a 2-es csak Windowst tud futtatni', 'Az 1-es konténereket, a 2-es virtuális gépeket futtat'],
    m: 'Az 1-es típus (bare-metal) szerverekre való: VMware ESXi, Microsoft Hyper-V, Proxmox VE (KVM). A 2-es típus asztali gépre: VirtualBox, VMware Workstation.' },
  { id: 'nos-061', t: 'nos-virt', jo: 2, q: 'Mely termékek 1-es típusú (natív) hipervizorok?',
    a: ['VMware ESXi', 'Microsoft Hyper-V', 'Oracle VirtualBox', 'VMware Workstation'],
    m: 'A Hyper-V szerepkör bekapcsolásakor a hipervizor kerül a hardver fölé, és maga a Windows is egy (kiemelt) partícióban fut rajta. A VirtualBox és a Workstation alkalmazásként fut.' },
  { id: 'nos-062', t: 'nos-virt', q: 'Mire való egy virtuális gépnél a pillanatkép (snapshot)?',
    a: ['Rögzíti a gép adott állapotát, hogy egy módosítás után vissza lehessen térni hozzá', 'Külön adathordozóra mentett, teljes biztonsági másolat', 'A gép átköltöztetése egy másik hosztra', 'A virtuális lemez titkosítása'],
    m: 'A pillanatkép nem helyettesíti a mentést: ugyanazon a tárolón van, mint a gép, és ha sokáig megtartjuk, a láncolt lemezek lassítják a gépet. Kockázatos módosítás (frissítés, beállítás) előtt hasznos.' },
  { id: 'nos-063', t: 'nos-virt', q: 'Melyik Hyper-V virtuális kapcsolótípussal érik el a virtuális gépek a fizikai hálózatot?',
    a: ['Külső (External)', 'Belső (Internal)', 'Privát (Private)', 'Bármelyikkel, a típus csak elnevezés'],
    m: 'A belső kapcsoló a virtuális gépeket és a hosztot köti össze, a privát csak a virtuális gépeket egymással. A gyakorló laborokhoz gyakran privát vagy belső kapcsoló kell, hogy a teszt-DHCP ne zavarja az iskolai hálózatot.' },
  { id: 'nos-064', t: 'nos-virt', q: 'Melyik VirtualBox-hálózati mód teszi a virtuális gépet a fizikai hálózat teljes értékű tagjává, saját, a helyi DHCP-től kapott címmel?',
    a: ['Hídkapcsolt (Bridged)', 'NAT', 'Csak gazda (Host-only)', 'Belső hálózat (Internal)'],
    m: 'NAT módban a gép a gazdagép mögül internetezik, de kívülről nem érhető el. A host-only a gazdagéppel, a belső hálózat csak a többi virtuális géppel köti össze.' },
  { id: 'nos-065', t: 'nos-virt', q: 'Miben különbözik a konténer (például Docker) a virtuális géptől?',
    a: ['A konténerek közösen használják a gazdagép kernelét, ezért kisebbek, és gyorsabban indulnak', 'A konténer saját kernellel és teljes operációs rendszerrel fut', 'Konténert csak felhőben lehet futtatni', 'A konténerhez hardveres virtualizáció kell'],
    m: 'A virtuális gép teljes operációs rendszert futtat virtuális hardveren, ezért jobban elszigetelt, de nehezebb. A konténer csak az alkalmazást és a függőségeit csomagolja be.' },
  { id: 'nos-066', t: 'nos-virt', q: 'Mi kell ahhoz, hogy egy gépen hardveresen gyorsított virtualizáció működjön?',
    a: ['A processzor virtualizációs kiterjesztése (Intel VT-x vagy AMD-V), bekapcsolva a BIOS-ban vagy az UEFI-ben', 'Legalább két hálózati kártya', 'SSD rendszerlemez', 'Windows Server operációs rendszer'],
    m: 'Ha a kiterjesztés ki van kapcsolva, a Hyper-V nem települ, a VirtualBox pedig 64 bites vendéget nem indít. Az UEFI-ben gyakran „Virtualization Technology” vagy „SVM Mode” néven szerepel.' },
  { id: 'nos-067', t: 'nos-virt', q: 'Hogyan nevezik, amikor egy futó virtuális gépet leállítás nélkül költöztetnek át egy másik fizikai hosztra?',
    a: ['Élő migráció (live migration, VMware-nél vMotion)', 'Pillanatkép', 'Klónozás', 'P2V-konverzió'],
    m: 'Karbantartáshoz vagy terheléselosztáshoz használják, jellemzően közös tárolóval. A P2V egy fizikai gépet alakít virtuálissá, a klónozás egy másolatot készít.' },

  /* =====================================================================
   * IV. FELHŐSZOLGÁLTATÁSOK
   * ===================================================================== */

  /* ---------- Szolgáltatási és telepítési modellek ---------- */
  { id: 'felho-001', t: 'felho-alap', q: 'Melyik szolgáltatási modellben adja a szolgáltató csak a hardvert, a hálózatot és a virtualizációt, míg az operációs rendszert és az alkalmazásokat az ügyfél kezeli?',
    a: ['IaaS', 'PaaS', 'SaaS', 'FaaS'],
    m: 'IaaS: bérelt virtuális gép. PaaS: futtatókörnyezet, ahová csak az alkalmazás kerül. SaaS: kész, böngészőből használt szoftver. FaaS: eseményre futó függvények (serverless).' },
  { id: 'felho-002', t: 'felho-alap', q: 'Melyik példa SaaS (szoftver mint szolgáltatás)?',
    a: ['Böngészőből használt levelező- és irodai csomag', 'Bérelt virtuális gép, saját telepítésű szoftverrel', 'Platform, amelyre csak a webalkalmazás kódját töltjük fel', 'Saját szerverterem a cég épületében'],
    m: 'SaaS-nál az ügyfél csak a szoftvert használja, és az adataiért meg a felhasználóiért felel. A második IaaS, a harmadik PaaS, az utolsó helyszíni (on-premises) üzemeltetés.' },
  { id: 'felho-003', t: 'felho-alap', q: 'Mi a PaaS lényege?',
    a: ['A szolgáltató adja és üzemelteti a futtatókörnyezetet (OS, futtatómotor, adatbázis), az ügyfél csak az alkalmazását és az adatait kezeli', 'Az ügyfél csak a kész szoftvert használja böngészőből', 'Az ügyfél bérel egy virtuális gépet, és mindent ő telepít rá', 'A szolgáltató csak az áramot és a helyet adja'],
    m: 'Példák: Azure App Service, Google App Engine, AWS Elastic Beanstalk. Az operációs rendszer frissítése itt már nem az ügyfél dolga.' },
  { id: 'felho-004', t: 'felho-alap', q: 'Mi a hibrid felhő?',
    a: ['Saját (privát) infrastruktúra és nyilvános felhő összekapcsolva, a terhelés és az adatok megosztva köztük', 'Több ügyfél által közösen használt nyilvános felhő', 'Egyetlen szervezet saját felhője', 'Egy szakmai közösség (például kórházak) közös felhője'],
    m: 'A többi sorrendben a nyilvános, a privát és a közösségi felhő. Hibrid megoldás például, ha az érzékeny adatok helyben maradnak, a webes kirakat pedig a felhőben fut.' },
  { id: 'felho-005', t: 'felho-alap', q: 'Mit jelent a használatarányos (pay-as-you-go) díjszabás?',
    a: ['Csak a ténylegesen felhasznált erőforrásokért (idő, tárhely, adatforgalom) kell fizetni', 'Évekre előre kifizetett fix díj', 'Ingyenes, reklámokból finanszírozott szolgáltatás', 'A hardvert meg kell venni, a szoftver ingyenes'],
    m: 'A kapacitás percre vagy órára mérve nő és csökken, és a számla ezt követi. Hosszú távon kiszámítható terhelésnél az előre lekötött kapacitás (reserved instance) olcsóbb lehet.' },
  { id: 'felho-006', t: 'felho-alap', jo: 2, q: 'Mely tulajdonságok jellemzik a felhőszolgáltatást a NIST definíciója szerint?',
    a: ['Igény szerinti önkiszolgálás', 'Gyors rugalmasság (az erőforrások gyorsan bővíthetők és csökkenthetők)', 'Kötelező helyszíni telepítés', 'Fix, előre megvásárolt kapacitás'],
    m: 'Az öt jellemző: igény szerinti önkiszolgálás, széles körű hálózati hozzáférés, erőforrás-összevonás (pooling), gyors rugalmasság, mért szolgáltatás.' },
  { id: 'felho-007', t: 'felho-alap', q: 'IaaS-modellben kinek a feladata a virtuális gépen futó operációs rendszer frissítése?',
    a: ['Az ügyfélé', 'A felhőszolgáltatóé', 'Senkié, a felhőben nem kell frissíteni', 'Az internetszolgáltatóé'],
    m: 'Ez a megosztott felelősség modellje. A szolgáltató a fizikai hardverért, a hálózatért és a hipervizorért felel, IaaS-nál minden, ami a gépen fut, az ügyfélé. PaaS-nál az OS már a szolgáltatóhoz kerül.' },
  { id: 'felho-008', t: 'felho-alap', q: 'Hogyan változik egy cég költségszerkezete, ha saját szerverek helyett felhőt használ?',
    a: ['A nagy egyszeri beruházás (CapEx) helyett folyamatos működési költség (OpEx) lesz', 'Minden költség megszűnik', 'Csak egyszeri költség marad', 'A költségek szerkezete nem változik'],
    m: 'Nem kell előre szervert venni és tartalékot képezni, viszont a havi számlát figyelni kell: a fölöslegesen futó erőforrások is pénzbe kerülnek.' },

  /* ---------- Azure és AWS szolgáltatások ---------- */
  { id: 'felho-020', t: 'felho-szolg', q: 'Melyik Azure-szolgáltatás felel meg az AWS EC2-nek?',
    a: ['Azure Virtual Machines', 'Azure Blob Storage', 'Azure SQL Database', 'Microsoft Entra ID'],
    m: 'Párok: EC2 ↔ Virtual Machines, S3 ↔ Blob Storage, RDS ↔ Azure SQL Database, VPC ↔ Virtual Network, IAM ↔ Entra ID és szerepköralapú hozzáférés (RBAC).' },
  { id: 'felho-021', t: 'felho-szolg', q: 'Mire való az Amazon S3, illetve az Azure Blob Storage?',
    a: ['Objektumtárolásra: fájlok, képek, mentések tárolására, interneten keresztül elérhető módon', 'Relációs adatbázis futtatására', 'Virtuális hálózatok összekötésére', 'Felhasználók hitelesítésére'],
    m: 'Az objektumokat tárolókba (bucket, container) teszik, és URL-lel érhetők el. Hozzáférési szintekkel (hot, cool, archive) a ritkán használt adat olcsóbban tárolható.' },
  { id: 'felho-022', t: 'felho-szolg', q: 'Mi az Azure-ban az erőforráscsoport (resource group)?',
    a: ['Logikai tároló, amelybe egy megoldás összetartozó erőforrásai kerülnek, és amely egyben kezelhető vagy törölhető', 'Egy adatközpont épülete', 'Felhasználók csoportja', 'Egy virtuális gép mérete'],
    m: 'Az erőforráscsoport törlése a benne lévő összes erőforrást törli. Gyakorlásnál ezért érdemes mindent egy csoportba tenni, és a végén egyben törölni.' },
  { id: 'felho-023', t: 'felho-szolg', q: 'Mi az Azure-ban a hálózati biztonsági csoport (NSG)?',
    a: ['Szabálylista, amely forrás, cél, port és protokoll alapján engedi vagy tiltja a forgalmat egy alhálózat vagy hálózati kártya felé', 'Egy virtuális router', 'Egy VPN-átjáró', 'Egy felhasználói csoport az Entra ID-ben'],
    m: 'Az AWS megfelelője a security group (állapottartó, példányszintű) és a network ACL (alhálózati szintű). Egy webszerverhez például a 80-as és a 443-as portot kell engedélyezni.' },
  { id: 'felho-024', t: 'felho-szolg', q: 'Mi felel meg az Azure-ban az AWS VPC-nek, vagyis egy saját, elkülönített virtuális hálózatnak?',
    a: ['Virtual Network (VNet)', 'Resource Group', 'Availability Set', 'Front Door'],
    m: 'A VNet-en belül alhálózatok hozhatók létre, privát címtartománnyal. Két VNet összekapcsolása: peering, helyi hálózattal: VPN Gateway vagy ExpressRoute.' },
  { id: 'felho-025', t: 'felho-szolg', q: 'Melyik Azure-szolgáltatással futtatható egy webalkalmazás virtuális gép kezelése nélkül (PaaS-ként)?',
    a: ['Azure App Service', 'Azure Virtual Machines', 'Azure Disk Storage', 'Azure VPN Gateway'],
    m: 'Az App Service üzemelteti a webszervert és a futtatókörnyezetet, kezeli a skálázást és a tanúsítványt. Az AWS hasonló szolgáltatása az Elastic Beanstalk, a Google-é az App Engine.' },
  { id: 'felho-026', t: 'felho-szolg', q: 'Mi az Azure SQL Database?',
    a: ['Felügyelt (PaaS) relációs adatbázis-szolgáltatás: a mentést, a frissítést és a rendelkezésre állást a szolgáltató intézi', 'Virtuális gép SQL Serverrel, amelyet az ügyfél frissít', 'NoSQL dokumentum-adatbázis', 'Objektumtároló'],
    m: 'Az AWS megfelelője az RDS. Ha a szoftvert az ügyfél telepíti egy bérelt virtuális gépre, az IaaS. A NoSQL-szolgáltatás az Azure-ban például a Cosmos DB.' },
  { id: 'felho-027', t: 'felho-szolg', q: 'Mi a Microsoft Entra ID (korábbi nevén Azure Active Directory)?',
    a: ['Felhőalapú identitás- és hozzáférés-kezelő szolgáltatás (bejelentkezés, többfaktoros hitelesítés, egyszeri bejelentkezés)', 'Helyi tartományvezérlő szerepkör', 'Egy virtuálisgép-típus', 'DNS-szolgáltatás'],
    m: 'Nem azonos a helyi Active Directory Domain Services-szel, de a kettő szinkronizálható (Entra Connect). Az Azure-erőforrásokhoz a jogosultságot szerepköralapú hozzáféréssel (RBAC) adják.' },
  { id: 'felho-028', t: 'felho-szolg', q: 'Mi az a rendelkezésre állási zóna (availability zone)?',
    a: ['Egy régión belüli, saját árammal, hűtéssel és hálózattal rendelkező, fizikailag elkülönült adatközpont vagy adatközpont-csoport', 'Egy másik kontinensen lévő régió', 'Egy virtuális gép mentése', 'Egy jogosultsági szint'],
    m: 'Ha a gépeket több zónába osztjuk el, egy adatközpont kiesése nem állítja le a szolgáltatást. Régiós katasztrófa ellen csak a több régióra kiterjedő megoldás véd.' },

  /* ---------- Skálázás, rendelkezésre állás, költség ---------- */
  { id: 'felho-040', t: 'felho-uzem', q: 'Mi a vertikális skálázás (scale up)?',
    a: ['Egy meglévő gép erőforrásainak (CPU, memória) növelése', 'Újabb, azonos gépek hozzáadása egy terheléselosztó mögé', 'A gép áthelyezése egy másik régióba', 'A tárhely tömörítése'],
    m: 'A második a horizontális skálázás (scale out). A vertikálisnak van felső határa, és gyakran újraindítással jár. A horizontálisnál az alkalmazásnak bírnia kell, hogy több példányban fusson.' },
  { id: 'felho-041', t: 'felho-uzem', q: 'Mit csinál az automatikus skálázás (autoscaling)?',
    a: ['A terheléstől függően magától indít el vagy állít le példányokat', 'Éjszakára kikapcsolja az egész felhőt', 'Óránként mentést készít', 'Frissíti az operációs rendszert'],
    m: 'Szabályok alapján működik, például „ha a CPU 10 percig 70% fölött van, indíts még egy példányt”. Így csúcsidőben sem lassul a szolgáltatás, csendes időszakban pedig nem fizetünk a fölösleges gépekért.' },
  { id: 'felho-042', t: 'felho-uzem', q: 'Miért tárolják georedundánsan, több, egymástól távoli régióban az adatokat?',
    a: ['Hogy egy egész régiót érintő katasztrófa esetén se vesszenek el, és a szolgáltatás folytatódhasson', 'Hogy olcsóbb legyen a tárolás', 'Hogy gyorsabb legyen az írás', 'Mert jogszabály minden adatra előírja'],
    m: 'A georedundáns tárolás drágább, és az írás a távoli másolatra kis késéssel jut el. A jogszabályok inkább azt korlátozhatják, hogy az adat melyik országban lehet.' },
  { id: 'felho-043', t: 'felho-uzem', q: 'Mire való a tartalomkézbesítő hálózat (CDN)?',
    a: ['A statikus tartalmakat a felhasználókhoz földrajzilag közeli szervereken tárolja, így gyorsabb a betöltés, és kisebb a fő szerver terhelése', 'E-mailek titkosítására', 'Virtuális gépek futtatására', 'Domainnevek regisztrálására'],
    m: 'Képek, videók, CSS- és JavaScript-fájlok kerülnek a peremszerverek gyorsítótárába. Példák: Azure Front Door, Amazon CloudFront, Cloudflare.' },
  { id: 'felho-044', t: 'felho-uzem', q: 'Mi a terheléselosztó (load balancer) feladata?',
    a: ['A beérkező kéréseket több háttérszerver között osztja el, a hibás szervert pedig kihagyja', 'IP-címeket oszt a klienseknek', 'Titkosítja a lemezeket', 'Domainneveket fordít IP-címre'],
    m: 'Állapotellenőrzéssel (health probe) figyeli a háttérszervereket. A horizontális skálázás és a magas rendelkezésre állás alapeleme.' },
  { id: 'felho-045', t: 'felho-uzem', q: 'Egy szolgáltatási szerződés (SLA) 99,9%-os rendelkezésre állást vállal. Nagyjából mennyi kiesés fér bele egy évben?',
    a: ['kb. 8,8 óra', 'kb. 53 perc', 'kb. 3,7 nap', 'kb. 5 perc'],
    m: 'Egy év 365 × 24 = 8760 óra, ennek 0,1%-a 8,76 óra. 99%: kb. 3,65 nap, 99,99%: kb. 53 perc, 99,999%: kb. 5 perc.' },
  { id: 'felho-046', t: 'felho-uzem', q: 'Mi a helyes lépés, ha egy gyakorlásra létrehozott felhőkörnyezetre már nincs szükség?',
    a: ['Az erőforrások, vagy a teljes erőforráscsoport törlése', 'A virtuális gép leállítása a gépen belülről', 'A böngésző bezárása', 'A jelszó megváltoztatása'],
    m: 'Ha az Azure-ban a gépet csak az operációs rendszeren belül állítjuk le, a gép lefoglalva marad, és tovább fizetünk érte. A portálon leállított (deallocated) gépnek a lemeze és a nyilvános IP-címe akkor is díjat termelhet.' },
  { id: 'felho-047', t: 'felho-uzem', q: 'Mi jellemző a spot virtuális gépekre (Azure Spot, AWS Spot)?',
    a: ['Jóval olcsóbbak, de a szolgáltató bármikor leállíthatja őket, ha szüksége van a kapacitásra', 'Garantáltan mindig elérhetők, felárral', 'Csak Linuxot futtathatnak', 'Diákoknak ingyenesek'],
    m: 'Megszakítható munkákra jók, például kötegelt feldolgozásra vagy tesztelésre. Éles webszervernek nem valók.' },

  /* ---------- DevOps, konténer, felhőbiztonság ---------- */
  { id: 'felho-060', t: 'felho-devops', q: 'Mit jelent a CI/CD?',
    a: ['Folyamatos integráció és folyamatos szállítás (telepítés): a kódváltozást automatikusan lefordítják, tesztelik és kiadják', 'Felhőalapú identitáskezelés', 'Egy adatbázis-replikációs mód', 'Hálózati címfordítás'],
    m: 'Eszközök: GitHub Actions, GitLab CI, Azure Pipelines, Jenkins. Minden commit után lefut a build és a teszt, így a hiba korán kiderül.' },
  { id: 'felho-061', t: 'felho-devops', q: 'Mi a Kubernetes?',
    a: ['Konténer-orkesztrátor: konténerek összehangolt futtatását, skálázását és újraindítását végző platform', 'Virtuálisgép-hipervizor', 'Programozási nyelv', 'Felhőalapú tárolószolgáltatás'],
    m: 'Felhős változatai: Azure Kubernetes Service (AKS), Amazon EKS, Google GKE. Ha egy konténer leáll, a Kubernetes magától újat indít.' },
  { id: 'felho-062', t: 'felho-devops', q: 'Mi a Zero Trust biztonsági modell alapelve?',
    a: ['Egy kérés attól még nem megbízható, hogy a belső hálózatról jön: minden hozzáférést hitelesíteni és engedélyezni kell', 'A belső hálózaton minden forgalom megbízható', 'Tűzfal helyett elég a vírusirtó', 'A felhasználóknak nem kell jelszó'],
    m: 'Elemei: erős (többfaktoros) hitelesítés, a legkisebb szükséges jogosultság elve, az eszköz állapotának ellenőrzése, a hálózat szegmentálása és folyamatos naplózás.' },
  { id: 'felho-063', t: 'felho-devops', q: 'Mi az infrastruktúra kódként (Infrastructure as Code) lényege?',
    a: ['A felhőerőforrásokat leíró fájlokból hozzuk létre, így a környezet bármikor ugyanúgy újraépíthető', 'A programkódot a felhőben tároljuk', 'A szervereket kézzel, a portálon kattintgatva állítjuk be', 'A hálózati kábelezést kóddal jelöljük'],
    m: 'Eszközök: Terraform, Azure Bicep vagy ARM-sablon, AWS CloudFormation, Ansible. A leírás verziókezelőbe kerül, így a változások visszakövethetők.' },
  { id: 'felho-064', t: 'felho-devops', q: 'Melyik protokollt használják gyakran IoT-eszközök a felhővel való kommunikációra, publish/subscribe modellben?',
    a: ['MQTT', 'SMTP', 'FTP', 'SNMP'],
    m: 'Az MQTT könnyű protokoll. Az eszközök egy központi brókernek küldenek üzenetet témák (topic) szerint, és a bróker továbbítja azokat a feliratkozóknak. Alapportja a TCP 1883, TLS-sel 8883.' },
  { id: 'felho-065', t: 'felho-devops', q: 'Mi jellemző a szerver nélküli (serverless) függvényekre, például az Azure Functionsre vagy az AWS Lambdára?',
    a: ['A kód eseményre fut le, a szervereket a szolgáltató kezeli, és csak a futás idejéért kell fizetni', 'Tényleg semmilyen szerver nincs mögöttük', 'Folyamatosan futó virtuális gépek', 'Csak a helyi hálózaton működnek'],
    m: 'Esemény lehet egy HTTP-kérés, egy feltöltött fájl vagy egy időzítő. A „szerver nélküli” csak annyit jelent, hogy a szerverrel az ügyfélnek nem kell foglalkoznia.' },
  { id: 'felho-066', t: 'felho-devops', q: 'Mi a különbség a Docker-image és a konténer között?',
    a: ['Az image a csak olvasható sablon, a konténer az image-ből indított, futó példány', 'A kettő ugyanaz', 'A konténer a sablon, az image a futó példány', 'Az image egy virtuális gép, a konténer egy fájl'],
    m: 'Egy image-ből sok konténer indítható. Az image-et a Dockerfile írja le, és egy registryben tárolják (Docker Hub, Azure Container Registry). Futtatás: `docker run`.' },
  { id: 'felho-067', t: 'felho-devops', jo: 2, q: 'Mely gyakorlatok helyesek egy felhős környezet biztonságához?',
    a: ['Többfaktoros hitelesítés a rendszergazdai fiókokon', 'A legkisebb szükséges jogosultság elve', 'Egyetlen rendszergazdai fiók, amelyet a csapat közösen használ', 'Az adatbázis portjának megnyitása az egész internet felé, a kényelem kedvéért'],
    m: 'A közös fióknál nem követhető, ki mit csinált, és egy kilépő munkatárs után mindenkinek jelszót kell cserélnie. Az adatbázist privát hálózatból vagy szűrt címekről szabad csak elérni.' }
];

/* Összeállítás: saját kérdések + párosítás, kiegészítés, szakmai angol +
 * a tananyagokból írt közös kérdések + az infokommunikációs bankból átvett
 * kérdések, mind az új témákkal. A közös kérdések közül a beírósak
 * kiegészítésként jelennek meg; az rsz: false jelűek csak a Gyakorlóban. */
const RSZ_TANANYAG_TEMA = new Map(TANANYAG_TEMAK.map((t) => [t.id, t.rsz]));
const RSZ_KOZOS = TANANYAG_KERDESEK
  .filter((k) => k.rsz !== false)
  .map(({ rsz, ...k }) => ({ ...k, t: rsz || RSZ_TANANYAG_TEMA.get(k.t), ...(k.be ? { tipus: 'kieg' } : {}) }));
const RSZ_KERDESEK = [
  ...RSZ_SAJAT,
  ...RSZ_TIPUSOS,
  ...RSZ_KOZOS,
  ...VERSENY_KERDESEK
    .filter((k) => (RSZ_ATVETEL[k.t] && !RSZ_KIHAGY.includes(k.id)) || RSZ_EGYENKENT[k.id])
    .map((k) => ({ ...k, t: RSZ_EGYENKENT[k.id] || RSZ_ATVETEL[k.t] }))
];

const RSZ_GENERATOROK = Szamolo.GENERATOROK
  .filter((g) => RSZ_GEN_ATVETEL[g.id])
  .map((g) => {
    const tema = RSZ_GEN_ATVETEL[g.id];
    return { ...g, tema, resz: RSZ_TEMAK.find((t) => t.id === tema).resz };
  });
