'use strict';

/* A közös haladás-modul (kozos/haladas.js): témastatisztika, napi napló,
 * sorozat, heti összesítés, trend és a felkészültség becslése. A Statisztika
 * oldal ezekből számol, ezért itt rögzítjük, hogy pontosan mit jelentenek. */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto');

const { Haladas: H } = betolt(['kozos/haladas.js'], ['Haladas']);

/* A tesztek egy rögzített „ma”-hoz viszonyítanak: 2026. december 10., csütörtök */
const MA = '2026-12-10';
/** Napló a megadott napokkal: { nap: [jó, összes] } → { nap: { forrás: [jó, összes] } } */
const naplo = (napok, forras = 'gy-kviz') => Object.fromEntries(
  Object.entries(napok).map(([nap, x]) => [nap, { [forras]: x }])
);

test('dátumok: eltolás, különbség és a hét hétfője', () => {
  assert.equal(H.eltolt(MA, 1), '2026-12-11');
  assert.equal(H.eltolt('2026-12-31', 1), '2027-01-01');
  assert.equal(H.eltolt('2027-03-01', -1), '2027-02-28');
  assert.equal(H.kulonbseg(MA, '2027-01-18'), 39, 'ennyi nap van az előválogatóig');
  assert.equal(H.kulonbseg('2027-01-18', MA), -39);
  assert.equal(H.kulonbseg('2027-03-27', '2027-03-29'), 2, 'az óraátállítás nem számít');
  assert.equal(H.hetfo(MA), '2026-12-07');
  assert.equal(H.hetfo('2026-12-07'), '2026-12-07', 'hétfőn önmaga');
  assert.equal(H.hetfo('2026-12-13'), '2026-12-07', 'vasárnap az előző hétfő');
  assert.equal(H.kulcs(H.datum(MA)), MA);
});

test('témastatisztika: összesít, a legutóbbi ABLAK választ és a napot is megőrzi', () => {
  const temak = {};
  H.temaRogzit(temak, 't', true, '2026-12-01');
  H.temaRogzit(temak, 't', false, MA);
  assert.deepEqual({ ...temak.t }, { ok: 1, ossz: 2, u: '10', d: MA });

  for (let i = 0; i < H.ABLAK; i++) H.temaRogzit(temak, 't', true, MA);
  assert.equal(temak.t.ossz, 2 + H.ABLAK);
  assert.equal(temak.t.u, '1'.repeat(H.ABLAK), 'csak a legutóbbi ABLAK válasz marad');

  const regi = { r: { ok: 3, ossz: 5 } };
  H.temaRogzit(regi, 'r', true);
  assert.deepEqual({ ...regi.r }, { ok: 4, ossz: 6, u: '1' }, 'nap nélkül nem ír dátumot');
});

test('napi napló: forrásonként összead, és a MEGORIZ napnál régebbit törli', () => {
  const napok = {};
  H.napRogzit(napok, MA, 'gy-kviz', 3, 4);
  H.napRogzit(napok, MA, 'gy-kviz', 1, 1);
  H.napRogzit(napok, MA, 'vz-rsz', 0, 2);
  H.napRogzit(napok, MA, 'vz-rsz', 0, 0);
  assert.deepEqual([...napok[MA]['gy-kviz']], [4, 5]);
  assert.deepEqual([...napok[MA]['vz-rsz']], [0, 2]);
  assert.deepEqual([...H.napOsszeg(napok[MA])], [4, 7]);

  napok[H.eltolt(MA, -H.MEGORIZ - 1)] = { 'gy-kviz': [1, 1] };
  napok[H.eltolt(MA, -H.MEGORIZ)] = { 'gy-kviz': [1, 1] };
  H.napRogzit(napok, MA, 'gy-kviz', 1, 1);
  assert.deepEqual(Object.keys(napok).sort(), [H.eltolt(MA, -H.MEGORIZ), MA]);
});

test('napló: a hibás bejegyzéseket kihagyja', () => {
  assert.deepEqual([...H.napOsszeg({ 'gy-kviz': [2, 3], rossz: 'x', ures: null })], [2, 3]);
  assert.deepEqual([...H.napOsszeg(undefined)], [0, 0]);
});

