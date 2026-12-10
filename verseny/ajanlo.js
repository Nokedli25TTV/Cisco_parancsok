'use strict';

/* =========================================================================
 * Verseny – ajanlo.js
 * Statisztika alapú ajánlás: mit érdemes gyakorolni.
 *
 * Tiszta függvények, a böngésző tárhelyéhez és a DOM-hoz nem nyúlnak
 * (a verseny.js menti az adatot, a tesztek közvetlenül hívják őket).
 * A ../kozos/haladas.js UTÁN kell betölteni: a témák rögzítése közös.
 *
 * A tárolt adat (szakmánként, a verseny.js STAT_KEY kulcsa alatt):
 *   temak: { témaId: { ok, ossz, u, d } } – lásd kozos/haladas.js
 *     ok, ossz: hibátlan és összes válasz a kezdetektől
 *     u: a legutóbbi legfeljebb ABLAK válasz, '1' hibátlan, '0' nem (pl. '1101')
 *     d: az utolsó válasz napja
 *   hibak: { kérdésId: { n, jo, d } }
 *     n: hányszor rontottad el, jo: azóta hányszor sikerült egymás után,
 *     d: az utolsó hiba napja (ÉÉÉÉ-HH-NN)
 *     A kérdés MEGTANULT egymás utáni hibátlan válasz után lekerül a listáról.
 *   A számolós feladatok (generátorok) mindig új számokkal jönnek, ezért
 *   csak a témájuk statisztikájába számítanak, a hibalistára nem kerülnek.
 * ========================================================================= */

const Ajanlo = (() => {
  const ABLAK = Haladas.ABLAK;   // ennyi legutóbbi választ néz témánként
  const MIN = 3;          // ennyi válasz kell, hogy egy témáról véleményt mondjon
  const MEGTANULT = 2;    // ennyi egymás utáni hibátlan válasz után lekerül a hibalistáról
  const HATAR = 0.8;      // ez alatt gyenge egy téma

  /** Eredmények rögzítése. eredmenyek: [{ tema, ok, id? }] – id csak a
   *  hibalistára kerülő (nem számolós) kérdéseknél. A data-t helyben
   *  módosítja; visszaadja, hány kérdés került le a hibalistáról. */
  function rogzit(data, eredmenyek, nap) {
    data.temak = data.temak || {};
    data.hibak = data.hibak || {};
    let lekerult = 0;
    for (const { tema, ok, id } of eredmenyek) {
      Haladas.temaRogzit(data.temak, tema, ok, nap);

      if (!id) continue;
      const h = data.hibak[id];
      if (!ok) {
        data.hibak[id] = { n: (h ? h.n : 0) + 1, jo: 0, d: nap };
      } else if (h) {
        h.jo += 1;
        if (h.jo >= MEGTANULT) {
          delete data.hibak[id];
          lekerult += 1;
        }
      }
    }
    return lekerult;
  }

  /** A téma eredménye: a legutóbbi válaszokból, ha van belőlük elég
   *  (így látszik a fejlődés), különben az összesítettből. null: kevés adat. */
  function eredmeny(s) {
    if (!s) return null;
    if (typeof s.u === 'string' && s.u.length >= MIN) {
      return { jo: s.u.split('').filter((c) => c === '1').length, n: s.u.length };
    }
    if (s.ossz >= MIN) return { jo: s.ok, n: s.ossz };
    return null;
  }

  /* Rendezéshez: Laplace-simított arány, hogy 1 jó 3-ból rosszabb legyen,
   * mint 3 jó 9-ből, de 0 jó 3-ból ne legyen „biztosabban rossz”, mint 0 a 10-ből */
  const simitott = (e) => (e.jo + 1) / (e.n + 2);

  /** A leggyengébb témák (HATAR alatt), a legrosszabb elöl.
   *  temaIdk: a szakma témái, a sorrendjük dönt egyenlőségnél. */
  function gyengeTemak(temak, temaIdk, db = 3) {
    return temaIdk
      .map((id, sor) => ({ id, sor, e: eredmeny((temak || {})[id]) }))
      .filter((x) => x.e && x.e.jo / x.e.n < HATAR)
      .sort((a, b) => simitott(a.e) - simitott(b.e) || b.e.n - a.e.n || a.sor - b.sor)
      .slice(0, db)
      .map(({ id, e }) => ({ id, jo: e.jo, n: e.n, szazalek: Math.round((e.jo / e.n) * 100) }));
  }

  /** Témák, amelyekben még egy választ sem adtál */
  const erintetlen = (temak, temaIdk) => temaIdk.filter((id) => !((temak || {})[id] && temak[id].ossz));

  /** A hibalista kérdései: a többször elrontott és a régebb óta ott lévő elöl.
   *  letezik(id): kiszűri a bankból azóta kikerült kérdéseket. */
  function hibaLista(hibak, letezik = () => true) {
    return Object.entries(hibak || {})
      .filter(([id, h]) => h && letezik(id))
      .sort(([ia, a], [ib, b]) => b.n - a.n || String(a.d).localeCompare(String(b.d)) || ia.localeCompare(ib))
      .map(([id]) => id);
  }

  return { ABLAK, MIN, MEGTANULT, HATAR, rogzit, eredmeny, gyengeTemak, erintetlen, hibaLista };
})();
