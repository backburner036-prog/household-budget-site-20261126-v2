// Server statis lokal untuk menguji Rumah Tangga Hemat.
// Menyajikan app/ di http://localhost:8080 (atau --port lain).
// Node 22+, stdlib saja.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const APP_DIR = resolve(join(ROOT, 'app'));

const TIPE: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

let port = 8080;
const argPort = process.argv.indexOf('--port');
if (argPort >= 0 && process.argv[argPort + 1]) {
  port = Number(process.argv[argPort + 1]) || 8080;
}

const server = createServer((req, res) => {
  const jalur = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = normalize(jalur === '/' ? 'index.html' : jalur.replace(/^\//, ''));
  const file = join(APP_DIR, rel);
  if (!file.startsWith(APP_DIR) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('404 tidak ditemukan');
    return;
  }
  res.writeHead(200, {
    'content-type': TIPE[extname(file)] || 'application/octet-stream',
    'cache-control': 'no-store'
  });
  res.end(readFileSync(file));
});

server.listen(port, '127.0.0.1', () => {
  console.log('Rumah Tangga Hemat tersaji di http://127.0.0.1:' + port);
});
