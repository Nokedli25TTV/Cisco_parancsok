'use strict';

/* =========================================================================
 * Gyakorló – gyakorlo.js
 * 1. Segédek, tárolás
 * 2. Alhálózat-számítás és feladatgenerálás
 * 3. Kérdések egységes alakra hozása (kvíz és vizsga)
 * 4. Menü
 * 5. Kvíz és próbavizsga (közös futtató)
 * 6. Terminál
 * 7. Alhálózat-gyakorló
 * 8. Tanulókártyák
 * 9. Útvonal (hash)
 *
 * Tartalom: kerdesek.js. Haladás: a böngésző tárhelyén (csak ezen az eszközön).
 * ========================================================================= */

/* =========================================================================
 * 1. SEGÉDEK, TÁROLÁS
 * ========================================================================= */
const { esc, rich, store, shuffle, dayKey } = Hub;
const main = document.getElementById('main');

const STAT_KEY = 'hub-gyakorlo';     // { temak: { id: { ok, ossz, u, d } }, vizsgak: [{ d, pct, n }] } – témák: kozos/haladas.js
const VIZSGA_MAX = 50;               // ennyi próbavizsga eredménye marad meg
const VIZSGA_MENU = 10;              // ennyi látszik a menüben (a többi a Statisztikában)
const CARD_KEY = 'hub-kartyak';      // { kártyaId: { b: doboz 1–5, d: 'ÉÉÉÉ-HH-NN' mikor esedékes } }

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
/** Összevetéshez: kisbetű, egységes szóköz, ékezet nélkül ("Időszelet" → "idoszelet") */
const norm = (s) => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const temaNev = (id) => (TEMAK.find((t) => t.id === id) || PARANCSTEMAK.find((t) => t.id === id) || { nev: id }).nev;

let cleanup = null;                  // az aktuális nézet takarítója (időzítő, billentyűfigyelő)

function setView(html, onLeave) {
  if (cleanup) cleanup();
  cleanup = onLeave || null;
  main.innerHTML = html;
}

/** Eredmények a témastatisztikába és a napi naplóba (kozos/haladas.js).
 *  lista: [{ tema, ok }], forras: kviz | vizsga | parancs | alhalo */
function addStats(lista, forras) {
  if (!lista.length) return;
  const data = store.get(STAT_KEY, {});
  data.temak = data.temak || {};
  const nap = dayKey();
  lista.forEach(({ tema, ok }) => Haladas.temaRogzit(data.temak, tema, ok, nap));
  store.set(STAT_KEY, data);
  Haladas.naploz(`gy-${forras}`, lista.filter((x) => x.ok).length, lista.length);
}
const addStat = (tema, ok, forras) => addStats([{ tema, ok }], forras);

/** Jegyhatárok: dolgozatonként változik, ezért az eredmény mindkettő szerint megjelenik.
 *  hatarok: hány százaléktól jár a 2-es, 3-as, 4-es, 5-ös. */
const JEGYHATAROK = [
  { id: 'rendes',  nev: 'Rendes határokkal',  hatarok: [40, 55, 70, 85] },
  { id: 'szigoru', nev: 'Szigorú határokkal', hatarok: [70, 80, 90, 95] }
];
const JEGYNEVEK = ['elégtelen (1)', 'elégséges (2)', 'közepes (3)', 'jó (4)', 'jeles (5)'];

const grade = (pct, hatarok) => JEGYNEVEK[hatarok.filter((h) => pct >= h).length];

/** "rendes: jó (4) · szigorú: elégséges (2)" */
const gradesShort = (pct) => JEGYHATAROK
  .map((j) => `${j.id === 'rendes' ? 'rendes' : 'szigorú'}: ${grade(pct, j.hatarok)}`)
  .join(' · ');

/** Témaválasztó gombsor: több is kijelölhető, legalább egy marad */
function chipsHtml(list, selected, counts) {
  return `<div class="chip-row" data-chips>${list.map((t) => `
    <button class="chip" type="button" data-id="${esc(t.id)}" aria-pressed="${selected.has(t.id)}">
      ${esc(t.nev)}${counts ? `<span class="chip-count">${counts[t.id] || 0}</span>` : ''}
    </button>`).join('')}</div>`;
}

function bindChips(host, selected, onChange) {
  host.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const id = chip.dataset.id;
    if (selected.has(id)) {
      if (selected.size === 1) return;
      selected.delete(id);
    } else {
      selected.add(id);
    }
    chip.setAttribute('aria-pressed', String(selected.has(id)));
    if (onChange) onChange();
  });
}

const backLink = '<a class="back-link" href="#">← Gyakorló</a>';

/* =========================================================================
 * 2. ALHÁLÓZAT
 * ========================================================================= */
const toIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');

function subnetOf(ipNum, prefix) {
  const mask = (0xffffffff << (32 - prefix)) >>> 0;
  const wild = ~mask >>> 0;
  const net = (ipNum & mask) >>> 0;
  const bcast = (net | wild) >>> 0;
  return {
    ip: toIp(ipNum),
    prefix,
    net: toIp(net),
    first: toIp(net + 1),
    last: toIp(bcast - 1),
    bcast: toIp(bcast),
    mask: toIp(mask),
    wild: toIp(wild),
    hosts: String(2 ** (32 - prefix) - 2)
  };
}

/** Véletlen privát cím /16–/30 prefixszel; a cím nem a hálózati és nem a broadcast cím */
function randomSubnet() {
  const prefix = pick([24, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30, 30, 23, 22, 20, 16]);
  const base = pick([
    () => (10 << 24) | (rand(0, 255) << 16) | (rand(0, 255) << 8),
    () => (172 << 24) | (rand(16, 31) << 16) | (rand(0, 255) << 8),
    () => (192 << 24) | (168 << 16) | (rand(0, 255) << 8)
  ])() >>> 0;
  const size = 2 ** (32 - prefix);
  const net = (((base | rand(0, 255)) >>> 0) & ((0xffffffff << (32 - prefix)) >>> 0)) >>> 0;
  return subnetOf((net + rand(1, size - 2)) >>> 0, prefix);
}

const SUBNET_FIELDS = [
  ['net', 'Hálózati cím', 'a(z) {c} hálózati címe'],
  ['first', 'Első használható cím', 'a(z) {c} hálózat első használható gépcíme'],
  ['last', 'Utolsó használható cím', 'a(z) {c} hálózat utolsó használható gépcíme'],
  ['bcast', 'Broadcast cím', 'a(z) {c} hálózat broadcast címe'],
  ['mask', 'Alhálózati maszk', 'az alhálózati maszk a /{p} prefixhez'],
  ['wild', 'Wildcard maszk', 'a wildcard maszk a /{p} prefixhez'],
  ['hosts', 'Használható gépek száma', 'a használható gépcímek száma egy /{p} prefixű hálózatban']
];

/* =========================================================================
 * 3. KÉRDÉSEK EGYSÉGES ALAKRA HOZÁSA
 * Minden elem: { tema, q, prompt?, kind: 'mc' | 'typed', options?, correct?,
 *                check(válasz), solution, m }
 * ========================================================================= */
function itemFromQuestion(k) {
  if (k.a) {
    const options = shuffle(k.a.map((text, i) => ({ text, ok: i === 0 })));
    return {
      tema: k.t, q: k.q, m: k.m, kind: 'mc',
      options: options.map((o) => o.text),
      correct: options.findIndex((o) => o.ok),
      solution: k.a[0],
      check(ans) { return ans === this.correct; }
    };
  }
  return {
    tema: k.t, q: k.q, m: k.m, kind: 'typed', mono: Boolean(k.ios),
    solution: k.be[0],
    check: (ans) => (k.ios
      ? IOS.match(k.be, ans || '')
      : k.be.some((b) => norm(b) === norm(ans || '')))
  };
}

/** Egylépéses terminálfeladat vizsgakérdésként */
function itemFromCommand(f) {
  const step = f.lepesek[0];
  return {
    tema: f.t, q: f.q, prompt: step.p, kind: 'typed', mono: true,
    m: 'A kulcsszavak rövidítve is jók (pl. `sh ip int br`).',
    solution: IOS.display(step.c),
    check: (ans) => IOS.match(step.c, ans || '')
  };
}

