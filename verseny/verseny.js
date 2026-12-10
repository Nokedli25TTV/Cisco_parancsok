'use strict';

/* =========================================================================
 * Verseny – verseny.js
 * Felkészítő az OSZTV írásbeli fordulójára, két szakmához:
 *   – Informatikai rendszer- és alkalmazás-üzemeltető technikus (5 0612 12 02),
 *     alapértelmezett: egy feladatsor, 60 kérdés, 60 perc, 120 pont
 *   – Infokommunikációs hálózatépítő és -üzemeltető technikus (5 0612 12 01):
 *     négy feladatsor, 4 × 30 perc, 200 pont
 *
 * 1. Segédek, tárolás
 * 2. Kérdések egységes alakra hozása, pontozás, feladatsor összeállítása
 * 3. Közös HTML-darabok (kérdéskártya, ábra, átnézés)
 * 4. Menü
 * 5. Próbaverseny: beállítás, futás, eredmény
 * 6. Gyakorlás (témakör és számolás, azonnali visszajelzéssel)
 * 7. Útvonal (hash)
 *
 * Tartalom: feladatok.js és generatorok.js (infokommunikációs bank és
 * számolós feladatok), feladatok-rsz.js (rendszerüzemeltető; a közös
 * kérdéseket az előbbiekből veszi át).
 * Haladás: a böngésző tárhelyén (csak ezen az eszközön), szakmánként külön.
 * ========================================================================= */

/* =========================================================================
 * 1. SEGÉDEK, SZAKMÁK, TÁROLÁS
 * ========================================================================= */
const { esc, rich, store, shuffle, dayKey } = Hub;
const main = document.getElementById('main');

const FUTO_KEY = 'hub-verseny-futo';      // a félbehagyott próbaverseny teljes állapota (szakmával)
const SZAKMA_KEY = 'hub-verseny-szakma';  // a kiválasztott szakma id-je

/* Szakmánként: tartalom, tárolási kulcs és a próbaverseny formája.
 * statKey: { temak: { id: { ok, ossz } }, vizsgak: [{ d, tipus, pont, max, perc }] }
 *
 * forma 'reszenkent' (infokom): minden rész külön feladatsor, saját idővel
 *   (r.perc), 15 kétpontos + 5 négypontos kérdés; a jelölés arányos pontot ér.
 * forma 'egyben' (rsz): egy feladatsor, benne a részek r.db kérdéssel, közös
 *   idő (teljesPerc); egy rész külön is írható (reszKerdes kérdés, ugyanennyi
 *   perc). Minden kérdés 2 pont, és csak a hibátlan megoldás ér pontot. */
const SZAKMAK = [
  {
    id: 'rsz', kod: '5 0612 12 02', rovid: 'Rendszerüzemeltető',
    nev: 'Informatikai rendszer- és alkalmazás-üzemeltető technikus',
    datum: '2027-01-18', kezdes: '10:00',
    statKey: 'hub-verseny-rsz',
    reszek: RSZ_RESZEK, temak: RSZ_TEMAK, kerdesek: RSZ_KERDESEK, generatorok: RSZ_GENERATOROK,
    forma: 'egyben', teljesPerc: 60, reszKerdes: 20,
    genMax: { alap: 2, halo: 3 },
    mindentVagySemmit: true,
    egyseg: 'rész',
    leiras: 'Egy feladatsor négy részben: 60 kérdés, 60 perc, 120 pont.',
    mod: {
      verseny: 'Az előválogató időre: 60 kérdés négy részben, 60 perc, 120 pont. Vagy csak egy rész: 20 kérdés, 20 perc.',
      szamolas: 'Végtelen számolós feladat levezetéssel: alhálózat, maszk, számrendszer, átviteli idő, teljesítmény.'
    }
  },
  {
    id: 'infokom', kod: '5 0612 12 01', rovid: 'Infokommunikációs',
    nev: 'Infokommunikációs hálózatépítő és -üzemeltető technikus',
    datum: '2027-01-06', kezdes: '10:00',
    statKey: 'hub-verseny',
    reszek: VERSENY_RESZEK, temak: VERSENY_TEMAK, kerdesek: VERSENY_KERDESEK, generatorok: Szamolo.GENERATOROK,
    forma: 'reszenkent',
    genMax: { it: 2, halo: 3, elek: 8, tavk: 6 },
    mindentVagySemmit: false,
    egyseg: 'feladatsor',
    leiras: 'Négy feladatsor, 4 × 30 perc, 200 pont.',
    mod: {
      verseny: 'Az írásbeli időre: négy feladatsor, 80 kérdés, 120 perc, 200 pont. Vagy csak egy feladatsor 30 perc alatt.',
      szamolas: 'Végtelen számolós feladat ábrával és levezetéssel: ellenállások, dB, váltakozó áram, optika, moduláció.'
    }
  }
];
const SZAKMA = new Map(SZAKMAK.map((s) => [s.id, s]));

/* Az aktuális szakma adatai: szakmaBeallit() tölti fel őket */
let SZ, RESZEK, TEMAK, KERDESEK, GENERATOROK, RESZ, TEMA, TEMA_SORREND, STAT_KEY;

function szakmaBeallit(id, ment) {
  SZ = SZAKMA.get(id) || SZAKMAK[0];
  RESZEK = SZ.reszek;
  TEMAK = SZ.temak;
  KERDESEK = SZ.kerdesek;
  GENERATOROK = SZ.generatorok;
  RESZ = new Map(RESZEK.map((r) => [r.id, r]));
  TEMA = new Map(TEMAK.map((t) => [t.id, t]));
  TEMA_SORREND = new Map(TEMAK.map((t, i) => [t.id, i]));
  STAT_KEY = SZ.statKey;
  if (ment) store.set(SZAKMA_KEY, SZ.id);
}
szakmaBeallit(store.get(SZAKMA_KEY, 'rsz'), false);

/* Infokommunikációs feladatsor: 15 kétpontos és 5 négypontos kérdés = 50 pont, 30 perc */
const NEGYPONTOS = 5;
const KETPONTOS = 15;
const BETUK = 'abcdefgh';

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const temaNev = (id) => (TEMA.get(id) || { nev: id }).nev;
const pontja = (k) => (SZ.mindentVagySemmit ? 2 : k.p || ((k.jo || 1) > 1 ? 4 : 2));
const osszeg = (list) => list.reduce((n, x) => n + x, 0);
const szazalek = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/** Másodperc → "12:05" (a perc 60 fölé is mehet: "119:59") */
const ora = (mp) => `${Math.floor(mp / 60)}:${String(mp % 60).padStart(2, '0')}`;

let cleanup = null;     // az aktuális nézet takarítója (időzítő, figyelők)
let vedett = null;      // futó próbaverseny: elnavigálás előtt rákérdezünk

function setView(html, onLeave) {
  if (cleanup) cleanup();
  cleanup = onLeave || null;
  main.innerHTML = html;
}

/** Témánkénti statisztika. eredmenyek: [[témaId, hibátlan-e], …] */
function statRogzit(eredmenyek) {
  const data = store.get(STAT_KEY, {});
  data.temak = data.temak || {};
  for (const [tema, ok] of eredmenyek) {
    const s = data.temak[tema] || { ok: 0, ossz: 0 };
    s.ossz += 1;
    if (ok) s.ok += 1;
    data.temak[tema] = s;
  }
  store.set(STAT_KEY, data);
}

