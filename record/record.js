

const API_URL = "https://shivalkar-dairy-backend.onrender.com";
let customerData = [];

// ELEMENTS
const tableData = document.getElementById("tableData");
const customerModal = document.getElementById("customerModal");
const customerForm = document.getElementById("customerForm");

// OPEN CUSTOMER MODAL
function openCustomerModal(customer = null) {
    customerForm.reset();

    document.getElementById("customerRecordId").value =
        customer?._id || "";

    document.getElementById("customerName").value =
        customer?.name || "";

    document.getElementById("customerMobile").value =
        customer?.mobile || "";

    document.getElementById("customerAddress").value =
        customer?.address || "";

    document.getElementById("customerRate").value =
        customer?.rate ?? "";

    // REGULAR MILK DETAILS
    document.getElementById("customerMorningMilk").value =
        customer?.morningMilk ?? 0;

    document.getElementById("customerEveningMilk").value =
        customer?.eveningMilk ?? 0;

    document.getElementById("customerMilkStartDate").value =
        customer?.milkStartDate
            ? new Date(customer.milkStartDate).toISOString().split("T")[0]
            : "";

    document.getElementById("customerModalTitle").textContent =
        customer ? "Edit Customer" : "Add New Customer";

    document.getElementById("saveCustomerButton").textContent =
        customer ? "Update Customer" : "Save Customer";

    customerModal.hidden = false;
}

// CLOSE MODAL
function closeCustomerModal() {
    customerModal.hidden = true;
    customerForm.reset();
    document.getElementById("customerRecordId").value = "";
}

// BOTH ADD BUTTONS
document.getElementById("addCustomerButton")
    .addEventListener("click", () => openCustomerModal());

document.getElementById("addRecordButton")
    .addEventListener("click", () => openCustomerModal());

document.getElementById("closeCustomerModal")
    .addEventListener("click", closeCustomerModal);

document.getElementById("cancelCustomerButton")
    .addEventListener("click", closeCustomerModal);

// LOAD CUSTOMERS
async function loadCustomers() {
    tableData.innerHTML =
        `<tr><td colspan="4">Loading Customers...</td></tr>`;

    try {
        const response = await fetch(`${API_URL}/api/customer`, {
            method: "GET",
            credentials: "include"
        });

        const result = await response.json();

        console.log("CUSTOMER API STATUS:", response.status);
        console.log("CUSTOMER API RESULT:", result);

        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Customer Load Failed");
        }

        customerData = Array.isArray(result)
            ? result
            : Array.isArray(result.data)
                ? result.data
                : [];

        const searchInput = document.getElementById("search");
        const searchText = searchInput?.value.toLowerCase().trim() || "";

        const visibleCustomers = customerData.filter(customer =>
            String(customer.name || "").toLowerCase().includes(searchText) ||
            String(customer.mobile || "").includes(searchText) ||
            String(customer.customerId || "").toLowerCase().includes(searchText)
        );

        showCustomers(visibleCustomers);
        showDailyRecordCustomers(customerData);
        updateSummary();

    } catch (error) {
        console.error(error);

        tableData.innerHTML =
            `<tr><td colspan="4">Customer Load नहीं हुए। Login और Server जाँचें।</td></tr>`;
    }
}

// DAILY RECORD CUSTOMER LIST
function showDailyRecordCustomers(data = customerData) {
    const list = document.getElementById("dailyRecordCustomerList");

    if (!list) return;

    if (!data.length) {
        list.innerHTML = "<p>No Customers Found</p>";
        return;
    }

    list.innerHTML = data.map((customer, index) => {
        const morning = Number(customer.morningMilk) || 0;
        const evening = Number(customer.eveningMilk) || 0;

        let milkType = "";

        if (morning > 0 && evening > 0) {
            milkType = " Morning + Evening";
        } else if (morning > 0) {
            milkType = " Morning";
        } else if (evening > 0) {
            milkType = " Evening";
        } else {
            milkType = "No Regular Milk";
        }

        return `
            <div class="daily-customer-card"
                 data-customer-id="${customer._id}">
                <span>${index + 1}.</span>

                <div>
                    <strong>${customer.name}</strong>
                    <small class="customer-milk-type">${milkType}</small>
                </div>

                <span>👑 View Record</span>
            </div>
        `;
    }).join("");
}

