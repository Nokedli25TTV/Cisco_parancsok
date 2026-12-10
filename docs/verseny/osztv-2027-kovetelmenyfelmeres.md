# OSZTV 2027 – követelményfelmérés

**5 0612 12 02 Informatikai rendszer- és alkalmazás-üzemeltető technikus**

*IT Learning Platform · készült: 2026-12-09 · a verseny napjáig: 40 nap*

Ez a dokumentum a platform Verseny moduljának újratervezését alapozza meg. A jelenlegi, 191 kérdéses
modul az **Infokommunikációs hálózatépítő és -üzemeltető technikus (5 0612 12 01)** előválogatójára
készült. Ebben a szakmában a feladatsor négy része: informatika, hálózatok, elektronika, távközlés.
A **rendszerüzemeltető** szakma versenye ettől lényegesen eltér. Itt összegyűjtöttük, mit kér
pontosan a hivatalos kiírás, mit mutatnak a korábbi évek feladatsorai, és mi hiányzik a platformból.
A végén javaslatot teszünk az új kérdésbankra, a gyakorlati feladatokra és a felkészülési ütemtervre.

> **A hivatalos feladatsorokat nem másoltuk be.** A repó nyilvános, ezért a dokumentum csak
> témákat, arányokat és formai jellemzőket ír le. A feladatsorok a hivatalos oldalon érhetők el,
> a hivatkozások lent vannak. Az új kérdésbank teljes egészében saját fogalmazású lesz.

---

## 1. Röviden

| | |
|---|---|
| **Területi előválogató** | **2027. január 18. (hétfő), 10:00**, a területileg illetékes kereskedelmi és iparkamaránál |
| **Formátum** | tesztfeladatok, **60 perc, 120 pont** (tavaly 180 perc, 300 pont volt) |
| **Feladattípusok** | egyszeres választás, többszörös választás, válaszok illesztése (párosítás), kiegészítés |
| **Témák** | a KKK témakörei + hálózati ismeretek, programozás és adatbázis-kezelés, IT-alapismeretek, informatikai szakmai angol |
| **Továbbjutás** | a pontszám alapján, a válogatóba legfeljebb **16 fő** jut |
| **Válogató** | várhatóan február, 240 perc gyakorlat: hálózat 100 + szerverek (VM-ek) 100 + felhő 100 pont |
| **Döntő** | legfeljebb **6 fő**, komplex hálózat + felhő feladat (180 perc, 100 pont) és vizsgaremek-védés (30 perc, 100 pont) |
| **Vizsgafelmentés** | ha a versenytevékenységen eléred a pontok legalább **60%-át** (az előválogatón ez **72 pont**), mentesülsz a megfelelő vizsgarész alól |

**A legfontosabb következtetések**

1. **A jelenlegi Verseny modul nagyjából fele használható.** Az informatikai és hálózati rész (~97
   kérdés) átvehető. Az elektronika és a távközlés (~94 kérdés, ~22 számolási generátor) ebben a
   szakmában nem szerepel.
2. **Három teljes terület hiányzik a platformból:** Windows Server, felhőszolgáltatások és
   virtualizáció. Linuxos tartalom van (gyakorló, parancstár), de a verseny formájában nincs.
3. **A 2025-ös és 2026-os feladatsorok** pontjainak ~27%-a alapismeret, ~40% hálózat, ~20% hálózati
   operációs rendszer (Windows Server és Linux), ~13% felhő.
4. **A tempó szorosabb lesz:** 60 perc alatt várhatóan ~60 kérdés, azaz kb. 1 perc jut egy
   kérdésre. Tavaly 150 kérdésre 180 perc jutott, ez 1,2 perc kérdésenként.
5. **Többszörös választásnál csak a teljes megoldás ér pontot.** A korábbi feladatlapok ezt
   kifejezetten így írják. A jelenlegi modul részpontot ad, az új szimulációban ezt meg kell
   változtatni.

---

## 2. Források

