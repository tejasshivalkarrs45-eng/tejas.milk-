
document.addEventListener("DOMContentLoaded", function () {

    const entryType = document.getElementById("entryType");
    const udhariForm = document.getElementById("udhariForm");
    const supplierForm = document.getElementById("supplierForm");
const API_URL = "https://shivalkar-dairy-backend.onrender.com";
const HOME_URL = "/home/home.html";
const INDEX_URL = "/home/dashboard-login.html";

   
    // ===== DASHBOARD SESSION CHECK + MONTHLY + TODAY RECOVERY =====
    async function checkDashboardSession() {
        try {
            const response = await fetch(`${API_URL}/api/dashboard-check`, {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            });

            if (!response.ok) {
                window.location.replace(INDEX_URL);
                return;
            }

            // ===== MONTHLY RECOVERY =====
            try {
                const recoveryResponse = await fetch(
                    `${API_URL}/api/records/recover-current-month`,
                    {
                        method: "POST",
                        credentials: "include",
                        cache: "no-store"
                    }
                );

                const recoveryResult = await recoveryResponse.json();

                if (recoveryResult.success) {
                    console.log("MONTHLY RECOVERY SUCCESS:", recoveryResult);
                } else {
                    console.warn("MONTHLY RECOVERY FAILED:", recoveryResult);
                }

            } catch (recoveryError) {
                console.error("RECOVERY CONNECTION ERROR:", recoveryError);
            }

            // ===== TODAY MORNING / EVENING RECOVERY =====
            try {
                const todayRecoveryResponse = await fetch(
                    `${API_URL}/api/records/recover-today`,
                    {
                        method: "POST",
                        credentials: "include",
                        cache: "no-store"
                    }
                );

                const todayRecoveryResult = await todayRecoveryResponse.json();

                if (todayRecoveryResult.success) {
                    console.log("TODAY RECOVERY SUCCESS:", todayRecoveryResult);
                } else {
                    console.warn("TODAY RECOVERY FAILED:", todayRecoveryResult);
                }

            } catch (todayRecoveryError) {
                console.error("TODAY RECOVERY CONNECTION ERROR:", todayRecoveryError);
            }

        } catch (error) {
            alert("Server से संपर्क नहीं हो पाया।");
            window.location.replace(INDEX_URL);
        }
    }

    checkDashboardSession();




  


    // ===== HOME LINK: EXIT SESSION =====
    document.querySelectorAll('.sidebar a[href="/home/home.html"]').forEach(link => {
        link.addEventListener("click", async function (e) {
            e.preventDefault();

            try {
                await fetch(`${API_URL}/api/dashboard-exit`, {
                    method: "POST",
                    credentials: "same-origin"
                });
            } catch (error) {
                console.error("Session Exit Error:", error);
            }

            window.location.replace(HOME_URL);
        });
    });

    // ===== BROWSER BACK: GO TO HOME =====
    history.pushState({ dashboardPage: true }, "", window.location.href);

    window.addEventListener("popstate", async function () {
        try {
            await fetch(`${API_URL}/api/dashboard-exit`, {
                method: "POST",
                credentials: "same-origin"
            });
        } catch (error) {
            console.error("Session Exit Error:", error);
        }

        window.location.replace(HOME_URL);
    });

    // ===== FORM SHOW / HIDE =====
    if (entryType) {
        entryType.addEventListener("change", function () {

            if (this.value === "udhari") {
                udhariForm.style.display = "block";
                supplierForm.style.display = "none";
            }
            else if (this.value === "supplier") {
                supplierForm.style.display = "block";
                udhariForm.style.display = "none";
            }
            else {
                udhariForm.style.display = "none";
                supplierForm.style.display = "none";
            }
        });
    }

    // ===== SUPPLIER SAVE =====
    const supplierFormTag = document.querySelector("#supplierForm form");

    if (supplierFormTag) {
        supplierFormTag.addEventListener("submit", async function (e) {
            e.preventDefault();

            const inputs = this.querySelectorAll("input");

            const data = {
                name: inputs[0].value,
                date: inputs[1].value,
                morning: inputs[2].value,
                evening: inputs[3].value,
                amount: inputs[4].value,
                mobile: inputs[5].value
            };

            try {
                const res = await fetch(`${API_URL}/api/supplier`, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                });

                if (!res.ok) {
                    throw new Error("Supplier data save nahi hua");
                }

                alert("Supplier Saved ✅");
                this.reset();

            } catch (err) {
                console.error("Supplier Error:", err);
                alert("Supplier save nahi hua. Internet ya server check karein.");
            }
        });
    }

    // ===== UDHARI SAVE =====
    const udhariFormTag = document.querySelector("#udhariForm form");

    if (udhariFormTag) {
        udhariFormTag.addEventListener("submit", async function (e) {
            e.preventDefault();

            const inputs = this.querySelectorAll("input");

            const data = {
                name: inputs[0].value,
                date: inputs[1].value,
                mobile: inputs[2].value,
                morning: inputs[3].value,
                evening: inputs[4].value,
                rate: inputs[5].value
            };

            try {
                const res = await fetch(`${API_URL}/api/record`, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                });

                if (!res.ok) {
                    throw new Error("Udhari data save nahi hua");
                }

                alert("Record Saved ✅");
                this.reset();

            } catch (err) {
                console.error("Udhari Error:", err);
                alert("Udhari save nahi hua. Internet ya server check karein.");
            }
        });
    }

});





    // =====================================
    // SHIVALKAR DAIRY - MONGODB NOTIFICATION SYSTEM
    // =====================================

    const NOTIFICATION_API_URL = "https://shivalkar-dairy-backend.onrender.com";

    const notificationPopup = document.getElementById("notificationPopup");
    const notificationList = document.getElementById("notificationList");
    const closeNotification = document.getElementById("closeNotification");
    const markAllReadBtn = document.getElementById("markAllRead");
    const clearAllNotificationsBtn = document.getElementById("clearAllNotifications");

    const notificationBell = document.querySelectorAll(".notification");

    let dairyNotifications = [];

    // ===== LOAD NOTIFICATIONS FROM MONGODB =====
    async function loadNotifications() {
        try {
            const response = await fetch(
                `${NOTIFICATION_API_URL}/api/dashboard-notifications`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store"
                }
            );

            if (!response.ok) {
                throw new Error("Notifications load failed");
            }

            dairyNotifications = await response.json();

            if (!Array.isArray(dairyNotifications)) {
                dairyNotifications = [];
            }

            renderNotifications();

        } catch (error) {
            console.error("MongoDB Notification Load Error:", error);

            if (notificationList) {
                notificationList.innerHTML = `
                    <div class="notification-empty">
                        <span>⚠️</span>
                        <h3>Notifications Load Failed</h3>
                        <p>Internet या Server कनेक्शन चेक करें।</p>
                    </div>
                `;
            }
        }
    }

    // ===== UPDATE BELL COUNT =====
    function updateNotificationCount() {
        const unreadCount = dairyNotifications.filter(
            notification => !notification.isRead
        ).length;

        notificationBell.forEach(bell => {
            const badge = bell.querySelector("span");

            if (badge) {
                badge.textContent = unreadCount;
                badge.style.display = unreadCount > 0 ? "inline-flex" : "none";
            }
        });
    }

    // ===== RENDER NOTIFICATION LIST =====
    function renderNotifications() {
        if (!notificationList) return;

        notificationList.innerHTML = "";

        if (dairyNotifications.length === 0) {
            notificationList.innerHTML = `
                <div class="notification-empty">
                    <span>🔔</span>
                    <h3>No Notifications</h3>
                    <p>All dairy farm updates will appear here.</p>
                </div>
            `;

            updateNotificationCount();
            return;
        }

        dairyNotifications.forEach(notification => {
            const item = document.createElement("div");

            item.className = "notification-item";

            if (!notification.isRead) {
                item.classList.add("unread");
            }

            if (notification.type === "month-complete") {
                item.classList.add("month-complete");
            }

            const icon = document.createElement("div");
            icon.className = "notification-icon";
            icon.textContent = notification.icon || "🔔";

            const content = document.createElement("div");
            content.className = "notification-content";

            const title = document.createElement("h3");
            title.textContent = notification.title || "Dairy Notification";

            const message = document.createElement("p");
            message.textContent = notification.message || "";

            const time = document.createElement("small");

            time.textContent = notification.createdAt
                ? new Date(notification.createdAt).toLocaleString("en-IN")
                : "";

            content.appendChild(title);
            content.appendChild(message);
            content.appendChild(time);

            const status = document.createElement("span");
            status.className = "notification-status";
            status.textContent = notification.isRead ? "Read" : "Unread";

            item.appendChild(icon);
            item.appendChild(content);
            item.appendChild(status);

            // ===== CLICK TO MARK AS READ =====
            item.addEventListener("click", async function () {
                if (notification.isRead) return;

                try {
                    const response = await fetch(
                        `${NOTIFICATION_API_URL}/api/dashboard-notifications/${notification._id}/read`,
                        {
                            method: "PATCH",
                            credentials: "include"
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Mark notification read failed");
                    }

                    notification.isRead = true;
                    renderNotifications();

                } catch (error) {
                    console.error("Notification Read Error:", error);
                    alert("Notification Read नहीं हो पाया।");
                }
            });

            notificationList.appendChild(item);
        });

        updateNotificationCount();
    }

    // ===== OPEN POPUP =====
    function openNotificationPopup() {
        if (!notificationPopup) return;

        notificationPopup.classList.add("active");
        loadNotifications();
    }

    // ===== CLOSE POPUP =====
    function closeNotificationPopup() {
        if (!notificationPopup) return;

        notificationPopup.classList.remove("active");
    }

    // ===== BELL CLICK =====
    notificationBell.forEach(bell => {
        bell.style.cursor = "pointer";

        bell.addEventListener("click", function () {
            openNotificationPopup();
        });
    });

    // ===== CLOSE BUTTON =====
    if (closeNotification) {
        closeNotification.addEventListener(
            "click",
            closeNotificationPopup
        );
    }

    // ===== CLICK OUTSIDE POPUP =====
    if (notificationPopup) {
        notificationPopup.addEventListener("click", function (e) {
            if (e.target === notificationPopup) {
                closeNotificationPopup();
            }
        });
    }

    // ===== ESC KEY CLOSE =====
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeNotificationPopup();
        }
    });

    // ===== MARK ALL READ =====
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener("click", async function () {
            try {
                const response = await fetch(
                    `${NOTIFICATION_API_URL}/api/dashboard-notifications/read-all`,
                    {
                        method: "PATCH",
                        credentials: "include"
                    }
                );

                if (!response.ok) {
                    throw new Error("Mark all read failed");
                }

                dairyNotifications.forEach(notification => {
                    notification.isRead = true;
                });

                renderNotifications();

            } catch (error) {
                console.error("Mark All Read Error:", error);
                alert("सभी Notifications Read नहीं हुए।");
            }
        });
    }

    // ===== CLEAR ALL NOTIFICATIONS =====
    if (clearAllNotificationsBtn) {
        clearAllNotificationsBtn.addEventListener("click", async function () {
            if (!confirm("क्या आप सभी Notifications हटाना चाहते हैं?")) {
                return;
            }

            try {
                const response = await fetch(
                    `${NOTIFICATION_API_URL}/api/dashboard-notifications`,
                    {
                        method: "DELETE",
                        credentials: "include"
                    }
                );

                if (!response.ok) {
                    throw new Error("Clear notifications failed");
                }

                dairyNotifications = [];
                renderNotifications();

            } catch (error) {
                console.error("Clear Notifications Error:", error);
                alert("Notifications हटाने में समस्या हुई।");
            }
        });
    }

    // ===== INITIALIZE =====
    loadNotifications();







    // =====================================