/** A félbehagyott próbaverseny, ha van és ép (bármelyik szakmáé).
 *  A szakma nélküli állapot a bevezetése előttről való: infokommunikációs. */
function futoBetolt() {
  const st = store.get(FUTO_KEY, null);
  const sz = st && SZAKMA.get(st.szakma || 'infokom');
  const ep = sz && st.v === 1 && Array.isArray(st.items) && Array.isArray(st.jelolt)
    && st.items.length === st.jelolt.length && Array.isArray(st.reszek)
    && st.reszek.every((r) => sz.reszek.some((x) => x.id === r));
  if (!ep) return null;
  st.szakma = sz.id;
  return st;
}

/* =========================================================================
 * 2. KÉRDÉSEK, PONTOZÁS, FELADATSOR
 * Egységes alak: { id, tema, resz, q, m, p, mvs, opts: [{ t, ok }], abra?, tabla?, mono? }
 * A válaszok már keverve vannak, mindegyiknél jelölve, helyes-e.
 * mvs: mindent vagy semmit pontozás (a kérdéssel együtt mentődik).
 * ========================================================================= */
function itemFromKerdes(k) {
  const jo = k.jo || 1;
  return {
    id: k.id, tema: k.t, resz: TEMA.get(k.t).resz, q: k.q, m: k.m, p: pontja(k),
    mvs: SZ.mindentVagySemmit,
    tabla: k.tabla || null,
    opts: shuffle(k.a.map((t, i) => ({ t, ok: i < jo })))
  };
}

function itemFromGen(g) {
  const f = g.fn();
  return {
    id: g.id, gen: g.id, tema: g.tema, resz: g.resz, q: f.q, m: f.m, p: 2,
    mvs: SZ.mindentVagySemmit,
    abra: f.abra || '', mono: Boolean(f.mono),
    opts: shuffle(f.a.map((t, i) => ({ t, ok: i === 0 })))
  };
}

/** Rendszerüzemeltető (mvs): csak a pontosan a helyes válaszokat tartalmazó
 *  jelölés ér pontot, minden más 0 – a 2025–2026-os feladatlapok szabálya.
 *  Infokommunikációs: a kérdés pontja egyenlően oszlik el a helyes válaszok
 *  között: minden megjelölt helyes válasz hozzáad egy részt, minden megjelölt
 *  rossz levon egyet, kérdésenként legalább 0 pont. (Saját értelmezés a
 *  hivatalos „kihagyás vagy rossz jelölés pontlevonással jár” szabályról.) */
function pontoz(item, jelolt) {
  if (item.mvs) {
    const j = new Set(jelolt);
    return item.opts.every((o, i) => o.ok === j.has(i)) ? item.p : 0;
  }
  const egyseg = item.p / item.opts.filter((o) => o.ok).length;
  return Math.max(0, osszeg(jelolt.map((i) => (item.opts[i].ok ? egyseg : -egyseg))));
}

/** n elem úgy, hogy a csoportok (témák) felváltva kerüljenek sorra */
function valogat(list, n, kulcs) {
  const csoportok = new Map();
  for (const x of shuffle(list)) {
    const k = kulcs(x);
    if (!csoportok.has(k)) csoportok.set(k, []);
    csoportok.get(k).push(x);
  }
  const sorok = shuffle([...csoportok.values()]);
  const ki = [];
  while (ki.length < n && sorok.some((s) => s.length)) {
    for (const s of sorok) if (s.length && ki.length < n) ki.push(s.pop());
  }
  return ki;
}

const temaSorrend = (a, b) => TEMA_SORREND.get(a.tema) - TEMA_SORREND.get(b.tema);

/** Infokommunikációs feladatsor: 20 kérdés, a témák sorrendjében (mint a valódi lapon) */
function feladatsor(reszId) {
  const sajat = KERDESEK.filter((k) => TEMA.get(k.t).resz === reszId);
  const gens = valogat(GENERATOROK.filter((g) => g.resz === reszId), SZ.genMax[reszId] || 0, (g) => g.tema).map(itemFromGen);
  const ket = valogat(sajat.filter((k) => pontja(k) === 2), KETPONTOS - gens.length, (k) => k.t).map(itemFromKerdes);
  const negy = valogat(sajat.filter((k) => pontja(k) === 4), NEGYPONTOS, (k) => k.t).map(itemFromKerdes);
  return [...ket, ...gens, ...negy].sort(temaSorrend);
}

/** Rendszerüzemeltető: egy rész n kérdése, a témák között egyenletesen.
 *  Nagyjából minden nyolcadik számolós, a szakma felső korlátjáig. */
function reszKerdesei(reszId, n) {
  const sajat = KERDESEK.filter((k) => TEMA.get(k.t).resz === reszId);
  const genDb = Math.min(SZ.genMax[reszId] || 0, Math.round(n / 8));
  const gens = valogat(GENERATOROK.filter((g) => g.resz === reszId), genDb, (g) => g.tema).map(itemFromGen);
  const tobbi = valogat(sajat, n - gens.length, (k) => k.t).map(itemFromKerdes);
  return [...tobbi, ...gens].sort(temaSorrend);
}

/** A próbaverseny kérdései és ideje. tipus: 'teljes' vagy egy rész id-je. */
function osszeallit(tipus) {
  const reszek = tipus === 'teljes' ? RESZEK.map((r) => r.id) : [tipus];
  if (SZ.forma === 'egyben') {
    const items = tipus === 'teljes'
      ? reszek.flatMap((r) => reszKerdesei(r, RESZ.get(r).db))
      : reszKerdesei(tipus, SZ.reszKerdes);
    return { reszek, items, perc: tipus === 'teljes' ? SZ.teljesPerc : SZ.reszKerdes };
  }
  return { reszek, items: reszek.flatMap(feladatsor), perc: osszeg(reszek.map((r) => RESZ.get(r).perc)) };
}

/* =========================================================================
 * 3. KÖZÖS HTML-DARABOK
 * ========================================================================= */
