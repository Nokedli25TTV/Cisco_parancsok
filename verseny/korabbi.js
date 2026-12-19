'use strict';

/* =========================================================================
 * Verseny – korabbi.js
 * A korábbi versenyek (feladatok-korabbi.js) statisztikája: mi ismétlődik,
 * milyen témákból hány kérdés jött évenként. Tiszta függvények, DOM nélkül:
 * a verseny.js rajzolja ki, a tesztek Node-ban futtatják.
 *
 * Fogalmak:
 *   előfordulás: egy kérdés egy feladatlapon ('2023/II17'); 708 van.
 *   ismétlődő kérdés: ugyanaz a kérdés legalább két különböző évben.
 *   visszatérő fogalom: az f címke (pl. 'OSPF') legalább két évben szerepel,
 *     akár más-más kérdéssel – ez a „hasonló kérdések” mértéke.
 * ========================================================================= */

const Korabbi = (() => {
  /** '2023/II17' → { ev: 2023, resz: 'II', n: 17 } */
  function bont(el) {
    const [ev, r] = el.split('/');
    const m = /^([IV]+)(\d+)$/.exec(r);
    return { ev: Number(ev), resz: m[1], n: Number(m[2]) };
  }

  /** A bejegyzés különböző évei, növekvő sorrendben */
  const evei = (k) => [...new Set(k.el.map((e) => bont(e).ev))].sort((a, b) => a - b);

  /** Minden előfordulás külön sorban: { ev, resz, n, k } */
  const elofordulasok = (kerdesek) => kerdesek.flatMap((k) => k.el.map((e) => ({ ...bont(e), k })));

  /**
   * A teljes elemzés.
   * kerdesek: KORABBI_KERDESEK, evek: KORABBI_EVEK, temak: RSZ_TEMAK
   * Visszaad:
   *   evek:      [{ ev, db, ugyanaz, fogalom, ujFogalom }] – db: előfordulás az
   *              évben; ugyanaz: ennyi közülük szerepelt szó szerint egy korábbi
   *              évben; fogalom: ennyinek a fogalma szerepelt már korábban
   *   temaEv:    { témaId: { év: db } } és temaOssz: { témaId: db }
   *   ismetlodo: a legalább két évben szereplő kérdések, a legtöbb évesek elöl
   *   fogalmak:  [{ f, evek: [év], db, idk: [kérdés id] }], a legtöbb évesek elöl
   *   osszes:    előfordulások száma; kerdes: a gyakorolható bejegyzések száma
   */
  function elemzes(kerdesek, evek, temak) {
    const evLista = evek.map((e) => e.ev);
    const elo = elofordulasok(kerdesek);

    const temaEv = {};
    const temaOssz = {};
    for (const t of temak) { temaEv[t.id] = {}; temaOssz[t.id] = 0; }
    for (const x of elo) {
      const sor = temaEv[x.k.t] || (temaEv[x.k.t] = {});
      sor[x.ev] = (sor[x.ev] || 0) + 1;
      temaOssz[x.k.t] = (temaOssz[x.k.t] || 0) + 1;
    }

    /* fogalom → az évek, amelyekben szerepelt */
    const fMap = new Map();
    for (const x of elo) {
      if (!fMap.has(x.k.f)) fMap.set(x.k.f, { f: x.k.f, evek: new Set(), db: 0, idk: new Set() });
      const f = fMap.get(x.k.f);
      f.evek.add(x.ev);
      f.db += 1;
      f.idk.add(x.k.id);
    }
    const fogalmak = [...fMap.values()]
      .map((f) => ({ f: f.f, evek: [...f.evek].sort((a, b) => a - b), db: f.db, idk: [...f.idk] }))
      .sort((a, b) => b.evek.length - a.evek.length || b.db - a.db || a.f.localeCompare(b.f, 'hu'));
    const fogalomEvei = new Map(fogalmak.map((f) => [f.f, f.evek]));

    const evStat = evLista.map((ev) => {
      const ebben = elo.filter((x) => x.ev === ev);
      const ugyanaz = ebben.filter((x) => evei(x.k)[0] < ev).length;
      const fogalom = ebben.filter((x) => fogalomEvei.get(x.k.f)[0] < ev).length;
      const ujFogalom = new Set(ebben.filter((x) => fogalomEvei.get(x.k.f)[0] === ev).map((x) => x.k.f)).size;
      return { ev, db: ebben.length, ugyanaz, fogalom, ujFogalom };
    });

    const ismetlodo = kerdesek
      .filter((k) => evei(k).length > 1)
      .sort((a, b) => evei(b).length - evei(a).length || evei(b).at(-1) - evei(a).at(-1) || a.id.localeCompare(b.id));

    return {
      evek: evStat, temaEv, temaOssz, ismetlodo, fogalmak,
      osszes: elo.length,
      kerdes: kerdesek.filter((k) => !k.kep).length
    };
  }

  /**
   * Gyakorláshoz: a szűrőnek megfelelő, gyakorolható bejegyzések.
   * evek: Set(év) – a bejegyzésnek legalább egy ilyen évben kell szerepelnie
   * mod: 'mind' | 'ismetlodo' (legalább két évben) | 'fogalom' (a fogalma
   *      legalább két évben szerepelt) | 'uj' (a fogalma 2025-ben és 2026-ban is)
   * f: csak ez a fogalom (opcionális)
   */
  function valogat(kerdesek, { evek = null, mod = 'mind', f = null } = {}) {
    const fEvek = new Map();
    for (const k of kerdesek) {
      if (!fEvek.has(k.f)) fEvek.set(k.f, new Set());
      for (const ev of evei(k)) fEvek.get(k.f).add(ev);
    }
    return kerdesek.filter((k) => {
      if (k.kep) return false;
      if (f && k.f !== f) return false;
      if (evek && !evei(k).some((ev) => evek.has(ev))) return false;
      if (mod === 'ismetlodo') return evei(k).length > 1;
      if (mod === 'fogalom') return fEvek.get(k.f).size > 1;
      if (mod === 'uj') return fEvek.get(k.f).has(2025) && fEvek.get(k.f).has(2026);
      return true;
    });
  }

  return { bont, evei, elofordulasok, elemzes, valogat };
})();
