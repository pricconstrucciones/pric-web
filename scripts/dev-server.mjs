// Servidor local: archivos estáticos + /api/lead. Uso: node scripts/dev-server.mjs [puerto] [--sin-almacenamiento]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as api from '../functions/api/lead.js';
import { localD1 } from './d1-local.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PORT = Number(process.argv[2]) || 8765;
const env = process.argv.includes('--sin-almacenamiento') ? {} : { LEADS_DB: localD1() };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain' };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === '/api/lead') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
    const handler = req.method === 'POST' ? api.onRequestPost : api.onRequestGet;
    const r = await handler({ request, env });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(await r.text());
  }
  let path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
  if (!path.startsWith(normalize(ROOT)) || /[\\/]\.(git|claude)/.test(path)) { res.writeHead(403); return res.end(); }
  try {
    if ((await stat(path)).isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(308, { Location: url.pathname + '/' + url.search }); return res.end(); }
      path = join(path, 'index.html');
    }
    const body = await readFile(path);
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    res.end(await readFile(join(ROOT, '404.html')));
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
