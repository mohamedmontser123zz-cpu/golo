// خدمة جولو في الخلفية: بتخلي الموبايل يعامل جولو كتطبيق،
// وبتحفظ نسخة من الصفحة عشان تفتح حتى لو النت ضعيف.
// غيّر رقم النسخة لما تعدّل الملفات عشان الموبايل ياخد الجديد.
const CACHE = 'golo-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

// ملفات جولو: نجيب الأحدث من النت، ولو مفيش نت نستخدم المحفوظ.
// أي حاجة تانية (Gemini، الخطوط...) بتعدي عادي من غير ما نلمسها.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