/** Ábra (a generátor rajzolta SVG) vagy igazságtábla */
function mellekletHtml(item) {
  if (item.abra) return `<div class="abra-keret">${item.abra}</div>`;
  if (!item.tabla) return '';
  return `<div class="table-wrap"><table class="table vz-tabla">
    <thead><tr>${item.tabla.fej.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${item.tabla.sorok.map((s) => `<tr>${s.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

/** Válaszgombok. allapot(i): '', 'ok', 'bad' vagy 'missed' – kiértékelés után */
function valaszokHtml(item, kerdesIdx, jelolt, allapot) {
  const j = new Set(jelolt);
  return `<div class="answers" role="group" aria-label="Válaszok – több is lehet helyes">${item.opts.map((o, i) => {
    const st = allapot ? allapot(i) : '';
    return `<button class="answer" type="button" data-q="${kerdesIdx}" data-o="${i}" aria-pressed="${j.has(i)}"${st ? ` data-state="${st}" disabled` : ''}>
      <kbd>${BETUK[i]}</kbd><span${item.mono ? ' class="mono"' : ''}>${rich(o.t)}</span></button>`;
  }).join('')}</div>`;
}

const kiertekelo = (item, jelolt) => {
  const j = new Set(jelolt);
  return (i) => (j.has(i) ? (item.opts[i].ok ? 'ok' : 'bad') : (item.opts[i].ok ? 'missed' : 'none'));
};

const ALLAPOT_SZOVEG = { ok: 'helyes – jelölted', bad: 'rossz – jelölted', missed: 'helyes – nem jelölted' };

/** Egy kérdés átnézése: mit jelöltél, mi lett volna a helyes, magyarázat */
function atnezesHtml(item, jelolt, pont, cimke) {
  const allapot = kiertekelo(item, jelolt);
  return `<div class="review-item"${pont === item.p ? ' data-ok' : ''}>
    <div class="vz-kerdes-fej">
      <span class="q-topic">${cimke ? `${esc(cimke)} · ` : ''}${esc(temaNev(item.tema))}</span>
      <span class="badge"${pont === item.p ? '' : ' data-warn'}>${pont} / ${item.p} pont</span>
    </div>
    <p class="review-q">${rich(item.q)}</p>
    ${mellekletHtml(item)}
    <ul class="vz-valaszok">${item.opts.map((o, i) => {
      const st = allapot(i);
      return `<li data-state="${st}"><span${item.mono ? ' class="mono"' : ''}>${rich(o.t)}</span>${ALLAPOT_SZOVEG[st] ? `<span class="vz-jel">${ALLAPOT_SZOVEG[st]}</span>` : ''}</li>`;
    }).join('')}</ul>
    <p class="review-a">${rich(item.m)}</p>
  </div>`;
}

/** Egyforma választó chipek; a kijelölés a Set-ben él */
function bindChips(host, selector, selected, onChange) {
  host.addEventListener('click', (e) => {
    const chip = e.target.closest(selector);
    if (!chip) return;
    const id = chip.dataset.id;
    if (selected.has(id)) selected.delete(id); else selected.add(id);
    chip.setAttribute('aria-pressed', selected.has(id));
    if (onChange) onChange();
  });
}

/* =========================================================================
 * 4. MENÜ
 * ========================================================================= */
const MODES = [
  { id: 'verseny', nev: 'Próbaverseny', tone: 'var(--cat-security)',
    icon: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>' },
  { id: 'tema', nev: 'Témagyakorlás', tone: 'var(--cat-routing)',
    leiras: 'Témakörönként, kérdésenként azonnali megoldással és magyarázattal.',
    icon: '<path d="M4 5.5h16M4 12h10M4 18.5h13"/><path d="m16.5 14.5 2 2 3.5-4"/>' },
  { id: 'szamolas', nev: 'Számolás', tone: 'var(--cat-services)',
    icon: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 6.5h7M8.5 11h1M12 11h0M15.5 11h0M8.5 14.5h1M12 14.5h0M15.5 14.5h0M8.5 18h1M12 18h3.5"/>' }
];

function vizsgaNev(tipus, sz = SZ) {
  if (tipus === 'teljes') return 'Teljes (I–IV.)';
  const r = sz.reszek.find((x) => x.id === tipus);
  return r ? `${r.rom} ${r.nev}` : tipus;
}

/** '2027-01-18' → „2027. január 18., hétfő” és a hátralévő napok szövege */
function versenyNap(sz) {
  const [e, h, n] = sz.datum.split('-').map(Number);
  const nap = new Date(e, h - 1, n);
  const ma = new Date();
  const kul = Math.round((nap - new Date(ma.getFullYear(), ma.getMonth(), ma.getDate())) / 86400000);
  const datum = nap.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const hatra = kul > 1 ? `még ${kul} nap` : kul === 1 ? 'holnap' : kul === 0 ? 'ma' : 'lezajlott';
  return { datum, hatra };
}

function viewMenu() {
  const data = store.get(STAT_KEY, {});
  const temak = data.temak || {};
  const vizsgak = data.vizsgak || [];
  const futo = futoBetolt();

  const reszStat = RESZEK.map((r) => {
    const s = TEMAK.filter((t) => t.resz === r.id).map((t) => temak[t.id] || { ok: 0, ossz: 0 });
    return { r, ok: osszeg(s.map((x) => x.ok)), ossz: osszeg(s.map((x) => x.ossz)) };
  });
  const osszesValasz = osszeg(reszStat.map((x) => x.ossz));
  const gyenge = TEMAK
    .map((t) => ({ t, s: temak[t.id] }))
    .filter(({ s }) => s && s.ossz >= 3 && s.ok < s.ossz)
    .sort((a, b) => a.s.ok / a.s.ossz - b.s.ok / b.s.ossz)
    .slice(0, 5);

  const meta = {
    verseny: vizsgak.length ? `legutóbb ${vizsgak[0].pont} / ${vizsgak[0].max} pont` : 'még nem volt',
    tema: `${KERDESEK.length} kérdés${osszesValasz ? ` · eddig ${szazalek(osszeg(reszStat.map((x) => x.ok)), osszesValasz)}% hibátlan` : ''}`,
    szamolas: `${GENERATOROK.length} feladattípus, mindig új számokkal`
  };

  let futoHtml = '';
  if (futo) {
    const hatra = futo.deadline ? Math.round((futo.deadline - Date.now()) / 1000) : null;
    const kitoltve = futo.jelolt.filter((j) => j.length).length;
    futoHtml = `
      <div class="panel vz-futo">
        <div>
          <p class="eyebrow">Félbehagyott próbaverseny</p>
          <p class="vz-futo-cim">${esc(vizsgaNev(futo.tipus, SZAKMA.get(futo.szakma)))}${futo.szakma === SZ.id ? '' : ` (${esc(SZAKMA.get(futo.szakma).rovid)})`} · ${kitoltve} / ${futo.items.length} kérdés kitöltve</p>
          <p class="section-note">${hatra === null ? 'Időkorlát nélkül.' : hatra > 0 ? `${ora(hatra)} van hátra – az óra közben is járt.` : 'Lejárt az ideje: a beadáshoz nyisd meg.'}</p>
        </div>
        <div class="btn-row">
          <a class="btn btn-primary" href="#fut">${hatra !== null && hatra <= 0 ? 'Eredmény' : 'Folytatás'}</a>
          <button class="btn" type="button" id="elvet">Elvetés</button>
        </div>
      </div>`;
  }

  const nap = versenyNap(SZ);

  setView(`
    <div class="page-head">
      <h1 class="page-title">Versenyfelkészítő</h1>
      <p class="page-sub">OSZTV, írásbeli forduló (területi előválogató) – <strong>${esc(SZ.nev)}</strong>. ${esc(SZ.leiras)} A haladásod ezen az eszközön, szakmánként külön marad meg.</p>
    </div>
    <div class="vz-szakma">
      <div class="chip-row" role="group" aria-label="Szakma">
        ${SZAKMAK.map((s) => `<button class="chip" type="button" data-szakma="${s.id}" aria-pressed="${s.id === SZ.id}">${esc(s.rovid)} <span class="chip-count">${s.kod}</span></button>`).join('')}
      </div>
      <p class="vz-nap">Előválogató: <strong>${esc(nap.datum)}, ${SZ.kezdes}</strong> <span class="badge">${nap.hatra}</span></p>
    </div>
    ${futoHtml}
    <div class="grid">
      ${MODES.map((m) => `
        <a class="tile" href="#${m.id}" style="--tone: ${m.tone}">
          <span class="tile-icon" aria-hidden="true"><svg class="hub-icon" viewBox="0 0 24 24">${m.icon}</svg></span>
          <span class="tile-title">${m.nev}</span>
          <span class="tile-desc">${m.leiras || SZ.mod[m.id]}</span>
          <span class="tile-meta">${esc(meta[m.id])}</span>
        </a>`).join('')}
    </div>

    <section class="section stage">
      <div class="section-head">
        <h2 class="section-title">${SZ.forma === 'egyben' ? 'Részenként' : 'Feladatsoronként'}</h2>
        <span class="section-note">${osszesValasz ? 'hibátlan válaszok aránya' : 'még nincs megoldott kérdés'}</span>
      </div>
      <div class="panel vz-reszek">
        ${reszStat.map(({ r, ok, ossz }) => `
          <a class="vz-resz-sor" href="#tema=${r.id}">
            <span class="vz-resz-nev"><span class="faint">${r.rom}</span> ${esc(r.nev)}</span>
            <span class="vz-resz-szam">${ossz ? `${szazalek(ok, ossz)}%` : '–'} <span class="faint">(${ossz})</span></span>
            <span class="bar" aria-hidden="true"><span style="width:${szazalek(ok, ossz)}%"></span></span>
          </a>`).join('')}
      </div>
    </section>

    ${gyenge.length ? `
      <section class="section stage">
        <div class="section-head"><h2 class="section-title">Ezeket gyakorold</h2><span class="section-note">a leggyengébb témáid</span></div>
        <div class="chip-row">
          ${gyenge.map(({ t, s }) => `<a class="chip" href="#tema=${t.id}">${esc(t.nev)} <span class="chip-count">${szazalek(s.ok, s.ossz)}%</span></a>`).join('')}
        </div>
      </section>` : ''}

    ${vizsgak.length ? `
      <section class="section stage">
        <div class="section-head"><h2 class="section-title">Korábbi próbaversenyek</h2></div>
        <ul class="history panel">
          ${vizsgak.map((v) => `<li><span>${esc(v.d)} · ${esc(vizsgaNev(v.tipus))}${v.perc ? ` · ${v.perc} perc` : ''}</span><span><strong>${v.pont} / ${v.max}</strong> pont (${szazalek(v.pont, v.max)}%)</span></li>`).join('')}
        </ul>
      </section>` : ''}

    <section class="section stage">
      <p class="section-note">A kérdések saját feladatok a verseny témaköreiből és formájában, nem a hivatalos feladatlapok másolatai.</p>
    </section>`);

  main.querySelector('.vz-szakma').addEventListener('click', (e) => {
    const gomb = e.target.closest('[data-szakma]');
    if (!gomb || gomb.dataset.szakma === SZ.id) return;
    szakmaBeallit(gomb.dataset.szakma, true);
    viewMenu();
  });

  const elvet = main.querySelector('#elvet');
  if (elvet) {
    elvet.addEventListener('click', () => {
      if (!window.confirm('Elveted a félbehagyott próbaversenyt? A válaszai elvesznek, és nem kerül a statisztikába.')) return;
      store.set(FUTO_KEY, null);
      viewMenu();
    });
  }
}

/* =========================================================================
 * 5. PRÓBAVERSENY
 * ========================================================================= */
function szabalyok() {
  const vege = '<li>Ha bezárod a lapot, a próbaverseny félbe marad: az óra tovább jár, a versenyfelkészítő kezdőlapjáról folytathatod.</li>';
  if (SZ.forma === 'egyben') {
    const db = osszeg(RESZEK.map((r) => r.db));
    return `
  <ul class="vz-szabaly">
    <li>Egy feladatsor <strong>${db} kérdéssel</strong>, négy részben: ${RESZEK.map((r) => `${r.rom} ${esc(r.nev)} ${r.db}`).join(', ')} kérdés. Minden kérdés 2 pont, összesen ${db * 2} pont, ${SZ.teljesPerc} perc: nagyjából <strong>1 perc jut egy kérdésre</strong>.</li>
    <li>Néhány kérdésnél <strong>több válasz is helyes</strong>, és ezt a kérdés nem mindig árulja el. Pontot csak a <strong>hibátlan megoldás</strong> ér: ha egy helyes választ kihagysz, vagy rosszat is jelölsz, a kérdés 0 pont. <span class="faint">(A 2025-ös és 2026-os feladatlapok szabálya.)</span></li>
    <li>A pontok <strong>60%-a (${Math.ceil(db * 2 * 0.6)} pont)</strong> a szakmai vizsga megfelelő része alóli felmentés határa.</li>
    <li class="faint">A forma a 2026/27-es versenyszabályzat tervezetét követi (60 perc, 120 pont), a részek aránya a 2025–2026-os feladatsorokét.</li>
    ${vege}
  </ul>`;
  }
  return `
  <ul class="vz-szabaly">
    <li>Feladatsoronként <strong>20 kérdés</strong>: 15 kétpontos és 5 négypontos, összesen 50 pont. A négy feladatsor együtt 200 pont.</li>
    <li>Egy kérdésnél <strong>több válasz is lehet helyes</strong>, és ezt a kérdés nem árulja el. Jelöld meg mindet.</li>
    <li><strong>Pontozás</strong> (a hivatalos szabály a mi értelmezésünkben): a kérdés pontja egyenlően oszlik el a helyes válaszok között. Minden megjelölt helyes válasz hozzáad egy részt, minden megjelölt rossz levon egyet. Kérdésenként 0-nál kevesebb nem lehet.
      <span class="faint">Például egy kétpontos, egy helyes válaszú kérdésnél a helyes mellé jelölt rossz válasz 0 pontot ér.</span></li>
    <li>A versenyen csak toll és <strong>nem programozható számológép</strong> használható. Gyakorlás közben is ilyen számológéppel számolj.</li>
    ${vege}
  </ul>`;
}

function viewVizsgaBeallitas() {
  const kesz = futoBetolt();
  let tipus = 'teljes';
  let idore = true;
  const egyben = SZ.forma === 'egyben';
  const valasztek = egyben
    ? [
      { id: 'teljes', nev: 'A teljes feladatsor (I–IV.)', ido: `${osszeg(RESZEK.map((r) => r.db))} kérdés, ${SZ.teljesPerc} perc` },
      ...RESZEK.map((r) => ({ id: r.id, nev: `Csak ${r.rom} ${r.nev}`, ido: `${SZ.reszKerdes} kérdés, ${SZ.reszKerdes} perc` }))
    ]
    : [
      { id: 'teljes', nev: 'Mind a négy feladatsor', ido: '120 perc' },
      ...RESZEK.map((r) => ({ id: r.id, nev: `${r.rom} ${r.nev}`, ido: `${r.perc} perc` }))
    ];

  setView(`
    <div class="stage">
      <div class="page-head">
        <a class="back-link" href="#">← Versenyfelkészítő</a>
        <h1 class="page-title">Próbaverseny</h1>
        <p class="page-sub">Úgy, mint az írásbelin: időre, a végén pontszám ${egyben ? 'részenként' : 'feladatsoronként'} és a hibák átnézése.</p>
      </div>
      <div class="panel setup">
        ${kesz ? `<p class="feedback">Van egy félbehagyott próbaversenyed. Ha újat indítasz, az elvész. <a href="#fut">Folytatom inkább</a></p>` : ''}
        <div class="setup-group">
          <p class="label">Mit írsz meg?</p>
          <div class="chip-row" id="tipus">
            ${valasztek.map((v) => `<button class="chip" type="button" data-id="${v.id}" aria-pressed="${v.id === tipus}">${esc(v.nev)} <span class="chip-count">${v.ido}</span></button>`).join('')}
          </div>
        </div>
        <div class="setup-group">
          <p class="label">Időkorlát</p>
          <div class="chip-row">
            <button class="chip" type="button" id="idore" aria-pressed="true">Időre, mint a versenyen</button>
          </div>
        </div>
        ${szabalyok()}
        <div class="btn-row"><button class="btn btn-primary" type="button" id="indit">Indítás</button></div>
      </div>
    </div>`);

  const tipusHost = main.querySelector('#tipus');
  tipusHost.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    tipus = chip.dataset.id;
    tipusHost.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === chip));
  });
  main.querySelector('#idore').addEventListener('click', (e) => {
    idore = !idore;
    e.currentTarget.setAttribute('aria-pressed', idore);
  });
  main.querySelector('#indit').addEventListener('click', () => {
    if (kesz && !window.confirm('A félbehagyott próbaverseny elvész. Indítod az újat?')) return;
    vizsgaIndit(tipus, idore);
  });
}

