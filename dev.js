// Локальный запуск: REDIS_URL=redis://localhost:6379 node dev.js
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import server from './api/ws.js';
const api = server.listeners('request')[0], T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
server.removeAllListeners('request');
server.on('request', async (q, a) => {
  const p = new URL(q.url, 'http://x').pathname;
  if (p === '/api/ws') return api(q, a);
  try { const f = join('public', normalize(p === '/' ? '/index.html' : p)); const b = await readFile(f); a.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); a.end(b); } catch { a.writeHead(404); a.end(); }
});
server.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
