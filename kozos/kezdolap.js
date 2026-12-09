'use strict';

/* =========================================================================
 * Osztályoldal – kezdolap.js
 * A kezdőlap a tanulásé: modulcsempék a gyakorló állásával. Az osztályhoz
 * kötött napi információk (csengetés, visszaszámlálók, hirdetések, mai órák)
 * az osztaly/ oldalon vannak.
 * ========================================================================= */

(() => {
  const $ = (id) => document.getElementById(id);

  /* ---------- Dátum a fejlécben ---------- */
  function isoWeek(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  }

  const now = new Date();
  const nap = now.toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', weekday: 'long' });
  $('todayWeek').textContent = `${nap} · ${isoWeek(now)}. hét`;

  /* ---------- Gyakorló állása a csempén ---------- */
  const data = Hub.store.get('hub-gyakorlo', {});
  const last = (data.vizsgak || [])[0];
  if (last) $('practiceMeta').textContent = `legutóbbi próbavizsga: ${last.pct}%`;

  const verseny = (Hub.store.get('hub-verseny', {}).vizsgak || [])[0];
  if (verseny) $('versenyMeta').textContent = `legutóbbi próbaverseny: ${verseny.pont} / ${verseny.max} pont`;

  /* ---------- Belépős csempék: csak bekapcsolt adatbázissal ---------- */
  if (Hub.config.key) document.querySelectorAll('[data-priv]').forEach((el) => { el.hidden = false; });
})();
