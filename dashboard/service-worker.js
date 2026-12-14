
self.addEventListener("push", function (event) {
    let data = {};

    if (event.data) {
        data = event.data.json();
    }

    const title = data.title || "Shivalkar Natural Dairy Farm";

    const options = {
        body: data.message || "Dairy Dashboard में नया अपडेट है।",
        icon: data.icon || "/dashboard/cow.png",
        badge: "/dashboard/cow.png",
        vibrate: [200, 100, 200],
        data: {
            url: "/dashboard/dash.html"
        }
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

self.addEventListener("notificationclick", function (event) {
    event.notification.close();

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(function (clientList) {
            for (const client of clientList) {
                if ("focus" in client) {
                    client.navigate("/dashboard/dash.html");
                    return client.focus();
                }
            }

            if (clients.openWindow) {
                return clients.openWindow("/dashboard/dash.html");
            }
        })
    );
});