| Forrás | Mit használtunk belőle |
|---|---|
| [Versenyszabályzat 2026/2027](https://s3-eu-west-1.amazonaws.com/szakmavilag/osztv-szktv/2027/versenyszabalyzat-2026-2027-tanev.pdf), 86–87. oldal | a verseny felépítése, formátum, pontok, felmentés |
| [Versenyfelhívás 2026/2027](https://s3-eu-west-1.amazonaws.com/szakmavilag/osztv-szktv/2027/versenyfelhivas-2026-2027-tanev.pdf) (Hivatalos Értesítő, 2026. évi 51. szám) | időpontok, kezdési idő, döntő |
| [Versenyszabályzat 2025/2026](https://s3-eu-west-1.amazonaws.com/szakmavilag/osztv-szktv/2026/versenyszabalyzat-2025-2026-tanev.pdf) | összehasonlítás a tavalyi formátummal |
| [Feladatsor 2026](https://s3-eu-west-1.amazonaws.com/szakmavilag/Informatikai%20rendszer%C3%BCzemeltet%C5%91_Feladatsor_%202026-50ac.pdf) · [Megoldás 2026](https://s3-eu-west-1.amazonaws.com/szakmavilag/Informatikai%20rendszer%C3%BCzemeltet%C5%91_Megold%C3%B3sor_2026-86f9.pdf) | témák, arányok, pontozási szabály |
| [Feladatsor 2025](https://s3-eu-west-1.amazonaws.com/szakmavilag/Inf.%20rendszer%20%C3%A9s%20alkalmaz%C3%A1s%20%C3%BCzemeltet%C5%91%20tec._feladat_2025-63a9.pdf) | témák, arányok |
| [Feladatsor 2024](https://s3-eu-west-1.amazonaws.com/szakmavilag/osztv-szktv/2024/Informatikai-rendszer-es-alkalmazas-uzemelteto_Feladatsor_2024.pdf) · [Feladatsor 2023](https://szakmavilag.s3.eu-west-1.amazonaws.com/osztv-szktv/2023/Informatikai-rendszeruzemelteto_Feladatsor_2023.pdf) | a korábbi, eltérő szerkezet |
| [Szakmasztar.hu – korábbi feladatok](https://szakmasztar.hu/szakmai-versenyek/feladatok) | a fenti fájlok listája |

> ⚠️ **A 2026/2027-es szabályzat letöltött példányának minden oldalán „TERV” vízjel van.** A végleges
> változat még eltérhet tőle. A verseny előtt érdemes újra megnézni a
> [szakmasztar.hu](https://szakmasztar.hu/szakmai-versenyek/feladatok) oldalt, és megkérdezni a szakmai
> versenyfelelős tanárt.

### Javítások az előzetes (nem hivatalos) információkhoz képest

| Korábban elhangzott | Hivatalos adat | Forrás |
|---|---|---|
| 2027. január 19. (kedd), 10:00 | **2027. január 18. (hétfő), 10:00.** Január 19-én a *Szoftverfejlesztő és -tesztelő* szakma versenyez. | versenyfelhívás |
| 120 perces írásbeli | **60 perc, 120 pont** | szabályzat, 86. o. |
| „hivatalos kiírással még ellenőrizendő” | A szakma kódja megerősítve: 5 0612 12 01 = Infokommunikációs hálózatépítő és -üzemeltető, **5 0612 12 02 = Informatikai rendszer- és alkalmazás-üzemeltető** | szabályzat |

A nevezési határidő 2026. november 26. volt. **Érdemes megkérdezni a versenyfelelős tanárt, hogy
a nevezés megtörtént-e**, és melyik kamaránál, milyen formában lesz az előválogató.

---

## 3. A verseny felépítése (szabályzat, 86–87. oldal)

### 3.1 Területi előválogató – írásbeli

- **Helyszín:** a területileg illetékes kereskedelmi és iparkamara.
- **Forma:** a szabályzat szerint „interaktív módon” megoldott tesztfeladatok. *Ugyanez állt a
  2025/26-os szabályzatban is, a 2026-os feladatlap mégis papíralapú volt („csak toll
  használható”). Mindkét formára érdemes készülni.*
- **Tartalom:** „A feladatsor a képzési idő teljes tananyagát tartalmazza.”
- **Feladattípusok:** egyszeres választás, többszörös választás, válaszok illesztése, kiegészítést
  igénylő feleletalkotás.
- **Témák:** a KKK-ban megadott témakörök, valamint hálózati ismeretek, programozási és
  adatbázis-kezelési ismeretek, IT-alapismeretek és **informatikai szakmai angol**.
- **Idő és pont:** 60 perc, 120 pont.
- **Továbbjutás:** a válogatóba a területi előválogatón szerzett pontszám alapján lehet bejutni.

### 3.2 Válogató – gyakorlat (várhatóan február)

Helyszínét az MKIK jelöli ki, legfeljebb 16 versenyző vehet részt. A válogatón biztosított
szoftverkörnyezetről a rendező iskola előre tájékoztatót küld.

| Gyakorlati feladat | Idő | Pont |
|---|---|---|
| I. **Hálózatok telepítése és beállítása:** egy részben előkészített komplex hálózat beállítása, szolgáltatások konfigurálása, hibaelhárítás | 240 perc (a három rész összesen) | 100 |
| II. **Szerverek telepítése és beállítása:** szerverek és munkaállomások beállítása előre telepített, részben konfigurált **virtuális gépeken** | | 100 |
| III. **Felhőszolgáltatás telepítése és beállítása:** hálózati szolgáltatás létrehozása és beállítása egy kiválasztott felhőszolgáltatónál | | 100 |

### 3.3 Döntő

Legfeljebb 6 versenyző vehet részt. Az időpont a szabályzat szerint „az országos döntőt megelőzően”.
Az országos döntő (Szakma Sztár Fesztivál) a felhívás szerint **2027. április 21–22.** a
HUNGEXPO-n, az eredményhirdetés **április 23.**

| Feladat | Idő | Pont |
|---|---|---|
| Komplex hálózattervezési, -telepítési, -konfigurálási feladat felhőszolgáltatás telepítésével és beállításával | 180 perc | 100 |
| Hálózattervezési és kivitelezési **vizsgaremek** bemutatása és védése | 30 perc | 100 |

A döntőn csak az vehet részt, aki **legkésőbb egy héttel előtte PDF-ben beküldi a vizsgaremeket**
(egy informatikai rendszerfejlesztési projektet).

### 3.4 Szakmai vizsga alóli felmentés

Az általános szabály (szabályzat, általános rész) szerint annak, aki egy versenytevékenységen eléri
a pontok legalább 60%-át, nem kell letennie a vizsga megfelelő részét. Aki mindegyik
versenytevékenységen eléri a 60%-ot, a teljes szakmai vizsga alól mentesül, és az eredményét
100%-nak kell tekinteni. Ebben a szakmában ez a következőket jelenti:

| Versenytevékenység | Forduló | Mi alól adhat felmentést |
|---|---|---|
| Írásbeli: informatikai rendszer- és alkalmazás-üzemeltetés interaktív teszt | **területi előválogató** | az interaktív vizsgatevékenység alól |
| Gyakorlati: *B) Hálózatok és szerverek telepítése és beállítása* | válogató | a B) vizsgarész alól |
| Szóbeli: *A) Hálózattervezési és kivitelezési vizsgaremek* | döntő | az A) vizsgarész alól |

**A január 18-i előválogató már önmagában is számít:** 72 ponttól (a 120 pont 60%-a) a felmentés
akkor is jár, ha valaki nem jut tovább.

---

## 4. A korábbi feladatsorok elemzése (2023–2026)

### 4.1 Szerkezet

| Év | Részek (pont) | Összesen |
|---|---|---|
| 2022–2024 | I. IT-alapok 60 · II. Hálózatok 60 · III. Programozás és adatbázis 60 · IV. Hálózatok konfigurálása 120 | 300 pont, 180 perc |
| **2025–2026** | **I. Alapismeretek 80 · II. Hálózatok 120 · III. Hálózati operációs rendszerek 60 · IV. Felhőszolgáltatások 40** | 300 pont, 180 perc |

**2025-ben átrendeződött a feladatsor.** Kikerült a külön programozási rész, helyette megjelent a
Windows Server, a Linux és a felhő. A 2027-es 60 perces változathoz a 2025–2026-os arányokat
vesszük alapul, 120 pontra arányosítva:

| Rész | Arány | 120 pontból | Kérdés (2 pontosával) |
|---|---|---|---|
| I. Alapismeretek | 27% | 32 | **16** |
| II. Hálózatok | 40% | 48 | **24** |
| III. Hálózati operációs rendszerek | 20% | 24 | **12** |
| IV. Felhőszolgáltatások | 13% | 16 | **8** |
| **Összesen** | | **120** | **60** |

*Ez becslés.* Ha a feladatok 2 pontosak maradnak (2023–2026-ban 589 kérdésből 577 volt 2 pontos),
60 perc alatt 60 kérdésre lehet számítani. A tényleges arányok eltérhetnek.

### 4.2 Pontozás

A 2025-ös és 2026-os feladatlap „Fontos tudnivalók” része szerint:

- a kihagyott és a rosszul megjelölt kérdés 0 pontot ér;
- **ha több helyes válasz van, csak a teljes megoldás ér pontot**, a hibás vagy hiányzó jelölés
  pontlevonással jár;
- a javított válasz nem számít.

**Következmény a platformra:** a szimulációban a többszörös választást mindent vagy semmit elven
kell pontozni. A témagyakorlásban lehet részletes visszajelzés, de a pontszám ott is a versenyét
kövesse.

### 4.3 Témák súlya

A négy feladatsor (589 kérdés) kulcsszavas besorolásának eredménye, ezért csak közelítő. Egy kérdés egy témába került.
A táblázatból kimaradt az OS-alapok és mentés (15 kérdés), valamint a kulcsszó alapján besorolhatatlan „egyéb” kategória (81 kérdés).

| Téma | 2023 | 2024 | 2025 | 2026 | Trend |
|---|---:|---:|---:|---:|---|
| Felhő (modellek, Azure, AWS, DevOps) | 0 | 0 | 20 | 22 | **új, erős** |
| Windows Server, AD, GPO, PowerShell | 1 | 0 | 16 | 22 | **új, erős** |
| Linux üzemeltetés | 3 | 3 | 16 | 12 | **új, erős** |
| IP-címzés, alhálózat, IPv6 | 19 | 13 | 9 | 12 | stabil |
| Forgalomirányítás (statikus, OSPF) | 14 | 15 | 10 | 9 | stabil |
| ACL, NAT/PAT, hálózatbiztonság | 5 | 16 | 10 | 10 | stabil |
| Protokollok, rétegek, portok | 13 | 10 | 8 | 10 | stabil |
| Kapcsolás, VLAN, STP, EtherChannel | 12 | 10 | 14 | 5 | stabil |
| Hardver, PC, tárolók, RAID | 11 | 14 | 12 | 7 | stabil |
| WAN, VPN, HSRP, automatizálás | 2 | 10 | 6 | 6 | stabil |
| Vezeték nélküli hálózat | 2 | 2 | 4 | 2 | kicsi |
| Programozás, web, adatbázis | 29 | 31 | 1 | 4 | **visszaszorult** |
| Számolás (számrendszer, adatmennyiség) | 3 | 1 | 4 | 1 | kicsi |
| Virtualizáció (külön kérdésként) | 1 | 0 | 0 | 1 | a Windows- és felhőkérdésekben jelenik meg |

A virtualizáció ritkán önálló kérdés. Többnyire a Hyper-V, a hipervizor- és a konténerkérdésekben
jelenik meg, a válogató II. feladata pedig kifejezetten virtuális gépeken zajlik.

### 4.4 Témakörök részletesen (2025–2026 alapján)

**I. Alapismeretek**

- hardver: alaplap, tápegység-szabványok, buszok és csatlakozók, tárolók, RAID;
- kábelezés: UTP-kategóriák, T568A/B bekötés, optikai modulok (SFP);
- néhány elektrotechnikai alapkérdés: Ohm-törvény, kondenzátor, LED, multiméter;
- operációs rendszer: Windows- és Linux-parancsok, fájlrendszerek, mentés;
- fejlesztői alapok: Git, HTML, CSS, Bootstrap, alap SQL;
- informatikai biztonság: DoS, adathalászat, kétfaktoros hitelesítés, SQL-befecskendezés, brute force;
- virtualizációs fogalmak: IaaS, hipervizor, konténer;
- projektmenedzsment: Gantt-diagram.

**II. Hálózatok** (erősen Cisco IOS-központú)

- **címzés:** IPv4 alhálózatok (/26, /29, /30), összevonás, IPv6;
- **kapcsolás:**
  - VLAN, trunk;
  - STP, PortFast, BPDU Guard;
  - EtherChannel (PAgP, LACP);
  - port-security;
- **forgalomirányítás és redundancia:** statikus útvonalak, OSPF (v2 és v3), HSRP;
- **szolgáltatások és biztonság:** DHCP és `ip helper-address`, NAT/PAT (overload), ACL és wildcard;
- **menedzsment:** CDP, LLDP, syslog, SNMPv3, NTP;
- **WAN:** GRE, VPN, PPPoE;
- **vezeték nélküli hálózat:** Wi-Fi-biztonság.

**III. Hálózati operációs rendszerek**

- **Windows Server:**
  - címtár: AD DS, Active Directory-felhasználók és -számítógépek, SYSVOL, a DNS szerepe az AD-ben;
  - kezelés: csoportházirend (GPO), munkacsoport és tartomány, PowerShell (pl. felhasználó létrehozása);
  - szolgáltatások: IIS, WSUS, WDS, Hyper-V, RDP;
  - üzemeltetés és biztonság: Server Core, BitLocker, rendszerfájl-ellenőrzés.
- **Linux:**
  - alapok: fájlkezelés és -megjelenítés, környezeti változók, `.bashrc` és `.profile`, dátum és idő;
  - rendszergazdai feladatok: `sudo`, csomagfrissítés, ütemezés (`cron`);
  - szolgáltatások: Apache2 és konfigurációja, Samba;
  - hálózat és biztonság: tűzfal (`ufw`), SSH-kulcsos belépés, csomagelfogás (`tcpdump`).

**IV. Felhőszolgáltatások**

- szolgáltatási és telepítési modellek, pay-as-you-go;
- skálázás (vertikális, horizontális), georedundancia, több régió;
- költségoptimalizálás;
- DevOps: CI/CD, konténerek, Kubernetes;
- Zero Trust;
- Azure: VM, Azure SQL; egyéb szolgáltatók: App Engine, CDN;
- IoT és MQTT.

**Szakmai angol:** a szabályzat külön említi, de 2025-ben és 2026-ban nem volt angol nyelvű kérdés.
Az angol szakkifejezéseket érdemes ismerni, mert a kérdésekben és a parancsokban folyamatosan
előfordulnak.

---

## 5. Összevetés a jelenlegi platformmal

### 5.1 A jelenlegi Verseny modul (191 kérdés, 28 generátor)

| Rész a modulban | Kérdés | Generátor | Rendszerüzemeltetőnek |
|---|---:|---:|---|
| `it` – informatika (hardver, csatlakozók, OS, mobil, biztonság, számrendszer, hálózati alapok) | 51 | 3 | ✅ **nagyrészt átvehető** az I. részbe |
| `halo` – hálózatok (címzés, protokollok, IOS, routing, szolgáltatások, VLAN) | 46 | 2 | ✅ **átvehető** a II. részbe, de bővíteni kell |
| `elek` – elektronika (DC, AC, félvezetők, digitális technika) | 46 | 14 | ❌ nem tananyag; legfeljebb 3-5 DC-alapkérdés hasznos |
| `tavk` – távközlés (optika, távvezeték, rádió, moduláció) | 48 | 9 | ❌ nem tananyag |
| **Összesen** | **191** | **28** | **~97 kérdés és ~6 generátor használható** |

Átvehető generátorok: alhálózat, maszk, számrendszer, átviteli idő, valamint 1-2 egyszerű
DC-számolás.

A modul a másik szakma formátumát is szimulálja: 4 feladatsor, 4 × 30 perc, 200 pont. Ez **nem
egyezik** a rendszerüzemeltetői 1 × 60 perces, 120 pontos előválogatóval.

### 5.2 A platform többi része

| Eszköz | Tartalom | Felhasználhatóság |
|---|---|---|
| Gyakorló kvíz (`gyakorlo/kerdesek.js`) | 143 kérdés: OSPF egy és több területen (45), hálózati alapok (16), Linux (82) | a hálózati és a linuxos kérdések témagyakorlásra bekapcsolhatók |
| IOS-terminálfeladatok | 40 feladat | a II. részhez és a válogató I. feladatához |
| Cisco parancstár | 75 kártya | hálózat |
| Linux parancstár | 60 kártya | III. rész (Linux) |
| Alhálózat-gyakorló | végtelen feladat | II. rész (címzés) |

### 5.3 Hiánytérkép

| Terület (súly 2025–26) | Verseny modul | Platform máshol | Állapot |
|---|---|---|---|
| I. Hardver, kábelezés, OS-alapok | ✅ | – | **megvan**, kisebb bővítés |
| I. Biztonsági alapok | ✅ | – | **megvan**, bővítés (SQLi, brute force, 2FA) |
| I. Programozás, web, SQL, Git | ❌ | – | **hiányzik** |
| I. Projektmenedzsment (Gantt) | ❌ | – | **hiányzik** (kevés kérdés) |
| II. Címzés, IPv6, alhálózat | ✅ | ✅ alhálózat-gyakorló | **megvan** |
| II. Routing (statikus, OSPF) | ✅ részben | ✅ OSPF-kvíz, terminál | **megvan**, OSPFv3 hiányzik |
| II. VLAN, STP, EtherChannel, port-security | részben | részben (terminál) | **bővítendő** |
| II. ACL, NAT/PAT | részben | részben | **bővítendő** |
| II. HSRP, GRE, VPN, PPPoE | ❌ | – | **hiányzik** |
| II. Menedzsment (CDP/LLDP, syslog, SNMPv3, NTP) | ❌ | – | **hiányzik** |
| II. Vezeték nélküli hálózat | részben | – | **bővítendő** |
| III. **Windows Server** (AD, DNS, DHCP, GPO, PowerShell, IIS, WSUS) | ❌ | ❌ | **teljesen hiányzik** |
| III. **Linux üzemeltetés** | ❌ | ✅ 82 kérdés, 60 kártya | **átdolgozandó** versenyformára |
| III. **Virtualizáció** (Hyper-V, VMware, hipervizorok, konténer) | ❌ | ❌ | **teljesen hiányzik** |
| IV. **Felhő** (modellek, Azure, AWS, DevOps, Zero Trust) | ❌ | ❌ | **teljesen hiányzik** |
| Szakmai angol | ❌ | – | **hiányzik** |
| Feladattípus: párosítás | ❌ | – | **hiányzik** a motorból |
| Feladattípus: kiegészítés | ❌ | – | **hiányzik** a motorból |
| Pontozás: mindent vagy semmit | ❌ (részpont) | – | **javítandó** |

---

## 6. Döntés: két szakmaváltozat

- **A jelenlegi modul megmarad változatlanul**, külön változatként: *„Infokommunikációs
  hálózatépítő és -üzemeltető (5 0612 12 01)”*. A 191 kérdés, a 28 generátor és a 4 × 30 perces
  szimuláció így megmarad azoknak, akik ebben a szakmában versenyeznek.
- **Új változat készül:** *„Informatikai rendszer- és alkalmazás-üzemeltető (5 0612 12 02)”*, a
  fenti követelmények szerint. **Ez lesz az alapértelmezett.**
- A Verseny oldal tetején szakmaváltó lesz. A választás eszközönként megmarad, a két szakma
  eredményei pedig külön tárolódnak, hogy ne keveredjenek.

---

## 7. Az új kérdésbank terve

### 7.1 Szerkezet és célszámok

| Rész | Témák | Átvett | Új | Cél |
|---|---|---:|---:|---:|
| **I. Alapismeretek** | hardver és tárolók · kábelezés · OS-alapok és parancsok · biztonság · számrendszer és adatmennyiség · programozás, web, SQL, Git · projektmenedzsment · néhány elektrotechnikai alapkérdés | ~50 | ~40 | **~90** |
| **II. Hálózatok** | címzés és IPv6 · protokollok és portok · IOS-alapok · routing (statikus, OSPFv2/v3) · VLAN, STP, EtherChannel · port-security, ACL, NAT/PAT · DHCP, DNS · HSRP, GRE, VPN, PPPoE · CDP/LLDP, syslog, SNMP, NTP · Wi-Fi | ~45 | ~85 | **~130** |
| **III. Hálózati OS** | **Windows Server** (AD DS, DNS, DHCP, GPO, NTFS- és megosztási jogok, PowerShell, IIS, WSUS, WDS, Server Core, RDP, BitLocker) · **Linux** (fájlrendszer és jogok, felhasználók és `sudo`, csomagkezelés, systemd, hálózat, SSH, Apache2, Samba, cron, ufw, naplók) · **virtualizáció** (hipervizortípusok, Hyper-V, VMware, VirtualBox, snapshot, virtuális kapcsoló, konténer) | – | ~120 | **~120** |
| **IV. Felhő** | szolgáltatási és telepítési modellek · Azure (VM, VNet, NSG, Storage, App Service, Azure SQL, Entra ID) · AWS-megfelelők (EC2, VPC, S3, RDS, IAM) · skálázás és rendelkezésre állás · költség · CI/CD, konténer, Kubernetes · Zero Trust · CDN, IoT/MQTT | – | ~70 | **~70** |
| **Szakmai angol** | angol szakkifejezések és rövidítések párosítása, angol nyelvű hibaüzenetek és dokumentációs részletek értelmezése (a részeken belül, külön címkével) | – | ~30 | **~30** |
| **Összesen** | | **~95** | **~345** | **~440** |

Egy 60 kérdéses szimuláció a 4.1-es arányokkal 16 + 24 + 12 + 8 kérdést húz. ~440 kérdésből
legalább **6-7 egymást nem ismétlő teljes próbaverseny** állítható össze.

### 7.2 Feladattípusok

| Típus | Példa (saját) | Pontozás a szimulációban |
|---|---|---|
| Egyszeres választás | Melyik szolgáltatás oszt ki IP-címet automatikusan? | 2 pont |
| Többszörös választás | Melyek FSMO-szerepkörök? (több helyes) | 2 pont, **csak hibátlan megoldásért** |
| Párosítás | Párosítsd a portszámot a protokollal; a felhőmodellt a példájával. | 2 pont, csak hibátlan párosításért |
| Kiegészítés | Melyik IOS-paranccsal továbbítja a router a DHCP-kéréseket egy másik alhálózatba? → `ip helper-address` | 2 pont. A válasz kis- és nagybetűtől és szóközöktől függetlenül, több elfogadott alakkal ellenőrizhető. |
| Számolós (generátor) | alhálózat, maszk, számrendszer, adatmennyiség | 2 pont |

Gyakorló módban minden kérdés után magyarázat jelenik meg, többszörös választásnál a helyes és a
hibás jelölések külön kiemelve.

### 7.3 Tartalmi szabályok

- **Minden kérdés saját fogalmazású.** A hivatalos feladatsorokból csak a témát és a nehézségi
  szintet vesszük át, megfogalmazást és válaszlehetőségeket nem.
- Minden kérdésnek **stabil azonosítója** van (pl. `rsz-win-012`), így a statisztika és a
  hibalista a tartalom bővülése után is használható marad. Ezt a 0. fázis auditja a T-05 pontban
  hiányolta.
- Minden kérdés mellé rövid **magyarázat** kerül, ahol lehet, a parancstárra vagy a jegyzetre
  mutató hivatkozással.
- **Nehézségi szint:** alap, verseny vagy nehéz. Így a gyakorlás fokozatosan nehezíthető.
- A gyakorló kvíz meglévő linuxos és OSPF-es kérdései **nem duplikálódnak**. A Verseny
  témagyakorlása a témaazonosítók összerendelésével közvetlenül is elérheti őket.

---

## 8. Gyakorlati felkészülés (válogató és döntő)

Az előválogatón ~60 kérdés van, de a továbbjutás után **gyakorlati** feladatok jönnek. Ezekre a
január 18. utáni időszakban készülünk, ezért a kérdésbank után a következő laborfeladatlapok
készülnek. Mindegyik leírja a célállapotot, a lépéseket és egy önellenőrző listát.

| Labor | Környezet | Mit gyakorol |
|---|---|---|
| **H – Hálózat** (válogató I.) | Cisco Packet Tracer | VLAN és trunk, STP és PortFast, EtherChannel, router-on-a-stick, OSPF, HSRP, DHCP és relay, NAT/PAT, ACL, port-security, SSH-hozzáférés, syslog és NTP, **hibaelhárítás előre elrontott topológián** |
| **W – Windows Server** (válogató II.) | Hyper-V vagy VirtualBox, Windows Server próbaverzió | AD DS-telepítés és tartomány, DNS-zónák, DHCP-hatókör, szervezeti egységek, felhasználók tömegesen PowerShell-lel, GPO, megosztás NTFS-jogokkal, kliens tartományba léptetése |
| **L – Linux** (válogató II.) | Debian vagy Ubuntu Server VM | hálózati beállítás, felhasználók és csoportok, jogok, SSH-kulcs, Apache2 virtuális hoszt, Samba-megosztás, ufw, cron, naplók |
| **F – Felhő** (válogató III.) | Azure for Students vagy AWS (iskolai vagy ingyenes keret) | virtuális hálózat és alhálózat, NSG, VM, webszolgáltatás (App Service vagy VM-en), tároló, adatbázis, hozzáférés-kezelés, **erőforrás-törlés a költségek miatt** |
| **K – Komplex** (döntő) | a fentiek együtt | tervezés (címterv, topológia), megvalósítás, dokumentálás, felhős szolgáltatással |

Az IOS-terminál szimulátor új feladatokat is kap a fenti hálózati témákból (VLAN és trunk, STP,
HSRP, NAT overload, ACL, port-security).

**Vizsgaremek:** aki a döntőbe jut, annak egy héttel a döntő előtt PDF-ben be kell küldenie. Ha
már van készülő vizsgaremek, februárban érdemes a döntő követelményeihez igazítani.

---

## 9. Felkészülési ütemterv – 2026. december 9. → 2027. január 18.

**Napi rutin (30-45 perc):**

- 15 perc tanulókártya (az esedékesek);
- 15-20 perc témagyakorlás az aktuális heti témából;
- 5-10 perc a hibalista átnézése.

**Hetente egyszer:** időre megoldott próba. A 2. héttől teljes, 60 perces, 120 pontos szimuláció.

**Cél:** legalább **72 pont (60%)** stabilan, ez a vizsgafelmentés határa. A továbbjutás
ponthatára nem ismert: 16 hely van országosan, ezért minél magasabb pontszám kell.

| Hét | Dátum | Tanulási fókusz | Hivatalos feladatsorok (letöltve, a repón kívül) | A platform ekkorra |
|---|---|---|---|---|
| **1.** | dec. 9–13. (sze–v) | **Felmérés és hálózati alapok:** címzés, alhálózat, OSPF, VLAN | **2026-os feladatsor III. és IV. része** (50 kérdés, 50 perc, megoldókulccsal): kiderül, hol tartasz az új területeken | szakmaváltó, új 60 perces szimuláció, a ~97 átvett kérdés, mindent vagy semmit pontozás |
| **2.** | dec. 14–20. | **Hálózatok II.:** STP, EtherChannel, port-security, ACL, NAT/PAT, HSRP, IPv6, menedzsmentprotokollok | **2026-os I. és II. rész** két 50 perces ülésben, megoldókulccsal | Windows Server- és Linux-kérdésblokk (~110) |
| **3.** | dec. 21–27. *(ünnepek, könnyebb hét)* | **Windows Server:** AD DS, DNS, DHCP, GPO, jogosultságok, PowerShell, IIS, WSUS, Hyper-V | – | felhő- és virtualizációs blokk (~70), párosításos és kiegészítős feladattípus |
| **4.** | dec. 28. – jan. 3. | **Linux és virtualizáció:** jogok, szolgáltatások, Apache2, Samba, cron, ufw, SSH; hipervizorok, snapshot, konténer | **2025-ös feladatsor** három 60 perces részletben (nincs hivatalos megoldókulcs, a hibákat a platform magyarázataival vagy a tanárral ellenőrizd) | hálózatbővítés (~85), alapismeret-bővítés (~40), angol (~30) |
| **5.** | jan. 4–10. | **Felhő és alapismeretek:** szolgáltatási és telepítési modellek, Azure és AWS alapszolgáltatások, skálázás, CI/CD, Zero Trust; hardver, biztonság, programozás, web, SQL | **2023–2024 III. rész** (programozás és adatbázis) pótgyakorlásnak, mert a szabályzat ezt a témát továbbra is felsorolja | a gyenge témák ajánlása a statisztika alapján |
| **6.** | jan. 11–17. | **Vegyes ismétlés:** 3 teljes, 60 perces szimuláció (pl. h, sze, p), utána a hibák feldolgozása | a 2026-os feladatsor újra, egyben, a tavalyi 1,2 perc helyett 1 perc/kérdés tempóval | – |
| **Verseny** | **jan. 18. (h), 10:00** | előző nap csak könnyű ismétlés és pihenés | | |

**A verseny után:**

- **január 19. – február közepe:** laborok (H, W, L, F), mert a válogatóról várhatóan február
  közepéig értesítenek;
- **válogató:** várhatóan február, 240 perc gyakorlat;
- **döntő:** április; a vizsgaremeket egy héttel előtte PDF-ben be kell küldeni.

---

## 10. Fejlesztési lépések (a platformon)

Sorrendjük az ütemtervet követi: amit a tanuló az adott héten használna, annak addigra kész kell lennie.

1. **Szakmaváltó és új szimuláció (1. hét)**
   - A Verseny modul kap egy szakma dimenziót. A mostani tartalom „Infokommunikációs (5 0612 12 01)”
     változatként változatlan marad.
   - Új tartalomfájl készül a rendszerüzemeltetőnek, `alap`, `halo`, `nos` és `felho` részekkel.
   - A 60 perces, 120 pontos szimuláció 16/24/12/8 kérdést húz.
   - Többszörös választásnál csak a hibátlan megoldás ér pontot.
   - A két szakma eredményei külön tárolódnak.
   - A félbehagyott verseny állapotába bekerül a szakma.
   - A kezdőlap Verseny kártyája (#3-as PR) a kiválasztott szakma adatait mutatja.
2. **Windows Server- és Linux-kérdések (2. hét):** ~110 kérdés, magyarázattal és stabil azonosítóval.
3. **Felhő és virtualizáció, új feladattípusok (3. hét):** ~70 kérdés, párosítás és kiegészítés a
   motorban, egységtesztekkel.
4. **Hálózat- és alapismeret-bővítés, szakmai angol (4. hét):** ~155 kérdés.
5. **Statisztika alapú ajánlás (5. hét):** a gyenge témák kiemelése, a hibalista ismétlése.
6. **Laborfeladatlapok (január 18. után):** H, W, L, F, K, és új IOS-terminálfeladatok.

Minden lépés külön ágon és külön PR-ben készül, Playwright- és egységtesztekkel. A `main` ágra csak
jóváhagyás után kerül.

**Állapot (2026-12-10):** az 1. lépés elkészült. Mivel a szimulációhoz mind a négy részből kell
kérdés, a 2–4. lépésből is bekerült egy induló készlet. Utána az órai anyagokból (Linux-diák,
Cisco-fejezetek, Cisco-jegyzet) készült egy közös kérdésbank (`kozos/tananyag-kerdesek.js`),
amelyet a Gyakorló és a Verseny is használ. Ebbe került a 2. és 3. lépés nagy része is: 99 új
Windows Server-, virtualizációs és felhős kérdés 8 témában, mindegyikhez jegyzettel.

A 3. lépés feladattípusai is elkészültek: a motor kezeli a párosítást és a kiegészítést (pontozás:
`verseny/ertekeles.js`, egységtesztekkel), és a 4. lépés szakmai angolja is bekerült. Ezek a
`verseny/feladatok-rsz-tipusok.js`-ben vannak: 25 párosítás, 26 kiegészítés és 30 szakmai angol
(16 feleletválasztós, 7 párosítás, 7 kiegészítés).

Az 5. lépés is kész: a menü „Ajánlott gyakorlás” része a hibalistát (két egymás utáni jó válaszig
marad rajta egy kérdés), a legutóbbi 10 válasz alapján gyenge témákat és a még nem gyakorolt
témákat ajánlja. A próbaverseny eredménye megmutatja, hol veszett a legtöbb pont, és a hibás
kérdések azonnal újragyakorolhatók (`verseny/ajanlo.js`, egységtesztekkel).

Ezzel együtt a gyakorló régi Linux-kérdései (Linux 1–3., parancsok) átkerültek a közös
kérdésbankba. Ebből 55 a Versenyben is megjelenik, 27 csak a Gyakorlóban marad (`rsz: false`):
ezek órai érdekességek, vagy a Versenyben már van hasonló kérdés. Az alapismeretek 35 új saját
kérdést kaptak (Git, CSS, SQL, projekt, elektrotechnika, számrendszer, kábelezés, mentés,
hardver).

Utána a hálózatok négy legvékonyabb témája 46 új saját kérdést kapott, köztük 2
párosítást és 5 kiegészítést. Hálózatfelügyelet: 5 → 20, vezeték nélküli hálózat: 4 → 19, DHCP,
DNS és NAT: 11 → 19, eszközök és IOS: 12 → 20. Jelenleg 705 kérdés van: 99 átvett, 201 saját
versenykérdés, 88 új típusú és 317 közös.

| Rész | Kérdés | Ebből párosítás, kiegészítés, angol | Cél |
|---|---:|---:|---:|
| I. Alapismeretek (ebből Linux-alapok az operációs rendszereknél: 21) | 146 | 21 | ~90 |
| II. Hálózatok (ebből közös: EIGRP 18, STP és EtherChannel 15, WAN 14, PPP 16, ACL és tűzfal 19) | 235 | 34 | ~130 |
| III. Hálózati OS (Windows Server és AD 72, Linux 139, virtualizáció 23) | 234 | 22 | ~120 |
| IV. Felhő (modellek 21, szolgáltatások 23, üzemeltetés 24, DevOps és biztonság 22) | 90 | 11 | ~70 |

A próbaverseny a részeken belül témánként felváltva húz, ezért a sok Linux-kérdés nem szorítja ki
a Windows Servert és a virtualizációt. Az 1–5. lépés elkészült. Még hátravan a 6. lépés, a
laborfeladatlapok (január 18. után). Minden téma legalább 12 kérdést tartalmaz. A legkevesebb a
számrendszereknél (12) és az elektrotechnikánál (14) van, de ezekhez számolós feladatok is
tartoznak, amelyek mindig új számokkal jönnek.

---

## 11. Nyitott kérdések

- **Végleges-e a szabályzat?** A letöltött 2026/27-es példány „TERV” vízjeles. A 60 perces, 120
  pontos formátumot a verseny előtt ellenőrizni kell.
- **Papír vagy számítógép?** A szabályzat interaktív tesztet ír, a 2026-os feladatlap papíralapú
  volt. A helyszínen kiderül, a platform mindkettőre felkészít (időre, jelöléssel).
- **Hány kérdés lesz pontosan?** A 60 kérdés 2 pontos kérdésekkel számolt becslés.
- **A válogató szoftverkörnyezete:** a rendező iskola küldi meg a továbbjutóknak. A laborok ezért
  verziófüggetlenek lesznek.
- **KKK:** a szakma képzési és kimeneti követelményét (és a programtantervet) érdemes a következő
  lépésben témaszinten is összevetni a kérdésbankkal.
