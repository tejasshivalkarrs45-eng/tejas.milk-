
const customerBtn = document.getElementById("customerBtn");
const supplierBtn = document.getElementById("supplierBtn");

const sectionTitle = document.getElementById("sectionTitle");
const sectionSubtitle = document.getElementById("sectionSubtitle");
const financeSection = document.getElementById("financeSection");

// CUSTOMER FINANCE
customerBtn?.addEventListener("click", () => {
    customerBtn.classList.add("active");
    supplierBtn?.classList.remove("active");

    sectionTitle.textContent = "Customer Finance";
    sectionSubtitle.textContent = "Customer payment and billing overview";

    financeSection.innerHTML = `
        <div style="padding:25px 0;">
            <h3>Customer Finance</h3>
            <p style="margin-top:10px;color:#748078;">
                Customer finance section will be developed here.
            </p>
        </div>
    `;
});

// SUPPLIER FINANCE
supplierBtn?.addEventListener("click", () => {
    supplierBtn.classList.add("active");
    customerBtn?.classList.remove("active");

    sectionTitle.textContent = "Supplier Finance";
    sectionSubtitle.textContent = "Supplier payment and billing overview";

    financeSection.innerHTML = `
        <div style="padding:25px 0;">
            <h3>Supplier Finance</h3>
            <p style="margin-top:10px;color:#748078;">
                Supplier finance section will be developed here.
            </p>
        </div>
    `;
});

// NAVBAR ELEMENTS
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const profileBtn = document.getElementById("profileBtn");
const profileDropdown = document.getElementById("profileDropdown");

// MOBILE MENU
function closeMobileMenu() {
    navLinks?.classList.remove("show");
    menuToggle?.classList.remove("open");

    if (menuToggle) menuToggle.textContent = "☰";
    document.body.classList.remove("menu-blur");
}

menuToggle?.addEventListener("click", (event) => {
    event.stopPropagation();

    const isOpen = navLinks.classList.toggle("show");

    menuToggle.classList.toggle("open", isOpen);
    menuToggle.textContent = isOpen ? "✕" : "☰";

    document.body.classList.toggle("menu-blur", isOpen);
});

// MENU LINK CLICK
navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMobileMenu);
});

// CLICK OUTSIDE MENU
document.addEventListener("click", (event) => {
    if (
        navLinks &&
        menuToggle &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeMobileMenu();
    }
});

// PROFILE DROPDOWN
profileBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    profileDropdown?.classList.toggle("show");
});

document.addEventListener("click", (event) => {
    if (
        profileBtn &&
        profileDropdown &&
        !profileBtn.contains(event.target) &&
        !profileDropdown.contains(event.target)
    ) {
        profileDropdown.classList.remove("show");
    }
});

// THEME BUTTON
document.getElementById("themeToggle")?.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
});
