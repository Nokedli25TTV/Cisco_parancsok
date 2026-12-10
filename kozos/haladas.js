'use strict';

/* =========================================================================
 * Osztályoldal – haladas.js
 * A tanulási statisztika közös része: a Gyakorló és a Versenyfelkészítő
 * ezzel rögzít, a Statisztika oldal ebből számol.
 *
 * A függvények tiszták (a tesztek közvetlenül hívják őket). Egyedül a
 * naploz() ír a böngésző tárhelyére, a Hub.store-on keresztül.
 *
 * Témánkénti adat (a modulok saját kulcsa alatt: temak: { témaId: … })
 *   { ok, ossz, u, d }
 *     ok, ossz: hibátlan és összes válasz a kezdetektől
 *     u: a legutóbbi legfeljebb ABLAK válasz, '1' hibátlan, '0' nem (pl. '1101')
 *     d: az utolsó válasz napja (ÉÉÉÉ-HH-NN). A régebbi adatokban nincs meg.
 *
 * Napi napló (NAPLO_KEY): { napok: { 'ÉÉÉÉ-HH-NN': { forrás: [jó, összes] } } }
 *   forrás: a FORRASOK egyik kulcsa. Csak a legutóbbi MEGORIZ nap marad meg.
 * ========================================================================= */

