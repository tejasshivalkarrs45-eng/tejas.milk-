
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // MOBILE NAVBAR MENU
    // =====================================

    const menuBtn = document.getElementById("menuBtn");
    const navbar = document.getElementById("navbar");

    function closeMenu() {
        navbar?.classList.remove("active");

        if (menuBtn) {
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.innerHTML = "☰";
        }
    }

    menuBtn?.addEventListener("click", () => {
        const isOpen = navbar.classList.toggle("active");

        menuBtn.setAttribute("aria-expanded", String(isOpen));
        menuBtn.innerHTML = isOpen ? "✕" : "☰";
    });

    // Menu link पर क्लिक करने के बाद menu बंद
    navbar?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    // Menu के बाहर क्लिक करने पर बंद
    document.addEventListener("click", (event) => {
        if (
            navbar &&
            menuBtn &&
            !navbar.contains(event.target) &&
            !menuBtn.contains(event.target)
        ) {
            closeMenu();
        }
    });


    // =====================================
    // DASHBOARD index POPUP
    // =====================================

    const popup = document.getElementById("dashboardPopup");
    const closeButton = document.getElementById("closeDashboardPopup");
    const indexForm = document.getElementById("dashboardPopupForm");
    const passwordInput = document.getElementById("dashboardPassword");
    const indexButton = document.getElementById("dashboardIndexButton");
    const message = document.getElementById("dashboardIndexMessage");

    // Dashboard links पर क्लिक करने से Popup खोलें
    if (popup && indexForm) {

        document.querySelectorAll('a[href="/home/dashboard-index.html"]').forEach(link => {

            link.addEventListener("click", (event) => {
                event.preventDefault();

                closeMenu();

                popup.classList.add("show");
                document.body.style.overflow = "hidden";

                if (message) message.textContent = "";
                if (passwordInput) passwordInput.value = "";

                setTimeout(() => passwordInput?.focus(), 200);
            });

        });

        // Popup बंद करें
        function closePopup() {
            popup.classList.remove("show");
            document.body.style.overflow = "";

            indexForm.reset();

            if (message) message.textContent = "";
        }

        closeButton?.addEventListener("click", closePopup);

        popup.addEventListener("click", (event) => {
            if (event.target === popup) {
                closePopup();
            }
        });

        // सुरक्षित Backend index 
        indexForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const password = passwordInput.value.trim();

            if (!password) {
                message.textContent = "कृपया Password दर्ज करें।";
                return;
            }

            indexButton.disabled = true;
            indexButton.textContent = "PLEASE WAIT...";
            message.textContent = "";

            try {
                const response = await fetch("https://shivalkar-dairy-backend.onrender.com/api/dashboard-index", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({ password })
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    message.textContent = result.message || "index असफल!";
                    return;
                }

                message.textContent = "index  सफल! Dashboard खुल रहा है...";

                setTimeout(() => {
                    window.location.href = "/dashboard/dashboard.html";
                }, 500);

            } catch (error) {
                message.textContent = "Server से संपर्क नहीं हो पाया।";

            } finally {
                indexButton.disabled = false;
                indexButton.textContent = "CHECK DASHBOARD INDEX";
            }

        });

        // Escape से Popup बंद करें
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closePopup();
                closeMenu();
            }
        });

    } else {
        // Popup न होने पर भी Escape से menu बंद हो
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });
    }

});
