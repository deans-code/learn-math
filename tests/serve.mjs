// Serves dist/ with the same headers Cloudflare will apply, read from dist/_headers,
// so a policy that breaks the app fails the browser tests.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// Only the single "/*" block that this app uses is supported.
const lines = (await readFile(join(dist, '_headers'), 'utf8')).split('\n').map((l) => l.trim()).filter(Boolean);
if (lines[0] !== '/*') throw new Error('serve.mjs expects _headers to hold one /* block');
const headers = Object.fromEntries(
  lines.slice(1).map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]),
);

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  const file = normalize(join(dist, path.endsWith('/') ? `${path}index.html` : path));
  try {
    if (!file.startsWith(normalize(dist + sep)) || path === '/_headers') throw new Error('not served');
    const body = await readFile(file);
    response.writeHead(200, { ...headers, 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, headers);
    response.end('Not found');
  }
}).listen(port, () => console.log(`Serving dist on http://localhost:${port}`));
