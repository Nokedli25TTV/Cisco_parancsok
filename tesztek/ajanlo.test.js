'use strict';

/* A Verseny ajánlója (verseny/ajanlo.js): témastatisztika a legutóbbi
 * válaszokkal, hibalista, gyenge és érintetlen témák. */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto');

const { Ajanlo } = betolt(['kozos/haladas.js', 'verseny/ajanlo.js'], ['Ajanlo']);

const NAP = '2026-12-10';
const eredmenyek = (tema, minta, id) => minta.split('').map((c) => ({ tema, ok: c === '1', id }));

test('a témastatisztika összesít, és a legutóbbi válaszokat is megőrzi', () => {
  const data = {};
  Ajanlo.rogzit(data, eredmenyek('halo-cim', '0011'), NAP);
  assert.deepEqual({ ...data.temak['halo-cim'] }, { ok: 2, ossz: 4, u: '0011', d: NAP });

  Ajanlo.rogzit(data, eredmenyek('halo-cim', '1'.repeat(Ajanlo.ABLAK)), NAP);
  const s = data.temak['halo-cim'];
  assert.equal(s.ossz, 4 + Ajanlo.ABLAK);
  assert.equal(s.u.length, Ajanlo.ABLAK, 'csak a legutóbbi ABLAK választ tartja meg');
  assert.equal(s.u, '1'.repeat(Ajanlo.ABLAK));
});

test('a régi (legutóbbi válaszok nélküli) statisztika folytatható', () => {
  const data = { temak: { 'nos-linux': { ok: 5, ossz: 9 } } };
  Ajanlo.rogzit(data, [{ tema: 'nos-linux', ok: true }], NAP);
  assert.deepEqual({ ...data.temak['nos-linux'] }, { ok: 6, ossz: 10, u: '1', d: NAP });
});

test('az elrontott kérdés a hibalistára kerül, két egymás utáni jó után lekerül', () => {
  assert.equal(Ajanlo.MEGTANULT, 2, 'a felület szövege „kétszer egymás után”-t ír');
  const data = {};
  assert.equal(Ajanlo.rogzit(data, [{ tema: 't', ok: false, id: 'k-1' }], '2026-12-01'), 0);
  assert.deepEqual({ ...data.hibak['k-1'] }, { n: 1, jo: 0, d: '2026-12-01' });

  Ajanlo.rogzit(data, [{ tema: 't', ok: true, id: 'k-1' }], NAP);
  assert.equal(data.hibak['k-1'].jo, 1);
  Ajanlo.rogzit(data, [{ tema: 't', ok: false, id: 'k-1' }], NAP);
  assert.deepEqual({ ...data.hibak['k-1'] }, { n: 2, jo: 0, d: NAP }, 'újabb hiba: a sorozat elölről kezdődik');

  assert.equal(Ajanlo.rogzit(data, [{ tema: 't', ok: true, id: 'k-1' }], NAP), 0);
  assert.equal(Ajanlo.rogzit(data, [{ tema: 't', ok: true, id: 'k-1' }], NAP), 1);
  assert.equal(data.hibak['k-1'], undefined);
});

test('a jó válasz nem kerül a hibalistára, a számolós feladat (id nélkül) sem', () => {
  const data = {};
  Ajanlo.rogzit(data, [{ tema: 't', ok: true, id: 'k-1' }, { tema: 'alap-szam', ok: false, id: null }], NAP);
  assert.deepEqual(Object.keys(data.hibak), []);
  assert.equal(data.temak['alap-szam'].ossz, 1, 'a témastatisztikába a számolós is beszámít');
});

test('egy próbaverseny eredményei egyszerre rögzíthetők', () => {
  const data = {};
  const le = Ajanlo.rogzit(data, [
    { tema: 'a', ok: false, id: 'x' }, { tema: 'a', ok: true, id: 'y' }, { tema: 'b', ok: false, id: 'z' }
  ], NAP);
  assert.equal(le, 0);
  assert.deepEqual(Object.keys(data.hibak).sort(), ['x', 'z']);
  assert.deepEqual({ ...data.temak.a }, { ok: 1, ossz: 2, u: '01', d: NAP });
});

