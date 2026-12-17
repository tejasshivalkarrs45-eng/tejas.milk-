
const customerBtn = document.getElementById("customerBtn");
const supplierBtn = document.getElementById("supplierBtn");

const sectionTitle = document.getElementById("sectionTitle");
const sectionSubtitle = document.getElementById("sectionSubtitle");
const financeSection = document.getElementById("financeSection");

// CUSTOMER FINANCE TABS
const financeTabs = [
    { id: "all", name: "All Customers", count: 24 },
    { id: "completed", name: "Month Completed", count: 5 },
    { id: "recent", name: "Recent Payments", count: 8 },
    { id: "pending", name: "Pending Payments", count: 6 },
    { id: "paid", name: "Paid Customers", count: 12 },
    { id: "history", name: "Payment History", count: 18 },
    { id: "unbilled", name: "Unbilled Customers", count: 3 },
    { id: "adjustments", name: "Adjustments", count: 2 }
];

// DEMO CUSTOMERS
const demoCustomers = [
    { name: "Rahul Patidar", id: "SHV-0001", amount: "₹1,800", status: "Paid" },
    { name: "Ramesh Yadav", id: "SHV-0002", amount: "₹2,400", status: "Pending" },
    { name: "Suresh Verma", id: "SHV-0003", amount: "₹1,500", status: "Paid" },
    { name: "Mohan Patel", id: "SHV-0004", amount: "₹2,100", status: "Pending" }
];

let activeFinanceTab = "all";

// =====================================
// CUSTOMER FINANCE MAIN
// =====================================

function renderCustomerFinance() {
    sectionTitle.textContent = "Customer Finance";
    sectionSubtitle.textContent = "Customer payment and billing overview";

    financeSection.innerHTML = `
        <div class="customer-finance">

            <button class="finance-notice"
                id="monthCompletionBtn"
                type="button">

                <div class="notice-icon">♧</div>

                <div>
                    <strong>Month Completion Updates</strong>
                    <p>5 customers have completed their monthly milk cycle.</p>
                </div>

                <span class="notice-count">05</span>
            </button>

            <div id="customerRecordsArea"></div>

        </div>
    `;
}

// =====================================
// CUSTOMER RECORDS AND 8 TABS
// =====================================

function renderCustomerRecords() {
    const area = document.getElementById("customerRecordsArea");

    if (!area) return;

    area.innerHTML = `
        <div class="finance-records">

            <div class="finance-tabs-heading">
                <h3>Customer Records</h3>
                <p>Choose a category to view customer details.</p>
            </div>

            <div class="finance-tabs">
                ${financeTabs.map(tab => `
                    <button
                        class="finance-tab"
                        type="button"
                        data-tab="${tab.id}">

                        <span>${tab.name}</span>
                        <small>${tab.count}</small>

                    </button>
                `).join("")}
            </div>

            <div id="financeResultArea"></div>

        </div>
    `;
}

// =====================================
// CUSTOMER LIST
// =====================================

