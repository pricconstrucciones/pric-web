// Consistencia del sitio generado: enlaces, metadatos, datos estructurados, precios y sitemap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HOUSES, SUMS, usd, perM2 } from '../src/data/products.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL('.' + p, root), 'utf8');
const paths = [...read('/sitemap.xml').matchAll(/<loc>https:\/\/prichouse\.com(.*?)<\/loc>/g)].map((m) => m[1]);
const pages = [...paths.map((p) => [p, read(p + 'index.html')]), ['/404.html', read('/404.html')]];
const fileFor = (u) => { const f = new URL('.' + decodeURIComponent(u), root); return existsSync(f) && statSync(f).isDirectory() ? new URL('index.html', f) : f; };

test('el HTML publicado coincide con src/', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('scripts/build.mjs', root)), '--check'], { stdio: 'pipe' });
});
test('precios comerciales vigentes', () => {
  assert.deepEqual(HOUSES.map((m) => m.price), [25100, 27600, 28900, 31500, 45800, 49700, 51300, 55300]);
  assert.deepEqual(HOUSES.map(perM2), [678, 746, 781, 851, 619, 672, 693, 747]);
  assert.equal(SUMS.length, 8);
});
test('ningún modelo de 74 m² usa imágenes de 37 m²', () => {
  for (const m of [...HOUSES, ...SUMS].filter((m) => m.surface === 74)) assert.equal(m.images.length, 0, m.id);
});
test('toda configuración sin render propio muestra una imagen de referencia rotulada', () => {
  for (const m of [...HOUSES, ...SUMS].filter((m) => !m.images.length)) {
    assert.ok(m.ref && existsSync(new URL('.' + m.ref.src, root)), m.id);
    assert.match(m.ref.caption, /[Rr]eferencia/, m.id);
  }
});
test('enlaces, anclas y recursos internos existen', () => {
  const broken = [];
  for (const [page, html] of pages) {
    for (const [, url] of html.matchAll(/(?:href|src|data-zoom)="(\/[^"]*)"/g)) {
      const [path, hash] = url.split('#');
      const clean = path.split('?')[0];
      if (!existsSync(fileFor(clean))) broken.push(`${page} → ${url}`);
      else if (hash && !readFileSync(fileFor(clean), 'utf8').includes(`id="${hash}"`)) broken.push(`${page} → ancla ${url}`);
    }
    for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) for (const s of set.split(', ')) if (!existsSync(fileFor(s.split(' ')[0]))) broken.push(`${page} → ${s}`);
    for (const [, hash] of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${hash}"`)) broken.push(`${page} → #${hash}`);
  }
  assert.deepEqual(broken, []);
});
test('metadatos únicos, un H1, canonical e ids sin repetir', () => {
  const titles = new Set(), descs = new Set();
  for (const [page, html] of pages.filter(([p]) => p !== '/404.html')) {
    const title = html.match(/<title>(.*?)<\/title>/)[1], desc = html.match(/name="description" content="(.*?)"/)[1];
    assert.ok(!titles.has(title), 'título repetido ' + page); titles.add(title);
    assert.ok(!descs.has(desc), 'descripción repetida ' + page); descs.add(desc);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'h1 en ' + page);
    assert.ok(html.includes(`<link rel="canonical" href="https://prichouse.com${page}" />`), 'canonical ' + page);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], 'ids repetidos en ' + page);
    assert.ok(!/<img(?![^>]*\salt=)/.test(html), 'imagen sin alt en ' + page);
  }
});
test('datos estructurados válidos y coherentes con los precios visibles', () => {
  for (const [page, html] of pages) {
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
      const walk = (n) => {
        if (!n || typeof n !== 'object') return;
        if (n['@type'] === 'Product') assert.ok(html.includes(usd(n.offers.price)), `${page}: ${n.name} sin precio visible`);
        Object.values(n).forEach(walk);
      };
      walk(JSON.parse(json));
    }
  }
});
test('sin claves privadas ni datos ficticios visibles', () => {
  for (const [page, html] of pages) assert.ok(!/re_[A-Za-z0-9]{20,}|\[A completar\]|Lorem ipsum|undefined|NaN|\[object/.test(html.replace(/<script[^>]*src=[^>]*>/g, '')), page);
});
