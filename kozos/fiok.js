'use strict';

/* =========================================================================
 * Osztályoldal – fiok.js
 * Kapcsolat a Supabase adatbázissal, belépett felhasználó, szerepek.
 * Csak a Fiók oldal (belepes/) tölti be (a supabase-js könyvtár UTÁN).
 *
 * Szerepek: varakozo → tag → szerkeszto → admin (lásd supabase/schema.sql).
 * A gombok elrejtése itt csak kényelem: hogy ki mit olvashat és írhat,
 * azt az adatbázis szabályai döntik el, nem ez a kód.
 * ========================================================================= */

const Fiok = (() => {
  const { config } = Hub;
  const kesz = Boolean(config.key && window.supabase);
  const db = kesz ? window.supabase.createClient(config.url, config.key) : null;

  let user = null;
  let profil = null;
  let betoltesiHiba = '';

  const SZEREPEK = {
    varakozo: 'jóváhagyásra vár',
    tag: 'tag',
    szerkeszto: 'szerkesztő',
    admin: 'admin'
  };

  /** A Supabase angol hibaüzenetei érthető magyarul */
  function hiba(error) {
    const msg = (error && error.message) || String(error || '');
    if (/Invalid login credentials/i.test(msg)) return 'Hibás e-mail-cím vagy jelszó.';
    if (/already registered|already been registered/i.test(msg)) return 'Ezzel az e-mail-címmel már van fiók. Lépj be.';
    if (/Password should be at least|weak password/i.test(msg)) return 'A jelszó túl rövid vagy túl gyenge (legalább 8 karakter legyen).';
    if (/valid email|invalid format|email address.*invalid/i.test(msg)) return 'Ez nem tűnik érvényes e-mail-címnek.';
    if (/rate limit|too many/i.test(msg)) return 'Túl sok próbálkozás. Várj pár percet, és próbáld újra.';
    if (/Email not confirmed/i.test(msg)) return 'Az e-mail-cím nincs megerősítve. Szólj az adminnak.';
    if (/Signups not allowed/i.test(msg)) return 'A regisztráció jelenleg ki van kapcsolva.';
    if (/row-level security|permission denied|not allowed/i.test(msg)) return 'Ehhez nincs jogosultságod.';
    if (/Failed to fetch|NetworkError|network/i.test(msg)) return 'Nem sikerült elérni a szervert. Van internet?';
    return msg || 'Ismeretlen hiba történt.';
  }

  /** Munkamenet és profil betöltése; a fejléc is ebből frissül */
  async function betolt() {
    user = null;
    profil = null;
    betoltesiHiba = '';
    if (!db) return null;

    const { data, error } = await db.auth.getSession();
    if (error) betoltesiHiba = hiba(error);
    user = data && data.session ? data.session.user : null;

    if (user) {
      const res = await db.from('profilok').select('*').eq('id', user.id).maybeSingle();
      if (res.error) betoltesiHiba = hiba(res.error);
      profil = res.data || null;
    }
    // Ha a profil csak hálózati hiba miatt nem jött le, a fejléc maradjon a régi
    if (!betoltesiHiba) Hub.setFiokHint(profil ? { nev: profil.nev, szerep: profil.szerep } : null);
    return profil;
  }

  const admin = () => Boolean(profil && profil.szerep === 'admin');

  return {
    db, kesz, SZEREPEK, hiba, betolt, admin,
    get user() { return user; },
    get profil() { return profil; },
    get betoltesiHiba() { return betoltesiHiba; }
  };
})();
