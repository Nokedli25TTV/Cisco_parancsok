'use strict';

/* =========================================================================
 * Osztályoldal – kezdolap.js (Kezdőlap 2.0)
 * Tanulási irányítópult. Kizárólag valódi adatot mutat:
 *   – a böngésző tárhelyén mentett eredményeket (gyakorló, kártyák,
 *     versenyfelkészítő), és csak ha tényleg vannak;
 *   – a nyilvános csengetési rendet és visszaszámlálókat (adatok.js),
 *     valamint a saját visszaszámlálókat (osztaly/ oldal).
 * Kitalált szám, becsült „haladás” nincs: ahol nincs adat, ott semmi.
 * ========================================================================= */

(() => {
  const $ = (id) => document.getElementById(id);
  const { esc, store, dayKey } = Hub;

  const osszeg = (lista) => lista.reduce((n, x) => n + x, 0);
  const szazalek = (ok, ossz) => Math.round((ok / ossz) * 100);
  const nagybetu = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const perc = (n) => (n >= 60 ? `${Math.floor(n / 60)} óra ${n % 60} perc` : `${n} perc`);

  /** "2026-12-01" → "dec. 1." */
  const rovidDatum = (s) => {
    const [y, m, d] = String(s).split('-').map(Number);
    return y ? new Date(y, m - 1, d).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' }).replace(/ /g, '\u00a0') : '';
  };

  const IKON = {
    harang: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14z"/><path d="M10 20.5h4"/>',
    homokora: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 4 5 4 8.5s-4 4-4 8.5M16 3.5c0 4.5-4 5-4 8.5s4 4 4 8.5"/>'
  };
  const ikon = (nev) => `<svg class="hub-icon" viewBox="0 0 24 24" aria-hidden="true">${IKON[nev]}</svg>`;

  /* ---------- Mentett adatok ---------- */
  const gyak = store.get('hub-gyakorlo', {});
  const kvizTemak = Object.values(gyak.temak || {}).filter((s) => s && s.ossz > 0);
  const kvizOssz = osszeg(kvizTemak.map((s) => s.ossz));
  const kvizOk = osszeg(kvizTemak.map((s) => s.ok));
  const probaVizsga = (gyak.vizsgak || [])[0];

  const kartyak = Object.values(store.get('hub-kartyak', {}) || {});
  const ma = dayKey();
  const esedekes = kartyak.filter((s) => s && s.d && s.d <= ma).length;

  /* A versenyfelkészítőben kiválasztott szakma (alapértelmezett: rendszerüzemeltető).
   * A részek id-je a témák előtagja; a szakmák leírása a verseny/verseny.js-ben. */
  const VZ_SZAKMAK = {
    rsz: {
      key: 'hub-verseny-rsz', kicker: 'Kiemelt · OSZTV előválogató · jan. 18.',
      tenyek: ['60 kérdés', '60 perc', '120 pont'],
      reszek: [
        { id: 'alap', nev: 'I. Alapismeretek' },
        { id: 'halo', nev: 'II. Hálózatok' },
        { id: 'nos', nev: 'III. Hálózati OS' },
        { id: 'felho', nev: 'IV. Felhő' }
      ]
    },
    infokom: {
      key: 'hub-verseny', kicker: 'Kiemelt · OSZTV írásbeli · infokommunikációs',
      tenyek: ['4 feladatsor', '4 × 30 perc', '200 pont'],
      reszek: [
        { id: 'it', nev: 'I. IT alapok' },
        { id: 'halo', nev: 'II. Hálózat' },
        { id: 'elek', nev: 'III. Elektronika' },
        { id: 'tavk', nev: 'IV. Távközlés' }
      ]
    }
  };
  const vzSzakma = VZ_SZAKMAK[store.get('hub-verseny-szakma', 'rsz')] || VZ_SZAKMAK.rsz;
  const vz = store.get(vzSzakma.key, {});
  const vzTemak = vz.temak || {};
  const vzVizsga = (vz.vizsgak || [])[0];
  const futo = (() => {
    const st = store.get('hub-verseny-futo', null);
    return st && Array.isArray(st.items) && Array.isArray(st.jelolt) && st.items.length ? st : null;
  })();
  const vzOssz = osszeg(Object.values(vzTemak).map((s) => (s && s.ossz) || 0));

  /* ---------- Dátum, köszöntés ---------- */
  function isoWeek(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  }

  const most = new Date();
  const nap = most.toLocaleDateString('hu-HU', { weekday: 'long', month: 'long', day: 'numeric' });
  $('dbDatum').textContent = `${nagybetu(nap)} · ${isoWeek(most)}. hét`;

  const ora = most.getHours();
  const koszon = ora >= 5 && ora < 10 ? 'Jó reggelt' : ora >= 10 && ora < 18 ? 'Szia' : 'Jó estét';
  const fiok = store.get('hub-fiok', null);
  $('dbKoszon').textContent = fiok && fiok.nev ? `${koszon}, ${Hub.keresztnev(fiok.nev)}!` : `${koszon}!`;

  /* ---------- Állapot és a fő gomb ---------- */
  const kitoltve = futo ? futo.jelolt.filter((j) => Array.isArray(j) && j.length).length : 0;
  const vanAdat = kvizOssz > 0 || kartyak.length > 0 || probaVizsga || vzOssz > 0 || vzVizsga;
  let allapot;
  let cta;
  if (futo) {
    allapot = `Félbehagyott próbaversenyed van: ${kitoltve} / ${futo.items.length} kérdés kitöltve.`;
    cta = { href: 'verseny/#fut', text: 'Próbaverseny folytatása' };
  } else if (esedekes) {
    allapot = `Ma ${esedekes} tanulókártya vár ismétlésre.`;
    cta = { href: 'gyakorlo/#kartyak', text: 'Kártyák ismétlése' };
  } else if (vanAdat) {
    const db = kvizOssz + vzOssz;
    allapot = db
      ? `Eddig ${db} kérdésre válaszoltál ezen az eszközön. Folytasd ott, ahol abbahagytad.`
      : 'Az eredményeid ezen az eszközön vannak elmentve.';
    cta = { href: 'gyakorlo/', text: 'Gyakorlás folytatása' };
  } else {
    allapot = 'Ezen az eszközön még nincs gyakorlási eredményed. Kezdd egy kvízzel vagy a versenyfelkészítővel – az eredményeid itt jelennek meg.';
    cta = { href: 'gyakorlo/#kviz', text: 'Első kvíz indítása' };
  }
  $('dbAllapot').textContent = allapot;
  $('dbCta').href = cta.href;
  $('dbCtaText').textContent = cta.text;

  /* ---------- Valódi eredmények ---------- */
  const statok = [];
  if (kvizOssz) statok.push({ cim: 'Kvíz és vizsga', szam: `${szazalek(kvizOk, kvizOssz)}%`, al: `${kvizOssz} válaszból` });
  if (kartyak.length) statok.push({ cim: 'Esedékes kártya', szam: String(esedekes), al: esedekes ? 'ma ismételd' : 'mára kész' });
  if (probaVizsga) statok.push({ cim: 'Próbavizsga', szam: `${probaVizsga.pct}%`, al: rovidDatum(probaVizsga.d) });
  if (statok.length) {
    $('dbStatok').innerHTML = statok.map((s) => `
      <div class="db-stat"><dt>${esc(s.cim)}</dt><dd><span class="db-stat-num">${esc(s.szam)}</span><small>${esc(s.al)}</small></dd></div>`).join('');
    $('dbStatok').hidden = false;
  }
  if (vanAdat) $('dbStatLink').hidden = false;

  /* ---------- Most: óra / szünet, és a legközelebbi visszaszámláló ---------- */
  function oraAllapot(d) {
    if (typeof CSENGETES === 'undefined' || !CSENGETES.length) return null;
    const nap = d.getDay();
    if (nap === 0 || nap === 6) return null;
    const p = d.getHours() * 60 + d.getMinutes();
    const elso = CSENGETES[0];
    const utolso = CSENGETES[CSENGETES.length - 1];
    if (p < toMin(elso[1])) {
      return toMin(elso[1]) - p <= 90 ? `<b>${elso[0]}. óra</b> ${elso[1]}-kor kezdődik` : null;
    }
    if (p >= toMin(utolso[2])) return null;
    for (let i = 0; i < CSENGETES.length; i++) {
      const [n, a, b] = CSENGETES[i];
      if (p >= toMin(a) && p < toMin(b)) return `<b>${n}. óra</b> · még ${perc(toMin(b) - p)}`;
      const kov = CSENGETES[i + 1];
      if (kov && p >= toMin(b) && p < toMin(kov[1])) return `<b>Szünet</b> · ${kov[0]}. óra ${perc(toMin(kov[1]) - p)} múlva`;
    }
    return null;
  }

  function legkozelebbi(d) {
    const ma0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const lista = [
      ...(typeof VISSZASZAMLALOK !== 'undefined' ? VISSZASZAMLALOK : []),
      ...(store.get('hub-visszaszamlalok', []) || [])
    ];
    return lista
      .map((c) => {
        const [y, m, n] = String(c.datum).split('-').map(Number);
        return { nev: c.nev, nap: Math.round((new Date(y, m - 1, n) - ma0) / 86400000) };
      })
      .filter((c) => c.nev && c.nap >= 0)
      .sort((a, b) => a.nap - b.nap)[0] || null;
  }

  function renderChips() {
    const d = new Date();
    const chips = [];
    const oraSzoveg = oraAllapot(d);
    if (oraSzoveg) {
      chips.push(`<li><a class="db-chip" href="osztaly/" style="--tone: var(--cat-segedlet)">${ikon('harang')}<span class="db-chip-text">${oraSzoveg}</span></a></li>`);
    }
    const cd = legkozelebbi(d);
    if (cd) {
      const mikor = cd.nap === 0 ? 'ma' : cd.nap === 1 ? 'holnap' : `${cd.nap} nap`;
      chips.push(`<li><a class="db-chip" href="osztaly/"${cd.nap <= 3 ? ' data-soon' : ''}>${ikon('homokora')}<span class="db-chip-text"><b>${esc(cd.nev)}</b> · ${mikor}</span></a></li>`);
    }
    $('dbChips').innerHTML = chips.join('');
    $('dbChips').hidden = !chips.length;
  }
  renderChips();
  setInterval(renderChips, 30000);

  /* ---------- Kiemelt versenyfelkészítő ---------- */
  if (futo) {
    const hatra = futo.deadline ? Math.round((futo.deadline - Date.now()) / 60000) : null;
    const ido = hatra === null ? 'időkorlát nélkül' : hatra > 0 ? `még ${perc(hatra)}` : 'lejárt az ideje';
    $('vzFutoSzoveg').textContent = `${kitoltve} / ${futo.items.length} kérdés kitöltve · ${ido}`;
    if (hatra !== null && hatra <= 0) $('vzFuto').querySelector('a').textContent = 'Eredmény';
    $('vzFuto').hidden = false;
  }

  if (vzSzakma !== VZ_SZAKMAK.rsz) {
    $('vzKicker').textContent = vzSzakma.kicker;
    $('vzTenyek').innerHTML = vzSzakma.tenyek.map((t) => `<li>${esc(t)}</li>`).join('');
  }
  const sorok = vzSzakma.reszek.map((r) => {
    const s = Object.entries(vzTemak).filter(([id]) => id.startsWith(`${r.id}-`)).map(([, v]) => v || {});
    const ossz = osszeg(s.map((x) => x.ossz || 0));
    return ossz ? { ...r, pct: szazalek(osszeg(s.map((x) => x.ok || 0)), ossz), ossz } : null;
  }).filter(Boolean);
  if (sorok.length) {
    $('vzReszek').innerHTML = sorok.map((r) => `
      <li title="${r.ossz} válasz alapján"><span>${r.nev}</span><span class="bar"><span style="width: 0" data-w="${r.pct}"></span></span><b>${r.pct}%</b></li>`).join('');
    $('vzReszek').hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $('vzReszek').querySelectorAll('[data-w]').forEach((el) => { el.style.width = `${el.dataset.w}%`; });
    }));
  }
  /* A versenyfelkészítő hibalistája (verseny/ajanlo.js): ha van mit ismételni */
  const vzHibaDb = Object.keys(vz.hibak || {}).length;
  if (vzHibaDb) {
    $('vzHibak').textContent = `Hibáim (${vzHibaDb})`;
    $('vzHibak').title = `${vzHibaDb} elrontott versenykérdés vár ismétlésre`;
    $('vzHibak').hidden = false;
  }
  if (vzVizsga) {
    $('vzUtolso').innerHTML = `Legutóbbi próbaverseny: <b>${vzVizsga.pont} / ${vzVizsga.max} pont</b> (${szazalek(vzVizsga.pont, vzVizsga.max)}%) · ${esc(rovidDatum(vzVizsga.d))}`;
  } else if (sorok.length) {
    $('vzUtolso').textContent = 'A sávok a témagyakorlás eredményei. Próbaversenyt még nem írtál.';
  }

  /* ---------- Modulok és gyors gyakorlás ---------- */
  const gyMeta = [];
  if (kvizOssz) gyMeta.push(`${szazalek(kvizOk, kvizOssz)}% jó`);
  if (probaVizsga) gyMeta.push(`próbavizsga ${probaVizsga.pct}%`);
  if (gyMeta.length) $('practiceMeta').textContent = gyMeta.join(' · ');

  if (esedekes) {
    $('kartyaMeta').textContent = `${esedekes} ismétlésre vár`;
    $('kartyaMeta').closest('a').insertAdjacentHTML('beforeend',
      `<span class="db-badge">${esedekes}<span class="sr-only"> esedékes kártya</span></span>`);
  }
  if (probaVizsga) $('vizsgaMeta').textContent = `Legutóbb ${probaVizsga.pct}%`;

  /* ---------- Belépős menüpontok: csak bekapcsolt adatbázissal ---------- */
  if (Hub.config.key) document.querySelectorAll('[data-priv]').forEach((el) => { el.hidden = false; });
})();
