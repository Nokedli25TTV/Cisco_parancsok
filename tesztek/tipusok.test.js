'use strict';

/* Párosítás, kiegészítés és szakmai angol: a verseny/feladatok-rsz-tipusok.js
 * tartalma és a verseny/ertekeles.js pontozása.
 * Futtatás: node --test tesztek/*.test.js */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto.js');

const { RSZ_TIPUSOS, RSZ_TEMAK, RSZ_KERDESEK, RSZ_SAJAT, VERSENY_KERDESEK, TANANYAG_KERDESEK, Ertekeles } = betolt(
  ['verseny/feladatok.js', 'verseny/generatorok.js', 'kozos/tananyag-kerdesek.js',
    'verseny/feladatok-rsz-tipusok.js', 'verseny/feladatok-korabbi.js', 'verseny/feladatok-rsz.js', 'verseny/ertekeles.js'],
  ['RSZ_TIPUSOS', 'RSZ_TEMAK', 'RSZ_KERDESEK', 'RSZ_SAJAT', 'VERSENY_KERDESEK', 'TANANYAG_KERDESEK', 'Ertekeles']
);

const TEMA = new Map(RSZ_TEMAK.map((t) => [t.id, t]));
const jelek = (s) => {
  assert.equal((s.match(/`/g) || []).length % 2, 0, `páratlan \` jel: ${s}`);
  assert.equal((s.match(/\*\*/g) || []).length % 2, 0, `páratlan ** jel: ${s}`);
};

test('a feladatok id-je egyedi, a típusának megfelelő, és nem ütközik más bankkal', () => {
  const idk = RSZ_TIPUSOS.map((k) => k.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő id');
  const mas = new Set([...RSZ_SAJAT, ...VERSENY_KERDESEK, ...TANANYAG_KERDESEK].map((k) => k.id));
  for (const k of RSZ_TIPUSOS) {
    assert.ok(!mas.has(k.id), `${k.id}: ütközik egy másik bankkal`);
    const elotag = k.angol ? 'ang' : { par: 'par', kieg: 'kie' }[k.tipus];
    assert.match(k.id, new RegExp(`^${elotag}-\\d{3}$`), `${k.id}: rossz id-előtag`);
    assert.ok(TEMA.has(k.t), `${k.id}: ismeretlen téma ${k.t}`);
  }
});

test('a feladatok szövege egyedi (az átnézésben és a statisztikában is meg kell különböztetni őket)', () => {
  const qk = RSZ_TIPUSOS.map((k) => k.q);
  assert.equal(new Set(qk).size, qk.length, `ismétlődő kérdés: ${qk.filter((q, i) => qk.indexOf(q) !== i).join(' | ')}`);
});

test('a feladatok bekerülnek a rendszerüzemeltető bankjába', () => {
  for (const k of RSZ_TIPUSOS) assert.ok(RSZ_KERDESEK.some((x) => x.id === k.id && x.t === k.t), `${k.id} hiányzik`);
});

test('párosítás: 4–5 pár, egyedi elemek, legfeljebb egy zavaró elem', () => {
  const parok = RSZ_TIPUSOS.filter((k) => k.tipus === 'par');
  assert.ok(parok.length >= 20, `csak ${parok.length} párosítás`);
  for (const k of parok) {
    assert.ok(k.q.length > 10 && k.m.length > 10, `${k.id}: rövid kérdés vagy magyarázat`);
    assert.ok(k.parok.length >= 4 && k.parok.length <= 5, `${k.id}: ${k.parok.length} pár`);
    assert.equal(k.a, undefined, `${k.id}: párosításnak nincs a mezője`);
    const bal = k.parok.map((p) => p[0]);
    const jobb = [...k.parok.map((p) => p[1]), ...(k.tobblet || [])];
    assert.equal(new Set(bal).size, bal.length, `${k.id}: ismétlődő bal elem`);
    assert.equal(new Set(jobb).size, jobb.length, `${k.id}: ismétlődő jobb elem`);
    assert.ok((k.tobblet || []).length <= 1, `${k.id}: túl sok zavaró elem`);
    if (k.tobblet) assert.match(k.q, /nincs párja/, `${k.id}: a kérdés mondja meg, hogy egy elemnek nincs párja`);
    for (const p of k.parok) {
      assert.equal(p.length, 2, `${k.id}: a pár két elemű`);
      assert.ok(p.every((x) => typeof x === 'string' && x.trim()), `${k.id}: üres elem`);
    }
    for (const s of [k.q, k.m, ...bal, ...jobb]) jelek(s);
  }
});

test('kiegészítés: van elfogadott válasz, és a változatok normalizálva sem ismétlődnek', () => {
  const kiegek = RSZ_TIPUSOS.filter((k) => k.tipus === 'kieg');
  assert.ok(kiegek.length >= 20, `csak ${kiegek.length} kiegészítés`);
  for (const k of kiegek) {
    assert.ok(k.q.length > 10 && k.m.length > 10, `${k.id}: rövid kérdés vagy magyarázat`);
    assert.ok(Array.isArray(k.be) && k.be.length >= 1, `${k.id}: nincs elfogadott válasz`);
    const normak = k.be.map(Ertekeles.norm);
    assert.ok(normak.every(Boolean), `${k.id}: üres elfogadott válasz`);
    assert.equal(new Set(normak).size, normak.length, `${k.id}: normalizálva ismétlődő változat`);
    for (const s of [k.q, k.m]) jelek(s);
  }
});

test('szakmai angol: legalább 30 feladat, mindhárom típusból', () => {
  const angol = RSZ_TIPUSOS.filter((k) => k.angol);
  assert.ok(angol.length >= 30, `csak ${angol.length} angol feladat`);
  for (const t of ['val', 'par', 'kieg']) {
    assert.ok(angol.some((k) => (k.tipus || 'val') === t), `nincs ${t} típusú angol feladat`);
  }
  for (const k of angol.filter((x) => !x.tipus)) {
    assert.ok(Array.isArray(k.a) && k.a.length === 4 && new Set(k.a).size === 4, `${k.id}: négy különböző válasz kell`);
    for (const s of [k.q, k.m, ...k.a]) jelek(s);
  }
});

/* ---------- Pontozás ---------- */
const par = { tipus: 'par', p: 2, mvs: true, bal: ['a', 'b', 'c'], jobb: ['X', 'Y', 'Z', 'W'], megold: [2, 0, 1] };
const kieg = { tipus: 'kieg', p: 2, mvs: true, be: ['ip helper-address', 'ip helper'] };
const val = (mvs) => ({ p: 2, mvs, opts: [{ t: 'a', ok: true }, { t: 'b', ok: false }, { t: 'c', ok: true }, { t: 'd', ok: false }] });

test('normalizálás: kis- és nagybetű, ékezet, szóköz és záró pont nem számít', () => {
  assert.equal(Ertekeles.norm('  IP   Helper-Address. '), 'ip helper-address');
  assert.equal(Ertekeles.norm('Átjáró'), 'atjaro');
  assert.equal(Ertekeles.norm('/etc/shadow'), '/etc/shadow');
  assert.ok(Ertekeles.kiegJo(kieg, 'IP helper-address'));
  assert.ok(Ertekeles.kiegJo(kieg, 'ip  helper'));
  assert.ok(!Ertekeles.kiegJo(kieg, 'ip helper-addres'));
  assert.ok(!Ertekeles.kiegJo(kieg, ''));
  assert.ok(!Ertekeles.kiegJo(kieg, undefined));
});

test('kiegészítés pontozása és kitöltöttsége', () => {
  assert.equal(Ertekeles.pontoz(kieg, ['ip helper-address']), 2);
  assert.equal(Ertekeles.pontoz(kieg, ['ip address']), 0);
  assert.equal(Ertekeles.pontoz(kieg, []), 0);
  assert.deepEqual([...Ertekeles.kiegBeir('   ')], []);
  assert.deepEqual([...Ertekeles.kiegBeir(' x ')], [' x ']);
  assert.ok(!Ertekeles.erintett(kieg, []));
  assert.ok(Ertekeles.valaszolt(kieg, ['x']));
});

test('párosítás: választás, kitöltöttség, mindent vagy semmit pontozás', () => {
  let j = [];
  assert.ok(!Ertekeles.erintett(par, j));
  j = Ertekeles.parValaszt(par, j, 1, 0);
  assert.deepEqual([...j], [-1, 0, -1]);
  assert.ok(Ertekeles.erintett(par, j) && !Ertekeles.valaszolt(par, j), 'részben kitöltve');
  j = Ertekeles.parValaszt(par, j, 0, 2);
  j = Ertekeles.parValaszt(par, j, 2, 3);
  assert.ok(Ertekeles.valaszolt(par, j));
  assert.deepEqual([...Ertekeles.parJok(par, j)], [true, true, false]);
  assert.equal(Ertekeles.pontoz(par, j), 0, 'egy rossz pár: 0 pont');
  j = Ertekeles.parValaszt(par, j, 2, 1);
  assert.equal(Ertekeles.pontoz(par, j), 2, 'hibátlan: 2 pont');
  assert.equal(Ertekeles.pontoz({ ...par, mvs: false }, [2, 0, 3]), 4 / 3, 'arányos pontozásnál a jó párok aránya');
  // minden sort visszaállítva a jelölés újra üres
  let u = Ertekeles.parValaszt(par, [], 0, 1);
  u = Ertekeles.parValaszt(par, u, 0, -1);
  assert.deepEqual([...u], []);
});

test('feleletválasztás: a régi pontozás változatlan', () => {
  assert.equal(Ertekeles.pontoz(val(true), [0, 2]), 2);
  assert.equal(Ertekeles.pontoz(val(true), [0]), 0);
  assert.equal(Ertekeles.pontoz(val(true), [0, 1, 2]), 0);
  assert.equal(Ertekeles.pontoz(val(false), [0]), 1);
  assert.equal(Ertekeles.pontoz(val(false), [0, 1]), 0);
  assert.equal(Ertekeles.pontoz(val(false), [0, 2]), 2);
  assert.ok(Ertekeles.valaszolt(val(true), [1]) && !Ertekeles.valaszolt(val(true), []));
});
