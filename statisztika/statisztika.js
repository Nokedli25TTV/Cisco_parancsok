'use strict';

/* =========================================================================
 * Osztályoldal – statisztika.js
 * A Gyakorló és a Versenyfelkészítő eredményei egy helyen. Csak a böngésző
 * tárhelyén mentett, valódi adatot mutat; ahol nincs adat, ott ezt írja ki.
 *
 * Adatok:  hub-aktivitas (napi napló, kozos/haladas.js), hub-gyakorlo,
 *          hub-kartyak, és szakmánként a verseny kulcsa (verseny/szakmak.js).
 * Részek:  1. összesítés  2. napi aktivitás  3. versenyfelkészítő
 *          (felkészültség, próbaversenyek, témák)  4. gyakorló
 *
 * A grafikonok SVG-k, a doboz szélességéhez igazodnak. Minden értékük
 * egérrel, billentyűzettel (Tab) és táblázatban is elérhető.
 * ========================================================================= */

(() => {
  const { esc, store, dayKey } = Hub;
  const H = Haladas;
  const main = document.getElementById('main');
  const MA = dayKey();

  /* ---------- Mentett adatok ---------- */
  const obj = (x) => (x && typeof x === 'object' ? x : {});
  const napok = obj(obj(store.get(H.NAPLO_KEY, {})).napok);
  const gyak = obj(store.get('hub-gyakorlo', {}));
  const kartyak = obj(store.get('hub-kartyak', {}));
  const SZAKMA = new Map(VERSENY_SZAKMAK.map((sz) => [sz.id, sz]));
  const vzAdat = new Map(VERSENY_SZAKMAK.map((sz) => [sz.id, obj(store.get(sz.statKey, {}))]));
  let szakmaId = SZAKMA.has(store.get('hub-verseny-szakma', 'rsz')) ? store.get('hub-verseny-szakma', 'rsz') : 'rsz';

  /* ---------- Formázás ---------- */
  const osszeg = (lista) => lista.reduce((n, x) => n + x, 0);
  const szazalek = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const szam = (n) => Number(n).toLocaleString('hu-HU');
  /** Pontszám: az infokommunikációs részpont tört is lehet (arányos pontozás) */
  const pontSzam = (n) => szam(Math.round(Number(n) * 10) / 10);
  const rovid = (nap) => H.datum(nap).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' }).replace(/ /g, ' ');
  const hosszu = (nap) => H.datum(nap).toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  /** Mikor volt: ma, tegnap, 3 napja, dec. 2. */
  const regen = (nap) => {
    if (!nap) return null;
    const d = H.kulonbseg(nap, MA);
    if (d <= 0) return 'ma';
    if (d === 1) return 'tegnap';
    if (d < 7) return `${d} napja`;
    return rovid(nap);
  };
  /** Hét: „dec. 7–13.” vagy „nov. 30. – dec. 6.” */
  const hetCim = (h) => {
    const [a, b] = [H.datum(h.het), H.datum(h.vege)];
    if (a.getMonth() === b.getMonth()) return `${rovid(h.het).replace(/\.$/, '')}–${b.getDate()}.`;
    return `${rovid(h.het)} – ${rovid(h.vege)}`;
  };
  const temakOssz = (temak) => {
    const lista = Object.values(obj(temak)).filter((s) => s && s.ossz > 0);
    return { ok: osszeg(lista.map((s) => s.ok || 0)), ossz: osszeg(lista.map((s) => s.ossz)) };
  };

  const IKON = {
    fel: '<path d="M5 15.5 10 10.5l3.5 3.5 5.5-6"/><path d="M14.5 8H19v4.5"/>',
    le: '<path d="M5 8.5 10 13.5l3.5-3.5 5.5 6"/><path d="M14.5 16H19v-4.5"/>',
    egyenes: '<path d="M5 12h14M15 8l4 4-4 4"/>'
  };
  const ikon = (nev) => `<svg class="hub-icon" viewBox="0 0 24 24" aria-hidden="true">${IKON[nev]}</svg>`;
  const TREND = {
    javul: { ikon: 'fel', szoveg: 'javul' },
    romlik: { ikon: 'le', szoveg: 'romlik' },
    stabil: { ikon: 'egyenes', szoveg: 'stabil' }
  };

  /* =======================================================================
   * Tooltip: egy közös buborék, a szöveg textContent-tel kerül bele
   * ======================================================================= */
  const tip = document.createElement('div');
  tip.className = 'st-tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.append(tip);

  /** sorok: [érték, …másodlagos sorok]. hely: { x, y } a képernyőn */
  function tipMutat(sorok, hely) {
    tip.replaceChildren(...sorok.map((s, i) => {
      const d = document.createElement('div');
      d.className = i === 0 ? 'st-tip-ertek' : 'st-tip-sor';
      d.textContent = s;
      return d;
    }));
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    const x = Math.min(window.innerWidth - r.width - 8, Math.max(8, hely.x - r.width / 2));
    const y = hely.y - r.height - 12 < 8 ? hely.y + 16 : hely.y - r.height - 12;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }
  const tipRejt = () => { tip.hidden = true; };
  window.addEventListener('scroll', tipRejt, { passive: true });

  /** Kerek értékek a tengelyre: 0 és egy „szép” felső érték (5, 10, 20, 25, 50 …) */
  function szepMax(max) {
    if (max <= 5) return 5;
    const p = 10 ** Math.floor(Math.log10(max));
    const m = max / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  }
  /** Oszlop: lekerekített (4 px) teteje, szögletes talpa */
  function oszlopUt(x, y, w, h) {
    const r = Math.min(4, w / 2, h);
    const y0 = y + h;
    return `M${x},${y0}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y0}Z`;
  }

  /* Újrarajzolás a doboz szélességének változásakor */
  const rajzolok = new Map();
  const figyelo = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver((bejegyzesek) => {
      for (const b of bejegyzesek) {
        const f = rajzolok.get(b.target);
        if (f && b.target.dataset.w !== String(Math.round(b.contentRect.width))) f();
      }
    })
    : null;
  function rajzol(host, f) {
    const futtat = () => { host.dataset.w = String(Math.round(host.clientWidth)); f(host.clientWidth); };
    rajzolok.set(host, futtat);
    if (figyelo) figyelo.observe(host);
    futtat();
  }

  /* =======================================================================
   * Oszlopdiagram: feladatok naponta
   * ======================================================================= */
  function napiDiagram(host, sor) {
    rajzol(host, (szel) => {
      const W = Math.max(260, szel);
      const HH = 190;
      const m = { t: 22, r: 6, b: 24, l: 34 };
      const pw = W - m.l - m.r;
      const ph = HH - m.t - m.b;
      const max = Math.max(...sor.map((x) => x.db));
      const fent = szepMax(Math.max(max, 1));
      const lepes = Number.isInteger(fent / 2) ? fent / 2 : fent;
      const savok = [];
      for (let v = 0; v <= fent; v += lepes) savok.push(v);
      const band = pw / sor.length;
      const bw = Math.min(24, Math.max(3, band * 0.66));
      const y = (v) => m.t + ph * (1 - v / fent);
      const maxIdx = max ? sor.findIndex((x) => x.db === max) : -1;

      const racs = savok.map((v) => `
        <line class="${v === 0 ? 'st-tengely' : 'st-racs'}" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/>
        <text class="st-cimke st-szam" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${szam(v)}</text>`).join('');
      const oszlopok = sor.map((x, i) => {
        if (!x.db) return '';
        const bx = m.l + i * band + (band - bw) / 2;
        return `<path class="st-oszlop" data-i="${i}" d="${oszlopUt(bx, y(x.db), bw, y(0) - y(x.db))}"/>`;
      }).join('');
      const xCimkek = sor.map((x, i) => {
        const hatra = sor.length - 1 - i;
        if (hatra % 7) return '';
        return `<text class="st-cimke" x="${m.l + i * band + band / 2}" y="${HH - 6}" text-anchor="${hatra === 0 ? 'end' : 'middle'}">${hatra === 0 ? 'ma' : esc(rovid(x.nap))}</text>`;
      }).join('');
      const csucs = maxIdx >= 0
        ? `<text class="st-cimke st-csucs st-szam" x="${m.l + maxIdx * band + band / 2}" y="${y(max) - 7}" text-anchor="middle">${szam(max)}</text>`
        : '';
      const talalatok = sor.map((x, i) => `
        <rect class="st-hit" data-i="${i}" x="${m.l + i * band}" y="${m.t}" width="${band}" height="${ph}" tabindex="0" role="img"
          aria-label="${esc(`${rovid(x.nap)}: ${x.db ? `${x.db} feladat, ${szazalek(x.jo, x.db)}% hibátlan` : 'nem gyakoroltál'}`)}"/>`).join('');

      host.innerHTML = `<svg class="st-svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">${racs}${oszlopok}${csucs}${xCimkek}${talalatok}</svg>`;
      const svg = host.querySelector('svg');
      const mutat = (el, hely) => {
        const x = sor[Number(el.dataset.i)];
        svg.querySelectorAll('.st-oszlop.is-aktiv').forEach((o) => o.classList.remove('is-aktiv'));
        const o = svg.querySelector(`.st-oszlop[data-i="${el.dataset.i}"]`);
        if (o) o.classList.add('is-aktiv');
        const sorok = x.db
          ? [`${x.db} feladat`, `${szazalek(x.jo, x.db)}% hibátlan`, hosszu(x.nap),
            ...Object.entries(x.forrasok).filter(([, v]) => Array.isArray(v) && v[1])
              .map(([f, v]) => `${(H.FORRASOK[f] || { nev: f }).nev}: ${v[1]}`)]
          : ['Nem gyakoroltál', hosszu(x.nap)];
        tipMutat(sorok, hely);
      };
      svg.addEventListener('pointermove', (e) => {
        const el = e.target.closest('.st-hit');
        if (el) mutat(el, { x: e.clientX, y: e.clientY });
      });
      svg.addEventListener('pointerleave', () => { tipRejt(); svg.querySelectorAll('.is-aktiv').forEach((o) => o.classList.remove('is-aktiv')); });
      svg.addEventListener('focusin', (e) => {
        const el = e.target.closest('.st-hit');
        if (!el) return;
        const r = el.getBoundingClientRect();
        mutat(el, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      });
      svg.addEventListener('focusout', tipRejt);
    });
  }

  /* =======================================================================
   * Vonaldiagram: próbák eredménye százalékban, a legrégebbi balra
   * pontok: [{ y: 0–100, ures: egy rész / nem teljes (üres pont), sorok: [tooltip] , cimke }]
   * ======================================================================= */
  function vonalDiagram(host, pontok) {
    rajzol(host, (szel) => {
      const W = Math.max(260, szel);
      const HH = 200;
      const m = { t: 16, r: 46, b: 26, l: 40 };
      const pw = W - m.l - m.r;
      const ph = HH - m.t - m.b;
      const n = pontok.length;
      const x = (i) => m.l + (n === 1 ? pw / 2 : (i * pw) / (n - 1));
      const y = (v) => m.t + ph * (1 - v / 100);

      const racs = [0, 50, 100].map((v) => `
        <line class="${v === 0 ? 'st-tengely' : 'st-racs'}" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/>
        <text class="st-cimke st-szam" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('');
      const ut = pontok.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join('');
      const pottyok = pontok.map((p, i) => `<circle class="st-potty${p.ures ? ' is-ures' : ''}" data-i="${i}" cx="${x(i)}" cy="${y(p.y)}" r="4.5"/>`).join('');
      const utolso = pontok[n - 1];
      const vegCimke = `<text class="st-cimke st-csucs st-szam" x="${x(n - 1) + 10}" y="${y(utolso.y) + 4}">${Math.round(utolso.y)}%</text>`;
      const xCimkek = (n > 1 ? [0, n - 1] : [0]).map((i) => `
        <text class="st-cimke" x="${x(i)}" y="${HH - 6}" text-anchor="${n === 1 ? 'middle' : i ? 'end' : 'start'}">${esc(pontok[i].cimke)}</text>`).join('');
      const talalatok = pontok.map((p, i) => `
        <circle class="st-hit" data-i="${i}" cx="${x(i)}" cy="${y(p.y)}" r="14" tabindex="0" role="img" aria-label="${esc(p.sorok.join(', '))}"/>`).join('');

      host.innerHTML = `<svg class="st-svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">
        ${racs}<line class="st-kereszt" y1="${m.t}" y2="${m.t + ph}" x1="0" x2="0"/>
        <path class="st-vonal" d="${ut}"/>${pottyok}${vegCimke}${xCimkek}
        <rect class="st-sik" x="${m.l - 12}" y="${m.t}" width="${pw + 24}" height="${ph}"/>${talalatok}</svg>`;
      const svg = host.querySelector('svg');
      const kereszt = svg.querySelector('.st-kereszt');
      const mutat = (i, hely) => {
        kereszt.setAttribute('x1', x(i));
        kereszt.setAttribute('x2', x(i));
        kereszt.classList.add('is-lathato');
        svg.querySelectorAll('.st-potty.is-aktiv').forEach((o) => o.classList.remove('is-aktiv'));
        svg.querySelector(`.st-potty[data-i="${i}"]`).classList.add('is-aktiv');
        tipMutat(pontok[i].sorok, hely || (() => { const r = svg.getBoundingClientRect(); return { x: r.left + x(i), y: r.top + y(pontok[i].y) }; })());
      };
      const legkozelebbi = (cx) => {
        const r = svg.getBoundingClientRect();
        const rel = ((cx - r.left) / r.width) * W;
        let best = 0;
        pontok.forEach((_, i) => { if (Math.abs(x(i) - rel) < Math.abs(x(best) - rel)) best = i; });
        return best;
      };
      const rejt = () => {
        tipRejt();
        kereszt.classList.remove('is-lathato');
        svg.querySelectorAll('.is-aktiv').forEach((o) => o.classList.remove('is-aktiv'));
      };
      svg.addEventListener('pointermove', (e) => {
        const i = legkozelebbi(e.clientX);
        const r = svg.getBoundingClientRect();
        mutat(i, { x: r.left + (x(i) / W) * r.width, y: r.top + (y(pontok[i].y) / HH) * r.height });
      });
      svg.addEventListener('pointerleave', rejt);
      svg.addEventListener('focusin', (e) => { const el = e.target.closest('.st-hit'); if (el) mutat(Number(el.dataset.i)); });
      svg.addEventListener('focusout', rejt);
    });
  }

  /* =======================================================================
   * Sávok: mérőcsík, legutóbbi válaszok, vízszintes oszlopok
   * ======================================================================= */
  const meroCsik = (arany, cim) => `<span class="st-mero"${cim ? ` title="${esc(cim)}"` : ''}><span style="width: ${Math.max(0, Math.min(100, arany * 100)).toFixed(1)}%"></span></span>`;

  /** A legutóbbi válaszok: teli négyzet a hibátlan, üres a rossz, balról a legrégebbi */
  function utolsok(u) {
    if (typeof u !== 'string' || !u.length) return '<span class="st-halvany">–</span>';
    const jo = u.split('').filter((c) => c === '1').length;
    return `<span class="st-u" role="img" aria-label="${esc(`A legutóbbi ${u.length} válaszból ${jo} hibátlan`)}" title="${esc(`A legutóbbi ${u.length} válaszból ${jo} hibátlan`)}">${u.split('').map((c) => `<i${c === '1' ? ' class="jo"' : ''}></i>`).join('')}</span>`;
  }

  /** Vízszintes oszlopok egy színnel, a szám az oszlop végén. sorok: [{ nev, ertek, al? }] */
  function vizszintes(sorok, egyseg) {
    const max = Math.max(1, ...sorok.map((s) => s.ertek));
    return `<ul class="st-hsav">${sorok.map((s) => `
      <li><span class="st-hsav-nev">${esc(s.nev)}${s.al ? ` <small>${esc(s.al)}</small>` : ''}</span>
        <span class="st-hsav-sav"><span style="width: ${((s.ertek / max) * 100).toFixed(1)}%"></span></span>
        <span class="st-hsav-szam st-szam">${szam(s.ertek)}${egyseg ? `<span class="sr-only"> ${esc(egyseg)}</span>` : ''}</span></li>`).join('')}</ul>`;
  }

  /* =======================================================================
   * Témák táblázata (Verseny és Gyakorló)
   * csoportok: [{ cim, temak: [{ id, nev }] }], link(id): gyakorlás linkje
   * ======================================================================= */
  const RENDEZES = [
    { id: 'tananyag', nev: 'Tananyag szerint' },
    { id: 'gyenge', nev: 'Leggyengébb elöl' },
    { id: 'regi', nev: 'Legrégebben gyakorolt elöl' }
  ];

  function temaSor(t, s, link) {
    const ossz = (s && s.ossz) || 0;
    const tr = s ? H.trend(s.u) : null;
    const nev = link ? `<a href="${link(t.id)}" data-szakma-link>${esc(t.nev)}</a>` : esc(t.nev);
    if (!ossz) {
      return `<tr class="st-sor is-ures"><td class="st-nev">${nev}</td><td class="st-valasz st-szam" data-cim="Válasz">0</td>
        <td class="st-arany" colspan="4"><span class="st-halvany">még nem gyakoroltad</span></td></tr>`;
    }
    const arany = (s.ok || 0) / ossz;
    const mikor = regen(s.d);
    return `<tr class="st-sor">
      <td class="st-nev">${nev}</td>
      <td class="st-valasz st-szam" data-cim="Válasz">${szam(ossz)}</td>
      <td class="st-arany">${meroCsik(arany, `${s.ok || 0} hibátlan ${ossz} válaszból`)}<span class="st-szam">${Math.round(arany * 100)}%</span></td>
      <td class="st-utolsok">${utolsok(s.u)}</td>
      <td class="st-trend">${tr ? `<span class="st-trend-${tr}">${ikon(TREND[tr].ikon)}${TREND[tr].szoveg}</span>` : '<span class="st-halvany">kevés adat</span>'}</td>
      <td class="st-mikor" data-cim="Utoljára">${mikor ? esc(mikor) : '<span class="st-halvany" title="A dátumot 2026 decembere óta menti az oldal">korábban</span>'}</td>
    </tr>`;
  }

  function temaTabla(host, { csoportok, temak, link, kulcs }) {
    let mod = store.get(`hub-statisztika-rendezes`, 'tananyag');
    if (!RENDEZES.some((r) => r.id === mod)) mod = 'tananyag';
    const mind = csoportok.flatMap((c) => c.temak.map((t) => ({ ...t, csoport: c.cim })));
    const s = (id) => obj(temak)[id];

    function render() {
      let torzs;
      if (mod === 'tananyag') {
        torzs = csoportok.map((c) => {
          const o = temakOssz(Object.fromEntries(c.temak.map((t) => [t.id, s(t.id)])));
          const fej = `<tr class="st-csop"><th colspan="6" scope="colgroup">${esc(c.cim)}${o.ossz ? `<span>${szazalek(o.ok, o.ossz)}% · ${szam(o.ossz)} válasz</span>` : ''}</th></tr>`;
          return fej + c.temak.map((t) => temaSor(t, s(t.id), link)).join('');
        }).join('');
      } else {
        const gyakorolt = mind.filter((t) => s(t.id) && s(t.id).ossz > 0);
        const simitott = (t) => { const e = H.friss(s(t.id)); return (e.jo + 1) / (e.n + 2); };
        gyakorolt.sort(mod === 'gyenge'
          ? (a, b) => simitott(a) - simitott(b)
          : (a, b) => String(s(a.id).d || '').localeCompare(String(s(b.id).d || '')));
        const kimaradt = mind.length - gyakorolt.length;
        torzs = gyakorolt.map((t) => temaSor(t, s(t.id), link)).join('')
          + (kimaradt ? `<tr class="st-csop is-lab"><th colspan="6">${kimaradt} téma még nincs gyakorolva</th></tr>` : '');
      }
      host.innerHTML = `
        <div class="st-vezerlo">
          <label class="st-valaszto"><span>Sorrend</span>
            <select class="field field-small" data-rendezes>${RENDEZES.map((r) => `<option value="${r.id}"${r.id === mod ? ' selected' : ''}>${r.nev}</option>`).join('')}</select>
          </label>
          <span class="st-jelmagyarazat" aria-hidden="true"><span class="st-u"><i class="jo"></i></span> hibátlan <span class="st-u"><i></i></span> rossz válasz</span>
        </div>
        <div class="st-tabla-doboz">
          <table class="st-tabla">
            <caption class="sr-only">Témánkénti eredmények (${esc(kulcs)})</caption>
            <thead><tr><th scope="col">Téma</th><th scope="col" class="st-szam">Válasz</th><th scope="col">Arány</th><th scope="col">Legutóbbi ${H.ABLAK}</th><th scope="col">Trend</th><th scope="col">Utoljára</th></tr></thead>
            <tbody>${torzs}</tbody>
          </table>
        </div>`;
      host.querySelector('[data-rendezes]').addEventListener('change', (e) => {
        mod = e.target.value;
        store.set('hub-statisztika-rendezes', mod);
        render();
      });
    }
    render();
  }

  /* =======================================================================
   * 1. Összesítés
   * ======================================================================= */
  function kpiHtml() {
    const minden = [temakOssz(gyak.temak), ...[...vzAdat.values()].map((d) => temakOssz(d.temak))];
    const ok = osszeg(minden.map((x) => x.ok));
    const ossz = osszeg(minden.map((x) => x.ossz));
    const ossz2 = H.osszesites(napok);
    const sor = H.sorozat(napok, MA);
    const het = H.hetek(napok, MA, 1)[0];
    const csempe = (cim, ertek, al) => `
      <div class="st-kpi-elem panel"><dt>${esc(cim)}</dt> <dd><span class="st-kpi-szam">${ertek}</span> <small>${al}</small></dd></div>`;
    return `<dl class="st-kpi">
      ${csempe('Megoldott feladat', szam(ossz), ossz ? `${szazalek(ok, ossz)}% hibátlan` : 'még nincs')}
      ${csempe('Gyakorlási nap', szam(ossz2.napok), ossz2.elso ? `${esc(rovid(ossz2.elso))} óta` : 'a napi adatok mától gyűlnek')}
      ${csempe('Sorozat', `${sor.hossz} nap`, sor.hossz ? (sor.maIs ? 'ma is gyakoroltál' : 'gyakorolj ma is, hogy folytatódjon') : sor.leghosszabb ? `a leghosszabb ${sor.leghosszabb} nap volt` : 'egymás utáni gyakorlási napok')}
      ${csempe('Ezen a héten', `${szam(het.db)} feladat`, het.db ? `${szazalek(het.jo, het.db)}% hibátlan · ${het.napok} napon` : 'még nem gyakoroltál')}
    </dl>`;
  }

  /* =======================================================================
   * 2. Napi aktivitás
   * ======================================================================= */
  function aktivitasHtml() {
    const sor = H.napiSor(napok, MA, 30);
    const van = sor.some((x) => x.db);
    const vanValaha = H.osszesites(napok).napok > 0;
    const hetek = H.hetek(napok, MA, 6);
    /* Modulonként az utolsó 30 nap */
    const forrasDb = {};
    sor.forEach((x) => Object.entries(x.forrasok).forEach(([f, v]) => { if (Array.isArray(v)) forrasDb[f] = (forrasDb[f] || 0) + v[1]; }));
    const modulok = Object.keys(H.FORRASOK).filter((f) => forrasDb[f]).map((f) => ({ nev: H.FORRASOK[f].nev, ertek: forrasDb[f] }))
      .sort((a, b) => b.ertek - a.ertek);

    if (!vanValaha) {
      return `<section class="section" id="aktivitas" aria-labelledby="stAktCim">
        <div class="section-head"><h2 class="section-title" id="stAktCim">Napi aktivitás</h2></div>
        <div class="panel st-ures"><p>A napi adatokat mostantól gyűjti az oldal. Amint megoldasz egy kvízt, próbavizsgát vagy versenyfeladatot, itt látod, mikor és mennyit gyakoroltál.</p></div>
      </section>`;
    }
    return `<section class="section" id="aktivitas" aria-labelledby="stAktCim">
      <div class="section-head"><h2 class="section-title" id="stAktCim">Napi aktivitás</h2><span class="section-note">az utolsó 30 nap; a kártyaismétlés is számít</span></div>
      <div class="st-racs2">
        <div class="panel st-viz">
          <h3 class="st-panel-cim">Megoldott feladatok naponta</h3>
          ${van ? '<div class="st-diagram" id="stNapi"></div>' : '<p class="st-halvany">Az utolsó 30 napban nem gyakoroltál.</p>'}
          <details class="st-reszletek">
            <summary>Napok táblázatban</summary>
            <table class="st-kis-tabla">
              <thead><tr><th scope="col">Nap</th><th scope="col" class="st-szam">Feladat</th><th scope="col" class="st-szam">Hibátlan</th></tr></thead>
              <tbody>${sor.filter((x) => x.db).reverse().map((x) => `<tr><td>${esc(hosszu(x.nap))}</td><td class="st-szam">${x.db}</td><td class="st-szam">${szazalek(x.jo, x.db)}%</td></tr>`).join('') || '<tr><td colspan="3">Nincs adat</td></tr>'}</tbody>
            </table>
          </details>
        </div>
        <div class="panel st-viz">
          <h3 class="st-panel-cim">Heti összesítés</h3>
          <table class="st-kis-tabla">
            <thead><tr><th scope="col">Hét</th><th scope="col" class="st-szam">Napok</th><th scope="col" class="st-szam">Feladat</th><th scope="col" class="st-szam">Hibátlan</th></tr></thead>
            <tbody>${hetek.map((h, i) => `<tr${i === 0 ? ' class="is-most"' : ''}><td>${i === 0 ? 'Ez a hét' : esc(hetCim(h))}</td><td class="st-szam">${h.napok}</td><td class="st-szam">${szam(h.db)}</td><td class="st-szam">${h.db ? `${szazalek(h.jo, h.db)}%` : '–'}</td></tr>`).join('')}</tbody>
          </table>
          ${modulok.length ? `<h3 class="st-panel-cim st-mt">Modulonként</h3>${vizszintes(modulok, 'feladat')}` : ''}
        </div>
      </div>
    </section>`;
  }

  /* =======================================================================
   * 3. Versenyfelkészítő
   * ======================================================================= */
  const vizsgaNev = (sz, tipus) => {
    if (tipus === 'teljes') return 'Teljes (I–IV.)';
    const r = sz.reszek.find((x) => x.id === tipus);
    return r ? `${r.rom} ${r.nev}` : String(tipus || '');
  };

  function visszaszamlalas(sz) {
    const hatra = H.kulonbseg(MA, sz.datum);
    const mikor = `${hosszu(sz.datum)}, ${sz.kezdes}`;
    if (hatra > 0) return `<p class="st-hatra"><span class="st-hatra-szam">${hatra}</span> nap van hátra</p><p class="st-halvany">${esc(mikor)}</p>`;
    if (hatra === 0) return `<p class="st-hatra">Ma van a verseny</p><p class="st-halvany">${esc(mikor)}. Sok sikert!</p>`;
    return `<p class="st-hatra">A verseny lezajlott</p><p class="st-halvany">${esc(mikor)}</p>`;
  }

  function felkeszultsegHtml(sz, data) {
    const b = H.becsles(data.temak, sz.reszek, sz.temak, sz.reszMax);
    const max = osszeg(sz.reszek.map(sz.reszMax));
    const teljes = (data.vizsgak || []).find((v) => v && v.tipus === 'teljes');
    const bal = b.eleg
      ? `<p class="st-hos"><span class="st-hos-szam">≈ ${b.pont}</span> <span class="st-hos-egyseg">pont a ${max}-ból</span></p>
         <p class="st-magyaraz">Ennyit várhatnál, ha most írnád a teljes feladatsort: a témánkénti legutóbbi eredményeidből becsülve. ${b.lefedett} / ${b.temak} témában van legalább ${H.LEFEDETT} válaszod; a többinél az átlagoddal (${Math.round(b.atlag * 100)}%) számol.</p>
         ${teljes ? `<p class="st-magyaraz">Legutóbbi teljes próbaverseny: <strong>${pontSzam(teljes.pont)} / ${szam(teljes.max)} pont</strong> (${esc(rovid(teljes.d))}).</p>` : ''}`
      : `<p class="st-hos"><span class="st-hos-szam st-halvany">–</span></p>
         <p class="st-magyaraz">A becsléshez legalább ${b.kell} válasz kell ebből a szakmából, eddig ${b.valasz} van. Gyakorolj témánként, vagy írj egy próbaversenyt.</p>
         <div class="btn-row"><a class="btn btn-small btn-primary" href="../verseny/#tema" data-szakma-link>Témagyakorlás</a><a class="btn btn-small" href="../verseny/#verseny" data-szakma-link>Próbaverseny</a></div>`;
    const jobb = b.eleg
      ? `<ul class="st-meterek">${b.reszek.map((r) => {
        const resz = sz.reszek.find((x) => x.id === r.id);
        return `<li><span class="st-meter-nev">${esc(`${resz.rom} ${resz.nev}`)} <small>${r.lefedett} / ${r.temak} téma gyakorolva</small></span>
          ${meroCsik(r.arany, `${Math.round(r.arany * 100)}% várható`)}
          <span class="st-meter-szam st-szam">${r.pont} / ${r.max}</span></li>`;
      }).join('')}</ul>`
      : '';
    return `<div class="panel st-felk">
      <div class="st-felk-fo">
        <h3 class="st-panel-cim">Felkészültség (becslés)</h3>
        ${bal}
      </div>
      <div class="st-felk-ido">
        <h3 class="st-panel-cim">${esc(sz.rovid === 'Rendszerüzemeltető' ? 'Előválogató' : 'Írásbeli')}</h3>
        ${visszaszamlalas(sz)}
      </div>
      ${jobb ? `<div class="st-felk-reszek"><h3 class="st-panel-cim">Részenként</h3>${jobb}</div>` : ''}
    </div>`;
  }

  function vizsgakHtml(sz, data) {
    const vizsgak = (data.vizsgak || []).filter((v) => v && v.max);
    if (!vizsgak.length) {
      return `<div class="panel st-ures"><h3 class="st-panel-cim">Próbaversenyek</h3>
        <p>Ebben a szakmában még nem írtál próbaversenyt. Az eredményed itt jelenik meg, részenként is.</p>
        <div class="btn-row"><a class="btn btn-small" href="../verseny/#verseny" data-szakma-link>Próbaverseny indítása</a></div></div>`;
    }
    const reszOszlop = vizsgak.some((v) => v.reszek && typeof v.reszek === 'object');
    const sorok = vizsgak.map((v) => `<tr>
      <td>${esc(rovid(v.d))}</td><td>${esc(vizsgaNev(sz, v.tipus))}</td>
      <td class="st-szam">${pontSzam(v.pont)} / ${szam(v.max)}</td><td class="st-szam"><strong>${szazalek(v.pont, v.max)}%</strong></td>
      <td class="st-szam">${v.perc ? `${v.perc} perc` : '–'}</td>
      ${reszOszlop ? sz.reszek.map((r) => { const x = v.reszek && v.reszek[r.id]; return `<td class="st-szam"${x ? ` title="${esc(`${pontSzam(x[0])} / ${szam(x[1])} pont`)}"` : ''}>${x && x[1] ? `${szazalek(x[0], x[1])}%` : '–'}</td>`; }).join('') : ''}
    </tr>`).join('');
    const diagram = vizsgak.length > 1 ? `
      <div class="st-jelmagyarazat" aria-hidden="true"><span class="st-potty-minta"></span> teljes feladatsor <span class="st-potty-minta is-ures"></span> egy rész</div>
      <div class="st-diagram" id="stVizsgak"></div>` : `
      <p class="st-egy"><span class="st-hos-szam">${szazalek(vizsgak[0].pont, vizsgak[0].max)}%</span>
        <span class="st-halvany">${pontSzam(vizsgak[0].pont)} / ${szam(vizsgak[0].max)} pont · ${esc(rovid(vizsgak[0].d))} · ${esc(vizsgaNev(sz, vizsgak[0].tipus))}</span></p>`;
    return `<div class="panel st-viz">
      <h3 class="st-panel-cim">Próbaversenyek eredménye <span class="st-halvany">${vizsgak.length} próba, a legrégebbi balra</span></h3>
      ${diagram}
      <details class="st-reszletek"${vizsgak.length <= 10 ? ' open' : ''}>
        <summary>Próbaversenyek táblázatban (${vizsgak.length})</summary>
        <div class="st-tabla-doboz"><table class="st-kis-tabla">
          <thead><tr><th scope="col">Nap</th><th scope="col">Feladatsor</th><th scope="col" class="st-szam">Pont</th><th scope="col" class="st-szam">Arány</th><th scope="col" class="st-szam">Idő</th>
            ${reszOszlop ? sz.reszek.map((r) => `<th scope="col" class="st-szam" title="${esc(r.nev)}">${esc(r.rom)}</th>`).join('') : ''}</tr></thead>
          <tbody>${sorok}</tbody>
        </table></div>
        ${reszOszlop && vizsgak.some((v) => !v.reszek) ? '<p class="st-halvany st-mt">A részenkénti bontást 2026 decembere óta menti az oldal.</p>' : ''}
      </details>
    </div>`;
  }

  function versenyHtml() {
    const sz = SZAKMA.get(szakmaId);
    const data = vzAdat.get(sz.id);
    return `
      <div class="section-head st-fej">
        <h2 class="section-title" id="stVzCim">Versenyfelkészítő</h2>
        <div class="chip-row" role="group" aria-label="Szakma">
          ${VERSENY_SZAKMAK.map((s) => `<button class="chip" type="button" data-szakma="${s.id}" aria-pressed="${s.id === sz.id}">${esc(s.rovid)} <span class="chip-count">${esc(s.kod)}</span></button>`).join('')}
        </div>
      </div>
      ${felkeszultsegHtml(sz, data)}
      ${vizsgakHtml(sz, data)}
      <div class="panel">
        <h3 class="st-panel-cim">Témák részletesen</h3>
        <div id="stVzTemak"></div>
      </div>`;
  }

  function versenyRajzol() {
    const sz = SZAKMA.get(szakmaId);
    const data = vzAdat.get(sz.id);
    const vizsgak = (data.vizsgak || []).filter((v) => v && v.max).slice().reverse();
    const host = document.getElementById('stVizsgak');
    if (host) {
      vonalDiagram(host, vizsgak.map((v) => ({
        y: szazalek(v.pont, v.max),
        ures: v.tipus !== 'teljes',
        cimke: rovid(v.d),
        sorok: [`${szazalek(v.pont, v.max)}%`, `${pontSzam(v.pont)} / ${szam(v.max)} pont`, vizsgaNev(sz, v.tipus), `${rovid(v.d)}${v.perc ? ` · ${v.perc} perc` : ''}`]
      })));
    }
    temaTabla(document.getElementById('stVzTemak'), {
      csoportok: sz.reszek.map((r) => ({ cim: `${r.rom} ${r.nev}`, temak: sz.temak.filter((t) => t.resz === r.id) })),
      temak: data.temak,
      link: (id) => `../verseny/#tema=${encodeURIComponent(id)}`,
      kulcs: sz.rovid
    });
  }

  /* =======================================================================
   * 4. Gyakorló
   * ======================================================================= */
  const EGYEB_NEV = { alhalo: 'Alhálózat-számítás' };

  function gyakorloHtml() {
    const vizsgak = (gyak.vizsgak || []).filter((v) => v && typeof v.pct === 'number');
    const allapotok = Object.values(kartyak).filter((s) => s && s.b);
    const dobozok = [1, 2, 3, 4, 5].map((b) => allapotok.filter((s) => s.b === b).length);
    const esedekes = allapotok.filter((s) => s.d && s.d <= MA).length;

    const vizsgaPanel = !vizsgak.length
      ? `<div class="panel st-ures"><h3 class="st-panel-cim">Próbavizsgák</h3><p>Még nem írtál próbavizsgát a Gyakorlóban.</p>
          <div class="btn-row"><a class="btn btn-small" href="../gyakorlo/#vizsga">Próbavizsga indítása</a></div></div>`
      : `<div class="panel st-viz">
          <h3 class="st-panel-cim">Próbavizsgák eredménye <span class="st-halvany">${vizsgak.length} vizsga, a legrégebbi balra</span></h3>
          ${vizsgak.length > 1 ? '<div class="st-diagram" id="stGyVizsgak"></div>' : `<p class="st-egy"><span class="st-hos-szam">${vizsgak[0].pct}%</span> <span class="st-halvany">${vizsgak[0].n} kérdés · ${esc(rovid(vizsgak[0].d))}</span></p>`}
          <details class="st-reszletek"${vizsgak.length <= 10 ? ' open' : ''}>
            <summary>Próbavizsgák táblázatban (${vizsgak.length})</summary>
            <table class="st-kis-tabla"><thead><tr><th scope="col">Nap</th><th scope="col" class="st-szam">Kérdés</th><th scope="col" class="st-szam">Eredmény</th></tr></thead>
              <tbody>${vizsgak.map((v) => `<tr><td>${esc(rovid(v.d))}</td><td class="st-szam">${v.n}</td><td class="st-szam"><strong>${v.pct}%</strong></td></tr>`).join('')}</tbody></table>
          </details>
        </div>`;

    const kartyaPanel = !allapotok.length
      ? `<div class="panel st-ures"><h3 class="st-panel-cim">Tanulókártyák</h3><p>Még nem ismételtél tanulókártyát.</p>
          <div class="btn-row"><a class="btn btn-small" href="../gyakorlo/#kartyak">Kártyák</a></div></div>`
      : `<div class="panel st-viz">
          <h3 class="st-panel-cim">Tanulókártyák <span class="st-halvany">${szam(allapotok.length)} kártyát láttál már</span></h3>
          ${vizszintes(dobozok.map((n, i) => ({ nev: `${i + 1}. doboz`, al: i === 0 ? 'a legújabbak és az elrontottak' : i === 4 ? 'amit a legbiztosabban tudsz' : '', ertek: n })), 'kártya')}
          <p class="st-magyaraz st-mt">${esedekes ? `Ma <strong>${esedekes}</strong> kártya vár ismétlésre.` : 'Mára nincs esedékes kártya.'} Amit tudsz, egy dobozzal feljebb kerül, és ritkábban jön elő.</p>
          ${esedekes ? '<div class="btn-row"><a class="btn btn-small btn-primary" href="../gyakorlo/#kartyak">Kártyák ismétlése</a></div>' : ''}
        </div>`;

    return `
      <div class="section-head"><h2 class="section-title" id="stGyCim">Gyakorló</h2><span class="section-note">kvíz, próbavizsga, terminál, alhálózat</span></div>
      <div class="panel">
        <h3 class="st-panel-cim">Témák részletesen</h3>
        <div id="stGyTemak"></div>
      </div>
      <div class="st-racs2">${vizsgaPanel}${kartyaPanel}</div>`;
  }

  function gyakorloRajzol() {
    const vizsgak = (gyak.vizsgak || []).filter((v) => v && typeof v.pct === 'number').slice().reverse();
    const host = document.getElementById('stGyVizsgak');
    if (host) {
      vonalDiagram(host, vizsgak.map((v) => ({
        y: v.pct, ures: false, cimke: rovid(v.d),
        sorok: [`${v.pct}%`, `${v.n} kérdés`, rovid(v.d)]
      })));
    }
    /* A kvíz témái tantárgyanként; a terminál és az alhálózat, ha nincs kvíztémája */
    const targyak = [...new Set(TEMAK.map((t) => t.targy))];
    const ismert = new Set(TEMAK.map((t) => t.id));
    const egyeb = Object.keys(obj(gyak.temak)).filter((id) => !ismert.has(id) && gyak.temak[id] && gyak.temak[id].ossz)
      .map((id) => ({ id, nev: EGYEB_NEV[id] || (PARANCSTEMAK.find((p) => p.id === id) || { nev: id }).nev }));
    temaTabla(document.getElementById('stGyTemak'), {
      csoportok: [
        ...targyak.map((tg) => ({ cim: tg, temak: TEMAK.filter((t) => t.targy === tg) })),
        ...(egyeb.length ? [{ cim: 'Terminál és alhálózat', temak: egyeb }] : [])
      ],
      temak: gyak.temak,
      kulcs: 'Gyakorló'
    });
  }

  /* =======================================================================
   * Az oldal
   * ======================================================================= */
  function render() {
    const vanBarmi = Object.keys(napok).length || temakOssz(gyak.temak).ossz || (gyak.vizsgak || []).length
      || Object.keys(kartyak).length || [...vzAdat.values()].some((d) => temakOssz(d.temak).ossz || (d.vizsgak || []).length);

    main.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">Statisztika</h1>
        <p class="page-sub">A Gyakorló és a Versenyfelkészítő eredményei. Az adatok csak ezen az eszközön, a böngésződben vannak.</p>
      </div>
      ${vanBarmi ? '' : `<div class="panel st-ures st-kezdes"><p><strong>Még nincs eredményed ezen az eszközön.</strong> Oldj meg egy kvízt vagy egy versenyfeladatot, és itt megjelenik, mennyit és milyen eredménnyel gyakoroltál.</p>
        <div class="btn-row"><a class="btn btn-primary" href="../gyakorlo/#kviz">Kvíz indítása</a><a class="btn" href="../verseny/">Versenyfelkészítő</a></div></div>`}
      ${vanBarmi ? kpiHtml() : ''}
      ${aktivitasHtml()}
      <section class="section" id="verseny" aria-labelledby="stVzCim">${versenyHtml()}</section>
      <section class="section" id="gyakorlo" aria-labelledby="stGyCim">${gyakorloHtml()}</section>
      <p class="section-note st-labjegyzet">A napi aktivitást, a „legutóbb gyakorolva” dátumot és a próbaversenyek részenkénti bontását 2026 decembere óta menti az oldal; a korábbi eredmények összesítve szerepelnek.</p>`;

    const napiHost = document.getElementById('stNapi');
    if (napiHost) napiDiagram(napiHost, H.napiSor(napok, MA, 30));
    versenyRajzol();
    gyakorloRajzol();
  }

  /* Szakmaváltás: csak a Versenyfelkészítő része rajzolódik újra */
  main.addEventListener('click', (e) => {
    const gomb = e.target.closest('[data-szakma]');
    if (gomb && SZAKMA.has(gomb.dataset.szakma) && gomb.dataset.szakma !== szakmaId) {
      szakmaId = gomb.dataset.szakma;
      const sec = document.getElementById('verseny');
      sec.innerHTML = versenyHtml();
      versenyRajzol();
      sec.querySelector(`[data-szakma="${szakmaId}"]`).focus();
      return;
    }
    /* A Versenyfelkészítő ugyanabban a szakmában nyíljon meg, amelyet itt nézel */
    if (e.target.closest('[data-szakma-link]')) store.set('hub-verseny-szakma', szakmaId);
  });

  render();
  if (location.hash) {
    const cel = document.getElementById(location.hash.slice(1));
    if (cel) cel.scrollIntoView();
  }
})();