function itemFromSubnet() {
  const s = randomSubnet();
  const [key, , text] = pick(SUBNET_FIELDS);
  const what = text.replace('{c}', `${s.ip}/${s.prefix}`).replace('{p}', s.prefix);
  return {
    tema: 'alhalo', q: `Mi ${what}?`, kind: 'typed', mono: true,
    m: `${s.ip}/${s.prefix}: hálózat ${s.net}, gépek ${s.first} – ${s.last}, broadcast ${s.bcast}, maszk ${s.mask}, wildcard ${s.wild}.`,
    solution: s[key],
    check: (ans) => norm(ans || '') === s[key]
  };
}

/* =========================================================================
 * 4. MENÜ
 * ========================================================================= */
const MODES = [
  { id: 'kviz', nev: 'Kvíz', tone: 'var(--cat-switching)',
    leiras: 'Feleletválasztós és beírós kérdések témánként, azonnali magyarázattal.',
    icon: '<path d="M9.2 9a3 3 0 1 1 4.6 2.5c-.9.6-1.8 1.3-1.8 2.5M12 17.5h.01"/><circle cx="12" cy="12" r="9"/>' },
  { id: 'parancs', nev: 'Terminál', tone: 'var(--cat-services)',
    leiras: 'Feladatot kapsz, és be kell írnod a pontos IOS parancsokat – rövidítve is jó.',
    icon: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>' },
  { id: 'alhalo', nev: 'Alhálózat', tone: 'var(--cat-segedlet)',
    leiras: 'Véletlen IP-cím és prefix: számold ki a hálózatot, a broadcastot és a maszkokat.',
    icon: '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M12 8v4M5.5 16v-4h13v4"/>' },
  { id: 'kartyak', nev: 'Tanulókártyák', tone: 'var(--cat-wan)',
    leiras: 'Portok, fogalmak, parancsok. Amit nem tudsz, hamarabb jön elő újra.',
    icon: '<rect x="3.5" y="7" width="14" height="12" rx="2"/><path d="M7 7V5.5A1.5 1.5 0 0 1 8.5 4h10A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H17.5"/>' },
  { id: 'vizsga', nev: 'Próbavizsga', tone: 'var(--cat-security)',
    leiras: 'Vegyes kérdéssor időre, a végén százalék, jegy és a hibák átnézése.',
    icon: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>' }
];

function viewMenu() {
  const data = store.get(STAT_KEY, {});
  const temak = Object.values(data.temak || {});
  const ossz = temak.reduce((n, s) => n + s.ossz, 0);
  const ok = temak.reduce((n, s) => n + s.ok, 0);
  const due = dueCards(allCards(), store.get(CARD_KEY, {})).seen.length;
  const last = (data.vizsgak || [])[0];

  const meta = {
    kviz: `${KERDESEK.length} kérdés${ossz ? ` · eddig ${Math.round((ok / ossz) * 100)}% jó` : ''}`,
    parancs: `${PARANCSFELADATOK.length} feladat`,
    alhalo: 'végtelen feladat',
    kartyak: due ? `${due} kártya ismétlésre vár` : `${allCards().length} kártya`,
    vizsga: last ? `legutóbb ${last.pct}%` : 'még nem volt'
  };

  setView(`
    <div class="page-head">
      <h1 class="page-title">Gyakorló</h1>
      <p class="page-sub">Válassz módot. A haladásod ezen az eszközön marad meg, a böngészőben.</p>
    </div>
    <div class="grid">
      ${MODES.map((m) => `
        <a class="tile" href="#${m.id}" style="--tone: ${m.tone}">
          <span class="tile-icon" aria-hidden="true"><svg class="hub-icon" viewBox="0 0 24 24">${m.icon}</svg></span>
          <span class="tile-title">${m.nev}</span>
          <span class="tile-desc">${m.leiras}</span>
          <span class="tile-meta">${esc(meta[m.id])}</span>
        </a>`).join('')}
    </div>
    ${(data.vizsgak || []).length ? `
      <section class="section stage">
        <div class="section-head"><h2 class="section-title">Korábbi próbavizsgák</h2><a class="section-link" href="../statisztika/#gyakorlo">Részletes statisztika</a></div>
        <ul class="history panel">
          ${data.vizsgak.slice(0, VIZSGA_MENU).map((v) => `<li><span>${esc(v.d)} · ${v.n} kérdés</span><span><strong>${v.pct}%</strong> – ${esc(gradesShort(v.pct))}</span></li>`).join('')}
        </ul>
      </section>` : ''}`);
}

/* =========================================================================
 * 5. KVÍZ ÉS PRÓBAVIZSGA
 * ========================================================================= */
/* ---------- Beállító: témák, kérdésszám, extrák ---------- */
const SETUP_KEY = 'hub-gyakorlo-beallitas';   // { kviz | vizsga: { temak: [...] | 'mind', n, mind, extras } }
const COUNT_PRESETS = { kviz: [5, 10, 15, 20, 30, 50], vizsga: [10, 15, 20, 30, 45, 60] };

/** Kis vonalas ikonok a kvízhez (24 × 24) */
const GY_IKON = {
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  tovabb: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  vissza: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  ora: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ujra: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'
};
const gyIkon = (nev, cls = '') => `<svg class="gy-ic${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${GY_IKON[nev]}</svg>`;

/** A Linux-csoporton belül a "Linux: " előtag fölösleges */
function rovidNev(t) {
  const s = t.nev.replace(/^Linux:\s*/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Eddigi eredmény egy témában (legalább 3 válasz után): { pct, szint, ok, ossz } */
function temaEredmeny(stats, id) {
  const s = stats[id];
  if (!s || s.ossz < 3) return null;
  const pct = Math.round((s.ok / s.ossz) * 100);
  return { pct, szint: pct >= 80 ? 'jo' : pct >= 50 ? 'kozepes' : 'gyenge', ok: s.ok, ossz: s.ossz };
}

const gyBox = `<span class="gy-box" aria-hidden="true">${gyIkon('check', 'gy-ic-check')}${gyIkon('minus', 'gy-ic-mixed')}</span>`;

function viewQuizSetup(mode) {
  const isExam = mode === 'vizsga';
  const ids = TEMAK.map((t) => t.id);
  const counts = {};
  KERDESEK.forEach((k) => { counts[k.t] = (counts[k.t] || 0) + 1; });
  const stats = store.get(STAT_KEY, {}).temak || {};

  // Az előző beállítás visszatöltése (ami azóta megszűnt, azt kihagyjuk)
  const saved = (store.get(SETUP_KEY, {}) || {})[mode] || {};
  const savedTemak = Array.isArray(saved.temak) ? saved.temak.filter((id) => ids.includes(id)) : [];
  const selected = new Set(saved.temak === 'mind' || !savedTemak.length ? ids : savedTemak);
  let want = Number(saved.n) > 0 ? Math.round(Number(saved.n)) : (isExam ? 20 : 10);
  let mind = saved.mind === true;
  const savedExtras = saved.extras || {};
  const extras = { parancs: savedExtras.parancs !== false, alhalo: savedExtras.alhalo !== false };
  let count = 0;

  // Témák tantárgyanként
  const groups = [];
  TEMAK.forEach((t) => {
    let g = groups.find((x) => x.nev === t.targy);
    if (!g) groups.push(g = { nev: t.targy, temak: [] });
    g.temak.push(t);
  });

  const topicRow = (t) => {
    const e = temaEredmeny(stats, t.id);
    const n = counts[t.id] || 0;
    return `<button class="gy-topic" type="button" role="checkbox" aria-checked="${selected.has(t.id)}" data-id="${esc(t.id)}"
      aria-label="${esc(t.nev)}, ${n} kérdés${e ? `, eddig ${e.pct}% jó` : ''}">
      ${gyBox}
      <span class="gy-topic-name">${esc(rovidNev(t))}</span>
      ${e ? `<span class="gy-topic-score" data-szint="${e.szint}" title="Eddig ${e.pct}% jó (${e.ok} / ${e.ossz})">${e.pct}%</span>` : ''}
      <span class="gy-topic-count">${n}</span>
    </button>`;
  };

  setView(`
    <div class="gy-wrap">
      ${backLink}
      <div class="page-head">
        <h1 class="page-title">${isExam ? 'Próbavizsga' : 'Kvíz'}</h1>
        <p class="page-sub">${isExam
          ? 'Időre megy, kérdésenként egy perc. Közben nincs visszajelzés; a végén százalékot, jegyet és a hibáid listáját kapod.'
          : 'Minden válasz után rögtön látod a megoldást és a magyarázatot.'}</p>
      </div>

      <div class="gy-setup">
        <section class="panel gy-topics" aria-labelledby="gyTemakCim">
          <div class="gy-sec-head">
            <h2 class="gy-sec-title" id="gyTemakCim">Témák</h2>
            <span class="gy-sec-note" id="topicSum"></span>
            <button class="gy-link" type="button" id="toggleAll"></button>
          </div>
          ${groups.map((g, gi) => `
            <div class="gy-group">
              <button class="gy-group-head" type="button" role="checkbox" aria-checked="true" data-group="${gi}">
                ${gyBox}
                <span class="gy-group-name">${esc(g.nev)}</span>
                <span class="gy-group-meta" data-group-meta="${gi}"></span>
              </button>
              <div class="gy-topic-list">${g.temak.map(topicRow).join('')}</div>
            </div>`).join('')}
        </section>

        <div class="gy-side">
          <section class="panel gy-count" aria-labelledby="gySzamCim">
            <div class="gy-sec-head">
              <h2 class="gy-sec-title" id="gySzamCim">Kérdések száma</h2>
              <div class="gy-stepper">
                <button class="gy-step" type="button" data-step="-1" aria-label="Eggyel kevesebb kérdés">${gyIkon('minus')}</button>
                <output class="gy-count-num" id="countOut" for="countRange" aria-live="polite"></output>
                <button class="gy-step" type="button" data-step="1" aria-label="Eggyel több kérdés">${gyIkon('plus')}</button>
              </div>
            </div>
            <input class="gy-range" id="countRange" type="range" min="1" max="1" step="1" value="1" aria-labelledby="gySzamCim">
            <div class="gy-presets" id="counts">
              ${COUNT_PRESETS[mode].map((n) => `<button class="gy-preset" type="button" data-n="${n}" aria-pressed="false">${n}</button>`).join('')}
              <button class="gy-preset" type="button" data-n="mind" aria-pressed="false"></button>
            </div>
          </section>

          ${isExam ? `
          <section class="panel gy-extras" aria-labelledby="gyExtraCim">
            <h2 class="gy-sec-title" id="gyExtraCim">Kerüljön bele</h2>
            <div id="extras">
              <button class="gy-switch" type="button" role="switch" aria-checked="true" data-id="parancs">
                <span class="gy-switch-text"><b>Parancsbeírás</b><small>IOS-parancsot kell begépelni</small></span>
                <span class="gy-switch-track" aria-hidden="true"><span></span></span>
              </button>
              <button class="gy-switch" type="button" role="switch" aria-checked="true" data-id="alhalo">
                <span class="gy-switch-text"><b>Alhálózat-számítás</b><small>Címet, maszkot kell kiszámolni</small></span>
                <span class="gy-switch-track" aria-hidden="true"><span></span></span>
              </button>
            </div>
            <p id="extrasNote" class="gy-note" hidden>Ezek csak hálózati téma mellett kerülnek a vizsgába.</p>
          </section>` : ''}

          <div class="panel gy-launch">
            <div class="gy-summary">
              <p class="gy-summary-main"><b id="sumN">0</b> kérdés</p>
              <p class="gy-summary-sub" id="sumSub"></p>
            </div>
            <button id="start" class="btn btn-primary gy-start" type="button">Indítás ${gyIkon('tovabb')}</button>
            <p class="gy-hint" id="startHint" hidden>Válassz legalább egy témát.</p>
          </div>
        </div>
      </div>
    </div>`);

  const $ = (sel) => main.querySelector(sel);
  const range = $('#countRange');

  /** Vizsgán: az extrák csak akkor választhatók, ha a kijelölt témák mellett jöhetnek */
  function updateExtras() {
    if (!isExam) return;
    const temak = [...selected];
    const avail = { parancs: vizsgaParancsok(temak).length > 0, alhalo: vizsgaAlhalo(temak) };
    main.querySelectorAll('#extras .gy-switch').forEach((sw) => {
      const ok = avail[sw.dataset.id];
      sw.disabled = !ok;
      sw.setAttribute('aria-checked', String(ok && extras[sw.dataset.id]));
    });
    $('#extrasNote').hidden = avail.parancs && avail.alhalo;
  }

  function update() {
    const max = [...selected].reduce((n, id) => n + (counts[id] || 0), 0);
    count = max ? (mind ? max : Math.min(want, max)) : 0;

    // Témák és csoportfejek
    main.querySelectorAll('.gy-topic').forEach((b) => b.setAttribute('aria-checked', String(selected.has(b.dataset.id))));
    groups.forEach((g, gi) => {
      const sel = g.temak.filter((t) => selected.has(t.id));
      const q = sel.reduce((n, t) => n + (counts[t.id] || 0), 0);
      $(`[data-group="${gi}"]`).setAttribute('aria-checked', !sel.length ? 'false' : sel.length === g.temak.length ? 'true' : 'mixed');
      $(`[data-group-meta="${gi}"]`).textContent = `${sel.length}/${g.temak.length} téma · ${q} kérdés`;
    });
    $('#topicSum').textContent = `${selected.size}/${TEMAK.length}`;
    $('#toggleAll').textContent = selected.size === TEMAK.length ? 'Egyik sem' : 'Mind';

    // Kérdésszám
    range.max = String(Math.max(1, max));
    range.value = String(Math.max(1, count));
    range.disabled = !max;
    range.style.setProperty('--p', `${max > 1 ? ((count - 1) / (max - 1)) * 100 : 100}%`);
    $('#countOut').textContent = String(count);
    $('[data-step="-1"]').disabled = count <= 1;
    $('[data-step="1"]').disabled = count >= max;
    main.querySelectorAll('#counts .gy-preset').forEach((b) => {
      if (b.dataset.n === 'mind') {
        b.textContent = `Mind · ${max}`;
        b.disabled = !max;
        b.setAttribute('aria-pressed', String(mind && max > 0));
      } else {
        const n = Number(b.dataset.n);
        b.disabled = n > max;
        b.setAttribute('aria-pressed', String(!mind && want === n && n <= max));
      }
    });

    // Összegzés
    updateExtras();
    $('#sumN').textContent = String(count);
    const ido = isExam ? `${count} perc időkeret` : `kb. ${Math.max(1, Math.round(count * 0.5))} perc`;
    $('#sumSub').textContent = selected.size ? `${selected.size} témából · ${ido}` : 'Nincs kijelölt téma';
    $('#start').disabled = !count;
    $('#startHint').hidden = selected.size > 0;
  }

  main.querySelector('.gy-setup').addEventListener('click', (e) => {
    const topic = e.target.closest('.gy-topic');
    const group = e.target.closest('[data-group]');
    const preset = e.target.closest('.gy-preset');
    const step = e.target.closest('.gy-step');
    const sw = e.target.closest('.gy-switch');

    if (topic) {
      const id = topic.dataset.id;
      if (selected.has(id)) selected.delete(id); else selected.add(id);
    } else if (group) {
      const g = groups[Number(group.dataset.group)];
      const all = g.temak.every((t) => selected.has(t.id));
      g.temak.forEach((t) => (all ? selected.delete(t.id) : selected.add(t.id)));
    } else if (e.target.closest('#toggleAll')) {
      if (selected.size === TEMAK.length) selected.clear(); else ids.forEach((id) => selected.add(id));
    } else if (preset && !preset.disabled) {
      if (preset.dataset.n === 'mind') mind = true;
      else { want = Number(preset.dataset.n); mind = false; }
    } else if (step && !step.disabled) {
      want = Math.max(1, count + Number(step.dataset.step));
      mind = false;
    } else if (sw && !sw.disabled) {
      extras[sw.dataset.id] = !extras[sw.dataset.id];
    } else if (e.target.closest('#start')) {
      if (!count) return;
      const temak = [...selected];
      const ex = isExam ? extras : {};
      const all = store.get(SETUP_KEY, {}) || {};
      all[mode] = { temak: temak.length === TEMAK.length ? 'mind' : temak, n: want, mind, ...(isExam ? { extras } : {}) };
      store.set(SETUP_KEY, all);
      const n = count;
      startRun(mode, buildItems(temak, n, ex), () => buildItems(temak, n, ex));
      return;
    } else return;
    update();
  });

  range.addEventListener('input', () => {
    want = Number(range.value);
    mind = false;
    update();
  });

  update();
}

/** A próbavizsga extrái csak a hozzájuk illő kvíztémák mellett jöhetnek:
 *  csak Linux-témára nem kerül IOS-parancs és alhálózat-számítás */
const vizsgaParancsok = (temak) => PARANCSFELADATOK.filter((f) => {
  const pt = PARANCSTEMAK.find((t) => t.id === f.t);
  return f.lepesek.length === 1 && Boolean(pt) && (pt.kviz || []).some((id) => temak.includes(id));
});
const vizsgaAlhalo = (temak) => ALHALO_KVIZTEMAK.some((id) => temak.includes(id));

function buildItems(temak, count, extras) {
  const pool = shuffle(KERDESEK.filter((k) => temak.includes(k.t))).map(itemFromQuestion);
  const items = [];

  // Vizsgán a kérdések kb. 15–15%-a parancsbeírás és alhálózat
  const share = Math.max(1, Math.round(count * 0.15));
  if (extras.parancs) {
    items.push(...shuffle(vizsgaParancsok(temak)).slice(0, share).map(itemFromCommand));
  }
  if (extras.alhalo && vizsgaAlhalo(temak)) {
    for (let i = 0; i < share; i++) items.push(itemFromSubnet());
  }

  items.push(...pool.slice(0, Math.max(0, count - items.length)));
  return shuffle(items);
}

/** Feleletválasztós elem a válaszok új sorrendjével (a hibák újragyakorlásához) */
function reshuffle(it) {
  if (it.kind !== 'mc') return it;
  const order = shuffle(it.options.map((_, i) => i));
  return { ...it, options: order.map((i) => it.options[i]), correct: order.indexOf(it.correct) };
}

const kerdesTema = (it) => (it.tema === 'alhalo' ? 'Alhálózat-számítás' : temaNev(it.tema));

/** "3 perc 12 mp" */
function idoTartam(ms) {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 60 ? `${s} mp` : `${Math.floor(s / 60)} perc${s % 60 ? ` ${s % 60} mp` : ''}`;
}

const szintSzazalek = (pct) => (pct >= 80 ? 'jo' : pct >= 50 ? 'kozepes' : 'gyenge');

/** Kvíz és próbavizsga futtatása. ujra(): ugyanilyen beállítású új kérdéssor (az eredménynél) */
function startRun(mode, items, ujra) {
  if (!items.length) return;
  const isExam = mode === 'vizsga';
  const total = items.length;
  const segmented = total <= 40;               // ennél több kérdésnél sima csík a szakaszos helyett
  const run = {
    items,
    idx: 0,
    answers: items.map(() => null),
    shown: items.map(() => false),            // kvíz: megmutattuk-e már a megoldást
    start: Date.now(),
    deadline: isExam ? Date.now() + total * 60000 : 0
  };
  let lastIdx = -1;

  const answered = (i) => run.answers[i] !== null && run.answers[i] !== '';
  const isOk = (i) => answered(i) && run.items[i].check(run.answers[i]);
  const answeredCount = () => run.answers.filter((_, i) => answered(i)).length;

  function timeText() {
    const left = Math.max(0, Math.round((run.deadline - Date.now()) / 1000));
    return { left, text: `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}` };
  }

  /** Haladásjelző: kvízben szakaszonként zöld / piros, vizsgán a szakaszra kattintva oda lehet ugrani */
  function trackHtml() {
    if (!segmented) {
      const done = isExam ? answeredCount() : run.shown.filter(Boolean).length;
      return `<div class="gy-bar" role="progressbar" aria-label="Haladás" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}">
        <span style="width:${(done / total) * 100}%"></span></div>`;
    }
    return `<div class="gy-track">${run.items.map((_, i) => {
      let st = '';
      if (!isExam && run.shown[i]) st = isOk(i) ? 'ok' : 'bad';
      else if (isExam && answered(i)) st = 'done';
      const attrs = `${st ? ` data-state="${st}"` : ''}${i === run.idx ? ' aria-current="step"' : ''}`;
      return isExam
        ? `<button class="gy-seg" type="button" data-go="${i}"${attrs} aria-label="${i + 1}. kérdés${answered(i) ? ', megválaszolva' : ''}"></button>`
        : `<span class="gy-seg"${attrs}></span>`;
    }).join('')}</div>`;
  }

  function render() {
    const item = run.items[run.idx];
    const ans = run.answers[run.idx];
    const shown = run.shown[run.idx];
    const ok = shown && isOk(run.idx);
    const lastOne = run.idx === total - 1;
    const t = isExam ? timeText() : null;
    const uj = run.idx !== lastIdx;
    lastIdx = run.idx;

    let body = '';
    if (item.kind === 'mc') {
      body = `<div class="gy-answers" role="group" aria-labelledby="gyKerdes">${item.options.map((o, i) => {
        let state = '';
        if (shown && i === item.correct) state = 'ok';
        else if (shown && i === ans) state = 'bad';
        else if (shown) state = 'dim';
        else if (i === ans) state = 'picked';
        const key = state === 'ok' ? gyIkon('check') : state === 'bad' ? gyIkon('x') : String(i + 1);
        return `<button class="gy-answer" type="button" data-i="${i}"${state ? ` data-state="${state}"` : ''}${shown ? ' disabled' : ''}${!shown && isExam ? ` aria-pressed="${i === ans}"` : ''}>
          <span class="gy-key" aria-hidden="true">${key}</span><span class="gy-answer-text">${rich(o)}</span></button>`;
      }).join('')}</div>`;
    } else {
      const state = shown ? (ok ? 'ok' : 'bad') : '';
      body = `<form class="gy-typed" id="typed">
        <input id="typedInput" class="field${item.mono ? ' mono' : ''}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
          aria-labelledby="gyKerdes" placeholder="${item.prompt ? 'Írd be a parancsot' : 'Írd be a választ'}" value="${esc(ans || '')}"${state ? ` data-state="${state}"` : ''}${shown ? ' readonly' : ''}>
        ${isExam || shown ? '' : '<button class="btn btn-primary" type="submit">Ellenőrzés</button>'}
      </form>`;
    }

    const skipped = shown && !answered(run.idx);
    const feedback = shown ? `
      <div class="gy-feedback" data-ok="${ok}" role="status">
        <p class="gy-fb-title">${gyIkon(ok ? 'check' : 'x')}${ok ? 'Helyes!' : skipped ? 'Kihagytad' : 'Nem jó'}</p>
        ${!ok && (item.kind !== 'mc' || skipped) ? `<p class="gy-fb-sol">Helyes válasz: <span class="${item.mono ? 'mono' : 'gy-strong'}">${item.kind === 'mc' ? rich(item.solution) : esc(item.solution)}</span></p>` : ''}
        ${item.m ? `<p class="gy-fb-m">${rich(item.m)}</p>` : ''}
      </div>` : '';

    let actions;
    if (isExam) {
      const done = answeredCount();
      actions = `
        <button class="btn" type="button" id="prev" aria-label="Előző kérdés"${run.idx === 0 ? ' disabled' : ''}>${gyIkon('vissza')}<span class="gy-hide-xs">Előző</span></button>
        <span class="gy-actions-note">${done} / ${total} megválaszolva</span>
        ${lastOne ? '' : `<button class="btn btn-primary" type="button" id="next">Következő ${gyIkon('tovabb')}</button>`}
        <button class="btn${lastOne ? ' btn-primary' : ''}" type="button" id="finish">Befejezés</button>`;
    } else {
      actions = `
        <span class="gy-keys">${shown ? '<kbd>Enter</kbd> tovább' : item.kind === 'mc' ? '<kbd>1</kbd>–<kbd>4</kbd> válasz' : '<kbd>Enter</kbd> ellenőrzés'}</span>
        ${shown
          ? `<button class="btn btn-primary" type="button" id="next">${lastOne ? 'Eredmény' : 'Tovább'} ${gyIkon('tovabb')}</button>`
          : '<button class="btn gy-ghost" type="button" id="skip">Nem tudom</button>'}`;
    }

    main.innerHTML = `
      <div class="gy-run" data-mode="${mode}">
        <div class="gy-run-head">
          <button class="icon-btn gy-exit" type="button" id="exit" aria-label="Kilépés" title="Kilépés">${gyIkon('x')}</button>
          ${trackHtml()}
          <span class="gy-pos" aria-label="${run.idx + 1}. kérdés a ${total}-ből"><b>${run.idx + 1}</b>/${total}</span>
          ${isExam ? `<span class="gy-timer"${t.left <= 60 ? ' data-low' : ''}>${gyIkon('ora')}<span id="timer">${t.text}</span></span>` : ''}
        </div>
        <article class="panel gy-card${uj ? ' gy-enter' : ''}">
          <div class="gy-q-meta">
            <span class="gy-tag">${esc(kerdesTema(item))}</span>
            ${item.kind === 'typed' ? '<span class="gy-kind">beírós</span>' : ''}
          </div>
          <h1 class="gy-q" id="gyKerdes">${rich(item.q)}</h1>
          ${item.prompt ? `<p class="gy-prompt">Itt állsz: <span class="mono">${esc(item.prompt)}</span></p>` : ''}
          ${body}
          ${feedback}
        </article>
        <div class="gy-actions">${actions}</div>
      </div>`;

    const input = main.querySelector('#typedInput');
    if (input && !shown) input.focus({ preventScroll: true });
    else if (shown) {
      main.querySelector('#next').focus({ preventScroll: true });
      latszon();
    }
    if (uj) window.scrollTo(0, 0);
  }

  /** A megoldás után a visszajelzés és a Tovább gomb is látsszon. Telefonon a gombsor
   *  alul ragad, ott a visszajelzés alja ne csússzon alá. */
  function latszon() {
    const fb = main.querySelector('.gy-feedback');
    const bar = main.querySelector('.gy-actions');
    if (!fb || !bar) return;
    const ragad = getComputedStyle(bar).position === 'sticky';
    const kell = ragad
      ? fb.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 12
      : bar.getBoundingClientRect().bottom - window.innerHeight + 16;
    if (kell > 0) {
      const sima = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
      window.scrollBy({ top: kell, behavior: sima ? 'smooth' : 'auto' });
    }
  }

  /** Kvíz: a válasz lezárása és a megoldás megmutatása (kihagyásnál válasz nélkül) */
  function reveal(skip) {
    if (run.shown[run.idx] || (!skip && !answered(run.idx))) return;
    if (skip) run.answers[run.idx] = null;
    run.shown[run.idx] = true;
    addStat(run.items[run.idx].tema, isOk(run.idx), 'kviz');
    render();
  }

  function go(step) {
    const next = run.idx + step;
    if (next < 0) return;
    if (next >= total) { if (!isExam) finish(); return; }   // vizsgát csak a Befejezés gomb zár le
    run.idx = next;
    render();
  }

  function leave() {
    const started = isExam ? answeredCount() > 0 : run.shown.some(Boolean);
    const msg = isExam ? 'Kilépsz a próbavizsgából? Az eddigi válaszaid nem lesznek kiértékelve.' : 'Kilépsz a kvízből? Ennek a körnek nem lesz összesítése.';
    if (started && !window.confirm(msg)) return;
    if (location.hash === `#${mode}`) viewQuizSetup(mode); else location.hash = mode;
  }

  function finish() {
    const good = run.items.filter((_, i) => isOk(i)).length;
    const pct = Math.round((good / total) * 100);
    const ms = Date.now() - run.start;

    if (isExam) {
      addStats(run.items.map((it, i) => ({ tema: it.tema, ok: isOk(i) })), 'vizsga');
      const data = store.get(STAT_KEY, {});
      data.vizsgak = [{ d: dayKey(), pct, n: total }, ...(data.vizsgak || [])].slice(0, VIZSGA_MAX);
      store.set(STAT_KEY, data);
    }

    const all = run.items.map((it, i) => ({ it, i, ok: isOk(i) }));
    const wrong = all.filter((x) => !x.ok);

    // Témánkénti bontás
    const perTopic = new Map();
    all.forEach(({ it, ok }) => {
      const k = kerdesTema(it);
      const e = perTopic.get(k) || { ok: 0, n: 0 };
      e.n += 1;
      if (ok) e.ok += 1;
      perTopic.set(k, e);
    });

    const szint = szintSzazalek(pct);
    const cim = pct === 100 ? 'Hibátlan!' : pct >= 85 ? 'Kiváló eredmény' : pct >= 70 ? 'Jó munka'
      : pct >= 50 ? 'Megy ez, de van még mit gyakorolni' : 'Ezt még érdemes átnézni';
    const KOR = 326.73;                       // 2π · 52, a gyűrű kerülete

    const reviewHtml = (list) => list.map(({ it, i, ok }) => {
      const given = !answered(i) ? '<span class="faint">nem válaszoltál</span>'
        : it.kind === 'mc' ? rich(it.options[run.answers[i]]) : `<span class="mono">${esc(run.answers[i])}</span>`;
      const sol = it.kind === 'mc' ? rich(it.solution) : `<span class="mono">${esc(it.solution)}</span>`;
      return `<article class="gy-rv" data-ok="${ok}">
        <div class="gy-rv-top"><span class="gy-rv-mark">${gyIkon(ok ? 'check' : 'x')}</span>${i + 1}. kérdés · ${esc(kerdesTema(it))}</div>
        <p class="gy-rv-q">${rich(it.q)}</p>
        <dl class="gy-rv-a">
          ${ok ? '' : `<dt class="bad">Te</dt><dd${answered(i) ? ' class="gy-rv-given"' : ''}>${given}</dd>`}
          <dt class="ok">Helyes</dt><dd>${sol}</dd>
        </dl>
        ${it.m ? `<p class="gy-rv-m">${rich(it.m)}</p>` : ''}
      </article>`;
    }).join('');

    setView(`
      <div class="gy-result">
        ${backLink}
        <section class="panel gy-score-card">
          <div class="gy-ring" data-szint="${szint}">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle class="gy-ring-bg" cx="60" cy="60" r="52"/>
              ${pct ? `<circle class="gy-ring-fg" cx="60" cy="60" r="52" style="stroke-dashoffset:${(KOR * (1 - pct / 100)).toFixed(2)}"/>` : ''}
            </svg>
            <span class="gy-ring-num">${pct}%</span>
          </div>
          <div class="gy-score-body">
            <p class="eyebrow">${isExam ? 'Próbavizsga eredménye' : 'Kvíz eredménye'}</p>
            <h1 class="gy-score-title">${cim}</h1>
            <p class="gy-score-sub">${good} jó válasz ${total} kérdésből · ${idoTartam(ms)}</p>
          </div>
          ${isExam ? `<dl class="grades gy-grades">${JEGYHATAROK.map((j) => `
            <div>
              <dt>${j.nev} <span class="faint">(${j.hatarok.join(' / ')}%)</span></dt>
              <dd>${esc(grade(pct, j.hatarok))}</dd>
            </div>`).join('')}</dl>` : ''}
          <div class="gy-score-actions">
            ${ujra ? `<button class="btn btn-primary" type="button" id="again">${gyIkon('ujra')}Új ${isExam ? 'próbavizsga' : 'kör'} ugyanígy</button>` : ''}
            ${wrong.length ? `<button class="btn${ujra ? '' : ' btn-primary'}" type="button" id="retryWrong">Hibák gyakorlása (${wrong.length})</button>` : ''}
            <button class="btn" type="button" id="settings">Beállítások</button>
          </div>
        </section>

        ${perTopic.size > 1 ? `
          <section class="section gy-topics-result">
            <div class="section-head"><h2 class="section-title">Témánként</h2></div>
            <div class="panel gy-breakdown">
              ${[...perTopic].sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([nev, e]) => {
                const p = Math.round((e.ok / e.n) * 100);
                return `<div class="gy-bd-row">
                  <span class="gy-bd-name">${esc(nev)}</span>
                  <span class="gy-bd-bar" data-szint="${szintSzazalek(p)}"><span style="width:${p}%"></span></span>
                  <span class="gy-bd-num">${e.ok}/${e.n}</span>
                </div>`;
              }).join('')}
            </div>
          </section>` : ''}

        <section class="section">
          <div class="section-head">
            <h2 class="section-title">Átnézés</h2>
            <div class="gy-tabs" role="group" aria-label="Mit mutasson">
              <button class="gy-tab" type="button" data-szuro="hibak" aria-pressed="${wrong.length > 0}"${wrong.length ? '' : ' disabled'}>Hibák · ${wrong.length}</button>
              <button class="gy-tab" type="button" data-szuro="mind" aria-pressed="${!wrong.length}">Összes · ${total}</button>
            </div>
          </div>
          ${wrong.length ? '' : '<p class="gy-perfect">Hibátlan kör – nincs mit javítani. Az összes kérdést alább átnézheted.</p>'}
          <div class="gy-review" id="review">${reviewHtml(wrong.length ? wrong : all)}</div>
        </section>
      </div>`);

    const $ = (sel) => main.querySelector(sel);
    if ($('#again')) $('#again').addEventListener('click', () => startRun(mode, ujra(), ujra));
    if ($('#retryWrong')) {
      const hibak = wrong.map((x) => x.it);
      const again = () => hibak.map(reshuffle);
      $('#retryWrong').addEventListener('click', () => startRun('kviz', again(), again));
    }
    $('#settings').addEventListener('click', () => {
      if (location.hash === `#${mode}`) viewQuizSetup(mode); else location.hash = mode;
    });
    main.querySelector('.gy-tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.gy-tab');
      if (!tab || tab.disabled) return;
      main.querySelectorAll('.gy-tab').forEach((b) => b.setAttribute('aria-pressed', String(b === tab)));
      $('#review').innerHTML = reviewHtml(tab.dataset.szuro === 'mind' ? all : wrong);
    });
    window.scrollTo(0, 0);
  }

  /* Eseménykezelés: egy helyen, a main elemen */
  function onClick(e) {
    const answer = e.target.closest('.gy-answer');
    if (answer && !run.shown[run.idx]) {
      run.answers[run.idx] = Number(answer.dataset.i);
      if (isExam) render(); else reveal();
      return;
    }
    const seg = e.target.closest('[data-go]');
    if (seg) { run.idx = Number(seg.dataset.go); render(); return; }
    if (e.target.closest('#next')) go(1);
    else if (e.target.closest('#prev')) go(-1);
    else if (e.target.closest('#skip')) reveal(true);
    else if (e.target.closest('#exit')) leave();
    else if (e.target.closest('#finish')) {
      const open = total - answeredCount();
      if (!open || window.confirm(`Még ${open} kérdésre nem válaszoltál. Biztosan befejezed?`)) finish();
    }
  }

  function onInput(e) {
    if (e.target.id !== 'typedInput') return;
    run.answers[run.idx] = e.target.value;
    if (!isExam) return;
    // Vizsgán a számláló és a szakasz a beírással együtt frissül
    const note = main.querySelector('.gy-actions-note');
    if (note) note.textContent = `${answeredCount()} / ${total} megválaszolva`;
    const seg = main.querySelector(`.gy-seg[data-go="${run.idx}"]`);
    if (seg) {
      if (answered(run.idx)) seg.setAttribute('data-state', 'done'); else seg.removeAttribute('data-state');
    }
  }

  function onSubmit(e) {
    if (e.target.id !== 'typed') return;
    e.preventDefault();
    if (isExam) go(1); else reveal();
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = e.target.tagName === 'INPUT';
    const item = run.items[run.idx];
    if (!typing && item.kind === 'mc' && /^[1-4]$/.test(e.key) && !run.shown[run.idx]) {
      const i = Number(e.key) - 1;
      if (i < item.options.length) {
        run.answers[run.idx] = i;
        if (isExam) render(); else reveal();
      }
    } else if (!typing && isExam && e.key === 'ArrowRight') go(1);
    else if (!typing && isExam && e.key === 'ArrowLeft') go(-1);
  }

  main.addEventListener('click', onClick);
  main.addEventListener('input', onInput);
  main.addEventListener('submit', onSubmit);
  document.addEventListener('keydown', onKey);

  const timer = isExam ? setInterval(() => {
    const t = timeText();
    const el = document.getElementById('timer');
    if (el) {
      el.textContent = t.text;
      if (t.left <= 60) el.parentElement.setAttribute('data-low', '');
    }
    if (t.left <= 0) finish();
  }, 1000) : 0;

  if (cleanup) cleanup();
  cleanup = () => {
    main.removeEventListener('click', onClick);
    main.removeEventListener('input', onInput);
    main.removeEventListener('submit', onSubmit);
    document.removeEventListener('keydown', onKey);
    if (timer) clearInterval(timer);
  };

  render();
  window.scrollTo(0, 0);
}

/* =========================================================================
 * 6. TERMINÁL
 * ========================================================================= */
function viewTerminal() {
  const selected = new Set(PARANCSTEMAK.map((t) => t.id));
  const counts = {};
  PARANCSFELADATOK.forEach((f) => { counts[f.t] = (counts[f.t] || 0) + 1; });

  let queue = [];
  let task = null;
  let step = 0;
  let tries = 0;
  let helped = false;
  let lines = [];                    // { cls, html }
  const score = { ok: 0, ossz: 0 };

  setView(`
    <div class="stage">
      ${backLink}
      <div class="page-head">
        <h1 class="page-title">Terminál</h1>
        <p class="page-sub">Írd be a feladathoz tartozó parancsokat, soronként Enterrel. Rövidítve is jó, ahogy az IOS-ben: <code>conf t</code>, <code>int g0/0</code>, <code>sh ip int br</code>.</p>
      </div>
      ${chipsHtml(PARANCSTEMAK, selected, counts)}
      <div class="panel" style="margin-top:16px">
        <p id="tTopic" class="q-topic"></p>
        <h2 id="tTask" class="q-text"></h2>
        <div class="term">
          <div class="term-head"><span>IOS terminál</span><span id="tScore"></span></div>
          <div id="tBody" class="term-body">
            <div id="tLines"></div>
            <form id="tForm" class="term-input-row">
              <label id="tPrompt" class="p" for="tInput"></label>
              <input id="tInput" class="term-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Parancs">
            </form>
          </div>
        </div>
        <p id="tSteps" class="term-steps"></p>
      </div>
      <div class="stage-foot">
        <button id="tHelp" class="btn" type="button">Megoldás mutatása</button>
        <button id="tNext" class="btn" type="button">Másik feladat</button>
      </div>
    </div>`);

  const el = (id) => main.querySelector(`#${id}`);

  function draw() {
    const done = step >= task.lepesek.length;
    el('tTopic').textContent = temaNev(task.t);
    el('tTask').textContent = task.q;
    el('tLines').innerHTML = lines.map((l) => `<div class="term-line ${l.cls}">${l.html}</div>`).join('');
    el('tForm').hidden = done;
    el('tPrompt').textContent = done ? '' : task.lepesek[step].p;
    el('tSteps').textContent = done
      ? (helped ? 'Kész – de segítséggel. Ez a feladat még előjön.' : 'Kész, hibátlanul!')
      : `${step + 1}. lépés (összesen ${task.lepesek.length})`;
    el('tScore').textContent = score.ossz ? `${score.ok} / ${score.ossz} segítség nélkül` : '';
    el('tHelp').disabled = done;
    el('tNext').textContent = done ? 'Következő feladat' : 'Másik feladat';
    el('tNext').classList.toggle('btn-primary', done);
    el('tBody').scrollTop = el('tBody').scrollHeight;
    if (!done) el('tInput').focus();
    else el('tNext').focus();
  }

  function nextTask() {
    if (!queue.length) queue = shuffle(PARANCSFELADATOK.filter((f) => selected.has(f.t)));
    task = queue.shift();
    step = 0;
    tries = 0;
    helped = false;
    lines = [];
    draw();
  }

  function advance() {
    step += 1;
    tries = 0;
    if (step >= task.lepesek.length) {
      score.ossz += 1;
      if (!helped) score.ok += 1;
      else queue.push(task);                         // amit segítséggel oldott meg, visszakerül a sor végére
      addStat(task.t, !helped, 'parancs');
      lines.push({ cls: 'done', html: helped ? '✓ Kész (segítséggel)' : '✓ Kész' });
    }
  }

  function onSubmit(e) {
    if (e.target.id !== 'tForm') return;
    e.preventDefault();
    const input = el('tInput');
    const value = input.value.trim();
    if (!value) return;
    const cur = task.lepesek[step];
    lines.push({ cls: '', html: `<span class="p">${esc(cur.p)}</span> ${esc(value)}` });
    input.value = '';

    if (IOS.match(cur.c, value)) {
      advance();
    } else {
      tries += 1;
      lines.push({ cls: 'err', html: '% Invalid input – ez nem a várt parancs.' });
      if (tries === 2) lines.push({ cls: 'hint', html: 'Tipp: nézd meg, jó módban vagy-e (a prompt mutatja), és nem hiányzik-e egy paraméter.' });
    }
    draw();
  }

  function onClick(e) {
    if (e.target.closest('#tNext')) nextTask();
    else if (e.target.closest('#tHelp')) {
      const cur = task.lepesek[step];
      helped = true;
      lines.push({ cls: 'hint', html: `Megoldás: <span class="p">${esc(cur.p)}</span> ${esc(IOS.display(cur.c))}` });
      advance();
      draw();
    } else if (e.target.closest('#tBody') && step < task.lepesek.length) {
      el('tInput').focus();
    }
  }

  main.addEventListener('submit', onSubmit);
  main.addEventListener('click', onClick);
  bindChips(main.querySelector('[data-chips]'), selected, () => { queue = []; nextTask(); });

  cleanup = () => {
    main.removeEventListener('submit', onSubmit);
    main.removeEventListener('click', onClick);
  };

  nextTask();
}

/* =========================================================================
 * 7. ALHÁLÓZAT-GYAKORLÓ
 * ========================================================================= */
function viewSubnet() {
  let s = null;
  let checked = false;
  const score = { ok: 0, ossz: 0 };

  setView(`
    <div class="stage">
      ${backLink}
      <div class="page-head">
        <h1 class="page-title">Alhálózat-számítás</h1>
        <p class="page-sub">Töltsd ki mind a hét mezőt, aztán ellenőrizd. Számológép nélkül az igazi – a vizsgán sem lesz.</p>
      </div>
      <form id="sForm" class="panel" autocomplete="off">
        <p class="eyebrow">A megadott cím</p>
        <p id="sGiven" class="subnet-given"></p>
        <div class="subnet-grid">
          ${SUBNET_FIELDS.map(([key, label]) => `
            <div>
              <label class="label" for="s-${key}">${label}</label>
              <input id="s-${key}" class="field mono" type="text" inputmode="${key === 'hosts' ? 'numeric' : 'decimal'}" data-key="${key}" spellcheck="false">
              <p class="subnet-fix" data-fix="${key}"></p>
            </div>`).join('')}
        </div>
        <div class="stage-foot">
          <span id="sScore" class="faint mono"></span>
          <div class="btn-row">
            <button id="sNew" class="btn" type="button">Új feladat</button>
            <button id="sCheck" class="btn btn-primary" type="submit">Ellenőrzés</button>
          </div>
        </div>
      </form>
      <p class="section-note" style="margin-top:14px">Elakadtál? A <a href="../parancstar/#cmd-subnet-calc">parancstár alhálózat-kalkulátora</a> megmutatja a számolást, a maszktáblázat pedig ott van alatta.</p>
    </div>`);

  const form = main.querySelector('#sForm');

  function newTask() {
    s = randomSubnet();
    checked = false;
    main.querySelector('#sGiven').textContent = `${s.ip} /${s.prefix}`;
    form.querySelectorAll('.field').forEach((f) => {
      f.value = '';
      f.removeAttribute('data-state');
      f.readOnly = false;
    });
    form.querySelectorAll('.subnet-fix').forEach((p) => { p.textContent = ''; });
    main.querySelector('#sCheck').disabled = false;
    main.querySelector('#sScore').textContent = score.ossz ? `${score.ok} / ${score.ossz} hibátlan` : '';
    form.querySelector('.field').focus();
  }

  function onSubmit(e) {
    e.preventDefault();
    if (checked) return;
    checked = true;
    let allOk = true;
    form.querySelectorAll('.field').forEach((f) => {
      const key = f.dataset.key;
      const ok = norm(f.value).replace(/\s/g, '') === s[key];
      if (!ok) allOk = false;
      f.dataset.state = ok ? 'ok' : 'bad';
      f.readOnly = true;
      form.querySelector(`[data-fix="${key}"]`).textContent = ok ? '' : `helyesen: ${s[key]}`;
    });
    score.ossz += 1;
    if (allOk) score.ok += 1;
    addStat('alhalo', allOk, 'alhalo');
    main.querySelector('#sCheck').disabled = true;
    main.querySelector('#sScore').textContent = `${allOk ? 'Hibátlan! ' : ''}${score.ok} / ${score.ossz} hibátlan`;
    main.querySelector('#sNew').focus();
  }

  form.addEventListener('submit', onSubmit);
  main.querySelector('#sNew').addEventListener('click', newTask);
  newTask();
}

/* =========================================================================
 * 8. TANULÓKÁRTYÁK (Leitner-dobozok)
 * Doboz 1–5; jó válasz után egy dobozzal feljebb kerül, és csak ennyi nap
 * múlva jön újra: 1, 3, 7, 14, 30. Rossz válasz után vissza az 1-es dobozba,
 * és a kör végén még egyszer előjön.
 * ========================================================================= */
const BOX_DAYS = [0, 1, 3, 7, 14, 30];
let cardCache = null;

/** Saját kártyák + a parancstár magyarázott sorai (magyarázat → parancs) */
function allCards() {
  if (cardCache) return cardCache;
  const cards = KARTYAK.map((k) => ({ id: `${k.t}|${k.e}`, deck: k.t, front: k.e, back: k.h, ctx: '' }));

  if (typeof COMMANDS !== 'undefined') {
    COMMANDS.forEach((item) => {
      (item.blocks || []).forEach((b) => {
        if (b.lang !== 'ios' && b.lang !== 'pc') return;
        b.code.split('\n').forEach((raw) => {
          const m = raw.replace(/\s+$/, '').match(/^(.*?\S)\s+\/\/\s+(.*)$/);
          if (!m) return;
          const cmd = m[1].trim();
          cards.push({ id: `pt|${item.id}|${cmd}`, deck: `pt-${item.category}`, front: m[2], back: cmd, ctx: item.title, mono: true });
        });
      });
    });
  }
  // Linux parancstár: a magyarázott parancssorok; a {{KITÖLTHETŐ}} részek az alapértékkel
  if (typeof LINUX_COMMANDS !== 'undefined') {
    const defs = Object.fromEntries((typeof VALTOZOK !== 'undefined' ? VALTOZOK : []).map((v) => [v.key, v.def]));
    const fill = (s) => s.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => defs[k] || m);
    LINUX_COMMANDS.forEach((item) => {
      (item.blocks || []).forEach((b) => {
        if (b.lang !== 'bash' && b.lang !== 'sql') return;
        b.code.split('\n').forEach((raw) => {
          const m = raw.replace(/\s+$/, '').match(/^(.*?\S)\s+\/\/\s+(.*)$/);
          if (!m) return;
          const cmd = fill(m[1].trim());
          cards.push({ id: `lx|${item.id}|${cmd}`, deck: `lx-${item.category}`, front: fill(m[2]), back: cmd, ctx: fill(item.title), mono: true });
        });
      });
    });
  }
  cardCache = cards;
  return cards;
}