function vizsgaIndit(tipus, idore) {
  const { reszek, items, perc } = osszeallit(tipus);
  const most = Date.now();
  store.set(FUTO_KEY, {
    v: 1, szakma: SZ.id, tipus, reszek, items, perc,
    jelolt: items.map(() => []),
    start: most,
    deadline: idore ? most + perc * 60000 : 0,
    aktiv: reszek[0]
  });
  if (location.hash === '#fut') route(); else location.hash = '#fut';
}

/** A kérdés sorszáma: rendszerüzemeltetőnél folyamatos (mint a valódi lapon),
 *  infokommunikációsnál feladatsoronként újrakezdődik */
const sorszam = (i, n) => (SZ.forma === 'egyben' ? i + 1 : n + 1);

function viewVizsga(st) {
  const indexek = (r) => st.items.map((_, i) => i).filter((i) => st.items[i].resz === r);
  const perc = st.perc || osszeg(st.reszek.map((r) => RESZ.get(r).perc || 0));
  const kitoltve = (r) => indexek(r).filter((i) => st.jelolt[i].length).length;
  const ment = () => store.set(FUTO_KEY, st);

  function ido() {
    if (st.deadline) {
      const hatra = Math.max(0, Math.round((st.deadline - Date.now()) / 1000));
      return { szoveg: ora(hatra), cim: 'Hátralévő idő', alacsony: hatra <= 300, lejart: hatra <= 0 };
    }
    return { szoveg: ora(Math.round((Date.now() - st.start) / 1000)), cim: 'Eltelt idő', alacsony: false, lejart: false };
  }

  function kerdesHtml(i, sorszam) {
    const item = st.items[i];
    return `<article class="panel vz-kerdes" id="k${i}">
      <div class="vz-kerdes-fej">
        <span class="q-topic">${sorszam}. kérdés</span>
        <span class="badge">${item.p} pont</span>
      </div>
      <h2 class="q-text">${rich(item.q)}</h2>
      ${mellekletHtml(item)}
      ${valaszokHtml(item, i, st.jelolt[i])}
    </article>`;
  }

  function render() {
    const r = RESZ.get(st.aktiv);
    const sorrend = st.reszek.indexOf(st.aktiv);
    const elozo = st.reszek[sorrend - 1];
    const kovetkezo = st.reszek[sorrend + 1];
    const t = ido();

    main.innerHTML = `
      <div class="vz-vizsga">
        <div class="vz-sav">
          ${st.reszek.length > 1 ? `
            <div class="vz-fulek" role="group" aria-label="${SZ.forma === 'egyben' ? 'Részek' : 'Feladatsorok'}">
              ${st.reszek.map((id) => `<button class="vz-ful" type="button" data-resz="${id}" aria-pressed="${id === st.aktiv}" title="${esc(RESZ.get(id).nev)}">
                ${RESZ.get(id).rom} <span class="chip-count" data-db="${id}">${kitoltve(id)}/${indexek(id).length}</span></button>`).join('')}
            </div>` : `<p class="vz-sav-cim">${r.rom} <span class="chip-count" data-db="${r.id}">${kitoltve(r.id)}/${indexek(r.id).length}</span></p>`}
          <div class="vz-sav-jobb">
            <span id="timer" class="timer vz-ora" title="${t.cim}" aria-label="${t.cim}"${t.alacsony ? ' data-low' : ''}>${t.szoveg}</span>
            <button class="btn btn-small btn-primary" type="button" id="beadas">Beadás</button>
          </div>
        </div>

        <div class="page-head vz-resz-fej">
          <p class="eyebrow">${r.rom} ${SZ.egyseg}</p>
          <h1 class="page-title">${esc(r.nev)}</h1>
          <p class="page-sub">${indexek(st.aktiv).length} kérdés, ${osszeg(indexek(st.aktiv).map((i) => st.items[i].p))} pont.${st.reszek.length > 1 ? ` A ${perc} perc ${SZ.forma === 'egyben' ? 'a teljes feladatsorra' : `a ${st.reszek.length} feladatsorra együtt`} szól, a sorrendet te választod.` : ''} ${SZ.mindentVagySemmit ? 'Több válasz is lehet helyes, pontot csak a hibátlan megoldás ér.' : 'Több válasz is lehet helyes.'}</p>
        </div>

        <div class="vz-lista">${indexek(st.aktiv).map((i, n) => kerdesHtml(i, sorszam(i, n))).join('')}</div>

        <div class="stage-foot">
          ${elozo ? `<button class="btn" type="button" data-resz="${elozo}">← ${RESZ.get(elozo).rom} ${SZ.egyseg}</button>` : '<span></span>'}
          ${kovetkezo
            ? `<button class="btn btn-primary" type="button" data-resz="${kovetkezo}">${RESZ.get(kovetkezo).rom} ${SZ.egyseg} →</button>`
            : '<button class="btn btn-primary" type="button" id="beadas2">Beadás</button>'}
        </div>
      </div>`;
    igazitSav();
  }

  /* A sáv a (több sorba is törhető) fejléc alá tapad */
  function igazitSav() {
    const fej = document.getElementById('hubbar');
    document.documentElement.style.setProperty('--vz-top', `${fej ? fej.offsetHeight : 0}px`);
  }

  function valt(id) {
    if (!RESZ.has(id) || !st.reszek.includes(id)) return;
    st.aktiv = id;
    ment();
    render();
    window.scrollTo(0, 0);
  }

  function beadas(lejart) {
    const pontok = st.items.map((it, i) => pontoz(it, st.jelolt[i]));
    const pont = osszeg(pontok);
    const max = osszeg(st.items.map((it) => it.p));
    const vege = st.deadline ? Math.min(Date.now(), st.deadline) : Date.now();
    const perc = Math.max(1, Math.round((vege - st.start) / 60000));

    statRogzit(st.items.map((it, i) => [it.tema, pontok[i] === it.p]));
    const data = store.get(STAT_KEY, {});
    data.vizsgak = [{ d: dayKey(), tipus: st.tipus, pont, max, perc }, ...(data.vizsgak || [])].slice(0, 15);
    store.set(STAT_KEY, data);
    store.set(FUTO_KEY, null);

    viewEredmeny({ st, pontok, pont, max, perc, lejart });
  }

  function onClick(e) {
    const ans = e.target.closest('.answer[data-q]');
    if (ans) {
      const i = Number(ans.dataset.q);
      const o = Number(ans.dataset.o);
      const j = st.jelolt[i];
      st.jelolt[i] = j.includes(o) ? j.filter((x) => x !== o) : [...j, o].sort();
      ans.setAttribute('aria-pressed', st.jelolt[i].includes(o));
      const r = st.items[i].resz;
      const db = main.querySelector(`[data-db="${r}"]`);
      if (db) db.textContent = `${kitoltve(r)}/${indexek(r).length}`;
      ment();
      return;
    }
    const ful = e.target.closest('[data-resz]');
    if (ful) { valt(ful.dataset.resz); return; }
    if (e.target.closest('#beadas, #beadas2')) {
      const ures = st.jelolt.filter((j) => !j.length).length;
      const kerdes = ures
        ? `Még ${ures} kérdésnél nem jelöltél semmit. Biztosan beadod?`
        : 'Beadod a próbaversenyt? Utána már nem módosíthatsz.';
      if (window.confirm(kerdes)) beadas(false);
    }
  }

  function onBeforeUnload(e) { e.preventDefault(); e.returnValue = ''; }

  let timer = 0;
  if (!st.reszek.includes(st.aktiv)) st.aktiv = st.reszek[0];
  setView('', () => {
    main.removeEventListener('click', onClick);
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.removeEventListener('resize', igazitSav);
    clearInterval(timer);
    vedett = null;
  });

  if (ido().lejart) { beadas(true); return; }      // amíg nem volt nyitva, lejárt az idő

  main.addEventListener('click', onClick);
  window.addEventListener('beforeunload', onBeforeUnload);
  window.addEventListener('resize', igazitSav);
  vedett = { hash: '#fut', uzenet: 'Fut a próbaverseny. Ha kilépsz, félbe marad (az óra tovább jár), és a versenyfelkészítő kezdőlapjáról folytathatod. Kilépsz?' };

  timer = setInterval(() => {
    const t = ido();
    const el = document.getElementById('timer');
    if (el) {
      el.textContent = t.szoveg;
      if (t.alacsony) el.setAttribute('data-low', '');
    }
    if (t.lejart) beadas(true);
  }, 1000);

  render();
  window.scrollTo(0, 0);
}

