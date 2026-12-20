document.addEventListener("DOMContentLoaded", () => {
    const openPopupButton = document.getElementById("openDashboardPopup");
    const popup = document.getElementById("dashboardPopup");
    const closeButton = document.getElementById("closeDashboardPopup");
    const loginForm = document.getElementById("dashboardPopupForm");
    const passwordInput = document.getElementById("dashboardPassword");
    const loginButton = document.getElementById("dashboardIndexButton");
    const message = document.getElementById("dashboardIndexMessage");

    // Popup खोलना
    openPopupButton?.addEventListener("click", (event) => {
        event.preventDefault();
        popup?.classList.add("show");
        passwordInput?.focus();
    });

    // Popup बंद करना
    closeButton?.addEventListener("click", () => {
        popup?.classList.remove("show");
        if (message) message.textContent = "";
        if (passwordInput) passwordInput.value = "";
    });

    // Popup के बाहर क्लिक करने पर बंद करना
    popup?.addEventListener("click", (event) => {
        if (event.target === popup) {
            popup.classList.remove("show");
        }
    });

    // Dashboard Login
    loginForm?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password = passwordInput?.value.trim();

        if (!password) {
            message.textContent = "कृपया Password डालें।";
            return;
        }

        loginButton.disabled = true;
        loginButton.textContent = "Checking...";
        message.textContent = "";

        try {
            const response = await fetch(
                "https://shivalkar-dairy-backend.onrender.com/api/dashboard-login",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ password })
                }
            );

            const result = await response.json();

            if (response.ok && result.success) {
                message.textContent = "Login सफल! Dashboard खुल रहा है...";

                setTimeout(() => {
                    window.location.href = "/dashboard/dashboard.html";
                }, 500);
            } else {
                message.textContent = result.message || "गलत Password!";
                passwordInput.value = "";
                passwordInput.focus();
            }
        } catch (error) {
            console.error("Login Error:", error);
            message.textContent = "Server से संपर्क नहीं हो पाया।";
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }
    });
});
