/// <reference types="vite/client" />

interface PrecacheEntry {
  url: string;
  revision?: string | null;
}

interface SWWindowClient {
  url: string;
  postMessage: (message: unknown) => void;
}

interface SWScope {
  __WB_MANIFEST?: Array<PrecacheEntry | string>;
  location: Location;
  skipWaiting: () => Promise<void>;
  clients: {
    claim: () => Promise<void>;
    matchAll: (options?: { type?: string }) => Promise<SWWindowClient[]>;
  };
  addEventListener: (type: string, listener: (event: any) => void) => void;
}

const sw = self as unknown as SWScope;

const SHELL_CACHE = 'baksos-zc-shell-v2';
const API_CACHE = 'baksos-zc-api-v2';
const ASSET_CACHE = 'baksos-zc-assets-v2';

const CORE_OFFLINE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/apple-touch-icon.png',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/photos/site_1.jpg',
  '/photos/site_3.jpg',
  '/photos/site_4.jpg',
  '/photos/site_5.jpg',
  '/photos/site_7.jpg',
  '/photos/drive_aug31_0.jpg',
  '/photos/drive_sep11_0.jpg',
  '/photos/drive_oct23_0.jpg',
  '/photos/drive_oct23_1.jpg',
];

function getManifestUrls(): string[] {
  const rawManifest = (self as unknown as { __WB_MANIFEST?: Array<PrecacheEntry | string> })
    .__WB_MANIFEST;
  const manifest = Array.isArray(rawManifest) ? rawManifest : [];
  const urls = manifest
    .map((entry) => (typeof entry === 'string' ? entry : entry.url))
    .map((u) => (u.startsWith('/') ? u : `/${u}`));
  return Array.from(new Set([...CORE_OFFLINE_URLS, ...urls]));
}

async function warmAllOfflineAssets(): Promise<void> {
  const shellCache = await caches.open(SHELL_CACHE);
  const urls = getManifestUrls();
  await Promise.allSettled(
    urls.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) {
          await shellCache.put(url, res.clone());
        }
      } catch {
        // Ignore single URL failures while warming cache
      }
    })
  );

  // Warm API JSON snapshot as well
  try {
    const apiCache = await caches.open(API_CACHE);
    const apiRes = await fetch('/api/sync-keuangan');
    if (apiRes.ok) {
      await apiCache.put('/api/sync-keuangan', apiRes.clone());
    }
  } catch {
    // Ignore when offline
  }
}

async function fetchWithTimeout(request: Request, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function handleNavigationRequest(request: Request): Promise<Response> {
  const shellCache = await caches.open(SHELL_CACHE);
  try {
    const networkRes = await fetchWithTimeout(request, 3500);
    if (networkRes && networkRes.ok) {
      await shellCache.put('/', networkRes.clone());
      return networkRes;
    }
  } catch {
    // Fall back to cached shell when offline or timed out
  }

  const cachedHome =
    (await shellCache.match('/')) ||
    (await shellCache.match('/index.html')) ||
    (await caches.match(request));

  if (cachedHome) {
    return cachedHome;
  }

  return new Response(
    '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Baksos Kemas Zona C — Offline</title></head><body style="font-family:sans-serif;padding:24px;text-align:center;"><h2>Aplikasi sedang offline</h2><p>Buka aplikasi saat terhubung internet sekali saja untuk menyimpan seluruh data offline.</p></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

async function handleApiRequest(request: Request): Promise<Response> {
  const apiCache = await caches.open(API_CACHE);
  const cacheKey = new URL(request.url).pathname;

  try {
    const networkRes = await fetchWithTimeout(request, 4500);
    if (networkRes && networkRes.ok) {
      await apiCache.put(cacheKey, networkRes.clone());
      return networkRes;
    }
  } catch {
    // Offline: serve last cached API response
  }

  const cached = await apiCache.match(cacheKey);
  if (cached) {
    return cached;
  }

  return new Response(
    JSON.stringify({ error: 'Offline: menggunakan data buku kas tersimpan di perangkat.' }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}

async function handleAssetRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const shellCache = await caches.open(SHELL_CACHE);
  const assetCache = await caches.open(ASSET_CACHE);

  const precached = (await shellCache.match(url.pathname)) || (await shellCache.match(request));
  if (precached) {
    return precached;
  }

  const cachedAsset = await assetCache.match(request);
  if (cachedAsset) {
    // Background refresh for non-immutable assets
    fetch(request)
      .then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          assetCache.put(request, res.clone());
        }
      })
      .catch(() => {});
    return cachedAsset;
  }

  try {
    const networkRes = await fetch(request);
    if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
      await assetCache.put(request, networkRes.clone());
    }
    return networkRes;
  } catch {
    return new Response('', { status: 504, statusText: 'Offline Asset Unavailable' });
  }
}

sw.addEventListener('install', (event: any) => {
  event.waitUntil(
    (async () => {
      await warmAllOfflineAssets();
      await sw.skipWaiting();
    })()
  );
});

sw.addEventListener('activate', (event: any) => {
  const validCaches = new Set([SHELL_CACHE, API_CACHE, ASSET_CACHE]);
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => !validCaches.has(k)).map((k) => caches.delete(k))
      );
      await sw.clients.claim();
      const clients = await sw.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        client.postMessage({ type: 'OFFLINE_READY' });
      }
    })()
  );
});

sw.addEventListener('message', (event: any) => {
  if (event.data?.type === 'SKIP_WAITING') {
    sw.skipWaiting();
  }
  if (event.data?.type === 'WARM_OFFLINE_CACHE') {
    event.waitUntil(
      (async () => {
        await warmAllOfflineAssets();
        const clients = await sw.clients.matchAll({ type: 'window' });
        for (const client of clients) {
          client.postMessage({ type: 'OFFLINE_READY' });
        }
      })()
    );
  }
});

sw.addEventListener('fetch', (event: any) => {
  const request = event.request as Request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin === sw.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigationRequest(request));
    return;
  }

  const isSameOrigin = url.origin === sw.location.origin;
  const isGoogleFonts =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  if (isSameOrigin || isGoogleFonts) {
    event.respondWith(handleAssetRequest(request));
  }
});
