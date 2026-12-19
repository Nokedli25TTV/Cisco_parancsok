'use strict';

/* A verseny/feladatok-rsz.js (rendszerüzemeltető) tartalmának ellenőrzése.
 * Futtatás: node --test tesztek/*.test.js */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto.js');

const {
  RSZ_RESZEK, RSZ_TEMAK, RSZ_SAJAT, RSZ_KERDESEK, RSZ_GENERATOROK,
  RSZ_ATVETEL, RSZ_KIHAGY, RSZ_EGYENKENT, RSZ_GEN_ATVETEL,
  VERSENY_TEMAK, VERSENY_KERDESEK, Szamolo
} = betolt(
  ['verseny/feladatok.js', 'verseny/generatorok.js', 'kozos/tananyag-kerdesek.js', 'verseny/feladatok-rsz-tipusok.js', 'verseny/feladatok-korabbi.js', 'verseny/feladatok-rsz.js'],
  ['RSZ_RESZEK', 'RSZ_TEMAK', 'RSZ_SAJAT', 'RSZ_KERDESEK', 'RSZ_GENERATOROK',
    'RSZ_ATVETEL', 'RSZ_KIHAGY', 'RSZ_EGYENKENT', 'RSZ_GEN_ATVETEL',
    'VERSENY_TEMAK', 'VERSENY_KERDESEK', 'Szamolo']
);

const RESZ_IDK = RSZ_RESZEK.map((r) => r.id);
const TEMA = new Map(RSZ_TEMAK.map((t) => [t.id, t]));
const RESZ_KERDES = 20;   // egy rész külön írva

test('a négy rész a 2025–2026-os arányokat követi: 60 kérdés, 120 pont', () => {
  assert.deepEqual([...RESZ_IDK], ['alap', 'halo', 'nos', 'felho']);
  assert.deepEqual([...RSZ_RESZEK.map((r) => r.db)], [16, 24, 12, 8]);
  for (const r of RSZ_RESZEK) assert.ok(r.nev && r.rom, r.id);
});

test('a témák egyediek, és létező részhez tartoznak', () => {
  const idk = RSZ_TEMAK.map((t) => t.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő téma id');
  for (const t of RSZ_TEMAK) {
    assert.ok(RESZ_IDK.includes(t.resz), `${t.id}: ismeretlen rész`);
    assert.ok(t.id.startsWith(`${t.resz}-`), `${t.id}: az id a rész nevével kezdődjön`);
  }
});

test('az átvétel létező témákból létező témákba visz', () => {
  const regi = new Set(VERSENY_TEMAK.map((t) => t.id));
  for (const [honnan, hova] of Object.entries(RSZ_ATVETEL)) {
    assert.ok(regi.has(honnan), `ismeretlen régi téma: ${honnan}`);
    assert.ok(TEMA.has(hova), `ismeretlen új téma: ${hova}`);
  }
  const regiKerdes = new Set(VERSENY_KERDESEK.map((k) => k.id));
  for (const id of RSZ_KIHAGY) assert.ok(regiKerdes.has(id), `kihagyott, de nem létező kérdés: ${id}`);
  for (const [id, hova] of Object.entries(RSZ_EGYENKENT)) {
    assert.ok(regiKerdes.has(id), `egyenként átvett, de nem létező kérdés: ${id}`);
    assert.ok(TEMA.has(hova), `${id}: ismeretlen új téma ${hova}`);
  }
  const genIdk = new Set(Szamolo.GENERATOROK.map((g) => g.id));
  for (const [id, hova] of Object.entries(RSZ_GEN_ATVETEL)) {
    assert.ok(genIdk.has(id), `ismeretlen generátor: ${id}`);
    assert.ok(TEMA.has(hova), `${id}: ismeretlen új téma ${hova}`);
  }
});

test('az összeállított bankban minden kérdés id-je egyedi, és új témára mutat', () => {
  const idk = RSZ_KERDESEK.map((k) => k.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő kérdés id');
  for (const k of RSZ_KERDESEK) assert.ok(TEMA.has(k.t), `${k.id}: ismeretlen téma ${k.t}`);
  assert.ok(!idk.includes('it-062'), 'a kihagyott kérdés bekerült');
  assert.equal(RSZ_GENERATOROK.length, Object.keys(RSZ_GEN_ATVETEL).length);
  for (const g of RSZ_GENERATOROK) {
    assert.equal(TEMA.get(g.tema).resz, g.resz, `${g.id}: a téma más részhez tartozik`);
    const f = g.fn();
    assert.ok(f.q && f.a.length >= 3, `${g.id}: hibás generált feladat`);
  }
});

test('a saját kérdések id-je a részük nevével kezdődik, és nem ütközik a régi bankkal', () => {
  const regi = new Set(VERSENY_KERDESEK.map((k) => k.id));
  for (const k of RSZ_SAJAT) {
    assert.match(k.id, /^[a-z]+-\d{3}$/, k.id);
    assert.ok(k.id.startsWith(`${TEMA.get(k.t).resz}-`), `${k.id}: más részhez tartozó id-előtag`);
    assert.ok(!regi.has(k.id), `${k.id}: ütközik a régi bank egy kérdésével`);
  }
});

test('minden saját kérdés szerkezete érvényes', () => {
  for (const k of RSZ_SAJAT) {
    const jo = k.jo || 1;
    assert.ok(typeof k.q === 'string' && k.q.length > 10, `${k.id}: rövid kérdés`);
    assert.ok(typeof k.m === 'string' && k.m.length > 10, `${k.id}: nincs magyarázat`);
    assert.ok(Array.isArray(k.a) && k.a.length === 4, `${k.id}: négy válasz kell`);
    assert.equal(new Set(k.a).size, k.a.length, `${k.id}: ismétlődő válasz`);
    for (const v of k.a) assert.ok(typeof v === 'string' && v.trim(), `${k.id}: üres válasz`);
    assert.ok(Number.isInteger(jo) && jo >= 1 && jo < k.a.length, `${k.id}: hibás jo`);
    assert.equal(k.p, undefined, `${k.id}: itt minden kérdés 2 pontos, p nem kell`);
    for (const s of [k.q, k.m, ...k.a]) {
      assert.equal((s.match(/`/g) || []).length % 2, 0, `${k.id}: páratlan \` jel: ${s}`);
      assert.equal((s.match(/\*\*/g) || []).length % 2, 0, `${k.id}: páratlan ** jel: ${s}`);
    }
  }
});

test('minden téma kap kérdést', () => {
  const hasznalt = new Set([...RSZ_KERDESEK.map((k) => k.t), ...RSZ_GENERATOROK.map((g) => g.tema)]);
  for (const t of RSZ_TEMAK) assert.ok(hasznalt.has(t.id), `${t.id}: üres téma`);
});

test('minden témában legalább 12 statikus kérdés van, hogy a témagyakorlás ne ismétlődjön hamar', () => {
  for (const t of RSZ_TEMAK) {
    const db = RSZ_KERDESEK.filter((k) => k.t === t.id).length;
    assert.ok(db >= 12, `${t.id}: csak ${db} kérdés`);
  }
});

test('minden részből kitelik a teljes próba és a külön írt rész is', () => {
  for (const r of RSZ_RESZEK) {
    const db = RSZ_KERDESEK.filter((k) => TEMA.get(k.t).resz === r.id).length;
    assert.ok(db >= Math.max(r.db, RESZ_KERDES), `${r.id}: csak ${db} statikus kérdés van`);
  }
});