function viewEredmeny({ st, pontok, pont, max, perc, lejart }) {
  let csakHibas = true;
  const tobbResz = st.reszek.length > 1;
  const reszPont = (r) => osszeg(st.items.map((it, i) => (it.resz === r ? pontok[i] : 0)));
  const reszMax = (r) => osszeg(st.items.filter((it) => it.resz === r).map((it) => it.p));
  const hibatlan = st.items.filter((it, i) => pontok[i] === it.p).length;
  /* Rendszerüzemeltetőnél a teljes próbán: a 60% a vizsgafelmentés határa */
  const hatar = SZ.mindentVagySemmit && st.tipus === 'teljes' ? Math.ceil(max * 0.6) : 0;

  function lista() {
    return st.reszek.map((r) => {
      const sor = st.items.map((it, i) => ({ it, i })).filter(({ it }) => it.resz === r);
      const mutat = sor.map(({ it, i }, n) => ({ it, i, n })).filter(({ it, i }) => !csakHibas || pontok[i] < it.p);
      if (!mutat.length) return tobbResz ? '' : '<p class="section-note">Hibátlan – nincs mit átnézni.</p>';
      return `${tobbResz ? `<h3 class="vz-atnez-cim">${RESZ.get(r).rom} ${esc(RESZ.get(r).nev)}</h3>` : ''}
        <div class="review">${mutat.map(({ it, i, n }) => atnezesHtml(it, st.jelolt[i], pontok[i], SZ.forma === 'egyben' ? `${i + 1}.` : `${RESZ.get(r).rom} ${n + 1}.`)).join('')}</div>`;
    }).join('') || '<p class="section-note">Hibátlan – nincs mit átnézni.</p>';
  }

  setView(`
    <div class="stage">
      <div class="panel">
        <p class="eyebrow">Próbaverseny eredménye · ${esc(vizsgaNev(st.tipus))}</p>
        <p class="result-score">${pont}<span class="vz-max"> / ${max}</span></p>
        <p class="result-sub">${szazalek(pont, max)}% · ${hibatlan} hibátlan kérdés ${st.items.length}-ből · ${perc} perc${lejart ? ' · <strong class="bad">lejárt az idő</strong>' : ''}</p>
        ${hatar ? `<p class="vz-hatar"${pont >= hatar ? ' data-ok' : ''}>${pont >= hatar
          ? `Elérted a 60%-ot (${hatar} pont). A versenyen ez a vizsgarész alóli felmentés határa.`
          : `A 60%-hoz (${hatar} pont, a vizsgafelmentés határa) még ${hatar - pont} pont hiányzott.`}</p>` : ''}
        ${tobbResz ? `<dl class="grades">${st.reszek.map((r) => `
          <div><dt>${RESZ.get(r).rom} ${esc(RESZ.get(r).nev)}</dt><dd>${reszPont(r)} / ${reszMax(r)} pont</dd></div>`).join('')}</dl>` : ''}
        <div class="btn-row" style="margin-top:16px">
          <a class="btn btn-primary" href="#verseny">Új próbaverseny</a>
          <a class="btn" href="#">Vissza a versenyfelkészítőhöz</a>
        </div>
      </div>
      <section class="section">
        <div class="section-head">
          <h2 class="section-title">Átnézés</h2>
          <div class="chip-row" id="szuro">
            <button class="chip" type="button" data-hibas="1" aria-pressed="true">Csak ahol pontot vesztettél <span class="chip-count">${st.items.length - hibatlan}</span></button>
            <button class="chip" type="button" data-hibas="0" aria-pressed="false">Mind <span class="chip-count">${st.items.length}</span></button>
          </div>
        </div>
        <div id="atnezes">${lista()}</div>
      </section>
    </div>`);

  main.querySelector('#szuro').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    csakHibas = chip.dataset.hibas === '1';
    main.querySelectorAll('#szuro .chip').forEach((c) => c.setAttribute('aria-pressed', c === chip));
    main.querySelector('#atnezes').innerHTML = lista();
  });
  window.scrollTo(0, 0);
}

