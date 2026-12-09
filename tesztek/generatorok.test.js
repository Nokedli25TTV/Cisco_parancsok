'use strict';

/* A számolós generátorok ellenőrzése: mindegyiket sokszor lefuttatja, és
 * minden kimenetnél ugyanazokat a szabályokat nézi.
 * Futtatás: node --test tesztek/ */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto');

const { Szamolo } = betolt(['verseny/generatorok.js'], ['Szamolo']);
const FUTAS = 400;

test('a generátorok azonosítója egyedi, és van részük, témájuk, nevük', () => {
  const ids = Szamolo.GENERATOROK.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of Szamolo.GENERATOROK) {
    assert.match(g.id, /^g-[a-z0-9-]+$/);
    assert.ok(['it', 'halo', 'elek', 'tavk'].includes(g.resz), `${g.id}: ismeretlen rész`);
    assert.ok(g.tema.startsWith(`${g.resz}-`), `${g.id}: a téma nem a részhez tartozik`);
    assert.ok(g.nev);
  }
});

for (const g of Szamolo.GENERATOROK) {
  test(`${g.id}: ${FUTAS} futásból mindig négy különböző, értelmes válasz`, () => {
    for (let i = 0; i < FUTAS; i++) {
      const k = g.fn();
      const hol = `${g.id} (${i}. futás): ${k.q}`;
      assert.ok(k.q && k.q.length > 10, `${hol} – üres kérdés`);
      assert.equal(k.a.length, 4, `${hol} – nem 4 válasz: ${JSON.stringify(k.a)}`);
      assert.equal(new Set(k.a).size, 4, `${hol} – ismétlődő válasz: ${JSON.stringify(k.a)}`);
      for (const s of [k.q, k.m, ...k.a]) {
        assert.doesNotMatch(s, /\bNaN\b|Infinity|undefined|\bnull\b|\de[+-]\d/, `${hol} – hibás szám: ${s}`);
      }
      assert.match(k.m, /\*\*[^*]+\*\*/, `${hol} – a megoldásban nincs kiemelt végeredmény`);
      if (k.abra) assert.match(k.abra, /^<svg [^>]*viewBox="0 0 \d+ \d+"[^>]*>[\s\S]*<\/svg>$/, `${hol} – hibás ábra`);
    }
  });
}

test('számformázás: magyar tizedesvessző, ezres tagolás, mínuszjel', () => {
  assert.equal(Szamolo.szam(0.72), '0,72');
  assert.equal(Szamolo.szam(1591.55), '1590');
  assert.equal(Szamolo.szam(49950, 4), '49 950');
  assert.equal(Szamolo.szam(-5), '−5');
  assert.equal(Szamolo.ertek(1591.55, 'Hz', ['', 'k']), '1,59 kHz');
  assert.equal(Szamolo.ertek(0.008, 'A', ['µ', 'm', '']), '8 mA');
  assert.equal(Szamolo.ertek(47e-9, 'F', ['p', 'n', 'µ']), '47 nF');
});
