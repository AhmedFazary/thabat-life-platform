/* مَسار — Service Worker
 * بيخزّن هيكل التطبيق عشان يفتح بسرعة وبدون نت، ورقم النسخة بيتغير مع كل build
 * (بيتكتب من vite.config.js وقت البناء) عشان التحديث يوصل للمستخدم فورًا.
 */
const CACHE_NAME = 'masar-shell-__BUILD_VERSION__';
const SHELL = [
  '/',
  '/index.html',
  '/fonts/cairo-arabic.woff2',
  '/brand/google-g.png',
  '/favicon.ico',
  '/favicon.svg',
  '/favicon-en.svg',
  '/apple-touch-icon.png',
  '/site.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        SHELL.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {
            /* ملف مش موجود؟ مش مشكلة، منكمل */
          })
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

function isFirebaseOrExternal(url) {
  const u = new URL(url);
  return u.origin !== self.location.origin;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // المشاركة من الموبايل: POST /share → نحولها لصفحة التطبيق بالنص
  if (request.method === 'POST' && new URL(request.url).pathname === '/share') {
    event.respondWith(
      (async () => {
        let text = '';
        try {
          const form = await request.formData();
          text = [form.get('title'), form.get('text'), form.get('url')].filter(Boolean).join('\n');
        } catch {
          text = await request.text().catch(() => '');
        }
        return Response.redirect(`/?share=${encodeURIComponent(text)}`, 303);
      })()
    );
    return;
  }

  if (request.method !== 'GET') return;
  if (isFirebaseOrExternal(request.url)) return; // بيانات فايربيز/جوجل مش بتتخزن هنا

  // صفحات: نجرب الشبكة الأول، ولو مفيش نت نرجع النسخة المحفوظة
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request);
          const cache = await caches.open(CACHE_NAME);
          cache.put('/index.html', fresh.clone());
          return fresh;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
        }
      })()
    );
    return;
  }

  // ملفات ثابتة: من الكاش فورًا مع تحديث في الخلفية
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const assetPath = new URL(request.url).pathname;
    // The fingerprinted build assets and these vendored files are identical across request headers.
    const staticBytes = /^\/assets\/[^/]+-[\w-]+\.(?:css|js)$/.test(assetPath) ||
      assetPath === '/fonts/cairo-arabic.woff2' || assetPath === '/brand/google-g.png';
    const cached = await cache.match(request, staticBytes ? { ignoreVary: true } : undefined);
      const network = fetch(request)
        .then((res) => {
          if (res && res.ok) cache.put(request, res.clone());
          return res;
        })
        .catch(() => null);
      return cached || (await network) || Response.error();
    })()
  );
});
