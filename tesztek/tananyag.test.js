'use strict';

/* A közös kérdésbank (kozos/tananyag-kerdesek.js) és a bekötései: a Gyakorló
 * témái, terminálfeladatai és kártyái, a Verseny rendszerüzemeltető témái,
 * valamint a jegyzetek „Gyakorold” gombjai. */

const test = require('node:test');
const assert = require('node:assert/strict');
const { betolt } = require('./betolto');

const { TANANYAG_TEMAK, TANANYAG_KERDESEK } = betolt(
  ['kozos/tananyag-kerdesek.js'],
  ['TANANYAG_TEMAK', 'TANANYAG_KERDESEK']
);

const GY = betolt(
  ['kozos/tananyag-kerdesek.js', 'gyakorlo/kerdesek.js', 'jegyzetek/data.js'],
  ['TEMAK', 'KERDESEK', 'PARANCSFELADATOK', 'PARANCSTEMAK', 'ALHALO_KVIZTEMAK', 'PAKLIK', 'KARTYAK', 'JEGYZETEK', 'TARGYAK']
);

const VZ = betolt(
  ['verseny/feladatok.js', 'verseny/generatorok.js', 'kozos/tananyag-kerdesek.js', 'verseny/feladatok-rsz-tipusok.js', 'verseny/feladatok-korabbi.js', 'verseny/feladatok-rsz.js'],
  ['RSZ_TEMAK', 'RSZ_KERDESEK', 'RSZ_SAJAT', 'VERSENY_KERDESEK']
);

const { Ertekeles } = betolt(['verseny/ertekeles.js'], ['Ertekeles']);

const TARGYNEVEK = ['Hálózatok II.', 'Szerverek – Linux', 'Szerverek – Windows', 'Felhő és virtualizáció'];
const szovegei = (k) => [k.q, k.m, ...(k.a || k.be)];

/* Ezekhez a témákhoz nem jegyzet, hanem másik modul tartozik */
const JEGYZET_HELYETT = { 'linux-parancsok': 'Linux parancstár (linux/)' };

test('a közös témák egyediek, létező tárgyhoz és létező versenytémához tartoznak', () => {
  const idk = TANANYAG_TEMAK.map((t) => t.id);
  assert.equal(new Set(idk).size, idk.length);
  const rszTemak = new Set(VZ.RSZ_TEMAK.map((t) => t.id));
  for (const t of TANANYAG_TEMAK) {
    assert.ok(TARGYNEVEK.includes(t.targy), `${t.id}: ismeretlen tárgy`);
    assert.ok(rszTemak.has(t.rsz), `${t.id}: nincs ilyen versenytéma: ${t.rsz}`);
    assert.ok(t.nev.trim(), `${t.id}: üres név`);
  }
});

