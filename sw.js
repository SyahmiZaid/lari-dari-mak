const version = 'ldm-v2-1';
const files = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'css/progress.css',
  ...[
    'main',
    'ui',
    'install',
    'sound',
    'state',
    'utils',
    'world',
    'words',
    'config',
    'viewport',
    'update',
    'controls',
    'input',
    'leaderboard',
    'supabase-config',
    'render',
    'challenge',
    'panels',
    'progress',
    'draw/background',
    'draw/characters',
    'draw/districts',
    'draw/helpers',
    'draw/items',
    'draw/overlay',
    'draw/street',
  ].map((name) => 'js/' + name + '.js'),
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/chase.mp3',
  ...[0, 1, 2, 3, 4].map((i) => 'assets/mak-' + i + '.mp3'),
];
const urls = new Set(files.map((f) => new URL(f, self.registration.scope).href));
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(version).then((cache) => cache.addAll(files)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('ldm-v') && k !== version).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !urls.has(req.url)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const cached = await cache.match(req.url);
      if (cached && req.headers.has('range')) {
        const parts = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range'));
        if (!parts) return fetch(req);
        const bytes = await cached.arrayBuffer();
        const first = Number(parts[1]),
          last = Math.min(Number(parts[2] || bytes.byteLength - 1), bytes.byteLength - 1);
        if (first > last) return new Response(null, { status: 416 });
        return new Response(bytes.slice(first, last + 1), {
          status: 206,
          headers: {
            'Content-Type': cached.headers.get('Content-Type'),
            'Content-Range': 'bytes ' + first + '-' + last + '/' + bytes.byteLength,
            'Content-Length': String(last - first + 1),
            'Accept-Ranges': 'bytes',
          },
        });
      }
      if (cached && req.destination === 'audio') return cached;
      try {
        const res = await fetch(req);
        if (res.ok && res.status === 200) await cache.put(req.url, res.clone());
        return res;
      } catch {
        return cached || Response.error();
      }
    })(),
  );
});
