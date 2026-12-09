'use strict';

/* =========================================================================
 * Verseny – generatorok.js
 * Számolós feladatok végtelen változatban: minden híváskor új számokkal.
 *
 * 1. Véletlen és kerekítés
 * 2. Számok és mértékegységek magyar alakban, válaszlehetőségek
 * 3. Ábrák (SVG): grafikon, AM-jel, kapcsolási rajzok
 * 4. Generátorok feladatsoronként (I. IT, II. hálózat, III. elektronika, IV. távközlés)
 *
 * Egy generátor ugyanolyan alakú kérdést ad, mint a feladatok.js:
 *   { q, a: ['JÓ', 'rossz', 'rossz', 'rossz'], m: 'megoldás lépésenként', abra?: '<svg…>' }
 * Az abra a kód által rajzolt SVG, nem felhasználói adat.
 * A hibás válaszok tipikus tévedésekből készülnek (elfelejtett √2, 10·lg 20·lg helyett …).
 * ========================================================================= */

const Szamolo = (() => {
  /* =======================================================================
   * 1. VÉLETLEN ÉS KEREKÍTÉS
   * ======================================================================= */
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const lg = Math.log10;

  /** Addig sorsol, amíg a feltétel nem teljesül */
  function huz(fn, ok) {
    for (let i = 0; i < 500; i++) {
      const v = fn();
      if (ok(v)) return v;
    }
    throw new Error('A generátor nem talált megfelelő számokat');
  }

  /** Legfeljebb `tizedes` tizedesjegyű-e (lebegőpontos zaj nélkül) */
  const kerek = (x, tizedes = 2) => Math.abs(x * 10 ** tizedes - Math.round(x * 10 ** tizedes)) < 1e-6;

  /* =======================================================================
   * 2. SZÁMOK, MÉRTÉKEGYSÉGEK, VÁLASZOK
   * ======================================================================= */
  const ELOTAG = { p: 1e-12, n: 1e-9, µ: 1e-6, m: 1e-3, c: 1e-2, '': 1, k: 1e3, M: 1e6, G: 1e9 };

  /** 1591.55 → "1590", 0.72 → "0,72", -5 → "−5", 49950 → "49 950" (sig értékes jegy) */
  function szam(x, sig = 3) {
    if (!Number.isFinite(x)) return 'NaN';            // a tesztek ezt keresik
    let v = Number(x.toPrecision(sig));
    if (Math.abs(v) < 1e-12) v = 0;
    let [egesz, tort] = Math.abs(v).toFixed(12).replace(/0+$/, '').split('.');
    if (egesz.length > 4) egesz = egesz.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${v < 0 ? '−' : ''}${egesz}${tort ? `,${tort}` : ''}`;
  }

  /** A legnagyobb előtag, amellyel az érték még legalább 1 */
  function elotagja(x, elotagok) {
    const list = elotagok.map((p) => [p, ELOTAG[p]]).sort((a, b) => a[1] - b[1]);
    let best = list[0];
    for (const p of list) if (Math.abs(x) / p[1] >= 0.9995) best = p;
    return best[0];
  }

  /** ertek(1591, 'Hz', ['', 'k']) → "1,59 kHz"; az előtag rögzíthető is */
  function ertek(x, egyseg, elotagok = ['', 'k'], sig = 3, elotag) {
    if (x === 0) return `0 ${egyseg}`;
    const p = elotag !== undefined ? elotag : elotagja(x, elotagok);
    return `${szam(x / ELOTAG[p], sig)} ${p}${egyseg}`;
  }

  /** Négy különböző válasz: a helyes elöl. Ha a tipikus hibákból kevés jön ki,
   *  a helyes érték többszörösei pótolják. */
  function valaszok(helyes, rosszak, fmt) {
    const ki = [fmt(helyes)];
    const tartalek = [2, 0.5, 10, 0.1, 3, 1 / 3, 1.5, 4, 0.25].map((k) => helyes * k);
    for (const r of [...rosszak, ...tartalek]) {
      if (!Number.isFinite(r)) continue;
      const s = fmt(r);
      if (!ki.includes(s)) ki.push(s);
      if (ki.length === 4) break;
    }
    return ki;
  }

  /** Mértékegységes válaszok, mindegyik a saját olvasható előtagjával (2 kΩ, nem 2000 Ω) */
  function mertek(helyes, rosszak, egyseg, elotagok, sig = 3) {
    return valaszok(helyes, rosszak, (x) => ertek(x, egyseg, elotagok, sig));
  }

  /** Szöveges válaszok (IP-cím, bitsor): az első a helyes, ismétlés nélkül */
  function szovegek(helyes, rosszak) {
    return [helyes, ...rosszak.filter((r, i) => r !== helyes && rosszak.indexOf(r) === i)].slice(0, 4);
  }

  const Ohm = (x, p) => ertek(x, 'Ω', ['', 'k', 'M'], 3, p);
  const Volt = (x, p) => ertek(x, 'V', ['m', '', 'k'], 3, p);
  const Amper = (x, p) => ertek(x, 'A', ['µ', 'm', ''], 3, p);
  const Hz = (x, p) => ertek(x, 'Hz', ['', 'k', 'M', 'G'], 3, p);
  const dB = (x) => `${szam(Math.round(x * 10) / 10, 4)} dB`;
  const dBkerek = (x) => `${szam(Math.round(x), 4)} dB`;

  /* =======================================================================
   * 3. ÁBRÁK (SVG)
   * A színeket a verseny.css adja (currentColor és osztályok), így a világos
   * és a sötét téma is jól néz ki.
   * ======================================================================= */
  const f1 = (n) => Number(n.toFixed(1));

  function svg(w, h, cim, body) {
    return `<svg class="abra" viewBox="0 0 ${w} ${h}" role="img" aria-label="${cim}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  /** Időfüggvény rácsvonalakkal. yJel: a feliratozott értékek, tJel: [{ t, felirat }] */
  function grafikon({ fn, t0, t1, ymin, ymax, yJel = [], tJel = [], yNev = 'U [V]', tNev = 't [ms]', minta = 400, burkolo }) {
    const W = 340, H = 200, L = 40, R = 18, T = 22, B = 26;
    const x = (t) => f1(L + ((t - t0) / (t1 - t0)) * (W - L - R));
    const y = (v) => f1(T + ((ymax - v) / (ymax - ymin)) * (H - T - B));
    const tengely = ymin <= 0 && ymax >= 0 ? y(0) : H - B;
    const pontok = (g) => {
      const p = [];
      for (let i = 0; i <= minta; i++) {
        const t = t0 + ((t1 - t0) * i) / minta;
        p.push(`${x(t)},${y(g(t))}`);
      }
      return p.join(' ');
    };
    const racsY = yJel.map((v) => `
      <line class="abra-racs" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/>
      <text x="${L - 6}" y="${f1(y(v) + 3.5)}" text-anchor="end">${szam(v)}</text>`).join('');
    const racsT = tJel.map(({ t, felirat }) => `
      <line class="abra-racs" x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${H - B}"/>
      <text x="${x(t)}" y="${H - B + 15}" text-anchor="middle">${felirat}</text>`).join('');
    const burok = burkolo ? `
      <polyline class="abra-burok" points="${pontok(burkolo)}"/>
      <polyline class="abra-burok" points="${pontok((t) => -burkolo(t))}"/>` : '';
    return svg(W, H, 'Időfüggvény', `
      ${racsY}${racsT}${burok}
      <line class="abra-tengely" x1="${L}" y1="${H - B + 2}" x2="${L}" y2="${T - 12}"/>
      <path class="abra-nyil" d="M${L - 3.5} ${T - 6} L${L} ${T - 13} L${L + 3.5} ${T - 6}z"/>
      <line class="abra-tengely" x1="${L}" y1="${tengely}" x2="${W - 6}" y2="${tengely}"/>
      <path class="abra-nyil" d="M${W - 12} ${tengely - 3.5} L${W - 5} ${tengely} L${W - 12} ${tengely + 3.5}z"/>
      <text x="${L + 6}" y="${T - 8}">${yNev}</text>
      <text x="${W - 8}" y="${tengely - 7}" text-anchor="end">${tNev}</text>
      <polyline class="abra-gorbe" points="${pontok(fn)}"/>`);
  }

  /* Kapcsolási rajz elemei: vezeték, kivezetés, vízszintes és függőleges ellenállás */
  const vez = (pts) => `<polyline class="abra-vezetek" points="${pts}"/>`;
  const kapocs = (x, y) => `<circle class="abra-kapocs" cx="${x}" cy="${y}" r="3.5"/>`;
  const csomopont = (x, y) => `<circle class="abra-csomopont" cx="${x}" cy="${y}" r="2.6"/>`;
  const ellH = (x, y, felirat) => `<rect class="abra-alkatresz" x="${x}" y="${y - 7}" width="42" height="14" rx="1"/>
    <text x="${x + 21}" y="${y - 13}" text-anchor="middle">${felirat}</text>`;
  const ellV = (x, y, felirat, jobbra) => `<rect class="abra-alkatresz" x="${x - 7}" y="${y}" width="14" height="42" rx="1"/>
    <text x="${jobbra ? x + 12 : x - 12}" y="${y + 25}" text-anchor="${jobbra ? 'start' : 'end'}">${felirat}</text>`;
  const nyilLe = (x, y1, y2, felirat) => `<line class="abra-tengely" x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - 6}"/>
    <path class="abra-nyil" d="M${x - 3.5} ${y2 - 7} L${x} ${y2} L${x + 3.5} ${y2 - 7}z"/>
    <text x="${x + 7}" y="${f1((y1 + y2) / 2 + 4)}">${felirat}</text>`;

  /** Terheletlen feszültségosztó: U a bemeneten, U2 az R2-n */
  function osztoAbra(u, r1, r2) {
    return svg(300, 150, 'Feszültségosztó', `
      ${vez('34,25 100,25')}${ellH(100, 25, `R1 = ${r1} kΩ`)}${vez('142,25 250,25')}
      ${vez('190,25 190,54')}${ellV(190, 54, `R2 = ${r2} kΩ`)}${vez('190,96 190,125')}
      ${vez('34,125 250,125')}
      ${kapocs(34, 25)}${kapocs(34, 125)}${kapocs(250, 25)}${kapocs(250, 125)}
      ${csomopont(190, 25)}${csomopont(190, 125)}
      ${nyilLe(20, 40, 110, '')}<text x="6" y="140">U = ${u} V</text>
      ${nyilLe(266, 40, 110, 'U2')}`);
  }

  /** Generátor, R1 sorosan, utána R2 ∥ R3 */
  function vegyesAbra(r1, r2, r3, u) {
    return svg(360, 150, 'Vegyes kapcsolás', `
      ${vez('40,58 40,25 90,25')}${ellH(90, 25, `R1 = ${r1} kΩ`)}${vez('132,25 275,25')}
      ${vez('40,92 40,125 275,125')}
      <circle class="abra-alkatresz" cx="40" cy="75" r="16"/>
      <text x="40" y="70" text-anchor="middle">+</text><text x="40" y="88" text-anchor="middle">−</text>
      <text x="62" y="79">${u ? `U = ${u} V` : 'U'}</text>
      ${vez('170,25 170,54')}${ellV(170, 54, `R2 = ${r2} kΩ`, true)}${vez('170,96 170,125')}
      ${vez('275,25 275,54')}${ellV(275, 54, `R3 = ${r3} kΩ`, true)}${vez('275,96 275,125')}
      ${csomopont(170, 25)}${csomopont(170, 125)}
      ${u ? '<path class="abra-nyil" d="M58 21 L66 25 L58 29z"/><text x="56" y="16">I</text>' : ''}`);
  }

  /* =======================================================================
   * 4. GENERÁTOROK
   * resz: 'it' | 'halo' | 'elek' | 'tavk'; tema: a feladatok.js VERSENY_TEMAK id-je
   * ======================================================================= */
  const GENERATOROK = [

    /* ===================================================================
     * I. INFORMÁCIÓTECHNOLÓGIAI ALAPOK
     * =================================================================== */
    {
      id: 'g-szamrendszer', resz: 'it', tema: 'it-szam', nev: 'Számrendszerek',
      fn() {
        const n = rand(17, 254);
        const bin = (v) => v.toString(2).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2');
        const hex = (v) => v.toString(16).toUpperCase().padStart(2, '0');
        const forditott = parseInt(n.toString(2).padStart(8, '0').split('').reverse().join(''), 2);
        const csere = ((n & 15) << 4) | (n >> 4);
        const b1 = 1 << rand(0, 3), b2 = 1 << rand(4, 7);
        const rosszak = [n ^ b1, n ^ b2, forditott, csere, n + 16, n - 1].filter((v) => v !== n && v >= 0 && v <= 255);
        const helyiErtek = n.toString(2).padStart(8, '0').split('')
          .map((b, i) => (b === '1' ? 2 ** (7 - i) : 0)).filter(Boolean).join(' + ');
        const valtozat = pick(['bin-dec', 'dec-bin', 'hex-dec', 'dec-hex', 'bin-hex']);
        if (valtozat === 'bin-dec') {
          return {
            q: `Mennyi a **${bin(n)}** kettes számrendszerbeli szám tízes számrendszerben?`,
            a: szovegek(String(n), rosszak.map(String)),
            m: `Az 1-es bitek helyi értékeit kell összeadni: ${helyiErtek} = **${n}**.`
          };
        }
        if (valtozat === 'dec-bin') {
          return {
            q: `Hogyan írjuk fel a **${n}** decimális számot 8 bites bináris alakban?`,
            a: szovegek(bin(n), rosszak.map(bin)),
            m: `${n} = ${helyiErtek}, ezért ezeken a helyi értékeken áll 1-es: **${bin(n)}**.`,
            mono: true
          };
        }
        if (valtozat === 'hex-dec') {
          return {
            q: `Mennyi a **${hex(n)}** hexadecimális szám decimálisan?`,
            a: szovegek(String(n), rosszak.map(String)),
            m: `${hex(n)}₁₆ = ${n >> 4} · 16 + ${n & 15} = **${n}**.`
          };
        }
        if (valtozat === 'dec-hex') {
          return {
            q: `Mennyi a **${n}** decimális szám hexadecimálisan?`,
            a: szovegek(hex(n), rosszak.map(hex)),
            m: `${n} = ${n >> 4} · 16 + ${n & 15}, a jegyek: ${(n >> 4).toString(16).toUpperCase()} és ${(n & 15).toString(16).toUpperCase()} → **${hex(n)}**.`,
            mono: true
          };
        }
        return {
          q: `Mennyi a **${bin(n)}** bináris szám hexadecimálisan?`,
          a: szovegek(hex(n), rosszak.map(hex)),
          m: `Négybites csoportonként: ${bin(n).split(' ').map((c) => `${c} = ${parseInt(c, 2).toString(16).toUpperCase()}`).join(', ')} → **${hex(n)}**.`,
          mono: true
        };
      }
    },

    {
      id: 'g-atviteli-ido', resz: 'it', tema: 'it-szam', nev: 'Átviteli idő',
      fn() {
        const [s, v] = huz(() => [pick([20, 50, 100, 150, 200, 250, 400, 500, 1000, 1500]), pick([10, 20, 50, 100, 200, 1000])],
          ([s, v]) => kerek((s * 8) / v, 2) && (s * 8) / v >= 0.2 && (s * 8) / v <= 1200);
        const t = (s * 8) / v;
        return {
          q: `Mennyi ideig tart egy ${s} MB-os fájl átvitele egy ${v} Mbit/s-os kapcsolaton? (1 MB = 8 Mbit, a protokollok többletét hagyd figyelmen kívül.)`,
          a: mertek(t, [s / v, s / (8 * v), t * 8], 's', ['m', '']),
          m: `A méretet bitben kell számolni: ${s} MB = ${s * 8} Mbit. Idő = adatmennyiség / sebesség = ${s * 8} Mbit / ${v} Mbit/s = **${ertek(t, 's', ['m', ''])}**. A tipikus hiba a ×8 elhagyása (bájt ≠ bit).`
        };
      }
    },

    {
      id: 'g-full-mesh', resz: 'it', tema: 'it-halo', nev: 'Teljes szövevényes hálózat',
      fn() {
        const n = rand(3, 12);
        const l = (n * (n - 1)) / 2;
        return {
          q: `${n} forgalomirányítót teljes szövevényes (full mesh) topológiában kötünk össze: mindegyik mindegyikkel közvetlen kapcsolatban áll. Hány pont-pont összeköttetés kell?`,
          a: valaszok(l, [n * (n - 1), n - 1, n, (n * (n + 1)) / 2, ((n - 1) * (n - 2)) / 2, n * n], (x) => szam(x, 4)),
          m: `Minden eszköz a többi ${n - 1}-hez kapcsolódik, de minden kábel két eszközt köt össze: n · (n − 1) / 2 = ${n} · ${n - 1} / 2 = **${l}**.`
        };
      }
    },

    /* ===================================================================
     * II. HÁLÓZATI ISMERETEK
     * =================================================================== */
    {
      id: 'g-alhalo', resz: 'halo', tema: 'halo-cim', nev: 'Alhálózat-számítás',
      fn() {
        const ip = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
        const p = rand(20, 30);
        const blokk = 2 ** (32 - p);
        const cim = pick([
          () => 10 * 2 ** 24 + rand(0, 255) * 2 ** 16 + rand(0, 255) * 256 + rand(0, 255),
          () => 172 * 2 ** 24 + rand(16, 31) * 2 ** 16 + rand(0, 255) * 256 + rand(0, 255),
          () => 192 * 2 ** 24 + 168 * 2 ** 16 + rand(0, 255) * 256 + rand(0, 255)
        ])();
        const halo = cim - (cim % blokk);
        const szoras = halo + blokk - 1;
        const darab = blokk - 2;
        const valtozat = pick(['halozat', 'szoras', 'elso', 'utolso', 'darab']);
        const levezetes = `/${p} → a blokkméret 2^${32 - p} = ${blokk} cím. A hálózat: ${ip(halo)}, a szórási cím: ${ip(szoras)}, a kiosztható tartomány: ${ip(halo + 1)} – ${ip(szoras - 1)}.`;
        if (valtozat === 'darab') {
          return {
            q: `Egy alhálózat első kiosztható címe ${ip(halo + 1)}, a szórási címe ${ip(szoras)}. Hány állomáscím osztható ki benne?`,
            a: valaszok(darab, [blokk - 1, blokk, blokk / 2 - 2], (x) => szam(x, 6)),
            m: `A tartomány ${blokk} címből áll (/${p}). Ebből a hálózati és a szórási cím nem osztható ki: 2^${32 - p} − 2 = **${darab}**.`
          };
        }
        const kerdes = {
          halozat: ['Mi a hálózati címe annak az alhálózatnak, amelyben a(z)', halo, [halo + 1, cim, cim - (cim % (blokk * 2)) === halo ? halo + blokk : halo - blokk, szoras]],
          szoras: ['Mi a szórási (broadcast) címe annak az alhálózatnak, amelyben a(z)', szoras, [szoras - 1, halo + blokk, halo, szoras + 1]],
          elso: ['Melyik az első kiosztható állomáscím abban az alhálózatban, amelyben a(z)', halo + 1, [halo, halo + 2, szoras - 1, szoras, cim]],
          utolso: ['Melyik az utolsó kiosztható állomáscím abban az alhálózatban, amelyben a(z)', szoras - 1, [szoras, szoras - 2, halo + 1, szoras + 1]]
        }[valtozat];
        return {
          q: `${kerdes[0]} **${ip(cim)}/${p}** cím van?`,
          a: szovegek(ip(kerdes[1]), kerdes[2].filter((v) => v >= 0).map(ip)),
          m: `${levezetes} A kérdezett cím: **${ip(kerdes[1])}**.`,
          mono: true
        };
      }
    },

    {
      id: 'g-maszk', resz: 'halo', tema: 'halo-cim', nev: 'Maszk és prefix',
      fn() {
        const p = rand(9, 30);
        const maszk = (q) => [24, 16, 8, 0].map((s) => Math.floor(((2 ** 32 - 2 ** (32 - q)) / 2 ** s)) % 256).join('.');
        const wildcard = (q) => maszk(q).split('.').map((o) => 255 - Number(o)).join('.');
        const valtozat = pick(['maszk', 'prefix', 'wildcard']);
        if (valtozat === 'maszk') {
          return {
            q: `Melyik alhálózati maszk felel meg a **/${p}** prefixnek?`,
            a: szovegek(maszk(p), [maszk(p - 1), maszk(p + 1), maszk(p > 16 ? p - 8 : p + 8), maszk(p + 2)]),
            m: `/${p}: ${p} darab 1-es bit balról. Oktettenként: **${maszk(p)}**.`,
            mono: true
          };
        }
        if (valtozat === 'prefix') {
          return {
            q: `Hány bites a prefix, ha az alhálózati maszk **${maszk(p)}**?`,
            a: valaszok(p, [p - 1, p + 1, p + 2, 32 - p], (x) => `/${x}`),
            m: `Az 1-es bitek száma a maszkban: **/${p}**. (A 255-ös oktett 8 bit, a többi oktett: 128 = 1, 192 = 2, 224 = 3, 240 = 4, 248 = 5, 252 = 6, 254 = 7 bit.)`
          };
        }
        return {
          q: `Mi a **/${p}** maszkhoz tartozó helyettesítő (wildcard) maszk, például OSPF-hez vagy ACL-hez?`,
          a: szovegek(wildcard(p), [maszk(p), wildcard(p - 1), wildcard(p + 1), wildcard(p + 2)]),
          m: `A wildcard maszk a maszk bitenkénti fordítottja: 255.255.255.255 − ${maszk(p)} = **${wildcard(p)}**.`,
          mono: true
        };
      }
    },

    /* ===================================================================
     * III. TÁVKÖZLÉS-ELEKTRONIKAI ALAPOK
     * =================================================================== */
    {
      id: 'g-feszoszto', resz: 'elek', tema: 'elek-dc', nev: 'Feszültségosztó',
      fn() {
        const [u, r1, r2] = huz(() => [pick([10, 12, 15, 20, 24, 30, 48, 60]), pick([1, 2, 3, 4, 5, 6, 8, 10]), pick([1, 2, 3, 4, 5, 6, 8, 10])],
          ([u, r1, r2]) => r1 !== r2 && kerek((u * r2) / (r1 + r2), 2));
        const u2 = (u * r2) / (r1 + r2);
        return {
          q: 'Mekkora az ábrán látható terheletlen feszültségosztó kimeneti feszültsége (U2)?',
          abra: osztoAbra(u, r1, r2),
          a: mertek(u2, [(u * r1) / (r1 + r2), (u * r2) / r1, u / 2, (u * r1) / r2], 'V', ['m', '', 'k']),
          m: `Terheletlen osztónál U2 = U · R2 / (R1 + R2) = ${u} V · ${r2} kΩ / ${r1 + r2} kΩ = **${Volt(u2)}**.`
        };
      }
    },

    {
      id: 'g-vegyes', resz: 'elek', tema: 'elek-dc', nev: 'Vegyes kapcsolás',
      fn() {
        const PARHUZ = [[2, 2], [3, 6], [6, 3], [4, 4], [6, 12], [12, 6], [4, 12], [10, 10], [3, 3], [2, 6], [12, 4], [20, 5]];
        const [r2, r3, r1, u] = huz(() => [...pick(PARHUZ), pick([1, 2, 3, 4, 5, 6]), pick([3, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21, 24, 30])],
          ([r2, r3, r1, u]) => kerek(u / (r1 + (r2 * r3) / (r2 + r3)), 2));
        const rp = (r2 * r3) / (r2 + r3);
        const re = r1 + rp;
        const elso = (kiemel) => `R2 ∥ R3 = ${r2} · ${r3} / (${r2} + ${r3}) = ${szam(rp)} kΩ, ehhez sorosan kapcsolódik R1: Re = ${r1} + ${szam(rp)} = ${kiemel ? `**${szam(re)} kΩ**` : `${szam(re)} kΩ`}.`;
        if (Math.random() < 0.5) {
          return {
            q: 'Mekkora az ábrán látható kapcsolás eredő ellenállása a generátor felől nézve?',
            abra: vegyesAbra(r1, r2, r3),
            a: mertek(re * 1000, [(r1 + r2 + r3) * 1000, rp * 1000, 1000 / (1 / r1 + 1 / r2 + 1 / r3), ((r1 * (r2 + r3)) / (r1 + r2 + r3)) * 1000], 'Ω', ['', 'k', 'M']),
            m: elso(true)
          };
        }
        const i = u / (re * 1000);
        return {
          q: 'Mekkora a generátorból folyó áram (I) az ábrán látható kapcsolásban?',
          abra: vegyesAbra(r1, r2, r3, u),
          a: mertek(i, [u / ((r1 + r2 + r3) * 1000), u / (r1 * 1000), u / (rp * 1000), u / ((r1 + r2) * 1000)], 'A', ['µ', 'm', '']),
          m: `${elso(false)} I = U / Re = ${u} V / ${szam(re)} kΩ = **${Amper(i)}**.`
        };
      }
    },

    {
      id: 'g-meromuszer', resz: 'elek', tema: 'elek-dc', nev: 'Méréshatár-kiterjesztés',
      fn() {
        if (Math.random() < 0.5) {
          const [ub, rb, u] = huz(() => [pick([0.1, 0.2, 0.5, 1, 2]), pick([50, 100, 200, 500, 1000, 2000]), pick([1, 2, 5, 10, 20, 50, 100, 200])],
            ([ub, , u]) => kerek(u / ub, 6) && u / ub >= 4 && u / ub <= 100);
          const n = Math.round(u / ub);
          const re = rb * (n - 1);
          return {
            q: `Egy ${Volt(ub)} végkitérésű, ${Ohm(rb)} belső ellenállású alapműszerből feszültségmérőt készítünk. Mekkora előtét-ellenállás kell, hogy a méréshatár ${Volt(u)} legyen?`,
            a: mertek(re, [rb * n, rb / (n - 1), rb * (n + 1)], 'Ω', ['', 'k', 'M'], 4),
            m: `Méréshatár-szorzó: n = U / Ub = ${szam(u)} V / ${szam(ub)} V = ${n}. Az előtét a többletfeszültséget veszi át, ezért Re = Rb · (n − 1) = ${Ohm(rb)} · ${n - 1} = **${ertek(re, 'Ω', ['', 'k', 'M'], 4)}**.`
          };
        }
        const [ib, rb, i] = huz(() => [pick([0.001, 0.002, 0.005, 0.01]), pick([10, 20, 50, 100, 200]), pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1])],
          ([ib, , i]) => kerek(i / ib, 6) && i / ib >= 4 && i / ib <= 200);
        const n = Math.round(i / ib);
        const rs = rb / (n - 1);
        return {
          q: `Egy ${Amper(ib)} végkitérésű, ${Ohm(rb)} belső ellenállású alapműszerből árammérőt készítünk. Mekkora söntellenállás kell, hogy a méréshatár ${Amper(i)} legyen?`,
          a: mertek(rs, [rb * (n - 1), rb / n, rb * n], 'Ω', ['m', '', 'k']),
          m: `Méréshatár-szorzó: n = I / Ib = ${n}. A sönt az áram (n − 1)-szeresét viszi el a műszer mellett, ezért Rs = Rb / (n − 1) = ${Ohm(rb)} / ${n - 1} = **${ertek(rs, 'Ω', ['m', '', 'k'])}**.`
        };
      }
    },

    {
      id: 'g-dc-teljesitmeny', resz: 'elek', tema: 'elek-dc', nev: 'Teljesítmény egyenáramon',
      fn() {
        const r = pick([10, 20, 47, 50, 100, 220, 470, 1000, 2200, 4700]);
        if (Math.random() < 0.5) {
          const u = pick([5, 10, 12, 15, 24, 50]);
          const p = (u * u) / r;
          return {
            q: `Egy ${Ohm(r)}-os ellenálláson ${u} V feszültség mérhető. Mekkora teljesítmény alakul rajta hővé?`,
            a: mertek(p, [u / r, u * r, (u * u) / (2 * r)], 'W', ['m', '', 'k']),
            m: `P = U² / R = ${u}² / ${szam(r, 4)} Ω = **${ertek(p, 'W', ['m', '', 'k'])}**.`
          };
        }
        const i = pick([0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2]);
        const p = i * i * r;
        return {
          q: `Egy ${Ohm(r)}-os ellenálláson ${Amper(i)} áram folyik. Mekkora a teljesítménye?`,
          a: mertek(p, [i * r, (i * i) / r, 2 * i * i * r], 'W', ['µ', 'm', '', 'k']),
          m: `P = I² · R = (${Amper(i)})² · ${Ohm(r)} = **${ertek(p, 'W', ['µ', 'm', '', 'k'])}**.`
        };
      }
    },

    {
      id: 'g-szinusz', resz: 'elek', tema: 'elek-ac', nev: 'Szinuszos jel leolvasása',
      fn() {
        const a = pick([2, 3, 4, 5, 6]);
        const o = pick([0, 0, 2, 3, 4, 5, 6]);
        const T = pick([8, 10, 12, 16, 18, 20, 24, 30, 40]);
        const tp = pick([1, 2, 3, 4].filter((v) => v < T / 2));
        const fn = (t) => o + a * Math.cos((2 * Math.PI * (t - tp)) / T);
        const ymin = Math.min(0, o - a) - 1, ymax = o + a + 1;
        const yJel = [...new Set([o + a, o, o - a, 0])];
        const valtozat = pick(o ? ['amplitudo', 'amplitudo', 'periodus', 'frekvencia', 'dc', 'csucs'] : ['amplitudo', 'periodus', 'frekvencia', 'csucs']);
        const tJel = valtozat === 'periodus' || valtozat === 'frekvencia'
          ? [{ t: tp, felirat: szam(tp) }, { t: tp + T / 2, felirat: szam(tp + T / 2) }, { t: tp + T, felirat: szam(tp + T) }]
          : [{ t: tp, felirat: szam(tp) }, { t: tp + T, felirat: szam(tp + T) }];
        const abra = grafikon({ fn, t0: 0, t1: tp + 1.3 * T, ymin, ymax, yJel, tJel });
        const V = (x) => `${szam(x)} V`;
        if (valtozat === 'amplitudo') {
          return {
            q: 'Mekkora az ábrán látható szinuszos jel amplitúdója?', abra,
            a: valaszok(a, [o + a, 2 * a, o, o - a], V),
            m: `Az amplitúdó a középértéktől (${szam(o)} V) mért legnagyobb eltérés: (${szam(o + a)} − ${szam(o - a)}) / 2 = **${a} V**.${o ? ` A ${szam(o + a)} V a csúcsérték, mert a jel ${szam(o)} V egyenszintre ül.` : ''}`
          };
        }
        if (valtozat === 'csucs') {
          return {
            q: 'Mekkora az ábrán látható szinuszos jel csúcstól csúcsig mért értéke (Upp)?', abra,
            a: valaszok(2 * a, [a, o + a, 4 * a, (2 * a) / Math.SQRT2], V),
            m: `Upp = Umax − Umin = ${szam(o + a)} − ${szam(o - a)} = **${2 * a} V** (az amplitúdó kétszerese).`
          };
        }
        if (valtozat === 'dc') {
          return {
            q: 'Mekkora az ábrán látható jel egyenfeszültségű (DC) összetevője?', abra,
            a: valaszok(o, [o + a, a, o - a, 0], V),
            m: `A jel a középértéke körül leng: (${szam(o + a)} + ${szam(o - a)}) / 2 = **${o} V**.`
          };
        }
        if (valtozat === 'periodus') {
          return {
            q: 'Mekkora az ábrán látható szinuszos jel periódusideje?', abra,
            a: valaszok(T, [T / 2, tp + T, tp, tp + T / 2], (x) => `${szam(x)} ms`),
            m: `Egy periódus két szomszédos csúcs között telik el: ${szam(tp + T)} ms − ${szam(tp)} ms = **${T} ms**. (Csúcstól a mélypontig csak fél periódus.)`
          };
        }
        const f = 1000 / T;
        return {
          q: 'Mekkora az ábrán látható szinuszos jel frekvenciája?', abra,
          a: mertek(f, [2000 / T, 1000 / (tp + T), T], 'Hz', ['', 'k']),
          m: `T = ${szam(tp + T)} ms − ${szam(tp)} ms = ${T} ms, f = 1 / T = 1 / ${T} ms = **${Hz(f)}**.`
        };
      }
    },

    {
      id: 'g-effektiv', resz: 'elek', tema: 'elek-ac', nev: 'Effektív érték',
      fn() {
        const valtozat = pick(['max-eff', 'eff-max', 'eff-pp', 'teljesitmeny']);
        if (valtozat === 'max-eff') {
          const m = pick([10, 12, 20, 24, 50, 100, 311, 325]);
          return {
            q: `Egy szinuszos feszültség csúcsértéke ${m} V. Mekkora az effektív értéke?`,
            a: mertek(m / Math.SQRT2, [m * Math.SQRT2, m / 2, (2 * m) / Math.PI], 'V', ['m', '', 'k']),
            m: `Szinuszos jelnél Ueff = Umax / √2 ≈ 0,707 · Umax = ${m} V / 1,414 = **${Volt(m / Math.SQRT2)}**.`
          };
        }
        if (valtozat === 'eff-max') {
          const e = pick([12, 24, 100, 120, 230]);
          return {
            q: `Egy szinuszos feszültség effektív értéke ${e} V. Mekkora a csúcsértéke?`,
            a: mertek(e * Math.SQRT2, [e / Math.SQRT2, 2 * e, 2 * Math.SQRT2 * e], 'V', ['m', '', 'k']),
            m: `Umax = √2 · Ueff = 1,414 · ${e} V = **${Volt(e * Math.SQRT2)}**.`
          };
        }
        if (valtozat === 'eff-pp') {
          const e = pick([12, 24, 100, 230]);
          return {
            q: `Egy szinuszos feszültség effektív értéke ${e} V. Mekkora a csúcstól csúcsig mért értéke (Upp)?`,
            a: mertek(2 * Math.SQRT2 * e, [Math.SQRT2 * e, 2 * e, e / Math.SQRT2], 'V', ['m', '', 'k']),
            m: `Upp = 2 · Umax = 2 · √2 · Ueff = 2,828 · ${e} V = **${Volt(2 * Math.SQRT2 * e)}**.`
          };
        }
        const im = pick([0.01, 0.02, 0.04, 0.05, 0.1]);
        const r = pick([100, 500, 1000, 2000, 5000]);
        const p = (im * im * r) / 2;
        return {
          q: `Egy ${Ohm(r)}-os ellenálláson ${Amper(im)} csúcsértékű szinuszos áram folyik. Mekkora teljesítmény alakul hővé? (A kétutas egyenirányított szinuszra ugyanez az eredmény, mert az effektív értéke azonos.)`,
          a: mertek(p, [im * im * r, (im * im * r) / Math.SQRT2, ((2 * im) / Math.PI) ** 2 * r], 'W', ['m', '', 'k']),
          m: `A hőhatást az effektív érték adja: Ieff = Imax / √2, ezért P = Ieff² · R = Imax² · R / 2 = (${Amper(im)})² · ${Ohm(r)} / 2 = **${ertek(p, 'W', ['m', '', 'k'])}**.`
        };
      }
    },

    {
      id: 'g-rlc', resz: 'elek', tema: 'elek-ac', nev: 'Soros RLC impedancia',
      fn() {
        const [ra, xa, za] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [9, 12, 15]]);
        const s = pick([10, 20, 50, 100]);
        const R = ra * s, X = xa * s, Z = za * s;
        const fajta = pick(['RL', 'RC', 'RLC', 'RLC']);
        let xl = 0, xc = 0;
        if (fajta === 'RL') xl = X;
        else if (fajta === 'RC') xc = X;
        else if (Math.random() < 0.5) { xc = pick([1, 2, 3]) * s; xl = xc + X; } else { xl = pick([1, 2, 3]) * s; xc = xl + X; }
        const adatok = [`R = ${R} Ω`, xl ? `XL = ${xl} Ω` : '', xc ? `XC = ${xc} Ω` : ''].filter(Boolean).join(', ');
        const jelleg = xl > xc ? 'induktív' : 'kapacitív';
        return {
          q: `Mekkora a soros ${fajta} kör eredő impedanciája, ha ${adatok}?`,
          a: mertek(Z, [R + X, R + xl + xc, Math.sqrt(R * R + xl * xl + xc * xc), Math.sqrt(R * R + (xl + xc) ** 2), (R * X) / Z], 'Ω', ['', 'k']),
          m: `Soros kapcsolásnál a reaktanciák kivonódnak, és az eredő az ellenállással derékszögben adódik össze: Z = √(R² + (XL − XC)²) = √(${R}² + ${X}²) = **${Z} Ω**. A kör ${jelleg} jellegű, mert ${xl > xc ? 'XL > XC' : 'XC > XL'}.`
        };
      }
    },

    {
      id: 'g-ac-teljesitmeny', resz: 'elek', tema: 'elek-ac', nev: 'Hatásos, meddő, látszólagos teljesítmény',
      fn() {
        const z = pick([10, 20, 50, 100, 200]);
        const u = pick([10, 12, 20, 24, 50, 100]);
        const fi = pick([30, 60]);
        const rad = (fi * Math.PI) / 180;
        const S = (u * u) / z, P = S * Math.cos(rad), Q = S * Math.sin(rad);
        const mit = pick(['P', 'P', 'Q', 'S']);
        const nev = { P: ['hatásos', 'W', P], Q: ['meddő', 'var', Q], S: ['látszólagos', 'VA', S] }[mit];
        const tobbi = { P: [S, Q, S * Math.tan(rad)], Q: [P, S, S * Math.tan(rad)], S: [P, Q, P + Q] }[mit];
        return {
          q: `Egy ${z} Ω ∠ ${fi}° impedancián ${u} V (effektív) feszültség mérhető. Mekkora a ${nev[0]} teljesítmény?`,
          a: mertek(nev[2], tobbi, nev[1], ['m', '', 'k']),
          m: `I = U / |Z| = ${u} / ${z} = ${szam(u / z)} A. S = U · I = ${szam(S)} VA, P = S · cos ${fi}° = ${szam(P)} W, Q = S · sin ${fi}° = ${szam(Q)} var. A kérdezett: **${ertek(nev[2], nev[1], ['m', '', 'k'])}**.`
        };
      }
    },

    {
      id: 'g-hatarfrekvencia', resz: 'elek', tema: 'elek-ac', nev: 'Határfrekvencia (RC, RL)',
      fn() {
        if (Math.random() < 0.5) {
          const [r, c] = huz(() => [pick([1e3, 2.2e3, 4.7e3, 10e3, 100e3]), pick([1e-9, 10e-9, 47e-9, 100e-9, 1e-6])],
            ([r, c]) => { const f = 1 / (2 * Math.PI * r * c); return f >= 10 && f <= 1e6; });
          const f = 1 / (2 * Math.PI * r * c);
          return {
            q: `Mekkora egy RC aluláteresztő tag határfrekvenciája, ha R = ${Ohm(r)} és C = ${ertek(c, 'F', ['p', 'n', 'µ'])}?`,
            a: mertek(f, [1 / (r * c), f * 1000, f / 1000], 'Hz', ['', 'k', 'M']),
            m: `A határfrekvencián XC = R, vagyis 1 / (ωC) = R: fh = 1 / (2π · R · C) = 1 / (2π · ${Ohm(r)} · ${ertek(c, 'F', ['p', 'n', 'µ'])}) = **${Hz(f)}**. Ekkor a kimenet a bemenet 0,707-szerese (−3 dB).`
          };
        }
        const [r, l] = huz(() => [pick([100, 470, 1e3, 2.2e3, 10e3]), pick([1e-3, 10e-3, 47e-3, 100e-3, 1])],
          ([r, l]) => { const f = r / (2 * Math.PI * l); return f >= 10 && f <= 1e6; });
        const f = r / (2 * Math.PI * l);
        return {
          q: `Mekkora egy soros RL tag határfrekvenciája, ha R = ${Ohm(r)} és L = ${ertek(l, 'H', ['µ', 'm', ''])}?`,
          a: mertek(f, [r / l, f * 1000, f / 1000], 'Hz', ['', 'k', 'M']),
          m: `A határfrekvencián ω · L = R, ebből fh = R / (2π · L) = ${Ohm(r)} / (2π · ${ertek(l, 'H', ['µ', 'm', ''])}) = **${Hz(f)}**.`
        };
      }
    },

    {
      id: 'g-rezonancia', resz: 'elek', tema: 'elek-ac', nev: 'Rezonanciafrekvencia',
      fn() {
        const [l, c] = huz(() => [pick([100e-6, 1e-3, 10e-3, 100e-3]), pick([100e-12, 1e-9, 10e-9, 100e-9, 1e-6])],
          ([l, c]) => { const f = 1 / (2 * Math.PI * Math.sqrt(l * c)); return f >= 100 && f <= 2e7; });
        const f = 1 / (2 * Math.PI * Math.sqrt(l * c));
        return {
          q: `Mekkora egy LC rezgőkör rezonanciafrekvenciája, ha L = ${ertek(l, 'H', ['µ', 'm', ''])} és C = ${ertek(c, 'F', ['p', 'n', 'µ'])}?`,
          a: mertek(f, [1 / Math.sqrt(l * c), f * 1000, f / 1000], 'Hz', ['', 'k', 'M']),
          m: `Rezonancián XL = XC, ebből f0 = 1 / (2π · √(L · C)) = **${Hz(f)}**. Az 1/√(LC) a körfrekvencia (ω0), nem a frekvencia.`
        };
      }
    },

    {
      id: 'g-db', resz: 'elek', tema: 'elek-erosito', nev: 'Erősítés decibelben',
      fn() {
        const valtozat = pick(['fesz', 'telj', 'vissza', 'lanc']);
        if (valtozat === 'fesz') {
          const au = pick([2, 4, 5, 10, 20, 50, 80, 100, 200, 1000]);
          return {
            q: `Egy erősítő feszültségerősítése Au = ${au}. Mennyi ez decibelben?`,
            a: valaszok(20 * lg(au), [10 * lg(au), au, 40 * lg(au)], dB),
            m: `Feszültségre (és áramra) a 20-as szorzó érvényes: au = 20 · lg ${au} = **${dB(20 * lg(au))}**. Teljesítménynél lenne 10 · lg.`
          };
        }
        if (valtozat === 'telj') {
          const ap = pick([2, 4, 10, 20, 50, 100, 1000]);
          return {
            q: `Egy erősítő teljesítményerősítése Ap = ${ap}. Mennyi ez decibelben?`,
            a: valaszok(10 * lg(ap), [20 * lg(ap), ap, 10 * Math.log(ap)], dB),
            m: `Teljesítményre: ap = 10 · lg ${ap} = **${dB(10 * lg(ap))}**.`
          };
        }
        if (valtozat === 'vissza') {
          const db = pick([6, 12, 14, 20, 26, 34, 40, 46, 60]);
          const au = 10 ** (db / 20);
          return {
            q: `Egy erősítő feszültségerősítése ${db} dB. Mennyi ez viszonyszámként (Au)?`,
            a: valaszok(au, [10 ** (db / 10), db / 20, db * 2], (x) => `Au ≈ ${szam(x)}`),
            m: `Au = 10^(au / 20) = 10^(${db} / 20) ≈ **${szam(au)}**. (Hasznos: 6 dB ≈ 2×, 20 dB = 10×, 40 dB = 100×.)`
          };
        }
        const fok = [pick([6, 10, 12, 20]), pick([14, 20, 26]), pick([6, 10, 20])];
        const ossz = fok.reduce((a, b) => a + b, 0);
        return {
          q: `Három fokozatot láncba kapcsolunk, a feszültségerősítésük ${fok.join(' dB, ')} dB. Mekkora az eredő erősítés?`,
          a: valaszok(ossz, [fok[0] * fok[1] * fok[2], Math.round(ossz / 3), Math.max(...fok)], (x) => `${szam(x, 4)} dB`),
          m: `Láncba kapcsolásnál a szorzók összeszorzódnak, a decibelek pedig összeadódnak: ${fok.join(' + ')} = **${ossz} dB**.`
        };
      }
    },

    {
      id: 'g-muveleti', resz: 'elek', tema: 'elek-erosito', nev: 'Műveleti erősítő',
      fn() {
        const valtozat = pick(['invertalo', 'neminvertalo', 'osszegzo']);
        if (valtozat === 'osszegzo') {
          const [r1, r2, rv, u1, u2] = huz(() => [pick([100, 200, 500, 1000, 2000]), pick([100, 200, 500, 1000, 2000]), pick([1000, 2000, 5000, 10000]), pick([0.05, 0.1, 0.2, 0.5]), pick([0.05, 0.1, 0.2, 0.5])],
            ([r1, r2, rv, u1, u2]) => { const k = rv * (u1 / r1 + u2 / r2); return k <= 12 && k >= 0.5 && kerek(k, 2); });
          const uki = -rv * (u1 / r1 + u2 / r2);
          return {
            q: `Ideális műveleti erősítős, invertáló összegző kapcsolás: R1 = ${Ohm(r1)}, R2 = ${Ohm(r2)}, a visszacsatoló ellenállás Rv = ${Ohm(rv)}. A bemenetekre Ube1 = ${Volt(u1)} és Ube2 = ${Volt(u2)} jut. Mekkora a kimeneti feszültség?`,
            a: mertek(uki, [-uki, (-rv * (u1 + u2)) / (r1 + r2), (-rv * u1) / r1], 'V', ['m', '']),
            m: `Az invertáló bemenet virtuális föld, a két bemeneti áram összeadódik Rv-n: Uki = −Rv · (Ube1/R1 + Ube2/R2) = −${Ohm(rv)} · (${Volt(u1)}/${Ohm(r1)} + ${Volt(u2)}/${Ohm(r2)}) = **${Volt(uki)}**.`
          };
        }
        const [r1, rv, ube] = huz(() => [pick([1, 2, 5, 10]), pick([10, 20, 47, 50, 100]), pick([0.05, 0.1, 0.2, 0.5, 1])],
          ([r1, rv, ube]) => rv > r1 && (1 + rv / r1) * ube <= 12 && (rv / r1) * ube >= 0.2);
        if (valtozat === 'invertalo') {
          const uki = -(rv / r1) * ube;
          return {
            q: `Ideális műveleti erősítős invertáló alapkapcsolás: R1 = ${r1} kΩ, Rv = ${rv} kΩ, Ube = ${Volt(ube)}. Mekkora a kimeneti feszültség?`,
            a: mertek(uki, [-uki, -(1 + rv / r1) * ube, -(r1 / rv) * ube], 'V', ['m', '']),
            m: `Invertálónál Au = −Rv / R1 = −${rv} / ${r1} = −${szam(rv / r1)}, ezért Uki = Au · Ube = **${Volt(uki)}** (ellentétes fázisú).`
          };
        }
        const uki = (1 + rv / r1) * ube;
        return {
          q: `Ideális műveleti erősítős nem invertáló alapkapcsolás: R1 = ${r1} kΩ (a földre), Rv = ${rv} kΩ, Ube = ${Volt(ube)}. Mekkora a kimeneti feszültség?`,
          a: mertek(uki, [(rv / r1) * ube, -uki, (1 + r1 / rv) * ube], 'V', ['m', '']),
          m: `Nem invertálónál Au = 1 + Rv / R1 = 1 + ${rv} / ${r1} = ${szam(1 + rv / r1)}, ezért Uki = **${Volt(uki)}** (azonos fázisú).`
        };
      }
    },

    {
      id: 'g-kozos-emitter', resz: 'elek', tema: 'elek-erosito', nev: 'Közös emitteres erősítő',
      fn() {
        const [rc, rce, rt, rp] = pick([[6, 12, 4, 2], [4, 12, 6, 2], [10, 10, 5, 2.5], [12, 12, 6, 3], [6, 6, 3, 1.5], [8, 8, 4, 2], [20, 20, 10, 5], [12, 24, 8, 4]]);
        const beta = pick([80, 100, 120, 150, 160, 200, 250]);
        const rbe = pick([1, 2, 2.5, 4, 5]);
        const au = (beta * rp) / rbe;
        const adatok = `RC = ${rc} kΩ, rCE = ${rce} kΩ, Rt = ${rt} kΩ, rbe = ${szam(rbe)} kΩ, β = ${beta}`;
        const levezetes = (kiemel) => `A kimeneten RC, rCE és Rt párhuzamosan terhel: ${rc} ∥ ${rce} ∥ ${rt} = ${szam(rp)} kΩ. |Au| = β · (RC ∥ rCE ∥ Rt) / rbe = ${beta} · ${szam(rp)} / ${szam(rbe)} = ${kiemel ? `**${szam(au)}**` : szam(au)}`;
        if (Math.random() < 0.5) {
          return {
            q: `Közös emitteres erősítő: ${adatok}. Mekkora a feszültségerősítés nagysága (|Au|)?`,
            a: valaszok(au, [(beta * rc) / rbe, (beta * ((rc * rt) / (rc + rt))) / rbe, beta * rp], (x) => szam(x)),
            m: `${levezetes(true)}.`
          };
        }
        return {
          q: `Közös emitteres erősítő: ${adatok}. Mekkora a feszültségerősítés decibelben?`,
          a: valaszok(20 * lg(au), [10 * lg(au), 20 * lg((beta * rc) / rbe), 20 * lg(beta)], dB),
          m: `${levezetes(false)}, decibelben au = 20 · lg ${szam(au)} = **${dB(20 * lg(au))}**.`
        };
      }
    },

    {
      id: 'g-fet', resz: 'elek', tema: 'elek-erosito', nev: 'Közös source-ú FET-erősítő',
      fn() {
        const [rds, rd] = huz(() => [pick([20, 30, 40, 60, 100]), pick([5, 10, 15, 20, 25])],
          ([rds, rd]) => kerek((rds * rd) / (rds + rd), 2) && rds !== rd);
        const rp = (rds * rd) / (rds + rd);
        const r1 = pick([100, 200, 470, 1000]);
        const s = pick([2, 4, 5, 8]);
        const adatok = `rDS = ${rds} kΩ, RD = ${rd} kΩ, R1 (gate) = ${r1} kΩ, S = ${s} mS`;
        if (Math.random() < 0.5) {
          return {
            q: `Közös source-ú FET-erősítő (Rs-t kondenzátor hidalja át): ${adatok}. Mekkora a kimeneti ellenállás?`,
            a: mertek(rp * 1000, [rd * 1000, rds * 1000, (rds + rd) * 1000, r1 * 1000], 'Ω', ['', 'k', 'M']),
            m: `A kimenet felől rDS és RD párhuzamosan látszik: rki = rDS ∥ RD = ${rds} · ${rd} / (${rds} + ${rd}) = **${szam(rp)} kΩ**. Az R1 a bemeneti oldalon van, a kimenetet nem befolyásolja.`
          };
        }
        const au = s * rp;
        return {
          q: `Közös source-ú FET-erősítő terheletlenül (Rs-t kondenzátor hidalja át): ${adatok}. Mekkora a feszültségerősítés nagysága?`,
          a: valaszok(au, [s * rd, s * rds, s * (rds + rd)], (x) => szam(x)),
          m: `|Au| = S · (rDS ∥ RD) = ${s} mS · ${szam(rp)} kΩ = **${szam(au)}**.`
        };
      }
    },

    /* ===================================================================
     * IV. TÁVKÖZLÉSI HÁLÓZATOK ÉS RENDSZEREK
     * =================================================================== */
    {
      id: 'g-reflexio', resz: 'tavk', tema: 'tavk-vez', nev: 'Reflexiós tényező, állóhullámarány',
      fn() {
        const [z0, rt] = huz(() => [pick([50, 75, 100, 150, 300, 600]), pick([25, 50, 75, 100, 150, 200, 300, 450, 600, 900, 1200])],
          ([z0, rt]) => z0 !== rt && rt / z0 <= 8 && z0 / rt <= 8);
        const g = (rt - z0) / (rt + z0);
        const fmt = (x) => szam(x, 3);
        if (Math.random() < 0.65) {
          return {
            q: `Egy Z0 = ${z0} Ω hullámellenállású vezeték végét Rt = ${rt} Ω-os ellenállással zárjuk le. Mekkora a reflexiós tényező a lezárásnál?`,
            a: valaszok(g, [-g, rt / z0, z0 / rt, (rt - z0) / z0], fmt),
            m: `r = (Rt − Z0) / (Rt + Z0) = (${rt} − ${z0}) / (${rt} + ${z0}) = **${fmt(g)}**. ${g < 0 ? 'Negatív, mert Rt < Z0: a visszavert feszültséghullám ellentétes fázisú.' : 'Pozitív, mert Rt > Z0.'} Illesztett lezárásnál (Rt = Z0) r = 0.`
          };
        }
        const s = Math.max(rt, z0) / Math.min(rt, z0);
        return {
          q: `Egy Z0 = ${z0} Ω hullámellenállású vezetéket Rt = ${rt} Ω-mal zárunk le. Mekkora a feszültség-állóhullámarány (SWR)?`,
          a: valaszok(s, [Math.abs(g), 1 / s, 1 + Math.abs(g)], fmt),
          m: `|r| = |${rt} − ${z0}| / (${rt} + ${z0}) = ${fmt(Math.abs(g))}, SWR = (1 + |r|) / (1 − |r|) = **${fmt(s)}**. Ohmos lezárásnál ez a nagyobb és a kisebb ellenállás aránya. Illesztéskor SWR = 1.`
        };
      }
    },

    {
      id: 'g-splitter', resz: 'tavk', tema: 'tavk-opt', nev: 'Optikai osztó (splitter)',
      fn() {
        const n = pick([2, 4, 8, 16, 32, 64]);
        const a = Math.round(10 * lg(n));
        if (Math.random() < 0.55) {
          return {
            q: `Mekkora egy ideális 1:${n} optikai osztó (splitter) csillapítása kimenetenként, ha egyenlően osztja el a teljesítményt?`,
            a: valaszok(a, [n, Math.round(20 * lg(n)), n / 2], dBkerek),
            m: `A teljesítmény ${n} felé oszlik, egy kimenetre 1/${n} jut: a = 10 · lg ${n} ≈ **${a} dB**. Jó fejszámolási szabály: minden kétfelé osztás ≈ 3 dB, ezért 1:${n} ≈ ${Math.round(lg(n) / lg(2))} · 3 dB.`
          };
        }
        const pbe = pick([0, 2, 3, 5, 7]);
        return {
          q: `Egy ideális 1:${n} optikai osztó bemenetére ${pbe > 0 ? '+' : ''}${pbe} dBm teljesítmény jut. Mekkora a teljesítmény egy kimeneten?`,
          a: valaszok(pbe - a, [pbe - n, pbe + a, pbe - Math.round(20 * lg(n))], (x) => `${x > 0 ? '+' : ''}${szam(x, 4)} dBm`),
          m: `Az osztó csillapítása 10 · lg ${n} ≈ ${a} dB, ezt kell levonni: ${pbe} dBm − ${a} dB = **${szam(pbe - a, 4)} dBm**.`
        };
      }
    },

    {
      id: 'g-optikai-budget', resz: 'tavk', tema: 'tavk-opt', nev: 'Optikai szakasz csillapítása',
      fn() {
        const L = pick([5, 8, 10, 12, 15, 20, 25, 30, 40]);
        const [hullam, alfa] = pick([[1310, 0.35], [1550, 0.2], [1550, 0.25]]);
        const csatl = 2, csatlA = 0.5;
        const k = rand(2, 6), kA = 0.1;
        const szal = L * alfa;
        const ossz = szal + csatl * csatlA + k * kA;
        const kerekit = (x) => Math.round(x * 100) / 100;
        const adat = `${L} km hosszú, ${hullam} nm-en ${szam(alfa)} dB/km csillapítású szál, 2 csatlakozó (0,5 dB/db) és ${k} hegesztés (0,1 dB/db)`;
        const lev = (kiemel) => `Szál: ${L} · ${szam(alfa)} = ${szam(szal)} dB, csatlakozók: 2 · 0,5 = 1 dB, hegesztések: ${k} · 0,1 = ${szam(k * kA)} dB. Összesen ${kiemel ? `**${szam(kerekit(ossz), 4)} dB**` : `${szam(kerekit(ossz), 4)} dB`}`;
        if (Math.random() < 0.5) {
          return {
            q: `Mekkora az optikai szakasz teljes csillapítása? Adatok: ${adat}.`,
            a: valaszok(kerekit(ossz), [kerekit(szal), kerekit(szal + 1), kerekit(szal + k * kA)], (x) => `${szam(x, 4)} dB`),
            m: `${lev(true)}.`
          };
        }
        const pt = pick([-3, 0, 2, 3, 5]);
        const pr = kerekit(pt - ossz);
        const elojel = (x) => `${x > 0 ? '+' : ''}${szam(x, 4)} dBm`;
        return {
          q: `Az adó kimenő teljesítménye ${elojel(pt)}. Mekkora teljesítmény jut a vevőre? Adatok: ${adat}.`,
          a: valaszok(pr, [kerekit(pt - szal), kerekit(pt + ossz), kerekit(pt - szal - 1)], elojel),
          m: `${lev(false)}. A vett teljesítmény: ${elojel(pt)} − ${szam(kerekit(ossz), 4)} dB = **${elojel(pr)}**.`
        };
      }
    },

    {
      id: 'g-dbm', resz: 'tavk', tema: 'tavk-opt', nev: 'dBm és mW',
      fn() {
        const [mw, dbm] = pick([[1, 0], [2, 3], [4, 6], [0.5, -3], [10, 10], [20, 13], [50, 17], [100, 20], [200, 23], [1000, 30], [0.1, -10], [0.01, -20], [0.001, -30], [0.25, -6]]);
        const elojel = (x) => `${x > 0 ? '+' : ''}${szam(x, 4)} dBm`;
        if (Math.random() < 0.5) {
          return {
            q: `Hány dBm egy ${ertek(mw / 1000, 'W', ['µ', 'm', ''])} teljesítményű jel?`,
            a: valaszok(dbm, [2 * dbm || 3, -dbm || -3, dbm - 30], elojel),
            m: `P[dBm] = 10 · lg (P / 1 mW) = 10 · lg ${szam(mw)} ≈ **${elojel(dbm)}**. (0 dBm = 1 mW, +3 dB ≈ kétszeres, +10 dB = tízszeres.)`
          };
        }
        return {
          q: `Mekkora teljesítményt jelent a ${elojel(dbm)}?`,
          a: mertek(mw / 1000, [mw, 10 ** (dbm / 20) / 1000, 1 / mw / 1000], 'W', ['µ', 'm', '']),
          m: `P = 1 mW · 10^(${szam(dbm)} / 10) ≈ **${ertek(mw / 1000, 'W', ['µ', 'm', ''])}**.`
        };
      }
    },

    {
      id: 'g-terjedes', resz: 'tavk', tema: 'tavk-opt', nev: 'Hullámhossz és terjedési idő',
      fn() {
        const c = 3e8;
        if (Math.random() < 0.5) {
          const L = pick([1, 2, 5, 10, 20, 50, 100]);
          const t = (L * 1000 * 1.5) / c;
          return {
            q: `Mennyi idő alatt halad át a fény egy ${L} km hosszú optikai szálon, ha a mag törésmutatója 1,5? (c = 3 · 10⁸ m/s)`,
            a: mertek(t, [(L * 1000) / c, t * 1000, t / 1000], 's', ['n', 'µ', 'm', '']),
            m: `A szálban a fény sebessége v = c / n = 3 · 10⁸ / 1,5 = 2 · 10⁸ m/s. t = L / v = ${L * 1000} m / 2 · 10⁸ m/s = **${ertek(t, 's', ['n', 'µ', 'm', ''])}** (kilométerenként 5 µs).`
          };
        }
        const f = pick([1e6, 10e6, 100e6, 300e6, 900e6, 1.8e9, 2.4e9, 5e9]);
        const l = c / f;
        return {
          q: `Mekkora egy ${Hz(f)} frekvenciájú rádióhullám hullámhossza levegőben? (c = 3 · 10⁸ m/s)`,
          a: mertek(l, [l * 10, l / 10, l * 1000], 'm', ['m', 'c', '', 'k']),
          m: `λ = c / f = 3 · 10⁸ m/s / ${Hz(f)} = **${ertek(l, 'm', ['m', 'c', '', 'k'])}**.`
        };
      }
    },

    {
      id: 'g-am', resz: 'tavk', tema: 'tavk-mod', nev: 'AM-jel: modulációs mélység',
      fn() {
        const [umax, umin] = pick([[9, 3], [8, 2], [6, 2], [10, 6], [12, 4], [10, 2], [5, 1], [7, 3], [8, 4], [9, 1], [6, 4]]);
        const A = (umax + umin) / 2, B = (umax - umin) / 2;
        const burkolo = (t) => A + B * Math.sin((2 * Math.PI * t) / 10);
        const abra = grafikon({
          fn: (t) => burkolo(t) * Math.sin(2 * Math.PI * t), burkolo, t0: 0, t1: 15, minta: 900,
          ymin: -(umax + 1.5), ymax: umax + 1.5, yJel: [umax, umin, -umin, -umax], tNev: 't'
        });
        const m = (umax - umin) / (umax + umin);
        const szazalek = (x) => `${szam(x * 100, 3)}%`;
        const valtozat = pick(['m', 'm', 'vivo']);
        if (valtozat === 'm') {
          return {
            q: 'Az ábrán egy amplitúdómodulált jel látható. Mekkora a modulációs mélység (m)?', abra,
            a: valaszok(m, [umin / umax, (umax - umin) / umax, (umax - umin) / (2 * umax)], szazalek),
            m: `m = (Umax − Umin) / (Umax + Umin) = (${umax} − ${umin}) / (${umax} + ${umin}) = ${szam(umax - umin)} / ${szam(umax + umin)} = **${szazalek(m)}**.`
          };
        }
        return {
          q: 'Az ábrán egy amplitúdómodulált jel látható. Mekkora a vivő amplitúdója (moduláció nélküli csúcsérték)?', abra,
          a: valaszok(A, [umax, B, umin], (x) => `${szam(x)} V`),
          m: `A vivő amplitúdója a burkoló középértéke: Uv = (Umax + Umin) / 2 = (${umax} + ${umin}) / 2 = **${szam(A)} V**. A moduláló jel amplitúdója (Umax − Umin) / 2 = ${szam(B)} V.`
        };
      }
    },

    {
      id: 'g-savszelesseg', resz: 'tavk', tema: 'tavk-mod', nev: 'Sávszélesség (AM, FM)',
      fn() {
        const valtozat = pick(['am', 'am', 'ssb', 'fm']);
        if (valtozat === 'am') {
          const f = pick([3.4e3, 4e3, 4.5e3, 5e3, 10e3, 15e3]);
          return {
            q: `Mekkora egy kétoldalsávos (AM-DSB) jel sávszélessége, ha a moduláló jel legnagyobb frekvenciája ${Hz(f)}? Legalább ekkora távolság kell a szomszédos vivők között is.`,
            a: mertek(2 * f, [f, 4 * f, f / 2], 'Hz', ['', 'k']),
            m: `A vivő két oldalán egy-egy oldalsáv jelenik meg, mindkettő fmax széles: B = 2 · fmax = 2 · ${Hz(f)} = **${Hz(2 * f)}**.`
          };
        }
        if (valtozat === 'ssb') {
          return {
            q: 'Mekkora az egyoldalsávos (SSB) jel sávszélessége, ha a moduláló beszédjel 300 Hz és 3,4 kHz közé esik?',
            a: mertek(3100, [6800, 3400, 6200], 'Hz', ['', 'k']),
            m: 'Egyetlen oldalsáv marad, ennek szélessége fmax − fmin = 3400 − 300 = **3,1 kHz**. Kétoldalsávosnál 2 · fmax = 6,8 kHz lenne.'
          };
        }
        const [df, fm] = pick([[75e3, 15e3], [5e3, 3e3], [25e3, 5e3], [50e3, 10e3], [3e3, 3e3]]);
        return {
          q: `Becsüld meg a Carson-szabállyal egy FM-jel sávszélességét, ha a frekvencialöket ${Hz(df)}, a moduláló jel legnagyobb frekvenciája ${Hz(fm)}.`,
          a: mertek(2 * (df + fm), [2 * df, df + fm, 2 * fm], 'Hz', ['', 'k']),
          m: `Carson-szabály: B ≈ 2 · (Δf + fm) = 2 · (${Hz(df)} + ${Hz(fm)}) = **${Hz(2 * (df + fm))}**.`
        };
      }
    },

    {
      id: 'g-pcm', resz: 'tavk', tema: 'tavk-mod', nev: 'Mintavételezés és PCM',
      fn() {
        const valtozat = pick(['nyquist', 'bitsebesseg', 'bitsebesseg', 'szintek']);
        if (valtozat === 'nyquist') {
          const f = pick([3.4e3, 4e3, 15e3, 20e3]);
          return {
            q: `Legalább mekkora frekvenciával kell mintavételezni egy jelet, amelynek legnagyobb frekvenciájú összetevője ${Hz(f)}?`,
            a: mertek(2 * f, [f, 4 * f, f / 2], 'Hz', ['', 'k']),
            m: `Mintavételi (Shannon–Nyquist) tétel: fs ≥ 2 · fmax = **${Hz(2 * f)}**. A telefonhang 3,4 kHz-ig tart, ezért a PCM 8 kHz-cel mintavételez.`
          };
        }
        if (valtozat === 'szintek') {
          const n = rand(3, 12);
          return {
            q: `Hány kvantálási szintet tud megkülönböztetni egy ${n} bites kódoló?`,
            a: valaszok(2 ** n, [2 * n, n * n, 2 ** n - 1], (x) => szam(x, 5)),
            m: `${n} biten 2^${n} = **${szam(2 ** n, 5)}** különböző kódszó (szint) írható le.`
          };
        }
        const [fs, n, ch] = pick([[8e3, 8, 1], [8e3, 8, 1], [16e3, 16, 1], [44.1e3, 16, 2], [48e3, 16, 2], [8e3, 12, 1], [32e3, 8, 2]]);
        const r = fs * n * ch;
        return {
          q: `Mekkora a bitsebesség, ha ${Hz(fs)}-cel mintavételezünk, mintánként ${n} bittel kódolunk, és ${ch === 2 ? 'két (sztereó) csatornát' : 'egy csatornát'} viszünk át?`,
          a: mertek(r, [ch === 2 ? fs * n : fs * n * 2, r / 8, fs * ch], 'bit/s', ['', 'k', 'M']),
          m: `Bitsebesség = fs · bit/minta · csatorna = ${Hz(fs)} · ${n} · ${ch} = **${ertek(r, 'bit/s', ['', 'k', 'M'], 4)}**.${fs === 8e3 && n === 8 ? ' Ez a 64 kbit/s-os alapcsatorna (DS0).' : ''}`
        };
      }
    },

    {
      id: 'g-ami', resz: 'tavk', tema: 'tavk-kod', nev: 'AMI-kódolás',
      fn() {
        const bitek = huz(() => Array.from({ length: 8 }, () => rand(0, 1)),
          (b) => b.filter(Boolean).length >= 3 && b.filter((x) => !x).length >= 2);
        const ami = (elso) => {
          let jel = elso;
          return bitek.map((b) => { if (!b) return '0'; const s = jel; jel = jel === '+' ? '−' : '+'; return s; }).join(' ');
        };
        return {
          q: `Milyen jelsorozat lesz a **${bitek.join(' ')}** bitsorozatból AMI-kódolással, ha az első 1-es pozitív impulzus?`,
          a: szovegek(ami('+'), [bitek.map((b) => (b ? '+' : '0')).join(' '), bitek.map((b) => (b ? '+' : '−')).join(' '), ami('−')]),
          m: `AMI (Alternate Mark Inversion): a 0 nulla szint, az 1-esek felváltva + és − impulzusok, így a jelnek nincs egyenáramú összetevője: **${ami('+')}**.`,
          mono: true
        };
      }
    }
  ];

  return { GENERATOROK, szam, ertek, grafikon };
})();
