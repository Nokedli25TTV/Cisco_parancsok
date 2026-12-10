'use strict';

/* =========================================================================
 * Verseny – feladatok-rsz-tipusok.js
 *
 * A rendszerüzemeltető (5 0612 12 02) bank párosításai, kiegészítései és
 * szakmai angol feladatai. Saját feladatok a verseny témaköreiből, nem a
 * hivatalos feladatlapok szövege. A feladatok-rsz.js ELŐTT kell betölteni:
 * az fűzi be őket az RSZ_KERDESEK közé.
 *
 * Minden feladat 2 pont, és csak a hibátlan megoldás ér pontot.
 *
 * Párosítás:   { id: 'par-NNN', t, tipus: 'par', q, parok: [['bal', 'jobb'], …], tobblet?: ['jobb'], m }
 *   – 4–5 pár; a jobb oldali elemek keverve jelennek meg, betűvel
 *   – tobblet: plusz jobb oldali elem, amelynek nincs párja (zavaró)
 *   – a jobb oldali szövegek egy feladaton belül különbözők legyenek
 * Kiegészítés: { id: 'kie-NNN', t, tipus: 'kieg', q, be: ['elfogadott', …], m }
 *   – a be[0] a „hivatalos” megoldás, ezt mutatja hiba esetén
 *   – a kis- és nagybetű, az ékezet, a fölös szóköz és a záró pont nem számít;
 *     minden más változatot (rövidítés, sudo) külön fel kell sorolni
 * Feleletválasztás: mint a feladatok-rsz.js-ben ({ q, a: [4 válasz], m, jo? })
 * Szakmai angol: bármelyik típus, `angol: true` mezővel (id: 'ang-NNN');
 *   a Versenyben külön címkét kap, és külön is gyakorolható.
 *
 * A szövegben `parancs` kódként, **szó** félkövéren jelenik meg.
 * ========================================================================= */

