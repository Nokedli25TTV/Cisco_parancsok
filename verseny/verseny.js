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
 * 7. Korábbi versenyek: statisztika és gyakorlás (csak rendszerüzemeltető)
 * 8. Útvonal (hash)
 *
 * Tartalom: feladatok.js és generatorok.js (infokommunikációs bank és
 * számolós feladatok), feladatok-rsz.js (rendszerüzemeltető; a közös
 * kérdéseket az előbbiekből veszi át), feladatok-rsz-tipusok.js
 * (párosítás, kiegészítés, szakmai angol), feladatok-korabbi.js (a 2022–2026-os
 * versenyek kérdései saját szöveggel; statisztikájuk: korabbi.js). A pontozás:
 * ertekeles.js, az ajánlás (hibalista, gyenge témák): ajanlo.js.
 * Haladás: a böngésző tárhelyén (csak ezen az eszközön), szakmánként külön.
 * ========================================================================= */

/* =========================================================================
 * 1. SEGÉDEK, SZAKMÁK, TÁROLÁS
 * ========================================================================= */
const { esc, rich, store, shuffle, dayKey } = Hub;
const main = document.getElementById('main');

const FUTO_KEY = 'hub-verseny-futo';      // a félbehagyott próbaverseny teljes állapota (szakmával)
const SZAKMA_KEY = 'hub-verseny-szakma';  // a kiválasztott szakma id-je
const VIZSGA_MAX = 50;                    // ennyi próbaverseny eredménye marad meg szakmánként
const VIZSGA_MENU = 10;                   // ennyi látszik a menüben (a többi a Statisztikában)

/* A szakmák leírása a szakmak.js-ben van (VERSENY_SZAKMAK). */
const SZAKMAK = VERSENY_SZAKMAK;
const SZAKMA = new Map(SZAKMAK.map((s) => [s.id, s]));

/* Az aktuális szakma adatai: szakmaBeallit() tölti fel őket */
let SZ, RESZEK, TEMAK, KERDESEK, KERDES_ID, GENERATOROK, RESZ, TEMA, TEMA_SORREND, STAT_KEY;

