import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import './build.mjs';

const root = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const host = process.env.GENESIS_HOST || '127.0.0.1';
const port = Number(process.env.GENESIS_PORT || '4173');

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const path = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!path.startsWith(root + sep) || !Object.hasOwn(mime, extname(path))) {
      response.writeHead(404).end();
      return;
    }
    const file = await readFile(path);
    response.writeHead(200, { 'Content-Type': mime[extname(path)] + '; charset=utf-8' });
    response.end(file);
  } catch {
    response.writeHead(404).end();
  }
}).on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
}).listen(port, host, () => console.log('Genesis Study · http://' + host + ':' + port));
