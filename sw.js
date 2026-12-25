// 老杨练牌 (50/100) Auto-Updating PWA Service Worker
// Network-First (with HTTP ETag/Last-Modified revalidation) for HTML/JS/CSS so ANY code update
// automatically arrives on next App open without needing manual reinstalls, while keeping 100% offline support!

const CACHE_NAME = 'macauedge-offline-v36';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './version.json',
  './css/styles.css',
  './js/app.js',
  './js/engine/cards.js',
  './js/engine/evaluator.js',
  './js/engine/rangeAnalyzer.js',
  './js/engine/solver.js',
  './js/engine/riverSim.js',
  './js/data/riverScenarios.js',
  './js/data/bbPreflopSpots.js',
  './js/data/bbPostflopBoards.js',
  './js/data/bbPostflopBoards1.js',
  './js/data/bbPostflopBoards2.js',
  './js/data/boardTaxonomy.js',
  './js/data/short50bbContexts.js',
  './js/data/extraTurnRunouts.js',
  './js/data/handThresholds.js',
  './js/data/boardMasterclasses.js',
  './js/data/boardMasterclassesBatch2.js',
  './js/data/boardMasterclassesBatch3.js',
  './js/data/boardMasterclassesBatch4.js',
  './js/data/boardMasterclassesV2.js',
  './js/ui/components.js',
  './js/ui/boardStudyView.js',
  './js/ui/bbDefenseView.js',
  './js/ui/riverLabView.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'no-cache' }))
            .then((res) => {
              if (res && res.ok) return cache.put(url, res);
            })
            .catch(() => {})
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-First with fast timeout fallback to CacheStorage
async function networkFirst(request, timeoutMs = 4000) {
  const cache = await caches.open(CACHE_NAME);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // 'no-cache' ensures the browser always revalidates against the server (ETag/Last-Modified)
    // so any updated JS/CSS/HTML is immediately fetched!
    const networkRes = await fetch(new Request(request, { cache: 'no-cache' }), {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (networkRes && networkRes.ok) {
      cache.put(request, networkRes.clone()).catch(() => {});
      return networkRes;
    }
    const cached = await cache.match(request, { ignoreSearch: true });
    return cached || networkRes;
  } catch {
    clearTimeout(timer);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
    }
    throw new Error('Offline and not cached');
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Icons: Cache-First + silent background update
  if (url.pathname.includes('/icons/')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        const bgFetch = fetch(request)
          .then((res) => {
            if (res && res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => null);
        return cached || (await bgFetch);
      })
    );
    return;
  }

  // HTML, JS, CSS, Manifest: Network-First so updates are ALWAYS automatic!
  event.respondWith(networkFirst(request, 4000));
});

// Allow the app UI to trigger an explicit full cache refresh ("立即检查更新")
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'FORCE_SYNC') return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      let okCount = 0;
      await Promise.allSettled(
        CORE_ASSETS.map(async (url) => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 6000);
          try {
            const res = await fetch(new Request(url, { cache: 'reload' }), { signal: controller.signal });
            if (res && res.ok) {
              await cache.put(url, res);
              okCount++;
            }
          } finally {
            clearTimeout(timer);
          }
        })
      );
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        client.postMessage({ type: 'SYNC_DONE', okCount, total: CORE_ASSETS.length });
      }
    })()
  );
});
