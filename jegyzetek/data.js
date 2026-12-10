'use strict';

/* =========================================================================
 * Jegyzetek – data.js
 *
 * Itt van MINDEN jegyzet. Új jegyzethez csak ezt a fájlt kell szerkeszteni.
 *
 * Jegyzet felépítése:
 * {
 *   id:     egyedi azonosító (ez lesz a link: jegyzetek/#id)
 *   targy:  a TARGYAK egyik id-je
 *   cim:    a jegyzet címe
 *   leiras: egy-két mondat arról, mi van benne
 *   tema:   (opcionális) a gyakorló témája – ha van, megjelenik a „Gyakorold” gomb
 *   reszek: [{ cim, blokkok: [...] }]
 * }
 *
 * Blokkok (mindegyik egy tömb, az első elem a típus):
 *   ['p', 'szöveg']                       bekezdés
 *   ['ul', ['elem', ['elem', ['alpont', 'alpont']]]]   felsorolás (alpontokkal)
 *   ['ol', ['első', 'második']]           számozott lista
 *   ['key', 'szöveg']                     kiemelt „ezt jegyezd meg” doboz
 *   ['table', ['Fejléc', …], [['cella', …], …]]
 *   ['code', 'címke', `parancsok`]        kódblokk; a "!" vagy "#" kezdetű sor megjegyzés
 *
 * Szövegben: `parancs` kódként, **fontos** félkövéren jelenik meg.
 * ========================================================================= */

const TARGYAK = [
  { id: 'halozat', nev: 'Hálózatok II.' },
  { id: 'szerver', nev: 'Szerverek – Linux' },
  { id: 'windows', nev: 'Szerverek – Windows' },
  { id: 'felho',   nev: 'Felhő és virtualizáció' },
  { id: 'hpiot',   nev: 'Hálózat programozása és IoT' },
  { id: 'ikt',     nev: 'IKT projektmunka II.' }
];

