// Run with node serve.mjs. Only serve game assets on this computer.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  png: 'image/png',
  mp3: 'audio/mpeg',
  webmanifest: 'application/manifest+json',
};
const port = Number(process.argv[2] || 3000);
createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  try {
    if (
      !/^(index\.html|manifest\.webmanifest|sw\.js|(?:js\/(?:draw\/)?|css\/|assets\/)[\w-]+\.(?:js|css|png|mp3))$/.test(
        file,
      )
    )
      throw Error();
    const data = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-cache' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
