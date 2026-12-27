'use strict';

/* =========================================================================
 * Osztályoldal – pwa.js
 * Telepíthető alkalmazás és net nélküli működés, minden lapon betöltve:
 *   1. a service worker (sw.js) bejegyzése és a mentett másolat frissítése,
 *   2. a rendszersáv színe a témához igazítva,
 *   3. a kezdőlap telepítőkártyája (#telepites).
 * Fájlból megnyitva (file://, a letöltött ZIP) nincs mit telepíteni: ott a
 * kártya rejtve marad.
 * ========================================================================= */

(() => {
  const gyoker = document.documentElement;
  const tamogatott = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
  const alkalmazas = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  /* ---------- 1. Service worker ---------- */
  const betoltve = new Promise((kesz) => {
    if (document.readyState === 'complete') kesz();
    else window.addEventListener('load', () => kesz(), { once: true });
  });

  /** Teljesül, ha minden lap el van mentve; elutasít, ha a mentés nem sikerült */
  const mentve = !tamogatott ? null : betoltve.then(async () => {
    const reg = await navigator.serviceWorker.register(`${gyoker.dataset.root || '.'}/sw.js`);
    if (!reg.active) {
      await new Promise((kesz, hiba) => {
        const uj = reg.installing || reg.waiting;
        const figyel = () => {
          if (uj.state === 'activated') kesz();
          else if (uj.state === 'redundant') hiba(new Error('A mentés megszakadt'));
        };
        uj.addEventListener('statechange', figyel);
        figyel();
      });
    }
    reg.active.postMessage('frissites');
    /* Telepítve kérjük, hogy a böngésző helyhiány esetén se törölje a mentést és az eredményeket */
    if (alkalmazas && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  });
  if (mentve) mentve.catch(() => { /* a kártya írja ki; a lap enélkül is működik */ });

  /* ---------- 2. A rendszersáv színe (a --bg-bar értéke a két témában) ---------- */
  const SAVSZIN = { dark: '#1c2026', light: '#fbfcfd' };
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  const savszin = () => { meta.content = SAVSZIN[gyoker.dataset.theme] || SAVSZIN.dark; };
  savszin();
  document.head.appendChild(meta);
  new MutationObserver(savszin).observe(gyoker, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- 3. Telepítőkártya a kezdőlapon ---------- */
  const kartya = document.getElementById('telepites');
  if (!kartya || !tamogatott) return;

  const $ = (id) => document.getElementById(id);
  const gomb = $('telGomb');
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);   // az iPad Macnek mondja magát

  const allapot = (szoveg, jel) => {
    $('telAllapot').textContent = szoveg;
    kartya.dataset.allapot = jel;
  };
  const telepitve = () => {
    gomb.hidden = true;
    $('telCim').textContent = 'Az alkalmazás telepítve van';
    $('telLeiras').textContent = 'A parancstárak, a jegyzetek, a gyakorló és a versenyfelkészítő net nélkül is működik. Az eredményeid ezen az eszközön maradnak.';
  };

  if (alkalmazas) {
    telepitve();
  } else if (apple) {
    $('telLeiras').textContent = 'iPaden és iPhone-on: nyisd meg a Megosztás menüt (négyzet, felfelé mutató nyíllal), és válaszd a Főképernyőhöz adást. Utána nyisd meg egyszer az új ikonról, még netkapcsolattal, hogy ott is elmentse a lapokat.';
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    gomb.hidden = false;
    gomb.onclick = async () => {
      gomb.hidden = true;                       // az ajánlat egyszer használható; elutasítás után a böngésző újat küldhet
      await e.prompt();
    };
  });
  window.addEventListener('appinstalled', telepitve);

  allapot('Mentés net nélküli használatra…', 'folyamatban');
  mentve.then(
    /* iPaden a telepített alkalmazás a Safaritól külön tárol, ezért ott ez csak a böngészőre igaz */
    () => allapot(apple && !alkalmazas
      ? 'Ebben a böngészőben net nélkül is kész: minden lap el van mentve.'
      : 'Net nélkül is kész: minden lap el van mentve ezen az eszközön.', 'kesz'),
    () => allapot('A lapok mentése most nem sikerült. Netkapcsolattal töltsd újra az oldalt.', 'hiba')
  );
  kartya.hidden = false;
  if (location.hash === '#telepites') kartya.scrollIntoView({ block: 'center' });
})();