// DAILY RECORD SEARCH
document.getElementById("dailyRecordSearch")
    ?.addEventListener("input", function () {
        const searchText = this.value.toLowerCase().trim();

        const filteredCustomers = customerData.filter(customer =>
            (customer.name || "").toLowerCase().includes(searchText)
        );

        showDailyRecordCustomers(filteredCustomers);
    });

// DAILY RECORD POPUP
let selectedDailyCustomer = null;

// OPEN POPUP ON CUSTOMER CLICK
document.getElementById("dailyRecordCustomerList")
    .addEventListener("click", function (event) {

        const card = event.target.closest(".daily-customer-card");

        if (!card) return;

        const customer = customerData.find(
            c => c._id === card.dataset.customerId
        );

        if (!customer) return;

        selectedDailyCustomer = customer;
        // SHOW MORNING AND EVENING STATUS
document.getElementById("dailyMorningStatus").textContent =
    customer.morningStatus?.status || "Regular";

document.getElementById("dailyEveningStatus").textContent =
    customer.eveningStatus?.status || "Regular";

// SHOW RESUME ONLY WHEN SLOT IS CLOSED
const morningStatus = customer.morningStatus?.status || "Regular";
const eveningStatus = customer.eveningStatus?.status || "Regular";

const morningClosed = ["Leave", "Absent"].includes(morningStatus);
const eveningClosed = ["Leave", "Absent"].includes(eveningStatus);

document.getElementById("morningResumeButton").hidden = !morningClosed;
document.getElementById("eveningResumeButton").hidden = !eveningClosed;

document.getElementById("morningWhatsAppCheck").closest("label").hidden = !morningClosed;
document.getElementById("eveningWhatsAppCheck").closest("label").hidden = !eveningClosed;


        document.getElementById("dailyCustomerName").textContent =
            customer.name || "Customer Name";

        document.getElementById("dailyCustomerId").textContent =
            "Customer ID: " + (customer.customerId || "-");

        // TODAY'S DATE
        const today = new Date();

        const localDate = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");

        document.getElementById("dailyRecordDate").value = localDate;

        document.getElementById("dailyRecordModal").hidden = false;
        loadDailyCustomerRecords();
    });

// CLOSE POPUP
document.getElementById("closeDailyRecordModal")
    .addEventListener("click", function () {
        document.getElementById("dailyRecordModal").hidden = true;
    });

// CLOSE ON BACKGROUND CLICK
document.getElementById("dailyRecordModal")
    .addEventListener("click", function (event) {
        if (event.target === this) {
            this.hidden = true;
        }
    });