const Haladas = (() => {
  const ABLAK = 10;            // ennyi legutóbbi választ őriz témánként
  const NAPLO_KEY = 'hub-aktivitas';
  const MEGORIZ = 400;         // ennyi napra visszamenőleg őrzi a naplót
  const TREND_MIN = 6;         // ennyi legutóbbi válasz kell a trendhez
  const TREND_HATAR = 0.4;     // ekkora javulás vagy romlás már trend (5 válaszból 2)
  const BECSLES_MIN = 20;      // ennyi válasz kell egy szakmában a becsléshez
  const SULY = 2;              // a becslés témánként ennyi „átlagos” választ ad hozzá
  const LEFEDETT = 3;          // ennyi válasz után számít egy téma gyakoroltnak

  /** A napló forrásai. modul: a Statisztika oldal ez alapján csoportosít. */
  const FORRASOK = {
    'gy-kviz':    { modul: 'gyakorlo', nev: 'Kvíz' },
    'gy-vizsga':  { modul: 'gyakorlo', nev: 'Próbavizsga' },
    'gy-parancs': { modul: 'gyakorlo', nev: 'Terminál' },
    'gy-alhalo':  { modul: 'gyakorlo', nev: 'Alhálózat' },
    'gy-kartya':  { modul: 'gyakorlo', nev: 'Tanulókártyák' },
    'vz-rsz':     { modul: 'verseny', nev: 'Verseny, rendszerüzemeltető' },
    'vz-infokom': { modul: 'verseny', nev: 'Verseny, infokommunikációs' }
  };

  /* ---------- Napok (helyi idő szerinti ÉÉÉÉ-HH-NN kulcsok) ---------- */
  const ket = (n) => String(n).padStart(2, '0');
  const kulcs = (d) => `${d.getFullYear()}-${ket(d.getMonth() + 1)}-${ket(d.getDate())}`;
  /** Délben, hogy az óraátállítás ne csúsztassa el a napot */
  const datum = (nap) => {
    const [y, m, d] = String(nap).split('-').map(Number);
    return new Date(y, m - 1, d, 12);
  };
  const eltolt = (nap, n) => { const d = datum(nap); d.setDate(d.getDate() + n); return kulcs(d); };
  /** Hány nap telt el a-tól b-ig (b későbbi: pozitív) */
  const kulonbseg = (a, b) => {
    const [x, y] = [a, b].map((s) => { const [e, h, n] = String(s).split('-').map(Number); return Date.UTC(e, h - 1, n); });
    return Math.round((y - x) / 86400000);
  };
  /** A nap hetének hétfője */
  const hetfo = (nap) => eltolt(nap, -((datum(nap).getDay() + 6) % 7));

  const jok = (u) => u.split('').filter((c) => c === '1').length;

  /* ---------- Rögzítés ---------- */

  /** Egy válasz a téma statisztikájába. A temak objektumot helyben módosítja. */
  function temaRogzit(temak, tema, ok, nap) {
    const s = temak[tema] || { ok: 0, ossz: 0 };
    s.ossz += 1;
    if (ok) s.ok += 1;
    s.u = `${s.u || ''}${ok ? 1 : 0}`.slice(-ABLAK);
    if (nap) s.d = nap;
    temak[tema] = s;
    return s;
  }

  /** jó / db válasz a nap naplójába. A MEGORIZ napnál régebbi napokat törli. */
  function napRogzit(napok, nap, forras, jo, db) {
    if (!db) return napok;
    const n = napok[nap] || (napok[nap] = {});
    const x = Array.isArray(n[forras]) ? n[forras] : [0, 0];
    n[forras] = [x[0] + jo, x[1] + db];
    const hatar = eltolt(nap, -MEGORIZ);
    for (const k of Object.keys(napok)) if (k < hatar) delete napok[k];
    return napok;
  }

  /** A mai nap naplójába ír (a Hub.store-ral). Tárhely nélkül csendben kimarad. */
  function naploz(forras, jo, db) {
    if (typeof Hub === 'undefined' || !db) return;
    const data = Hub.store.get(NAPLO_KEY, {}) || {};
    data.napok = data.napok && typeof data.napok === 'object' ? data.napok : {};
    napRogzit(data.napok, Hub.dayKey(), forras, jo, db);
    Hub.store.set(NAPLO_KEY, data);
  }

  /* ---------- Számítások a naplóból ---------- */

  /** Egy nap összesen: [jó, összes] */
  const napOsszeg = (nap) => Object.values(nap || {})
    .filter(Array.isArray)
    .reduce((a, x) => [a[0] + (x[0] || 0), a[1] + (x[1] || 0)], [0, 0]);

  /** A ma-val végződő db nap, a legrégebbi elöl: [{ nap, jo, db, forrasok }] */
  function napiSor(napok, ma, db = 30) {
    return Array.from({ length: db }, (_, i) => {
      const nap = eltolt(ma, i - db + 1);
      const [jo, ossz] = napOsszeg((napok || {})[nap]);
      return { nap, jo, db: ossz, forrasok: { ...((napok || {})[nap] || {}) } };
    });
  }

  /** Sorozat: hány egymást követő napon gyakoroltál. A mai nap még nem
   *  szakítja meg (este is folytatható), ezért ha ma nincs semmi, a
   *  tegnappal végződő sorozat számít. */
  function sorozat(napok, ma) {
    const aktiv = (k) => napOsszeg((napok || {})[k])[1] > 0;
    let hossz = 0;
    for (let k = aktiv(ma) ? ma : eltolt(ma, -1); aktiv(k); k = eltolt(k, -1)) hossz += 1;
    let leghosszabb = 0;
    let most = 0;
    let elozo = null;
    for (const k of Object.keys(napok || {}).filter(aktiv).sort()) {
      most = elozo && kulonbseg(elozo, k) === 1 ? most + 1 : 1;
      leghosszabb = Math.max(leghosszabb, most);
      elozo = k;
    }
    return { hossz, maIs: aktiv(ma), leghosszabb };
  }

  /** Az utolsó db hét (hétfőtől vasárnapig), a mostani elöl */
  function hetek(napok, ma, db = 6) {
    const elso = hetfo(ma);
    return Array.from({ length: db }, (_, i) => {
      const het = eltolt(elso, -7 * i);
      let jo = 0;
      let ossz = 0;
      let aktivNap = 0;
      for (let n = 0; n < 7; n++) {
        const [j, o] = napOsszeg((napok || {})[eltolt(het, n)]);
        jo += j;
        ossz += o;
        if (o) aktivNap += 1;
      }
      return { het, vege: eltolt(het, 6), napok: aktivNap, jo, db: ossz };
    });
  }

  /** Napok összesen a naplóban: hány napon gyakoroltál, és mióta van napló */
  function osszesites(napok) {
    const aktiv = Object.keys(napok || {}).filter((k) => napOsszeg(napok[k])[1] > 0).sort();
    return { napok: aktiv.length, elso: aktiv[0] || null };
  }

  /* ---------- Témák ---------- */

  /** A legutóbbi válaszok iránya: 'javul' | 'romlik' | 'stabil', vagy null,
   *  ha kevés a válasz. A régebbi és az újabb fele arányát veti össze. */
  function trend(u) {
    if (typeof u !== 'string' || u.length < TREND_MIN) return null;
    const fel = Math.floor(u.length / 2);
    const regi = u.slice(0, u.length - fel);
    const uj = u.slice(-fel);
    const d = jok(uj) / uj.length - jok(regi) / regi.length;
    if (d >= TREND_HATAR - 1e-9) return 'javul';
    if (d <= -TREND_HATAR + 1e-9) return 'romlik';
    return 'stabil';
  }

  /** A téma friss eredménye: a legutóbbi válaszokból, ha vannak, különben
   *  az összesítettből. null: még nincs válasz. */
  function friss(s) {
    if (!s) return null;
    if (typeof s.u === 'string' && s.u.length) return { jo: jok(s.u), n: s.u.length };
    if (s.ossz > 0) return { jo: s.ok || 0, n: s.ossz };
    return null;
  }

  /** Várható pontszám a témánkénti eredményekből.
   *  Témánként a friss arány, a te átlagod felé húzva (SULY válasznyi
   *  súllyal), hogy 2 válaszból ne legyen 0% vagy 100%. A még nem gyakorolt
   *  témák az átlagodat kapják. Egy részen belül a témák egyenlő súllyal
   *  számítanak, mert a próbaverseny is témánként felváltva húz.
   *  reszMax(r): a rész pontszáma. */
  function becsles(temak, reszek, temaLista, reszMax) {
    const sajat = temaLista.map((t) => (temak || {})[t.id]).filter((s) => s && s.ossz > 0);
    const valasz = sajat.reduce((n, s) => n + s.ossz, 0);
    if (valasz < BECSLES_MIN) return { eleg: false, valasz, kell: BECSLES_MIN };
    const atlag = sajat.reduce((n, s) => n + (s.ok || 0), 0) / valasz;
    const p = (s) => { const e = friss(s); return e ? (e.jo + SULY * atlag) / (e.n + SULY) : atlag; };

    const reszSorok = reszek.map((r) => {
      const tl = temaLista.filter((t) => t.resz === r.id);
      const arany = tl.length ? tl.reduce((n, t) => n + p((temak || {})[t.id]), 0) / tl.length : 0;
      const max = reszMax(r);
      return {
        id: r.id, max, pont: arany * max, arany,
        lefedett: tl.filter((t) => ((temak || {})[t.id] || {}).ossz >= LEFEDETT).length,
        temak: tl.length
      };
    });
    const pont = reszSorok.reduce((n, r) => n + r.pont, 0);
    return {
      eleg: true,
      pont: Math.round(pont),
      max: reszSorok.reduce((n, r) => n + r.max, 0),
      atlag,
      valasz,
      lefedett: reszSorok.reduce((n, r) => n + r.lefedett, 0),
      temak: temaLista.length,
      reszek: reszSorok.map((r) => ({ ...r, pont: Math.round(r.pont) }))
    };
  }

  return {
    ABLAK, NAPLO_KEY, MEGORIZ, BECSLES_MIN, LEFEDETT, FORRASOK,
    kulcs, datum, eltolt, kulonbseg, hetfo,
    temaRogzit, napRogzit, naploz,
    napOsszeg, napiSor, sorozat, hetek, osszesites,
    trend, friss, becsles
  };
})();