function allDecks() {
  const decks = PAKLIK.slice();
  const add = (cats, prefix, label) => cats.forEach((c) => {
    if (allCards().some((k) => k.deck === `${prefix}-${c.id}`)) decks.push({ id: `${prefix}-${c.id}`, nev: `${label}: ${c.label}` });
  });
  if (typeof LINUX_CATEGORIES !== 'undefined') add(LINUX_CATEGORIES, 'lx', 'Linux');
  if (typeof CATEGORIES !== 'undefined') add(CATEGORIES, 'pt', 'Cisco');
  return decks;
}

/** Esedékes kártyák: a már látottak (lejárt határidővel) és az újak külön */
function dueCards(cards, state) {
  const today = dayKey();
  const seen = [];
  const fresh = [];
  cards.forEach((c) => {
    const s = state[c.id];
    if (!s) fresh.push(c);
    else if (s.d <= today) seen.push(c);
  });
  return { seen, fresh };
}

function viewCards() {
  const decks = allDecks();
  const selected = new Set(PAKLIK.map((p) => p.id));
  const counts = {};
  allCards().forEach((c) => { counts[c.deck] = (counts[c.deck] || 0) + 1; });

  function setup() {
    setView(`
      <div class="stage">
        ${backLink}
        <div class="page-head">
          <h1 class="page-title">Tanulókártyák</h1>
          <p class="page-sub">Gondold végig a választ, fordítsd meg a kártyát, és mondd meg őszintén, tudtad-e. Amit tudtál, egyre ritkábban jön elő; amit nem, az holnap megint.</p>
        </div>
        <div class="panel setup">
          <div class="setup-group">
            <span class="label">Paklik</span>
            ${chipsHtml(decks, selected, counts)}
          </div>
          <div class="setup-group">
            <span class="label">Hol tartanak a kijelölt paklik kártyái</span>
            <div id="boxes" class="boxes"></div>
          </div>
          <div class="btn-row">
            <button id="cStart" class="btn btn-primary" type="button"></button>
          </div>
        </div>
      </div>`);

    const refresh = () => {
      const state = store.get(CARD_KEY, {});
      const cards = allCards().filter((c) => selected.has(c.deck));
      const boxes = [0, 0, 0, 0, 0, 0];
      cards.forEach((c) => { boxes[state[c.id] ? state[c.id].b : 0] += 1; });
      main.querySelector('#boxes').innerHTML = ['új', '1.', '2.', '3.', '4.', '5.']
        .map((label, i) => `<span><b>${boxes[i]}</b>${label}</span>`).join('');
      const { seen, fresh } = dueCards(cards, state);
      const n = Math.min(20, seen.length + fresh.length);
      const btn = main.querySelector('#cStart');
      btn.disabled = n === 0;
      btn.textContent = n ? `Indítás – ${n} kártya` : 'Mára nincs több ismételnivaló';
    };

    bindChips(main.querySelector('[data-chips]'), selected, refresh);
    main.querySelector('#cStart').addEventListener('click', session);
    refresh();
  }

  function session() {
    const state = store.get(CARD_KEY, {});
    const { seen, fresh } = dueCards(allCards().filter((c) => selected.has(c.deck)), state);
    // Előbb az ismétlés, utána az újak; egy körben legfeljebb 20 kártya
    let queue = [...shuffle(seen), ...shuffle(fresh)].slice(0, 20);
    const first = queue.length;                    // ennyi kártyával indul a kör
    let total = first;                             // a tévesztett kártyák a kör végén még egyszer előjönnek
    const retried = new Set();
    let known = 0;
    let flipped = false;

    function draw() {
      if (!queue.length) {
        setView(`
          <div class="stage">
            <div class="panel">
              <p class="eyebrow">Kör vége</p>
              <p class="result-score">${known} / ${first}</p>
              <p class="result-sub">kártyát tudtál elsőre. A többi holnap újra előjön.</p>
              <div class="btn-row" style="margin-top:16px">
                <button class="btn btn-primary" type="button" id="cMore">Még egy kör</button>
                <a class="btn" href="#">Vissza a gyakorlóhoz</a>
              </div>
            </div>
          </div>`, null);
        main.querySelector('#cMore').addEventListener('click', setup);
        return;
      }
      const c = queue[0];
      main.innerHTML = `
        <div class="stage">
          <div class="progress-line">
            <span>${total - queue.length + 1} / ${total}</span>
            <div class="bar"><span style="width:${((total - queue.length) / total) * 100}%"></span></div>
          </div>
          <button id="flash" class="flash" type="button" aria-live="polite">
            <span>
              ${c.ctx ? `<span class="flash-ctx">${esc(c.ctx)}</span><br>` : ''}
              <span class="flash-front">${esc(c.front)}</span>
              ${flipped
                ? `<span class="flash-back" style="display:block${c.mono ? '' : ';font-family:var(--font-ui)'}">${esc(c.back)}</span>`
                : '<span class="flash-hint" style="display:block">Kattints vagy nyomj szóközt a megfordításhoz</span>'}
            </span>
          </button>
          <div class="stage-foot">
            <a class="btn" href="#">Kilépés</a>
            ${flipped ? `<div class="btn-row">
              <button class="btn" type="button" id="cNo"><kbd>1</kbd> Nem tudtam</button>
              <button class="btn btn-primary" type="button" id="cYes"><kbd>2</kbd> Tudtam</button>
            </div>` : '<span></span>'}
          </div>
        </div>`;
    }

    function answer(ok) {
      const c = queue.shift();
      const st = store.get(CARD_KEY, {});
      const box = ok ? Math.min(5, ((st[c.id] && st[c.id].b) || 0) + 1) : 1;
      const due = new Date();
      due.setDate(due.getDate() + (ok ? BOX_DAYS[box] : 1));
      st[c.id] = { b: box, d: dayKey(due) };
      store.set(CARD_KEY, st);
      Haladas.naploz('gy-kartya', ok ? 1 : 0, 1);
      if (ok && !retried.has(c.id)) known += 1;
      if (!ok && !retried.has(c.id)) {
        retried.add(c.id);
        queue.push(c);
        total += 1;
      }
      flipped = false;
      draw();
    }

    function flip() {
      if (flipped || !queue.length) return;
      flipped = true;
      draw();
    }

    function onClick(e) {
      if (e.target.closest('#flash')) flip();
      else if (e.target.closest('#cYes')) answer(true);
      else if (e.target.closest('#cNo')) answer(false);
    }

    function onKey(e) {
      if (!queue.length) return;
      if (e.target.closest('a')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (!flipped) { e.preventDefault(); flip(); }
      } else if (flipped && e.key === '1') answer(false);
      else if (flipped && e.key === '2') answer(true);
    }

    setView('', () => {
      main.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    });
    main.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    draw();
  }

  setup();
}

/* =========================================================================
 * 9. ÚTVONAL
 * #            menü
 * #kviz        kvíz beállítása      #kviz=téma   azonnal indul a témából (jegyzetek gombja)
 * #parancs  #alhalo  #kartyak  #vizsga
 * ========================================================================= */
function route() {
  let hash = '';
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch (e) { hash = ''; }
  const [view, arg] = hash.split('=');

  if (view === 'kviz' && arg && TEMAK.some((t) => t.id === arg)) {
    setView('');
    startRun('kviz', buildItems([arg], 10, {}), () => buildItems([arg], 10, {}));
  } else if (view === 'kviz' || view === 'vizsga') viewQuizSetup(view);
  else if (view === 'parancs') viewTerminal();
  else if (view === 'alhalo') viewSubnet();
  else if (view === 'kartyak') viewCards();
  else viewMenu();

  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