// LOAD DAILY CUSTOMER RECORDS
async function loadDailyCustomerRecords() {
    if (!selectedDailyCustomer) return;

    const date = document.getElementById("dailyRecordDate").value;

    const morningBox = document.getElementById("dailyMorningDetails");
    const eveningBox = document.getElementById("dailyEveningDetails");

    morningBox.innerHTML = "Loading...";
    eveningBox.innerHTML = "Loading...";

    try {
        const response = await fetch(`${API_URL}/api/record`, {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Records Load नहीं हुए। Login जाँचें।");
        }

        const result = await response.json();

        const records = Array.isArray(result)
            ? result
            : Array.isArray(result.data)
                ? result.data
                : [];

        const customerRecords = records.filter(record =>
            String(record.customerMongoId) === String(selectedDailyCustomer._id) &&
            String(record.date || "").slice(0, 10) === date
        );

        let morning = 0;
        let evening = 0;
        let totalAmount = 0;
        let morningAmount = 0;
        let eveningAmount = 0;

        customerRecords.forEach(record => {
            const rate = Number(record.rate) || 0;
            const m = Number(record.morningMilk) || 0;
            const e = Number(record.eveningMilk) || 0;

            morning += m;
            evening += e;

            morningAmount += m * rate;
            eveningAmount += e * rate;

            totalAmount += Number(record.totalAmount) ||
                ((m + e) * rate);
        });

        morningBox.innerHTML = `
            <p>Regular Milk: <strong>${morning.toFixed(2)} L</strong></p>
            <p>Amount: <strong>₹${morningAmount.toFixed(2)}</strong></p>
        `;

        eveningBox.innerHTML = `
            <p>Regular Milk: <strong>${evening.toFixed(2)} L</strong></p>
            <p>Amount: <strong>₹${eveningAmount.toFixed(2)}</strong></p>
        `;

        document.getElementById("dailyTotalMilk").textContent =
            (morning + evening).toFixed(2) + " L";

        document.getElementById("dailyTotalAmount").textContent =
            "₹" + totalAmount.toFixed(2);

    } catch (error) {
        console.error("DAILY RECORD ERROR:", error);

        morningBox.textContent = "Record Load नहीं हुआ।";
        eveningBox.textContent = "Record Load नहीं हुआ।";
    }
}

// CHANGE DATE
document.getElementById("dailyRecordDate")
    .addEventListener("change", loadDailyCustomerRecords);
    // SHOW CUSTOMERS
function showCustomers(data) {
    tableData.innerHTML = "";

    document.getElementById("recordCount").textContent =
        `Showing ${data.length} Records`;

    if (data.length === 0) {
        tableData.innerHTML =
            `<tr><td colspan="4">कोई Customer उपलब्ध नहीं है।</td></tr>`;
        return;
    }

    data.forEach((customer, index) => {
        const row = document.createElement("tr");

        const serialCell = document.createElement("td");
        serialCell.textContent = index + 1;

        const nameCell = document.createElement("td");
        nameCell.textContent = customer.name || "";

        const dateCell = document.createElement("td");
        dateCell.textContent = customer.updatedAt
            ? new Date(customer.updatedAt).toLocaleDateString("en-IN")
            : "-";

        const actionCell = document.createElement("td");

        // VIEW CUSTOMER PROFILE
        const viewButton = document.createElement("button");
        viewButton.textContent = "View";
        viewButton.className = "view-btn";

        viewButton.addEventListener("click", () => {
            const profileModal =
                document.getElementById("customerProfileModal");

            document.getElementById("profileName").textContent =
                customer.name || "Customer Name";

            document.getElementById("profileCustomerId").textContent =
                "Customer ID: " + (customer.customerId || "-");

            document.getElementById("profileMobile").textContent =
                customer.mobile || "-";

            document.getElementById("profileAddress").textContent =
                customer.address || "-";

            document.getElementById("profileRate").textContent =
                "₹" + (customer.rate || 0);
                document.getElementById("profileMorningStatus").textContent =
    customer.morningStatus?.status || "Regular";

document.getElementById("profileEveningStatus").textContent =
    customer.eveningStatus?.status || "Regular";

            document.getElementById("profileMorningMilk").textContent =
                (customer.morningMilk || 0) + " L";

            document.getElementById("profileEveningMilk").textContent =
                (customer.eveningMilk || 0) + " L";

            profileModal.hidden = false;

            document.getElementById("profileEditButton").onclick = () => {
                profileModal.hidden = true;
                openCustomerModal(customer);
            };

            document.getElementById("profileDeleteButton").onclick = () => {
                profileModal.hidden = true;
                deleteCustomer(customer._id);
            };
        });

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            openCustomerModal(customer);
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteCustomer(customer._id);
        });

        actionCell.appendChild(viewButton);
        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(serialCell);
        row.appendChild(nameCell);
        row.appendChild(dateCell);
        row.appendChild(actionCell);

        tableData.appendChild(row);
    });
}

// CLOSE CUSTOMER PROFILE
document.getElementById("closeProfileModal")
    .addEventListener("click", () => {
        document.getElementById("customerProfileModal").hidden = true;
    });

// CLOSE PROFILE ON BACKGROUND CLICK
document.getElementById("customerProfileModal")
    .addEventListener("click", function (event) {
        if (event.target === this) {
            this.hidden = true;
        }
    });

