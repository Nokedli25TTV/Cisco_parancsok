# 4. Tudásleltár

*0. fázis – projektállapot-felmérés · állapot: `caa14a7`*

A meglévő tartalom a tervezett **8 modulra** és a **4 tanulási szintre** vetítve:
elmélet → irányított gyakorlás → önálló labor → komplex kihívás.

## 4.1 Mennyi tartalom van ma

| Tartalomtípus | Darab | Hálózat | Linux | Egyéb |
|---|---|---|---|---|
| Parancstár-kártya | 135 | 75 | 60 | |
| Kódblokk-sor a parancstárakban | ~1 430 | 1 016 | 416 | |
| Jegyzet (rész) | 5 (31) | 2 (14) | 3 (17) | IoT, IKT: 0 |
| Kvízkérdés | 143 | 61 | 82 | |
| Terminálfeladat (IOS) | 40 | 40 | 0 | |
| Tanulókártya | 803 | 35 saját + 490 generált | 14 saját + 264 generált | |
| Alhálózat-feladat | végtelen | ✔ | | |
| Beépített eszköz | 3 | alhálózat-kalkulátor | chmod-kalkulátor, saját adatok | |

## 4.2 Modulok × tanulási szintek

**●** érdemi tartalom · **◐** részleges vagy csak útmutató · **○** nincs

| Modul | Elmélet | Irányított gyakorlás | Önálló labor | Komplex kihívás |
|---|---|---|---|---|
| **01 Network Engineering** | ◐ OSPF-jegyzetek; a többi téma csak parancstár-leírásként | ● kvíz, IOS-terminál, alhálózat, kártyák | ◐ „Gyakorlófeladat: 3 telephely” útmutatóként, ellenőrzés nélkül | ◐ hibakeresési táblázat (tünet → hol keresd), feladat nincs |
| **02 Windows Server** | ○ | ○ | ○ | ○ |
| **03 Linux Administration** | ◐ történet, jellemzők, felépítés; szolgáltatásokról nincs jegyzet | ◐ kvíz és kártyák; parancsbeírós gyakorlás nincs | ◐ „Dolgozat feladatról feladatra” útmutató, ellenőrzés nélkül | ○ |
| **04 Virtualizáció** | ◐ egy kártya: VMware VM-beállítások, partícionálás | ○ | ○ | ○ |
| **05 Cloud** | ○ | ○ | ○ | ○ |
| **06 Programozás és automatizálás** | ◐ Python (MCU) és Bash-szkript kártyák | ○ | ○ | ○ |
| **07 Adatbázisok és IT-biztonság** | ◐ Cisco Security kategória (10 kártya), SQL alapok (CREATE/GRANT) | ○ | ○ | ○ |
| **08 Komplex IT-labor** | ◐ „Vizsgamenet”, „Tipikus buktatók” | ○ | ○ | ◐ próbavizsga (csak elméleti és parancsos kérdés) |

**Következtetés:** a platform ma **erős a hálózati irányított gyakorlásban**, közepes a Linuxban, a
többi modul gyakorlatilag üres. **Önálló labor és komplex kihívás egyik modulban sincs ellenőrzött
formában.** Pedig a kitűzött elv („csak akkor elsajátított, ha önállóan is megoldod”) pont ezt a két
szintet igényli. Vagyis nem a kérdések számát kell növelni, hanem a 3. és 4. szintet kell felépíteni.

## 4.3 01 – Network Engineering részletesen

| Téma | Parancstár | Jegyzet | Kvíz | Terminál | Hiány |
|---|---|---|---|---|---|
| IOS alapok, CLI-módok, mentés | ✔ (8 kártya) | | ✔ részben (16 kérdés: portok, címek, alapok) | ✔ | |
| VLAN, trunk, VTP, SVI | ✔ | | | ✔ | elmélet, kvíz |
| Inter-VLAN routing (RoaS, L3 switch) | ✔ | | | ✔ (RoaS) | elmélet, kvíz |
| STP/RSTP, EtherChannel, HSRP | ✔ | | | | elmélet, kvíz, terminál |
| Statikus és alapértelmezett útvonal | ✔ | | | ✔ | kvíz |
| **OSPF (egy- és többterületű)** | ✔ | ✔✔ | ✔ (45 kérdés) | ✔ (16 feladat) | **ez az egyetlen teljes téma** |
| EIGRP, RIPv2, újraelosztás | ✔ | | | | minden szint |
| NAT/PAT | ✔ | | | ✔ (1) | elmélet, kvíz |
| ACL (standard, extended, IPv6) | ✔ | | | ✔ (1) | elmélet, kvíz, több feladat |
| DHCP, DNS, NTP, Syslog, SNMP, FTP, e-mail | ✔ | | | ✔ (DHCP) | elmélet, kvíz |
| IPv6 (címzés, SLAAC, DHCPv6, OSPFv3) | ✔ | | | | minden gyakorlási szint |
| Biztonság (SSH, port security, DHCP snooping, AAA, ZPF) | ✔ | | | ✔ (SSH) | elmélet, kvíz |
| WAN, VPN (PPP, GRE, IPsec) | ✔ | | | | minden gyakorlási szint |
| Wireless, IoT | ✔ | | | | elmélet, kvíz |
| Alhálózat-számítás | ✔ kalkulátor + táblázat | | ✔ (vizsgában) | | |
| **VLSM, címtervezés** | | | | | **minden szint** |
| **Hibakeresés** | ✔ táblázat | | | | **gyakorlás, labor, komplex** |