/* =========================================================================
 * 6. GYAKORLÁS – egyszerre egy kérdés, ellenőrzés után megoldás és magyarázat
 * cfg: { cim, vissza, hossz (0 = végtelen), kovetkezo(n) → item, ujra() }
 * ========================================================================= */
function gyakorlas(cfg) {
  const run = { item: null, jelolt: [], kesz: false, n: 0, hibatlan: 0, pont: 0, max: 0, hibak: [] };

  function uj() {
    run.item = cfg.kovetkezo(run.n);
    run.jelolt = [];
    run.kesz = false;
    render();
  }

  function render() {
    const { item, kesz } = run;
    const sorszam = run.n + (kesz ? 0 : 1);
    const pont = kesz ? pontoz(item, run.jelolt) : 0;
    const utolso = cfg.hossz && run.n >= cfg.hossz;
    const vanKimaradt = kesz && item.opts.some((o, i) => o.ok && !run.jelolt.includes(i));
    const gen = item.gen ? GENERATOROK.find((g) => g.id === item.gen) : null;

    main.innerHTML = `
      <div class="stage">
        <div class="progress-line">
          ${cfg.hossz
            ? `<span>${sorszam} / ${cfg.hossz}</span><div class="bar"><span style="width:${(run.n / cfg.hossz) * 100}%"></span></div>`
            : `<span>${esc(cfg.cim)}</span><span class="vz-szamlalo">${run.hibatlan} / ${run.n} hibátlan</span>`}
        </div>
        <div class="panel">
          <div class="vz-kerdes-fej">
            <span class="q-topic">${esc(temaNev(item.tema))}${gen ? ` · ${esc(gen.nev)}` : ''}</span>
            <span class="badge">${item.p} pont</span>
          </div>
          <h1 class="q-text">${rich(item.q)}</h1>
          ${mellekletHtml(item)}
          ${valaszokHtml(item, 0, run.jelolt, kesz ? kiertekelo(item, run.jelolt) : null)}
          ${kesz ? `
            <div class="feedback" role="status">
              <p class="feedback-title ${pont === item.p ? 'ok' : 'bad'}">${pont === item.p ? 'Hibátlan!' : pont > 0 ? 'Részben jó.' : 'Nem jó.'} ${pont} / ${item.p} pont</p>
              ${vanKimaradt ? '<p>A szaggatott keretes válasz is helyes, de nem jelölted.</p>' : ''}
              <p>${rich(item.m)}</p>
            </div>` : '<p class="vz-tipp">Jelöld meg az összes helyes választ, aztán ellenőrizd. Billentyűzet: a–d vagy 1–4, Enter.</p>'}
        </div>
        <div class="stage-foot">
          ${cfg.hossz
            ? `<a class="btn" href="${cfg.vissza}">Kilépés</a>`
            : `<button class="btn" type="button" id="vege">Befejezés</button>`}
          <div class="btn-row">
            ${!kesz && !cfg.hossz ? '<button class="btn" type="button" id="masik">Másik feladat</button>' : ''}
            ${kesz
              ? `<button class="btn btn-primary" type="button" id="tovabb">${utolso ? 'Eredmény' : 'Tovább'}</button>`
              : `<button class="btn btn-primary" type="button" id="ellenoriz"${run.jelolt.length ? '' : ' disabled'}>Ellenőrzés</button>`}
          </div>
        </div>
      </div>`;

    if (kesz) main.querySelector('#tovabb').focus();
  }

  function jelol(o) {
    if (run.kesz || o >= run.item.opts.length) return;
    run.jelolt = run.jelolt.includes(o) ? run.jelolt.filter((x) => x !== o) : [...run.jelolt, o].sort();
    const gomb = main.querySelector(`.answer[data-o="${o}"]`);
    if (gomb) gomb.setAttribute('aria-pressed', run.jelolt.includes(o));
    main.querySelector('#ellenoriz').disabled = !run.jelolt.length;
  }

  function ellenoriz() {
    if (run.kesz || !run.jelolt.length) return;
    const pont = pontoz(run.item, run.jelolt);
    run.kesz = true;
    run.n += 1;
    run.pont += pont;
    run.max += run.item.p;
    if (pont === run.item.p) run.hibatlan += 1;
    else run.hibak.push({ item: run.item, jelolt: run.jelolt, pont });
    statRogzit([[run.item.tema, pont === run.item.p]]);
    render();
  }

  function tovabb() {
    if (cfg.hossz && run.n >= cfg.hossz) eredmeny(); else uj();
    window.scrollTo(0, 0);
  }

  function eredmeny() {
    setView(`
      <div class="stage">
        <div class="panel">
          <p class="eyebrow">${esc(cfg.cim)} – eredmény</p>
          <p class="result-score">${szazalek(run.pont, run.max)}%</p>
          <p class="result-sub">${run.pont} / ${run.max} pont · ${run.hibatlan} hibátlan ${run.n} kérdésből</p>
          <div class="btn-row" style="margin-top:16px">
            <button class="btn btn-primary" type="button" id="ujra">Új kör</button>
            <a class="btn" href="${cfg.vissza}">Másik téma</a>
            <a class="btn" href="#">Vissza a versenyfelkészítőhöz</a>
          </div>
        </div>
        ${run.hibak.length ? `
          <section class="section">
            <div class="section-head"><h2 class="section-title">Ezeket nézd át</h2><span class="section-note">${run.hibak.length} kérdés</span></div>
            <div class="review">${run.hibak.map((h) => atnezesHtml(h.item, h.jelolt, h.pont)).join('')}</div>
          </section>` : `<p class="section-note" style="margin-top:14px">${run.n ? 'Hibátlan – nincs mit átnézni.' : 'Nem oldottál meg feladatot.'}</p>`}
      </div>`);
    main.querySelector('#ujra').addEventListener('click', cfg.ujra);
    window.scrollTo(0, 0);
  }

  function onClick(e) {
    const ans = e.target.closest('.answer[data-o]');
    if (ans) { jelol(Number(ans.dataset.o)); return; }
    if (e.target.closest('#ellenoriz')) ellenoriz();
    else if (e.target.closest('#tovabb')) tovabb();
    else if (e.target.closest('#masik')) uj();
    else if (e.target.closest('#vege')) eredmeny();
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !run.item || !main.querySelector('.answers')) return;
    const k = e.key.toLowerCase();
    const betu = k.length === 1 ? BETUK.indexOf(k) : -1;
    if (betu >= 0 && betu < 4) jelol(betu);
    else if (/^[1-4]$/.test(k)) jelol(Number(k) - 1);
    else if (e.key === 'Enter' && !e.target.closest('button, a')) {
      e.preventDefault();
      if (run.kesz) tovabb(); else ellenoriz();
    }
  }

  setView('', () => {
    main.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  });
  main.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  uj();
  window.scrollTo(0, 0);
}