function renderFinanceTab(tabId) {
    activeFinanceTab = tabId;

    const tab = financeTabs.find(item => item.id === tabId);
    const area = document.getElementById("financeResultArea");

    if (!tab || !area) return;

    let customers = [...demoCustomers];

    if (tabId === "completed") {
        customers = demoCustomers.slice(0, 2);

    } else if (tabId === "recent" || tabId === "paid") {
        customers = demoCustomers.filter(
            customer => customer.status === "Paid"
        );

    } else if (tabId === "pending") {
        customers = demoCustomers.filter(
            customer => customer.status === "Pending"
        );

    } else if (tabId === "unbilled") {
        customers = demoCustomers.slice(1, 2);

    } else if (tabId === "history" || tabId === "adjustments") {
        customers = demoCustomers.slice(0, 2);
    }

    area.innerHTML = `
        <div class="finance-table-card">

            <div class="finance-table-header">

                <div>
                    <h3>${tab.name}</h3>
                    <p>Customer payment details</p>
                </div>

                <button
                    class="finance-back-btn"
                    id="backToFinanceTabs"
                    type="button">
                    ← Back
                </button>

            </div>

            <span class="demo-label">DEMO DATA</span>

            <div class="finance-table-wrap">
                <table class="finance-table">

                    <thead>
                        <tr>
                            <th>Customer ID</th>
                            <th>Customer Name</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${customers.length ? customers.map(customer => `
                            <tr>
                                <td>${customer.id}</td>
                                <td>${customer.name}</td>
                                <td>${customer.amount}</td>
                                <td>
                                    <span class="payment-status ${customer.status.toLowerCase()}">
                                        ${customer.status}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        class="finance-view-btn"
                                        type="button">
                                        View
                                    </button>
                                </td>
                            </tr>
                        `).join("") : `
                            <tr>
                                <td colspan="5">No demo records available.</td>
                            </tr>
                        `}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}

// =====================================
// CUSTOMER FINANCE CLICK HANDLING
// =====================================

financeSection?.addEventListener("click", event => {

    // MONTH COMPLETION CLICK
    if (event.target.closest("#monthCompletionBtn")) {
        renderCustomerRecords();
        return;
    }

    // CATEGORY TAB CLICK
    const tabButton = event.target.closest(".finance-tab");

    if (tabButton) {
        renderFinanceTab(tabButton.dataset.tab);
        return;
    }

    // BACK TO CUSTOMER RECORDS
    if (event.target.closest("#backToFinanceTabs")) {
        renderCustomerRecords();
        return;
    }
});

// =====================================
// CUSTOMER BUTTON
// =====================================

customerBtn?.addEventListener("click", () => {

    customerBtn.classList.add("active");
    supplierBtn?.classList.remove("active");

    activeFinanceTab = "all";

    renderCustomerFinance();
});

// =====================================
// SUPPLIER BUTTON
// =====================================

supplierBtn?.addEventListener("click", () => {

    supplierBtn.classList.add("active");
    customerBtn?.classList.remove("active");

    sectionTitle.textContent = "Supplier Finance";
    sectionSubtitle.textContent = "Supplier payment and billing overview";

    financeSection.innerHTML = `
        <div class="finance-placeholder">
            <h3>Supplier Finance</h3>
            <p>Supplier Finance design will be created next.</p>
        </div>
    `;
});

// =====================================
// NAVBAR
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const profileBtn = document.getElementById("profileBtn");
const profileDropdown = document.getElementById("profileDropdown");

// MOBILE MENU
function closeMobileMenu() {

    navLinks?.classList.remove("show");
    menuToggle?.classList.remove("open");

    if (menuToggle) {
        menuToggle.textContent = "☰";
    }

    document.body.classList.remove("menu-blur");
}

menuToggle?.addEventListener("click", event => {

    event.stopPropagation();

    const isOpen = navLinks?.classList.toggle("show");

    menuToggle.classList.toggle("open", !!isOpen);
    menuToggle.textContent = isOpen ? "✕" : "☰";

    document.body.classList.toggle("menu-blur", !!isOpen);
});

// NAV LINKS
navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMobileMenu);
});

// OUTSIDE CLICK
document.addEventListener("click", event => {

    if (
        navLinks &&
        menuToggle &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeMobileMenu();
    }

    if (
        profileBtn &&
        profileDropdown &&
        !profileBtn.contains(event.target) &&
        !profileDropdown.contains(event.target)
    ) {
        profileDropdown.classList.remove("show");
    }
});

// PROFILE DROPDOWN
profileBtn?.addEventListener("click", event => {

    event.stopPropagation();

    profileDropdown?.classList.toggle("show");
});

// THEME BUTTON
document.getElementById("themeToggle")?.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
});

// =====================================
// INITIAL VIEW
// =====================================

renderCustomerFinance();

customerBtn?.classList.add("active");
supplierBtn?.classList.remove("active");
