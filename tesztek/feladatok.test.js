'use strict';

/* A verseny/feladatok.js tartalmának ellenőrzése.
 * Futtatás: node --test tesztek/*.test.js */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto.js');

const { VERSENY_RESZEK, VERSENY_TEMAK, VERSENY_KERDESEK, Szamolo } = betolt(
  ['verseny/feladatok.js', 'verseny/generatorok.js'],
  ['VERSENY_RESZEK', 'VERSENY_TEMAK', 'VERSENY_KERDESEK', 'Szamolo']
);

const RESZ_IDK = VERSENY_RESZEK.map((r) => r.id);
const TEMA = new Map(VERSENY_TEMAK.map((t) => [t.id, t]));
const pont = (k) => k.p || ((k.jo || 1) > 1 ? 4 : 2);

/* Egy szimulált feladatsor részenként: 5 négypontos + 15 kétpontos kérdés
 * (ugyanaz, mint a valódi írásbelin). A kétpontosak egy része generált. */
const NEGYPONTOS = 5;
const KETPONTOS = 15;

test('a négy rész a valódi írásbeli felépítését követi', () => {
  assert.deepEqual([...RESZ_IDK], ['it', 'halo', 'elek', 'tavk']);
  for (const r of VERSENY_RESZEK) {
    assert.equal(r.perc, 30, r.id);
    assert.ok(r.nev && r.rom, r.id);
  }
});

test('a témák egyediek, és létező részhez tartoznak', () => {
  const idk = VERSENY_TEMAK.map((t) => t.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő téma id');
  for (const t of VERSENY_TEMAK) {
    assert.ok(RESZ_IDK.includes(t.resz), `${t.id}: ismeretlen rész`);
    assert.ok(t.id.startsWith(`${t.resz}-`), `${t.id}: az id a rész nevével kezdődjön`);
    assert.ok(t.nev, `${t.id}: nincs név`);
  }
});

test('minden téma kap kérdést (statikusat vagy generáltat)', () => {
  const hasznalt = new Set([
    ...VERSENY_KERDESEK.map((k) => k.t),
    ...Szamolo.GENERATOROK.map((g) => g.tema)
  ]);
  for (const t of VERSENY_TEMAK) assert.ok(hasznalt.has(t.id), `${t.id}: üres téma`);
});

test('a generátorok létező témához tartoznak', () => {
  for (const g of Szamolo.GENERATOROK) {
    const t = TEMA.get(g.tema);
    assert.ok(t, `${g.id}: ismeretlen téma ${g.tema}`);
    assert.equal(t.resz, g.resz, `${g.id}: a téma más részhez tartozik`);
  }
});

test('a kérdések id-je egyedi és formailag helyes', () => {
  const idk = VERSENY_KERDESEK.map((k) => k.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő kérdés id');
  for (const k of VERSENY_KERDESEK) {
    assert.match(k.id, /^[a-z]+-\d{3}$/, k.id);
    const t = TEMA.get(k.t);
    assert.ok(t, `${k.id}: ismeretlen téma ${k.t}`);
    assert.ok(k.id.startsWith(`${t.resz}-`), `${k.id}: más részhez tartozó id-előtag`);
  }
});

test('minden kérdés szerkezete érvényes', () => {
  for (const k of VERSENY_KERDESEK) {
    const jo = k.jo || 1;
    assert.ok(typeof k.q === 'string' && k.q.length > 10, `${k.id}: rövid kérdés`);
    assert.ok(typeof k.m === 'string' && k.m.length > 10, `${k.id}: nincs magyarázat`);
    assert.ok(Array.isArray(k.a) && k.a.length >= 3, `${k.id}: kevés válasz`);
    assert.equal(new Set(k.a).size, k.a.length, `${k.id}: ismétlődő válasz`);
    for (const v of k.a) assert.ok(typeof v === 'string' && v.trim(), `${k.id}: üres válasz`);
    assert.ok(Number.isInteger(jo) && jo >= 1 && jo < k.a.length, `${k.id}: hibás jo`);
    assert.ok([2, 4].includes(pont(k)), `${k.id}: a pont 2 vagy 4 legyen`);
    assert.equal(pont(k) % jo, 0, `${k.id}: a pont legyen osztható a helyes válaszok számával`);
    if (k.tabla) {
      assert.ok(Array.isArray(k.tabla.fej) && k.tabla.fej.length >= 2, `${k.id}: tábla fejléc`);
      for (const sor of k.tabla.sorok) assert.equal(sor.length, k.tabla.fej.length, `${k.id}: tábla sor`);
    }
  }
});

test('a szövegekben nincs lezáratlan jelölés', () => {
  for (const k of VERSENY_KERDESEK) {
    for (const s of [k.q, k.m, ...k.a]) {
      assert.equal((s.match(/`/g) || []).length % 2, 0, `${k.id}: páratlan \` jel: ${s}`);
      assert.equal((s.match(/\*\*/g) || []).length % 2, 0, `${k.id}: páratlan ** jel: ${s}`);
    }
  }
});

test('minden részből összeáll egy teljes feladatsor', () => {
  for (const r of RESZ_IDK) {
    const sajat = VERSENY_KERDESEK.filter((k) => TEMA.get(k.t).resz === r);
    const negy = sajat.filter((k) => pont(k) === 4).length;
    const ket = sajat.filter((k) => pont(k) === 2).length;
    const gen = Szamolo.GENERATOROK.filter((g) => g.resz === r).length;
    assert.ok(negy >= NEGYPONTOS, `${r}: csak ${negy} négypontos kérdés van`);
    /* a statikus kétpontosak a generáltak nélkül is kiadják a sort */
    assert.ok(ket >= KETPONTOS, `${r}: csak ${ket} kétpontos kérdés van`);
    assert.ok(gen >= 1, `${r}: nincs számolós feladat`);
  }
});
