'use strict';

/* A két szakma leírása (verseny/szakmak.js): a Versenyfelkészítő és a
 * Statisztika oldal is ebből dolgozik. */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto');

const { VERSENY_SZAKMAK, Haladas } = betolt(
  ['verseny/feladatok.js', 'verseny/generatorok.js', 'kozos/tananyag-kerdesek.js', 'verseny/feladatok-rsz-tipusok.js',
    'verseny/feladatok-korabbi.js', 'verseny/feladatok-rsz.js', 'verseny/szakmak.js', 'kozos/haladas.js'],
  ['VERSENY_SZAKMAK', 'Haladas']
);
const SZ = Object.fromEntries(VERSENY_SZAKMAK.map((sz) => [sz.id, sz]));
const osszMax = (sz) => sz.reszek.reduce((n, r) => n + sz.reszMax(r), 0);

test('két szakma, külön tárolási kulccsal', () => {
  assert.deepEqual([...VERSENY_SZAKMAK.map((sz) => sz.id)], ['rsz', 'infokom']);
  const kulcsok = VERSENY_SZAKMAK.map((sz) => sz.statKey);
  assert.equal(new Set(kulcsok).size, kulcsok.length);
  assert.equal(SZ.infokom.statKey, 'hub-verseny', 'a régi mentések kulcsa nem változhat');
});

test('a részek pontszáma kiadja a teljes feladatsort', () => {
  assert.equal(osszMax(SZ.rsz), 120, 'rendszerüzemeltető: 60 kérdés × 2 pont');
  assert.equal(osszMax(SZ.infokom), 200, 'infokommunikációs: 4 × 50 pont');
});

test('a Statisztika oldal mezői megvannak', () => {
  for (const sz of VERSENY_SZAKMAK) {
    assert.match(sz.datum, /^\d{4}-\d{2}-\d{2}$/, sz.id);
    assert.match(sz.kezdes, /^\d{1,2}:\d{2}$/, sz.id);
    assert.ok(sz.rovid && sz.kod, sz.id);
    const reszIdk = sz.reszek.map((r) => r.id);
    for (const r of sz.reszek) assert.ok(r.rom && r.nev, `${sz.id}/${r.id}`);
    for (const t of sz.temak) assert.ok(reszIdk.includes(t.resz) && t.nev, `${sz.id}/${t.id}`);
  }
});

test('a becslés minden témát hibátlanul tudónak a maximum közelébe, a semmit sem tudónak 0 közelébe ad', () => {
  for (const sz of VERSENY_SZAKMAK) {
    const tud = (ok) => Object.fromEntries(sz.temak.map((t) => [t.id, { ok: ok ? 10 : 0, ossz: 10, u: (ok ? '1' : '0').repeat(10) }]));
    const jo = Haladas.becsles(tud(true), sz.reszek, sz.temak, sz.reszMax);
    const rossz = Haladas.becsles(tud(false), sz.reszek, sz.temak, sz.reszMax);
    assert.equal(jo.max, osszMax(sz));
    assert.equal(jo.pont, osszMax(sz), `${sz.id}: minden hibátlan`);
    assert.equal(rossz.pont, 0, `${sz.id}: minden rossz`);
    assert.equal(jo.lefedett, sz.temak.length);
  }
});