// ADD / UPDATE CUSTOMER
customerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const id = document.getElementById("customerRecordId").value;

    const customer = {
        name: document.getElementById("customerName").value.trim(),
        mobile: document.getElementById("customerMobile").value.trim(),
        address: document.getElementById("customerAddress").value.trim(),
        rate: Number(document.getElementById("customerRate").value) || 0,
        morningMilk: Number(
            document.getElementById("customerMorningMilk").value
        ) || 0,
        eveningMilk: Number(
            document.getElementById("customerEveningMilk").value
        ) || 0,
        milkStartDate:
            document.getElementById("customerMilkStartDate").value
    };

    if (!customer.name) {
        alert("कृपया Customer Name भरें।");
        return;
    }

    try {
        const response = await fetch(
            id
                ? `${API_URL}/api/customer/${encodeURIComponent(id)}`
                : `${API_URL}/api/customer`,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(customer)
            }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Customer Save नहीं हुआ।");
        }

        closeCustomerModal();
        await loadCustomers();

        alert(id ? "Customer Update हो गया!" : "Customer Add हो गया!");

    } catch (error) {
        console.error("CUSTOMER SAVE ERROR:", error);
        alert(error.message || "Customer Save करने में समस्या आई।");
    }
});

// DELETE CUSTOMER
async function deleteCustomer(id) {
    if (!id) return;

    const confirmDelete = confirm(
        "क्या आप इस Customer को Delete करना चाहते हैं?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `${API_URL}/api/customer/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Customer Delete नहीं हुआ।");
        }

        await loadCustomers();
        alert("Customer Delete हो गया!");

    } catch (error) {
        console.error("DELETE CUSTOMER ERROR:", error);
        alert(error.message || "Customer Delete करने में समस्या आई।");
    }
}
// SEARCH
document.getElementById("search").addEventListener("input", function () {
    const searchText = this.value.toLowerCase().trim();

    const filtered = customerData.filter(customer =>
        String(customer.name || "").toLowerCase().includes(searchText) ||
        String(customer.mobile || "").includes(searchText) ||
        String(customer.customerId || "").toLowerCase().includes(searchText)
    );

    showCustomers(filtered);
});

// SUMMARY
function updateSummary() {
    document.getElementById("totalCustomers").textContent =
        customerData.length;
}

// TABS
document.querySelectorAll(".tab-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".tab-button").forEach(tab => {
            tab.classList.remove("active");
        });

        document.querySelectorAll(".tab-panel").forEach(panel => {
            panel.classList.remove("active");
            panel.hidden = true;
        });

        button.classList.add("active");

        const panel = document.getElementById(button.dataset.tab);

        if (panel) {
            panel.hidden = false;
            panel.classList.add("active");
        }
    });
});

// NOTIFICATIONS
const notificationButton =
    document.getElementById("notificationButton");

const notificationPopup =
    document.getElementById("notificationPopup");

notificationButton.addEventListener("click", () => {
    notificationPopup.hidden = !notificationPopup.hidden;

    notificationButton.setAttribute(
        "aria-expanded",
        String(!notificationPopup.hidden)
    );
});

document.getElementById("closeNotifications")
    .addEventListener("click", () => {
        notificationPopup.hidden = true;
        notificationButton.setAttribute("aria-expanded", "false");
    });

document.getElementById("markAllRead")
    .addEventListener("click", () => {
        document.getElementById("notificationCount").textContent = "0";
        document.getElementById("notificationList").innerHTML =
            `<div class="notification-empty">अभी कोई Notification नहीं है।</div>`;
    });

