/* 危険予知 タブレット PWA サービスワーカー（Vベルトと同じ方式）
   ・アプリ本体(同一オリジンのGET)はネット優先→失敗時キャッシュ（電波なしでも開ける）
   ・GAS(別オリジン)への通信には介入しない
   ・新しい版は待機させ、画面の「更新する」で切り替える
   ★リリースごとに CACHE の番号を上げる（index.html の APPVER と合わせる） */
const CACHE = 'kyt-web-1.0';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/desktop/') >= 0) return;     // PCアプリの更新情報はキャッシュしない
  e.respondWith(
    fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
  );
});
