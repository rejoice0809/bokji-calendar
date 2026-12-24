// dist를 http://localhost:4173 에서 보여 준다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize } from 'node:path';
const dist = new URL('../dist', import.meta.url).pathname;
const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url!, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(dist + p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }).end(b); }
  catch { r.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(dist + '/404.html')); }
}).listen(4173, () => console.log('http://localhost:4173'));
