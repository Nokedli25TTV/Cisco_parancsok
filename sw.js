'use strict';

/* =========================================================================
 * Osztályoldal – sw.js (service worker)
 * Net nélküli működés: az első betöltéskor minden lapot elment az eszközre.
 *
 * Netkapcsolattal mindig a friss oldal jön a hálózatról, a mentett másolat
 * csak akkor lép be, ha nincs net, vagy a szerver nem felel időben. Ezért
 * tartalom szerkesztésekor itt nincs teendő, verziószámot sem kell léptetni:
 * a mentett másolatot az oldal a háttérben frissíti (kozos/pwa.js).
 *
 * Új fájl az oldalon: vedd fel a FAJLOK listára. A tesztek/pwa.test.js szól,
 * ha egy lap olyan fájlt tölt be, amely innen hiányzik.
 * ========================================================================= */

const TAR = 'osztalyoldal-v1';
const JEL = 'mentes-ideje';                // a legutóbbi teljes mentés ideje, a tárban
const VARAKOZAS = 3000;                    // ennyit várunk a hálózatra (ms)
const NET_NELKUL = 30 * 1000;              // sikertelen kérés után ennyi ideig a mentett másolat az első
const FRISSITES_KOZ = 10 * 60 * 1000;      // ennél gyakrabban nem frissítjük a mentett másolatot

const FAJLOK = [
  './',
  'manifest.webmanifest',

  'kozos/tema.css',
  'kozos/hub.css',
  'kozos/navsav.css',
  'kozos/kezdolap.css',
  'kozos/beallito.css',
  'kozos/hub.js',
  'kozos/pwa.js',
  'kozos/kezdolap.js',
  'kozos/haladas.js',
  'kozos/tananyag-kerdesek.js',

  'kozos/betuk/ibm-plex-sans-latin-wght-normal.woff2',
  'kozos/betuk/ibm-plex-sans-latin-ext-wght-normal.woff2',
  'kozos/betuk/jetbrains-mono-latin-wght-normal.woff2',
  'kozos/betuk/jetbrains-mono-latin-ext-wght-normal.woff2',

  'kozos/ikonok/ikon-192.png',
  'kozos/ikonok/ikon-512.png',
  'kozos/ikonok/ikon-maszk-512.png',
  'kozos/ikonok/apple-touch-icon.png',

  'parancstar/',
  'parancstar/style.css',
  'parancstar/data.js',
  'parancstar/app.js',

  'linux/',
  'linux/data.js',

  'jegyzetek/',
  'jegyzetek/data.js',
  'jegyzetek/jegyzetek.js',

  'gyakorlo/',
  'gyakorlo/gyakorlo.css',
  'gyakorlo/kerdesek.js',
  'gyakorlo/ios.js',
  'gyakorlo/gyakorlo.js',

  'verseny/',
  'verseny/verseny.css',
  'verseny/feladatok.js',
  'verseny/generatorok.js',
  'verseny/feladatok-rsz-tipusok.js',
  'verseny/feladatok-korabbi.js',
  'verseny/feladatok-rsz.js',
  'verseny/ertekeles.js',
  'verseny/ajanlo.js',
  'verseny/szakmak.js',
  'verseny/korabbi.js',
  'verseny/verseny.js',

  'statisztika/',
  'statisztika/statisztika.css',
  'statisztika/statisztika.js'
];

/** A lista eleme → teljes cím (a GitHub Pages-en a /Cisco_parancsok/ alatt) */
const cim = (fajl) => new URL(fajl, self.registration.scope).href;

/* ---------- Mentés ---------- */

/** Minden fájl mentése. Az addAll mindent vagy semmit ment, ezért a másolat
 *  sosem keveredik két változatból. A „no-cache” a szervertől kérdezi meg,
 *  változott-e a fájl; ami nem, azt nem tölti le újra. */
async function mentes() {
  const tar = await caches.open(TAR);
  await tar.addAll(FAJLOK.map((f) => new Request(cim(f), { cache: 'no-cache' })));
  const kell = new Set([...FAJLOK, JEL].map(cim));
  const regi = (await tar.keys()).filter((k) => !kell.has(k.url));
  await Promise.all(regi.map((k) => tar.delete(k)));
  await tar.put(cim(JEL), new Response(String(Date.now())));
}

let folyamatban = null;      // egyszerre csak egy mentés fusson

async function frissites() {
  const jel = await caches.match(cim(JEL), { cacheName: TAR });
  if (jel && Date.now() - Number(await jel.text()) < FRISSITES_KOZ) return;
  folyamatban = folyamatban || mentes().finally(() => { folyamatban = null; });
  await folyamatban;
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(mentes());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const regi = (await caches.keys()).filter((k) => k.startsWith('osztalyoldal-') && k !== TAR);
    await Promise.all(regi.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

/* A lap a betöltődése után kéri, így a frissítés nem lassítja a megjelenést */
self.addEventListener('message', (e) => {
  if (e.data === 'frissites') e.waitUntil(frissites().catch(() => { /* nincs net – marad az előző mentés */ }));
});

/* ---------- Kiszolgálás ---------- */

/** A kért cím mentett párja („…/index.html” és „…/” ugyanaz a lap) */
const mentett = (url) => caches.match(
  url.origin + url.pathname.replace(/\/index\.html$/, '/'),
  { cacheName: TAR, ignoreVary: true }
);

let netNelkulEddig = 0;

async function kiszolgal(request) {
  const url = new URL(request.url);

  /* Ha az imént nem felelt a hálózat, ne várjunk rá fájlonként újra */
  if (Date.now() < netNelkulEddig) {
    const m = await mentett(url);
    if (m) return m;
  }

  const halozat = fetch(request);
  const valasz = await Promise.race([
    halozat.catch(() => null),
    new Promise((kesz) => { setTimeout(kesz, VARAKOZAS, null); })
  ]);
  if (valasz && (valasz.ok || valasz.type === 'opaqueredirect')) return valasz;
  if (!valasz) netNelkulEddig = Date.now() + NET_NELKUL;

  const m = await mentett(url);
  if (m) return m;
  if (valasz) return valasz;                    // pl. valódi 404

  /* Net nélkül, nem mentett lap: a záró perjel nélküli cím a lapra, minden más a kezdőlapra visz */
  if (request.mode === 'navigate') {
    const perjeles = new URL(`${url.pathname}/`, url);
    if (await mentett(perjeles)) return Response.redirect(perjeles.href);
    if (await mentett(new URL(cim('./')))) return Response.redirect(cim('./'));
  }
  return halozat;                               // nincs mentve: marad a hálózat válasza vagy hibája
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(kiszolgal(e.request));
});
