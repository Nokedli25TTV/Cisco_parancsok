'use strict';

/* Az oldal klasszikus <script> fájljait tölti be Node-ban, böngésző nélkül.
 * A fájlok felső szintű const-jai egy közös vm-környezetbe kerülnek, és a
 * kért nevek onnan olvashatók ki. */

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const GYOKER = path.join(__dirname, '..');

function betolt(fajlok, nevek) {
  const ctx = vm.createContext({ console, Math, Number, String, Array, Object, Set, Map, JSON });
  const kod = fajlok.map((f) => fs.readFileSync(path.join(GYOKER, f), 'utf8')).join('\n;\n');
  vm.runInContext(`${kod}\n;globalThis.__ki = { ${nevek.join(', ')} };`, ctx, { filename: fajlok.join('+') });
  return ctx.__ki;
}

module.exports = { betolt, GYOKER };
