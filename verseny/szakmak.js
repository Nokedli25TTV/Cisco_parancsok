'use strict';

/* =========================================================================
 * Verseny – szakmak.js
 * A két szakma leírása: tartalom, tárolási kulcs, a próbaverseny formája és
 * a verseny időpontja. A verseny.js és a Statisztika oldal is ebből dolgozik.
 * A tartalomfájlok (feladatok.js, generatorok.js, feladatok-rsz.js) UTÁN kell
 * betölteni.
 *
 * reszMax(r): egy rész (feladatsor) pontszáma. Infokommunikációs: 15 két-
 * és 5 négypontos kérdés (verseny.js: KETPONTOS, NEGYPONTOS).
 * ========================================================================= */

/* Szakmánként: tartalom, tárolási kulcs és a próbaverseny formája.
 * statKey: { temak: { id: { ok, ossz, u, d } }, hibak: { kérdésId: { n, jo, d } },
 *            vizsgak: [{ d, tipus, pont, max, perc, reszek }] }
 *   – a témák: kozos/haladas.js, a hibalista: ajanlo.js
 *   – vizsgak: a legutóbbi VIZSGA_MAX próbaverseny, a legújabb elöl;
 *     reszek: { részId: [pont, max] } (2026 decemberétől)
 *
 * forma 'reszenkent' (infokom): minden rész külön feladatsor, saját idővel
 *   (r.perc), 15 kétpontos + 5 négypontos kérdés; a jelölés arányos pontot ér.
 * korabbi: a korábbi versenyek kérdései és szerkezete (feladatok-korabbi.js),
 *   vagy null, ha a szakmához nincs feldolgozva.
 *
 * forma 'egyben' (rsz): egy feladatsor, benne a részek r.db kérdéssel, közös
 *   idő (teljesPerc); egy rész külön is írható (reszKerdes kérdés, ugyanennyi
 *   perc). Minden kérdés 2 pont, és csak a hibátlan megoldás ér pontot. */
const VERSENY_SZAKMAK = [
  {
    id: 'rsz', kod: '5 0612 12 02', rovid: 'Rendszerüzemeltető',
    nev: 'Informatikai rendszer- és alkalmazás-üzemeltető technikus',
    datum: '2027-01-18', kezdes: '10:00',
    statKey: 'hub-verseny-rsz',
    reszek: RSZ_RESZEK, temak: RSZ_TEMAK, kerdesek: RSZ_KERDESEK, generatorok: RSZ_GENERATOROK,
    korabbi: { evek: KORABBI_EVEK, kerdesek: KORABBI_KERDESEK },
    forma: 'egyben', teljesPerc: 60, reszKerdes: 20,
    reszMax: (r) => r.db * 2,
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
    korabbi: null,
    forma: 'reszenkent',
    reszMax: () => 15 * 2 + 5 * 4,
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