test('minden közös kérdés szerkezete érvényes', () => {
  const temak = new Set(TANANYAG_TEMAK.map((t) => t.id));
  const rszTemak = new Set(VZ.RSZ_TEMAK.map((t) => t.id));
  for (const k of TANANYAG_KERDESEK) {
    assert.match(k.id, /^[a-z]{3}-\d{3}$/, `rossz id: ${k.id}`);
    assert.ok(temak.has(k.t), `${k.id}: ismeretlen téma`);
    assert.ok(Boolean(k.a) !== Boolean(k.be), `${k.id}: vagy válaszlehetőség (a), vagy beírandó válasz (be) kell`);
    if (k.a) {
      assert.ok(Array.isArray(k.a) && k.a.length === 4, `${k.id}: nem 4 válasz`);
      assert.equal(new Set(k.a).size, 4, `${k.id}: ismétlődő válasz`);
      assert.ok(k.a.every((v) => v.trim()), `${k.id}: üres válasz`);
    } else {
      assert.ok(Array.isArray(k.be) && k.be.length, `${k.id}: nincs elfogadott válasz`);
      const normalt = k.be.map(Ertekeles.norm);
      assert.ok(normalt.every(Boolean), `${k.id}: üres elfogadott válasz`);
      assert.equal(new Set(normalt).size, normalt.length, `${k.id}: két elfogadott válasz ugyanaz`);
    }
    if ('rsz' in k) assert.ok(k.rsz === false || rszTemak.has(k.rsz), `${k.id}: nincs ilyen versenytéma: ${k.rsz}`);
    assert.ok(k.q.trim() && k.m.trim(), `${k.id}: üres kérdés vagy magyarázat`);
    assert.equal(k.jo, undefined, `${k.id}: a Gyakorló csak egy helyes választ ismer`);
    for (const s of szovegei(k)) {
      assert.equal((s.match(/`/g) || []).length % 2, 0, `${k.id}: páratlan számú \` jel`);
    }
  }
});

test('a közös kérdések id-je egyedi, és nem ütközik a verseny saját kérdéseivel', () => {
  const idk = TANANYAG_KERDESEK.map((k) => k.id);
  assert.equal(new Set(idk).size, idk.length);
  const regi = new Set([...VZ.VERSENY_KERDESEK, ...VZ.RSZ_SAJAT].map((k) => k.id));
  for (const id of idk) assert.ok(!regi.has(id), `${id} már létezik a verseny bankjában`);
});

test('minden közös témában van legalább 8 kérdés', () => {
  for (const t of TANANYAG_TEMAK) {
    const n = TANANYAG_KERDESEK.filter((k) => k.t === t.id).length;
    assert.ok(n >= 8, `${t.id}: csak ${n} kérdés`);
  }
});

test('a Gyakorló átveszi a közös témákat és kérdéseket', () => {
  const temak = new Set(GY.TEMAK.map((t) => t.id));
  assert.equal(temak.size, GY.TEMAK.length, 'ismétlődő gyakorlótéma');
  for (const t of TANANYAG_TEMAK) assert.ok(temak.has(t.id), `${t.id} hiányzik a Gyakorlóból`);
  for (const k of TANANYAG_KERDESEK) {
    assert.ok(GY.KERDESEK.some((x) => x.id === k.id && x.t === k.t && x.q === k.q), `${k.id} hiányzik a Gyakorlóból`);
  }
  for (const k of GY.KERDESEK) assert.ok(temak.has(k.t), `ismeretlen téma a Gyakorlóban: ${k.t}`);
});

test('a terminálfeladatok és a kártyák létező témákra mutatnak', () => {
  const temak = new Set(GY.TEMAK.map((t) => t.id));
  const parancsTemak = new Set(GY.PARANCSTEMAK.map((t) => t.id));
  for (const f of GY.PARANCSFELADATOK) {
    assert.ok(parancsTemak.has(f.t), `ismeretlen parancstéma: ${f.t}`);
    assert.ok(f.lepesek.length && f.lepesek.every((l) => l.p && l.c), `hiányos lépés: ${f.q}`);
  }
  for (const pt of GY.PARANCSTEMAK) {
    assert.ok(pt.kviz.every((id) => temak.has(id)), `${pt.id}: ismeretlen kvíztéma`);
    assert.ok(GY.PARANCSFELADATOK.some((f) => f.t === pt.id), `${pt.id}: nincs feladata`);
  }
  assert.ok(GY.ALHALO_KVIZTEMAK.every((id) => temak.has(id)));
  const paklik = new Set(GY.PAKLIK.map((p) => p.id));
  for (const c of GY.KARTYAK) assert.ok(paklik.has(c.t), `ismeretlen pakli: ${c.t}`);
  for (const p of GY.PAKLIK) assert.ok(GY.KARTYAK.some((c) => c.t === p.id), `${p.id}: üres pakli`);
  // a kártya azonosítója pakli|eleje, ehhez kötődik a haladás mentése
  const kartyaIdk = GY.KARTYAK.map((c) => `${c.t}|${c.e}`);
  assert.equal(new Set(kartyaIdk).size, kartyaIdk.length, 'ismétlődő kártya egy paklin belül');
});

test('minden közös tárgynak van jegyzettárgya', () => {
  const nevek = new Set(GY.TARGYAK.map((t) => t.nev));
  for (const targy of new Set(TANANYAG_TEMAK.map((t) => t.targy))) {
    assert.ok(nevek.has(targy), `${targy}: nincs ilyen tárgy a jegyzetekben`);
  }
});

test('a Verseny a közös kérdéseket a megadott rendszerüzemeltető témába sorolja', () => {
  const rszTema = new Map(TANANYAG_TEMAK.map((t) => [t.id, t.rsz]));
  for (const k of TANANYAG_KERDESEK) {
    const v = VZ.RSZ_KERDESEK.find((x) => x.id === k.id);
    if (k.rsz === false) {
      assert.equal(v, undefined, `${k.id}: csak a Gyakorlóba való, mégis a Versenyben van`);
      continue;
    }
    assert.ok(v, `${k.id} hiányzik a Versenyből`);
    assert.equal(v.t, k.rsz || rszTema.get(k.t));
    assert.equal(v.q, k.q);
    assert.equal(v.rsz, undefined, `${k.id}: az rsz mező nem kerülhet a versenykérdésbe`);
    if (k.be) {
      assert.equal(v.tipus, 'kieg', `${k.id}: a beírós kérdés a Versenyben kiegészítés`);
      assert.deepEqual([...v.be], [...k.be]);
    } else {
      assert.equal(v.tipus, undefined);
    }
  }
});

test('a jegyzetek létező tárgyhoz és gyakorlótémához tartoznak, és minden közös témának van jegyzete', () => {
  const idk = GY.JEGYZETEK.map((j) => j.id);
  assert.equal(new Set(idk).size, idk.length, 'ismétlődő jegyzet-id');
  const targyak = new Set(GY.TARGYAK.map((t) => t.id));
  const temak = new Set(GY.TEMAK.map((t) => t.id));
  const tipusok = new Set(['p', 'ul', 'ol', 'key', 'table', 'code']);
  for (const j of GY.JEGYZETEK) {
    assert.ok(targyak.has(j.targy), `${j.id}: ismeretlen tárgy`);
    if (j.tema) assert.ok(temak.has(j.tema), `${j.id}: nincs ilyen gyakorlótéma: ${j.tema}`);
    assert.ok(j.reszek.length, `${j.id}: nincs része`);
    for (const r of j.reszek) {
      for (const b of r.blokkok) assert.ok(tipusok.has(b[0]), `${j.id}: ismeretlen blokk: ${b[0]}`);
    }
  }
  for (const t of TANANYAG_TEMAK) {
    if (JEGYZET_HELYETT[t.id]) continue;
    assert.ok(GY.JEGYZETEK.some((j) => j.tema === t.id), `${t.id}: nincs hozzá jegyzet`);
  }
});
