// Serves build/client the way the host does: clean URLs, compression, and 404.html with status 404.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { createGzip } from 'node:zlib';

const root = join(import.meta.dirname, '..', 'build', 'client');
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

function findFile(pathname) {
  const target = normalize(join(root, pathname));
  if (target !== root && !target.startsWith(root + sep)) return null;
  return [target, join(target, 'index.html')].find((file) => existsSync(file) && statSync(file).isFile()) ?? null;
}

createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const found = findFile(pathname);
  const file = found ?? join(root, '404.html');
  const headers = { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' };
  const gzip = !['.mp4', '.png', '.webp', '.woff2'].includes(extname(file)) && /\bgzip\b/.test(request.headers['accept-encoding'] ?? '');
  if (gzip) headers['Content-Encoding'] = 'gzip';
  response.writeHead(found ? 200 : 404, headers);
  const body = createReadStream(file);
  (gzip ? body.pipe(createGzip()) : body).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
