'use strict';

/* A korábbi versenyek (verseny/feladatok-korabbi.js) és a statisztikájuk
 * (verseny/korabbi.js) ellenőrzése. Futtatás: node --test tesztek/*.test.js */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto.js');

const { KORABBI_EVEK, KORABBI_KERDESEK, RSZ_TEMAK, RSZ_RESZEK, RSZ_KERDESEK, Korabbi } = betolt(
  ['verseny/feladatok.js', 'verseny/generatorok.js', 'kozos/tananyag-kerdesek.js', 'verseny/feladatok-rsz-tipusok.js',
    'verseny/feladatok-korabbi.js', 'verseny/feladatok-rsz.js', 'verseny/korabbi.js'],
  ['KORABBI_EVEK', 'KORABBI_KERDESEK', 'RSZ_TEMAK', 'RSZ_RESZEK', 'RSZ_KERDESEK', 'Korabbi']
);
const TEMA = new Map(RSZ_TEMAK.map((t) => [t.id, t]));

test('minden eredeti előfordulás pontosan egyszer szerepel', () => {
  const lattuk = new Map();
  for (const k of KORABBI_KERDESEK) {
    for (const e of k.el) {
      assert.match(e, /^20\d\d\/(I|II|III|IV)\d+$/, `${k.id}: hibás előfordulás ${e}`);
      assert.ok(!lattuk.has(e), `${e}: ${lattuk.get(e)} és ${k.id} is`);
      lattuk.set(e, k.id);
    }
  }
  const romai = ['I.', 'II.', 'III.', 'IV.'];
  let vart = 0;
  for (const ev of KORABBI_EVEK) {
    ev.reszek.forEach((r, i) => {
      assert.equal(r.rom, romai[i]);
      for (let n = 1; n <= r.db; n += 1) {
        assert.ok(lattuk.has(`${ev.ev}/${r.rom.slice(0, -1)}${n}`), `hiányzik: ${ev.ev}/${r.rom}${n}`);
        vart += 1;
      }
    });
  }
  assert.equal(lattuk.size, vart, 'olyan előfordulás is van, amely nincs a szerkezetben');
  assert.equal(vart, 708);
});

test('minden bejegyzés szerkezete érvényes', () => {
  const idk = KORABBI_KERDESEK.map((k) => k.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő id');
  for (const k of KORABBI_KERDESEK) {
    assert.match(k.id, /^kv-\d{3}[ab]?$/, k.id);
    assert.ok(TEMA.has(k.t), `${k.id}: ismeretlen téma ${k.t}`);
    assert.ok(typeof k.f === 'string' && k.f.trim(), `${k.id}: nincs fogalom`);
    if (k.kep) { assert.ok(k.d, `${k.id}: az ábrás bejegyzésnek leírás kell`); continue; }
    const jo = k.jo || 1;
    assert.ok(typeof k.q === 'string' && k.q.length >= 8, `${k.id}: rövid kérdés`);
    assert.ok(typeof k.m === 'string' && k.m.length > 10, `${k.id}: nincs magyarázat`);
    assert.ok(Array.isArray(k.a) && k.a.length >= 4 && k.a.length <= 5, `${k.id}: 4–5 válasz kell`);
    assert.equal(new Set(k.a).size, k.a.length, `${k.id}: ismétlődő válasz`);
    assert.ok(Number.isInteger(jo) && jo >= 1 && jo < k.a.length, `${k.id}: hibás jo`);
    for (const s of [k.q, k.m, ...k.a]) {
      assert.equal((s.match(/`/g) || []).length % 2, 0, `${k.id}: páratlan \` jel`);
      assert.equal((s.match(/\*\*/g) || []).length % 2, 0, `${k.id}: páratlan ** jel`);
    }
  }
});

test('a gyakorolható bejegyzések bekerülnek a rendszerüzemeltetői bankba', () => {
  const bank = new Set(RSZ_KERDESEK.map((k) => k.id));
  for (const k of KORABBI_KERDESEK) assert.equal(bank.has(k.id), !k.kep, k.id);
});

test('csak a korábbi kérdésekből is kitelik a próbaverseny minden része', () => {
  for (const r of RSZ_RESZEK) {
    const db = KORABBI_KERDESEK.filter((k) => !k.kep && TEMA.get(k.t).resz === r.id).length;
    assert.ok(db >= Math.max(r.db, 20), `${r.id}: csak ${db} korábbi kérdés`);
  }
});

test('az elemzés számai összeadódnak', () => {
  const a = Korabbi.elemzes(KORABBI_KERDESEK, KORABBI_EVEK, RSZ_TEMAK);
  assert.equal(a.osszes, 708);
  assert.equal(a.evek.reduce((n, e) => n + e.db, 0), 708);
  assert.equal(Object.values(a.temaOssz).reduce((n, x) => n + x, 0), 708);
  assert.equal(a.evek[0].ugyanaz, 0, 'az első évben nem lehet korábbi ismétlés');
  for (const e of a.evek) assert.ok(e.ugyanaz <= e.fogalom && e.fogalom <= e.db, `${e.ev}: ellentmondó számok`);
  for (const k of a.ismetlodo) assert.ok(Korabbi.evei(k).length >= 2, k.id);
  assert.equal(a.fogalmak.reduce((n, f) => n + f.db, 0), 708);
});

test('a gyakorló szűrők', () => {
  const mind = Korabbi.valogat(KORABBI_KERDESEK);
  assert.equal(mind.length, KORABBI_KERDESEK.filter((k) => !k.kep).length);
  const ev26 = Korabbi.valogat(KORABBI_KERDESEK, { evek: new Set([2026]) });
  assert.ok(ev26.length > 100 && ev26.every((k) => Korabbi.evei(k).includes(2026)));
  const ism = Korabbi.valogat(KORABBI_KERDESEK, { mod: 'ismetlodo' });
  assert.ok(ism.length > 20 && ism.every((k) => Korabbi.evei(k).length > 1));
  const uj = Korabbi.valogat(KORABBI_KERDESEK, { mod: 'uj' });
  assert.ok(uj.length > 0 && uj.length < mind.length);
  const ospf = Korabbi.valogat(KORABBI_KERDESEK, { f: 'OSPF' });
  assert.ok(ospf.length > 5 && ospf.every((k) => k.f === 'OSPF'));
});
