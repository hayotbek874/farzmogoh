import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { files } from './site.mjs';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const types = {
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.wasm': 'application/wasm',
  '.traineddata': 'application/octet-stream',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};
// Brauzerga faqat saytning o‘z fayllarini beramiz.
const routes = new Map([['/', 'index.html'], ...files.map(file=>['/'+file,file])]);

const server = createServer(async (req, res) => {
  const file = routes.get(req.url.split('?')[0]);
  if (!file || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(file ? 405 : 404).end();
    return;
  }
  try {
    const bytes = await readFile(new URL(file, root));
    res.writeHead(200, {
      'Content-Type': types[extname(file)],
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    res.writeHead(404).end();
  }
});

const port = Number(process.env.PORT || 5173);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error('PORT 0 va 65535 orasidagi butun son bo‘lishi kerak.');
  process.exit(1);
}
server.on('error', error => {
  console.error('FarmOgoh serveri ishga tushmadi.', error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`FarmOgoh · http://127.0.0.1:${server.address().port}/`);
});