function szakmaBeallit(id, ment) {
  SZ = SZAKMA.get(id) || SZAKMAK[0];
  RESZEK = SZ.reszek;
  TEMAK = SZ.temak;
  KERDESEK = SZ.kerdesek;
  KERDES_ID = new Map(KERDESEK.map((k) => [k.id, k]));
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

/** Egy megoldott feladat eredménye a statisztikához. A számolós feladat
 *  mindig új számokkal jön, ezért az nem kerül a hibalistára (nincs id). */
const eredmenyBol = (item, ok) => ({ tema: item.tema, ok, id: item.gen ? null : item.id });

/** Témánkénti statisztika és hibalista (ajanlo.js). eredmenyek: eredmenyBol()
 *  elemei. Visszaadja, hány kérdés került le a hibalistáról. */
function statRogzit(eredmenyek) {
  const data = store.get(STAT_KEY, {});
  const lekerult = Ajanlo.rogzit(data, eredmenyek, dayKey());
  store.set(STAT_KEY, data);
  Haladas.naploz(`vz-${SZ.id}`, eredmenyek.filter((e) => e.ok).length, eredmenyek.length);
  return lekerult;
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
 * Egységes alak: { id, tipus?, tema, resz, q, m, p, mvs, angol?, … } és típusonként
 *   feleletválasztás: opts: [{ t, ok }], abra?, tabla?, mono?
 *   párosítás (par):  bal: [..], jobb: [..], megold: [jobb index soronként]
 *   kiegészítés (kieg): be: ['elfogadott', …]
 * A válaszok és a párok már keverve vannak (ertekeles.js írja le a jelölést).
 * mvs: mindent vagy semmit pontozás (a kérdéssel együtt mentődik).
 * ========================================================================= */
function itemFromKerdes(k) {
  const alap = {
    id: k.id, tema: k.t, resz: TEMA.get(k.t).resz, q: k.q, m: k.m, p: pontja(k),
    mvs: SZ.mindentVagySemmit,
    angol: Boolean(k.angol),
    ...(k.el ? { evek: Korabbi.evei(k) } : {})
  };
  if (k.tipus === 'par') {
    const sorok = shuffle(k.parok.map(([b, j]) => ({ b, j })));
    const jobb = shuffle([...k.parok.map((p) => p[1]), ...(k.tobblet || [])]);
    return { ...alap, tipus: 'par', bal: sorok.map((x) => x.b), jobb, megold: sorok.map((x) => jobb.indexOf(x.j)) };
  }
  if (k.tipus === 'kieg') return { ...alap, tipus: 'kieg', be: k.be.slice() };
  const jo = k.jo || 1;
  return { ...alap, tabla: k.tabla || null, opts: shuffle(k.a.map((t, i) => ({ t, ok: i < jo }))) };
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

/** Rendszerüzemeltető (mvs): csak a hibátlan megoldás ér pontot, minden más 0
 *  – a 2025–2026-os feladatlapok szabálya. Infokommunikációs: a kérdés pontja
 *  egyenlően oszlik el a helyes válaszok között: minden megjelölt helyes válasz
 *  hozzáad egy részt, minden megjelölt rossz levon egyet, kérdésenként legalább
 *  0 pont. (Saját értelmezés a hivatalos „kihagyás vagy rossz jelölés
 *  pontlevonással jár” szabályról.) Részletek: ertekeles.js. */
const pontoz = Ertekeles.pontoz;
const tipusa = Ertekeles.tipusa;
const TIPUS_NEV = { val: 'Feleletválasztás', par: 'Párosítás', kieg: 'Kiegészítés' };

/** A kérdés fejlécébe: „ · Párosítás”, „ · Szakmai angol”, „ · OSZTV 2023, 2025” */
const tipusCimke = (item) => [tipusa(item) === 'val' ? '' : TIPUS_NEV[tipusa(item)], item.angol ? 'Szakmai angol' : '',
  item.evek ? `OSZTV ${item.evek.join(', ')}` : '']
  .filter(Boolean).map((x) => ` · ${x}`).join('');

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
function reszKerdesei(reszId, n, csakKorabbi) {
  const sajat = KERDESEK.filter((k) => TEMA.get(k.t).resz === reszId && (!csakKorabbi || k.el));
  const genDb = csakKorabbi ? 0 : Math.min(SZ.genMax[reszId] || 0, Math.round(n / 8));
  const gens = valogat(GENERATOROK.filter((g) => g.resz === reszId), genDb, (g) => g.tema).map(itemFromGen);
  const tobbi = valogat(sajat, n - gens.length, (k) => k.t).map(itemFromKerdes);
  return [...tobbi, ...gens].sort(temaSorrend);
}

/** A próbaverseny kérdései és ideje. tipus: 'teljes' vagy egy rész id-je.
 *  csakKorabbi: csak a korábbi versenyek kérdéseiből (rendszerüzemeltető). */
function osszeallit(tipus, csakKorabbi = false) {
  const reszek = tipus === 'teljes' ? RESZEK.map((r) => r.id) : [tipus];
  if (SZ.forma === 'egyben') {
    const items = tipus === 'teljes'
      ? reszek.flatMap((r) => reszKerdesei(r, RESZ.get(r).db, csakKorabbi))
      : reszKerdesei(tipus, SZ.reszKerdes, csakKorabbi);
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
function valasztasHtml(item, kerdesIdx, jelolt, allapot) {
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

const PAR_BETU = 'ABCDEFGH';
const sima = (s) => String(s).replace(/`|\*\*/g, '');

/** Párosítás: a lehetőségek betűvel, alattuk soronként egy választó */
function parosHtml(item, kerdesIdx, jelolt, kesz) {
  const jok = kesz ? Ertekeles.parJok(item, jelolt) : null;
  return `<div class="vz-par">
    <ol class="vz-par-jobb" aria-label="Válaszlehetőségek">${item.jobb.map((t, k) => `
      <li><span class="vz-par-betu">${PAR_BETU[k]}</span><span>${rich(t)}</span></li>`).join('')}
    </ol>
    <div class="vz-par-sorok">${item.bal.map((b, s) => {
      const v = Number.isInteger(jelolt[s]) ? jelolt[s] : -1;
      const id = `par${kerdesIdx}-${s}`;
      return `<div class="vz-par-sor"${kesz ? ` data-state="${jok[s] ? 'ok' : 'bad'}"` : ''}>
        <label class="vz-par-bal" for="${id}"><span class="vz-par-szam">${s + 1}.</span><span>${rich(b)}</span></label>
        <select class="field vz-par-val" id="${id}" data-q="${kerdesIdx}" data-sor="${s}"${kesz ? ' disabled' : ''}>
          <option value="-1"${v < 0 ? ' selected' : ''}>Válassz…</option>
          ${item.jobb.map((t, k) => `<option value="${k}"${v === k ? ' selected' : ''}>${PAR_BETU[k]} – ${esc(sima(t))}</option>`).join('')}
        </select>
        ${kesz && !jok[s] ? `<p class="vz-helyes">Helyesen: <strong>${PAR_BETU[item.megold[s]]}</strong> – ${rich(item.jobb[item.megold[s]])}</p>` : ''}
      </div>`;
    }).join('')}</div>
  </div>`;
}

/** Kiegészítés: egy beviteli mező */
function kiegHtml(item, kerdesIdx, jelolt, kesz) {
  const v = jelolt[0] || '';
  const jo = kesz && Ertekeles.kiegJo(item, v);
  return `<div class="vz-kieg">
    <input class="field mono vz-be" type="text" id="be${kerdesIdx}" data-q="${kerdesIdx}" value="${esc(v)}"
      placeholder="Írd ide a választ" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
      aria-label="Válasz"${kesz ? ` data-state="${jo ? 'ok' : 'bad'}" readonly` : ''}>
    ${kesz && !jo ? `<p class="vz-helyes">Helyes válasz: <strong class="mono">${esc(item.be[0])}</strong>${item.be.length > 1 ? ` <span class="faint">(így is elfogadjuk: ${item.be.slice(1).map(esc).join(' · ')})</span>` : ''}</p>` : ''}
  </div>`;
}

/** A kérdés válaszrésze típus szerint; kesz: kiértékelés után */
function valaszHtml(item, kerdesIdx, jelolt, kesz) {
  if (tipusa(item) === 'par') return parosHtml(item, kerdesIdx, jelolt, kesz);
  if (tipusa(item) === 'kieg') return kiegHtml(item, kerdesIdx, jelolt, kesz);
  return valasztasHtml(item, kerdesIdx, jelolt, kesz ? kiertekelo(item, jelolt) : null);
}

const ALLAPOT_SZOVEG = { ok: 'helyes – jelölted', bad: 'rossz – jelölted', missed: 'helyes – nem jelölted' };

/** Az átnézés válaszlistája típus szerint */
function atnezesValaszok(item, jelolt) {
  if (tipusa(item) === 'par') {
    const jok = Ertekeles.parJok(item, jelolt);
    return `<ul class="vz-valaszok">${item.bal.map((b, s) => {
      const v = Number.isInteger(jelolt[s]) ? jelolt[s] : -1;
      const sajat = v >= 0 ? `${PAR_BETU[v]} – ${rich(item.jobb[v])}` : '<span class="faint">nem választottál</span>';
      return `<li data-state="${jok[s] ? 'ok' : 'bad'}"><span>${s + 1}. ${rich(b)} → ${sajat}</span>${jok[s]
        ? '<span class="vz-jel">jó</span>'
        : `<span class="vz-jel">helyesen: ${PAR_BETU[item.megold[s]]} – ${esc(sima(item.jobb[item.megold[s]]))}</span>`}</li>`;
    }).join('')}</ul>`;
  }
  if (tipusa(item) === 'kieg') {
    const v = jelolt[0] || '';
    const jo = Ertekeles.kiegJo(item, v);
    return `<ul class="vz-valaszok">
      <li data-state="${jo ? 'ok' : 'bad'}"><span class="mono">${v.trim() ? esc(v) : '<span class="faint">nem válaszoltál</span>'}</span><span class="vz-jel">${jo ? 'jó' : 'rossz'}</span></li>
      ${jo ? '' : `<li data-state="missed"><span class="mono">${item.be.map(esc).join(' · ')}</span><span class="vz-jel">helyes válasz</span></li>`}
    </ul>`;
  }
  const allapot = kiertekelo(item, jelolt);
  return `<ul class="vz-valaszok">${item.opts.map((o, i) => {
    const st = allapot(i);
    return `<li data-state="${st}"><span${item.mono ? ' class="mono"' : ''}>${rich(o.t)}</span>${ALLAPOT_SZOVEG[st] ? `<span class="vz-jel">${ALLAPOT_SZOVEG[st]}</span>` : ''}</li>`;
  }).join('')}</ul>`;
}

/** Egy kérdés átnézése: mit jelöltél, mi lett volna a helyes, magyarázat */
function atnezesHtml(item, jelolt, pont, cimke) {
  return `<div class="review-item"${pont === item.p ? ' data-ok' : ''}>
    <div class="vz-kerdes-fej">
      <span class="q-topic">${cimke ? `${esc(cimke)} · ` : ''}${esc(temaNev(item.tema))}${esc(tipusCimke(item))}</span>
      <span class="badge"${pont === item.p ? '' : ' data-warn'}>${pont} / ${item.p} pont</span>
    </div>
    <p class="review-q">${rich(item.q)}</p>
    ${mellekletHtml(item)}
    ${atnezesValaszok(item, jelolt)}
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
    icon: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 6.5h7M8.5 11h1M12 11h0M15.5 11h0M8.5 14.5h1M12 14.5h0M15.5 14.5h0M8.5 18h1M12 18h3.5"/>' },
  { id: 'korabbi', nev: 'Korábbi versenyek', tone: 'var(--cat-wan)', csakKorabbi: true,
    leiras: 'A 2022–2026-os feladatsorok kérdései: mi ismétlődik, milyen témákból jön a legtöbb, és gyakorlás évenként.',
    icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' }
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

/* Ajánlott gyakorlás: egy körben ennyi kérdés jön */
const HIBA_KOR = 20;
const AJANLO_KOR = 10;

/** „Ajánlott gyakorlás” a menüben: hibalista, gyenge és még érintetlen témák */
function ajanloHtml(data) {
  const temak = data.temak || {};
  const temaIdk = TEMAK.map((t) => t.id);
  const hibaDb = Ajanlo.hibaLista(data.hibak, (id) => KERDES_ID.has(id)).length;
  const gyenge = Ajanlo.gyengeTemak(temak, temaIdk, 3);
  const uresek = Ajanlo.erintetlen(temak, temaIdk);
  const hatar = `${Math.round(Ajanlo.HATAR * 100)}%`;
  const temaChip = (id, szam) => `<a class="chip" href="#tema=${id}">${esc(temaNev(id))}${szam ? ` <span class="chip-count">${szam}</span>` : ''}</a>`;

  const sorok = [];
  if (hibaDb) {
    sorok.push({
      id: 'hibak', cim: 'Hibáid ismétlése',
      szoveg: `${hibaDb} kérdés, amelyet legutóbb elrontottál. Ha egy kérdés kétszer egymás után sikerül, lekerül a listáról.${hibaDb > HIBA_KOR ? ` Egy körben a ${HIBA_KOR} legtöbbször elrontott jön.` : ''}`,
      gomb: `<a class="btn btn-small btn-primary" href="#hibak">Ismétlés</a>`
    });
  }
  if (gyenge.length) {
    sorok.push({
      id: 'gyenge', cim: 'Gyenge témák',
      szoveg: `A legutóbbi válaszaid alapján ezekben vagy ${hatar} alatt.`,
      chipek: gyenge.map((g) => temaChip(g.id, `${g.szazalek}%`)).join(''),
      gomb: `<a class="btn btn-small${hibaDb ? '' : ' btn-primary'}" href="#gyenge">${AJANLO_KOR} kérdés ezekből</a>`
    });
  }
  if (uresek.length && uresek.length < temaIdk.length) {
    sorok.push({
      id: 'erintetlen', cim: 'Még nem gyakoroltad',
      szoveg: `${uresek.length} témában még egy kérdést sem oldottál meg.`,
      chipek: uresek.slice(0, 6).map((id) => temaChip(id)).join('')
        + (uresek.length > 6 ? `<span class="section-note">és még ${uresek.length - 6}</span>` : ''),
      gomb: `<a class="btn btn-small" href="#erintetlen">${AJANLO_KOR} kérdés ezekből</a>`
    });
  }
  if (!sorok.length) {
    sorok.push(uresek.length
      ? { id: 'kezdes', cim: 'Még nincs eredményed', szoveg: 'Írj egy próbaversenyt, vagy gyakorolj néhány témát: utána itt látod, mit érdemes ismételni.' }
      : { id: 'kesz', cim: 'Jól állsz', szoveg: `Nincs ${hatar} alatti témád, és a hibalistád is üres. Mérd fel magad egy teljes próbaversenyen, időre.` });
    sorok[0].gomb = '<a class="btn btn-small btn-primary" href="#verseny">Próbaverseny</a>';
  }

  return `
    <section class="section stage">
      <div class="section-head"><h2 class="section-title">Ajánlott gyakorlás</h2><span class="section-note">a legutóbbi eredményeid alapján</span></div>
      <div class="panel vz-ajanlo">
        ${sorok.map((s) => `
          <div class="vz-ajanlo-sor" data-ajanlo="${s.id}">
            <div class="vz-ajanlo-szoveg">
              <p class="vz-ajanlo-cim">${s.cim}</p>
              <p class="section-note">${s.szoveg}</p>
              ${s.chipek ? `<div class="chip-row">${s.chipek}</div>` : ''}
            </div>
            ${s.gomb}
          </div>`).join('')}
      </div>
    </section>`;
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

  const meta = {
    verseny: vizsgak.length ? `legutóbb ${vizsgak[0].pont} / ${vizsgak[0].max} pont` : 'még nem volt',
    tema: `${KERDESEK.length} kérdés${osszesValasz ? ` · eddig ${szazalek(osszeg(reszStat.map((x) => x.ok)), osszesValasz)}% hibátlan` : ''}`,
    szamolas: `${GENERATOROK.length} feladattípus, mindig új számokkal`,
    korabbi: SZ.korabbi ? `${SZ.korabbi.evek.length} feladatsor, ${KERDESEK.filter((k) => k.el).length} kérdés` : ''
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
      ${MODES.filter((m) => !m.csakKorabbi || SZ.korabbi).map((m) => `
        <a class="tile" href="#${m.id}" style="--tone: ${m.tone}">
          <span class="tile-icon" aria-hidden="true"><svg class="hub-icon" viewBox="0 0 24 24">${m.icon}</svg></span>
          <span class="tile-title">${m.nev}</span>
          <span class="tile-desc">${m.leiras || SZ.mod[m.id]}</span>
          <span class="tile-meta">${esc(meta[m.id])}</span>
        </a>`).join('')}
    </div>

    ${ajanloHtml(data)}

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

    ${Object.keys(GYORS_SZUROK).some(gyorsDarab) ? `
      <section class="section stage">
        <div class="section-head"><h2 class="section-title">Feladattípusok</h2><span class="section-note">10 kérdés az összes témából</span></div>
        <div class="chip-row vz-gyors">
          ${Object.keys(GYORS_SZUROK).filter(gyorsDarab).map((id) => `<a class="chip" href="#tema=${id}">${GYORS_SZUROK[id].cim} <span class="chip-count">${gyorsDarab(id)}</span></a>`).join('')}
        </div>
      </section>` : ''}

    ${vizsgak.length ? `
      <section class="section stage">
        <div class="section-head"><h2 class="section-title">Korábbi próbaversenyek</h2><a class="section-link" href="../statisztika/#verseny">Részletes statisztika</a></div>
        <ul class="history panel">
          ${vizsgak.slice(0, VIZSGA_MENU).map((v) => `<li><span>${esc(v.d)} · ${esc(vizsgaNev(v.tipus))}${v.perc ? ` · ${v.perc} perc` : ''}</span><span><strong>${v.pont} / ${v.max}</strong> pont (${szazalek(v.pont, v.max)}%)</span></li>`).join('')}
        </ul>
      </section>` : ''}

    <section class="section stage">
      <p class="section-note">A kérdések saját feladatok a verseny témaköreiből és formájában, nem a hivatalos feladatlapok másolatai.${SZ.korabbi ? ' A korábbi versenyek kérdései is saját szöveggel szerepelnek: ugyanazt a tudást kérik, ugyanaz a helyes válasz.' : ''}</p>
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
    ${KERDESEK.some((k) => k.tipus) ? '<li>Van <strong>párosítás</strong> (minden sorhoz válaszd ki a párját a listából) és <strong>kiegészítés</strong> (írd be a választ; a kis- és nagybetű nem számít) is. Ezeknél is csak a hibátlan válasz ér pontot.</li>' : ''}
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
  let csakKorabbi = false;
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
        ${SZ.korabbi ? `
          <div class="setup-group">
            <p class="label">Kérdések</p>
            <div class="chip-row">
              <button class="chip" type="button" id="csak-korabbi" aria-pressed="false">Csak a korábbi versenyek kérdései <span class="chip-count">${KERDESEK.filter((k) => k.el).length}</span></button>
            </div>
          </div>` : ''}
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
  const korabbiGomb = main.querySelector('#csak-korabbi');
  if (korabbiGomb) {
    korabbiGomb.addEventListener('click', () => {
      csakKorabbi = !csakKorabbi;
      korabbiGomb.setAttribute('aria-pressed', csakKorabbi);
    });
  }
  main.querySelector('#indit').addEventListener('click', () => {
    if (kesz && !window.confirm('A félbehagyott próbaverseny elvész. Indítod az újat?')) return;
    vizsgaIndit(tipus, idore, csakKorabbi);
  });
}

function vizsgaIndit(tipus, idore, csakKorabbi = false) {
  const { reszek, items, perc } = osszeallit(tipus, csakKorabbi);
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
  const kitoltve = (r) => indexek(r).filter((i) => Ertekeles.erintett(st.items[i], st.jelolt[i])).length;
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
        <span class="q-topic">${sorszam}. kérdés${esc(tipusCimke(item))}</span>
        <span class="badge">${item.p} pont</span>
      </div>
      <h2 class="q-text">${rich(item.q)}</h2>
      ${mellekletHtml(item)}
      ${valaszHtml(item, i, st.jelolt[i], false)}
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

    statRogzit(st.items.map((it, i) => eredmenyBol(it, pontok[i] === it.p)));
    const reszek = {};
    st.items.forEach((it, i) => {
      const r = reszek[it.resz] || (reszek[it.resz] = [0, 0]);
      r[0] += pontok[i];
      r[1] += it.p;
    });
    const data = store.get(STAT_KEY, {});
    data.vizsgak = [{ d: dayKey(), tipus: st.tipus, pont, max, perc, reszek }, ...(data.vizsgak || [])].slice(0, VIZSGA_MAX);
    store.set(STAT_KEY, data);
    store.set(FUTO_KEY, null);

    viewEredmeny({ st, pontok, pont, max, perc, lejart });
  }

  /** A jelölés változott: számláló frissítése és mentés */
  function jelolve(i) {
    const r = st.items[i].resz;
    const db = main.querySelector(`[data-db="${r}"]`);
    if (db) db.textContent = `${kitoltve(r)}/${indexek(r).length}`;
    ment();
  }

  function onClick(e) {
    const ans = e.target.closest('.answer[data-q]');
    if (ans) {
      const i = Number(ans.dataset.q);
      const o = Number(ans.dataset.o);
      const j = st.jelolt[i];
      st.jelolt[i] = j.includes(o) ? j.filter((x) => x !== o) : [...j, o].sort();
      ans.setAttribute('aria-pressed', st.jelolt[i].includes(o));
      jelolve(i);
      return;
    }
    const ful = e.target.closest('[data-resz]');
    if (ful) { valt(ful.dataset.resz); return; }
    if (e.target.closest('#beadas, #beadas2')) {
      const ures = st.items.filter((it, i) => !Ertekeles.erintett(it, st.jelolt[i])).length;
      const hianyos = st.items.filter((it, i) => Ertekeles.erintett(it, st.jelolt[i]) && !Ertekeles.valaszolt(it, st.jelolt[i])).length;
      const gond = [
        ures ? `${ures} kérdésnél nem válaszoltál` : '',
        hianyos ? `${hianyos} párosítás hiányos` : ''
      ].filter(Boolean).join(', ');
      const kerdes = gond
        ? `Még ${gond}. Biztosan beadod?`
        : 'Beadod a próbaversenyt? Utána már nem módosíthatsz.';
      if (window.confirm(kerdes)) beadas(false);
    }
  }

  /* Párosítás: választó; kiegészítés: beviteli mező */
  function onChange(e) {
    const sel = e.target.closest('.vz-par-val[data-q]');
    if (!sel) return;
    const i = Number(sel.dataset.q);
    st.jelolt[i] = Ertekeles.parValaszt(st.items[i], st.jelolt[i], Number(sel.dataset.sor), Number(sel.value));
    jelolve(i);
  }
  function onInput(e) {
    const be = e.target.closest('.vz-be[data-q]');
    if (!be) return;
    const i = Number(be.dataset.q);
    st.jelolt[i] = Ertekeles.kiegBeir(be.value);
    jelolve(i);
  }

  function onBeforeUnload(e) { e.preventDefault(); e.returnValue = ''; }

  let timer = 0;
  if (!st.reszek.includes(st.aktiv)) st.aktiv = st.reszek[0];
  setView('', () => {
    main.removeEventListener('click', onClick);
    main.removeEventListener('change', onChange);
    main.removeEventListener('input', onInput);
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.removeEventListener('resize', igazitSav);
    clearInterval(timer);
    vedett = null;
  });

  if (ido().lejart) { beadas(true); return; }      // amíg nem volt nyitva, lejárt az idő

  main.addEventListener('click', onClick);
  main.addEventListener('change', onChange);
  main.addEventListener('input', onInput);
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

  /* Ahol pontot vesztettél: újragyakorolható, és a legrosszabb témák kiemelve */
  const vesztett = st.items.filter((it, i) => pontok[i] < it.p);
  const hibasForras = vesztett.map(forrasa).filter(Boolean);
  const vesztoTemak = [...vesztett.reduce((m, it) => m.set(it.tema, (m.get(it.tema) || 0) + 1), new Map())]
    .sort((a, b) => b[1] - a[1] || TEMA_SORREND.get(a[0]) - TEMA_SORREND.get(b[0]))
    .slice(0, 3);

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
        ${vesztoTemak.length ? `
          <div class="vz-veszto">
            <p class="label">A legtöbb pontot itt vesztetted</p>
            <div class="chip-row">${vesztoTemak.map(([id, n]) => `<a class="chip" href="#tema=${id}">${esc(temaNev(id))} <span class="chip-count">${n} kérdés</span></a>`).join('')}</div>
          </div>` : ''}
        <div class="btn-row" style="margin-top:16px">
          <a class="btn btn-primary" href="#verseny">Új próbaverseny</a>
          ${hibasForras.length ? `<button class="btn" type="button" id="hibasak">A hibásak gyakorlása (${hibasForras.length})</button>` : ''}
          <a class="btn" href="#">Vissza a versenyfelkészítőhöz</a>
        </div>
        ${vesztett.some((it) => !it.gen) ? '<p class="section-note vz-hibainfo">Az elrontott kérdések a hibalistádra is felkerültek: később a versenyfelkészítő „Hibáid ismétlése” sora hozza őket újra.</p>' : ''}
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
  const hibasGomb = main.querySelector('#hibasak');
  if (hibasGomb) hibasGomb.addEventListener('click', () => hibasKor(hibasForras, '#'));
  window.scrollTo(0, 0);
}

/* =========================================================================
 * 6. GYAKORLÁS – egyszerre egy kérdés, ellenőrzés után megoldás és magyarázat
 * cfg: { cim, vissza, hossz (0 = végtelen), kovetkezo(n) → item, ujra() }
 * ========================================================================= */
function gyakorlas(cfg) {
  const run = { item: null, jelolt: [], kesz: false, lekerult: false, n: 0, hibatlan: 0, pont: 0, max: 0, hibak: [], hibalistara: 0, hibalistarol: 0 };

  function uj() {
    run.item = cfg.kovetkezo(run.n);
    run.jelolt = [];
    run.kesz = false;
    run.lekerult = false;
    render();
  }

  function render() {
    const { item, kesz } = run;
    const sorszam = run.n + (kesz ? 0 : 1);
    const pont = kesz ? pontoz(item, run.jelolt) : 0;
    const utolso = cfg.hossz && run.n >= cfg.hossz;
    const tipus = tipusa(item);
    const vanKimaradt = kesz && tipus === 'val' && item.opts.some((o, i) => o.ok && !run.jelolt.includes(i));
    const tipp = {
      val: 'Jelöld meg az összes helyes választ, aztán ellenőrizd. Billentyűzet: a–d vagy 1–4, Enter.',
      par: 'Válaszd ki minden sorhoz a párját, aztán ellenőrizd.',
      kieg: 'Írd be a választ, aztán Enter vagy Ellenőrzés. A kis- és nagybetű nem számít.'
    }[tipus];
    const parJo = kesz && tipus === 'par' ? Ertekeles.parJok(item, run.jelolt).filter(Boolean).length : 0;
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
            <span class="q-topic">${esc(temaNev(item.tema))}${gen ? ` · ${esc(gen.nev)}` : ''}${esc(tipusCimke(item))}</span>
            <span class="badge">${item.p} pont</span>
          </div>
          <h1 class="q-text">${rich(item.q)}</h1>
          ${mellekletHtml(item)}
          ${valaszHtml(item, 0, run.jelolt, kesz)}
          ${kesz ? `
            <div class="feedback" role="status">
              <p class="feedback-title ${pont === item.p ? 'ok' : 'bad'}">${pont === item.p ? 'Hibátlan!' : pont > 0 ? 'Részben jó.' : 'Nem jó.'} ${pont} / ${item.p} pont</p>
              ${vanKimaradt ? '<p>A szaggatott keretes válasz is helyes, de nem jelölted.</p>' : ''}
              ${tipus === 'par' && pont < item.p ? `<p>${parJo} / ${item.bal.length} pár jó. Pontot csak a hibátlan párosítás ér.</p>` : ''}
              <p>${rich(item.m)}</p>
              ${run.lekerult ? '<p class="vz-lekerult">Kétszer egymás után sikerült: ez a kérdés lekerült a hibalistádról.</p>' : ''}
            </div>` : `<p class="vz-tipp">${tipp}</p>`}
        </div>
        <div class="stage-foot">
          ${cfg.hossz
            ? `<a class="btn" href="${cfg.vissza}">Kilépés</a>`
            : `<button class="btn" type="button" id="vege">Befejezés</button>`}
          <div class="btn-row">
            ${!kesz && !cfg.hossz ? '<button class="btn" type="button" id="masik">Másik feladat</button>' : ''}
            ${kesz
              ? `<button class="btn btn-primary" type="button" id="tovabb">${utolso ? 'Eredmény' : 'Tovább'}</button>`
              : `<button class="btn btn-primary" type="button" id="ellenoriz"${Ertekeles.valaszolt(item, run.jelolt) ? '' : ' disabled'}>Ellenőrzés</button>`}
          </div>
        </div>
      </div>`;

    if (kesz) main.querySelector('#tovabb').focus();
    else if (tipus === 'kieg' && window.matchMedia('(pointer: fine)').matches) main.querySelector('.vz-be').focus();
  }

  const gombFrissit = () => { main.querySelector('#ellenoriz').disabled = !Ertekeles.valaszolt(run.item, run.jelolt); };

  function jelol(o) {
    if (run.kesz || o >= run.item.opts.length) return;
    run.jelolt = run.jelolt.includes(o) ? run.jelolt.filter((x) => x !== o) : [...run.jelolt, o].sort();
    const gomb = main.querySelector(`.answer[data-o="${o}"]`);
    if (gomb) gomb.setAttribute('aria-pressed', run.jelolt.includes(o));
    gombFrissit();
  }

  function ellenoriz() {
    if (run.kesz || !Ertekeles.valaszolt(run.item, run.jelolt)) return;
    const pont = pontoz(run.item, run.jelolt);
    run.kesz = true;
    run.n += 1;
    run.pont += pont;
    run.max += run.item.p;
    const ok = pont === run.item.p;
    if (ok) run.hibatlan += 1;
    else run.hibak.push({ item: run.item, jelolt: run.jelolt, pont });
    if (!ok && !run.item.gen) run.hibalistara += 1;
    run.lekerult = statRogzit([eredmenyBol(run.item, ok)]) > 0;
    if (run.lekerult) run.hibalistarol += 1;
    render();
  }

  function tovabb() {
    if (cfg.hossz && run.n >= cfg.hossz) eredmeny(); else uj();
    window.scrollTo(0, 0);
  }

  function eredmeny() {
    const hibasForras = run.hibak.map((h) => forrasa(h.item)).filter(Boolean);
    const hibalista = [
      run.hibalistara ? `${run.hibalistara} elrontott kérdés felkerült a hibalistádra.` : '',
      run.hibalistarol ? `${run.hibalistarol} kérdés lekerült ${run.hibalistara ? 'róla' : 'a hibalistádról'}, mert kétszer egymás után sikerült.` : ''
    ].filter(Boolean).join(' ');
    setView(`
      <div class="stage">
        <div class="panel">
          <p class="eyebrow">${esc(cfg.cim)} – eredmény</p>
          <p class="result-score">${szazalek(run.pont, run.max)}%</p>
          <p class="result-sub">${run.pont} / ${run.max} pont · ${run.hibatlan} hibátlan ${run.n} kérdésből</p>
          ${hibalista ? `<p class="section-note vz-hibainfo">${hibalista}</p>` : ''}
          <div class="btn-row" style="margin-top:16px">
            <button class="btn btn-primary" type="button" id="ujra">Új kör</button>
            ${hibasForras.length ? `<button class="btn" type="button" id="hibasak">A hibásak újra (${hibasForras.length})</button>` : ''}
            ${cfg.vissza === '#' ? '' : `<a class="btn" href="${cfg.vissza}">Másik téma</a>`}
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
    const hibasGomb = main.querySelector('#hibasak');
    if (hibasGomb) hibasGomb.addEventListener('click', () => hibasKor(hibasForras, cfg.vissza));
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

  function onChange(e) {
    const sel = e.target.closest('.vz-par-val');
    if (!sel || run.kesz) return;
    run.jelolt = Ertekeles.parValaszt(run.item, run.jelolt, Number(sel.dataset.sor), Number(sel.value));
    gombFrissit();
  }

  function onInput(e) {
    const be = e.target.closest('.vz-be');
    if (!be || run.kesz) return;
    run.jelolt = Ertekeles.kiegBeir(be.value);
    gombFrissit();
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !run.item) return;
    const mezo = e.target.closest && e.target.closest('input, select, textarea');
    if (mezo) {
      if (e.key === 'Enter' && mezo.tagName === 'INPUT') {
        e.preventDefault();
        if (run.kesz) tovabb(); else ellenoriz();
      }
      return;
    }
    if (!main.querySelector('.answers')) {
      if (e.key === 'Enter' && run.kesz && !e.target.closest('button, a')) { e.preventDefault(); tovabb(); }
      return;
    }
    const k = e.key.toLowerCase();
    const betu = k.length === 1 ? BETUK.indexOf(k) : -1;
    if (betu >= 0) jelol(betu);
    else if (/^[1-8]$/.test(k)) jelol(Number(k) - 1);
    else if (e.key === 'Enter' && !e.target.closest('button, a')) {
      e.preventDefault();
      if (run.kesz) tovabb(); else ellenoriz();
    }
  }

  setView('', () => {
    main.removeEventListener('click', onClick);
    main.removeEventListener('change', onChange);
    main.removeEventListener('input', onInput);
    document.removeEventListener('keydown', onKey);
  });
  main.addEventListener('click', onClick);
  main.addEventListener('change', onChange);
  main.addEventListener('input', onInput);
  document.addEventListener('keydown', onKey);
  uj();
  window.scrollTo(0, 0);
}

/** Feladatszűrő: tipusok (Set: val, par, kieg), csak szakmai angol, csak a
 *  korábbi versenyek kérdései */
const SZURO_NELKUL = { tipusok: null, angol: false, korabbi: false };
const illik = (k, szuro) => (!szuro.tipusok || szuro.tipusok.has(k.tipus || 'val'))
  && (!szuro.angol || Boolean(k.angol)) && (!szuro.korabbi || Boolean(k.el));
/** Jöhet-e számolós feladat: csak feleletválasztásként, nem angol és nem korábbi versenyes körben */
const szamolhatSzuro = (szamolos, szuro) => szamolos && !szuro.angol && !szuro.korabbi
  && (!szuro.tipusok || szuro.tipusok.has('val'));

/** Közvetlen linkek: #tema=par, #tema=kieg, #tema=angol */
const GYORS_SZUROK = {
  par: { cim: 'Párosítás', szuro: { tipusok: new Set(['par']), angol: false } },
  kieg: { cim: 'Kiegészítés', szuro: { tipusok: new Set(['kieg']), angol: false } },
  angol: { cim: 'Szakmai angol', szuro: { tipusok: null, angol: true } }
};
const gyorsDarab = (id) => KERDESEK.filter((k) => illik(k, GYORS_SZUROK[id].szuro)).length;

/** Gyakorlókör adott feladatokból. forrasok: [{ t, k: kérdés } | { t, g: generátor }]
 *  cfg: { cim, vissza, ujra }. false, ha nincs egy feladat sem. */
function korInditas(forrasok, cfg) {
  if (!forrasok.length) return false;
  gyakorlas({
    cim: cfg.cim,
    vissza: cfg.vissza,
    hossz: forrasok.length,
    kovetkezo: (i) => (forrasok[i].k ? itemFromKerdes(forrasok[i].k) : itemFromGen(forrasok[i].g)),
    ujra: cfg.ujra
  });
  return true;
}

/** Egy már megjelent feladat forrása, hogy újra kiadható legyen (a számolós új számokkal) */
function forrasa(item) {
  if (item.gen) {
    const g = GENERATOROK.find((x) => x.id === item.gen);
    return g ? { t: g.tema, g } : null;
  }
  const k = KERDES_ID.get(item.id);
  return k ? { t: k.t, k } : null;
}

/** Ha az ajánlott kör elfogyott (pl. kiürült a hibalista), vissza a menübe */
function menube() {
  if (location.hash && location.hash !== '#') location.hash = '';
  else viewMenu();
}

/** Egy kör hibás feladatai újra, más sorrendben */
function hibasKor(forrasok, vissza) {
  return korInditas(shuffle(forrasok), { cim: 'A hibásak újra', vissza, ujra: () => hibasKor(forrasok, vissza) });
}

/** A hibalista kérdései: a többször elrontottak elöl, legfeljebb HIBA_KOR */
function hibaKor() {
  const idk = Ajanlo.hibaLista(store.get(STAT_KEY, {}).hibak, (id) => KERDES_ID.has(id)).slice(0, HIBA_KOR);
  return korInditas(shuffle(idk.map((id) => ({ t: KERDES_ID.get(id).t, k: KERDES_ID.get(id) }))), {
    cim: 'Hibáid ismétlése', vissza: '#', ujra: () => { if (!hibaKor()) menube(); }
  });
}

/** A leggyengébb témákból (ajanlo.js), minden körben újraszámolva */
function gyengeKor() {
  const gyenge = Ajanlo.gyengeTemak(store.get(STAT_KEY, {}).temak, TEMAK.map((t) => t.id), 3);
  return gyenge.length > 0 && temaKor(new Set(gyenge.map((g) => g.id)), {
    db: AJANLO_KOR, cim: 'Gyenge témák', vissza: '#', ujra: () => { if (!gyengeKor()) menube(); }
  });
}

/** A még érintetlen témákból, témánként felváltva */
function erintetlenKor() {
  const uresek = Ajanlo.erintetlen(store.get(STAT_KEY, {}).temak, TEMAK.map((t) => t.id));
  return uresek.length > 0 && temaKor(new Set(uresek), {
    db: AJANLO_KOR, cim: 'Még nem gyakorolt témák', vissza: '#', ujra: () => { if (!erintetlenKor()) menube(); }
  });
}

/** Témakörös kör: a statikus kérdések mellé (ha kérted) a témák számolós feladatai.
 *  db: kérdésszám vagy 'mind'; szuro: feladattípus-szűrő; ujra: az „Új kör” gomb
 *  (alapból ugyanezekből a témákból). false, ha nincs egy kérdés sem. */
function temaKor(temak, { db = 10, szamolos = true, szuro = SZURO_NELKUL, cim = 'Témagyakorlás', vissza = '#tema', ujra = null } = {}) {
  const statikus = KERDESEK.filter((k) => temak.has(k.t) && illik(k, szuro)).map((k) => ({ t: k.t, k }));
  const szamolhat = szamolhatSzuro(szamolos, szuro);
  const gens = szamolhat ? GENERATOROK.filter((g) => temak.has(g.tema)) : [];
  /* Számszerű körben a generátorok kétszeres súllyal kerülnek a készletbe
   * (mindig új számokkal), a „Mind” körben mindegyik egyszer. */
  const suly = db === 'mind' ? 1 : 2;
  const keszlet = [...statikus, ...gens.flatMap((g) => Array.from({ length: suly }, () => ({ t: g.tema, g })))];
  const n = db === 'mind' ? keszlet.length : Math.min(db, keszlet.length);
  const valasztott = shuffle(valogat(keszlet, n, (x) => x.t));
  return korInditas(valasztott, {
    cim, vissza, ujra: ujra || (() => temaKor(temak, { db, szamolos, szuro, cim, vissza }))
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

/* Ikonok és jelölőnégyzet a beállítóhoz (kozos/beallito.css, mint a Gyakorlóban) */
const GY_IKON = {
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  tovabb: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const gyIkon = (nev, cls = '') => `<svg class="gy-ic${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${GY_IKON[nev]}</svg>`;
const gyBox = `<span class="gy-box" aria-hidden="true">${gyIkon('check', 'gy-ic-check')}${gyIkon('minus', 'gy-ic-mixed')}</span>`;

const TEMA_BEALLITAS_KEY = 'hub-verseny-tema-beallitas';   // { szakmaId: { temak, n, mind, tipusok, angol, szamolos, korabbi } }
const TEMA_DB = [5, 10, 15, 20, 30, 50];

/** Témagyakorlás beállítója: a Gyakorló kvízének elrendezése (témák csoportonként
 *  jelölőnégyzettel, kérdésszám léptetővel és csúszkával, kapcsolók, összegzés). */
function viewTemaBeallitas() {
  const stat = store.get(STAT_KEY, {}).temak || {};
  const idk = TEMAK.map((t) => t.id);
  const mentett = (store.get(TEMA_BEALLITAS_KEY, {}) || {})[SZ.id] || {};

  /* Feladattípusok: csak ha a szakmában több típus is van */
  const tipusDb = Object.fromEntries(Object.keys(TIPUS_NEV).map((t) => [t, KERDESEK.filter((k) => (k.tipus || 'val') === t).length]));
  const angolDb = KERDESEK.filter((k) => k.angol).length;
  const korabbiDb = KERDESEK.filter((k) => k.el).length;
  const vanTipus = tipusDb.par + tipusDb.kieg + angolDb > 0;
  const tipusIdk = Object.keys(TIPUS_NEV).filter((t) => tipusDb[t]);

  const mentettTemak = Array.isArray(mentett.temak) ? mentett.temak.filter((id) => idk.includes(id)) : [];
  const temak = new Set(mentett.temak === 'mind' || !mentettTemak.length ? idk : mentettTemak);
  const mentettTipus = Array.isArray(mentett.tipusok) ? mentett.tipusok.filter((t) => tipusIdk.includes(t)) : [];
  const tipusok = new Set(mentettTipus.length ? mentettTipus : tipusIdk);
  let want = Number(mentett.n) > 0 ? Math.round(Number(mentett.n)) : 20;
  let mind = mentett.mind === true;
  let csakAngol = Boolean(mentett.angol) && angolDb > 0;
  let szamolos = mentett.szamolos !== false;
  let csakKorabbi = Boolean(mentett.korabbi) && korabbiDb > 0;
  let db = 0;

  const szuro = () => ({ tipusok: vanTipus ? new Set(tipusok) : null, angol: csakAngol, korabbi: csakKorabbi });
  /** Egy téma feladatai a mostani szűréssel: statikus kérdések + (ha jöhetnek) számolósak */
  const temaDb = (id, sz) => KERDESEK.filter((k) => k.t === id && illik(k, sz)).length
    + (szamolhatSzuro(szamolos, sz) ? GENERATOROK.filter((g) => g.tema === id).length : 0);

  const sor = (t) => {
    const s = stat[t.id];
    const e = s && s.ossz >= 3 ? Math.round((s.ok / s.ossz) * 100) : null;
    const szint = e === null ? '' : e >= 80 ? 'jo' : e >= 50 ? 'kozepes' : 'gyenge';
    return `<button class="gy-topic" type="button" role="checkbox" aria-checked="${temak.has(t.id)}" data-id="${t.id}">
      ${gyBox}
      <span class="gy-topic-name">${esc(t.nev)}</span>
      ${e === null ? '' : `<span class="gy-topic-score" data-szint="${szint}" title="Eddig ${e}% hibátlan (${s.ok} / ${s.ossz})">${e}%</span>`}
      <span class="gy-topic-count" data-db="${t.id}"></span>
    </button>`;
  };
  const kapcsolo = (id, cim, leiras, be) => `
    <button class="gy-switch" type="button" role="switch" aria-checked="${be}" data-kapcs="${id}">
      <span class="gy-switch-text"><b>${cim}</b><small>${leiras}</small></span>
      <span class="gy-switch-track" aria-hidden="true"><span></span></span>
    </button>`;

  setView(`
    <div class="gy-wrap">
      <div class="page-head">
        <a class="back-link" href="#">← Versenyfelkészítő</a>
        <h1 class="page-title">Témagyakorlás</h1>
        <p class="page-sub">Kérdésenként azonnal látod a megoldást és a magyarázatot. A százalék a témában eddig hibátlanul megoldott kérdések aránya.</p>
      </div>

      <div class="gy-setup">
        <section class="panel gy-topics" aria-labelledby="vzTemakCim">
          <div class="gy-sec-head">
            <h2 class="gy-sec-title" id="vzTemakCim">Témák</h2>
            <span class="gy-sec-note" id="temaSum"></span>
            <button class="gy-link" type="button" id="mindTema"></button>
          </div>
          ${RESZEK.map((r) => `
            <div class="gy-group">
              <button class="gy-group-head" type="button" role="checkbox" aria-checked="true" data-resz="${r.id}">
                ${gyBox}
                <span class="gy-group-name">${r.rom} ${esc(r.nev)}</span>
                <span class="gy-group-meta" data-resz-meta="${r.id}"></span>
              </button>
              <div class="gy-topic-list">${TEMAK.filter((t) => t.resz === r.id).map(sor).join('')}</div>
            </div>`).join('')}
        </section>

        <div class="gy-side">
          <section class="panel gy-count" aria-labelledby="vzSzamCim">
            <div class="gy-sec-head">
              <h2 class="gy-sec-title" id="vzSzamCim">Kérdések száma</h2>
              <div class="gy-stepper">
                <button class="gy-step" type="button" data-step="-1" aria-label="Eggyel kevesebb kérdés">${gyIkon('minus')}</button>
                <output class="gy-count-num" id="dbKi" for="dbCsuszka" aria-live="polite"></output>
                <button class="gy-step" type="button" data-step="1" aria-label="Eggyel több kérdés">${gyIkon('plus')}</button>
              </div>
            </div>
            <input class="gy-range" id="dbCsuszka" type="range" min="1" max="1" step="1" value="1" aria-labelledby="vzSzamCim">
            <div class="gy-presets">
              ${TEMA_DB.map((n) => `<button class="gy-preset" type="button" data-n="${n}" aria-pressed="false">${n}</button>`).join('')}
              <button class="gy-preset" type="button" data-n="mind" aria-pressed="false"></button>
            </div>
          </section>

          <section class="panel gy-extras" aria-labelledby="vzKerdesCim">
            <h2 class="gy-sec-title" id="vzKerdesCim">Milyen feladatok?</h2>
            <div id="kapcsolok">
              ${vanTipus ? tipusIdk.map((t) => kapcsolo(`tipus-${t}`, TIPUS_NEV[t], {
                val: 'Egy vagy több helyes válasz',
                par: 'Minden sorhoz a párja a listából',
                kieg: 'A választ be kell írni'
              }[t], tipusok.has(t))).join('') : ''}
              ${angolDb ? kapcsolo('angol', 'Csak szakmai angol', `${angolDb} angol nyelvű feladat`, csakAngol) : ''}
              ${korabbiDb ? kapcsolo('korabbi', 'Csak korábbi versenyek', `A ${SZ.korabbi.evek[0].ev}–${SZ.korabbi.evek.at(-1).ev}-os feladatsorok ${korabbiDb} kérdése`, csakKorabbi) : ''}
              ${GENERATOROK.length ? kapcsolo('szamolos', 'Számolós feladatok', 'Mindig új számokkal, levezetéssel', szamolos) : ''}
            </div>
            <p class="gy-note" id="kapcsNote" hidden></p>
          </section>

          <div class="panel gy-launch">
            <div class="gy-summary">
              <p class="gy-summary-main"><b id="sumN">0</b> kérdés</p>
              <p class="gy-summary-sub" id="sumSub"></p>
            </div>
            <button id="indit" class="btn btn-primary gy-start" type="button">Indítás ${gyIkon('tovabb')}</button>
            <p class="gy-hint" id="inditHint" hidden></p>
          </div>
        </div>
      </div>
    </div>`);

  const $ = (sel) => main.querySelector(sel);
  const csuszka = $('#dbCsuszka');

  function frissit() {
    const sz = szuro();
    const temaDarab = Object.fromEntries(idk.map((id) => [id, temaDb(id, sz)]));
    const max = [...temak].reduce((n, id) => n + temaDarab[id], 0);
    db = max ? (mind ? max : Math.min(want, max)) : 0;

    main.querySelectorAll('.gy-topic').forEach((b) => b.setAttribute('aria-checked', String(temak.has(b.dataset.id))));
    main.querySelectorAll('[data-db]').forEach((x) => { x.textContent = String(temaDarab[x.dataset.db]); });
    RESZEK.forEach((r) => {
      const sajat = TEMAK.filter((t) => t.resz === r.id);
      const jelolt = sajat.filter((t) => temak.has(t.id));
      $(`[data-resz="${r.id}"]`).setAttribute('aria-checked', !jelolt.length ? 'false' : jelolt.length === sajat.length ? 'true' : 'mixed');
      $(`[data-resz-meta="${r.id}"]`).textContent = `${jelolt.length}/${sajat.length} téma · ${osszeg(jelolt.map((t) => temaDarab[t.id]))} feladat`;
    });
    $('#temaSum').textContent = `${temak.size}/${TEMAK.length}`;
    $('#mindTema').textContent = temak.size === TEMAK.length ? 'Egyik sem' : 'Mind';

    csuszka.max = String(Math.max(1, max));
    csuszka.value = String(Math.max(1, db));
    csuszka.disabled = !max;
    csuszka.style.setProperty('--p', `${max > 1 ? ((db - 1) / (max - 1)) * 100 : 100}%`);
    $('#dbKi').textContent = String(db);
    $('[data-step="-1"]').disabled = db <= 1;
    $('[data-step="1"]').disabled = db >= max;
    main.querySelectorAll('.gy-preset').forEach((b) => {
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

    main.querySelectorAll('[data-kapcs]').forEach((k) => {
      const id = k.dataset.kapcs;
      const be = id === 'angol' ? csakAngol : id === 'korabbi' ? csakKorabbi : id === 'szamolos' ? szamolos : tipusok.has(id.slice(6));
      if (id === 'szamolos') k.disabled = !szamolhatSzuro(true, sz);
      k.setAttribute('aria-checked', String(be && !k.disabled));
    });
    const szamKapcs = $('[data-kapcs="szamolos"]');
    $('#kapcsNote').hidden = !(szamKapcs && szamKapcs.disabled);
    $('#kapcsNote').textContent = 'Számolós feladat csak feleletválasztásként, nem angol és nem korábbi versenyes körben jön.';

    $('#sumN').textContent = String(db);
    $('#sumSub').textContent = !temak.size ? 'Nincs kijelölt téma'
      : `${temak.size} témából · kb. ${Math.max(1, Math.round(db * 0.75))} perc`;
    $('#indit').disabled = !db;
    const hint = !temak.size ? 'Válassz legalább egy témát.'
      : vanTipus && !tipusok.size ? 'Kapcsolj be legalább egy feladattípust.'
      : !max ? 'Ehhez a szűréshez nincs feladat a kijelölt témákban.' : '';
    $('#inditHint').textContent = hint;
    $('#inditHint').hidden = !hint;
  }

  main.querySelector('.gy-setup').addEventListener('click', (e) => {
    const tema = e.target.closest('.gy-topic');
    const resz = e.target.closest('[data-resz]');
    const preset = e.target.closest('.gy-preset');
    const lepes = e.target.closest('.gy-step');
    const kapcs = e.target.closest('[data-kapcs]');

    if (tema) {
      const id = tema.dataset.id;
      if (temak.has(id)) temak.delete(id); else temak.add(id);
    } else if (resz) {
      const sajat = TEMAK.filter((t) => t.resz === resz.dataset.resz);
      const mindJelolt = sajat.every((t) => temak.has(t.id));
      sajat.forEach((t) => (mindJelolt ? temak.delete(t.id) : temak.add(t.id)));
    } else if (e.target.closest('#mindTema')) {
      if (temak.size === TEMAK.length) temak.clear(); else idk.forEach((id) => temak.add(id));
    } else if (preset && !preset.disabled) {
      if (preset.dataset.n === 'mind') mind = true;
      else { want = Number(preset.dataset.n); mind = false; }
    } else if (lepes && !lepes.disabled) {
      want = Math.max(1, db + Number(lepes.dataset.step));
      mind = false;
    } else if (kapcs && !kapcs.disabled) {
      const id = kapcs.dataset.kapcs;
      if (id === 'angol') csakAngol = !csakAngol;
      else if (id === 'korabbi') csakKorabbi = !csakKorabbi;
      else if (id === 'szamolos') szamolos = !szamolos;
      else {
        const t = id.slice(6);
        if (tipusok.has(t)) tipusok.delete(t); else tipusok.add(t);
      }
    } else if (e.target.closest('#indit')) {
      if (!db) return;
      const osszes = store.get(TEMA_BEALLITAS_KEY, {}) || {};
      osszes[SZ.id] = {
        temak: temak.size === TEMAK.length ? 'mind' : [...temak], n: want, mind,
        tipusok: [...tipusok], angol: csakAngol, szamolos, korabbi: csakKorabbi
      };
      store.set(TEMA_BEALLITAS_KEY, osszes);
      const cim = csakAngol ? 'Szakmai angol' : csakKorabbi ? 'Korábbi versenyek' : 'Témagyakorlás';
      temaKor(new Set(temak), { db: mind ? 'mind' : db, szamolos, szuro: szuro(), cim });
      return;
    } else return;
    frissit();
  });

  csuszka.addEventListener('input', () => {
    want = Number(csuszka.value);
    mind = false;
    frissit();
  });

  frissit();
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
 * 7. KORÁBBI VERSENYEK – statisztika (korabbi.js) és gyakorlás
 * Csak annál a szakmánál, amelyhez a korábbi feladatsorok fel vannak dolgozva
 * (SZ.korabbi). A kérdések a bank részei, ezért a hibalista és a témánkénti
 * statisztika ugyanúgy számol velük.
 * ========================================================================= */
const KORABBI_MODOK = {
  mind: { cim: 'Minden kérdés', leiras: 'a kijelölt évek összes kérdése' },
  ismetlodo: { cim: 'Ismétlődő kérdések', leiras: 'ugyanaz a kérdés legalább két évben' },
  fogalom: { cim: 'Visszatérő fogalmak', leiras: 'a kérdés fogalma legalább két évben szerepelt' },
  uj: { cim: 'A 2025–2026-os forma visszatérő fogalmai', leiras: 'a fogalom 2025-ben és 2026-ban is szerepelt' }
};

/** Gyakorlókör a korábbi versenyek kérdéseiből. false, ha nincs egy kérdés sem. */
function korabbiKor({ evek = null, mod = 'mind', f = null, db = 20, cim = 'Korábbi versenyek' } = {}) {
  const lista = Korabbi.valogat(SZ.korabbi.kerdesek, { evek, mod, f })
    .map((k) => KERDES_ID.get(k.id)).filter(Boolean)
    .map((k) => ({ t: k.t, k }));
  const n = db === 'mind' ? lista.length : Math.min(db, lista.length);
  return korInditas(shuffle(valogat(lista, n, (x) => x.t)), {
    cim, vissza: '#korabbi', ujra: () => korabbiKor({ evek, mod, f, db, cim })
  });
}

/** Évcímkék: a kérdés évei kiemelve az öt év sorában */
const evJelek = (evek, osszes) => `<span class="kv-evek" aria-label="${evek.join(', ')}">${osszes.map((ev) =>
  `<span class="kv-ev${evek.includes(ev) ? ' on' : ''}" title="${ev}">${String(ev).slice(2)}</span>`).join('')}</span>`;

function viewKorabbi() {
  if (!SZ.korabbi) { viewMenu(); return; }
  const { evek: EVEK, kerdesek } = SZ.korabbi;
  const evLista = EVEK.map((e) => e.ev);
  const a = Korabbi.elemzes(kerdesek, EVEK, TEMAK);
  const valasztott = new Set(evLista);
  let mod = 'mind';
  let db = 20;

  /* Téma × év hőtérkép: a cella színe a darabszámmal erősödik (egy szín, öt
   * fokozat, gyökös skálán, hogy a kiugró programozási sor ne nyomja el a
   * többit), a szám mindig ki van írva. */
  const max = Math.max(1, ...TEMAK.flatMap((t) => evLista.map((ev) => a.temaEv[t.id][ev] || 0)));
  const fok = (n) => (n ? Math.min(4, Math.ceil(Math.sqrt(n / max) * 4)) : 0);
  const cella = (n, t, ev) => `<td class="kv-cella" data-fok="${fok(n)}" title="${esc(temaNev(t))}, ${ev}: ${n} kérdés">${n || ''}</td>`;
  const hoterkep = `
    <div class="kv-tabla-keret">
      <table class="kv-hoterkep">
        <thead><tr><th scope="col">Téma</th>${evLista.map((ev) => `<th scope="col">${ev}</th>`).join('')}<th scope="col">Össz.</th></tr></thead>
        ${RESZEK.map((r) => `
          <tbody>
            <tr class="kv-resz-sor"><th colspan="${evLista.length + 2}" scope="rowgroup">${r.rom} ${esc(r.nev)}</th></tr>
            ${TEMAK.filter((t) => t.resz === r.id).map((t) => `
              <tr>
                <th scope="row"><a href="#tema=${t.id}">${esc(t.nev)}</a></th>
                ${evLista.map((ev) => cella(a.temaEv[t.id][ev] || 0, t.id, ev)).join('')}
                <td class="kv-ossz">${a.temaOssz[t.id] || 0}</td>
              </tr>`).join('')}
          </tbody>`).join('')}
      </table>
    </div>`;

  const szerkezet = `
    <div class="kv-tabla-keret">
      <table class="kv-szerkezet">
        <thead><tr><th scope="col">Év</th>${['I.', 'II.', 'III.', 'IV.'].map((r) => `<th scope="col">${r}</th>`).join('')}<th scope="col">Össz.</th></tr></thead>
        <tbody>
          ${EVEK.map((e) => `
            <tr>
              <th scope="row">${e.ev}</th>
              ${e.reszek.map((r) => `<td><span class="kv-resz-nev">${esc(r.nev)}</span><span class="faint">${r.db} kérdés · ${r.pont} pont</span></td>`).join('')}
              <td><strong>${osszeg(e.reszek.map((r) => r.db))}</strong><span class="faint">${osszeg(e.reszek.map((r) => r.pont))} pont, ${e.perc} perc</span></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  /* Évenként: hány kérdés (illetve fogalom) volt már korábban is */
  const ismetles = `
    <div class="panel kv-ismetles">
      ${a.evek.slice(1).map((e) => `
        <div class="kv-ismetles-sor">
          <span class="kv-ismetles-ev">${e.ev}</span>
          <div class="kv-ismetles-savok">
            <div class="kv-sav"><span class="kv-sav-cim">ugyanaz a kérdés</span><span class="bar" aria-hidden="true"><span style="width:${szazalek(e.ugyanaz, e.db)}%"></span></span><span class="kv-sav-szam">${szazalek(e.ugyanaz, e.db)}% <span class="faint">(${e.ugyanaz} / ${e.db})</span></span></div>
            <div class="kv-sav"><span class="kv-sav-cim">ugyanaz a fogalom</span><span class="bar" aria-hidden="true"><span style="width:${szazalek(e.fogalom, e.db)}%"></span></span><span class="kv-sav-szam">${szazalek(e.fogalom, e.db)}% <span class="faint">(${e.fogalom} / ${e.db})</span></span></div>
          </div>
        </div>`).join('')}
      <p class="section-note">A sáv azt mutatja, az év kérdéseinek hány százaléka szerepelt már valamelyik korábbi évben: szó szerint ugyanaz a kérdés, illetve ugyanarról a fogalomról szóló (akár más) kérdés. 2025-ben új lett a feladatsor felépítése, ezért ott kevesebb az ismétlés.</p>
    </div>`;

  const ismKerdes = (k) => `
    <li class="kv-ism">
      ${evJelek(Korabbi.evei(k), evLista)}
      <div class="kv-ism-szoveg">
        <p>${rich(k.q)}</p>
        <p class="section-note">${esc(temaNev(k.t))} · ${esc(k.f)} · helyes: ${rich(k.a[0])}${(k.jo || 1) > 1 ? ' (és még ' + ((k.jo || 1) - 1) + ')' : ''}</p>
      </div>
    </li>`;
  const ISM_ELOL = 10;
  const ismetlodoHtml = `
    <ul class="panel kv-ism-lista">${a.ismetlodo.slice(0, ISM_ELOL).map(ismKerdes).join('')}</ul>
    ${a.ismetlodo.length > ISM_ELOL ? `
      <details class="kv-tobb">
        <summary>A többi ${a.ismetlodo.length - ISM_ELOL} ismétlődő kérdés</summary>
        <ul class="panel kv-ism-lista">${a.ismetlodo.slice(ISM_ELOL).map(ismKerdes).join('')}</ul>
      </details>` : ''}`;

  const fogalomSor = (f) => `
    <li class="kv-fogalom">
      <span class="kv-fogalom-nev">${esc(f.f)}</span>
      ${evJelek(f.evek, evLista)}
      <span class="kv-fogalom-db">${f.db}<span class="faint"> kérdés</span></span>
      <a class="btn btn-small" href="#korabbi=f:${encodeURIComponent(f.f)}" aria-label="${esc(f.f)}: gyakorlás">Gyakorlás</a>
    </li>`;
  const sokEvben = a.fogalmak.filter((f) => f.evek.length >= 3);
  const ketEvben = a.fogalmak.filter((f) => f.evek.length === 2);
  const egyEvben = a.fogalmak.filter((f) => f.evek.length === 1);
  const fogalmakHtml = `
    <ul class="panel kv-fogalom-lista">${sokEvben.map(fogalomSor).join('')}</ul>
    ${ketEvben.length ? `
      <details class="kv-tobb">
        <summary>Két évben szerepelt: ${ketEvben.length} fogalom</summary>
        <ul class="panel kv-fogalom-lista">${ketEvben.map(fogalomSor).join('')}</ul>
      </details>` : ''}
    ${egyEvben.length ? `
      <details class="kv-tobb">
        <summary>Csak egy évben szerepelt: ${egyEvben.length} fogalom</summary>
        <ul class="panel kv-fogalom-lista">${egyEvben.map(fogalomSor).join('')}</ul>
      </details>` : ''}`;

  const ism = a.ismetlodo.length;
  const visszatero = a.fogalmak.filter((f) => f.evek.length > 1).length;
  const darab = () => Korabbi.valogat(kerdesek, { evek: valasztott, mod }).length;

  setView(`
    <div class="stage">
      <div class="page-head">
        <a class="back-link" href="#">← Versenyfelkészítő</a>
        <h1 class="page-title">Korábbi versenyek</h1>
        <p class="page-sub">A ${evLista[0]}–${evLista.at(-1)} közötti öt írásbeli forduló mind a ${a.osszes} kérdése, témára és fogalomra bontva. A kérdések saját szöveggel szerepelnek: ugyanazt a tudást kérik, ugyanaz a helyes válasz.</p>
      </div>

      <div class="kv-szamok">
        <div class="panel kv-szam"><span class="kv-szam-ertek">${a.osszes}</span><span class="kv-szam-cim">kérdés öt feladatsorban</span></div>
        <div class="panel kv-szam"><span class="kv-szam-ertek">${a.kerdes}</span><span class="kv-szam-cim">gyakorolható, az ismétlődők egyszer</span></div>
        <div class="panel kv-szam"><span class="kv-szam-ertek">${ism}</span><span class="kv-szam-cim">kérdés több évben is szerepelt</span></div>
        <div class="panel kv-szam"><span class="kv-szam-ertek">${visszatero}</span><span class="kv-szam-cim">fogalom tért vissza (${a.fogalmak.length}-ből)</span></div>
      </div>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Gyakorlás</h2><span class="section-note">azonnali megoldással és magyarázattal</span></div>
        <div class="panel setup" id="kv-setup">
          <div class="setup-group">
            <p class="label">Melyik év?</p>
            <div class="chip-row" id="kv-evek">
              ${EVEK.map((e) => `<button class="chip" type="button" data-ev="${e.ev}" aria-pressed="true">${e.ev} <span class="chip-count">${Korabbi.valogat(kerdesek, { evek: new Set([e.ev]) }).length}</span></button>`).join('')}
            </div>
          </div>
          <div class="setup-group">
            <p class="label">Mely kérdések?</p>
            <div class="chip-row" id="kv-mod">
              ${Object.entries(KORABBI_MODOK).map(([id, m]) => `<button class="chip" type="button" data-mod="${id}" aria-pressed="${id === mod}" title="${esc(m.leiras)}">${esc(m.cim)}</button>`).join('')}
            </div>
          </div>
          <div class="setup-group">
            <p class="label">Hány kérdés?</p>
            <div class="chip-row" id="kv-db">
              ${[10, 20, 40, 'mind'].map((n) => `<button class="chip" type="button" data-db="${n}" aria-pressed="${n === db}">${n === 'mind' ? 'Mind' : n}</button>`).join('')}
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" type="button" id="kv-indit">Indítás</button>
            <span class="section-note" id="kv-darab" role="status"></span>
          </div>
          <p class="section-note">Próbaversenyt is írhatsz csak ezekből: a Próbaverseny beállításánál kapcsold be a „Csak a korábbi versenyek kérdései” lehetőséget.</p>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Mennyi ismétlődik?</h2><span class="section-note">évenként, a korábbi évekhez képest</span></div>
        ${ismetles}
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Témák évenként</h2><span class="section-note">kérdések száma; minél sötétebb, annál több</span></div>
        ${hoterkep}
        <p class="section-note">2022 és 2024 között a III. rész programozás és adatbázis volt, a IV. hálózatkonfigurálás: ezért olyan sok ott a Fejlesztés és a hálózati kérdés. 2025-től a mostani négy rész van (alapismeretek, hálózatok, hálózati OS, felhő), a ${evLista.at(-1) + 1}-es előválogató is ezt követi.</p>
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Ugyanaz a kérdés több évben</h2><span class="section-note">${ism} kérdés, a legtöbb évben szereplők elöl</span></div>
        ${ismetlodoHtml}
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">Visszatérő fogalmak</h2><span class="section-note">legalább három évben, akár más-más kérdéssel</span></div>
        ${fogalmakHtml}
      </section>

      <section class="section">
        <div class="section-head"><h2 class="section-title">A feladatsorok felépítése</h2></div>
        ${szerkezet}
        <p class="section-note">Az évszám a verseny éve (a 2023-as a 2022/23-as tanévé). Az ábrára épülő kérdések (${kerdesek.filter((k) => k.kep).length}) csak a statisztikában számítanak.</p>
      </section>
    </div>`);

  const setup = main.querySelector('#kv-setup');
  const inditGomb = main.querySelector('#kv-indit');
  const darabSzoveg = main.querySelector('#kv-darab');
  const frissit = () => {
    const n = valasztott.size ? darab() : 0;
    darabSzoveg.textContent = `${n} kérdés felel meg`;
    inditGomb.disabled = !n;
  };
  setup.addEventListener('click', (e) => {
    const evGomb = e.target.closest('[data-ev]');
    if (evGomb) {
      const ev = Number(evGomb.dataset.ev);
      if (valasztott.has(ev)) valasztott.delete(ev); else valasztott.add(ev);
      evGomb.setAttribute('aria-pressed', valasztott.has(ev));
    }
    const modGomb = e.target.closest('[data-mod]');
    if (modGomb) {
      mod = modGomb.dataset.mod;
      setup.querySelectorAll('[data-mod]').forEach((c) => c.setAttribute('aria-pressed', c === modGomb));
    }
    const dbGomb = e.target.closest('[data-db]');
    if (dbGomb) {
      db = dbGomb.dataset.db === 'mind' ? 'mind' : Number(dbGomb.dataset.db);
      setup.querySelectorAll('[data-db]').forEach((c) => c.setAttribute('aria-pressed', c === dbGomb));
    }
    frissit();
  });
  inditGomb.addEventListener('click', () => {
    const evek = new Set(valasztott);
    const cim = evek.size === 1 ? `OSZTV ${[...evek][0]}` : KORABBI_MODOK[mod].cim;
    korabbiKor({ evek: evek.size === evLista.length ? null : evek, mod, db, cim });
  });
  frissit();
}

/** #korabbi=<arg>: 2026 (egy év), ismetlodo, fogalom, uj, mind, f:<fogalom> */
function korabbiLink(arg) {
  if (!SZ.korabbi) return false;
  if (/^\d{4}$/.test(arg) && SZ.korabbi.evek.some((e) => e.ev === Number(arg))) {
    return korabbiKor({ evek: new Set([Number(arg)]), cim: `OSZTV ${arg}` });
  }
  if (KORABBI_MODOK[arg]) return korabbiKor({ mod: arg, cim: KORABBI_MODOK[arg].cim });
  if (arg.startsWith('f:')) return korabbiKor({ f: arg.slice(2), db: 'mind', cim: arg.slice(2) });
  return false;
}

/* =========================================================================
 * 8. ÚTVONAL
 * #               menü
 * #verseny        próbaverseny beállítása       #fut   a futó próbaverseny
 * #tema           témagyakorlás beállítása      #tema=<téma vagy rész>   azonnal indul
 *                 #tema=par | kieg | angol      10 párosítás / kiegészítés / szakmai angol
 * #szamolas       számolás beállítása           #szamolas=<generátor>    azonnal indul
 * #hibak          a hibalista ismétlése         #gyenge   10 kérdés a gyenge témákból
 * #erintetlen     10 kérdés a még nem gyakorolt témákból
 *                 (ha nincs mit, a menü jön)
 * #korabbi        korábbi versenyek (rendszerüzemeltető)   #korabbi=2026 | ismetlodo |
 *                 fogalom | uj | mind | f:<fogalom>        20 kérdés (a fogalomból mind)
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
    temaKor(new Set(TEMAK.filter((t) => t.id === arg || t.resz === arg).map((t) => t.id)));
  } else if (view === 'tema' && GYORS_SZUROK[arg] && gyorsDarab(arg)) {
    temaKor(new Set(TEMAK.map((t) => t.id)), { szamolos: false, szuro: GYORS_SZUROK[arg].szuro, cim: GYORS_SZUROK[arg].cim });
  } else if (view === 'tema') viewTemaBeallitas();
  else if (view === 'hibak') { if (!hibaKor()) viewMenu(); }
  else if (view === 'gyenge') { if (!gyengeKor()) viewMenu(); }
  else if (view === 'erintetlen') { if (!erintetlenKor()) viewMenu(); }
  else if (view === 'szamolas' && arg && GENERATOROK.some((g) => g.id === arg)) szamolasKor(new Set([arg]));
  else if (view === 'szamolas') viewSzamolasBeallitas();
  else if (view === 'korabbi' && arg) { if (!korabbiLink(arg)) viewKorabbi(); }
  else if (view === 'korabbi') viewKorabbi();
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
