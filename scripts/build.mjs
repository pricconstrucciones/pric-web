// Genera las páginas estáticas desde src/. Uso: node scripts/build.mjs  (--check: falla si algo quedó desactualizado)
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { SITE } from '../src/data/site.mjs';
import { HOUSES } from '../src/data/products.mjs';
import { RUBROS } from '../src/data/rubros.mjs';
import home from '../src/pages/home.mjs';
import { civilPage, modelPage, comparePage, configuratorPage } from '../src/pages/civil.mjs';
import { empresasPage, rubroPage } from '../src/pages/empresas.mjs';
import urbanizaciones from '../src/pages/urbanizaciones.mjs';
import { privacyPage, notFoundPage } from '../src/pages/legal.mjs';

const ROOT = new URL('../', import.meta.url);
const check = process.argv.includes('--check');
const pages = [
  ['/', home()],
  ['/civil/', civilPage()],
  ['/civil/comparador/', comparePage()],
  ['/civil/configurador/', configuratorPage()],
  ...HOUSES.map((m) => [m.url, modelPage(m)]),
  ['/empresas/', empresasPage()],
  ...RUBROS.map((r) => [`/empresas/${r.slug}/`, rubroPage(r)]),
  ['/urbanizaciones/', urbanizaciones()],
  ['/privacidad/', privacyPage()],
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([p]) => `  <url>\n    <loc>${SITE.url}${p}</loc>\n    <lastmod>${SITE.lastmod}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
const files = [...pages.map(([p, html]) => [`.${p}index.html`, html]), ['./404.html', notFoundPage()], ['./sitemap.xml', sitemap]];

let stale = 0;
for (const [path, content] of files) {
  const url = new URL(path, ROOT);
  const old = existsSync(url) ? readFileSync(url, 'utf8').replace(/\r\n/g, '\n') : null;
  if (old === content) continue;
  stale++;
  if (check) { console.error('desactualizado:', path); continue; }
  mkdirSync(new URL('.', url), { recursive: true });
  writeFileSync(url, content);
}
console.log(`${files.length} archivos, ${stale} ${check ? 'desactualizados' : 'escritos'}`);
if (check && stale) process.exit(1);
