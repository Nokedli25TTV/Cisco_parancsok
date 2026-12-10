'use strict';

/* =========================================================================
 * Osztályoldal – hub.js
 * Közös részek minden lapon: fejléc és navigáció, téma, tárolás, segédek.
 *
 * A lap a <html> elemen adja meg, hol van:
 *   data-root="."   a gyökérhez vezető relatív út ("." vagy "..")
 *   data-page="…"   az aktuális menüpont id-je (lásd MENU)
 *
 * Asztali nézetben a menü a fejlécben van (#hubbar), telefonon a lebegő alsó
 * sávban (navsav.css). Az alsó sáv minden lapon megjelenik, ahol ez a fájl
 * betöltődik – a parancstárakon is, amelyeknek saját fejlécük van.
 * ========================================================================= */

const Hub = (() => {
  const root = document.documentElement.dataset.root || '.';
  const page = document.documentElement.dataset.page || '';

  /** A belépős részek (naptár, órarend, hirdetések) adatbázisa.
   *  A kulcs a Supabase NYILVÁNOS (publishable / anon) kulcsa: böngészőbe szánt,
   *  nem titok – a védelmet a supabase/schema.sql szabályai adják.
   *  A titkos (secret / service_role) kulcs SOHA nem kerülhet ide.
   *  Üres kulcsnál a belépős menüpontok nem jelennek meg. */
  const config = {
    url: 'https://yrqpwajcsasxkiqlkrnl.supabase.co',
    key: 'sb_publishable_gOeYEDcClEhqLaPyT8weUw_9e2kZhlO'
  };

  /** Új modul felvétele: ide egy sor, és a fejlécben minden lapon megjelenik.
   *  csoport: 'tanulas' | 'osztaly' – a két csoport között elválasztó van.
   *  priv: csak bekapcsolt adatbázissal látszik. */
  const MENU = [
    { id: 'kezdolap',   label: 'Kezdőlap',   href: `${root}/`,             csoport: 'tanulas' },
    { id: 'parancstar', label: 'Cisco',      href: `${root}/parancstar/`,  csoport: 'tanulas' },
    { id: 'linux',      label: 'Linux',      href: `${root}/linux/`,       csoport: 'tanulas' },
    { id: 'jegyzetek',  label: 'Jegyzetek',  href: `${root}/jegyzetek/`,   csoport: 'tanulas' },
    { id: 'gyakorlo',   label: 'Gyakorló',   href: `${root}/gyakorlo/`,    csoport: 'tanulas' },
    { id: 'verseny',    label: 'Verseny',    href: `${root}/verseny/`,     csoport: 'tanulas' },
    { id: 'statisztika', label: 'Statisztika', href: `${root}/statisztika/`, csoport: 'tanulas' },
    { id: 'osztaly',    label: 'Osztály',    href: `${root}/osztaly/`,     csoport: 'osztaly' },
    { id: 'naptar',     label: 'Naptár',     href: `${root}/naptar/`,      csoport: 'osztaly', priv: true },
    { id: 'orarend',    label: 'Órarend',    href: `${root}/orarend/`,     csoport: 'osztaly', priv: true }
  ];

  /** Vonalas ikonok (24 × 24), a fejléc, az alsó sáv és a kezdőlap közösen használja */
  const IKON = {
    kezdolap:   '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6.5 9.8v9.7h4v-5.2h3v5.2h4V9.8"/>',
    tanulas:    '<path d="M12 6.6C10.2 5.3 7.7 4.6 4.5 4.6v13c3.2 0 5.7.7 7.5 2 1.8-1.3 4.3-2 7.5-2v-13c-3.2 0-5.7.7-7.5 2z"/><path d="M12 6.6v13"/>',
    verseny:    '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6.5H5.5a2.5 2.5 0 0 0 2.6 3.4M16 6.5h2.5a2.5 2.5 0 0 1-2.6 3.4M12 13.5v3M8.5 20h7l-.8-3.5H9.3z"/>',
    osztaly:    '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><path d="M15.5 5.8a3 3 0 0 1 0 5.4M17.2 14.4c1.8.6 3 2.2 3.3 4.6"/>',
    tobb:       '<path d="M5 9h14M5 15h9"/>',
    parancstar: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>',
    linux:      '<path d="M5 7.5l4 4-4 4M11.5 16.5H19"/>',
    jegyzetek:  '<path d="M6 3.5h9l4 4V20.5H6z"/><path d="M14.5 3.5V8H19M9 12h7M9 15.5h7"/>',
    gyakorlo:   '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
    statisztika: '<path d="M4 19.5h16"/><path d="M7 16.5v-5M12 16.5v-10M17 16.5v-7"/>',
    naptar:     '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    orarend:    '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M9 9.5v10M14.5 9.5v10"/>',
    fiok:       '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1-3.4 3.7-5.3 7-5.3s6 1.9 7 5.3"/>',
    tema:       '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
    letoltes:   '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    nyil:       '<path d="m9.5 6 6 6-6 6"/>',
    bezar:      '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'
  };
  const ikon = (nev, cls = 'hub-icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IKON[nev] || ''}</svg>`;

  /** Rövid leírás és szín az alsó sáv paneljeihez és a kezdőlaphoz */
  const LEIRAS = {
    parancstar: { cim: 'Cisco parancstár', szoveg: 'Hálózat és Packet Tracer', tone: 'var(--cat-switching)' },
    linux:      { cim: 'Linux parancstár', szoveg: 'Linux és szerverüzemeltetés', tone: 'var(--cat-services)' },
    jegyzetek:  { cim: 'Jegyzetek', szoveg: 'Tananyag és összefoglalók', tone: 'var(--cat-wan)' },
    gyakorlo:   { cim: 'Gyakorló', szoveg: 'Kvízek és feladatok', tone: 'var(--cat-routing)' },
    statisztika: { cim: 'Statisztika', szoveg: 'Eredmények, aktivitás, felkészültség', tone: 'var(--cat-wireless)' },
    naptar:     { cim: 'Naptár', szoveg: 'Dolgozatok, beadandók, szünetek', tone: 'var(--cat-security)' },
    orarend:    { cim: 'Órarend', szoveg: 'A és B csoport, teremmel', tone: 'var(--cat-ipv6)' }
  };

  /** A telefonos alsó sáv öt eleme. oldalak: melyik lapon ez az aktív elem.
   *  panel: alulról felnyíló lista a felsorolt menüpontokkal. */
  const ALSO = [
    { id: 'kezdolap', label: 'Kezdőlap', oldalak: ['kezdolap'] },
    { id: 'tanulas',  label: 'Tanulás',  oldalak: ['parancstar', 'linux', 'jegyzetek', 'gyakorlo', 'statisztika'], panel: ['parancstar', 'linux', 'jegyzetek', 'gyakorlo', 'statisztika'] },
    { id: 'verseny',  label: 'Verseny',  oldalak: ['verseny'] },
    { id: 'osztaly',  label: 'Osztály',  oldalak: ['osztaly'] },
    { id: 'tobb',     label: 'Több',     oldalak: ['naptar', 'orarend', 'belepes'], panel: ['naptar', 'orarend'] }
  ];

  /** Menüpontok, csoportváltásnál elválasztóval */
  function menuHtml() {
    return MENU.filter((m) => !m.priv || config.key).map((m, i, list) => {
      const sep = i > 0 && list[i - 1].csoport !== m.csoport ? '<span class="hub-nav-sep" aria-hidden="true"></span>' : '';
      return `${sep}<a href="${m.href}"${m.id === page ? ' aria-current="page"' : ''}>${m.label}</a>`;
    }).join('');
  }

  const FIOK_KEY = 'hub-fiok';               // { nev, szerep } – csak a fejléc kiírásához

  const THEME_KEY = 'pt-cheatsheet-theme';   // a parancstárral közös kulcs

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  /** `kód` → <code>, **kiemelés** → <strong> (a szöveg többi része escape-elve) */
  const rich = (s) => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* nem kritikus */ }
    }
  };

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.setAttribute('aria-label', theme === 'dark' ? 'Világos téma bekapcsolása' : 'Sötét téma bekapcsolása');
    if (persist) { try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* nem kritikus */ } }
  }

  /** „Kovács Anna” → „Anna” (a magyar névsorrendben a keresztnév a végén van) */
  const keresztnev = (nev) => String(nev || '').trim().split(/\s+/).pop();
  const monogram = (nev) => String(nev || '').trim().split(/\s+/).slice(0, 2).map((r) => r.charAt(0)).join('').toUpperCase();

  /** A fejléc jobb szélén: „Belépés” vagy a belépett tag monogramja és keresztneve */
  function showFiok(hint) {
    const link = document.getElementById('fiokLink');
    const bent = Boolean(hint && hint.nev);
    if (link) {
      link.innerHTML = bent
        ? `<span class="hub-avatar" aria-hidden="true">${esc(monogram(hint.nev))}</span><span class="hub-fiok-nev">${esc(keresztnev(hint.nev))}</span>`
        : '<span class="hub-fiok-nev">Belépés</span>';
      link.toggleAttribute('data-bent', bent);
      link.title = bent ? `${hint.nev} – fiók` : 'Belépés vagy regisztráció';
    }
    const sor = document.getElementById('botFiok');
    if (sor) {
      sor.querySelector('b').textContent = bent ? hint.nev : 'Belépés';
      sor.querySelector('small').textContent = bent ? 'Fiók és profil' : 'Regisztráció vagy belépés';
    }
  }

  /** A fiok.js hívja belépés, kilépés és profilbetöltés után */
  function setFiokHint(hint) {
    store.set(FIOK_KEY, hint);
    showFiok(hint);
  }

  function renderHeader() {
    const host = document.getElementById('hubbar');
    if (!host) return;
    host.className = 'hubbar';
    host.innerHTML = `
      <div class="hubbar-inner">
        <a class="hub-brand" href="${root}/">
          <span class="hub-brand-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M3 9.5 12 5l9 4.5-9 4.5z"/><path d="M7 12v4.5c1.4 1.3 3.1 2 5 2s3.6-.7 5-2V12M21 9.5V15"/></svg>
          </span>
          <span class="hub-brand-nev">Osztály<strong>oldal</strong></span>
        </a>
        <nav class="hub-nav" aria-label="Fő menü">${menuHtml()}</nav>
        <div class="hub-actions">
          ${config.key ? `<a id="fiokLink" class="hub-fiok" href="${root}/belepes/"${page === 'belepes' ? ' aria-current="page"' : ''}></a>` : ''}
          <button id="themeToggle" class="icon-btn" type="button">
            <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>
          </button>
        </div>
      </div>`;

    const current = host.querySelector('.hub-nav [aria-current]');
    if (current) current.scrollIntoView({ block: 'nearest', inline: 'center' });   // keskeny kijelzőn a menü görgethető
    showFiok(store.get(FIOK_KEY, null));
    applyTheme(document.documentElement.getAttribute('data-theme') || 'dark', false);
    document.getElementById('themeToggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  /* =======================================================================
   * Telefonos, lebegő alsó navigációs sáv és a felnyíló panelek
   * A megjelenés a navsav.css-ben; széles kijelzőn el van rejtve.
   * ======================================================================= */
  function panelSor(id) {
    const m = MENU.find((x) => x.id === id);
    const l = LEIRAS[id];
    if (!m || !l || (m.priv && !config.key)) return '';
    return `<li><a class="sheet-item" href="${m.href}" style="--tone: ${l.tone}"${id === page ? ' aria-current="page"' : ''}>
      <span class="sheet-icon">${ikon(id, 'bn-icon')}</span>
      <span class="sheet-text"><b>${l.cim}</b><small>${l.szoveg}</small></span>
      ${ikon('nyil', 'bn-icon sheet-chevron')}</a></li>`;
  }

  function panelHtml(e) {
    const extra = e.id !== 'tobb' ? '' : `
      ${config.key ? `<li><a class="sheet-item" id="botFiok" href="${root}/belepes/" style="--tone: var(--accent)"${page === 'belepes' ? ' aria-current="page"' : ''}>
        <span class="sheet-icon">${ikon('fiok', 'bn-icon')}</span>
        <span class="sheet-text"><b>Belépés</b><small>Regisztráció vagy belépés</small></span>
        ${ikon('nyil', 'bn-icon sheet-chevron')}</a></li>` : ''}
      <li><button class="sheet-item" type="button" data-tema style="--tone: var(--cat-iot)">
        <span class="sheet-icon">${ikon('tema', 'bn-icon')}</span>
        <span class="sheet-text"><b>Téma váltása</b><small>Világos vagy sötét megjelenés</small></span></button></li>
      <li><a class="sheet-item" href="https://github.com/Nokedli25TTV/Cisco_parancsok/archive/refs/heads/main.zip" style="--tone: var(--cat-alapok)">
        <span class="sheet-icon">${ikon('letoltes', 'bn-icon')}</span>
        <span class="sheet-text"><b>Letöltés net nélküli használatra</b><small>Az egész oldal ZIP-ben</small></span>
        ${ikon('nyil', 'bn-icon sheet-chevron')}</a></li>`;
    return `
      <section class="sheet" id="sheet-${e.id}" role="dialog" aria-labelledby="sheet-${e.id}-cim" hidden>
        <div class="sheet-head">
          <h2 class="sheet-title" id="sheet-${e.id}-cim">${e.label}</h2>
          <button class="sheet-close" type="button" aria-label="Bezárás">${ikon('bezar', 'bn-icon')}</button>
        </div>
        <ul class="sheet-list">${e.panel.map(panelSor).join('')}${extra}</ul>
      </section>`;
  }

  function renderBotnav() {
    const aktiv = ALSO.findIndex((e) => e.oldalak.includes(page));
    const elemek = ALSO.map((e, i) => {
      const tartalom = `${ikon(e.id, 'bn-icon')}<span class="botnav-label">${e.label}</span>`;
      if (e.panel) {
        return `<button class="botnav-item" type="button" data-i="${i}" data-panel="${e.id}" aria-haspopup="dialog" aria-expanded="false" aria-controls="sheet-${e.id}"${i === aktiv ? ' data-aktiv' : ''}>${tartalom}</button>`;
      }
      const m = MENU.find((x) => x.id === e.id);
      return `<a class="botnav-item" href="${m.href}" data-i="${i}"${i === aktiv ? ' data-aktiv aria-current="page"' : ''}>${tartalom}</a>`;
    }).join('');

    const host = document.createElement('div');
    host.className = 'botnav-host';
    host.innerHTML = `
      <div class="sheet-backdrop" hidden></div>
      ${ALSO.filter((e) => e.panel).map(panelHtml).join('')}
      <nav class="botnav" aria-label="Fő menü" style="--i: ${Math.max(aktiv, 0)}"${aktiv < 0 ? ' data-nincs' : ''}>
        <span class="botnav-pill" aria-hidden="true"></span>
        ${elemek}
      </nav>`;
    document.body.appendChild(host);
    document.documentElement.classList.add('has-botnav');

    const nav = host.querySelector('.botnav');
    const hatter = host.querySelector('.sheet-backdrop');
    let nyitott = null;       // { panel, gomb }

    /* A kiemelés („pill”) a kiválasztott elemre csúszik; az oldal elemére tér vissza */
    const pill = (i) => {
      nav.style.setProperty('--i', Math.max(i, 0));
      nav.toggleAttribute('data-nincs', i < 0);
    };

    function zar(fokuszVissza = true) {
      if (!nyitott) return;
      const { panel, gomb } = nyitott;
      nyitott = null;
      panel.removeAttribute('data-open');
      hatter.removeAttribute('data-open');
      gomb.setAttribute('aria-expanded', 'false');
      gomb.toggleAttribute('data-nyitva', false);
      pill(aktiv);
      const vege = () => { if (!panel.hasAttribute('data-open')) { panel.hidden = true; hatter.hidden = true; } };
      panel.addEventListener('transitionend', vege, { once: true });
      setTimeout(vege, 400);        // ha nincs átmenet (csökkentett mozgás)
      if (fokuszVissza) gomb.focus({ preventScroll: true });
    }

    function nyit(gomb) {
      const panel = host.querySelector(`#sheet-${gomb.dataset.panel}`);
      if (nyitott && nyitott.panel === panel) { zar(); return; }
      if (nyitott) zar(false);
      nyitott = { panel, gomb };
      panel.hidden = false;
      hatter.hidden = false;
      gomb.setAttribute('aria-expanded', 'true');
      gomb.toggleAttribute('data-nyitva', true);
      pill(Number(gomb.dataset.i));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        panel.setAttribute('data-open', '');
        hatter.setAttribute('data-open', '');
      }));
      const elso = panel.querySelector('.sheet-item');
      if (elso) elso.focus({ preventScroll: true });
    }

    nav.addEventListener('click', (e) => {
      const gomb = e.target.closest('[data-panel]');
      if (gomb) { nyit(gomb); return; }
      const link = e.target.closest('a.botnav-item');
      if (link) { zar(false); pill(Number(link.dataset.i)); }   // azonnali visszajelzés, amíg a lap betölt
    });
    hatter.addEventListener('click', () => zar());
    host.addEventListener('click', (e) => {
      if (e.target.closest('.sheet-close')) zar();
      else if (e.target.closest('[data-tema]')) {
        const gomb = document.getElementById('themeToggle');
        if (gomb) gomb.click();
        else applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
      } else if (e.target.closest('a.sheet-item')) zar(false);
    });

    document.addEventListener('keydown', (e) => {
      if (!nyitott) return;
      if (e.key === 'Escape') { e.preventDefault(); zar(); return; }
      if (e.key !== 'Tab') return;
      /* Fókuszcsapda: a panel és az alsó sáv között marad a fókusz */
      const kor = [...nyitott.panel.querySelectorAll('a, button'), ...nav.querySelectorAll('.botnav-item')];
      const i = kor.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); kor[kor.length - 1].focus(); }
      else if (!e.shiftKey && i === kor.length - 1) { e.preventDefault(); kor[0].focus(); }
    });

    /* Gépelés közben (felugró billentyűzet) a sáv lecsúszik, hogy ne takarjon */
    const irhato = (el) => el && el.matches && el.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"]), textarea, select, [contenteditable="true"]');
    document.addEventListener('focusin', (e) => {
      document.documentElement.classList.toggle('botnav-rejtve', irhato(e.target));
    });
    document.addEventListener('focusout', () => {
      setTimeout(() => document.documentElement.classList.toggle('botnav-rejtve', irhato(document.activeElement)), 0);
    });

    /* Vissza gombbal (bfcache) visszatérve a kiemelés az oldal elemén legyen */
    window.addEventListener('pageshow', () => { if (!nyitott) pill(aktiv); });
  }

  /** Fisher–Yates keverés (új tömböt ad vissza) */
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** Helyi dátum → "2026-10-06" (az időzóna nem tolja el, mint a toISOString) */
  function dayKey(d = new Date()) {
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  /* Letöltött másolat, fájlból megnyitva (net és szerver nélkül): a mappára mutató
   * link ott mappalistát adna, ezért ilyenkor az index.html-t nyitjuk meg. */
  if (location.protocol === 'file:') {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const url = new URL(a.href);
      if (url.protocol !== 'file:' || !url.pathname.endsWith('/')) return;
      e.preventDefault();
      url.pathname += 'index.html';
      location.href = url.href;
    });
  }

  renderHeader();
  renderBotnav();
  showFiok(store.get(FIOK_KEY, null));        // a fejléc és az alsó sáv „Több” paneljének fiók-sora

  return { root, page, config, esc, rich, store, shuffle, dayKey, setFiokHint, ikon, keresztnev, LEIRAS };
})();