test('a téma eredménye a legutóbbi válaszokból számol, ha van elég', () => {
  assert.equal(Ajanlo.eredmeny(undefined), null);
  assert.equal(Ajanlo.eredmeny({ ok: 1, ossz: 2, u: '01' }), null, 'kevés adat');
  assert.deepEqual({ ...Ajanlo.eredmeny({ ok: 3, ossz: 20, u: '1101' }) }, { jo: 3, n: 4 });
  assert.deepEqual({ ...Ajanlo.eredmeny({ ok: 3, ossz: 9 }) }, { jo: 3, n: 9 }, 'régi adat: az összesített');
  assert.deepEqual({ ...Ajanlo.eredmeny({ ok: 3, ossz: 9, u: '11' }) }, { jo: 3, n: 9 }, 'kevés friss adat: az összesített');
});

test('gyenge témák: csak a határ alattiak, a legrosszabb elöl, legfeljebb db darab', () => {
  const temak = {
    a: { ok: 9, ossz: 10, u: '1111111110' },   // 90%: nem gyenge
    b: { ok: 1, ossz: 4, u: '0100' },          // 25%
    c: { ok: 0, ossz: 3, u: '000' },           // 0%, de csak 3 válasz
    d: { ok: 0, ossz: 10, u: '0000000000' },   // 0%, 10 válasz: biztosabban rossz
    e: { ok: 1, ossz: 2, u: '10' },            // kevés adat
    f: { ok: 7, ossz: 10, u: '1110110110' }    // 70%
  };
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const gy = Ajanlo.gyengeTemak(temak, ids, 3);
  assert.deepEqual(gy.map((x) => x.id), ['d', 'c', 'b']);
  assert.deepEqual({ ...gy[0] }, { id: 'd', jo: 0, n: 10, szazalek: 0 });
  assert.deepEqual(Ajanlo.gyengeTemak(temak, ids, 10).map((x) => x.id), ['d', 'c', 'b', 'f']);
  assert.deepEqual(Ajanlo.gyengeTemak({}, ids), []);
  assert.deepEqual(Ajanlo.gyengeTemak(undefined, ids), []);
});

test('a javuló téma kikerül a gyengék közül, akkor is, ha összesítve még rossz', () => {
  const data = { temak: { x: { ok: 2, ossz: 20 } } };
  assert.equal(Ajanlo.gyengeTemak(data.temak, ['x']).length, 1);
  Ajanlo.rogzit(data, eredmenyek('x', '11111111'), NAP);
  assert.equal(Ajanlo.gyengeTemak(data.temak, ['x']).length, 0);
});

test('érintetlen témák: amelyekben még nincs válasz, a megadott sorrendben', () => {
  assert.deepEqual(Ajanlo.erintetlen({ b: { ok: 0, ossz: 1 }, c: { ok: 0, ossz: 0 } }, ['a', 'b', 'c']), ['a', 'c']);
  assert.deepEqual(Ajanlo.erintetlen(undefined, ['a']), ['a']);
});

test('a hibalista a többször elrontottat és a régebbit adja elöl, a törölt kérdést kihagyja', () => {
  const hibak = {
    uj: { n: 1, jo: 0, d: '2026-12-09' },
    regi: { n: 1, jo: 1, d: '2026-12-01' },
    sokszor: { n: 3, jo: 0, d: '2026-12-09' },
    torolt: { n: 5, jo: 0, d: '2026-11-01' }
  };
  assert.deepEqual(Ajanlo.hibaLista(hibak, (id) => id !== 'torolt'), ['sokszor', 'regi', 'uj']);
  assert.deepEqual(Ajanlo.hibaLista(undefined), []);
});

test('a rendszerüzemeltető minden kérdése hibalistára vehető: egyedi az id-je', () => {
  const V = betolt(
    ['verseny/feladatok.js', 'verseny/generatorok.js', 'kozos/tananyag-kerdesek.js', 'verseny/feladatok-rsz-tipusok.js', 'verseny/feladatok-korabbi.js', 'verseny/feladatok-rsz.js'],
    ['RSZ_KERDESEK', 'RSZ_GENERATOROK', 'VERSENY_KERDESEK']
  );
  for (const lista of [V.RSZ_KERDESEK, V.VERSENY_KERDESEK]) {
    const idk = lista.map((k) => k.id);
    assert.ok(idk.every(Boolean), 'van id nélküli kérdés');
    assert.equal(new Set(idk).size, idk.length, 'ismétlődő kérdés-id');
  }
  const genIdk = new Set(V.RSZ_GENERATOROK.map((g) => g.id));
  assert.ok(V.RSZ_KERDESEK.every((k) => !genIdk.has(k.id)), 'kérdés és generátor ugyanazzal az id-vel');
});