const RSZ_TIPUSOS = [

  /* =====================================================================
   * PÁROSÍTÁS
   * ===================================================================== */
  { id: 'par-001', t: 'alap-hw', tipus: 'par', q: 'Párosítsd a RAID-szintet a jellemzőjével!',
    parok: [
      ['RAID 0', 'Csíkozás: gyors, de egy lemez kiesésekor minden adat elvész'],
      ['RAID 1', 'Tükrözés: két lemezen ugyanaz az adat'],
      ['RAID 5', 'Csíkozás elosztott paritással, legalább 3 lemez'],
      ['RAID 10', 'Tükrözött párok csíkozva, legalább 4 lemez']
    ],
    m: 'A RAID 5 egy lemez kiesését viseli el, a RAID 6 kettőét. A RAID egyik szintje sem helyettesíti a mentést: a véletlen törlés vagy a zsarolóvírus az összes lemezen egyszerre érvényesül.' },
  { id: 'par-002', t: 'alap-kabel', tipus: 'par', q: 'Párosítsd az átviteli közeget a tipikus felhasználásával!',
    parok: [
      ['Cat 6 csavart érpár', 'Végponti eszközök bekötése RJ45-tel, legfeljebb 100 m-es szakaszon'],
      ['Multimódusú optika', 'Épületen belüli gerinc, néhány száz méterig'],
      ['Egymódusú optika', 'Telephelyek közötti kapcsolat, akár több tíz kilométerig'],
      ['Koaxiális kábel', 'Kábeltévé, régi Ethernet-hálózatok']
    ],
    m: 'Az optikai kábelt az elektromágneses zavar nem befolyásolja. A multimódusú olcsóbb, de a fény több úton terjed benne, ezért rövidebb távolságra jó. Az egymódusúban a fény egy úton halad, ezért nagy távolságot hidal át.' },
  { id: 'par-003', t: 'alap-os', tipus: 'par', q: 'Párosítsd a fájlrendszert a jellemzőjével!',
    parok: [
      ['NTFS', 'A Windows alap fájlrendszere, jogosultságokkal és naplózással'],
      ['FAT32', 'Régi, mindenhol olvasható, de legfeljebb 4 GB-os fájlokat tárol'],
      ['exFAT', 'Pendrive-okra és memóriakártyákra: nagy fájlok, jogosultságok nélkül'],
      ['ext4', 'A legtöbb Linux-disztribúció alapértelmezett fájlrendszere']
    ],
    m: 'Ha egy 4 GB-nál nagyobb fájl nem fér fel egy pendrive-ra, pedig van rajta hely, valószínűleg FAT32-re formázták. Windows és macOS alatt is írható választás az exFAT.' },
  { id: 'par-004', t: 'alap-bizt', tipus: 'par', q: 'Párosítsd a támadás típusát a leírásával! Egy leírásnak nincs párja.',
    parok: [
      ['Adathalászat (phishing)', 'Hamis e-mail vagy weboldal, amely jelszót vagy kártyaadatot próbál kicsalni'],
      ['Zsarolóvírus (ransomware)', 'Titkosítja a fájlokat, és váltságdíjat kér a visszafejtésért'],
      ['Elosztott szolgáltatásmegtagadás (DDoS)', 'Sok gépről érkező forgalommal túlterheli a célpontot'],
      ['Közbeékelődéses támadás (MitM)', 'A támadó észrevétlenül a két kommunikáló fél közé áll']
    ],
    tobblet: ['Jelszavak szisztematikus végigpróbálása'],
    m: 'A zavaró elem a nyers erős (brute force) támadás leírása. Ellene a hosszú jelszó, a fiókzárolás és az MFA véd; az adathalászat ellen a felhasználók oktatása és szintén az MFA.' },
  { id: 'par-005', t: 'alap-szam', tipus: 'par', q: 'Párosítsd a mennyiséget az értékével!',
    parok: [
      ['1 bájt', '8 bit'],
      ['1 kB (kilobájt)', '1000 bájt'],
      ['1 KiB (kibibájt)', '1024 bájt'],
      ['1 MiB (mebibájt)', '1 048 576 bájt']
    ],
    m: 'Az SI-előtagok (k, M, G) ezres, a bináris előtagok (Ki, Mi, Gi) 1024-es váltószámúak. Ezért mutat a gép egy „1 TB-os” lemezt kb. 931 GiB-nak.' },
  { id: 'par-006', t: 'alap-fejl', tipus: 'par', q: 'Párosítsd a HTTP-állapotkódot a jelentésével!',
    parok: [
      ['200', 'Rendben, a kérés sikerült'],
      ['301', 'Az oldal véglegesen új címre költözött'],
      ['403', 'A szerver érti a kérést, de megtagadja a hozzáférést'],
      ['404', 'A kért erőforrás nem található'],
      ['500', 'Belső szerverhiba']
    ],
    m: 'A 2xx siker, a 3xx átirányítás, a 4xx az ügyfél hibája, az 5xx a szerver hibája.' },
  { id: 'par-007', t: 'alap-fejl', tipus: 'par', q: 'Párosítsd az SQL-utasítást a feladatával! Egy feladatnak nincs párja.',
    parok: [
      ['SELECT', 'Adatok lekérdezése'],
      ['INSERT', 'Új sor felvétele'],
      ['UPDATE', 'Meglévő sorok módosítása'],
      ['DELETE', 'Sorok törlése']
    ],
    tobblet: ['Új tábla létrehozása'],
    m: 'A tábla létrehozása a `CREATE TABLE`, törlése a `DROP TABLE`. Az `UPDATE` és a `DELETE` `WHERE` feltétel nélkül a tábla minden sorát érinti.' },
  { id: 'par-008', t: 'halo-proto', tipus: 'par', q: 'Párosítsd az OSI-réteget az adategysége (PDU) nevével!',
    parok: [
      ['Szállítási réteg (4.)', 'Szegmens'],
      ['Hálózati réteg (3.)', 'Csomag'],
      ['Adatkapcsolati réteg (2.)', 'Keret'],
      ['Fizikai réteg (1.)', 'Bit']
    ],
    m: 'A router a 3., a switch a 2. rétegben dolgozik. UDP-nél a szállítási réteg adategységét datagramnak is hívják.' },
  { id: 'par-009', t: 'halo-proto', tipus: 'par', q: 'Párosítsd a portszámot a protokollal! Egy protokollnak nincs párja.',
    parok: [
      ['TCP 22', 'SSH'],
      ['53', 'DNS'],
      ['TCP 443', 'HTTPS'],
      ['TCP 3389', 'RDP']
    ],
    tobblet: ['Telnet'],
    m: 'A Telnet a TCP 23-as portot használja, és titkosítatlan: helyette SSH-t használunk. A DNS a kérdésekhez UDP 53-at, a zónaátvitelhez és a nagy válaszokhoz TCP 53-at használ.' },
  { id: 'par-010', t: 'halo-cim', tipus: 'par', q: 'Párosítsd a címtípust a példájával!',
    parok: [
      ['Privát IPv4-cím', '172.16.5.10'],
      ['Nyilvános IPv4-cím', '8.8.8.8'],
      ['Automatikus magáncím (APIPA)', '169.254.12.7'],
      ['Visszacsatolási (loopback) cím', '127.0.0.1'],
      ['IPv6 kapcsolati helyi (link-local) cím', 'fe80::1']
    ],
    m: 'Privát tartományok: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Ha egy Windows-gép 169.254.x.x címet kap, nem érte el a DHCP-szervert.' },
  { id: 'par-011', t: 'halo-cim', tipus: 'par', q: 'Párosítsd a prefixhosszt az alhálózati maszkkal! Egy maszknak nincs párja.',
    parok: [
      ['/24', '255.255.255.0'],
      ['/26', '255.255.255.192'],
      ['/27', '255.255.255.224'],
      ['/30', '255.255.255.252']
    ],
    tobblet: ['255.255.255.248'],
    m: 'Az utolsó oktett: /25 = 128, /26 = 192, /27 = 224, /28 = 240, /29 = 248, /30 = 252. A zavaró 255.255.255.248 a /29.' },
  { id: 'par-012', t: 'halo-sw', tipus: 'par', q: 'Párosítsd a kapcsolási fogalmat a jelentésével!',
    parok: [
      ['Hozzáférési (access) port', 'Egyetlen VLAN-hoz tartozik, végponti eszköz csatlakozik rá'],
      ['Trönk (trunk) port', 'Több VLAN forgalmát viszi, 802.1Q címkével'],
      ['Natív VLAN', 'A trönkön címke nélkül átmenő VLAN'],
      ['EtherChannel', 'Több fizikai kapcsolat egyetlen logikai kapcsolatként']
    ],
    m: 'A natív VLAN-nak a trönk két végén egyeznie kell. Biztonsági okból érdemes egy nem használt VLAN-ra állítani, nem az 1-esen hagyni.' },
  { id: 'par-013', t: 'halo-rout', tipus: 'par', q: 'Párosítsd az útvonalforrást az alapértelmezett adminisztratív távolságával! Egy értéknek nincs párja.',
    parok: [
      ['Közvetlenül csatlakozó hálózat', '0'],
      ['Statikus útvonal', '1'],
      ['EIGRP (belső)', '90'],
      ['OSPF', '110']
    ],
    tobblet: ['120'],
    m: 'Több forrásból ismert útvonal közül a kisebb adminisztratív távolságú kerül az irányítótáblába. A 120 a RIP értéke.' },
  { id: 'par-014', t: 'halo-szolg', tipus: 'par', q: 'Párosítsd a címfordítás fajtáját a leírásával!',
    parok: [
      ['Statikus NAT', 'Egy belső cím mindig ugyanarra a nyilvános címre fordítódik'],
      ['Dinamikus NAT', 'A belső címek egy nyilvános címkészletből kapnak címet, amíg van szabad'],
      ['PAT (NAT overload)', 'Sok belső cím egyetlen nyilvános címen osztozik, portszámmal megkülönböztetve'],
      ['Porttovábbítás', 'Kívülről, egy adott portra érkező kapcsolat egy belső szerverhez jut']
    ],
    m: 'Az otthoni routerek PAT-ot használnak. Cisco-n: `ip nat inside source list 1 interface g0/1 overload`.' },
  { id: 'par-015', t: 'halo-men', tipus: 'par', q: 'Párosítsd a protokollt a feladatával!',
    parok: [
      ['CDP / LLDP', 'A közvetlen szomszéd eszközök felderítése'],
      ['Syslog', 'Naplóüzenetek gyűjtése egy központi szerveren'],
      ['SNMP', 'Eszközök állapotának lekérdezése és riasztások (trap) küldése'],
      ['NTP', 'Az eszközök órájának szinkronizálása']
    ],
    m: 'A CDP Cisco-saját, az LLDP szabványos. A pontos idő nélkül a különböző eszközök naplói nem vethetők össze, ezért az NTP a hibakereséshez is fontos.' },
  { id: 'par-016', t: 'halo-wifi', tipus: 'par', q: 'Párosítsd a Wi-Fi biztonsági módot a jellemzőjével!',
    parok: [
      ['WEP', 'Elavult, percek alatt feltörhető'],
      ['WPA2-Personal', 'Közös jelszó (PSK), AES-titkosítással'],
      ['WPA2-Enterprise', 'Felhasználónkénti hitelesítés 802.1X-szel és RADIUS-szerverrel'],
      ['WPA3-Personal', 'SAE-kézfogás: egy lehallgatott kézfogásból nem lehet offline kitalálni a jelszót']
    ],
    m: 'Cégnél az Enterprise mód az ajánlott: ha valaki kilép, csak az ő fiókját kell letiltani, nem kell mindenkinél jelszót cserélni.' },
  { id: 'par-017', t: 'nos-win', tipus: 'par', q: 'Párosítsd a Windows Server szerepkört a feladatával!',
    parok: [
      ['WSUS', 'A Windows-frissítések központi letöltése és jóváhagyás utáni kiosztása'],
      ['WDS', 'Operációs rendszer telepítése hálózatról (PXE)'],
      ['IIS', 'Webkiszolgáló'],
      ['AD CS', 'Tanúsítványok kiadása (saját hitelesítésszolgáltató)'],
      ['RDS', 'Távoli asztali munkamenetek és alkalmazások több felhasználónak']
    ],
    m: 'Szerepkört a Kiszolgálókezelőből vagy PowerShellből (`Install-WindowsFeature`) lehet telepíteni.' },
  { id: 'par-018', t: 'nos-ad', tipus: 'par', q: 'Párosítsd az FSMO-szerepet a feladatával!',
    parok: [
      ['Sémafőkiszolgáló', 'A címtár sémájának módosítása'],
      ['Tartománynév-főkiszolgáló', 'Tartományok hozzáadása és eltávolítása az erdőben'],
      ['RID-főkiszolgáló', 'Azonosító-tartományok kiosztása a tartományvezérlőknek'],
      ['PDC-emulátor', 'Időforrás, jelszóváltások és fiókzárolások elsődleges helye'],
      ['Infrastruktúra-főkiszolgáló', 'A más tartományok objektumaira mutató hivatkozások frissítése']
    ],
    m: 'Az első kettő erdőszintű (erdőnként egy), a többi tartományszintű (tartományonként egy). Lekérdezés: `netdom query fsmo`.' },
  { id: 'par-019', t: 'nos-linux', tipus: 'par', q: 'Párosítsd a Linux-fájlt vagy -könyvtárat a tartalmával!',
    parok: [
      ['/etc/passwd', 'A felhasználói fiókok listája (jelszó nélkül)'],
      ['/etc/shadow', 'A jelszóhash-ek és a lejárati adatok'],
      ['/etc/fstab', 'Az induláskor csatolandó fájlrendszerek'],
      ['/etc/hosts', 'Helyi névfeloldás: név és IP-cím párok'],
      ['/var/log', 'A naplófájlok helye']
    ],
    m: 'Az /etc/shadow-t csak a root olvashatja. Az /etc/hosts bejegyzései általában megelőzik a DNS-t (a sorrendet az /etc/nsswitch.conf adja meg).' },
  { id: 'par-020', t: 'nos-linux', tipus: 'par', q: 'Párosítsd a Linux-parancsot a feladatával!',
    parok: [
      ['systemctl restart ssh', 'Szolgáltatás újraindítása'],
      ['ip a', 'Az interfészek és IP-címeik kiírása'],
      ['df -h', 'A fájlrendszerek foglaltsága, olvasható mértékegységgel'],
      ['ps aux', 'Az összes futó folyamat listája'],
      ['tail -f /var/log/syslog', 'A napló végének folyamatos figyelése']
    ],
    m: 'A `systemctl status` megmutatja egy szolgáltatás állapotát és utolsó naplósorait; a `journalctl -u ssh` a teljes naplóját.' },
  { id: 'par-021', t: 'nos-virt', tipus: 'par', q: 'Párosítsd a VirtualBox hálózati módját a leírásával!',
    parok: [
      ['NAT', 'Internetet kap a gazdán keresztül, de kívülről csak porttovábbítással érhető el'],
      ['Hidalt (Bridged)', 'Saját címmel a fizikai hálózat tagja'],
      ['Csak gazda (Host-only)', 'Csak a gazdagéppel és a többi ilyen módú virtuális géppel kommunikál'],
      ['Belső hálózat (Internal)', 'Csak az azonos nevű belső hálózat virtuális gépei érik el egymást']
    ],
    m: 'Labornál gyakori a két hálókártya: egy NAT az internethez és egy belső hálózat a gépek egymás közötti forgalmához.' },
  { id: 'par-022', t: 'felho-alap', tipus: 'par', q: 'Párosítsd a felhőszolgáltatási modellt a példájával!',
    parok: [
      ['IaaS', 'Azure Virtual Machines, Amazon EC2'],
      ['PaaS', 'Azure App Service, felügyelt SQL-adatbázis'],
      ['SaaS', 'Microsoft 365, Gmail'],
      ['FaaS (szerver nélküli)', 'Azure Functions, AWS Lambda']
    ],
    m: 'IaaS-nál az operációs rendszertől felfelé minden az ügyfélé, PaaS-nál csak az alkalmazás és az adat, SaaS-nál csak az adat, a fiókok és a hozzáférések.' },
  { id: 'par-023', t: 'felho-szolg', tipus: 'par', q: 'Párosítsd az Azure-szolgáltatást az AWS-megfelelőjével! Egy AWS-szolgáltatásnak nincs párja.',
    parok: [
      ['Blob Storage', 'S3'],
      ['Virtual Network (VNet)', 'VPC'],
      ['Azure Monitor', 'CloudWatch'],
      ['Azure Functions', 'Lambda']
    ],
    tobblet: ['Route 53'],
    m: 'A Route 53 az AWS DNS-szolgáltatása, az Azure-ban az Azure DNS felel meg neki.' },
  { id: 'par-024', t: 'felho-uzem', tipus: 'par', q: 'Párosítsd a rendelkezésre állást a megengedett éves kieséssel!',
    parok: [
      ['99%', 'kb. 3,65 nap'],
      ['99,9%', 'kb. 8,8 óra'],
      ['99,99%', 'kb. 53 perc'],
      ['99,999%', 'kb. 5 perc']
    ],
    m: 'Egy év 8760 óra. A kiesés = (100% − SLA) · 8760 óra; minden újabb kilences tizedére csökkenti.' },
  { id: 'par-025', t: 'felho-devops', tipus: 'par', q: 'Párosítsd a Kubernetes-fogalmat a jelentésével!',
    parok: [
      ['Pod', 'A legkisebb egység: egy vagy több összetartozó konténer'],
      ['Deployment', 'Előírja, hány példány fusson, és frissítéskor cseréli őket'],
      ['Service', 'Állandó elérési cím a változó podok előtt'],
      ['Node (csomópont)', 'A fürt egy gépe, ezen futnak a podok']
    ],
    m: 'A podok jönnek-mennek, új IP-címet kapnak, ezért kell eléjük Service. A fürtöt a `kubectl` paranccsal kezeljük.' },
  { id: 'par-026', t: 'halo-wifi', tipus: 'par', q: 'Párosítsd a Wi-Fi-generáció nevét az IEEE-szabvánnyal! Egy szabványnak nincs párja.',
    parok: [
      ['Wi-Fi 4', '802.11n'],
      ['Wi-Fi 5', '802.11ac'],
      ['Wi-Fi 6', '802.11ax'],
      ['Wi-Fi 7', '802.11be']
    ],
    tobblet: ['802.11g'],
    m: 'A számozott neveket a Wi-Fi Alliance 2018-ban vezette be. A Wi-Fi 6E ugyanaz a 802.11ax, csak a 6 GHz-es sávot is használja. A régebbi 802.11b és 802.11g csak 2,4 GHz-en működik.' },
  { id: 'par-027', t: 'halo-men', tipus: 'par', q: 'Párosítsd a syslog-szint számát a nevével! Egy névnek nincs párja.',
    parok: [
      ['0', 'Emergencies'],
      ['3', 'Errors'],
      ['4', 'Warnings'],
      ['6', 'Informational']
    ],
    tobblet: ['Debugging'],
    m: 'A teljes sor: 0 emergencies, 1 alerts, 2 critical, 3 errors, 4 warnings, 5 notifications, 6 informational, 7 debugging. A debugging a 7-es, a legkevésbé súlyos szint, ezért itt nincs párja.' },

  /* =====================================================================
   * KIEGÉSZÍTÉS
   * ===================================================================== */
  { id: 'kie-001', t: 'halo-szolg', tipus: 'kieg', q: 'Melyik Cisco IOS interfészparancs továbbítja a DHCP-kéréseket egy másik alhálózatban lévő szerverhez? Csak a parancs nevét írd, a cím nélkül.',
    be: ['ip helper-address'],
    m: 'Például: `ip helper-address 10.0.0.10` a kliensek felőli interfészen. A router a szórásos DHCP-kérést egyedi címzésű csomagként küldi tovább a szervernek.' },
  { id: 'kie-002', t: 'halo-eszk', tipus: 'kieg', q: 'Melyik paranccsal mented a Cisco eszköz futó konfigurációját az indulókonfigurációba (privilegizált módban)?',
    be: ['copy running-config startup-config', 'copy run start', 'write memory', 'write', 'wr', 'wr mem'],
    m: 'Mentés nélkül az újraindítás után elveszik minden változtatás. Ellenőrzés: `show startup-config`.' },
  { id: 'kie-003', t: 'halo-eszk', tipus: 'kieg', q: 'Melyik paranccsal listázod röviden, táblázatosan a Cisco router interfészeit, IP-címüket és állapotukat?',
    be: ['show ip interface brief', 'sh ip int br', 'sh ip int brief', 'show ip int brief', 'show ip int br'],
    m: 'Az utolsó két oszlop (Status, Protocol) mutatja, hogy fizikailag és logikailag is fel van-e kapcsolva az interfész. Az „administratively down” azt jelenti, hogy nincs kiadva a `no shutdown`.' },
  { id: 'kie-004', t: 'halo-rout', tipus: 'kieg', q: 'Írd be azt az IOS-parancsot (globális konfigurációs módban), amely alapértelmezett statikus útvonalat ad a 10.0.0.1-es következő ugrás felé!',
    be: ['ip route 0.0.0.0 0.0.0.0 10.0.0.1'],
    m: 'A 0.0.0.0 0.0.0.0 minden címre illeszkedik, ezért akkor használja a router, ha nincs pontosabb útvonal. Az irányítótáblában „S*” jelöli, és ez a „Gateway of last resort”.' },
  { id: 'kie-005', t: 'halo-cim', tipus: 'kieg', q: 'Hány kiosztható hosztcím van egy /27-es IPv4-alhálózatban? Számmal válaszolj.',
    be: ['30'],
    m: '32 − 27 = 5 hosztbit, 2⁵ = 32 cím. Ebből a hálózatcím és a szórási cím nem osztható ki: 32 − 2 = 30.' },
  { id: 'kie-006', t: 'halo-cim', tipus: 'kieg', q: 'Írd le a /26-os prefixnek megfelelő alhálózati maszkot pontozott decimális alakban!',
    be: ['255.255.255.192'],
    m: 'Az utolsó oktettben 2 hálózati bit van: 128 + 64 = 192.' },
  { id: 'kie-007', t: 'alap-szam', tipus: 'kieg', q: 'Mennyi a hexadecimális FF értéke decimálisan?',
    be: ['255'],
    m: 'F = 15, így 15 · 16 + 15 = 255. Ez a legnagyobb 8 biten ábrázolható szám (11111111).' },
  { id: 'kie-008', t: 'alap-szam', tipus: 'kieg', q: 'Írd fel a 192-t 8 bites bináris számként!',
    be: ['11000000', '1100 0000'],
    m: '192 = 128 + 64, tehát az első két bit 1, a többi 0. Ez a /26-os maszk utolsó oktettje is.' },
  { id: 'kie-009', t: 'halo-cim', tipus: 'kieg', q: 'Hány bites egy IPv6-cím? Számmal válaszolj.',
    be: ['128'],
    m: 'Az IPv4-cím 32 bites. Az IPv6-címet 8 darab 16 bites, hexadecimális csoportban írjuk, kettősponttal elválasztva.' },
  { id: 'kie-010', t: 'nos-win', tipus: 'kieg', q: 'Melyik paranccsal üríted a Windows-kliens DNS-gyorsítótárát?',
    be: ['ipconfig /flushdns'],
    m: 'Akkor kell, ha egy név még a régi IP-címre oldódik fel. A gyorsítótár tartalma: `ipconfig /displaydns`.' },
  { id: 'kie-011', t: 'nos-win', tipus: 'kieg', q: 'Melyik paranccsal ellenőrizheted és javíthatod a Windows sérült rendszerfájljait (rendszergazdai parancssorban)?',
    be: ['sfc /scannow'],
    m: 'Ha az `sfc` sem tudja javítani a hibát, a `DISM /Online /Cleanup-Image /RestoreHealth` a Windows-összetevők tárolóját állítja helyre.' },
  { id: 'kie-012', t: 'nos-ad', tipus: 'kieg', q: 'Melyik paranccsal frissíted azonnal a csoportházirendet egy kliensen úgy, hogy a változatlan beállítások is újra érvényesüljenek?',
    be: ['gpupdate /force'],
    m: 'A ténylegesen érvényes házirendeket a `gpresult /r` mutatja meg.' },
  { id: 'kie-013', t: 'nos-ad', tipus: 'kieg', q: 'Melyik PowerShell-parancsmag hoz létre új felhasználót az Active Directoryban?',
    be: ['New-ADUser'],
    m: 'Az ActiveDirectory modul része. Társai: `Set-ADUser`, `Remove-ADUser`, `Get-ADUser`, `Unlock-ADAccount`.' },
  { id: 'kie-014', t: 'nos-ad', tipus: 'kieg', q: 'Hogy hívják azt a DNS-rekordtípust, amely egy IP-címhez nevet rendel (fordított keresés)?',
    be: ['PTR', 'PTR rekord'],
    m: 'A fordított zónák a különleges in-addr.arpa (IPv6-nál ip6.arpa) tartományban vannak. Az A rekord a név → IPv4-cím irány.' },
  { id: 'kie-015', t: 'nos-linux', tipus: 'kieg', q: 'Melyik paranccsal indítod újra az ssh szolgáltatást egy systemd-t használó Debian vagy Ubuntu rendszeren?',
    be: ['systemctl restart ssh', 'sudo systemctl restart ssh', 'systemctl restart sshd', 'sudo systemctl restart sshd', 'systemctl restart ssh.service', 'sudo systemctl restart ssh.service', 'service ssh restart', 'sudo service ssh restart'],
    m: 'A `systemctl enable ssh` azt állítja be, hogy induláskor magától elinduljon. Beállításfájl módosítása után a `reload` is elég lehet.' },
  { id: 'kie-016', t: 'nos-linux', tipus: 'kieg', q: 'Add meg számmal a jogosultságot: a tulajdonos olvashatja és írhatja, a csoport csak olvashatja, a többiek semmit sem tehetnek.',
    be: ['640'],
    m: 'r = 4, w = 2, x = 1: rw- = 6, r-- = 4, --- = 0. Beállítás: `chmod 640 fajl`.' },
  { id: 'kie-017', t: 'nos-linux', tipus: 'kieg', q: 'Melyik fájlban vannak a Linux-felhasználók jelszóhash-ei? Teljes elérési úttal válaszolj.',
    be: ['/etc/shadow'],
    m: 'Az /etc/passwd mindenki számára olvasható, ezért a hash-ek külön, csak a root által olvasható fájlba kerültek.' },
  { id: 'kie-018', t: 'nos-linux', tipus: 'kieg', q: 'Melyik paranccsal telepíted az apache2 csomagot Debian vagy Ubuntu rendszeren?',
    be: ['apt install apache2', 'sudo apt install apache2', 'apt-get install apache2', 'sudo apt-get install apache2', 'apt install -y apache2', 'sudo apt install -y apache2', 'apt -y install apache2', 'sudo apt -y install apache2'],
    m: 'Előtte érdemes frissíteni a csomaglistát: `apt update`. Red Hat-alapú rendszeren a csomag neve httpd, a parancs `dnf install httpd`.' },
  { id: 'kie-019', t: 'nos-virt', tipus: 'kieg', q: 'Melyik Docker-paranccsal listázod a futó konténereket?',
    be: ['docker ps', 'docker container ls', 'docker container list', 'sudo docker ps'],
    m: 'A `docker ps -a` a leállított konténereket is mutatja. Az image-ek listája: `docker images`.' },
  { id: 'kie-020', t: 'alap-os', tipus: 'kieg', q: 'Melyik Windows-parancs mutatja meg a hálózati kártyák teljes IP-beállítását, a MAC-címmel és a DNS-szerverekkel együtt?',
    be: ['ipconfig /all'],
    m: 'A kapcsoló nélküli `ipconfig` csak a címet, a maszkot és az átjárót írja ki. Linuxon az `ip a` és a `resolvectl status` adja ugyanezt.' },
  { id: 'kie-021', t: 'alap-bizt', tipus: 'kieg', q: 'Melyik protokoll titkosítja a HTTPS-forgalmat? Rövidítéssel válaszolj.',
    be: ['TLS', 'TLS 1.3', 'TLS 1.2'],
    m: 'A TLS az SSL utódja; az SSL minden változata és a TLS 1.0–1.1 is elavult. A HTTPS a TCP 443-as portot használja.' },
  { id: 'kie-022', t: 'felho-uzem', tipus: 'kieg', q: 'Egy szolgáltatás 99,9%-os rendelkezésre állást vállal. Nagyjából hány óra kiesés fér bele egy évbe? Egész számra kerekítve válaszolj.',
    be: ['9', '9 óra'],
    m: '0,1% · 8760 óra = 8,76 óra ≈ 9 óra.' },
  { id: 'kie-023', t: 'felho-szolg', tipus: 'kieg', q: 'Mi az Azure parancssori eszközének (Azure CLI) parancsa? Egy szót írj.',
    be: ['az'],
    m: 'Például `az group create --name rg-teszt --location westeurope`. Az AWS megfelelője az `aws` parancs.' },
  { id: 'kie-024', t: 'felho-devops', tipus: 'kieg', q: 'Melyik Git-paranccsal töltöd fel a helyi commitokat a távoli tárolóba?',
    be: ['git push'],
    m: 'A `git commit` csak helyben ment. A távoli változásokat a `git pull` hozza le.' },
  { id: 'kie-025', t: 'halo-sw', tipus: 'kieg', q: 'Melyik Cisco IOS interfészparancs állítja a switchportot hozzáférési (access) módba? A teljes parancsot írd.',
    be: ['switchport mode access'],
    m: 'Utána a VLAN: `switchport access vlan 10`. Trönkhöz: `switchport mode trunk`.' },
  { id: 'kie-026', t: 'halo-bizt', tipus: 'kieg', q: 'Melyik Cisco IOS interfészparancs kapcsolja be a port-securityt egy access módú porton? A teljes parancsot írd.',
    be: ['switchport port-security'],
    m: 'További beállítások: `switchport port-security maximum 2`, `switchport port-security mac-address sticky`, `switchport port-security violation restrict`. Az alapértelmezett megsértési mód a shutdown.' },
  { id: 'kie-027', t: 'halo-men', tipus: 'kieg', q: 'Írd be azt a globális konfigurációs parancsot, amellyel a router a naplóüzeneteit a 10.0.0.50 című syslog-szerverre küldi!',
    be: ['logging host 10.0.0.50', 'logging 10.0.0.50'],
    m: 'Hogy mely szintek jussanak el a szerverre, a `logging trap` adja meg (például a `logging trap warnings` a 0–4. szintet). A syslog az 514-es UDP-portot használja.' },
  { id: 'kie-028', t: 'halo-men', tipus: 'kieg', q: 'Melyik paranccsal listázod egy Cisco eszközön a CDP-vel felderített közvetlen szomszédokat?',
    be: ['show cdp neighbors', 'show cdp neighbor', 'show cdp nei', 'sh cdp neighbors', 'sh cdp neighbor', 'sh cdp nei', 'sh cdp ne'],
    m: 'A részletes változat (`show cdp neighbors detail`) a szomszéd IP-címét és szoftververzióját is mutatja. Az LLDP megfelelője: `show lldp neighbors`.' },
  { id: 'kie-029', t: 'halo-wifi', tipus: 'kieg', q: 'Melyik IEEE-szabványcsalád írja le a vezeték nélküli helyi hálózatokat (Wi-Fi)? A számát írd, például 802.3.',
    be: ['802.11', 'IEEE 802.11'],
    m: 'A 802.3 az Ethernet, a 802.1Q a VLAN-címkézés, a 802.1X a port alapú hitelesítés. A Wi-Fi-változatok betűt kapnak: 802.11n (Wi-Fi 4), 802.11ac (Wi-Fi 5), 802.11ax (Wi-Fi 6).' },
  { id: 'kie-030', t: 'halo-szolg', tipus: 'kieg', q: 'Melyik paranccsal nézed meg a routeren az éppen érvényes NAT-fordításokat?',
    be: ['show ip nat translations', 'show ip nat translation', 'show ip nat trans', 'show ip nat tr', 'sh ip nat translations', 'sh ip nat translation', 'sh ip nat trans', 'sh ip nat tr'],
    m: 'Minden sorban látszik a belső helyi, a belső globális, a külső helyi és a külső globális cím, PAT-nál a portszámokkal együtt. A dinamikus bejegyzések törlése: `clear ip nat translation *`.' },
  { id: 'kie-031', t: 'halo-eszk', tipus: 'kieg', q: 'Melyik globális konfigurációs paranccsal generálsz RSA-kulcspárt az SSH-hoz? A kulcsméretet nem kell beírnod.',
    be: ['crypto key generate rsa'],
    m: 'A router ezután rákérdez a kulcs méretére: legalább 1024 bitet adj meg. Előtte kell a `hostname` és az `ip domain-name`, különben a parancs hibát ad.' },

  /* =====================================================================
   * SZAKMAI ANGOL
   * ===================================================================== */
  { id: 'ang-001', t: 'halo-proto', angol: true, q: 'A `ping` ezt írja ki: „Request timed out.” Mit jelent?',
    a: ['A célgép nem válaszolt az időkorláton belül', 'A célgép neve nem oldható fel', 'A ping parancsot hibásan adtad ki', 'A célgép válaszolt, de lassan'],
    m: 'Oka lehet, hogy a gép ki van kapcsolva, a tűzfal eldobja az ICMP-t, vagy a válasz útja hibás. A névfeloldási hiba üzenete más: „could not find host”.' },
  { id: 'ang-002', t: 'nos-linux', angol: true, q: 'Egy Linux-parancs ezt írja ki: „Permission denied”. Mi a gond?',
    a: ['Nincs jogosultságod a művelethez, például a fájl olvasásához vagy írásához', 'A fájl nem létezik', 'Betelt a lemez', 'A parancs nincs telepítve'],
    m: 'Nézd meg a jogokat (`ls -l`), és ha indokolt, futtasd `sudo`-val. A nem létező fájlnál „No such file or directory”, a hiányzó parancsnál „command not found” az üzenet.' },
  { id: 'ang-003', t: 'halo-rout', angol: true, q: 'A `ping` válasza: „Destination host unreachable”. Mit jelent?',
    a: ['Egy router vagy maga a küldő gép jelzi, hogy nem tudja a csomagot a célhoz eljuttatni', 'A célgép válaszolt, de elutasította a kapcsolatot', 'A DNS-szerver nem érhető el', 'Lejárt a ping időkorlátja'],
    m: 'Gyakori ok: nincs útvonal a célhálózatba, vagy a helyi hálózaton nem érkezik ARP-válasz. Ha egy távoli router küldi, a válasz feladója a router címe.' },
  { id: 'ang-004', t: 'nos-linux', angol: true, q: 'Mit jelent a „No space left on device” hibaüzenet?',
    a: ['Betelt a fájlrendszer (vagy elfogytak az inode-ok)', 'Nincs csatlakoztatva a lemez', 'A fájl túl nagy a memóriához', 'Az eszköz írásvédett'],
    m: 'Ellenőrzés: `df -h` a helyhez, `df -i` az inode-okhoz. Gyakori bűnös a nagyra nőtt napló a /var/log alatt.' },
  { id: 'ang-005', t: 'alap-fejl', angol: true, q: 'Egy weboldal ezt jelzi: „503 Service Unavailable”. Mit jelent?',
    a: ['A szerver átmenetileg nem tudja kiszolgálni a kérést, például túlterhelt vagy karbantartás alatt áll', 'A kért oldal nem létezik', 'Nincs jogod az oldal megtekintéséhez', 'Az oldal véglegesen új címre költözött'],
    m: 'Az 5xx kódok a szerver oldali hibák. A 404 a nem található, a 403 a tiltott, a 301 a véglegesen átköltözött erőforrás.' },
  { id: 'ang-006', t: 'halo-eszk', angol: true, q: 'Egy Cisco routeren ezt kapod: „% Invalid input detected at \'^\' marker.” Mit jelent?',
    a: ['A parancs a ^ jellel mutatott helyen hibás: elírtad, vagy nem a megfelelő módban vagy', 'A parancs helyes, de nincs hozzá jogosultságod', 'A konfiguráció mentése nem sikerült', 'Az interfész le van kapcsolva'],
    m: 'Gyakori hiba, hogy egy globális konfigurációs parancsot privilegizált módban (vagy fordítva) adunk ki. A „% Incomplete command” azt jelenti, hogy a parancs hiányos.' },
  { id: 'ang-007', t: 'alap-os', angol: true, q: 'Mit jelent egy dokumentációban a „deprecated” jelző egy funkció mellett?',
    a: ['Elavult: egyelőre még működik, de később eltávolítják, ezért új megoldásban ne használd', 'Hibás, egyáltalán nem működik', 'Kísérleti, még nem végleges', 'Csak fizetős változatban érhető el'],
    m: 'A kísérleti funkció jelzője az „experimental” vagy a „preview”. A „deprecated” után általában megnevezik a javasolt utódot is.' },
  { id: 'ang-008', t: 'nos-win', angol: true, q: 'Egy frissítés leírásában ez áll: „This update requires a restart.” Mit kell tenned?',
    a: ['A telepítés befejezéséhez újra kell indítani a gépet', 'A frissítést újra le kell tölteni', 'Előbb vissza kell állítani a régi verziót', 'Semmit, a frissítés újraindítás nélkül is teljes'],
    m: 'Szervereken ezt karbantartási időablakba kell ütemezni. A WSUS-ban és a csoportházirendben szabályozható, mikor indulhat újra a gép.' },
  { id: 'ang-009', t: 'felho-uzem', angol: true, q: 'Új virtuális gép létrehozásakor ezt az üzenetet kapod: „Quota exceeded”. Mit jelent?',
    a: ['Elérted az előfizetésre vagy a régióra engedélyezett erőforrás-korlátot (például a processzormagok számát)', 'Lejárt a jelszavad', 'Elfogyott a pénz a bankkártyán', 'A kiválasztott operációs rendszer nem támogatott'],
    m: 'A kvóta (quota) a szolgáltató által beállított korlát. A portálon megnézhető, és kérhető az emelése.' },
  { id: 'ang-010', t: 'alap-bizt', angol: true, q: 'SSH-kapcsolódáskor ezt látod: „WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!” Mi a helyes lépés?',
    a: ['Kideríteni, miért változott a szerver kulcsa (például újratelepítették), mert közbeékelődéses támadás is lehet; csak utána fogadod el az új kulcsot', 'Azonnal elfogadni, ez csak egy szokásos figyelmeztetés', 'Újraindítani a saját gépedet', 'Lecserélni a saját jelszavadat'],
    m: 'Az SSH-kliens a known_hosts fájlban tárolja a szerverek kulcsát. Ha ellenőrizted, hogy a változás jogos, a régi bejegyzés így törölhető: `ssh-keygen -R szervernev`.' },
  { id: 'ang-011', t: 'nos-win', angol: true, q: 'Egy Windows-parancs ezt írja ki: „Access is denied.” Mi a legvalószínűbb ok?',
    a: ['A művelethez rendszergazdai jog kell, a parancssor viszont nem rendszergazdaként fut', 'A parancs nem létezik', 'A hálózati kábel ki van húzva', 'Betelt a lemez'],
    m: 'Megoldás: rendszergazdaként futtatott parancssor vagy PowerShell. Fájlnál az NTFS-jogosultságot is ellenőrizni kell.' },
  { id: 'ang-012', t: 'halo-szolg', angol: true, q: 'A DHCP-szerver naplójában ez áll: „Scope 10.0.10.0 is 100 percent full with 0 IP addresses remaining.” Mit jelent?',
    a: ['Elfogytak a kiosztható címek a hatókörben', 'A DHCP-szerver nincs engedélyezve az AD-ben', 'A kliens hálózati kártyája hibás', 'A DNS-szerver nem válaszol'],
    m: 'Megoldás lehet a hatókör bővítése, a bérleti idő csökkentése (sok rövid ideig ott lévő eszköznél), vagy a régi foglalások törlése.' },
  { id: 'ang-013', t: 'alap-bizt', angol: true, q: 'Mit jelent egy termék esetében az „end of life (EOL)”?',
    a: ['A gyártó már nem ad hozzá frissítést, biztonsági javítást sem', 'A termék garanciája most kezdődik', 'A termék új verziója megjelent, de a régit is támogatják', 'A termék akciós áron kapható'],
    m: 'Az EOL rendszer ismert sérülékenységei javítatlanok maradnak, ezért le kell cserélni vagy elkülöníteni. Jellemző példa a régi Windows-verziók.' },
  { id: 'ang-014', t: 'alap-hw', angol: true, q: 'Mit jelent egy szerver adatlapján a „hot-swappable” jelző (például a lemezeknél vagy a tápegységeknél)?',
    a: ['Az alkatrész működés közben, a gép leállítása nélkül cserélhető', 'Az alkatrész melegszik, külön hűtés kell neki', 'Csak a gyártó szervize cserélheti', 'Az alkatrész automatikusan frissíti a firmware-ét'],
    m: 'Redundáns tápegységgel vagy RAID-tömbbel együtt így a hiba leállás nélkül javítható.' },
  { id: 'ang-015', t: 'halo-proto', angol: true, q: 'Mit jelent egy hálózati mérésnél a „throughput”?',
    a: ['Az időegység alatt ténylegesen átvitt adatmennyiség', 'A csomagok késleltetése', 'Az elveszett csomagok aránya', 'A kábel elméleti maximális sebessége'],
    m: 'A késleltetés angolul latency, a csomagvesztés packet loss, a névleges sávszélesség bandwidth. A throughput általában kisebb a sávszélességnél.' },
  { id: 'ang-016', t: 'nos-ad', angol: true, q: 'Bejelentkezéskor ez az üzenet jelenik meg: „The trust relationship between this workstation and the primary domain failed.” Mit jelent?',
    a: ['Megszakadt a bizalom a gép tartományi fiókja és a tartomány között; a gépet újra be kell léptetni, vagy a fiókját helyre kell állítani', 'A felhasználó jelszava lejárt', 'Nincs internetkapcsolat', 'A tartományvezérlő merevlemeze megtelt'],
    m: 'Gyakran egy régi mentésből visszaállított vagy sokáig kikapcsolt gépnél fordul elő. PowerShellben javítható: `Test-ComputerSecureChannel -Repair`.' },
  { id: 'ang-017', t: 'alap-hw', angol: true, tipus: 'par', q: 'Párosítsd a számítógép-alkatrész angol nevét a magyar megfelelőjével! Egy magyar szónak nincs párja.',
    parok: [
      ['motherboard', 'alaplap'],
      ['power supply unit', 'tápegység'],
      ['hard disk drive', 'merevlemez'],
      ['heat sink', 'hűtőborda']
    ],
    tobblet: ['videókártya'],
    m: 'A videókártya angolul graphics card (vagy GPU). A tápegység rövidítése PSU.' },
  { id: 'ang-018', t: 'halo-eszk', angol: true, tipus: 'par', q: 'Párosítsd a hálózati eszköz angol nevét a magyar megfelelőjével!',
    parok: [
      ['switch', 'kapcsoló'],
      ['router', 'forgalomirányító'],
      ['access point', 'vezeték nélküli hozzáférési pont'],
      ['firewall', 'tűzfal']
    ],
    m: 'A magyar szakszövegben gyakran az angol nevet használjuk (switch, router). Az eszközök felületén mindig angol szó szerepel.' },
  { id: 'ang-019', t: 'alap-bizt', angol: true, tipus: 'par', q: 'Párosítsd az angol biztonsági szakszót a magyar jelentésével!',
    parok: [
      ['vulnerability', 'sérülékenység'],
      ['patch', 'javítócsomag'],
      ['threat', 'fenyegetés'],
      ['least privilege', 'legkisebb jogosultság elve']
    ],
    m: 'A kockázat (risk) a fenyegetés és a sérülékenység együttese: mekkora az esélye és a kára annak, hogy valaki kihasználja a hibát.' },
  { id: 'ang-020', t: 'felho-uzem', angol: true, tipus: 'par', q: 'Párosítsd az angol üzemeltetési szakszót a magyar jelentésével!',
    parok: [
      ['downtime', 'leállás, kiesési idő'],
      ['failover', 'feladatátvétel egy tartalék rendszerre'],
      ['scalability', 'skálázhatóság'],
      ['backup', 'biztonsági mentés']
    ],
    m: 'A visszaállítás a restore; a mentésből való helyreállítás egész folyamata a recovery.' },
  { id: 'ang-021', t: 'nos-linux', angol: true, tipus: 'par', q: 'Párosítsd az angol rendszergazdai szakszót a magyar jelentésével!',
    parok: [
      ['file system', 'fájlrendszer'],
      ['mount', 'csatolás'],
      ['daemon', 'háttérben futó szolgáltatásprogram'],
      ['shell', 'parancsértelmező']
    ],
    m: 'A démonok nevének vége gyakran d betű: sshd, httpd, systemd.' },
  { id: 'ang-022', t: 'halo-szolg', angol: true, tipus: 'par', q: 'Párosítsd a hálózati rövidítést az angol kifejtésével!',
    parok: [
      ['DNS', 'Domain Name System'],
      ['DHCP', 'Dynamic Host Configuration Protocol'],
      ['VPN', 'Virtual Private Network'],
      ['NAT', 'Network Address Translation']
    ],
    m: 'Ha tudod a kifejtést, a feladatot is tudod: a DNS névrendszer, a DHCP automatikus címkiosztás, a VPN titkosított alagút, a NAT címfordítás.' },
  { id: 'ang-023', t: 'alap-hw', angol: true, tipus: 'par', q: 'Párosítsd a hardveres rövidítést az angol kifejtésével!',
    parok: [
      ['RAID', 'Redundant Array of Independent Disks'],
      ['UPS', 'Uninterruptible Power Supply'],
      ['BIOS', 'Basic Input/Output System'],
      ['SSD', 'Solid-State Drive']
    ],
    m: 'A szünetmentes tápegység (UPS) áramkimaradáskor akkumulátorról táplálja a gépet, hogy szabályosan le lehessen állítani.' },
  { id: 'ang-024', t: 'felho-uzem', angol: true, tipus: 'kieg', q: 'Mi az SLA rövidítés angol kifejtése?',
    be: ['Service Level Agreement', 'Service-Level Agreement'],
    m: 'Magyarul szolgáltatási szintű megállapodás: a szolgáltató ebben vállal például rendelkezésre állást, és kártérítést, ha nem teljesíti.' },
  { id: 'ang-025', t: 'alap-bizt', angol: true, tipus: 'kieg', q: 'Mi az MFA rövidítés angol kifejtése?',
    be: ['Multi-Factor Authentication', 'Multifactor Authentication', 'Multi Factor Authentication'],
    m: 'Magyarul többfaktoros hitelesítés: a jelszó mellé egy második tényező kell (telefonos alkalmazás, hardverkulcs, ujjlenyomat).' },
  { id: 'ang-026', t: 'halo-sw', angol: true, tipus: 'kieg', q: 'Mi a VLAN rövidítés angol kifejtése?',
    be: ['Virtual Local Area Network', 'Virtual LAN'],
    m: 'Egy switch portjait logikailag külön hálózatokra osztja. A VLAN-ok között routernek vagy 3. rétegbeli switchnek kell továbbítania.' },
  { id: 'ang-027', t: 'halo-bizt', angol: true, tipus: 'kieg', q: 'Hogy mondjuk angolul a „tűzfal” szót?',
    be: ['firewall'],
    m: 'A webalkalmazás-tűzfal angolul web application firewall (WAF).' },
  { id: 'ang-028', t: 'nos-win', angol: true, tipus: 'kieg', q: 'Melyik angol szó jelenti a „biztonsági mentés” kifejezést? Egy szót írj.',
    be: ['backup'],
    m: 'Ige alakban: to back up. A Windows Server beépített eszköze a Windows Server Backup, parancssorból `wbadmin`.' },
  { id: 'ang-029', t: 'felho-alap', angol: true, tipus: 'kieg', q: 'Mi az IaaS rövidítés angol kifejtése?',
    be: ['Infrastructure as a Service', 'Infrastructure-as-a-Service'],
    m: 'Hasonlóan: PaaS = Platform as a Service, SaaS = Software as a Service.' },
  { id: 'ang-030', t: 'alap-os', angol: true, tipus: 'kieg', q: 'Mi a CLI rövidítés angol kifejtése?',
    be: ['Command Line Interface', 'Command-Line Interface'],
    m: 'Magyarul parancssori felület. A grafikus felület a GUI (Graphical User Interface).' }
];