/** Témakörös kör: a statikus kérdések mellé (ha kérted) a témák számolós feladatai */
function temaKor(temak, db, szamolos) {
  const statikus = KERDESEK.filter((k) => temak.has(k.t)).map((k) => ({ t: k.t, k }));
  const gens = szamolos ? GENERATOROK.filter((g) => temak.has(g.tema)) : [];
  /* Számszerű körben a generátorok kétszeres súllyal kerülnek a készletbe
   * (mindig új számokkal), a „Mind” körben mindegyik egyszer. */
  const suly = db === 'mind' ? 1 : 2;
  const keszlet = [...statikus, ...gens.flatMap((g) => Array.from({ length: suly }, () => ({ t: g.tema, g })))];
  const n = db === 'mind' ? keszlet.length : Math.min(db, keszlet.length);
  const valasztott = shuffle(valogat(keszlet, n, (x) => x.t));
  if (!valasztott.length) return;

  gyakorlas({
    cim: 'Témagyakorlás',
    vissza: '#tema',
    hossz: valasztott.length,
    kovetkezo: (i) => (valasztott[i].k ? itemFromKerdes(valasztott[i].k) : itemFromGen(valasztott[i].g)),
    ujra: () => temaKor(temak, db, szamolos)
  });
}

function szamolasKor(genIdk) {
  const gens = GENERATOROK.filter((g) => genIdk.has(g.id));
  if (!gens.length) return;
  let elozo = null;
  gyakorlas({
    cim: gens.length === 1 ? gens[0].nev : 'Számolás',
    vissza: '#szamolas',
    hossz: 0,
    kovetkezo: () => {
      let g = pick(gens);
      if (gens.length > 1) while (g === elozo) g = pick(gens);
      elozo = g;
      return itemFromGen(g);
    },
    ujra: () => szamolasKor(genIdk)
  });
}

