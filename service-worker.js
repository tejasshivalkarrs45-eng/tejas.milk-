
const CACHE_NAME = "shivalkar-dairy-v2";

const APP_FILES = [
    "/index/index.html",
    "/index/login.css",
    "/app-icon.png"
];

// Install
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(APP_FILES);
        })
    );

    self.skipWaiting();
});

// Activate
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        })
    );

    self.clients.claim();
});

// Fetch
self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);

    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin ||
        url.pathname.startsWith("/api/")
    ) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, copy);
                    });
                }

                return response;
            })
            .catch(async () => {
                const cached = await caches.match(request);

                if (cached) {
                    return cached;
                }

                if (request.mode === "navigate") {
                    return caches.match("/index/index.html");
                }

                return Response.error();
            })
    );
});

// PUSH NOTIFICATION
self.addEventListener("push", (event) => {
    let data = {};

    if (event.data) {
        data = event.data.json();
    }

    const options = {
        body: data.message || "Dairy Dashboard में नया अपडेट है।",
        icon: data.icon || "/dashboard/cow.png",
        badge: "/app-icon.png"
    };

    event.waitUntil(
        self.registration.showNotification(
            data.title || "Shivalkar Natural Dairy Farm",
            options
        )
    );
});
