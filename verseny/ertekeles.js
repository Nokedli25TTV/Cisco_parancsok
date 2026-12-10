'use strict';

/* =========================================================================
 * Verseny – ertekeles.js
 * A feladattípusok kiértékelése, DOM nélkül (a tesztek Node-ban is futtatják).
 *
 * Feladattípusok (az egységes kérdésalak `tipus` mezője, alapból 'val'):
 *   val   feleletválasztás  opts: [{ t, ok }]           jelölés: [opció indexek]
 *   par   párosítás         bal: [..], jobb: [..],      jelölés: [jobb index soronként, -1 = üres]
 *                           megold: [jobb index soronként]
 *   kieg  kiegészítés       be: ['elfogadott', …]       jelölés: [] vagy ['beírt szöveg']
 *
 * A jelölés üres állapota mindhárom típusnál [] – így a mentett próbaverseny
 * és a kezdőlap egyformán kezeli.
 * ========================================================================= */

const Ertekeles = (() => {
  const tipusa = (item) => item.tipus || 'val';

  /** Kiegészítéshez: kis- és nagybetű, ékezet, fölösleges szóköz és a végén
   *  álló pont nem számít */
  const norm = (s) => String(s)
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.$/, '')
    .trim();

  const kiegJo = (item, szoveg) => {
    const n = norm(szoveg || '');
    return n !== '' && item.be.some((b) => norm(b) === n);
  };

  /** Párosítás: soronként helyes-e */
  const parJok = (item, j) => item.bal.map((_, k) => j[k] === item.megold[k]);

  /** Új jelölés, ha a párosítás egy sorában választottak */
  function parValaszt(item, j, sor, ertek) {
    const uj = item.bal.map((_, k) => (Number.isInteger(j[k]) ? j[k] : -1));
    uj[sor] = ertek;
    return uj.every((x) => x < 0) ? [] : uj;
  }

  const kiegBeir = (szoveg) => (String(szoveg).trim() ? [String(szoveg)] : []);

  /** Hozzányúlt-e a kérdéshez (ezt számolja a „kitöltve” számláló) */
  const erintett = (item, j) => Array.isArray(j) && j.length > 0;

  /** Teljes-e a válasz (párosításnál minden sor kitöltve) */
  function valaszolt(item, j) {
    if (!erintett(item, j)) return false;
    if (tipusa(item) === 'par') return j.length === item.bal.length && j.every((x) => x >= 0);
    if (tipusa(item) === 'kieg') return norm(j[0]) !== '';
    return true;
  }

  /** Pontozás. mvs (rendszerüzemeltető): csak a hibátlan megoldás ér pontot.
   *  Különben feleletválasztásnál a helyes válaszok közt egyenlően oszlik el a
   *  pont (a rossz jelölés levon), párosításnál a jó párok arányában jár. */
  function pontoz(item, j) {
    const tipus = tipusa(item);
    if (tipus === 'kieg') return kiegJo(item, j[0]) ? item.p : 0;
    if (tipus === 'par') {
      const jo = parJok(item, j).filter(Boolean).length;
      if (jo === item.bal.length) return item.p;
      return item.mvs ? 0 : (item.p * jo) / item.bal.length;
    }
    if (item.mvs) {
      const s = new Set(j);
      return item.opts.every((o, i) => o.ok === s.has(i)) ? item.p : 0;
    }
    const egyseg = item.p / item.opts.filter((o) => o.ok).length;
    return Math.max(0, j.reduce((n, i) => n + (item.opts[i].ok ? egyseg : -egyseg), 0));
  }

  return { tipusa, norm, kiegJo, parJok, parValaszt, kiegBeir, erintett, valaszolt, pontoz };
})();