// REGULAR MILK ENTRY FORM
document.querySelector('[data-category="regular"]')
    .addEventListener("click", () => {

        const milkEntryArea = document.getElementById("milkEntryArea");

        if (customerData.length === 0) {
            milkEntryArea.innerHTML =
                "<p>पहले Add Customer से Customer सेव करें।</p>";
            return;
        }

        milkEntryArea.innerHTML = `
            <div class="milk-entry-form">
                <h3>🥛 Regular Milk Entry</h3>

                <label>Customer Name</label>
                <select id="milkCustomer" required>
                    <option value="">Select Customer</option>
                    ${customerData.map(c => `
                        <option value="${c._id}">
                            ${c.name} (${c.customerId || "-"})
                        </option>
                    `).join("")}
                </select>

                <p>Customer ID: <strong id="milkCustomerId">-</strong></p>

                <label>Date</label>
                <input type="date" id="milkDate" required>

                <label>Morning Milk (Litre)</label>
                <input type="number" id="morningMilk" min="0" step="0.01">

                <label>Evening Milk (Litre)</label>
                <input type="number" id="eveningMilk" min="0" step="0.01">

                <p>Total Milk: <strong id="totalMilkEntry">0 L</strong></p>
                <p>Milk Rate: <strong id="milkRateEntry">₹0</strong></p>
                <p>Total Amount: <strong id="milkAmountEntry">₹0</strong></p>

                <button type="button" id="saveRegularMilk">
                    Save Regular Entry
                </button>
            </div>
        `;

        const now = new Date();

        document.getElementById("milkDate").value = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");

        const customerSelect = document.getElementById("milkCustomer");

        function calculateMilk() {
            const morning =
                Number(document.getElementById("morningMilk").value) || 0;

            const evening =
                Number(document.getElementById("eveningMilk").value) || 0;

            const total = morning + evening;

            const selectedCustomer = customerData.find(
                c => c._id === customerSelect.value
            );

            const rate = Number(selectedCustomer?.rate) || 0;

            document.getElementById("milkCustomerId").textContent =
                selectedCustomer?.customerId || "-";

            document.getElementById("milkRateEntry").textContent =
                "₹" + rate.toFixed(2);

            document.getElementById("totalMilkEntry").textContent =
                total.toFixed(2) + " L";

            document.getElementById("milkAmountEntry").textContent =
                "₹" + (total * rate).toFixed(2);
        }

        customerSelect.addEventListener("change", calculateMilk);

        document.getElementById("morningMilk")
            .addEventListener("input", calculateMilk);

        document.getElementById("eveningMilk")
            .addEventListener("input", calculateMilk);

        // SAVE REGULAR MILK ENTRY
        document.getElementById("saveRegularMilk")
            .addEventListener("click", async () => {

                const customer = customerData.find(
                    c => c._id === customerSelect.value
                );

                const date = document.getElementById("milkDate").value;

                const morning =
                    Number(document.getElementById("morningMilk").value) || 0;

                const evening =
                    Number(document.getElementById("eveningMilk").value) || 0;

                if (!customer) {
                    alert("पहले Customer चुनें।");
                    return;
                }

                if (!date || (morning <= 0 && evening <= 0)) {
                    alert("Date और दूध की मात्रा भरें।");
                    return;
                }

                const totalMilk = morning + evening;
                const rate = Number(customer.rate) || 0;

                const record = {
                    entryType: "regular",
                    customerId: customer.customerId,
                    customerMongoId: customer._id,
                    customerName: customer.name,
                    date: date,
                    morningMilk: morning,
                    eveningMilk: evening,
                    totalMilk: totalMilk,
                    rate: rate,
                    totalAmount: totalMilk * rate
                };

                const saveButton =
                    document.getElementById("saveRegularMilk");

                saveButton.disabled = true;

                try {
                    const response = await fetch(
                        `${API_URL}/api/record`,
                        {
                            method: "POST",
                            credentials: "include",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(record)
                        }
                    );

                    const result = await response.json();

                    if (!response.ok || result.success === false) {
                        throw new Error(
                            result.message || "Record Save Failed"
                        );
                    }

                    alert("Regular Milk Entry सफलतापूर्वक Save हुई!");

                } catch (error) {
                    console.error(error);

                    alert(
                        error.message || "Entry Save नहीं हुई।"
                    );

                } finally {
                    saveButton.disabled = false;
                }
            });
    });

// INITIAL LOAD
loadCustomers();