test('napi sor: a mával végződik, a legrégebbi elöl, a kihagyott nap 0', () => {
  const sor = H.napiSor(naplo({ [MA]: [2, 3], '2026-12-08': [1, 1] }), MA, 5);
  assert.deepEqual(sor.map((x) => x.nap), ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', MA]);
  assert.deepEqual(sor.map((x) => x.db), [0, 0, 1, 0, 3]);
  assert.deepEqual(sor.map((x) => x.jo), [0, 0, 1, 0, 2]);
  assert.equal(H.napiSor({}, MA).length, 30);
});

test('sorozat: a mai nap még nem szakítja meg; a leghosszabbat is számolja', () => {
  const tegnapig = naplo({ '2026-12-07': [1, 1], '2026-12-08': [1, 1], '2026-12-09': [1, 1] });
  assert.deepEqual({ ...H.sorozat(tegnapig, MA) }, { hossz: 3, maIs: false, leghosszabb: 3 });

  const maIs = naplo({ '2026-12-09': [1, 1], [MA]: [0, 2] });
  assert.deepEqual({ ...H.sorozat(maIs, MA) }, { hossz: 2, maIs: true, leghosszabb: 2 });

  const megszakadt = naplo({
    '2026-11-20': [1, 1], '2026-11-21': [1, 1], '2026-11-22': [1, 1], '2026-11-23': [1, 1],
    '2026-12-08': [1, 1]
  });
  assert.deepEqual({ ...H.sorozat(megszakadt, MA) }, { hossz: 0, maIs: false, leghosszabb: 4 },
    'tegnapelőtt után kimaradt egy nap: a sorozat 0');

  assert.deepEqual({ ...H.sorozat({}, MA) }, { hossz: 0, maIs: false, leghosszabb: 0 });
  const honapvege = naplo({ '2026-11-30': [1, 1], '2026-12-01': [1, 1] });
  assert.equal(H.sorozat(honapvege, '2026-12-01').leghosszabb, 2, 'hónapváltáson átível');
});

test('hetek: hétfőtől vasárnapig, a mostani elöl', () => {
  const napok = naplo({
    '2026-12-07': [2, 4], [MA]: [1, 1], '2026-12-13': [0, 5], // ez a hét
    '2026-12-06': [3, 3], // előző vasárnap
    '2026-11-30': [1, 2]  // előző hétfő
  });
  const [ez, elozo, harmadik] = H.hetek(napok, MA, 3);
  assert.deepEqual({ ...ez }, { het: '2026-12-07', vege: '2026-12-13', napok: 3, jo: 3, db: 10 });
  assert.deepEqual({ ...elozo }, { het: '2026-11-30', vege: '2026-12-06', napok: 2, jo: 4, db: 5 });
  assert.equal(harmadik.het, '2026-11-23');
  assert.equal(harmadik.db, 0);
  assert.equal(H.hetek({}, MA).length, 6);
});

test('összesítés: aktív napok száma és az első nap', () => {
  const napok = { ...naplo({ '2026-12-03': [1, 2], [MA]: [0, 1] }), '2026-12-01': { 'gy-kviz': [0, 0] } };
  assert.deepEqual({ ...H.osszesites(napok) }, { napok: 2, elso: '2026-12-03' });
  assert.deepEqual({ ...H.osszesites({}) }, { napok: 0, elso: null });
});

test('trend: kevés válasznál nincs; a régebbi és az újabb felét veti össze', () => {
  assert.equal(H.trend(undefined), null);
  assert.equal(H.trend('10101'), null, '6 válasz alatt nincs trend');
  assert.equal(H.trend('000111'), 'javul');
  assert.equal(H.trend('111000'), 'romlik');
  assert.equal(H.trend('101101'), 'stabil');
  assert.equal(H.trend('0000011111'), 'javul');
  assert.equal(H.trend('1100111100'), 'stabil', '3/5 → 3/5');
  assert.equal(H.trend('0010010101'), 'javul', '1/5 → 3/5: pont a határon (+0,4)');
  assert.equal(H.trend('1101110100'), 'romlik', '4/5 → 2/5: pont a határon (−0,4)');
  assert.equal(H.trend('0011001110'), 'stabil', '2/5 → 3/5: +0,2');
});

test('friss eredmény: a legutóbbi válaszokból, különben az összesítettből', () => {
  assert.deepEqual({ ...H.friss({ ok: 1, ossz: 20, u: '1101' }) }, { jo: 3, n: 4 });
  assert.deepEqual({ ...H.friss({ ok: 7, ossz: 9 }) }, { jo: 7, n: 9 });
  assert.equal(H.friss({ ok: 0, ossz: 0 }), null);
  assert.equal(H.friss(undefined), null);
});

test('becslés: kevés válasznál nem becsül', () => {
  const temaLista = [{ id: 'a', resz: 'r1' }];
  const b = H.becsles({ a: { ok: 10, ossz: 19 } }, [{ id: 'r1' }], temaLista, () => 10);
  assert.deepEqual({ ...b }, { eleg: false, valasz: 19, kell: H.BECSLES_MIN });
  assert.equal(H.becsles(undefined, [{ id: 'r1' }], temaLista, () => 10).valasz, 0);
});

test('becslés: részenként a témák átlaga, a gyakorolatlan téma az átlagot kapja', () => {
  const reszek = [{ id: 'r1' }, { id: 'r2' }];
  const temaLista = [
    { id: 'a', resz: 'r1' }, { id: 'b', resz: 'r1' },
    { id: 'c', resz: 'r2' }, { id: 'd', resz: 'r2' }
  ];
  const temak = {
    a: { ok: 10, ossz: 10, u: '1111111111' },
    b: { ok: 0, ossz: 10, u: '0000000000' },
    c: { ok: 2, ossz: 2, u: '11' }
  };
  const b = H.becsles(temak, reszek, temaLista, () => 60);
  const atlag = 12 / 22;
  assert.equal(b.eleg, true);
  assert.equal(b.valasz, 22);
  assert.ok(Math.abs(b.atlag - atlag) < 1e-12);
  assert.equal(b.max, 120);
  assert.equal(b.temak, 4);
  assert.equal(b.lefedett, 2, 'a 2 válaszos téma még nem gyakorolt');

  const p = (jo, n) => (jo + 2 * atlag) / (n + 2);
  const r1 = (p(10, 10) + p(0, 10)) / 2;
  const r2 = (p(2, 2) + atlag) / 2;
  assert.ok(Math.abs(b.reszek[0].arany - r1) < 1e-12);
  assert.ok(Math.abs(b.reszek[1].arany - r2) < 1e-12);
  assert.equal(b.reszek[0].pont, Math.round(r1 * 60));
  assert.equal(b.reszek[1].pont, Math.round(r2 * 60));
  assert.equal(b.pont, Math.round(r1 * 60 + r2 * 60));
  assert.deepEqual(b.reszek.map((r) => r.lefedett), [2, 0]);
  assert.ok(b.reszek.every((r) => r.arany > 0 && r.arany < 1), 'kevés válaszból sem lesz 0% vagy 100%');
});

test('naploz: tárhely (Hub) nélkül csendben kimarad', () => {
  assert.doesNotThrow(() => H.naploz('gy-kviz', 1, 1));
});
