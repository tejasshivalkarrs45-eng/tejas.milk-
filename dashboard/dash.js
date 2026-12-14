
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
    // SHIVALKAR DAIRY - NOTIFICATION SYSTEM
    // =====================================

    const notificationPopup = document.getElementById("notificationPopup");
    const notificationList = document.getElementById("notificationList");
    const closeNotification = document.getElementById("closeNotification");
    const markAllReadBtn = document.getElementById("markAllRead");
    const clearAllNotificationsBtn = document.getElementById("clearAllNotifications");

    const notificationBell = document.querySelectorAll(".notification");

    const NOTIFICATION_STORAGE_KEY = "shivalkar_dairy_notifications";

    let dairyNotifications = [];

    // ===== LOAD SAVED NOTIFICATIONS =====
    function loadNotifications() {
        try {
            const savedNotifications = localStorage.getItem(NOTIFICATION_STORAGE_KEY);

            dairyNotifications = savedNotifications
                ? JSON.parse(savedNotifications)
                : [];

            if (!Array.isArray(dairyNotifications)) {
                dairyNotifications = [];
            }

        } catch (error) {
            console.error("Notification Load Error:", error);
            dairyNotifications = [];
        }
    }

    // ===== SAVE NOTIFICATIONS =====
    function saveNotifications() {
        localStorage.setItem(
            NOTIFICATION_STORAGE_KEY,
            JSON.stringify(dairyNotifications)
        );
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
            time.textContent = notification.time || "";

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
            item.addEventListener("click", function () {

                notification.isRead = true;

                saveNotifications();
                renderNotifications();

            });

            notificationList.appendChild(item);
        });

        updateNotificationCount();
    }

    // ===== ADD NEW NOTIFICATION =====
    function addDairyNotification(title, message, type = "general", icon = "🔔") {

        const notification = {
            id: Date.now().toString(),
            title: title,
            message: message,
            type: type,
            icon: icon,
            time: new Date().toLocaleString("en-IN"),
            isRead: false
        };

        dairyNotifications.unshift(notification);

        saveNotifications();
        renderNotifications();
    }

    // ===== OPEN POPUP =====
    function openNotificationPopup() {

        if (!notificationPopup) return;

        notificationPopup.classList.add("active");

        renderNotifications();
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
        closeNotification.addEventListener("click", closeNotificationPopup);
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

        markAllReadBtn.addEventListener("click", function () {

            dairyNotifications.forEach(notification => {
                notification.isRead = true;
            });

            saveNotifications();
            renderNotifications();

        });

    }

    // ===== CLEAR ALL NOTIFICATIONS =====
    if (clearAllNotificationsBtn) {

        clearAllNotificationsBtn.addEventListener("click", function () {

            if (!confirm("क्या आप सभी Notifications हटाना चाहते हैं?")) {
                return;
            }

            dairyNotifications = [];

            saveNotifications();
            renderNotifications();

        });

    }

    // ===== MONTH COMPLETION NOTIFICATION =====
    function checkMonthCompletionNotification() {

        const today = new Date();

        // महीने के पहले दिन पिछले महीने की सूचना
        if (today.getDate() !== 1) return;

        const previousMonth = new Date(
            today.getFullYear(),
            today.getMonth() - 1,
            1
        );

        const monthName = previousMonth.toLocaleString("en-IN", {
            month: "long"
        });

        const year = previousMonth.getFullYear();

        const notificationId = `month-complete-${year}-${previousMonth.getMonth()}`;

        const alreadyExists = dairyNotifications.some(
            notification => notification.id === notificationId
        );

        if (alreadyExists) return;

        dairyNotifications.unshift({
            id: notificationId,
            title: `${monthName} Month Completed`,
            message: `${monthName} ${year} का महीना पूरा हो गया है। Dairy Records और Bills चेक करें।`,
            type: "month-complete",
            icon: "📅",
            time: new Date().toLocaleString("en-IN"),
            isRead: false
        });

        saveNotifications();
        renderNotifications();
    }

    // ===== INITIALIZE NOTIFICATIONS =====
    loadNotifications();
    renderNotifications();
    checkMonthCompletionNotification();