function viewTemaBeallitas() {
  const stat = store.get(STAT_KEY, {}).temak || {};
  const temak = new Set(TEMAK.map((t) => t.id));
  let db = 20;
  let szamolos = true;
  const darab = (id) => KERDESEK.filter((k) => k.t === id).length + GENERATOROK.filter((g) => g.tema === id).length;

  setView(`
    <div class="stage">
      <div class="page-head">
        <a class="back-link" href="#">← Versenyfelkészítő</a>
        <h1 class="page-title">Témagyakorlás</h1>
        <p class="page-sub">Kérdésenként azonnal látod a megoldást és a magyarázatot. A százalék a témában eddig hibátlanul megoldott kérdések aránya.</p>
      </div>
      <div class="panel setup">
        ${RESZEK.map((r) => `
          <div class="setup-group">
            <div class="vz-csoport-fej">
              <p class="label">${r.rom} ${esc(r.nev)}</p>
              <button class="btn btn-small" type="button" data-resz="${r.id}">Mind / egyik sem</button>
            </div>
            <div class="chip-row">
              ${TEMAK.filter((t) => t.resz === r.id).map((t) => {
                const s = stat[t.id];
                return `<button class="chip" type="button" data-id="${t.id}" aria-pressed="true">${esc(t.nev)} <span class="chip-count">${darab(t.id)}${s && s.ossz ? ` · ${szazalek(s.ok, s.ossz)}%` : ''}</span></button>`;
              }).join('')}
            </div>
          </div>`).join('')}
        <div class="setup-group">
          <p class="label">Hány kérdés?</p>
          <div class="chip-row" id="db">
            ${[10, 20, 40, 'mind'].map((n) => `<button class="chip" type="button" data-db="${n}" aria-pressed="${n === db}">${n === 'mind' ? 'Mind' : n}</button>`).join('')}
            <button class="chip" type="button" id="szamolos" aria-pressed="true">Számolós feladatokkal</button>
          </div>
        </div>
        <div class="btn-row"><button class="btn btn-primary" type="button" id="indit">Indítás</button></div>
      </div>
    </div>`);

  const inditGomb = main.querySelector('#indit');
  const frissit = () => { inditGomb.disabled = !temak.size; };
  bindChips(main.querySelector('.setup'), '.chip[data-id]', temak, frissit);

  main.querySelector('.setup').addEventListener('click', (e) => {
    const reszGomb = e.target.closest('[data-resz]');
    if (reszGomb) {
      const ids = TEMAK.filter((t) => t.resz === reszGomb.dataset.resz).map((t) => t.id);
      const mind = ids.every((id) => temak.has(id));
      ids.forEach((id) => {
        if (mind) temak.delete(id); else temak.add(id);
        main.querySelector(`.chip[data-id="${id}"]`).setAttribute('aria-pressed', !mind);
      });
      frissit();
      return;
    }
    const dbGomb = e.target.closest('[data-db]');
    if (dbGomb) {
      db = dbGomb.dataset.db === 'mind' ? 'mind' : Number(dbGomb.dataset.db);
      main.querySelectorAll('[data-db]').forEach((c) => c.setAttribute('aria-pressed', c === dbGomb));
    }
  });
  main.querySelector('#szamolos').addEventListener('click', (e) => {
    szamolos = !szamolos;
    e.currentTarget.setAttribute('aria-pressed', szamolos);
  });
  inditGomb.addEventListener('click', () => temaKor(temak, db, szamolos));
}

function viewSzamolasBeallitas() {
  const valasztott = new Set(GENERATOROK.map((g) => g.id));

  setView(`
    <div class="stage">
      <div class="page-head">
        <a class="back-link" href="#">← Versenyfelkészítő</a>
        <h1 class="page-title">Számolás</h1>
        <p class="page-sub">Minden feladat új számokkal jön, ellenőrzés után lépésenkénti levezetéssel. Annyit gyakorolsz, amennyit akarsz; a Befejezés gomb összesít.</p>
      </div>
      <div class="panel setup">
        ${RESZEK.map((r) => {
          const gens = GENERATOROK.filter((g) => g.resz === r.id);
          return gens.length ? `
            <div class="setup-group">
              <div class="vz-csoport-fej">
                <p class="label">${r.rom} ${esc(r.nev)}</p>
                <button class="btn btn-small" type="button" data-resz="${r.id}">Mind / egyik sem</button>
              </div>
              <div class="chip-row">
                ${gens.map((g) => `<button class="chip" type="button" data-id="${g.id}" aria-pressed="true">${esc(g.nev)}</button>`).join('')}
              </div>
            </div>` : '';
        }).join('')}
        ${SZ.forma === 'egyben'
          ? '<p class="section-note">Az alhálózat- és a számrendszerfeladatokat érdemes fejben és papíron is begyakorolni, hogy a versenyen gyorsan menjenek.</p>'
          : '<p class="section-note">Tarts magad mellett egy egyszerű, nem programozható számológépet: a versenyen is csak az használható.</p>'}
        <div class="btn-row"><button class="btn btn-primary" type="button" id="indit">Indítás</button></div>
      </div>
    </div>`);

  const inditGomb = main.querySelector('#indit');
  const frissit = () => { inditGomb.disabled = !valasztott.size; };
  bindChips(main.querySelector('.setup'), '.chip[data-id]', valasztott, frissit);
  main.querySelector('.setup').addEventListener('click', (e) => {
    const reszGomb = e.target.closest('[data-resz]');
    if (!reszGomb) return;
    const ids = GENERATOROK.filter((g) => g.resz === reszGomb.dataset.resz).map((g) => g.id);
    const mind = ids.every((id) => valasztott.has(id));
    ids.forEach((id) => {
      if (mind) valasztott.delete(id); else valasztott.add(id);
      main.querySelector(`.chip[data-id="${id}"]`).setAttribute('aria-pressed', !mind);
    });
    frissit();
  });
  inditGomb.addEventListener('click', () => szamolasKor(valasztott));
}

/* =========================================================================
 * 7. ÚTVONAL
 * #               menü
 * #verseny        próbaverseny beállítása       #fut   a futó próbaverseny
 * #tema           témagyakorlás beállítása      #tema=<téma vagy rész>   azonnal indul
 * #szamolas       számolás beállítása           #szamolas=<generátor>    azonnal indul
 * ========================================================================= */
function route() {
  let hash = '';
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch (e) { hash = ''; }

  if (vedett) {
    if (`#${hash}` === vedett.hash) return;
    if (!window.confirm(vedett.uzenet)) {
      history.replaceState(null, '', vedett.hash);     // nem vált ki újabb hashchange-et
      return;
    }
  }

  const [view, arg] = hash.split('=');
  if (view === 'fut') {
    const st = futoBetolt();
    if (st && st.szakma !== SZ.id) szakmaBeallit(st.szakma, true);    // a futó verseny szakmájára váltunk
    if (st) viewVizsga(st); else viewMenu();
  } else if (view === 'verseny') viewVizsgaBeallitas();
  else if (view === 'tema' && arg && (TEMA.has(arg) || RESZ.has(arg))) {
    temaKor(new Set(TEMAK.filter((t) => t.id === arg || t.resz === arg).map((t) => t.id)), 10, true);
  } else if (view === 'tema') viewTemaBeallitas();
  else if (view === 'szamolas' && arg && GENERATOROK.some((g) => g.id === arg)) szamolasKor(new Set([arg]));
  else if (view === 'szamolas') viewSzamolasBeallitas();
  else viewMenu();

  window.scrollTo(0, 0);
}

/* Az aktuális hash-re mutató link nem vált ki hashchange-et: ilyenkor kézzel frissítünk */
main.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const cel = a.getAttribute('href');
  if ((cel === '#' ? '' : cel) === location.hash) {
    e.preventDefault();
    route();
  }
});

window.addEventListener('hashchange', route);
route();
