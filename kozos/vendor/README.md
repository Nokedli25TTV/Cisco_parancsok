# Külső könyvtárak saját másolata

Ami itt van, az **nem saját kód**, hanem egy rögzített verziójú, változatlan másolat. Azért van
a repóban, és nem CDN-ről töltődik, mert így:

* a lapon csak az a kód fut, amit a repóban látunk (egy feltört CDN vagy csomagverzió nem tud
  belenyúlni a belépett felhasználók munkamenetébe);
* a belépős részek könyvtára akkor is betöltődik, ha a CDN nem érhető el (iskolai szűrő, offline
  ZIP, később PWA).

| Fájl | Csomag | Verzió | Forrás | SHA-384 |
|---|---|---|---|---|
| `supabase-js-2.120.0.js` | `@supabase/supabase-js` (UMD build, a függőségeit tartalmazza) | 2.120.0 | npm: `dist/umd/supabase.js` | `e76aabaf8836a2d23a0cedc663d69592b32fa5c210999b14157ccc1774aa57fc7b7160f17dd5e634168d8f5962a35315` |

Licenc: MIT, lásd `supabase-js-LICENSE.txt`.

## Frissítés

1. `npm pack @supabase/supabase-js@<új verzió>` egy üres mappában, kicsomagolás.
2. A `package/dist/umd/supabase.js` bemásolása ide `supabase-js-<új verzió>.js` néven.
3. A régi fájl törlése, és a hivatkozások átírása: `belepes/index.html`, `naptar/index.html`,
   `orarend/index.html`, `osztaly/osztaly.js` (ez utóbbi csak belépett tagnak tölti be).
4. A fenti táblázat frissítése (verzió, `sha384sum` kimenete), és bejegyzés a `CHANGELOG.md`-be.
5. Belépés, naptár és órarend kipróbálása élesben, mielőtt a `main`-re kerül.