const JEGYZETEK = [

  /* =====================================================================
   * HÁLÓZATOK II.
   * ===================================================================== */
  {
    id: 'ospf-egyteruletu',
    targy: 'halozat',
    cim: 'Egyterületű OSPF',
    leiras: 'Hogyan működik az OSPF egyetlen területen: szomszédság, DR/BDR választás, költség, és a beállítás parancsai.',
    tema: 'ospf-egy',
    reszek: [
      {
        cim: 'Mi az OSPF?',
        blokkok: [
          ['ul', [
            '**Kapcsolatállapot-alapú** (link-state) forgalomirányító protokoll: minden router a terület teljes térképét ismeri, nem csak a szomszédok „pletykáit”.',
            'A legjobb utat a **Dijkstra-féle SPF** (Shortest Path First) algoritmus számolja ki.',
            'Metrikája a **költség** (cost), ami a sávszélességből számolódik.',
            'Adminisztratív távolsága **110**, osztály nélküli (a maszkot is hirdeti), nyílt szabvány.',
            'Közvetlenül IP fölött megy, protokollszáma **89**. Multicast címei: `224.0.0.5` (minden OSPF router) és `224.0.0.6` (DR és BDR).',
            'IPv4-hez az **OSPFv2**, IPv6-hoz az **OSPFv3** való.'
          ]],
          ['table', ['Adatbázis', 'Tábla', 'Mit tartalmaz', 'Parancs'], [
            ['Szomszédsági', 'szomszédtábla', 'kikkel van kétirányú kapcsolat', '`show ip ospf neighbor`'],
            ['Kapcsolatállapot (LSDB)', 'topológiatábla', 'a terület összes routere és linkje – a területen belül mindenkinél azonos', '`show ip ospf database`'],
            ['Továbbítási', 'irányítótábla', 'az SPF által kiszámolt legjobb utak', '`show ip route`']
          ]]
        ]
      },
      {
        cim: 'OSPF csomagtípusok',
        blokkok: [
          ['table', ['#', 'Név', 'Mire való'], [
            ['1', 'Hello', 'szomszédok felfedezése és életben tartása'],
            ['2', 'DBD (Database Description)', 'az LSDB tartalomjegyzéke, ezzel hasonlítják össze az adatbázisokat'],
            ['3', 'LSR (Link-State Request)', 'hiányzó bejegyzés elkérése'],
            ['4', 'LSU (Link-State Update)', 'válasz az LSR-re és változás hirdetése – ebben utaznak az LSA-k'],
            ['5', 'LSAck', 'az LSU nyugtázása']
          ]],
          ['key', 'Hello időzítők alapból Ethernet és pont-pont linken: **Hello 10 mp, Dead 40 mp** (a Dead a Hello négyszerese). Ha két szomszédnál nem egyezik, nem lesznek szomszédok.']
        ]
      },
      {
        cim: 'Szomszédsági állapotok',
        blokkok: [
          ['ol', [
            '**Down** – még nem jött Hello.',
            '**Init** – jött Hello, de a saját router ID-m még nincs benne.',
            '**Two-Way** – kétirányú a kapcsolat; többszörös hozzáférésű hálózaton itt van a DR/BDR választás.',
            '**ExStart** – eldől, ki kezdi az adatbáziscserét (a nagyobb router ID).',
            '**Exchange** – DBD csomagok cseréje.',
            '**Loading** – hiányzó adatok lekérése LSR/LSU csomagokkal.',
            '**Full** – az adatbázisok megegyeznek, kész a szomszédság.'
          ]],
          ['p', 'A `show ip ospf neighbor` kimenetében a jó állapot `FULL`, illetve két DROTHER között `2WAY`.']
        ]
      },
      {
        cim: 'Router ID és DR/BDR választás',
        blokkok: [
          ['p', 'A **router ID** egy 32 bites, IP-cím alakú azonosító. Így dől el:'],
          ['ol', [
            'a kézzel megadott `router-id` parancs,',
            'ha nincs: a legnagyobb **loopback** IP-cím,',
            'ha az sincs: a legnagyobb **aktív fizikai interfész** IP-címe.'
          ]],
          ['p', 'Többszörös hozzáférésű hálózaton (pl. Ethernet switch mögött több router) nem mindenki szinkronizál mindenkivel, hanem választanak egy **DR**-t (kijelölt router) és egy **BDR**-t (tartalék).'],
          ['ul', [
            'A legnagyobb **interfész-prioritás** nyer (alapérték 1, tartomány 0–255).',
            'Egyenlőség esetén a legnagyobb **router ID** dönt.',
            'A `0` prioritású router soha nem lehet DR vagy BDR.',
            'A választás **nem preemptív**: aki később jön, hiába jobb, nem veszi el a szerepet. Új választáshoz: `clear ip ospf process`.',
            'Pont-pont linken nincs DR/BDR.'
          ]]
        ]
      },
      {
        cim: 'Költség',
        blokkok: [
          ['key', 'Költség = referencia-sávszélesség / az interfész sávszélessége. A referencia alapból **100 Mbps**, ezért a FastEthernet, a Gigabit és a 10 Gigabit is **1**-es költségű – ezt illik átállítani.'],
          ['table', ['Interfész', 'Költség (alap referencia)'], [
            ['10 Gigabit Ethernet', '1'],
            ['Gigabit Ethernet', '1'],
            ['Fast Ethernet (100 Mbps)', '1'],
            ['Ethernet (10 Mbps)', '10'],
            ['Soros 1,544 Mbps (T1)', '64']
          ]],
          ['p', 'Egy útvonal költsége a kimenő interfészek költségeinek összege. A kisebb a jobb.']
        ]
      },
      {
        cim: 'Beállítás',
        blokkok: [
          ['code', 'R1(config)#', `router ospf 10
 router-id 1.1.1.1
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
 passive-interface gigabitEthernet 0/0
 auto-cost reference-bandwidth 1000
 default-information originate
! a folyamat száma (10) csak helyi, a szomszédnál lehet más`],
          ['code', 'R1(config-if)# – interfészen', `ip ospf 10 area 0
ip ospf cost 15
ip ospf priority 255
ip ospf hello-interval 5
ip ospf dead-interval 20`],
          ['ul', [
            'A `network` parancsban **wildcard maszk** kell: 255.255.255.255 mínusz az alhálózati maszk.',
            'A `passive-interface` a LAN felé leállítja a Hello küldést, de a hálózatot továbbra is hirdeti.',
            'A `default-information originate` csak akkor hirdet alapértelmezett utat, ha a routeren van is ilyen (`ip route 0.0.0.0 0.0.0.0 …`).',
            'Az `auto-cost reference-bandwidth` értékét **minden** routeren ugyanarra kell állítani.'
          ]]
        ]
      },
      {
        cim: 'Ellenőrzés',
        blokkok: [
          ['table', ['Parancs', 'Mit mutat'], [
            ['`show ip ospf neighbor`', 'szomszédok, állapotuk (FULL/DR, FULL/BDR, 2WAY/DROTHER), Dead időzítő'],
            ['`show ip protocols`', 'folyamatazonosító, router ID, hirdetett hálózatok, passzív interfészek'],
            ['`show ip ospf`', 'router ID, területek, SPF futások száma'],
            ['`show ip ospf interface`', 'terület, költség, prioritás, DR/BDR, Hello/Dead időzítők'],
            ['`show ip ospf interface brief`', 'az OSPF-es interfészek rövid listája'],
            ['`show ip route ospf`', 'csak az OSPF-ből tanult útvonalak (O jelzés)']
          ]],
          ['key', 'Ha nincs szomszédság, ezeket nézd: azonos alhálózat és maszk, azonos terület, azonos Hello/Dead időzítő, nem passzív az interfész, nem ütközik a router ID, egyezik a hitelesítés.']
        ]
      }
    ]
  },

  {
    id: 'ospf-tobbteruletu',
    targy: 'halozat',
    cim: 'Többterületű OSPF',
    leiras: 'Miért bontjuk területekre a hálózatot, milyen routertípusok és LSA-k vannak, és hogyan kell beállítani.',
    tema: 'ospf-tobb',
    reszek: [
      {
        cim: 'Miért kell több terület?',
        blokkok: [
          ['p', 'Egyetlen terület kis hálózatnál jó. Ha túl nagyra nő, három gond jön elő:'],
          ['ul', [
            '**nagy irányítótábla** – az OSPF magától nem von össze útvonalakat,',
            '**nagy kapcsolatállapot-adatbázis** (LSDB),',
            '**gyakori SPF-újraszámítás** – minden változásra mindenki újraszámol.'
          ]],
          ['p', 'Megoldás: a hálózatot **területekre** (area) bontjuk. Egy terület azon routerek csoportja, amelyek LSDB-je megegyezik.'],
          ['key', 'A több terület három előnye: **kisebb irányítótáblák** (a területek határán összevonhatók a címek), **kevesebb LSA-forgalom**, **ritkább SPF-számítás** (a változás hatása a területen belül marad).']
        ]
      },
      {
        cim: 'Kétszintű hierarchia',
        blokkok: [
          ['ul', [
            ['**Gerinchálózati (tranzit) terület – area 0**', [
              'feladata a csomagok gyors továbbítása a területek között,',
              'minden más területnek **közvetlenül ehhez kell kapcsolódnia**,',
              'végfelhasználók jellemzően nincsenek benne.'
            ]],
            ['**Normál (nem gerinc) terület**', [
              'a felhasználókat és az erőforrásokat köti össze,',
              'általában szervezeti vagy földrajzi egységenként alakítják ki,',
              'altípusai: szabványos, elzárt (stub), teljesen elzárt (totally stubby), részben elzárt (NSSA).'
            ]]
          ]],
          ['p', 'Két normál terület közti forgalom (**interarea** forgalom) mindig átmegy a 0-s területen.'],
          ['table', ['Cisco ajánlás', 'Érték'], [
            ['Routerek száma egy területen', 'legfeljebb 50'],
            ['Egy router hány területhez tartozzon', 'legfeljebb 3'],
            ['Szomszédok száma routerenként', 'legfeljebb 60']
          ]]
        ]
      },
      {
        cim: 'Routertípusok',
        blokkok: [
          ['table', ['Típus', 'Mitől az'], [
            ['Belső router', 'minden interfésze ugyanabban a területben van'],
            ['Gerinchálózati router', 'van interfésze a 0-s területben'],
            ['**ABR** (területi határrouter)', 'interfészei különböző területekhez tartoznak'],
            ['**ASBR** (autonóm rendszer határroutere)', 'legalább egy interfésze külső hálózatra (más AS-re, más routing protokollra) néz']
          ]],
          ['p', 'Egy router egyszerre több típus is lehet, például gerinchálózati router és ABR.']
        ]
      },
      {
        cim: 'LSA-típusok',
        blokkok: [
          ['p', 'Az LSA-k az LSDB „rekordjai”: külön-külön egy-egy részletet írnak le, együtt a teljes topológiát. A többterületű OSPF-nek az első ötöt kell ismernie.'],
          ['table', ['Típus', 'Név', 'Ki küldi', 'Meddig jut', 'Mit hirdet'], [
            ['1', 'Router LSA', 'minden router', 'csak a saját területén belül', 'a router közvetlen linkjeit; azonosítója a küldő router ID-je'],
            ['2', 'Network LSA', 'a DR', 'csak a saját területén belül', 'egy többszörös hozzáférésű hálózat routereit; azonosítója a DR interfészének IP-címe'],
            ['3', 'Summary LSA', 'az ABR', 'másik területbe', 'más területek hálózatait; azonosítója a hálózat címe'],
            ['4', 'ASBR Summary LSA', 'az ABR', 'másik területbe', 'hol van az ASBR és hogyan érhető el; azonosítója az ASBR router ID-je'],
            ['5', 'External LSA', 'az ASBR', 'az egész autonóm rendszerben', 'az OSPF-en kívüli (külső) hálózatokat; azonosítója a külső hálózat címe']
          ]],
          ['ul', [
            '2-es típus csak ott van, ahol DR is van (többszörös hozzáférésű és NBMA hálózat).',
            '3-as típusú LSA érkezésekor a router **nem futtat teljes SPF-et**, csak beírja vagy törli az útvonalat.',
            '4-es típus csak akkor keletkezik, ha van ASBR a területen.',
            'Sok 3-as és 5-ös LSA elárasztást okoz, ezért az ABR-en és az ASBR-en kézi **útvonal-összevonás** ajánlott.'
          ]]
        ]
      },
      {
        cim: 'Útvonalak az irányítótáblában',
        blokkok: [
          ['table', ['Jelzés', 'Jelentés', 'Honnan'], [
            ['`O`', 'területen belüli (intra-area) útvonal', '1-es és 2-es LSA'],
            ['`O IA`', 'területek közötti (interarea) útvonal', '3-as LSA'],
            ['`O E1` / `O E2`', 'külső útvonal (1-es vagy 2-es típusú)', '5-ös LSA']
          ]],
          ['p', 'A legjobb utak számítási sorrendje:'],
          ['ol', [
            'a saját területen belüli célok,',
            'a többi terület hálózatai,',
            'a külső autonóm rendszerek hálózatai (az elzárt területek routerei ezt kihagyják).'
          ]]
        ]
      },
      {
        cim: 'Beállítás és útvonal-összevonás',
        blokkok: [
          ['p', 'A megvalósítás négy lépése: követelmények összegyűjtése → paraméterek (címzés, területek, topológia) megadása → beállítás → ellenőrzés.'],
          ['p', 'Külön parancs nincs a többterületű OSPF-hez: attól lesz egy router ABR, hogy a `network` soraiban több terület szerepel.'],
          ['code', 'R1(config)# – ABR az 1-es és a 0-s terület között', `router ospf 10
 router-id 1.1.1.1
 network 10.1.1.0 0.0.0.255 area 1
 network 10.1.2.0 0.0.0.255 area 1
 network 192.168.10.0 0.0.0.3 area 0
! összevonás: az 1-es terület hálózatait egy sorban hirdeti a gerinc felé
 area 1 range 10.1.0.0 255.255.252.0`],
          ['ul', [
            'Útvonal-összevonás **csak ABR-en és ASBR-en** állítható be, és mindig kézzel – az OSPF nem von össze automatikusan.',
            'Területek közötti összevonás az ABR-en: `area terület range cím maszk` (itt **alhálózati maszk** kell, nem wildcard).',
            'Külső útvonalakat az ASBR von össze (5-ös LSA).',
            'Az összevont útvonal akkor jelenik meg, ha legalább egy alhálózat beleesik a tartományba; metrikája a tartományba eső alhálózatok **legkisebb** költsége.'
          ]]
        ]
      },
      {
        cim: 'Ellenőrzés',
        blokkok: [
          ['table', ['Parancs', 'Mire jó'], [
            ['`show ip protocols`', 'hány területben van a router, mely hálózatokat hirdeti'],
            ['`show ip ospf interface brief`', 'melyik interfész melyik területben van, költség, állapot'],
            ['`show ip route ospf`', '`O`, `O IA`, `O E1/E2` útvonalak – a leggyakrabban használt ellenőrzés'],
            ['`show ip ospf database`', 'az LSDB tartalma LSA-típusonként'],
            ['`show ip ospf neighbor`', 'szomszédságok – ugyanaz, mint egy területnél']
          ]],
          ['p', 'OSPFv3-nál ugyanezek `ipv6` szóval: `show ipv6 protocols`, `show ipv6 ospf interface brief`, `show ipv6 route ospf`, `show ipv6 ospf database`.']
        ]
      }
    ]
  },

  {
    id: 'eigrp',
    targy: 'halozat',
    cim: 'EIGRP',
    leiras: 'A Cisco „hibrid” forgalomirányító protokollja: DUAL, összetett metrika, tartalék utak, és a beállítás IPv4-re és IPv6-ra.',
    tema: 'eigrp',
    reszek: [
      {
        cim: 'Mi az EIGRP?',
        blokkok: [
          ['ul', [
            '1992 óta létezik, sokáig csak Cisco eszközökön futott; **2013 óta az alapfunkciói nyílt szabványúak**.',
            '**Továbbfejlesztett távolságvektor-alapú** protokoll: a szomszédaitól tanul, de a link-state protokollokhoz hasonlóan csak változáskor küld frissítést, és tartalék utakat is tárol.',
            'Az útvonalakat a **DUAL** (Diffusing Update Algorithm) számolja: hurokmentes legjobb utat és azonnal használható tartalékot ad.',
            'Adminisztratív távolság: **90** (belső), **170** (külső, más protokollból átvett útvonal).',
            'Közvetlenül IP fölött megy (**protokollszám 88**), saját megbízható szállítással (**RTP**). Multicast címe **224.0.0.10**, IPv6-on **FF02::A**.',
            'A frissítés **részleges** (csak a változás megy) és **korlátozott** (csak annak, akit érint).',
            'Tud **egyenlő és eltérő költségű terheléselosztást** is.'
          ]],
          ['table', ['Tábla', 'Mit tartalmaz', 'Parancs'], [
            ['Szomszédtábla', 'a közvetlen EIGRP-szomszédok', '`show ip eigrp neighbors`'],
            ['Topológiatábla', 'minden szomszédtól tanult út, a legjobb és a tartalék is', '`show ip eigrp topology`'],
            ['Irányítótábla', 'csak a legjobb utak (successor)', '`show ip route eigrp`']
          ]]
        ]
      },
      {
        cim: 'Az öt csomagtípus',
        blokkok: [
          ['table', ['Csomag', 'Mire való', 'Nyugtázott?'], [
            ['**Hello**', 'szomszédság felépítése és fenntartása; 5 másodpercenként, a tartási idő (Hold) 15 s', 'nem'],
            ['**Update**', 'útvonal-információ küldése', 'igen'],
            ['**Query**', 'útvonal keresése, ha a legjobb út kiesett és nincs tartalék', 'igen'],
            ['**Reply**', 'válasz a Query-re – minden szomszédnak válaszolnia kell', 'igen'],
            ['**Acknowledgement**', 'a nyugtázott csomagok nyugtája (adat nélküli Hello)', 'nem']
          ]],
          ['p', 'Lassú, NBMA-típusú linkeken (pl. régi Frame Relay) a Hello 60, a Hold 180 másodperc. Az OSPF Hello/Dead értéke ezzel szemben 10/40.']
        ]
      },
      {
        cim: 'A metrika',
        blokkok: [
          ['p', 'Az EIGRP **összetett metrikát** használ. Alapból csak két tényező számít (K1 és K3), a terhelés és a megbízhatóság ki van kapcsolva, mert gyakran változnak:'],
          ['ul', [
            '**Sávszélesség**: az útvonal **leglassabb** kimenő interfésze, kbit/s-ban.',
            '**Késleltetés**: az útvonal kimenő interfészeinek **összeadott** késleltetése, mikroszekundumban.'
          ]],
          ['key', 'Metrika = 256 × ( 10 000 000 / legkisebb sávszélesség [kbit/s] + összes késleltetés [µs] / 10 )'],
          ['p', 'Példa: az út egy gigabites (1 000 000 kbit/s, 10 µs) és egy soros (1544 kbit/s, 20 000 µs) linken megy át. Legkisebb sávszélesség: 1544 → 10 000 000 / 1544 = **6476** (egészre lefelé). Késleltetés: (10 + 20 000) / 10 = **2001**. Metrika: 256 × (6476 + 2001) = **2 170 112**.'],
          ['p', 'A sávszélesség és a késleltetés az interfészen állítható (`bandwidth 1544`, `delay 2000`). Ez **csak a metrikát** változtatja meg, a vonal valódi sebességét nem. A szomszédos routereken a K-értékeknek egyezniük kell.']
        ]
      },
      {
        cim: 'DUAL: legjobb és tartalék út',
        blokkok: [
          ['table', ['Fogalom', 'Jelentése'], [
            ['**FD** (Feasible Distance)', 'a mi teljes távolságunk a célig a legjobb úton'],
            ['**RD** (Reported Distance)', 'amekkora távolságot a szomszéd jelent nekünk a célig (a saját FD-je)'],
            ['**Successor**', 'a legjobb úton lévő szomszéd – ez kerül az irányítótáblába'],
            ['**Feasible successor (FS)**', 'tartalék szomszéd, amely teljesíti az alkalmassági feltételt'],
            ['**Alkalmassági feltétel (FC)**', 'a szomszéd RD-je kisebb, mint a mi FD-nk']
          ]],
          ['key', 'Ha a szomszéd közelebb van a célhoz (RD), mint mi a legjobb utunkon (FD), akkor az ő útja nem mehet át rajtunk, tehát nem okoz hurkot. Ezért lehet tartalék.'],
          ['p', 'Ha a successor kiesik és van FS, az **azonnal** átveszi a helyét. Ha nincs FS, az útvonal **aktív (A)** állapotba kerül, és a router Query csomagokkal kérdezi a szomszédokat. Stabil hálózatban minden út **passzív (P)**.']
        ]
      },
      {
        cim: 'Beállítás IPv4-re',
        blokkok: [
          ['code', 'R1(config)#', `! az AS-szám (itt 100) a szomszédokon egyezzen meg
router eigrp 100
 eigrp router-id 1.1.1.1
 network 192.168.1.0 0.0.0.255
 network 10.0.0.0 0.0.0.3
! a LAN felé ne menjen Hello, de a hálózata maradjon a hirdetésben
 passive-interface g0/0
! régebbi IOS-en kikapcsolja az osztályhatáron való összevonást
 no auto-summary`],
          ['ul', [
            'A **router ID** sorrendje: `eigrp router-id` → legnagyobb loopback-cím → legnagyobb aktív interfészcím.',
            'A `network` parancs azokon az interfészeken indítja el az EIGRP-t, amelyek címe a tartományba esik. A helyettesítő maszk elhagyható.'
          ]],
          ['code', 'R1#', `show ip eigrp neighbors
show ip eigrp topology
show ip route eigrp
show ip protocols`]
        ]
      },
      {
        cim: 'Beállítás IPv6-ra',
        blokkok: [
          ['p', 'IPv6-on nincs `network` parancs: az EIGRP-t **interfészenként** kapcsoljuk be. A szomszédok a **link-local** címükkel beszélnek, ezért azokat érdemes kézzel, könnyen olvashatóra állítani.'],
          ['code', 'R1(config)#', `ipv6 unicast-routing
ipv6 router eigrp 100
 eigrp router-id 1.1.1.1
! régebbi IOS-en a folyamat alapból le van kapcsolva
 no shutdown
interface g0/0
 ipv6 address fe80::1 link-local
 ipv6 eigrp 100`],
          ['p', 'Ellenőrzés: `show ipv6 eigrp neighbors`, `show ipv6 route eigrp`, `show ipv6 protocols`.']
        ]
      },
      {
        cim: 'Ha nem jön létre a szomszédság',
        blokkok: [
          ['ul', [
            'Eltér az **AS-szám** a két routeren?',
            'Eltérnek a **K-értékek** (`metric weights`)?',
            'Egy **alhálózatban** vannak az interfészek, és mindkettő up/up?',
            'Nincs **passzívra** állítva az interfész?',
            'Nem szűri egy **ACL** a 224.0.0.10 felé menő forgalmat?',
            'Ha van **hitelesítés**, egyezik a kulcs? (A hitelesítés nem titkosít, csak ellenőriz.)'
          ]]
        ]
      }
    ]
  },
  {
    id: 'stp-etherchannel',
    targy: 'halozat',
    cim: 'STP és EtherChannel',
    leiras: 'Hogyan szünteti meg a feszítőfa a hurkokat a redundáns kapcsolt hálózatban, és hogyan fog össze az EtherChannel több linket egybe.',
    tema: 'stp-ec',
    reszek: [
      {
        cim: 'Miért kell feszítőfa?',
        blokkok: [
          ['p', 'A kapcsolók közé tartalék linkeket teszünk, hogy egy kábel vagy kapcsoló kiesése ne bénítsa meg a hálózatot. Ettől viszont **hurok** keletkezik, és az Ethernet-keretben nincs TTL, ami egyszer megállítaná a körbejáró kereteket. Hurok esetén:'],
          ['ul', [
            '**Szórási vihar**: a broadcast keretek végtelenül körbejárnak és sokszorozódnak.',
            '**Instabil MAC-címtábla**: ugyanaz a MAC-cím hol az egyik, hol a másik porton jelenik meg.',
            '**Többszörös kézbesítés**: a célgép ugyanazt a keretet többször kapja meg.'
          ]],
          ['key', 'Az STP (802.1D) logikailag **blokkol** egyes portokat, így hurokmentes fa marad. Ha egy aktív link kiesik, a blokkolt port átveszi a forgalmat.']
        ]
      },
      {
        cim: 'A választás lépései',
        blokkok: [
          ['ol', [
            '**Gyökérhíd** (root bridge): a legkisebb hídazonosítójú (BID) kapcsoló. BID = prioritás (alap **32768**, 4096-os lépésekben állítható) + MAC-cím. Egyenlő prioritásnál a **legkisebb MAC-cím** nyer.',
            '**Gyökérport** (root port): minden nem gyökér kapcsolón az a port, amelyen a legolcsóbban érhető el a gyökérhíd. Döntetlennél a szomszéd kisebb BID-je, majd a kisebb portazonosító dönt.',
            '**Kijelölt port** (designated port): minden szegmensen az a port, amelyik a legolcsóbban vezet a gyökér felé. A gyökérhíd minden portja kijelölt.',
            'Ami ezek után marad, az **blokkolt** (alternate) port: nem továbbít, de figyeli a BPDU-kat.'
          ]],
          ['table', ['Sávszélesség', 'STP-költség (rövid)'], [
            ['10 Mbit/s', '100'],
            ['100 Mbit/s', '19'],
            ['1 Gbit/s', '4'],
            ['10 Gbit/s', '2']
          ]],
          ['p', 'A kapcsolók **BPDU** vezérlőkeretekkel osztják meg egymással a hídazonosítót és az útköltséget.']
        ]
      },
      {
        cim: 'Portállapotok és változatok',
        blokkok: [
          ['table', ['802.1D állapot', 'Mit csinál', 'Időzítő'], [
            ['Blocking', 'csak BPDU-t fogad', 'max age: 20 s'],
            ['Listening', 'BPDU-t küld és fogad, nem tanul', 'forward delay: 15 s'],
            ['Learning', 'MAC-címeket tanul, még nem továbbít', 'forward delay: 15 s'],
            ['Forwarding', 'továbbít és tanul', '–'],
            ['Disabled', 'adminisztratívan kikapcsolva', '–']
          ]],
          ['p', 'Ezért tart a hagyományos STP-nél 30–50 másodpercig, mire egy port továbbítani kezd.'],
          ['table', ['Változat', 'Lényege'], [
            ['STP (802.1D)', 'egy fa az összes VLAN-ra, lassú'],
            ['PVST+', 'Cisco: VLAN-onként külön fa'],
            ['**RSTP (802.1w)**', 'gyors konvergencia (néhány másodperc); állapotai: discarding, learning, forwarding'],
            ['**Rapid PVST+**', 'Cisco: RSTP VLAN-onként'],
            ['MSTP (802.1s)', 'VLAN-csoportonként egy-egy fa']
          ]]
        ]
      },
      {
        cim: 'STP-parancsok',
        blokkok: [
          ['code', 'SW1(config)#', `spanning-tree mode rapid-pvst
! SW1 legyen a gyökérhíd a 10-es VLAN-ban
spanning-tree vlan 10 root primary
! vagy kézzel, kis prioritással
spanning-tree vlan 10 priority 4096
! gépek felé néző port: azonnal továbbít, BPDU-ra letiltja magát
interface f0/5
 spanning-tree portfast
 spanning-tree bpduguard enable`],
          ['code', 'SW1#', `show spanning-tree vlan 10`],
          ['p', 'PortFastot csak végponti eszközök (PC, nyomtató) felé néző porton szabad bekapcsolni, másik kapcsoló felé soha.']
        ]
      },
      {
        cim: 'EtherChannel',
        blokkok: [
          ['ul', [
            'Több fizikai Ethernet-link összefogása **egyetlen logikai linkké** (port-channel): nagyobb sávszélesség és redundancia.',
            'Legfeljebb **8 aktív** tagport (LACP-vel további 8 tartalék).',
            'Az STP **egy linknek** látja, ezért egyik tagportot sem blokkolja.',
            'A tagportoknak egyezniük kell: **sebesség, duplex, VLAN- vagy trönkbeállítás**.',
            'A forgalmat a kapcsoló forrás- és célcím (MAC vagy IP) alapján osztja szét a tagok között.'
          ]],
          ['table', ['Protokoll', 'Módok', 'Mikor jön létre a csatorna'], [
            ['**LACP** (IEEE 802.3ad, nyílt)', 'active, passive', 'active–active, active–passive (passive–passive nem)'],
            ['**PAgP** (Cisco)', 'desirable, auto', 'desirable–desirable, desirable–auto (auto–auto nem)'],
            ['Kézi', 'on', 'csak on–on, egyeztetés nélkül']
          ]],
          ['code', 'SW1(config)#', `interface range g0/1 - 2
 channel-group 1 mode active
! a közös beállítás a logikai interfészre kerül
interface port-channel 1
 switchport mode trunk`],
          ['code', 'SW1#', `show etherchannel summary
show interfaces port-channel 1`],
          ['key', 'Ha egy tagport beállítása eltér a többitől, kimarad a csatornából. Ezért a közös beállításokat a **port-channel** interfészen adjuk meg.']
        ]
      }
    ]
  },
  {
    id: 'wan-technologiak',
    targy: 'halozat',
    cim: 'WAN-technológiák',
    leiras: 'Mire való a WAN, milyen fogalmak és eszközök kellenek hozzá, és milyen hozzáférési technológiák közül választhatunk.',
    tema: 'wan',
    reszek: [
      {
        cim: 'Mi a WAN?',
        blokkok: [
          ['ul', [
            'A **WAN** nagy földrajzi területen köt össze hálózatokat: székhelyet, fiókirodákat, partnereket, távmunkásokat.',
            'A LAN a szervezet saját eszközein fut; a WAN-t többnyire **szolgáltatótól bérlik**, és fizetni kell érte.',
            'A WAN-szabványok jellemzően az OSI **fizikai és adatkapcsolati** rétegét írják le: jelátvitel, fizikai címzés, keretezés (beágyazás), adatfolyam-vezérlés.',
            'A hálózat a céggel együtt nő: egy irodás LAN → kampuszhálózat → fiókirodák bérelt vonallal vagy VPN-nel → világméretű, elosztott hálózat.'
          ]]
        ]
      },
      {
        cim: 'Fogalmak',
        blokkok: [
          ['table', ['Fogalom', 'Jelentése'], [
            ['**CPE**', 'az ügyfél telephelyén lévő eszköz (Customer Premises Equipment)'],
            ['**Demarkációs pont**', 'ahol a szolgáltató felelőssége véget ér, és az ügyfélé kezdődik'],
            ['**DTE**', 'az ügyfél adatvégberendezése, jellemzően a router'],
            ['**DCE**', 'a DTE jelét a szolgáltató vonalához illeszti, és órajelet ad (modem, CSU/DSU)'],
            ['**Helyi hurok** (local loop)', 'a kábel a demarkációs ponttól a szolgáltató központjáig'],
            ['**Központ** (CO)', 'a szolgáltató legközelebbi telephelye']
          ]]
        ]
      },
      {
        cim: 'Vonalkapcsolás és csomagkapcsolás',
        blokkok: [
          ['table', ['', 'Vonalkapcsolt', 'Csomagkapcsolt'], [
            ['Működés', 'a kapcsolat idejére saját utat épít ki', 'csomagokra bont, a vonalon többen osztoznak'],
            ['Példa', 'hagyományos telefon (PSTN), ISDN', 'internet, Frame Relay, ATM, MPLS, Metro Ethernet'],
            ['Előny', 'garantált, állandó sávszélesség', 'jobb kihasználtság, olcsóbb'],
            ['Hátrány', 'a lefoglalt vonal akkor is foglalt, ha épp nincs adat', 'a késleltetés változhat']
          ]]
        ]
      },
      {
        cim: 'Privát WAN-technológiák',
        blokkok: [
          ['table', ['Technológia', 'Lényege', 'Jellemző'], [
            ['**Bérelt vonal**', 'dedikált pont-pont kapcsolat', 'jó minőség, magas rendelkezésre állás, de drága és merev'],
            ['Betárcsázós', 'modem a telefonvonalon', 'mindenhol elérhető, olcsó, de nagyon lassú'],
            ['ISDN', 'digitális telefonvonal (BRI: 2B+D, PRI: 23 vagy 30 B-csatorna)', 'ma már alig használják'],
            ['Frame Relay', 'virtuális áramkörök (PVC); azonosítójuk a **DLCI**', 'régi, ma Ethernet WAN és MPLS váltja'],
            ['ATM', 'cellakapcsolás, a cella mindig **53 bájt**', 'kiszámítható, hangra is jó; elavulóban'],
            ['**Metro Ethernet**', 'Ethernet a telephelyek között, többnyire optikán', 'olcsó, a meglévő eszközökkel könnyű összekötni'],
            ['**MPLS**', 'a csomagok rövid **címkék** alapján haladnak a szolgáltató routerein', 'gyors, több protokollt visz, ügyfelenként elkülönít'],
            ['VSAT', 'kis antennás műholdas kapcsolat', 'ahol nincs vezeték; nagy késleltetés']
          ]]
        ]
      },
      {
        cim: 'Hozzáférés az interneten át',
        blokkok: [
          ['table', ['Technológia', 'Min fut'], [
            ['**DSL**', 'a meglévő telefonos rézérpáron; a DSL-modem alakítja át az Ethernet-jelet'],
            ['**Kábelnet**', 'a kábeltévé koaxiális hálózatán, kábelmodemmel; a környékbeliek osztoznak rajta'],
            ['Optika (FTTH)', 'üvegszál egészen a lakásig'],
            ['Vezeték nélküli', 'városi Wi-Fi, WiMAX, műholdas internet'],
            ['**Mobil**', '3G, 4G/LTE, 5G mobilhálózaton']
          ]],
          ['p', 'Ezek olcsók és gyorsak, de az interneten nincs garantált minőség, és a forgalom nyilvános hálózaton megy. Ezért telephelyek összekötésére **VPN**-t építünk föléjük.']
        ]
      },
      {
        cim: 'VPN',
        blokkok: [
          ['p', 'A **VPN** titkosított, hitelesített alagút a nyilvános hálózaton (az interneten) át. Előnyei: **olcsó**, **biztonságos**, **jól bővíthető**, és bármilyen szélessávú hozzáférés fölött működik.'],
          ['table', ['Típus', 'Mit köt össze', 'Hol fut a VPN'], [
            ['**Site-to-site**', 'két telephely teljes hálózatát, tartósan', 'a telephelyek routerein vagy tűzfalain – a felhasználók nem is látják'],
            ['**Remote-access**', 'egy-egy felhasználó eszközét a cég hálózatával', 'a felhasználó gépén futó VPN-kliensben vagy a böngészőben']
          ]]
        ]
      },
      {
        cim: 'Hogyan válasszunk?',
        blokkok: [
          ['ol', [
            'Mire használják a hálózatot? (adat, hang, videó, felhő)',
            'Mekkora területen kell átívelnie? (város, ország, világ)',
            'Milyen forgalmi igények vannak? (sávszélesség, késleltetés, rendelkezésre állás)',
            'Mennyire érzékeny az adat? (biztonság, titkosítás)',
            'Mennyi pénz jut rá?'
          ]],
          ['key', 'Közeli fióknak, kiszámítható forgalomhoz bérelt vonal vagy Metro Ethernet; távoli vagy külföldi telephelyhez internet + VPN; ahol semmi sincs, ott mobil vagy műhold.']
        ]
      }
    ]
  },
  {
    id: 'ppp',
    targy: 'halozat',
    cim: 'Soros vonal és PPP',
    leiras: 'Soros pont-pont kapcsolatok, a HDLC és a PPP működése, PAP és CHAP hitelesítés, beállítás és hibaelhárítás.',
    tema: 'ppp',
    reszek: [
      {
        cim: 'Soros pont-pont kapcsolat',
        blokkok: [
          ['ul', [
            '**Soros** átvitelnél a bitek egymás után, egy csatornán mennek; **párhuzamosnál** egyszerre, több vezetéken.',
            'A **pont-pont** (bérelt) vonal két telephelyet köt össze; a szolgáltató külön erőforrást tart fenn rá, ezért drága.',
            '**TDM** (időosztásos multiplexelés): több logikai csatorna osztozik egy fizikai vonalon, mindegyik a saját időrésében küld. Az **STDM** csak annak ad időrést, akinek van küldenivalója.',
            'Optikai TDM-szabvány a **SONET** és az **SDH**.',
            'Soros csatlakozószabványok: RS-232, V.35, HSSI.'
          ]]
        ]
      },
      {
        cim: 'DTE, DCE és az órajel',
        blokkok: [
          ['p', 'A **DTE** az ügyfél eszköze (a router), a **DCE** illeszti a szolgáltató vonalához, és ő adja az **órajelet** (modem, CSU/DSU). Laborban két routert közvetlenül kötünk össze: ilyenkor a kábel **DCE-végét** fogadó routeren kell megadni az órajelet.'],
          ['code', 'R1#', `! kiírja, DTE vagy DCE kábel van-e bedugva
show controllers serial0/0/0`],
          ['code', 'R1(config-if)#', `clock rate 128000`]
        ]
      },
      {
        cim: 'HDLC',
        blokkok: [
          ['ul', [
            'Az ISO bit-orientált, szinkron adatkapcsolati protokollja; a keret elején és végén a **01111110** jelzőbájt (flag) áll.',
            'A **Cisco HDLC** egy kiegészítéssel több hálózati protokollt is szállít. Ez az **alapértelmezett beágyazás** a Cisco soros interfészein.',
            'Csak Cisco–Cisco kapcsolatban működik. Más gyártó eszközével **PPP** kell.'
          ]]
        ]
      },
      {
        cim: 'A PPP felépítése',
        blokkok: [
          ['table', ['Rész', 'Feladata'], [
            ['HDLC-szerű keretezés', 'a csomagok beágyazása a pont-pont linkre'],
            ['**LCP** (Link Control Protocol)', 'a link felépítése, a beállítások egyeztetése, tesztelése és lebontása'],
            ['**NCP**-k (Network Control Protocol)', 'hálózati protokollonként egy-egy: IPv4-hez **IPCP**, IPv6-hoz **IPv6CP**']
          ]],
          ['p', 'A PPP előnyei a HDLC-vel szemben: **nyílt szabvány**, tud **hitelesítést** (PAP, CHAP), **tömörítést**, **minőségfigyelést** (bontja a túl hibás linket) és **multilinket** (több soros vonal egy logikai linkként).']
        ]
      },
      {
        cim: 'Így épül fel a kapcsolat',
        blokkok: [
          ['ol', [
            '**LCP: a link felépítése.** A két fél Configure-Request üzenetekkel egyezteti a beállításokat; a Configure-Ack zárja le.',
            '**Minőségvizsgálat és hitelesítés** (ha be van állítva). Ha a hitelesítés nem sikerül, itt vége.',
            '**NCP: a hálózati protokollok beállítása.** Ezután megy az IP-forgalom.'
          ]],
          ['table', ['LCP-kerettípus', 'Üzenetek'], [
            ['Linkfelépítés', 'Configure-Request, Configure-Ack, Configure-Nak, Configure-Reject'],
            ['Karbantartás', 'Echo-Request, Echo-Reply, Discard-Request, Code-Reject, Protocol-Reject'],
            ['Lebontás', 'Terminate-Request, Terminate-Ack']
          ]]
        ]
      },
      {
        cim: 'PAP és CHAP',
        blokkok: [
          ['table', ['', 'PAP', 'CHAP'], [
            ['Kézfogás', 'kétutas: a kliens elküldi a nevet és a jelszót', 'háromutas: kihívás → válasz → elfogadás vagy elutasítás'],
            ['A jelszó', '**titkosítatlanul** megy át', 'sosem megy át: csak a kihívásból és a jelszóból számolt **MD5-hash**'],
            ['Mikor', 'egyszer, a kapcsolat elején', 'az elején, és a kapcsolat alatt ismételten is'],
            ['Biztonság', 'gyenge', 'erősebb – ezt használjuk']
          ]],
          ['key', 'CHAP-nál mindkét routeren fel kell venni a **másik** router hostnevét felhasználóként, **ugyanazzal a jelszóval**.']
        ]
      },
      {
        cim: 'Beállítás',
        blokkok: [
          ['code', 'R1(config)#', `hostname R1
! a másik router neve és a közös jelszó
username R2 password titok
interface s0/0/0
 ip address 10.0.0.1 255.255.255.252
 encapsulation ppp
 ppp authentication chap
! nem kötelező: tömörítés és minőségfigyelés
 compress predictor
 ppp quality 80`],
          ['code', 'R2(config)#', `hostname R2
username R1 password titok
interface s0/0/0
 ip address 10.0.0.2 255.255.255.252
 encapsulation ppp
 ppp authentication chap`],
          ['p', 'A `ppp authentication chap pap` előbb CHAP-pal próbálkozik, és ha a másik fél nem ismeri, PAP-pal. PAP esetén a küldő oldalon a `ppp pap sent-username R1 password titok` adja meg az elküldött nevet és jelszót.']
        ]
      },
      {
        cim: 'Hibaelhárítás',
        blokkok: [
          ['table', ['A show interfaces s0/0/0 első sora', 'Valószínű ok'], [
            ['administratively down, line protocol is down', 'az interfész `shutdown` állapotban van'],
            ['down, line protocol is down', 'fizikai hiba: kábel, csatlakozó, a túloldal nem él'],
            ['up, line protocol is down', 'eltér a beágyazás (HDLC ↔ PPP), sikertelen a hitelesítés, vagy hiányzik az órajel'],
            ['up, line protocol is up', 'a link rendben van']
          ]],
          ['code', 'R1#', `show interfaces s0/0/0
debug ppp negotiation
debug ppp authentication
! a debug kikapcsolása
undebug all`]
        ]
      }
    ]
  },
  {
    id: 'acl-tuzfal',
    targy: 'halozat',
    cim: 'ACL-ek és tűzfalak',
    leiras: 'Hozzáférési listák írása és elhelyezése, a tűzfalak típusai, a DMZ, és a zóna alapú tűzfal (ZPF) beállítása Cisco routeren.',
    tema: 'tuzfal',
    reszek: [
      {
        cim: 'Az ACL működése',
        blokkok: [
          ['ul', [
            'Az ACL sorai (ACE-k) **engedélyező (permit)** vagy **tiltó (deny)** szabályok.',
            'A router **fentről lefelé** halad, és az **első illeszkedő** sornál megáll – ezért a szűkebb feltételek kerüljenek előre.',
            'A lista végén **rejtett tiltás** van (`deny any`): ami semmire nem illeszkedett, eldobódik.',
            'Egy interfészen **protokollonként és irányonként (be/ki) egy** ACL lehet.',
            'Új sor a lista **végére** kerül, hacsak nem adunk meg sorszámot.',
            'A router által **saját maga** küldött csomagokat a kimenő ACL nem szűri.',
            'Előbb írjuk meg az ACL-t, csak utána tegyük az interfészre.'
          ]],
          ['table', ['Típus', 'Számtartomány', 'Mit vizsgál', 'Hová kerüljön'], [
            ['**Normál**', '1–99, 1300–1999', 'csak a forráscímet', 'a **célhoz** közel'],
            ['**Kiterjesztett**', '100–199, 2000–2699', 'protokoll, forrás, cél, port', 'a **forráshoz** közel'],
            ['Nevesített', 'név a szám helyett', 'normál vagy kiterjesztett', 'mint fent – soronként szerkeszthető']
          ]]
        ]
      },
      {
        cim: 'ACL-parancsok',
        blokkok: [
          ['code', 'R1(config)#', `! normál ACL: a 192.168.10.0/24 tiltva, minden más engedve
access-list 10 deny 192.168.10.0 0.0.0.255
access-list 10 permit any
interface g0/2
 ip access-group 10 out
! nevesített, kiterjesztett: a 10-es hálózat csak webre mehet a szerverhez
ip access-list extended CSAK-WEB
 permit tcp 192.168.10.0 0.0.0.255 host 10.1.1.10 eq 80
 permit tcp 192.168.10.0 0.0.0.255 host 10.1.1.10 eq 443
 deny ip any any log
interface g0/1
 ip access-group CSAK-WEB in
! SSH csak a rendszergazda gépéről
access-list 20 permit host 192.168.1.100
line vty 0 4
 access-class 20 in`],
          ['key', 'Interfészre `ip access-group`, VTY-vonalra `access-class` kell.'],
          ['code', 'R1(config)#', `! sor törlése és beszúrása egy meglévő ACL-be
ip access-list extended CSAK-WEB
 no 20
 15 permit tcp 192.168.10.0 0.0.0.255 host 10.1.1.10 eq 8080`],
          ['p', 'A sorszámokat a `show access-lists` mutatja (alapból 10, 20, 30 …). Normál ACL-nél a router a konkrét hosztokra vonatkozó sorokat előrébb sorolhatja.']
        ]
      },
      {
        cim: 'Védekezés ACL-ekkel',
        blokkok: [
          ['ul', [
            '**Antispoofing**: kívülről eldobjuk a saját belső, privát (10.x, 172.16–31.x, 192.168.x), loopback (127.x) és más foglalt forráscímű csomagokat – ezek biztosan hamisak.',
            '**Csak a szükséges forgalom**: kívülről csak a nyilvános szolgáltatások (pl. web, levelezés) felé engedünk forgalmat.',
            '**ICMP**: a hibakereséshez kellő válaszokat (echo-reply, unreachable, time-exceeded) beengedjük, a kívülről jövő pinget tilthatjuk.',
            '**SNMP**: kívülről tiltjuk, belül csak a felügyeleti gépnek engedjük.'
          ]],
          ['p', 'IPv6-ra csak **nevesített** ACL írható, és az `ipv6 traffic-filter` paranccsal kerül az interfészre. A végén rejtetten engedi a szomszédfelderítést (NDP), utána tilt mindent.'],
          ['code', 'R1(config)#', `ipv6 access-list NINCS-TELNET
 deny tcp any any eq 23
 permit ipv6 any any
interface g0/0
 ipv6 traffic-filter NINCS-TELNET in`]
        ]
      },
      {
        cim: 'Tűzfaltípusok',
        blokkok: [
          ['p', 'A tűzfal egy olyan pont a hálózatban, amelyen a forgalomnak át kell mennie, és ahol a hozzáférési szabályokat betartatjuk. Ellenálló a támadásokkal szemben.'],
          ['table', ['Típus', 'Hogyan dönt', 'Gyengesége'], [
            ['**Csomagszűrő** (állapotmentes)', 'címek, protokoll és port alapján, minden csomagot külön vizsgál', 'nem tudja, hogy egy csomag egy kért kapcsolat válasza-e'],
            ['**Állapottartó** (stateful)', 'állapottáblában tartja nyilván a kapcsolatokat; a belülről kért válaszokat visszaengedi', 'az alkalmazási rétegbeli támadásokat nem látja'],
            ['**Alkalmazásszintű** (proxy)', 'a tartalmat is érti (pl. HTTP-kérés)', 'lassabb, több erőforrást kér'],
            ['**NAT-tűzfal**', 'elrejti a belső címeket, kívülről nem lehet közvetlenül megszólítani a belső gépeket', 'egyedül kevés védelmet ad']
          ]],
          ['table', ['Előnyök', 'Hátrányok'], [
            ['védi az érzékeny gépeket és alkalmazásokat', 'a rosszul beállított tűzfal komoly bajt okoz'],
            ['kiszűri a rosszindulatú adatot és a hibás protokollhasználatot', 'egyes alkalmazások nem tudnak biztonságosan átmenni rajta'],
            ['egyszerűbb, jól bővíthető biztonsági házirend', 'lassíthatja a hálózatot'],
            ['a hozzáférés-szabályozás egy helyen van', 'tiltott forgalom elrejthető a megengedettben']
          ]]
        ]
      },
      {
        cim: 'Tűzfal a hálózattervezésben',
        blokkok: [
          ['ul', [
            '**Belső** hálózat: megbízható. **Külső** (internet): nem megbízható.',
            '**DMZ**: külön hálózatrész a kívülről is elérhető szervereknek (web, levelezés). Ha egy DMZ-beli szervert feltörnek, a támadó még nincs bent a belső hálózatban.',
            '**Réteges védelem**: a tűzfal csak egy réteg – kell mellé frissítés, víruskeresés, jogosultságkezelés, naplózás.'
          ]],
          ['key', 'Jó gyakorlat: alapból **minden tiltva**, csak a szükséges szolgáltatások engedve; a tűzfal a biztonsági határokon álljon; fizikailag is védjük; a naplóit rendszeresen nézzük át.']
        ]
      },
      {
        cim: 'Zóna alapú tűzfal (ZPF)',
        blokkok: [
          ['ul', [
            'Az interfészeket **zónákba** soroljuk; a szabályok zónák között érvényesek, nem interfészenként.',
            'Két különböző zóna között alapból **minden tiltott**. Egy zónán belül nincs szűrés.',
            'Egy interfész csak **egy** zónába tartozhat. Zónatag és zónán kívüli interfész között a forgalom **eldobódik**.',
            'A **self** zóna maga a router: a neki szóló és a tőle induló forgalom alapból nincs szűrve.',
            'Ugyanarra az interfészre ne tegyünk klasszikus tűzfalat (ip inspect) és ZPF-et is.'
          ]],
          ['table', ['Művelet', 'Jelentése'], [
            ['**inspect**', 'állapottartó vizsgálat: átengedi, és a válaszokat automatikusan visszaengedi'],
            ['**pass**', 'átengedi, de csak ebben az irányban, állapot nélkül (mint az ACL permit)'],
            ['**drop**', 'eldobja (mint az ACL deny); `log`-gal naplózható']
          ]],
          ['ol', [
            '**Zónák** létrehozása (`zone security`).',
            '**Forgalom azonosítása** osztálytérképpel (`class-map type inspect`): MIT figyelünk.',
            '**Szabály** (`policy-map type inspect`): MIT csináljunk vele.',
            '**Zónapár** és a szabály hozzárendelése (`zone-pair security`, `service-policy`): MERRE.',
            '**Interfészek** zónába sorolása (`zone-member security`).'
          ]],
          ['code', 'R1(config)#', `zone security INSIDE
zone security OUTSIDE
class-map type inspect match-any IN-NET
 match protocol http
 match protocol https
 match protocol dns
 match protocol icmp
policy-map type inspect IN-2-OUT
 class type inspect IN-NET
  inspect
 class class-default
  drop
zone-pair security IN-OUT source INSIDE destination OUTSIDE
 service-policy type inspect IN-2-OUT
interface g0/0
 zone-member security INSIDE
interface s0/0/0
 zone-member security OUTSIDE`],
          ['code', 'R1#', `show zone security
show zone-pair security
show policy-map type inspect zone-pair sessions`]
        ]
      }
    ]
  },

  /* =====================================================================
   * SZERVEREK – LINUX
   * ===================================================================== */
  {
    id: 'linux-tortenet',
    targy: 'szerver',
    cim: 'Linux 1. – A Linux története',
    leiras: 'Honnan jön a Linux: UNIX, GNU, Minix, Torvalds – és a licencek, jogviták, védjegy.',
    tema: 'linux-tortenet',
    reszek: [
      {
        cim: 'Hálózati operációs rendszerek',
        blokkok: [
          ['p', 'Két fő irány van: a **Microsoft Windows** alapú és a **Unix/Linux** alapú kiszolgálók. Mindenhol ott vannak a szuperszámítógépektől (tudományos, katonai cél) a nagy- és kisvállalati szervereken át az otthoni mikroszerverekig.'],
          ['key', 'A világ legnagyobb szuperszámítógépeinek (TOP500) operációs rendszere gyakorlatilag kizárólag Linux.']
        ]
      },
      {
        cim: 'Mit jelent a „Linux” név?',
        blokkok: [
          ['ul', [
            'Szigorúan véve a Linux **csak a rendszermag (kernel)**, nem a teljes operációs rendszer.',
            'A kernelt **Linus Torvalds** kezdte fejleszteni **1991**-ben.',
            'A kernel a **GNU projekt** alapprogramjaira épül (pl. `ls`, `echo`, libc), ezért a pontos név **GNU/Linux**.',
            'A köznyelv a teljes rendszert is Linuxnak hívja, a disztribúció nevével együtt (pl. „SuSE Linux”).',
            'A Debian használja a GNU/Linux nevet, a SuSE nem. Torvalds szerint a Linux nem GNU projekt.'
          ]],
          ['p', 'A **disztribúció** olyan összeállítás, amely a Linux kernelt és az alaprendszert használja, a sajátosságát pedig az ezen felül válogatott és testre szabott programok adják. Több száz létezik.']
        ]
      },
      {
        cim: 'Előzmények: a 80-as évek',
        blokkok: [
          ['table', ['Rendszer', 'Jellemző'], [
            ['MS-DOS', 'zárt forráskódú; az IBM PC-kkel árasztotta el a világot'],
            ['Mac OS', 'zárt; a Macintosh jobb gép volt, de drága, és kevés perifériája volt'],
            ['UNIX', 'jó tulajdonságok, de drága, nagygépekre tervezték, zárt forráskód – főleg intézmények, kutatóközpontok használták']
          ]]
        ]
      },
      {
        cim: 'GNU és Minix',
        blokkok: [
          ['ul', [
            ['**GNU projekt** – Richard M. Stallman (RMS), **1983**', [
              'szabad szoftveres mozgalom: szabadon felhasználható, minőségi programok készítése és terjesztése,',
              'saját kernele a **GNU/Hurd** lett volna, de máig nem készült el.'
            ]],
            ['**Minix** – Andrew S. Tanenbaum, **1987**', [
              'Hollandiában élő amerikai professzor írta, **oktatási céllal**, a nulláról,',
              'Intel 8086 processzorra készült,',
              'kb. 12 000 sor, és a **forráskódja nyílt** volt (a könyvével együtt lehetett megkapni),',
              'ez volt az első eset, hogy bárki elolvashatta egy működő operációs rendszer forrását.'
            ]]
          ]],
          ['p', 'A Minix körül kialakult levelezőlisták egyik olvasója volt Linus Torvalds, svéd anyanyelvű finn egyetemista.']
        ]
      },
      {
        cim: 'Licencek',
        blokkok: [
          ['table', ['Licenc', 'Mire vonatkozik', 'Lényege'], [
            ['**GPL** (GNU General Public License)', 'a Linux kernel és a legtöbb GNU program', 'aki terjeszti, köteles a forráskódot (és a módosításait) elérhetővé tenni, hogy bárki megnézhesse, módosíthassa és ugyanilyen feltételekkel továbbadhassa'],
            ['**LGPL** (Lesser GPL)', 'sok programkönyvtár (lib)', 'engedékenyebb a GPL-nél'],
            ['**MIT**', 'X Window System', 'nagyon megengedő']
          ]],
          ['ul', [
            'A kernel **GPL v2** alatt maradt, nem váltott v3-ra: a v3-mal nem lehetne másolásvédett környezetben használni, és több ezer fejlesztő hozzájárulása kellene.',
            'Torvalds 1997-ben: a GPL alá helyezés volt a legjobb döntése.',
            'Méretek: a Red Hat 7.1 (2001) kb. 30 millió kódsor, ebből a kernel csak 8% (2,4 millió). A kernel 2020-ban kb. 27,8 millió sor.'
          ]]
        ]
      },
      {
        cim: 'Jogviták és védjegy',
        blokkok: [
          ['ul', [
            'Az **SCO** (UNIX-szállító) beperelte az **IBM**-et, mondván, UNIX-ból származó kód került a Linux kernelbe.',
            'A **Novell** megtámadta az SCO-t a UNIX jogai miatt, és az SCO **elveszítette** a pert – így az IBM elleni keresetnek sem maradt alapja.',
            'A bizonytalan jogi helyzet miatt jött létre az **OSRM** (Open Source Risk Management): nyílt forrású fejlesztők és felhasználók jogi védelme.',
            'A „Linux” név eleinte nem volt védve. **1994**-ben William R. Della Croce Jr. a saját nevére jegyeztette be, és jogdíjat követelt.',
            'Torvalds és több szervezet fellépett ellene; **1997**-ben nyertek. Azóta a védjegy Torvaldsé, az ügyeket a **Linux Mark Institute (LMI)** intézi.'
          ]]
        ]
      }
    ]
  },

  {
    id: 'linux-jellemzok',
    targy: 'szerver',
    cim: 'Linux 2. – A Linux jellemzői',
    leiras: 'Ki fejleszti a kernelt, mi a kooperatív és a preemptív multitaszk, és hogyan dönt az ütemező.',
    tema: 'linux-jellemzok',
    reszek: [
      {
        cim: 'Öt alaptulajdonság',
        blokkok: [
          ['key', 'A GNU/Linux **nyílt forrású**, **többfeladatos**, **többfelhasználós**, **multiplatformos** és **hálózati** operációs rendszer.']
        ]
      },
      {
        cim: 'Ki fejleszti?',
        blokkok: [
          ['ul', [
            'A kernelt önkéntes csapat fejleszti **Linus Torvalds irányítása alatt** – amit nem így fejlesztenek, nem kerül a kernelbe.',
            'A disztribúciókat hasonló felépítésű, másik csapatok készítik, saját vezetővel.',
            ['Tévhit, hogy főleg éjszakázó egyetemisták írják. A valóság:', [
              'a fejlesztők túlnyomó többsége **fizetésért, munkaidőben**, informatikai nagyvállalatoknál dolgozik rajta,',
              'egy LWN.net felmérés szerint (2.6.19 → 2.6.20) 741 fejlesztő dolgozott egy kiadáson, és az otthoni, hobbi fejlesztők aránya csak kb. 7–11% volt.'
            ]],
            'Élen járó cégek a felmérésben: **Red Hat**, IBM, Novell, Linux Foundation, Intel, Oracle, Google.'
          ]]
        ]
      },
      {
        cim: 'Többfeladatos működés',
        blokkok: [
          ['p', 'Ahány végrehajtó (mag vagy szál) van, annyi feladat futhat valóban egyszerre. Ha több a feladat, **időosztással** kell hozzáférniük a processzorhoz.'],
          ['table', ['', 'Kooperatív', 'Preemptív'], [
            ['Ki dönt a váltásról?', 'maga a feladat: önként lemond (yielding) és újra sorba áll', 'az **ütemező**: a kiosztott idő (**timeslice**) leteltével elveszi a processzort'],
            ['Gyenge pontja', 'egy rosszul megírt vagy végtelen ciklusba került program az egész magot lefoglalja', 'bonyolultabb megvalósítás'],
            ['Példa', 'Mac OS 9 és elődei', 'Linux, Windows, UNIX, modern macOS']
          ]],
          ['p', 'PC-n a 386-os processzor óta lehet Linuxot és UNIX-ot futtatni, mert az elődök nem voltak képesek preemptív működésre.']
        ]
      },
      {
        cim: 'Az ütemező irányelve',
        blokkok: [
          ['p', 'Azt a szabályrendszert, ami szerint az ütemező sorba állítja a folyamatokat, **ütemezési irányelvnek** (scheduler policy) hívjuk. Két ellentétes célt kell egyensúlyozni: **gyors válaszidő** (low latency) és **nagy áteresztőképesség**.'],
          ['table', ['Folyamattípus', 'Jellemző', 'Hogyan kezeli az ütemező'], [
            ['**I/O-függő**', 'kevés számítás, sok várakozás (lemez, billentyűzet, képernyő)', 'előre sorolja: gyakran fut, de rövid ideig – ettől lesz jó a rendszer reakcióideje'],
            ['**Processzorfüggő**', 'sok számítás, folyamatosan le tudná foglalni a processzort', 'hátrébb sorolja: ritkábban fut, de hosszabb időszeletet kap']
          ]],
          ['p', 'A Linux az I/O-függő folyamatoknak kedvez, de a processzorfüggőket sem hanyagolja el. A 2.5 → 2.6 váltáskor (2003 körül) az ütemezőt jelentősen átírták – ez **Molnár Ingo** magyar fejlesztő munkája.']
        ]
      },
      {
        cim: 'Prioritások',
        blokkok: [
          ['ul', [
            'A magasabb prioritású folyamat hamarabb fut; az azonos szinten lévők **round-robin** elv szerint, körbe forogva.',
            'Linuxon a listán előrébb lévők nemcsak hamarabb, hanem **hosszabb időszeletet** is kapnak.',
            '**Dinamikus prioritás**: a kezdeti értéket az ütemező menet közben növelheti vagy csökkentheti, követve, hogy mit csinál éppen a folyamat.',
            'A prioritást a rendszer és a felhasználó is állíthatja.'
          ]],
          ['table', ['Tartomány', 'Értékek', 'Tudnivaló'], [
            ['**nice**', '−20 … +19, alapérték 0', 'a **nagyobb** érték **alacsonyabb** prioritást jelent; UNIX-szabvány'],
            ['**valós idejű**', '0 … 99', 'a valós idejű feladatok megelőzik a normál folyamatokat; a POSIX szabvány szerint készült']
          ]],
          ['code', 'Linux terminál', `# program indítása alacsonyabb prioritással
nice -n 10 ./mentes.sh
# futó folyamat prioritásának átállítása (PID alapján)
renice -n 5 -p 1234`]
        ]
      }
    ]
  },

  {
    id: 'linux-felepites',
    targy: 'szerver',
    cim: 'Linux 3. – Alkalmazása és felépítése',
    leiras: 'Hol használnak Linuxot, miből áll egy disztribúció, és mi van a kernelben.',
    tema: 'linux-felepites',
    reszek: [
      {
        cim: 'Célterületek',
        blokkok: [
          ['ul', [
            'Eredetileg a **386-os processzor védett módjának** tanulmányozására készült.',
            'A közösség elsősorban **kiszolgálókra** (webszerverekre) szánta.',
            'Rengeteg architektúrára átültették (portolták): x86, x86-64, ARM, PowerPC, MIPS, SPARC, Alpha és sok más.',
            '32 és 64 biten is **natívan** fut, nem emulálva.',
            '386-osnál régebbi Intel gépeken nem fut, de a belőle származó **ELKS** kernel igen (16 bites 8086 és 80286).'
          ]],
          ['p', 'A disztribúciók lehetnek általános célúak vagy egy célra kihegyezettek: stabilitás, biztonság, egy adott nyelv vagy régió, valós idejű működés, csak szabad szoftver. Speciális felhasználások: **adatmentés**, hibakeresés, **rendszer-helyreállítás**, partíciókezelés (parted, gparted), biztonsági tesztelés (Kali Linux).']
        ]
      },
      {
        cim: 'Asztali Linux',
        blokkok: [
          ['ul', [
            'Legelterjedtebb grafikus környezetek: **GNOME**, **KDE**, **Cinnamon**.',
            'A legtöbb igényre van megoldás: natív Linuxos változat, hasonló tudású szabad program (Firefox, LibreOffice, GIMP, Pidgin), vagy a windowsos program futtatása **Wine** (ingyenes) vagy CrossOver (üzleti) alatt.',
            'Kevés a profi kiadványszerkesztő és hangszerkesztő – ezeket nem portolták.',
            'A programok a disztribúció **csomagtárolójából** telepíthetők: ellenőrzöttek, teszteltek, az adott disztróra optimalizáltak és **digitálisan aláírtak**.',
            'A közösségi fordítás miatt több nyelven érhető el, mint a kereskedelmi szoftverek.'
          ]],
          ['p', 'Hogy mégsem mindenki ezt használja: a kezelése sokszor eltér a megszokott kereskedelmi rendszerekétől, és néhány program nem vagy csak nehézkesen érhető el rá.']
        ]
      },
      {
        cim: 'Szerver, beágyazott és különleges felhasználás',
        blokkok: [
          ['ul', [
            '**Szerveren** a stabilitása és a hosszú üzemideje miatt népszerű, és mert szerverre többnyire nem kell grafikus felület.',
            'Erre épül a **LAMP**: **L**inux, **A**pache, **M**ySQL, **P**erl/PHP/Python – nagyon sok webes rendszer alapja.',
            '**Beágyazott eszközökön** azért éri meg, mert olcsó és könnyen módosítható: router, tűzfal, NAS, telefon, óra, set-top-box.',
            '**Filmipar**: a Titanic (1997) óta; 2009-re a nagy stúdiók (DreamWorks, Pixar) kb. 95%-ban átálltak.',
            '**Közigazgatás, katonaság**: Brazília, Oroszország (saját katonai disztribúció), India, Franciaország, Németország.'
          ]]
        ]
      },
      {
        cim: 'Egy disztribúció részei',
        blokkok: [
          ['table', ['Réteg', 'Feladata'], [
            ['**Rendszermag (kernel)**', 'adattárolás, folyamatkezelés, memória- és erőforrás-kezelés, hálózati forgalom; megakadályozza a közvetlen hardverhozzáférést és elkülöníti a felhasználókat'],
            ['**Alaprendszer** (rendszerprogramok)', 'a kernel szolgáltatásait **rendszerhívásokon** keresztül használják; az operációs rendszertől elvárt funkciókat adják (pl. `mount`)'],
            ['**Alkalmazások**', 'egy-egy célfeladatot oldanak meg (pl. szövegszerkesztő)'],
            ['Kiegészítők', 'fordítók, programkönyvtárak, dokumentáció']
          ]]
        ]
      },
      {
        cim: 'Mi van a kernelben?',
        blokkok: [
          ['ul', [
            '**Folyamatkezelés** – létrehozza a folyamatokat, és az aktív folyamat váltogatásával megvalósítja a többfeladatos működést.',
            '**Memóriakezelés** – a memóriát és a swap területet osztja szét a folyamatok, a kernel részei és a gyorsítótárak között.',
            '**Eszközvezérlők (driverek)** – nagyon sok van belőlük; a hasonló hardverek driverei csoportokba sorolhatók, és a kernel többi része felé egységesen viselkednek.',
            '**Fájlrendszer-vezérlők** – egységes felületük a **Virtual File System (VFS)**.',
            '**Hálózatkezelés** – a programok felé a **BSD socket** felületen keresztül.'
          ]],
          ['key', 'A két legfontosabb rész a **folyamatkezelés** és a **memóriakezelés** – ezek nélkül semmi sem megy.']
        ]
      },
      {
        cim: 'Kerneltípusok',
        blokkok: [
          ['table', ['Típus', 'Példa'], [
            ['Monolitikus (makrokernel)', 'klasszikus UNIX-ok'],
            ['**Moduláris monolitikus**', '**Linux**'],
            ['Hibrid', 'Windows NT'],
            ['Mikrokernel', 'Minix'],
            ['Exokernel', 'kutatási rendszerek']
          ]],
          ['p', 'A Linux kernel **moduláris monolitikus**: a felhasználói mód felől egységes és védett, de egyes részei (modulok) működés közben betölthetők és eltávolíthatók. Így csak az a driver foglal memóriát, amelyikre tényleg szükség van.'],
          ['code', 'Linux terminál', `# betöltött modulok listája
lsmod
# modul betöltése és eltávolítása
modprobe modulnév
modprobe -r modulnév`]
        ]
      }
    ]
  },
  {
    id: 'linux-fajlok',
    targy: 'szerver',
    cim: 'Linux 4. – A Linux fájljai',
    leiras: 'Az egyetlen könyvtárfa, a szabványos könyvtárak, az elérési utak, a fájl- és lemezkezelő parancsok, a linkek és az eszközfájlok.',
    tema: 'linux-fajlok',
    reszek: [
      {
        cim: 'Egyetlen könyvtárfa',
        blokkok: [
          ['ul', [
            'A Linuxban **nincsenek meghajtóbetűjelek** (C:, D:). Minden fájl egyetlen, a **gyökérből (`/`)** induló fában van.',
            'Mindegy, hol van fizikailag a fájl – másik partíción, pendrive-on, vagy csak a memóriában (virtuális fájl): egy könyvtárba **csatolva** (mount) jelenik meg a fában.',
            'Fájl sokféle lehet: hagyományos fájl, könyvtár, link, eszközfájl, folyamatfájl.',
            'A gyökér szabványos alkönyvtárait a **Filesystem Hierarchy Standard (FHS)** írja le. Nem minden disztribúció követi szigorúan.'
          ]]
        ]
      },
      {
        cim: 'Könyvtárak a gyökérben',
        blokkok: [
          ['table', ['Könyvtár', 'Mi van benne'], [
            ['`/bin`', 'alapprogramok (ls, cp, bash)'],
            ['`/sbin`', 'rendszergazdai programok (fdisk, mkfs)'],
            ['`/etc`', '**beállítófájlok** (fstab, passwd, shadow, hosts)'],
            ['`/root`', 'a **root** felhasználó saját könyvtára'],
            ['`/home`', 'a többi felhasználó saját könyvtára (/home/anna)'],
            ['`/usr`', 'felhasználói programok és könyvtáraik'],
            ['`/var`', '**változó adatok**: naplók (/var/log), várakozási sorok, zárolófájlok'],
            ['`/dev`', 'eszközfájlok'],
            ['`/lib`', 'megosztott programkönyvtárak'],
            ['`/boot`', 'a rendszerindításhoz kellő fájlok: kernel, initrd, GRUB'],
            ['`/tmp`', 'ideiglenes fájlok'],
            ['`/mnt`', 'ideiglenes csatolások helye'],
            ['`/proc`', '**virtuális** fájlrendszer: a kernel itt mutatja a folyamatokat és a hardvert']
          ]],
          ['p', 'Néhány fontos fájl: `/var/log/syslog` (a rendszer naplóbejegyzései), `/var/log/messages` (a kernel üzenetei, egyes rendszereken), `/bin/sh` (a szabványos Bourne shell), `/bin/bash` (a kibővített Bourne Again Shell), `/bin/dash` (a Debian alapértelmezett sh-ja).']
        ]
      },
      {
        cim: 'Elérési utak',
        blokkok: [
          ['table', ['Jelölés', 'Jelentése', 'Példa'], [
            ['**Abszolút** út', '`/`-rel kezdődik, a gyökérből indul; mindegy, hol állsz', '`/var/log/syslog`'],
            ['**Relatív** út', 'az aktuális könyvtárból indul, nincs elején `/`', '`log/syslog`'],
            ['`.`', 'az aktuális könyvtár', '`cp /etc/hosts .`'],
            ['`..`', 'a szülőkönyvtár', '`cd ../kepek`'],
            ['`~`', 'a felhasználó saját könyvtára', 'annánál `/home/anna`, rootnál `/root`']
          ]],
          ['p', 'Hogy most hol állsz, a `pwd` (print working directory) parancs írja ki; a legtöbb rendszeren a promptban is látszik.']
        ]
      },
      {
        cim: 'Fájl- és lemezkezelő parancsok',
        blokkok: [
          ['code', 'Linux terminál', `cd /etc                  # könyvtárváltás
ls -l                    # részletes lista
cp forras.txt cel.txt    # másolás (könyvtárba: cp forras.txt mappa/)
cp -r mappa masolat      # könyvtár másolása mindenestül
mv regi.txt uj.txt       # áthelyezés vagy átnevezés
rm fajl.txt              # fájl törlése
rm -r mappa              # könyvtár törlése mindenestül – óvatosan!
mkdir uj_mappa           # könyvtár létrehozása
rmdir ures_mappa         # ÜRES könyvtár törlése
touch ures.txt           # üres fájl létrehozása`],
          ['code', 'Linux terminál (root)', `fdisk -l                 # lemezek és partíciók listája
cfdisk /dev/sdb          # „menüs” partícionálás
mkfs.ext4 /dev/sdb1      # formázás ext4-re
fsck.ext4 /dev/sdb1      # ellenőrzés – csak csatolatlanul!
mount /dev/sdb1 /mnt     # csatolás a /mnt könyvtárba
umount /mnt              # lecsatolás
mount                    # mi van most csatolva
df -h                    # foglaltság, olvasható mértékegységgel
cat /etc/fstab           # induláskor csatolandó fájlrendszerek`],
          ['key', 'Az `fsck`-t csak **csatolatlan** vagy csak olvashatóan csatolt fájlrendszeren szabad futtatni, különben több kárt okozhat, mint hasznot.']
        ]
      },
      {
        cim: 'Fájltípusok az ls -l kimenetében',
        blokkok: [
          ['p', 'Az `ls -l` minden sora a fájl típusával kezdődik, utána jön a 3 × 3 jogosultságbit (tulajdonos, csoport, mások – részletesen a Linux 8. jegyzetben), a végén egy `+`, ha ACL is vonatkozik rá.'],
          ['table', ['Első karakter', 'Típus'], [
            ['`-`', 'hagyományos fájl'],
            ['`d`', 'könyvtár (directory)'],
            ['`l`', 'szimbolikus link'],
            ['`c`', 'karakteres eszköz: bájtonként kezeli az adatot (terminál, soros port)'],
            ['`b`', 'blokkos eszköz: blokkonként kezeli az adatot (merevlemez)']
          ]]
        ]
      },
      {
        cim: 'Hard link és szimbolikus link',
        blokkok: [
          ['table', ['', 'Hard link', 'Szimbolikus link (symlink)'], [
            ['Mi ez?', 'újabb fájlbejegyzés **ugyanarra az adatra**', 'kis fájl, amely csak egy **elérési utat** tárol'],
            ['Más fájlrendszerre mutathat?', 'nem, csak azonos fájlrendszeren belül', 'igen'],
            ['Ha törlik az eredetit', 'az adat megmarad, a többi bejegyzésen át elérhető', 'a link **törött** lesz (de ha a fájl visszakerül, újra él)'],
            ['Mikor szabadul fel a hely?', 'ha már egy bejegyzés sem mutat rá, és egy folyamat sem használja', '–'],
            ['Létrehozás', '`ln eredeti uj`', '`ln -s eredeti uj`']
          ]],
          ['code', 'Linux terminál', `ln /home/anna/adat.txt /home/anna/masik_nev.txt
ln -s /etc/nginx/nginx.conf ~/nginx.conf`]
        ]
      },
      {
        cim: 'Eszközfájlok',
        blokkok: [
          ['p', 'A Linuxban a **hardver is fájl**: a /dev könyvtárban jelenik meg, és fájlként olvasható, írható.'],
          ['table', ['Eszközfájl', 'Mi ez'], [
            ['`/dev/sda`, `/dev/sda1`', 'az első lemez és annak első partíciója'],
            ['`/dev/null`', '„fekete lyuk”: mindent elnyel, olvasva üres'],
            ['`/dev/zero`', 'végtelen sok nullabájt forrása'],
            ['`/dev/random`, `/dev/urandom`', 'véletlen számok forrása'],
            ['`/dev/loop0`', 'hurokeszköz: egy fájlt (pl. ISO-t) eszközként mutat'],
            ['`/dev/md0`', 'az első szoftveres RAID-tömb'],
            ['`/dev/tty1`', 'az első karakteres konzol']
          ]],
          ['code', 'Linux terminál', `# a hibaüzenetek eldobása
find / -name "*.conf" 2>/dev/null`]
        ]
      }
    ]
  },
  {
    id: 'linux-disztribuciok',
    targy: 'szerver',
    cim: 'Linux 5. – Disztribúciók',
    leiras: 'Mi a disztribúció, miben különböznek egymástól, milyen csomagkezelőket használnak, és melyiket mire érdemes választani.',
    tema: 'linux-disztro',
    reszek: [
      {
        cim: 'Mi a disztribúció?',
        blokkok: [
          ['p', 'A **disztribúció** olyan összeállítás, amely egy **használatra kész** Linux (GNU/Linux) operációs rendszert és hozzá **válogatott programokat** tartalmaz. A kernel mindegyikben közös, a köré épített válogatás és a karbantartás módja tér el.']
        ]
      },
      {
        cim: 'Miben különböznek?',
        blokkok: [
          ['ul', [
            '**Célközönség**: kezdők, profik, rendszergazdák, kísérletezők, régi vagy gyenge gépek.',
            '**Beállítás módja**: minden grafikus felületen, vagy a beállítófájlok szerkesztésével.',
            '**Frissesség vagy stabilitás**: mindig a legújabb programok, vagy jól kitesztelt, de kissé régebbi csomagok.',
            '**Felület**: grafikus asztal, vagy csak karakteres konzol.',
            '**Csomagkezelő**: hogyan telepít, frissít és távolít el programokat.',
            '**Könyvtárszerkezet**: többnyire hasonló, de lehetnek eltérések (a GoboLinux például teljesen máshogy épül fel).',
            '**Kiadási ciklus**: fix (pl. félévente új kiadás), vagy kötetlen, folyamatos (rolling).',
            '**Terjesztés**: kereskedelmi (fizetős támogatással) vagy közösségi; vállalati vagy otthoni felhasználásra.'
          ]],
          ['p', 'A legtöbb disztribúcióban közös, hogy komolyan veszik a biztonságot: az ismert hibák javítását **gyorsan, csomagfrissítésként** adják ki.']
        ]
      },
      {
        cim: 'Csomagkezelők',
        blokkok: [
          ['table', ['Család', 'Példák', 'Csomag', 'Telepítés'], [
            ['Debian', 'Debian, Ubuntu, Linux Mint, Kali', '.deb (dpkg)', '`apt install csomag`'],
            ['Red Hat', 'RHEL, Fedora, Rocky, AlmaLinux', '.rpm', '`dnf install csomag`'],
            ['SUSE', 'openSUSE, SLES', '.rpm', '`zypper install csomag`'],
            ['Arch', 'Arch Linux, Manjaro', 'pacman-csomag', '`pacman -S csomag`']
          ]],
          ['code', 'Debian, Ubuntu', `apt update          # a csomaglisták frissítése
apt upgrade         # a telepített csomagok frissítése
apt install nginx   # telepítés
apt remove nginx    # eltávolítás`]
        ]
      },
      {
        cim: 'Kernel és hardvertámogatás',
        blokkok: [
          ['ul', [
            'A kernel közös, de a disztribúciók eltérhetnek a **kernel verziójában**.',
            'A **vanilla** kernel a hivatalosan kiadott, módosítatlan változat; sok disztribúció saját javításokkal módosítja.',
            'Mivel a hardvertámogatás a kernelből jön, ami az egyik disztribúció alatt működik, az elvileg bármelyik másik alatt is működésre bírható (ugyanazon az architektúrán).',
            'Célplatform szerint: **szerver**, **asztali** és **beágyazott** (router, tűzfal, NAS) disztribúciók.'
          ]]
        ]
      },
      {
        cim: 'Különleges célú disztribúciók',
        blokkok: [
          ['table', ['Cél', 'Példa'], [
            ['Biztonsági tesztelés, etikus hekkelés', 'Kali Linux'],
            ['Hang- és videóstúdió', 'AV Linux'],
            ['Tűzfal, router', 'LEAF, OpenWrt, pfSense (ez utóbbi FreeBSD-alapú)'],
            ['Hálózati tárhely (NAS)', 'EasyNAS, TrueNAS'],
            ['Szerver', 'Debian, Ubuntu Server, Rocky Linux'],
            ['Kisgép, oktatás', 'Raspberry Pi OS']
          ]],
          ['key', 'Szerverre **stabil, hosszú támogatású** kiadást választunk (pl. Debian stable, Ubuntu LTS), mert ott a kiszámíthatóság fontosabb a legújabb funkcióknál.']
        ]
      }
    ]
  },
  {
    id: 'linux-rendszerindulas',
    targy: 'szerver',
    cim: 'Linux 6. – Rendszerindulás és felületek',
    leiras: 'A bekapcsolástól a bejelentkezésig: BIOS, GRUB, kernel, init és systemd, futási szintek, karakteres és grafikus felületek.',
    tema: 'linux-indulas',
    reszek: [
      {
        cim: 'A hardver a bekapcsolás után',
        blokkok: [
          ['ol', [
            'A tápegység alaphelyzetbe hozza az elektronikát.',
            'A processzor önteszt után megkeresi a memóriát.',
            'Elindul a **BIOS** (vagy UEFI): teszteli az alaplapi és bővítőeszközöket, kiosztja az erőforrásokat, betölti a kártyák saját BIOS-ait.',
            'A beállítások szerinti **első rendszerindító eszközről** betölti a **bootloadert** (merevlemeznél az MBR-ből).',
            'A bootloader betölt egy operációs rendszert.'
          ]]
        ]
      },
      {
        cim: 'Bootloader és kernel',
        blokkok: [
          ['ul', [
            'Bootloaderek: **GRUB** (ma szinte egyeduralkodó), LILO (régi), syslinux (partícionálatlan eszközökről, pl. pendrive-ról).',
            'A GRUB betölti a **kernelt** és az **initrd**-t (kezdeti ramdiszk), majd átadja a vezérlést a kernelnek.',
            'A kernel az initrd-ből betölti az induláshoz kellő **modulokat** (pl. a lemezvezérlő driverét).',
            'Csak olvashatóan csatolja a **gyökér-fájlrendszert**, ellenőrzi, majd elindítja az **init**et.'
          ]],
          ['table', ['GRUB-rész', 'Hol van', 'Ha itt akad el'], [
            ['Stage 1', 'az MBR-ben', 'csak egy villogó kurzor látszik'],
            ['Stage 1.5', 'az MBR utáni szektorokban, GPT-n egy külön bios_grub partíción; már érti a fájlrendszert', '`grub rescue>` prompt'],
            ['Stage 2', 'a /boot/grub-ban; menüt ad, többféle rendszert és kernelt indít', 'a menüpont szerkeszthető (`e`), vagy GRUB parancssor']
          ]],
          ['p', '**Kernel panic** akkor lép fel, ha a kernel nem tudja csatolni a gyökér-fájlrendszert (nem látja a lemezt: hiányzó modul, rossz paraméter vagy initrd; vagy sérült a fájlrendszer), illetve ha a kernel egy része összeomlik. Ilyenkor a rendszer megáll.']
        ]
      },
      {
        cim: 'Az init és a futási szintek',
        blokkok: [
          ['p', 'A kernel után az **init** az első folyamat (**PID 1**): csatolja a fájlrendszereket, és a **futási szintnek** megfelelően elindítja vagy leállítja a szolgáltatásokat. Fajtái: **SysV init** (a legrégebbi), Upstart, **systemd** (ma a legtöbb disztribúción; a Debian a 8-as verzió óta ezt használja).'],
          ['table', ['Futási szint', 'Jelentése', 'systemd-ben'], [
            ['0', '**leállítás**', 'poweroff.target'],
            ['1', '**egyfelhasználós** karbantartó mód (csak root, hálózat nélkül)', 'rescue.target'],
            ['2–5', 'többfelhasználós módok, disztribúciónként eltérő céllal (2: többnyire többfelhasználós)', 'multi-user.target, graphical.target'],
            ['6', '**újraindítás**', 'reboot.target']
          ]]
        ]
      },
      {
        cim: 'Szolgáltatások kezelése',
        blokkok: [
          ['p', '**SysV init**: a szkriptek az `/etc/init.d`-ben vannak; az `/etc/rcN.d` könyvtárakban rájuk mutató szimbolikus linkek jelzik, mi induljon az N. futási szinten. A linkeket az `update-rc.d` kezeli. Futási szint váltása: `init 1`, `init 6` …'],
          ['code', 'SysV init', `/etc/init.d/ssh start
/etc/init.d/ssh stop
/etc/init.d/ssh restart
/etc/init.d/ssh status`],
          ['p', '**systemd**: nem linkeket kell kézzel létrehozni, hanem paranccsal engedélyezni vagy tiltani. Alapparancsa a `systemctl`.'],
          ['code', 'systemd', `systemctl start ssh        # indítás most
systemctl stop ssh         # leállítás
systemctl restart ssh      # újraindítás
systemctl status ssh       # állapot és utolsó naplósorok
systemctl enable ssh       # induljon a rendszerrel
systemctl disable ssh      # ne induljon a rendszerrel
systemctl is-enabled ssh   # elindul-e a rendszerrel?`],
          ['key', 'A **start** csak most indít el; az **enable** a következő indításoktól. Új szolgáltatásnál általában mindkettő kell (`systemctl enable --now ssh`).']
        ]
      },
      {
        cim: 'Karakteres felületek',
        blokkok: [
          ['ul', [
            'Az init végül elindítja a felhasználói felületet: a **getty** a karakteres bejelentkezést, egy **display manager** a grafikusat.',
            'Egy képernyő, de alapból **6 párhuzamos konzol** (`/dev/tty1` … `/dev/tty6`). Váltás: **Alt+F1…F6**, grafikus felületről **Ctrl+Alt+F1…F6**.',
            'Távoli karakteres elérés: **SSH** (a Telnet titkosítatlan, ne használd).',
            'A **screen** virtuális terminált ad: leválhatsz róla, a benne futó program közben tovább fut.'
          ]],
          ['code', 'screen', `screen                 # új screen indítása
screen -dmS mentes     # „mentes” nevű screen a háttérben
# Ctrl+A, majd D       → leválás (a program fut tovább)
screen -r mentes       # visszacsatlakozás`]
        ]
      },
      {
        cim: 'A grafikus felület rétegei',
        blokkok: [
          ['table', ['Réteg', 'Feladata', 'Példák'], [
            ['**X szerver**', 'képernyő, billentyűzet, egér; magában csak egy üres háttér és egy egérmutató. A `DISPLAY` változó mondja meg, melyik X szerveren jelenjen meg egy program.', 'Xorg (régen XFree86); újabban Wayland'],
            ['**Display manager**', 'grafikus bejelentkezés; rootként fut, de a munkamenetet már a felhasználó nevében indítja', 'GDM, LightDM, SDDM (KDM), XDM'],
            ['**Window manager**', 'az ablakok kezelése és kinézete: mozgatás, átméretezés, keret, gombok', 'IceWM, Fluxbox, Metacity, Openbox'],
            ['**Asztali környezet**', 'összehangolt csomag: display manager, window manager, panelek, alapprogramok', 'GNOME, KDE Plasma, Cinnamon, Xfce, MATE']
          ]]
        ]
      }
    ]
  },
  {
    id: 'linux-shell',
    targy: 'szerver',
    cim: 'Linux 7. – Shell, folyamatok, szövegkezelés',
    leiras: 'Mire való a shell, hogyan kezeld a folyamatokat, hogyan irányítsd át a be- és kimenetet, és melyik szövegszűrő mire jó.',
    tema: 'linux-shell',
    reszek: [
      {
        cim: 'A shell',
        blokkok: [
          ['ul', [
            'A **shell** (parancsértelmező) fogadja és végrehajtja a parancsokat. Van **karakteres** (gépelt parancsok) és **grafikus** (egér, érintés) shell.',
            'Gyakori karakteres shellek: `sh` (Bourne shell), `bash` (Bourne Again Shell), `dash`. Egyszerre több is telepítve lehet.',
            'Hogy ki melyik shellt kapja, az **/etc/passwd** fájlban, a sora utolsó mezőjében van megadva.',
            'Kilépés: `exit`, `logout` vagy **Ctrl+D** (fájlvége jel, sor elején).',
            'A shell indításkor saját másolatot kap a **környezeti változókról**.'
          ]],
          ['table', ['', 'Belső parancs', 'Külső parancs'], [
            ['Mi ez?', 'maga a shell hajtja végre', 'önálló programfájl'],
            ['Példa', '`cd`, `echo`, `exit`, `jobs`', '`ls`, `cp`, `grep`'],
            ['Hol keresi', '–', 'a **PATH** változóban felsorolt könyvtárakban']
          ]],
          ['code', 'Linux terminál', `echo $PATH        # hol keresi a shell a programokat
type cd           # cd is a shell builtin
type ls           # ls is /usr/bin/ls
./szkript.sh      # az aktuális könyvtár nincs a PATH-ban!`]
        ]
      },
      {
        cim: 'Folyamatok',
        blokkok: [
          ['ul', [
            'Minden futó program egy **folyamat** (processz), saját azonosítóval (**PID**).',
            'A folyamatok **fát** alkotnak, a gyökere az **init** (PID 1). A shellből indított programok szülője a shell; ha a shellt bezárod, a gyerekei is leállnak.',
            '**Interaktív** folyamat: a felhasználó indítja, az ő nevében fut, ő kezeli. **Szolgáltatás**: az init indítja, a kimenete naplóba megy.',
            'A kernel a folyamatok adatait a **/proc** könyvtárban mutatja fájlokként.'
          ]],
          ['table', ['Billentyű vagy parancs', 'Mit csinál'], [
            ['**Ctrl+C**', 'megszakítja az előtérben futó programot'],
            ['**Ctrl+Z**', 'felfüggeszti (megállítja)'],
            ['`jobs`', 'kilistázza a shell háttérben futó és felfüggesztett feladatait'],
            ['`bg`', 'a felfüggesztett programot a háttérben futtatja tovább'],
            ['`fg`', 'előtérbe hozza'],
            ['`parancs &`', 'eleve a háttérben indítja'],
            ['`ps aux`', 'az összes folyamat részletesen'],
            ['`pstree`', 'a folyamatok fája'],
            ['`top`, `htop`', 'folyamatosan frissülő lista, terhelés szerint'],
            ['`kill PID`', 'leállítási jelet küld; `kill -9 PID` azonnal kilövi'],
            ['`nice`, `renice`', 'a folyamat prioritása (−20 … 19; a nagyobb szám kisebb prioritás)']
          ]]
        ]
      },
      {
        cim: 'Be- és kimenet átirányítása',
        blokkok: [
          ['p', 'Minden programnak van **bemenete** (alapból a billentyűzet), **alapkimenete** (1, alapból a képernyő) és **hibakimenete** (2, szintén a képernyő).'],
          ['table', ['Jelölés', 'Jelentése', 'Példa'], [
            ['`< fájl`', 'a bemenet fájlból jön', '`bc < szamolas.txt`'],
            ['`> fájl`', 'a kimenet fájlba megy, **felülírja**', '`ls > lista.txt`'],
            ['`>> fájl`', 'a kimenet a fájl **végéhez fűződik**', '`date >> naplo.txt`'],
            ['`|` (pipe)', 'az első program kimenete a második bemenete', '`ls /etc | grep conf`'],
            ['`2> fájl`', 'csak a hibakimenet megy a fájlba', '`find / -name x 2> hibak.txt`'],
            ['`2>&1`', 'a hibakimenet is oda megy, ahová az alapkimenet', '`find / -name x > minden.txt 2>&1`'],
            ['`2>/dev/null`', 'a hibaüzenetek eldobása', '`find / -name x 2>/dev/null`']
          ]]
        ]
      },
      {
        cim: 'Szövegszűrők',
        blokkok: [
          ['p', 'Szinte minden program szöveget ír ki, ezért a szűrőkkel bármilyen kimenet a kívánt formára hozható. A szöveg **sorokból** áll (a sor a sorvége jelig, `\\n`-ig tart), a sor **szavakból** (szóközzel vagy tabulátorral határolt részek).'],
          ['table', ['Parancs', 'Mire jó', 'Hasznos kapcsolók'], [
            ['`grep minta`', 'csak a mintát tartalmazó sorokat engedi át', '`-v` fordítva, `-i` kis/nagybetű mindegy, `-c` darabszám, `-C 2` ±2 sor környezet'],
            ['`cut`', 'mezőket vág ki a sorokból', '`-d:` elválasztó, `-f1` vagy `-f2-3` mezők'],
            ['`sed`', 'szöveget cserél (és még sok mást)', '`s/régi/új/g` csere, `-i` a fájlt helyben módosítja'],
            ['`wc`', 'számol', '`-l` sorok, `-w` szavak, `-c` bájtok, `-L` leghosszabb sor'],
            ['`cat`', 'kiírja a fájlt vagy a bemenetet', '`-n` sorszámmal'],
            ['`more`', 'képernyőnként lapoz', 'Enter: 1 sor, szóköz: 1 oldal, q: kilépés'],
            ['`less`', 'okosabb a more-nál: visszafelé is lapoz, keres', '`/szó` keresés'],
            ['`head`, `tail`', 'a fájl eleje, vége (alapból 10 sor)', '`-n 5` sorok száma, `tail -f` élő követés'],
            ['`awk`', '„mindenes”: mezőkre bont, formáz, csoportosít', '`awk -F: \'{print $1}\'`']
          ]],
          ['code', 'Linux terminál', `# felhasználónevek az /etc/passwd-ből
cut -d: -f1 /etc/passwd
# hány felhasználó shellje a bash?
grep -c "/bin/bash" /etc/passwd
# a rendszernapló élő követése, csak a hibák
tail -f /var/log/syslog | grep -i error
# csere egy fájl másolatában
sed "s/alma/korte/g" be.txt > ki.txt
# hány folyamat fut?
ps aux | wc -l`]
        ]
      },
      {
        cim: 'Súgó: a man',
        blokkok: [
          ['p', 'Minden csomagból telepített programnak van kézikönyvoldala: `man parancs`. A kézikönyvek fejezetekre vannak osztva (1: felhasználói parancsok, 5: fájlformátumok, 8: rendszergazdai parancsok …). Ha egy névhez több oldal tartozik, megadható a fejezet: `man 5 passwd` a fájl formátumát, `man 1 passwd` a parancsot írja le. Kilépés: `q`.']
        ]
      }
    ]
  },
  {
    id: 'linux-felhasznalok',
    targy: 'szerver',
    cim: 'Linux 8. – Felhasználók és jogosultságok',
    leiras: 'Felhasználók és csoportok kezelése, a passwd és a shadow fájl, jelszólejárat, felhasználóváltás és a fájljogosultságok.',
    tema: 'linux-jogok',
    reszek: [
      {
        cim: 'A fontos fájlok',
        blokkok: [
          ['table', ['Fájl', 'Mi van benne', 'Ki olvashatja'], [
            ['`/etc/passwd`', 'a fiókok adatai: név, UID, GID, teljes név, saját könyvtár, shell', 'mindenki'],
            ['`/etc/shadow`', 'a jelszóhash-ek és a lejárati adatok', 'csak a root'],
            ['`/etc/group`', 'a csoportok és a tagjaik', 'mindenki'],
            ['`/etc/login.defs`', 'alapbeállítások: jelszólejárat, UID-tartomány, hash-algoritmus', 'mindenki'],
            ['`/etc/skel`', 'ezt másolja az új felhasználó saját könyvtárába', '–']
          ]],
          ['code', '/etc/passwd egy sora', `anna:x:1001:1001:Kiss Anna:/home/anna:/bin/bash
# név : x (a jelszó a shadow-ban) : UID : GID : teljes név : saját könyvtár : shell`],
          ['p', 'Régen a jelszó is a passwd-ben volt, de azt mindenki olvashatja, ezért a hash átkerült a csak root által olvasható **shadow** fájlba.']
        ]
      },
      {
        cim: 'A shadow fájl mezői',
        blokkok: [
          ['ol', [
            'Felhasználónév',
            'Jelszóhash (ha `!`-lel kezdődik, a fiók **zárolva** van)',
            'Az utolsó jelszócsere napja, 1970. január 1-jétől számolva',
            'Legalább ennyi napnak kell eltelnie a következő cseréig',
            'Legfeljebb ennyi napig érvényes a jelszó',
            'Ennyi nappal a lejárat előtt figyelmeztet',
            'A lejárat után ennyi nap múlva zárolja a fiókot (inaktív napok)',
            'A fiók lejárata, 1970. január 1-jétől számolt napban'
          ]]
        ]
      },
      {
        cim: 'Felhasználók és csoportok kezelése',
        blokkok: [
          ['code', 'Linux terminál (root)', `adduser anna                       # Debian: kérdez, saját könyvtárat is csinál
useradd -m -s /bin/bash -G info anna  # minden rendszeren, kapcsolókkal
passwd anna                        # jelszó beállítása
usermod -aG sudo anna              # csoport hozzáadása (-a nélkül a többi elvész!)
usermod -s /bin/zsh anna           # shell módosítása
usermod -L anna                    # zárolás
userdel -r anna                    # törlés a saját könyvtárral együtt
groupadd info                      # csoport létrehozása (Debianon: addgroup)
gpasswd -a anna info               # tag hozzáadása a csoporthoz
gpasswd -d anna info               # tag eltávolítása
getent passwd anna                 # anna sora a passwd adatbázisból
id anna                            # UID, GID és csoportok
chfn -f "Kiss Anna" anna           # teljes név módosítása`],
          ['table', ['useradd kapcsoló', 'Jelentése'], [
            ['`-m`', 'létrehozza a saját könyvtárat'],
            ['`-d /home/x`', 'a saját könyvtár helye'],
            ['`-s /bin/bash`', 'a shell'],
            ['`-g csoport`', 'az elsődleges csoport'],
            ['`-G a,b`', 'további csoportok'],
            ['`-c "Név"`', 'megjegyzés, teljes név'],
            ['`-u 1500`', 'a UID']
          ]],
          ['key', 'Az új csoporttagság csak az **újbóli bejelentkezés** után érvényes.']
        ]
      },
      {
        cim: 'Jelszólejárat és zárolás',
        blokkok: [
          ['table', ['Parancs', 'Mit csinál'], [
            ['`chage -l anna`', 'kiírja a lejárati beállításokat'],
            ['`chage -M 90 anna`', 'a jelszó legfeljebb 90 napig érvényes'],
            ['`chage -m 1 anna`', 'legalább 1 napig nem cserélheti újra'],
            ['`chage -W 7 anna`', '7 nappal a lejárat előtt figyelmeztet'],
            ['`chage -I 10 anna`', 'a lejárat után 10 nappal zárol'],
            ['`chage -E 2027-06-30 anna`', 'ezen a napon lejár a fiók'],
            ['`passwd -l anna` / `-u`', 'zárolja / feloldja a jelszót'],
            ['`passwd -e anna`', 'azonnal lejáratja: következő belépéskor cserélni kell'],
            ['`passwd -d anna`', 'törli a jelszót'],
            ['`passwd -S anna`', 'a jelszó állapota röviden']
          ]],
          ['p', 'A jelszó zárolása az SSH-kulcsos belépést nem tiltja. Teljes kitiltáshoz a fiókot is le kell járatni: `usermod -L -e 1970-01-02 anna`.']
        ]
      },
      {
        cim: 'Felhasználóváltás',
        blokkok: [
          ['table', ['Parancs', 'Mit csinál', 'Kinek a jelszavát kéri'], [
            ['`su anna`', 'anna lesz a felhasználó, a környezet marad', 'annáét (rootként semmit)'],
            ['`su - anna`', 'anna teljes bejelentkezési környezetét adja (saját könyvtár, változók)', 'annáét'],
            ['`sudo parancs`', 'egyetlen parancsot futtat rootként', 'a sajátodat (ha a sudo csoport tagja vagy)'],
            ['`sg info`', 'az info csoport jogaival indít shellt', '–']
          ]]
        ]
      },
      {
        cim: 'Fájljogosultságok',
        blokkok: [
          ['p', 'Minden fájlnak van **tulajdonosa** (u), **csoportja** (g), és vannak a **többiek** (o). Mindhárom kaphat **olvasási (r)**, **írási (w)** és **futtatási (x)** jogot.'],
          ['table', ['Jog', 'Fájlon', 'Könyvtáron', 'Érték'], [
            ['r', 'olvashatja', 'listázhatja a tartalmát', '4'],
            ['w', 'módosíthatja', 'létrehozhat és törölhet benne fájlt', '2'],
            ['x', 'futtathatja', 'beléphet (`cd`)', '1']
          ]],
          ['p', 'A számot csoportonként összeadjuk: `rwx` = 4+2+1 = 7, `r-x` = 5, `r--` = 4. Így `rwxr-xr-x` = **755**, `rw-r--r--` = **644**, `rwxr-x---` = **750**.'],
          ['code', 'Linux terminál', `chmod 755 szkript.sh        # rwxr-xr-x
chmod u+x szkript.sh        # a tulajdonos kap futtatási jogot
chmod go-w jelentes.txt     # a csoport és a többiek elveszítik az írást
chown anna:info jelentes.txt  # tulajdonos és csoport egyszerre
ls -l jelentes.txt          # ellenőrzés`],
          ['key', 'Egy könyvtárba belépni és a tartalmát listázni **r és x** joggal lehet.']
        ]
      },
      {
        cim: 'Elfelejtett root jelszó',
        blokkok: [
          ['p', 'Ha fizikailag hozzáférsz a géphez, a root jelszó visszaállítható. Éppen ezért kell a szervereket fizikailag is védeni, és a GRUB menüt jelszóval zárni.'],
          ['ol', [
            'A GRUB menüben állj a rendszerre, és nyomd meg az `e` billentyűt.',
            'A `linux` kezdetű sor végére írd be: `init=/bin/bash`, majd indíts Ctrl+X-szel.',
            'Shellt kapsz jelszó nélkül, de a gyökér csak olvasható: `mount -o remount,rw /`.',
            'Adj új jelszót: `passwd`.',
            'Írd ki a lemezre a változást (`sync`), csatold vissza csak olvashatóra (`mount -o remount,ro /`), és indítsd újra a gépet.'
          ]]
        ]
      }
    ]
  },

  /* =====================================================================
   * SZERVEREK – WINDOWS
   * ===================================================================== */
  {
    id: 'windows-server',
    targy: 'windows',
    cim: 'Windows Server 1. – Kiadások, telepítés, kezelés',
    leiras: 'Melyik kiadás mire jó, mi a Server Core, hogyan telepítünk szerepköröket, és milyen eszközökkel kezeljük, figyeljük, mentjük a szervert.',
    tema: 'win-server',
    reszek: [
      {
        cim: 'Kiadások és licencelés',
        blokkok: [
          ['table', ['Kiadás', 'Mire való', 'Virtualizációs jog'], [
            ['Standard', 'Kevés virtuális géppel vagy fizikai gépen futó szerver', 'licencenként **2** Windows Server VM'],
            ['Datacenter', 'Erősen virtualizált környezet, fejlett tárolási és hálózati funkciók (pl. Storage Spaces Direct)', '**korlátlan** Windows Server VM'],
            ['Essentials', 'Kisvállalat, kevés felhasználó', 'korlátozott']
          ]],
          ['ul', [
            'A licenc **magalapú**: a fizikai processzormagok után fizetünk, processzoronként legalább 8, szerverenként legalább 16 magra.',
            'Ezen felül minden felhasználónak vagy eszköznek, amely a szervert használja, **ügyfél-hozzáférési licenc (CAL)** kell.'
          ]]
        ]
      },
      {
        cim: 'Telepítési módok',
        blokkok: [
          ['table', ['Mód', 'Jellemző'], [
            ['Asztali élmény (Desktop Experience)', 'Teljes grafikus felület, könnyebb kezdeni vele'],
            ['Server Core', 'Nincs asztal, csak parancssor: **kisebb támadási felület**, kevesebb frissítés és újraindítás, kevesebb erőforrás']
          ]],
          ['p', 'Server Core-on az első beállításokat (gépnév, IP-cím, tartományba léptetés, frissítések, távoli elérés) a `sconfig` menüje adja, a többit PowerShellből vagy távolról, grafikus eszközökkel végezzük.'],
          ['key', 'A Server Core nem „butább” szerver: ugyanazokat a szerepköröket futtatja, csak a helyi grafikus felület hiányzik. Éles szervernek ez az ajánlott mód.']
        ]
      },
      {
        cim: 'Szerepkörök és szolgáltatások',
        blokkok: [
          ['ul', [
            '**Szerepkör (role)**: a szerver fő feladata a hálózat felé, pl. AD DS, DNS, DHCP, fájlszerver, IIS (webszerver), Hyper-V, WSUS, WDS.',
            '**Szolgáltatás (feature)**: kiegészítő képesség, pl. BitLocker, feladatátvételi fürt (Failover Clustering), Windows Server Backup, .NET.'
          ]],
          ['code', 'PowerShell', `# mi van telepítve, és mi telepíthető
Get-WindowsFeature
# DHCP-szerepkör a kezelőeszközeivel együtt
Install-WindowsFeature DHCP -IncludeManagementTools
# eltávolítás
Uninstall-WindowsFeature Web-Server`]
        ]
      },
      {
        cim: 'Távoli kezelés',
        blokkok: [
          ['table', ['Eszköz', 'Mire jó'], [
            ['Kiszolgálókezelő (Server Manager)', 'Több szerver szerepkörei, állapota egy helyen'],
            ['Windows Admin Center', 'Böngészős kezelőfelület, Server Core-hoz is'],
            ['RSAT', 'A grafikus kezelőeszközök (pl. AD-felhasználók, DNS, DHCP) egy Windows-kliensen'],
            ['PowerShell-távelérés (WinRM)', 'Parancsok távoli futtatása, TCP **5985** (HTTP) és **5986** (HTTPS)'],
            ['Távoli asztal (RDP)', 'Teljes asztal távolról, TCP **3389**']
          ]],
          ['code', 'PowerShell', `# interaktív munkamenet egy távoli szerveren
Enter-PSSession -ComputerName SRV01
# ugyanaz a parancs több szerveren egyszerre
Invoke-Command -ComputerName SRV01, SRV02 -ScriptBlock { Get-Service Spooler }`]
        ]
      },
      {
        cim: 'Figyelés és hibakeresés',
        blokkok: [
          ['ul', [
            '**Eseménynapló (Event Viewer)**: Rendszer, Alkalmazás és Biztonsági napló. A biztonsági naplóban a **4624** sikeres, a **4625** sikertelen bejelentkezés.',
            '**Szolgáltatások**: `Get-Service`, `Restart-Service`, vagy a services.msc.',
            '**Sérült rendszerfájlok**: `sfc /scannow` ellenőrzi és javítja őket.',
            '**Frissítések központilag**: a **WSUS** letölti és jóváhagyás után kiosztja a frissítéseket a gépeknek.',
            '**Telepítés hálózatról**: a **WDS** PXE-vel, hálózati rendszerindítással telepít operációs rendszert.'
          ]]
        ]
      },
      {
        cim: 'Tárolás, mentés, magas rendelkezésre állás',
        blokkok: [
          ['ul', [
            '**NTFS**: az általános fájlrendszer, jogosultságokkal, tömörítéssel, titkosítással.',
            '**ReFS**: nagy kötetekhez és virtuálisgép-tárhoz; javítja az adatsérülést, de például a rendszerindító kötetre nem jó.',
            '**Tárolóhelyek (Storage Spaces)**: több lemezből készít tárolókészletet, tükrözéssel vagy paritással.',
            '**BitLocker**: teljes kötet titkosítása, a kulcs a TPM-ben; a helyreállítási kulcsot biztonságos helyre kell menteni.',
            '**Windows Server Backup** (`wbadmin`): teljes, kötet- vagy rendszerállapot-mentés.',
            '**Feladatátvételi fürt (Failover Clustering)**: ha egy csomópont kiesik, a szolgáltatás egy másikon fut tovább.'
          ]],
          ['code', 'Parancssor', `# a C: kötet és a rendszerállapot mentése az E: lemezre
wbadmin start backup -backupTarget:E: -include:C: -allCritical -quiet
# a mentések listája
wbadmin get versions`]
        ]
      }
    ]
  },
  {
    id: 'active-directory',
    targy: 'windows',
    cim: 'Windows Server 2. – Active Directory és csoportházirend',
    leiras: 'Tartomány, fa, erdő és OU; tartományvezérlők, FSMO-szerepek, Kerberos; felhasználók és csoportok; a csoportházirend működése és hibakeresése.',
    tema: 'win-ad',
    reszek: [
      {
        cim: 'Alapfogalmak',
        blokkok: [
          ['p', 'Az **Active Directory tartományi szolgáltatás (AD DS)** központi címtár: itt vannak a felhasználók, a számítógépek, a csoportok és a házirendek. A gépek a tartományba lépve a tartományvezérlőtől kérik a hitelesítést és a beállításokat.'],
          ['table', ['Fogalom', 'Jelentés'], [
            ['Tartomány (domain)', 'Közös címtár, közös hitelesítés és házirend, pl. ceg.local'],
            ['Fa (tree)', 'Összefüggő DNS-nevű tartományok, pl. ceg.local és budapest.ceg.local'],
            ['Erdő (forest)', 'Egy vagy több fa közös sémával és közös globális katalógussal (Global Catalog); ez a legkülső biztonsági határ'],
            ['Szervezeti egység (OU)', 'Mappa a tartományon belül: ide rendezzük a fiókokat, ehhez köthetünk GPO-t, és erre delegálhatunk kezelési jogot'],
            ['Tartományvezérlő (DC)', 'Az AD DS-t futtató szerver; a DC-k egymás között replikálják a címtárat']
          ]],
          ['key', 'Az AD a **DNS-re** épül: a kliensek SRV-rekordok alapján találják meg a tartományvezérlőt. Ha a kliens nem a tartomány DNS-szerverét használja, nem tud belépni a tartományba.']
        ]
      },
      {
        cim: 'Tartományvezérlők és FSMO-szerepek',
        blokkok: [
          ['p', 'A DC-k egyenrangúak (több főkiszolgálós replikáció), de öt feladatot egyszerre csak egy-egy DC láthat el. Ezek az **FSMO-szerepek**:'],
          ['table', ['Szerep', 'Szint', 'Feladat'], [
            ['Sémafőkiszolgáló', 'erdő', 'a séma (objektumtípusok) módosítása'],
            ['Tartománynév-főkiszolgáló', 'erdő', 'tartományok hozzáadása, eltávolítása'],
            ['RID-főkiszolgáló', 'tartomány', 'azonosító-tartományok kiosztása a DC-knek az új objektumokhoz'],
            ['PDC-emulátor', 'tartomány', 'időforrás, jelszóváltások és fiókzárolások elsődleges helye'],
            ['Infrastruktúra-főkiszolgáló', 'tartomány', 'más tartományok objektumaira mutató hivatkozások frissítése']
          ]],
          ['ul', [
            '**Global Catalog (GC)**: az erdő összes objektumának részleges másolata; kell a kereséshez és a több tartományos bejelentkezéshez. Portja TCP **3268**.',
            '**Csak olvasható DC (RODC)**: kevéssé védett telephelyre (pl. fiókiroda); alapból nem tárolja a jelszavakat, és rajta nem lehet módosítani a címtárat.'
          ]]
        ]
      },
      {
        cim: 'Hitelesítés: Kerberos és LDAP',
        blokkok: [
          ['ul', [
            '**Kerberos** (port 88): jegyalapú hitelesítés. A kliens a DC-től kap jegyet, és azzal fér hozzá a szolgáltatásokhoz, a jelszó nem megy át a hálózaton.',
            'A Kerberos érzékeny az időre: legfeljebb **5 perc** eltérés megengedett. A tartomány gépei a DC-től, végső soron a PDC-emulátortól veszik az időt.',
            '**LDAP** (389) a címtár lekérdezésére és módosítására; titkosítva **LDAPS** (636).'
          ]],
          ['key', 'Ha valaki nem tud belépni, és a hiba szerint az idő vagy a jegy a gond, először az órát nézd meg: `w32tm /query /status`.']
        ]
      },
      {
        cim: 'Felhasználók és csoportok',
        blokkok: [
          ['table', ['Csoport', 'Kiket tartalmazhat', 'Hol használható'], [
            ['Globális', 'a saját tartománya fiókjait', 'az egész erdőben'],
            ['Tartományi helyi', 'bárkit az erdőből', 'csak a saját tartományában'],
            ['Univerzális', 'bárkit az erdőből', 'az egész erdőben']
          ]],
          ['ul', [
            '**Biztonsági csoport**: jogosultság adható rá. **Terjesztési csoport**: csak levelezőlista.',
            '**AGDLP**: a fiókokat (**A**ccounts) **G**lobális csoportba tesszük, azt **D**omain **L**ocal (tartományi helyi) csoportba, és a jogot (**P**ermission) ez utóbbi kapja. Így a jogokat ritkán, a tagságokat gyakran kell módosítani.'
          ]],
          ['code', 'PowerShell (ActiveDirectory modul)', `New-ADUser -Name "Kiss Anna" -SamAccountName kanna -Path "OU=Diakok,DC=ceg,DC=local" -AccountPassword (Read-Host -AsSecureString) -Enabled $true
Add-ADGroupMember -Identity "GG_Diakok" -Members kanna
# zárolt fiókok keresése és feloldása
Search-ADAccount -LockedOut
Unlock-ADAccount -Identity kanna`]
        ]
      },
      {
        cim: 'Csoportházirend (GPO)',
        blokkok: [
          ['p', 'A **csoportházirend-objektum (GPO)** beállítások csomagja (pl. jelszószabály, meghajtócsatolás, szoftvertelepítés, tűzfal), amelyet telephelyhez, tartományhoz vagy OU-hoz kapcsolunk. A beállítások egy része a **számítógépre**, más része a **felhasználóra** vonatkozik.'],
          ['ol', [
            '**L**ocal – a gép helyi házirendje',
            '**S**ite – telephely',
            '**D**omain – tartomány',
            '**OU** – szervezeti egység (a szülőtől a gyermek felé)'
          ]],
          ['ul', [
            'Ütközésnél a **később feldolgozott nyer**, vagyis a fiókhoz legközelebbi OU-é.',
            '**Block Inheritance**: az OU nem örököl GPO-t felülről. **Enforced**: a GPO ezen is átjut, és alsóbb szinten nem írható felül.',
            'A beépített **Computers** és **Users** tároló nem OU, ehhez nem köthető GPO. Ezért érdemes az új gépeket a `redircmp` paranccsal egy OU-ba irányítani.',
            'A tartományi **jelszóházirend** a tartományszintű GPO-ból (Default Domain Policy) érvényes. Csoportonként eltérő szabályt jelszóbeállítási objektummal (PSO) lehet adni.',
            'A gépek indításkor, a felhasználók belépéskor kapják meg a házirendet, utána nagyjából **90 percenként** (véletlen eltolással) frissül.'
          ]],
          ['code', 'Parancssor', `gpupdate /force     # a házirend azonnali frissítése
gpresult /r         # mely GPO-k érvényesek a gépre és a felhasználóra
gpresult /h jelentes.html   # részletes jelentés`]
        ]
      },
      {
        cim: 'Tartomány létrehozása',
        blokkok: [
          ['code', 'PowerShell', `# 1. az AD DS szerepkör telepítése
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
# 2. új erdő és tartomány; a DNS-szerver is települ
Install-ADDSForest -DomainName ceg.local -InstallDns
# kliensen: belépés a tartományba
Add-Computer -DomainName ceg.local -Restart`],
          ['key', 'Előtte a szervernek legyen **statikus IP-címe**, és a DNS-beállítása mutasson saját magára (vagy egy meglévő DC-re).']
        ]
      }
    ]
  },
  {
    id: 'windows-halozati-szolgaltatasok',
    targy: 'windows',
    cim: 'Windows Server 3. – DNS, DHCP, fájlszerver',
    leiras: 'DNS-zónák és -rekordok, a DHCP működése és beállítása, fájlmegosztás NTFS- és megosztási jogokkal, árnyékmásolat és FSRM.',
    tema: 'win-szolg',
    reszek: [
      {
        cim: 'DNS',
        blokkok: [
          ['table', ['Rekord', 'Mire mutat'], [
            ['A / AAAA', 'névhez IPv4 / IPv6 cím'],
            ['CNAME', 'álnév egy másik névre'],
            ['MX', 'a tartomány levelezőszervere'],
            ['PTR', 'fordított keresés: címhez név'],
            ['SRV', 'szolgáltatás helye, pl. hol a tartományvezérlő (_ldap._tcp)'],
            ['NS / SOA', 'a zóna névszerverei / a zóna fő adatai']
          ]],
          ['ul', [
            '**Elsődleges zóna**: írható példány. **Másodlagos zóna**: csak olvasható másolat, zónaátvitellel frissül.',
            '**AD-integrált zóna**: a zóna az AD-ben tárolódik, a DC-k replikálják, és biztonságos dinamikus frissítést tud.',
            '**Továbbító (forwarder)**: amit a szerver nem tud, azt egy másik DNS-szervertől (pl. az internetszolgáltatóétól) kérdezi meg. A **feltételes továbbító** csak egy megadott tartomány kérdéseit küldi tovább.',
            'Ha nincs továbbító, a szerver a **gyökérkiszolgálóktól (root hints)** indulva maga keresi meg a választ.'
          ]],
          ['code', 'Kliensen', `nslookup srv01.ceg.local
Resolve-DnsName ceg.local -Type SRV
ipconfig /displaydns    # a gyorsítótár tartalma
ipconfig /flushdns      # a gyorsítótár ürítése`]
        ]
      },
      {
        cim: 'DHCP',
        blokkok: [
          ['p', 'A kliens négy lépésben kap címet: **Discover → Offer → Request → Acknowledge** (DORA). A Discover szórás, ezért a router alapból nem engedi át.'],
          ['ul', [
            '**Hatókör (scope)**: a kiosztható címtartomány egy alhálózathoz.',
            '**Kizárás (exclusion)**: a tartomány része, amelyet a szerver nem oszt ki (pl. a statikus című nyomtatóknak).',
            '**Foglalás (reservation)**: egy MAC-címnek mindig ugyanaz a cím jár.',
            '**Beállítások (options)**: 003 alapértelmezett átjáró, 006 DNS-kiszolgálók, 015 DNS-tartománynév.',
            'Tartományban a DHCP-szervert az AD-ben **engedélyezni (authorize)** kell, különben nem oszt címet. Ez védi a hálózatot a véletlenül elindított szervertől.',
            'Másik alhálózatból **DHCP-továbbítóval** érhető el a szerver: Cisco routeren `ip helper-address 10.0.0.10` az interfészen.',
            '**DHCP-feladatátvétel (failover)**: két szerver közösen szolgálja ki a hatókört, terheléselosztó vagy készenléti módban.'
          ]],
          ['code', 'PowerShell', `Add-DhcpServerInDC -DnsName srv01.ceg.local -IPAddress 10.0.0.10
Add-DhcpServerv4Scope -Name "Iroda" -StartRange 10.0.10.1 -EndRange 10.0.10.254 -SubnetMask 255.255.255.0
Add-DhcpServerv4ExclusionRange -ScopeId 10.0.10.0 -StartRange 10.0.10.1 -EndRange 10.0.10.20
Set-DhcpServerv4OptionValue -ScopeId 10.0.10.0 -Router 10.0.10.1 -DnsServer 10.0.0.10 -DnsDomain ceg.local`]
        ]
      },
      {
        cim: 'Fájlmegosztás és jogosultságok',
        blokkok: [
          ['table', ['', 'Megosztási jog', 'NTFS-jog'], [
            ['Mikor számít', 'csak hálózaton át', 'helyben és hálózaton át is'],
            ['Szintjei', 'Olvasás, Módosítás, Teljes hozzáférés', 'részletes (Olvasás, Írás, Módosítás, Teljes hozzáférés stb.)'],
            ['Öröklődés', 'nincs', 'van, a szülőmappától']
          ]],
          ['key', 'Hálózaton át a megosztási és az NTFS-jog közül a **szigorúbb** érvényes. A **tiltás (Deny)** mindig erősebb az engedélynél. Bevett gyakorlat: megosztási jog a hitelesített felhasználóknak, a finomhangolás NTFS-jogokkal.'],
          ['ul', [
            'Ha egy fájlt **másolunk**, vagy másik kötetre **mozgatunk**, a célmappa jogait örökli. Ugyanazon a köteten belüli mozgatásnál a jogai maradnak.',
            'A `$` végű megosztás (pl. `Titkos$`) **rejtett**: nem látszik a listában, de a pontos névvel elérhető. A C$ és az ADMIN$ adminisztratív megosztás.',
            'A Windows fájlmegosztás protokollja az **SMB**, portja TCP **445**. Az elavult SMB1-et ki kell kapcsolni.'
          ]],
          ['code', 'PowerShell és parancssor', `New-SmbShare -Name Adatok -Path D:\\Adatok -ChangeAccess "CEG\\Dolgozok"
Get-SmbShare
# NTFS-jogok megtekintése és módosítása
icacls D:\\Adatok
icacls D:\\Adatok /grant "CEG\\Dolgozok:(OI)(CI)M"`]
        ]
      },
      {
        cim: 'Árnyékmásolat, FSRM, DFS',
        blokkok: [
          ['ul', [
            '**Árnyékmásolat (Shadow Copies)**: időzített pillanatképek a kötetről; a felhasználó maga állíthatja vissza egy fájl korábbi verzióját (Előző verziók fül). Nem helyettesíti a mentést.',
            '**FSRM** (fájlkiszolgálói erőforrás-kezelő): **kvóta** (kemény vagy csak figyelmeztető), **fájlszűrés** (pl. tiltott .mp4 vagy .exe) és tárolási jelentések.',
            '**DFS-névtér**: több szerver megosztásait egyetlen közös útvonal alá fogja össze, pl. `\\\\ceg.local\\Adatok`. A **DFS-replikáció** a mappák tartalmát szinkronizálja a szerverek között.'
          ]]
        ]
      }
    ]
  },

  /* =====================================================================
   * FELHŐ ÉS VIRTUALIZÁCIÓ
   * ===================================================================== */
  {
    id: 'virtualizacio',
    targy: 'felho',
    cim: 'Virtualizáció és konténerek',
    leiras: 'Hipervizorok, Hyper-V és VirtualBox hálózati módjai, virtuális lemezek és pillanatképek, vállalati virtualizáció, Docker-alapok.',
    tema: 'virt',
    reszek: [
      {
        cim: 'Miért virtualizálunk?',
        blokkok: [
          ['ul', [
            '**Konszolidáció**: egy fizikai gépen sok szerver, jobb kihasználtság, kevesebb áram és hely.',
            '**Elkülönítés**: ha egy virtuális gép (VM) összeomlik, a többi fut tovább.',
            '**Gyors telepítés és visszaállítás**: sablonból percek alatt új gép, pillanatképpel visszaléphetünk.',
            '**Hordozhatóság**: a VM fájlként költöztethető másik gazdagépre.'
          ]],
          ['p', 'A processzornak támogatnia kell a hardveres virtualizációt (Intel **VT-x**, AMD **AMD-V**), és ezt a BIOS/UEFI-ben gyakran külön be kell kapcsolni.']
        ]
      },
      {
        cim: 'Hipervizortípusok',
        blokkok: [
          ['table', ['Típus', 'Hol fut', 'Példa', 'Jellemző felhasználás'], [
            ['1. típus (bare-metal)', 'közvetlenül a hardveren', 'Hyper-V, VMware ESXi, KVM, Proxmox', 'szerverek, adatközpont'],
            ['2. típus (hosted)', 'egy operációs rendszeren, programként', 'VirtualBox, VMware Workstation', 'tanulás, tesztelés, asztali gép']
          ]]
        ]
      },
      {
        cim: 'Hyper-V',
        blokkok: [
          ['table', ['Virtuális kapcsoló', 'Ki kit ér el'], [
            ['Külső (External)', 'a VM-ek a fizikai hálózatot is, a fizikai hálókártyán át'],
            ['Belső (Internal)', 'a VM-ek egymást és a gazdagépet'],
            ['Privát (Private)', 'csak a VM-ek egymást']
          ]],
          ['ul', [
            '**1. generáció**: BIOS, IDE, régi rendszerekhez. **2. generáció**: UEFI, Secure Boot, SCSI-ről vagy hálózatról indul; Windows 11-hez ez és virtuális TPM kell.',
            'Lemezformátum: **VHDX**. **Dinamikusan bővülő**: csak a tényleges adat foglal helyet. **Rögzített méretű**: azonnal lefoglalja a teljes méretet, kiszámíthatóbb. **Különbséglemez**: egy szülőlemez változásait tárolja.',
            '**Dinamikus memória**: a VM a minimum és a maximum között annyi RAM-ot kap, amennyire szüksége van.',
            '**Ellenőrzőpont (checkpoint)**: a Hyper-V neve a pillanatképre.'
          ]],
          ['code', 'PowerShell', `New-VMSwitch -Name Kulso -NetAdapterName Ethernet -AllowManagementOS $true
New-VM -Name SRV02 -Generation 2 -MemoryStartupBytes 4GB -NewVHDPath D:\\VM\\SRV02.vhdx -NewVHDSizeBytes 60GB -SwitchName Kulso
Start-VM SRV02
Checkpoint-VM -Name SRV02 -SnapshotName "frissites-elott"`]
        ]
      },
      {
        cim: 'VirtualBox hálózati módjai',
        blokkok: [
          ['table', ['Mód', 'Internet', 'Kivel van kapcsolatban'], [
            ['NAT (alapértelmezett)', 'igen', 'kívülről, a gazdagépről is csak porttovábbítással érhető el; a VM-ek egymást nem látják'],
            ['NAT-hálózat', 'igen', 'mint a NAT, de az ugyanazon NAT-hálózat VM-jei egymást is elérik'],
            ['Hidalt (Bridged)', 'igen', 'a fizikai hálózat tagja, saját IP-címmel: bárki eléri'],
            ['Csak gazda (Host-only)', 'nem', 'a gazdagép és a többi csak gazda módú VM'],
            ['Belső hálózat (Internal)', 'nem', 'csak az azonos nevű belső hálózat VM-jei, a gazdagép sem']
          ]]
        ]
      },
      {
        cim: 'Pillanatkép és mentés',
        blokkok: [
          ['p', 'A **pillanatkép (snapshot)** rögzíti a VM lemezének (és akár memóriájának) állapotát, hogy egy kockázatos lépés (pl. frissítés) után vissza lehessen lépni.'],
          ['key', 'A pillanatkép **nem mentés**: a gép eredeti lemezére épül, ugyanazon a tárolón van. Ha a tároló meghibásodik, a pillanatkép is elvész. A sok, régóta őrzött pillanatkép ráadásul lassítja a gépet.']
        ]
      },
      {
        cim: 'Vállalati virtualizáció',
        blokkok: [
          ['ul', [
            '**VMware vSphere**: az ESXi a hipervizor, a **vCenter** a sok gazdagép központi kezelője.',
            '**Élő áttelepítés (vMotion, Hyper-V Live Migration)**: a futó VM leállás nélkül költözik másik gazdagépre, pl. karbantartás előtt.',
            '**Magas rendelkezésre állás (HA)**: ha egy gazdagép kiesik, a VM-jei egy másikon újraindulnak. A **DRS** a terhelést osztja el a gazdagépek között.',
            '**Túlfoglalás (overcommitment)**: több virtuális processzort vagy memóriát osztunk ki, mint amennyi fizikailag van. Mértékkel hasznos, túlzásba víve minden VM lassul.',
            '**P2V**: fizikai gépből virtuális gép (pl. Disk2vhd, vCenter Converter).',
            '**VDI**: a felhasználók asztali gépei VM-ként futnak az adatközpontban, és távolról érik el őket.'
          ]]
        ]
      },
      {
        cim: 'Konténerek és Docker',
        blokkok: [
          ['table', ['', 'Virtuális gép', 'Konténer'], [
            ['Kernel', 'saját, teljes operációs rendszerrel', 'a gazdagépé, közös'],
            ['Méret', 'gigabájtok', 'jellemzően megabájtok'],
            ['Indulás', 'perc(ek)', 'másodperc(ek)'],
            ['Elkülönítés', 'erős', 'gyengébb (közös kernel)']
          ]],
          ['ul', [
            '**Image**: csak olvasható sablon (pl. nginx). **Konténer**: az image egy futó példánya. **Registry**: image-tár, pl. Docker Hub.',
            'A konténer saját fájlrendszere a konténerrel együtt törlődik. A megőrzendő adat **kötetre (volume)** kerüljön.',
            'A **Dockerfile** leírja, hogyan épül fel egy image; a **Docker Compose** egy YAML-fájlban több, együttműködő konténert ír le.'
          ]],
          ['code', 'Linux terminál', `docker run -d --name web -p 8080:80 nginx   # gazda 8080 → konténer 80
docker ps                    # futó konténerek
docker logs web              # a konténer kimenete
docker exec -it web bash     # shell a konténerben
docker run -d -v adatok:/var/lib/mysql -e MYSQL_ROOT_PASSWORD=titok mysql
docker build -t sajatapp .   # image építése a Dockerfile-ból
docker stop web && docker rm web`]
        ]
      }
    ]
  },
  {
    id: 'felho-alapok',
    targy: 'felho',
    cim: 'Felhő 1. – Modellek és alapfogalmak',
    leiras: 'Mitől felhő a felhő, IaaS, PaaS és SaaS, a megosztott felelősség, telepítési modellek, költségek, régiók és a felhőbe költözés.',
    tema: 'felho-modell',
    reszek: [
      {
        cim: 'Mitől felhő? (NIST)',
        blokkok: [
          ['ol', [
            '**Igény szerinti önkiszolgálás**: emberi közreműködés nélkül, pár kattintással kapunk erőforrást.',
            '**Széles körű hálózati elérés**: interneten, szabványos eszközökről érhető el.',
            '**Erőforrás-összevonás**: a hardveren sok ügyfél osztozik (több bérlős, multi-tenant működés).',
            '**Gyors rugalmasság (elasticity)**: az erőforrás igény szerint nő és csökken, akár automatikusan.',
            '**Mért szolgáltatás**: a használatot mérik, és aszerint fizetünk.'
          ]]
        ]
      },
      {
        cim: 'Szolgáltatási modellek',
        blokkok: [
          ['table', ['Modell', 'Mit kapunk', 'Példa'], [
            ['IaaS', 'virtuális gépet, hálózatot, tárhelyet; az operációs rendszertől felfelé minden a miénk', 'Azure Virtual Machines, Amazon EC2'],
            ['PaaS', 'kész futtatókörnyezetet; csak az alkalmazás és az adat a miénk', 'Azure App Service, Azure SQL Database, Amazon RDS'],
            ['SaaS', 'kész, használható szoftvert', 'Microsoft 365, Gmail, Salesforce'],
            ['FaaS (szerver nélküli)', 'egy függvény fut eseményre, futásidő szerint fizetünk', 'Azure Functions, AWS Lambda']
          ]]
        ]
      },
      {
        cim: 'Megosztott felelősség',
        blokkok: [
          ['table', ['Ki felel érte?', 'Helyszíni', 'IaaS', 'PaaS', 'SaaS'], [
            ['Adat, fiókok, hozzáférések', 'ügyfél', 'ügyfél', 'ügyfél', 'ügyfél'],
            ['Alkalmazás', 'ügyfél', 'ügyfél', 'ügyfél', 'szolgáltató'],
            ['Operációs rendszer, hálózati szabályok', 'ügyfél', 'ügyfél', 'szolgáltató', 'szolgáltató'],
            ['Hipervizor, hardver', 'ügyfél', 'szolgáltató', 'szolgáltató', 'szolgáltató'],
            ['Adatközpont fizikai védelme', 'ügyfél', 'szolgáltató', 'szolgáltató', 'szolgáltató']
          ]],
          ['key', 'Az **adat, a fiókok és a hozzáférések** minden modellben az ügyfélé. Ha valaki gyenge jelszóval és MFA nélkül hagy egy SaaS-fiókot, azért nem a szolgáltató felel.']
        ]
      },
      {
        cim: 'Telepítési modellek',
        blokkok: [
          ['table', ['Modell', 'Jellemző'], [
            ['Nyilvános (public)', 'a szolgáltató erőforrásain sok ügyfél osztozik (Azure, AWS, Google Cloud)'],
            ['Privát (private)', 'egyetlen szervezeté, saját adatközpontban vagy szolgáltatónál'],
            ['Közösségi (community)', 'hasonló igényű szervezetek közös felhője'],
            ['Hibrid (hybrid)', 'nyilvános felhő és saját infrastruktúra összekötve'],
            ['Több felhő (multicloud)', 'egyszerre több nyilvános felhőszolgáltató']
          ]]
        ]
      },
      {
        cim: 'Költség és kockázat',
        blokkok: [
          ['ul', [
            '**CapEx → OpEx**: a saját hardver előre kifizetett beruházása (CapEx) helyett folyamatos, használatarányos működési költség (OpEx).',
            '**Használatarányos díj (pay-as-you-go)**: csak azért fizetünk, amit használunk, ezért a nem használt erőforrást le kell állítani vagy törölni.',
            '**Méretgazdaságosság**: a szolgáltató tömegesen vásárol, ezért olcsóbban üzemeltet, mint egy kis cég.',
            '**Szolgáltatófüggés (vendor lock-in)**: ha egy szolgáltató egyedi szolgáltatásaira építünk, nehéz elköltözni. Csökkenti a nyílt szabvány, a konténer és a Terraform.'
          ]]
        ]
      },
      {
        cim: 'Régió, zóna, perem',
        blokkok: [
          ['ul', [
            '**Régió**: egy földrajzi terület adatközpontjai (pl. Nyugat-Európa). A választásnál számít a **jog** (az adat maradjon az EU-ban), a **késleltetés**, az **ár** és az **elérhető szolgáltatások**.',
            '**Rendelkezésre állási zóna**: egy régión belül külön épület, külön áram és hűtés.',
            '**Peremhálózati számítás (edge computing)**: az adatot a keletkezése közelében dolgozzuk fel (gyár, IoT-átjáró), így kisebb a késleltetés és kevesebb adatot kell továbbítani.'
          ]]
        ]
      },
      {
        cim: 'Felhőbe költözés',
        blokkok: [
          ['table', ['Módszer', 'Lényege'], [
            ['Áthelyezés (lift and shift, rehost)', 'a szervereket változatlanul, VM-ként visszük át; gyors, de nem használja ki a felhőt'],
            ['Átalakítás (replatform)', 'kis módosítás, pl. saját adatbázis-szerver helyett PaaS-adatbázis'],
            ['Újratervezés (refactor)', 'az alkalmazást felhőnatívra írjuk át (konténerek, szerver nélküli függvények)'],
            ['Csere (replace)', 'a saját alkalmazás helyett kész SaaS']
          ]]
        ]
      }
    ]
  },
  {
    id: 'azure-aws',
    targy: 'felho',
    cim: 'Felhő 2. – Azure és AWS szolgáltatások',
    leiras: 'Az Azure felépítése és jogosultságai, a fő Azure- és AWS-szolgáltatások párban, tárolási szintek, biztonságos hozzáférés és parancssor.',
    tema: 'felho-azure',
    reszek: [
      {
        cim: 'Az Azure felépítése',
        blokkok: [
          ['ol', [
            '**Felügyeleti csoport (management group)**: több előfizetés összefogása, közös házirenddel.',
            '**Előfizetés (subscription)**: számlázási és hozzáférési egység.',
            '**Erőforráscsoport (resource group)**: egy projekt vagy alkalmazás összetartozó erőforrásai; együtt törölhetők.',
            '**Erőforrás**: egy VM, tárfiók, adatbázis stb.'
          ]],
          ['p', 'A jogosultságok (RBAC) és a házirendek (Azure Policy) felülről lefelé öröklődnek.'],
          ['table', ['RBAC-szerepkör', 'Mit tehet'], [
            ['Tulajdonos (Owner)', 'mindent, a hozzáférések kiosztását is'],
            ['Közreműködő (Contributor)', 'erőforrást létrehozni, módosítani, törölni, de hozzáférést kiosztani nem'],
            ['Olvasó (Reader)', 'csak megtekinteni']
          ]]
        ]
      },
      {
        cim: 'Azure és AWS párban',
        blokkok: [
          ['table', ['Terület', 'Azure', 'AWS'], [
            ['Virtuális gép', 'Virtual Machines', 'EC2'],
            ['Automatikus skálázású gépcsoport', 'Virtual Machine Scale Sets', 'Auto Scaling group'],
            ['Objektumtár', 'Blob Storage', 'S3'],
            ['Fájlmegosztás', 'Azure Files', 'EFS, FSx'],
            ['Relációs adatbázis (PaaS)', 'Azure SQL Database', 'RDS'],
            ['NoSQL-adatbázis', 'Cosmos DB', 'DynamoDB'],
            ['Szerver nélküli függvény', 'Azure Functions', 'Lambda'],
            ['Webalkalmazás-platform', 'App Service', 'Elastic Beanstalk'],
            ['Kubernetes', 'AKS', 'EKS'],
            ['Virtuális hálózat', 'VNet', 'VPC'],
            ['Forgalomszűrés', 'hálózati biztonsági csoport (NSG)', 'Security Group'],
            ['Dedikált kapcsolat a telephellyel', 'ExpressRoute', 'Direct Connect'],
            ['Identitás és jogosultság', 'Entra ID + RBAC', 'IAM'],
            ['Monitorozás', 'Azure Monitor', 'CloudWatch'],
            ['Infrastruktúra kódként', 'ARM-sablon, Bicep', 'CloudFormation'],
            ['Titkok és kulcsok', 'Key Vault', 'Secrets Manager, KMS'],
            ['Költségkövetés', 'Cost Management', 'Cost Explorer']
          ]]
        ]
      },
      {
        cim: 'Tárolási szintek',
        blokkok: [
          ['table', ['Azure Blob szint', 'Mikor', 'AWS megfelelő'], [
            ['Gyakori (Hot)', 'naponta használt adat', 'S3 Standard'],
            ['Ritka (Cool) és hideg (Cold)', 'havonta-negyedévente olvasott adat', 'S3 Standard-IA'],
            ['Archív (Archive)', 'évekig őrzött mentés; az olvasás órákig tart (rehydrate)', 'S3 Glacier']
          ]],
          ['p', 'Minél ritkább az elérés, annál olcsóbb a tárolás, de annál drágább és lassabb a visszaolvasás.']
        ]
      },
      {
        cim: 'Biztonságos hozzáférés a gépekhez',
        blokkok: [
          ['ul', [
            'Ne nyissuk meg a **3389-es (RDP)** és a **22-es (SSH)** portot az internet felé: ezeket folyamatosan pásztázzák a támadók.',
            '**Azure Bastion**: böngészőből RDP vagy SSH a VM-re, a VM-nek nem kell nyilvános IP-cím. Ugyanerre az AWS-ben a Systems Manager Session Manager való.',
            'A forgalmat **NSG-vel**, illetve **Security Grouppal** szűrjük, csak a szükséges portokra és forráscímekre.',
            'Az AWS **root fiókját** csak a kezdeti beállításra használjuk, MFA-val; a napi munka IAM-felhasználóval vagy szerepkörrel megy.'
          ]]
        ]
      },
      {
        cim: 'Parancssor',
        blokkok: [
          ['code', 'Azure CLI', `az login
az group create --name rg-teszt --location westeurope
az vm create --resource-group rg-teszt --name vm01 --image Ubuntu2204 --admin-username diak --generate-ssh-keys
az vm list --output table
az group delete --name rg-teszt   # a csoport összes erőforrása törlődik`],
          ['code', 'AWS CLI', `aws configure
aws s3 ls                          # vödrök (bucketek) listája
aws s3 cp jelentes.pdf s3://sajat-vodor/
aws ec2 describe-instances`],
          ['p', 'Böngészőből az **Azure Cloud Shell** és az **AWS CloudShell** ad előre beállított parancssort. Költségbecslésre a **díjkalkulátor (Pricing Calculator)** való.']
        ]
      }
    ]
  },
  {
    id: 'felho-uzemeltetes',
    targy: 'felho',
    cim: 'Felhő 3. – Üzemeltetés: skálázás, rendelkezésre állás, költség',
    leiras: 'Vertikális és horizontális skálázás, SLA-számítás, zónák és redundancia, RPO és RTO, mentés és katasztrófa-helyreállítás, költségcsökkentés.',
    tema: 'felho-skala',
    reszek: [
      {
        cim: 'Skálázás',
        blokkok: [
          ['table', ['', 'Vertikális (scale up)', 'Horizontális (scale out)'], [
            ['Mit csinál', 'erősebb gép (több CPU, RAM)', 'több egyforma példány'],
            ['Korlát', 'a legnagyobb gépméret', 'gyakorlatilag nincs'],
            ['Leállás', 'általában újraindítással jár', 'nincs'],
            ['Feltétel', '–', 'terheléselosztó, állapotmentes alkalmazás']
          ]],
          ['ul', [
            '**Automatikus skálázás**: szabály alapján (pl. ha a CPU 10 percig 70% fölött van, +1 példány; ha 30% alatt, −1) indít és állít le példányokat.',
            'A **terheléselosztó** **állapotfigyelő szondával (health probe)** nézi a példányokat, és a nem válaszolóknak nem küld forgalmat.',
            '**Állapotmentes (stateless)** alkalmazás: a munkamenet nem a gépen, hanem pl. adatbázisban vagy gyorsítótárban van, így bármelyik példány kiszolgálhat bárkit.'
          ]]
        ]
      },
      {
        cim: 'Rendelkezésre állás és SLA',
        blokkok: [
          ['table', ['SLA', 'Évi kiesés', 'Havi kiesés'], [
            ['99%', 'kb. 3,65 nap', 'kb. 7,3 óra'],
            ['99,9%', 'kb. 8,8 óra', 'kb. 44 perc'],
            ['99,95%', 'kb. 4,4 óra', 'kb. 22 perc'],
            ['99,99%', 'kb. 53 perc', 'kb. 4,4 perc'],
            ['99,999%', 'kb. 5,3 perc', 'kb. 26 másodperc']
          ]],
          ['p', '**Együttes SLA**: ha több elemnek egyszerre kell működnie, a rendelkezésre állásukat **összeszorozzuk**. Egy 99,9%-os VM és egy 99,9%-os adatbázis együtt: 0,999 · 0,999 ≈ **99,8%**. Párhuzamos, egymást helyettesítő példányokkal javítható.'],
          ['table', ['Védelem', 'Mi ellen véd'], [
            ['Rendelkezésre állási csoport (availability set)', 'egy rack vagy egy karbantartás kiesése (hiba- és frissítési tartományok)'],
            ['Rendelkezésre állási zóna', 'egy teljes adatközpont kiesése a régión belül'],
            ['Másik régió (régiópár)', 'egy egész régió kiesése, pl. természeti katasztrófa']
          ]],
          ['p', 'A tárolók redundanciája ugyanígy választható: helyi (LRS), zónák közötti (ZRS) vagy földrajzilag redundáns, másik régióba is másolt (GRS).']
        ]
      },
      {
        cim: 'Mentés és katasztrófa utáni helyreállítás',
        blokkok: [
          ['ul', [
            '**RPO** (helyreállítási pont célértéke): legfeljebb mennyi idő adata veszhet el. 1 órás RPO-hoz legalább óránként kell menteni vagy replikálni.',
            '**RTO** (helyreállítási idő célértéke): mennyi idő alatt kell újra működnie a szolgáltatásnak.',
            '**3-2-1 szabály**: 3 példány, 2 különböző adathordozón, 1 másik telephelyen. Ma gyakran kiegészül egy módosíthatatlan (immutable) vagy leválasztott példánnyal a zsarolóvírusok miatt.',
            '**Katasztrófa-helyreállítás (DR)**: az Azure Site Recovery, illetve az AWS Elastic Disaster Recovery folyamatosan replikálja a gépeket egy másik régióba, ahol baj esetén elindíthatók.'
          ]],
          ['key', 'A mentés és a DR-terv csak akkor ér valamit, ha **rendszeresen kipróbáljuk** a visszaállítást (feladatátvételi teszt).']
        ]
      },
      {
        cim: 'Monitorozás',
        blokkok: [
          ['ul', [
            '**Metrikák**: számértékek időben (CPU, memória, kérések száma, válaszidő).',
            '**Naplók**: események szövegesen (hibák, bejelentkezések, változások).',
            '**Riasztás**: ha egy érték átlép egy határt, e-mail, SMS vagy automatikus művelet (pl. skálázás).',
            'Eszköz: **Azure Monitor** (Log Analytics, Application Insights), illetve **Amazon CloudWatch**.'
          ]]
        ]
      },
      {
        cim: 'Költségek csökkentése',
        blokkok: [
          ['table', ['Árazás', 'Mikor jó'], [
            ['Használatarányos (pay-as-you-go)', 'változó, kiszámíthatatlan terhelés, rövid projekt'],
            ['Foglalás (Reserved Instance, Reservation)', 'folyamatosan futó gép; 1 vagy 3 éves elköteleződés, nagy kedvezmény'],
            ['Spot gép', 'megszakítható munka (pl. kötegelt számítás); nagyon olcsó, de a szolgáltató bármikor leállíthatja']
          ]],
          ['ul', [
            'A nem használt erőforrás is pénzbe kerül: a fejlesztői gépeket éjszakára állítsuk le, a régi lemezeket és pillanatképeket töröljük.',
            '**Megfelelő méret (right-sizing)**: a tartósan alig használt gépet kisebbre cseréljük.',
            '**Címkék (tag)** pl. `projekt=webshop`, `kornyezet=teszt`: így a számla projektekre bontható.',
            '**Költségkeret (budget) és riasztás**: szól, ha a költés átlép egy határt.',
            'A befelé jövő adatforgalom általában ingyenes, a **kimenő (egress)** fizetős.'
          ]]
        ]
      }
    ]
  },
  {
    id: 'devops-biztonsag',
    targy: 'felho',
    cim: 'Felhő 4. – DevOps és felhőbiztonság',
    leiras: 'Git és CI/CD, infrastruktúra kódként, kiadási stratégiák, mikroszolgáltatások és Kubernetes, valamint a felhő biztonsági alapelvei.',
    tema: 'felho-devsec',
    reszek: [
      {
        cim: 'Git röviden',
        blokkok: [
          ['code', 'Terminál', `git clone https://github.com/ceg/webapp.git
git switch -c uj-funkcio        # új ág
git add .                        # változások előkészítése
git commit -m "Új funkció"       # mentés a helyi tárolóba
git push -u origin uj-funkcio    # feltöltés a távoli tárolóba
git pull                         # a távoli változások letöltése`],
          ['p', 'A `commit` csak **helyben** ment, a `push` tölti fel a távoli tárolóba. Csapatban az új funkció külön ágon készül, és ellenőrzés (code review) után **pull requesttel** kerül a fő ágba.']
        ]
      },
      {
        cim: 'CI/CD',
        blokkok: [
          ['ol', [
            'A fejlesztő feltölti a változást (push, pull request).',
            '**Folyamatos integráció (CI)**: automatikusan lefordul és lefutnak a tesztek; hiba esetén azonnal kiderül.',
            '**Folyamatos szállítás (Continuous Delivery)**: a kiadásra kész csomag elkészül, és egy gombnyomással élesbe mehet.',
            '**Folyamatos telepítés (Continuous Deployment)**: emberi jóváhagyás nélkül, automatikusan élesbe megy.'
          ]],
          ['p', 'Eszközök például: GitHub Actions, GitLab CI, Azure Pipelines, Jenkins.']
        ]
      },
      {
        cim: 'Infrastruktúra kódként (IaC)',
        blokkok: [
          ['p', 'A szervereket, hálózatokat és egyéb erőforrásokat nem kattintgatva hozzuk létre, hanem **fájlban írjuk le**. Így a környezet újra és újra ugyanúgy felépíthető, a változás verziókezelhető és ellenőrizhető.'],
          ['code', 'Terraform (main.tf)', `resource "azurerm_resource_group" "teszt" {
  name     = "rg-teszt"
  location = "westeurope"
}`],
          ['code', 'Terminál', `terraform init    # a szolgáltatói modulok letöltése
terraform plan    # mi fog változni
terraform apply   # a változások végrehajtása
terraform destroy # minden törlése`],
          ['p', 'A Terraform több szolgáltatóval működik. Szolgáltatóhoz kötött társai: **ARM-sablon** és **Bicep** (Azure), **CloudFormation** (AWS). A már létező gépek beállítását pl. az **Ansible** végzi.']
        ]
      },
      {
        cim: 'Kiadási stratégiák',
        blokkok: [
          ['table', ['Stratégia', 'Lényege'], [
            ['Kék-zöld (blue-green)', 'az új verzió egy második, azonos környezetben indul; tesztelés után a forgalom egy lépésben átáll rá, hiba esetén vissza'],
            ['Kanári (canary)', 'az új verziót előbb a felhasználók kis része kapja, és ha jól működik, fokozatosan mindenki'],
            ['Gördülő (rolling)', 'a példányokat egyenként cseréljük az új verzióra']
          ]]
        ]
      },
      {
        cim: 'Mikroszolgáltatások és Kubernetes',
        blokkok: [
          ['ul', [
            '**Monolit**: az alkalmazás egyetlen nagy program. **Mikroszolgáltatások**: sok kicsi, önállóan telepíthető és skálázható szolgáltatás, amelyek API-n át beszélnek.',
            '**Szerver nélküli (serverless)**: a kód (függvény) eseményre fut, a szervereket a szolgáltató kezeli, futásidő szerint fizetünk.',
            '**Kubernetes**: konténerek vezénylője (orchestrator); indítja, újraindítja, skálázza és hálózatba köti őket.'
          ]],
          ['table', ['Kubernetes-fogalom', 'Jelentés'], [
            ['Csomópont (node)', 'a fürt egy gépe, ezen futnak a konténerek'],
            ['Pod', 'a legkisebb egység: egy vagy több összetartozó konténer'],
            ['Deployment', 'előírja, hány példány fusson egy podból, és frissítéskor cseréli őket'],
            ['Service', 'állandó elérési cím a változó podok előtt, terheléselosztással']
          ]],
          ['code', 'Terminál', `kubectl get nodes
kubectl get pods
kubectl apply -f deployment.yaml
kubectl scale deployment web --replicas=5
kubectl logs web-7d9f8c-abcde`]
        ]
      },
      {
        cim: 'Felhőbiztonság',
        blokkok: [
          ['ul', [
            '**Zero Trust**: senkiben sem bízunk eleve, a belső hálózatban sem; minden kérést hitelesítünk és ellenőrzünk.',
            '**Legkisebb jogosultság elve**: mindenki csak a feladatához szükséges jogot kapja, és csak addig, amíg kell (pl. Azure Privileged Identity Management).',
            '**MFA** minden fiókon, a rendszergazdain kötelezően.',
            '**Titkok** (jelszó, API-kulcs, tanúsítvány) **titoktárba** kerüljenek (Azure Key Vault, AWS Secrets Manager), soha ne a kódba vagy a Git-tárolóba.',
            '**Titkosítás**: nyugvó (at rest) a tárolt adatra, átvitel közbeni (in transit, TLS) a hálózaton mozgó adatra.',
            '**WAF**: webes támadások (SQL-befecskendezés, XSS) ellen. **DDoS-védelem**: a túlterheléses támadások ellen.',
            '**SIEM** (pl. Microsoft Sentinel): sok forrás naplóit összefésüli, felismeri a gyanús mintákat és riaszt.'
          ]],
          ['key', 'A felhős incidensek nagy része nem a szolgáltató hibája, hanem **rossz beállítás**: nyilvánosan elérhető tároló, internet felé nyitott RDP, kódba írt jelszó, MFA nélküli rendszergazdai fiók.']
        ]
      }
    ]
  }
];
