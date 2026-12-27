'use strict';

/* Telepíthető alkalmazás és net nélküli működés: a service worker listája
 * (sw.js) minden fájlt tartalmaz-e, amelyet a lapok betöltenek, és egyik lap
 * sem függ-e külső szervertől. Ami innen kimarad, az net nélkül hiányzik. */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { GYOKER } = require('./betolto');

const olvas = (f) => fs.readFileSync(path.join(GYOKER, f), 'utf8');

const FAJLOK = (() => {
  const ctx = vm.createContext({ self: { addEventListener() {}, registration: { scope: 'https://pelda.hu/oldal/' } }, URL });
  vm.runInContext(`${olvas('sw.js')}\n;globalThis.__ki = FAJLOK;`, ctx);
  return [...ctx.__ki];
})();

/* Minden lap: a gyökér és az első szintű mappák index.html-je */
const LAPOK = ['index.html', ...fs.readdirSync(GYOKER, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(GYOKER, d.name, 'index.html')))
  .map((d) => `${d.name}/index.html`)];

/** Egy fájlból hivatkozott cím → a gyökérhez képesti út */
const ut = (honnan, cim) => path.posix.normalize(path.posix.join(path.posix.dirname(honnan), cim));

/** A lap által betöltött fájlok (stílus, szkript, manifest, ikon) */
const betoltottek = (lap) => [...olvas(lap).matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)="([^"]+)"/g)]
  .map((m) => m[1]).filter((c) => !c.startsWith('data:'));

test('a lista minden eleme létező fájl, ismétlés nélkül', () => {
  assert.equal(new Set(FAJLOK).size, FAJLOK.length, 'ismétlődő elem');
  FAJLOK.forEach((f) => {
    const fajl = f.endsWith('/') ? `${f}index.html` : f;
    assert.ok(fs.existsSync(path.join(GYOKER, fajl)), `nincs ilyen fájl: ${f}`);
  });
});

test('minden lap a listán van', () => {
  assert.ok(LAPOK.length >= 7);
  LAPOK.forEach((lap) => {
    const cim = lap === 'index.html' ? './' : lap.replace(/index\.html$/, '');
    assert.ok(FAJLOK.includes(cim), `hiányzik a sw.js listájáról: ${cim}`);
  });
});

test('minden betöltött fájl helyi, és a listán van', () => {
  LAPOK.forEach((lap) => betoltottek(lap).forEach((cim) => {
    assert.ok(!/^(https?:)?\/\//.test(cim), `${lap}: külső forrás, net nélkül nem töltődik be: ${cim}`);
    assert.ok(FAJLOK.includes(ut(lap, cim)), `${lap}: hiányzik a sw.js listájáról: ${ut(lap, cim)}`);
  }));
});

test('a stíluslapok által betöltött fájlok is a listán vannak', () => {
  FAJLOK.filter((f) => f.endsWith('.css')).forEach((css) => {
    const kod = olvas(css);
    assert.ok(!/@import/.test(kod), `${css}: @import helyett <link> kell, azt ellenőrzi a teszt`);
    [...kod.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]).filter((c) => !/^(data:|#)/.test(c))
      .forEach((cim) => assert.ok(FAJLOK.includes(ut(css, cim)), `${css}: hiányzik a sw.js listájáról: ${cim}`));
  });
});

test('minden lap telepíthető: manifest, ikon és pwa.js', () => {
  LAPOK.forEach((lap) => {
    const fajlok = betoltottek(lap).map((c) => ut(lap, c));
    ['manifest.webmanifest', 'kozos/ikonok/apple-touch-icon.png', 'kozos/pwa.js']
      .forEach((f) => assert.ok(fajlok.includes(f), `${lap}: nem tölti be: ${f}`));
  });
});

test('a manifest ikonjai és gyorsindítói léteznek, a méretek egyeznek', () => {
  const m = JSON.parse(olvas('manifest.webmanifest'));
  m.icons.forEach((i) => {
    assert.ok(FAJLOK.includes(i.src), `hiányzik a sw.js listájáról: ${i.src}`);
    const png = fs.readFileSync(path.join(GYOKER, i.src));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes, i.src);
  });
  ['192x192', '512x512'].forEach((s) => assert.ok(m.icons.some((i) => i.sizes === s && !i.purpose), s));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  m.shortcuts.forEach((s) => assert.ok(FAJLOK.includes(s.url), s.url));
});
