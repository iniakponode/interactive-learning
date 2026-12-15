/**
 * Offline-First Progressive Web App Service Worker
 * Interactive Computer Science Learning Portal (GitHub Pages)
 *
 * - Precaches core portal shell for instant offline launches
 * - Caches course assets (HTML, JS, CSS, JSON, SQL WASM) via Stale-While-Revalidate
 * - Caches Pyodide WASM & Google Fonts (Cache-First) for offline Python practice
 * - Bypasses Firebase Auth / Firestore APIs so online authentication & 1-device lock stay live
 */
const SHELL_CACHE = "cs-portal-shell-v10";
const RUNTIME_CACHE = "cs-portal-runtime-v1";

const CORE_SHELL_URLS = [
  "./",
  "./index.html",
  "./instructor.html",
  "./auth-gate.js",
  "./firebase-config.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
];

const COURSE_ASSETS = {
  "python-prog": [
    "./python-prog/",
    "./python-prog/assets/index-DKqWw7Js.js",
    "./python-prog/assets/index-BsXZ_3sR.css",
    "./python-prog/index.html"
  ],
  "stat-comp": [
    "./stat-comp/",
    "./stat-comp/assets/index-B1K7XZUA.js",
    "./stat-comp/assets/index-QbcN35eA.css",
    "./stat-comp/index.html"
  ],
  "csc817": [
    "./csc817/",
    "./csc817/assets/index-DM45qqmc.js",
    "./csc817/assets/index-BDKqV1zx.css",
    "./csc817/index.html",
    "./csc817/sql-wasm.wasm"
  ],
  "csc723": [
    "./csc723/",
    "./csc723/assets/index-SY-dVIYb.js",
    "./csc723/assets/index-CImIWlHM.css",
    "./csc723/index.html"
  ],
  "discrete-math": [
    "./discrete-math/",
    "./discrete-math/assets/index-D_VSB9br.js",
    "./discrete-math/assets/index-DX55hnUe.css",
    "./discrete-math/index.html"
  ],
  "ml": [
    "./ml/",
    "./ml/assets/index-BFZ8Mr6K.js",
    "./ml/assets/index-CMgTrP-c.css",
    "./ml/index.html"
  ],
  "nlp": [
    "./nlp/",
    "./lesson-animation.js",
    "./nlp/app.js",
    "./nlp/components/assessment_access.js",
    "./nlp/components/concept_diagrams.js",
    "./nlp/components/beginner_python_notes.js",
    "./nlp/components/nlp_animations.js",
    "./nlp/components/nlp_lab_assessments.js",
    "./nlp/components/nlp_lesson_notes.js",
    "./nlp/components/nlp_quizzes.js",
    "./nlp/components/pyodide_bridge.js",
    "./nlp/components/python_explanations.js",
    "./nlp/components/python_runner.js",
    "./nlp/components/visualizers_advanced.js",
    "./nlp/components/visualizers_advanced_ext.js",
    "./nlp/components/visualizers_basic.js",
    "./nlp/components/visualizers_beginner_ext.js",
    "./nlp/components/visualizers_intermediate_ext.js",
    "./nlp/data/nlp_app_bundle.zip",
    "./nlp/data/topics-bundle.json",
    "./nlp/index.html",
    "./nlp/regex-primer.html",
    "./nlp/regex-primer.js",
    "./nlp/styles.css"
  ],
  "cpp": [
    "./cpp/",
    "./cpp/assets/index-DBH10z9X.js",
    "./cpp/assets/index-BLjTFRdR.css",
    "./cpp/index.html"
  ],
  "env-ai": [
    "./env-ai/",
    "./env-ai/assets/index-CJsmIBUq.css",
    "./env-ai/assets/index-BPiF7bCZ.js",
    "./env-ai/index.html"
  ]
};

const BYPASS_HOSTS = [
  "identitytoolkit.googleapis.com",
  "securetoken.googleapis.com",
  "firestore.googleapis.com",
  "firebaseinstallations.googleapis.com",
  "www.googleapis.com",
];

const CACHEABLE_CDN_HOSTS = [
  "cdn.jsdelivr.net",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      await Promise.allSettled(
        CORE_SHELL_URLS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => {})
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // 1. Never intercept Firebase Auth / Firestore live API calls
  if (BYPASS_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith("." + h))) {
    return;
  }

  // 2. Cache-First for Pyodide WASM & Google Fonts (large immutable CDN assets)
  if (CACHEABLE_CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const fresh = await fetch(req);
        if (fresh && (fresh.ok || fresh.type === "opaque")) {
          cache.put(req, fresh.clone()).catch(() => {});
        }
        return fresh;
      })
    );
    return;
  }

  // Ignore other third-party hosts (e.g., gstatic Firebase SDK stays browser-cached)
  if (url.origin !== self.location.origin) return;

  // 3. Same-origin HTML navigations: Network-First with offline Cache fallback
  if (req.mode === "navigate") {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            cache.put(req, fresh.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          const exact = await cache.match(req, { ignoreSearch: true });
          if (exact) return exact;
          // Try directory index.html fallback (e.g. /csc723/ -> /csc723/index.html)
          if (url.pathname.endsWith("/")) {
            const idxMatch = await cache.match(url.href + "index.html", { ignoreSearch: true });
            if (idxMatch) return idxMatch;
          }
          const portalFallback = await cache.match("./index.html");
          if (portalFallback) return portalFallback;
          return new Response(
            "<h1>Offline</h1><p>Open this course once while online (or tap Save Offline) to study without internet.</p>",
            { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        }
      })
    );
    return;
  }

  // 4. Same-origin static assets (JS, CSS, JSON, WASM, icons): Stale-While-Revalidate
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const networkPromise = fetch(req)
        .then((fresh) => {
          if (fresh && fresh.ok) {
            cache.put(req, fresh.clone()).catch(() => {});
          }
          return fresh;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }
      const fresh = await networkPromise;
      return fresh || new Response("", { status: 504 });
    })
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "CACHE_COURSE") {
    const courseId = data.courseId;
    const urls =
      courseId === "all"
        ? [...CORE_SHELL_URLS, ...Object.values(COURSE_ASSETS).flat()]
        : [...CORE_SHELL_URLS, ...(COURSE_ASSETS[courseId] || [])];

    event.waitUntil(
      caches.open(SHELL_CACHE).then(async (cache) => {
        let cachedCount = 0;
        for (const u of urls) {
          try {
            const res = await fetch(u, { cache: "no-cache" });
            if (res && res.ok) {
              await cache.put(u, res);
              cachedCount++;
            }
          } catch {
            // continue caching remaining files
          }
        }
        if (event.source) {
          event.source.postMessage({
            type: "CACHE_COURSE_DONE",
            courseId,
            cachedCount,
            totalCount: urls.length,
          });
        }
      })
    );
  } else if (data.type === "CHECK_COURSE_CACHED") {
    const courseId = data.courseId;
    const targets = COURSE_ASSETS[courseId] || CORE_SHELL_URLS;
    event.waitUntil(
      caches.open(SHELL_CACHE).then(async (cache) => {
        let found = 0;
        for (const u of targets) {
          if (await cache.match(u, { ignoreSearch: true })) found++;
        }
        if (event.source) {
          event.source.postMessage({
            type: "COURSE_CACHE_STATUS",
            courseId,
            cached: found >= targets.length,
            cachedCount: found,
            totalCount: targets.length,
          });
        }
      })
    );
  }
});