## 4.4 03 – Linux Administration részletesen

| Téma (a roadmap szerint) | Lefedettség | Hiány |
|---|---|---|
| Debian telepítés (VM, partíciók, telepítő) | ✔ parancstár | Ubuntu-eltérések |
| Felhasználók, csoportok, sudo, jogosultságok | ✔ parancstár + chmod-kalkulátor + kvíz | ACL (`setfacl`), umask |
| Fájlok, szövegfeldolgozás (grep, awk, sort, uniq, cső) | ✔ parancstár | gyakorlófeladat valódi bemenettel |
| Hálózat (ip, statikus IP, DNS-kliens, ping, ss) | ✔ parancstár | `nmcli`/netplan (Ubuntu) |
| Csomagkezelés, forráskódból telepítés | ✔ parancstár | |
| SSH, systemctl, scp | ✔ parancstár | kulcsos belépés, `journalctl` |
| Apache, PHP, MariaDB, phpMyAdmin, Joomla | ✔ parancstár | virtuális hosztok, HTTPS |
| **Tűzfal** (ufw / nftables) | ✗ | minden szint |
| **Nginx** | ✗ | minden szint |
| **DNS-szerver** (bind9), **DHCP-szerver** | ✗ | minden szint |
| Fájlmegosztás (Samba, NFS) | ✗ | minden szint |
| Ütemezés (cron, systemd timer), mentés | ✗ | minden szint |
| Bash-automatizálás | ◐ 2 kártya | gyakorló, feladatok |
| Linux-elmélet (történet, jellemzők, felépítés) | ✔ 3 jegyzet + 47 kvízkérdés | |
| **Parancsbeírós gyakorlás Linuxra** | ✗ | a terminál csak IOS-t ismer |

## 4.5 A többi modul: kiinduló állapot

* **02 Windows Server:** nulláról indul. Alapsorrend javaslat: telepítés és szerepkörök → AD DS és
  tartomány → DNS → DHCP → felhasználók, csoportok, OU-k → Group Policy → fájlszerver, NTFS- és
  megosztási jogok → PowerShell.
* **04 Virtualizáció:** egy VMware-kártya. A Linux-labor úgyis virtuális gépen fut, így ez
  természetesen kapcsolódik a 03-as modulhoz (hálózati módok: NAT, bridged, host-only, belső hálózat;
  snapshot).
* **05 Cloud:** nincs. A meglévő alapokra (Linux, hálózat) épülhet: IaaS/PaaS/SaaS,
  felelősségmegosztás, virtuális hálózat (VPC/VNet), biztonsági csoportok.
* **06 Programozás:** a böngészőben is futtatható (Python: Pyodide, SQL: SQLite WASM), így ez lehet az
  első modul, ahol **valódi kódfuttatás és automatikus ellenőrzés** van, szerver nélkül.
* **07 Adatbázis és biztonság:** az SQL ugyanígy futtatható a böngészőben; a biztonság a hálózati
  (ACL, ZPF, AAA) és a Linux (jogok, SSH, tűzfal) tartalomra épülhet.
* **08 Komplex labor:** a meglévő „3 telephely” és „Dolgozat feladatról feladatra” kártyák jó
  kiindulópontok: ezekből lehet az első ellenőrzött komplex feladat.

## 4.6 Javaslat a tartalom fejlesztéséhez

1. **A vizsgakövetelmény leképezése.** A szakma hivatalos képzési és kimeneti követelményeit
   (KKK) és programtantervét (PTT) érdemes kompetencialistává bontani, és minden kompetenciához
   felírni, melyik szinten van már tartalom. A leltár így a vizsgához mérhető lesz, nem csak a
   meglévő anyaghoz. *(Ehhez a hivatalos dokumentum kell; a jelenlegi leltár csak a repó tartalmát
   méri.)*
2. **Először a meglévő erős témák mélyítése 3–4. szintig**, mielőtt új modul nyílik. Az OSPF az
   egyetlen téma, ahol minden gyakorlási forma megvan, így erre érdemes elsőként megépíteni egy
   ellenőrzött labort és egy hibakeresési kihívást. Ez a „mintatéma”, amelyre a tartalomformátum
   ráhúzható.
3. **Hálózati hézagok** sorrendben: VLAN/STP/EtherChannel → ACL/NAT → IPv6 → VLSM-tervező →
   hibakeresési forgatókönyvek. Ezek a parancstárban már megvannak, csak a gyakorlás hiányzik.
4. **Linux:** parancsbeírós gyakorló, majd a szolgáltatások (tűzfal, DNS, DHCP, Nginx), mert a
   szerveres vizsgafeladatok ezekre épülnek.
5. **Kérdésminőség:** a 99 feleletválasztós kérdésből 55-ben a helyes válasz a leghosszabb
   (kódaudit T-09); az új kérdéseknél ezt a tartalomellenőrző figyelje.
