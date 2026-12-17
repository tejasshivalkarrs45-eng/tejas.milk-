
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

const demoCustomers = [
    { name: "Rahul Patidar", id: "SHV-0001", amount: "₹1,800", status: "Paid" },
    { name: "Ramesh Yadav", id: "SHV-0002", amount: "₹2,400", status: "Pending" },
    { name: "Suresh Verma", id: "SHV-0003", amount: "₹1,500", status: "Paid" },
    { name: "Mohan Patel", id: "SHV-0004", amount: "₹2,100", status: "Pending" }
];

let activeFinanceTab = "all";

function renderCustomerFinance() {
    sectionTitle.textContent = "Customer Finance";
    sectionSubtitle.textContent =
        "Manage customer payments, monthly bills and records";

    financeSection.innerHTML = `
        <div class="customer-finance">

            <div class="finance-welcome">
                <div>
                    <span class="finance-eyebrow">FINANCE OVERVIEW</span>
                    <h2>Customer Financial Management</h2>
                    <p>Track monthly billing and customer payments.</p>
                </div>
                <div class="finance-month">
                    <span>FINANCIAL MONTH</span>
                    <strong>December 2026</strong>
                </div>
            </div>

            <div class="finance-stats">
                <div class="finance-stat">
                    <span>Total Customers</span>
                    <h2>24</h2>
                    <small>Registered customers</small>
                </div>
                <div class="finance-stat">
                    <span>Total Collection</span>
                    <h2>₹28,500</h2>
                    <small>Demo collection</small>
                </div>
                <div class="finance-stat">
                    <span>Pending Amount</span>
                    <h2>₹8,400</h2>
                    <small>Demo pending</small>
                </div>
                <div class="finance-stat">
                    <span>Month Completed</span>
                    <h2>05</h2>
                    <small>Demo customers</small>
                </div>
            </div>

            <div class="finance-notice">
                <div class="notice-icon">♧</div>
                <div>
                    <strong>Month Completion Updates</strong>
                    <p>5 customers have completed their monthly milk cycle.</p>
                </div>
                <span class="notice-count">05</span>
            </div>

            <div class="finance-tabs-heading">
                <div>
                    <h3>Customer Records</h3>
                    <p>Choose a category to view customer details.</p>
                </div>
            </div>

            <div class="finance-tabs">
                ${financeTabs.map(tab => `
                    <button
                        class="finance-tab ${tab.id === activeFinanceTab ? "active" : ""}"
                        data-tab="${tab.id}">
                        <span>${tab.name}</span>
                        <small>${tab.count}</small>
                    </button>
                `).join("")}
            </div>

            <div class="finance-table-card">
                <div class="finance-table-header">
                    <div>
                        <h3 id="financeTabTitle">All Customers</h3>
                        <p>Customer payment overview</p>
                    </div>
                    <span class="demo-label">DEMO DATA</span>
                </div>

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
                        <tbody id="financeTableBody"></tbody>
                    </table>
                </div>
            </div>

        </div>
    `;

    renderFinanceTab(activeFinanceTab);
}

function renderFinanceTab(tabId) {
    activeFinanceTab = tabId;

    const tab = financeTabs.find(item => item.id === tabId);
    const title = document.getElementById("financeTabTitle");
    const tbody = document.getElementById("financeTableBody");

    if (!tab || !tbody) return;

    document.querySelectorAll(".finance-tab").forEach(button => {
        button.classList.toggle("active", button.dataset.tab === tabId);
    });

    title.textContent = tab.name;

    let customers = [...demoCustomers];

    if (tabId === "completed") {
        customers = demoCustomers.slice(0, 2);
    } else if (tabId === "recent" || tabId === "paid") {
        customers = demoCustomers.filter(customer => customer.status === "Paid");
    } else if (tabId === "pending") {
        customers = demoCustomers.filter(customer => customer.status === "Pending");
    } else if (tabId === "unbilled") {
        customers = demoCustomers.slice(1, 2);
    } else if (tabId === "history" || tabId === "adjustments") {
        customers = demoCustomers.slice(0, 2);
    }

    tbody.innerHTML = customers.map(customer => `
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
                <button class="finance-view-btn" type="button">View</button>
            </td>
        </tr>
    `).join("");

    if (!customers.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">No demo records available.</td>
            </tr>
        `;
    }
}

// TAB CLICK
financeSection.addEventListener("click", event => {
    const button = event.target.closest(".finance-tab");
    if (button) renderFinanceTab(button.dataset.tab);
});

// CUSTOMER BUTTON
customerBtn?.addEventListener("click", () => {
    customerBtn.classList.add("active");
    supplierBtn?.classList.remove("active");
    renderCustomerFinance();
});

// SUPPLIER BUTTON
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

// NAVBAR
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const profileBtn = document.getElementById("profileBtn");
const profileDropdown = document.getElementById("profileDropdown");

function closeMobileMenu() {
    navLinks?.classList.remove("show");
    if (menuToggle) menuToggle.textContent = "☰";
    document.body.classList.remove("menu-blur");
}

menuToggle?.addEventListener("click", event => {
    event.stopPropagation();

    const isOpen = navLinks?.classList.toggle("show");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    document.body.classList.toggle("menu-blur", !!isOpen);
});

navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMobileMenu);
});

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

profileBtn?.addEventListener("click", event => {
    event.stopPropagation();
    profileDropdown?.classList.toggle("show");
});

document.getElementById("themeToggle")?.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
});

// INITIAL VIEW
renderCustomerFinance();
customerBtn?.classList.add("active");
supplierBtn?.classList.remove("active");