// MOBILE PUSH NOTIFICATION SETUP
// =====================================

const enablePushBtn = document.getElementById("enablePushNotifications");

const PUSH_PUBLIC_KEY = "BFDti0wxSu-M8Bn2mu52Cw3CU_6ougVkK3dGDiD1oXRUyy55pNFPacsfwyRdHz46N65-lkdsK2oadizJm21hIMQ";
const PUSH_API_URL = "https://shivalkar-dairy-backend.onrender.com";

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map(char => char.charCodeAt(0))
    );
}

if (enablePushBtn) {
    enablePushBtn.addEventListener("click", async function () {
        try {
            if (!("serviceWorker" in navigator)) {
                alert("यह Browser Push Notifications Support नहीं करता।");
                return;
            }

            if (!("PushManager" in window)) {
                alert("Push Notifications उपलब्ध नहीं हैं।");
                return;
            }

            if (!("Notification" in window)) {
                alert("Notification API उपलब्ध नहीं है।");
                return;
            }

            const permission = await Notification.requestPermission();

            if (permission !== "granted") {
                alert("Notification Permission Allow करें।");
                return;
            }

            const registration = await navigator.serviceWorker.register(
                "/dashboard/service-worker.js"
            );

            await navigator.serviceWorker.ready;

            let subscription = await registration.pushManager.getSubscription();

            if (!subscription) {
                subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(PUSH_PUBLIC_KEY)
                });
            }

            const response = await fetch(
                `${PUSH_API_URL}/api/push/subscribe`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        subscription: subscription,
                        deviceName: navigator.userAgent
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Subscription Save Failed");
            }

            enablePushBtn.textContent = "🔔 Notifications Enabled";

            alert("Mobile Push Notifications सफलतापूर्वक चालू हो गए! 🎉");

        } catch (error) {
            console.error("Push Notification Setup Error:", error);
            alert("Push Setup Failed: " + error.message);
        }
    });
}




// =====================================
// TEST MOBILE PUSH NOTIFICATION
// =====================================

const testPushBtn = document.getElementById("testPushNotification");

if (testPushBtn) {
    testPushBtn.addEventListener("click", async function () {
        try {
            const response = await fetch(
                `${PUSH_API_URL}/api/push/test`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            const text = await response.text();
console.log("Push API Response:", response.status, text);
const result = JSON.parse(text);

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Push Test Failed");
            }

            alert("Test Push Notification भेज दी गई! 📲");

        } catch (error) {
            alert("Test Failed: " + error.message);
            console.error(error);
        }
    });
}