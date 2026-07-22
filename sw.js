// 白鳳CCスコア管理アプリ サービスワーカー
// app shell と course.js に登録された画像をprecacheし、オフラインで本体が動くようにする。
// Anthropic API など他オリジンへのfetchは素通しし、キャッシュ/オフライン処理の対象にしない。

const CACHE_NAME = "hakuho-cc-v2";

const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./course.js",
  "./rules.js",
  "./llm.js",
  "./manifest.json",
  "./images/icon-192.png",
  "./images/icon-512.png",
];

// course.js を読み込み、同スコープ上の const COURSE を直接参照できるようにする
try {
  self.importScripts("./course.js");
} catch (e) {
  console.warn("[sw] course.js の読み込みに失敗しました", e);
}

function getHoleImageUrls() {
  try {
    return (typeof COURSE !== "undefined" && COURSE.holes ? COURSE.holes : [])
      .map(function (h) { return h.image; })
      .filter(Boolean)
      .map(function (p) { return "./" + p.replace(/^\.?\//, ""); });
  } catch (e) {
    return [];
  }
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      var urls = APP_SHELL.concat(getHoleImageUrls());
      return Promise.all(
        urls.map(function (url) {
          return cache.add(url).catch(function (err) {
            // 画像はcourse.js記入前は存在しないことがあるため、失敗してもinstall全体は止めない
            console.warn("[sw] precache skip:", url, err && err.message);
          });
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  var url = new URL(req.url);

  // 他オリジン(Anthropic APIなど)やGET以外は素通し。キャッシュ/オフライン処理の対象にしない。
  if (req.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === "navigate") {
          return caches.match("./index.html");
        }
        return caches.match(req);
      });
    })
  );
});
