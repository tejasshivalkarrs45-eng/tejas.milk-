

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
        showBillCustomers();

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
            document.getElementById("dailyCustomerStartDate").textContent =
    customer.milkStartDate
        ? new Date(customer.milkStartDate).toLocaleDateString("en-IN")
        : "-";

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
    const extraBox = document.getElementById("dailyExtraDetails");
    const notTakenBox = document.getElementById("dailyNotTakenDetails");

    morningBox.textContent = "Loading...";
    eveningBox.textContent = "Loading...";
    extraBox.textContent = "Loading...";
    notTakenBox.textContent = "Loading...";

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

        const allCustomerRecords = records.filter(record =>
            String(record.customerMongoId) ===
            String(selectedDailyCustomer._id)
        );

        // REGULAR RECORDS - SELECTED DATE
        const regularRecords = allCustomerRecords.filter(record =>
            record.entryType === "regular" &&
            String(record.date || "").slice(0, 10) === date
        );

        // EXTRA RECORDS - ALL DATES
        const extraRecords = allCustomerRecords
            .filter(record => record.entryType === "extra")
            .sort((a, b) =>
                String(b.date || "").localeCompare(String(a.date || ""))
            );

        // NOT TAKEN RECORDS - ALL DATES
        const notTakenRecords = allCustomerRecords
            .filter(record => record.entryType === "notTaken")
            .sort((a, b) =>
                String(b.date || "").localeCompare(String(a.date || ""))
            );

        let morning = 0;
        let evening = 0;
        let morningAmount = 0;
        let eveningAmount = 0;
        let regularAmount = 0;

        regularRecords.forEach(record => {
            const rate = Number(record.rate) || 0;
            const m = Number(record.morningMilk) || 0;
            const e = Number(record.eveningMilk) || 0;

            morning += m;
            evening += e;

            morningAmount += m * rate;
            eveningAmount += e * rate;

            regularAmount += Number(record.totalAmount) ||
                ((m + e) * rate);
        });

        // EXTRA MILK TOTAL FOR SELECTED DATE
        const selectedDateExtra = extraRecords.filter(record =>
            String(record.date || "").slice(0, 10) === date
        );

        let extraTodayMilk = 0;
        let extraTodayAmount = 0;

        selectedDateExtra.forEach(record => {
            extraTodayMilk += Number(record.extraMilkQuantity) ||
                ((Number(record.extraMorningMilk) || 0) +
                 (Number(record.extraEveningMilk) || 0));

            extraTodayAmount += Number(record.extraMilkAmount) || 0;
        });

        // MORNING DETAILS
        morningBox.innerHTML = `
            <p>Regular Milk: <strong>${morning.toFixed(2)} L</strong></p>
            <p>Amount: <strong>₹${morningAmount.toFixed(2)}</strong></p>
        `;

        // EVENING DETAILS
        eveningBox.innerHTML = `
            <p>Regular Milk: <strong>${evening.toFixed(2)} L</strong></p>
            <p>Amount: <strong>₹${eveningAmount.toFixed(2)}</strong></p>
        `;

        // EXTRA MILK HISTORY
        if (extraRecords.length === 0) {
            extraBox.innerHTML =
                "<p>अभी कोई Extra Milk Entry नहीं है।</p>";
        } else {
            extraBox.innerHTML = extraRecords.map(record => {
                const m = Number(record.extraMorningMilk) || 0;
                const e = Number(record.extraEveningMilk) || 0;
                const quantity = Number(record.extraMilkQuantity) || (m + e);
                const amount = Number(record.extraMilkAmount) || 0;

                const formattedDate = record.date
                    ? new Date(record.date).toLocaleDateString("en-IN")
                    : "-";

                return `
                    <div class="daily-extra-history-item">

                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                            <strong>📅 ${formattedDate}</strong>

                            <button
                                type="button"
                                class="delete-milk-status-btn"
                                data-record-id="${record._id}"
                                style="padding:3px 8px; font-size:12px; border:none; border-radius:6px; background:#fee2e2; color:#dc2626; cursor:pointer;"
                            >🗑 Delete</button>
                        </div>

                        <p>🌅 Morning: <strong>${m.toFixed(2)} L</strong></p>
                        <p>🌙 Evening: <strong>${e.toFixed(2)} L</strong></p>
                        <p>🥛 Total: <strong>${quantity.toFixed(2)} L</strong></p>
                        <p>💰 Amount: <strong>₹${amount.toFixed(2)}</strong></p>

                    </div>
                `;
            }).join("");
        }

 

         



        // MILK STATUS HISTORY
        if (notTakenRecords.length === 0) {
            notTakenBox.innerHTML =
                "<p>अभी कोई Milk Status Record नहीं है।</p>";
        } else {
            notTakenBox.innerHTML = notTakenRecords.map(record => {

                const formattedDate = record.date
                    ? new Date(record.date).toLocaleDateString("en-IN")
                    : "-";

                const getStatusText = (status, notTaken, quantity) => {
                    if (status === "Reduced Milk") {
                        return `🥛 Reduced Milk (${Number(quantity || 0).toFixed(2)} L)`;
                    }

                    if (status) {
                        return status;
                    }

                    return notTaken ? "Not Taken" : "Regular";
                };

                const morningText = getStatusText(
                    record.morningStatus,
                    record.notTakenMorning,
                    record.morningReducedQuantity
                );

                const eveningText = getStatusText(
                    record.eveningStatus,
                    record.notTakenEvening,
                    record.eveningReducedQuantity
                );

               
return `
    <div class="daily-extra-history-item">

        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <strong>📅 ${formattedDate}</strong>

            <button
                type="button"
                class="delete-milk-status-btn"
                data-record-id="${record._id}"
                style="padding:3px 8px; font-size:12px; border:none; border-radius:6px; background:#fee2e2; color:#dc2626; cursor:pointer;"
            >🗑 Delete</button>
        </div>

        <p>🌅 Morning: <strong>${morningText}</strong></p>
        <p>🌙 Evening: <strong>${eveningText}</strong></p>

    </div>
`;

            }).join("");
        }

// DAILY TOTAL
const totalMilkToday = morning + evening + extraTodayMilk;

const totalAmountToday = regularAmount + extraTodayAmount;

document.getElementById("dailyTotalMilk").textContent =
    totalMilkToday.toFixed(2) + " L";

document.getElementById("dailyTotalAmount").textContent =
    "₹" + totalAmountToday.toFixed(2);

    } catch (error) {
        console.error("DAILY RECORD ERROR:", error);

        morningBox.textContent = "Record Load नहीं हुआ।";
        eveningBox.textContent = "Record Load नहीं हुआ।";
        extraBox.textContent = "Extra History Load नहीं हुई।";
        notTakenBox.textContent = "Not Taken History Load नहीं हुई।";
    }
}
// DELETE EXTRA MILK HISTORY - REGISTER ONCE
const dailyExtraDetailsBox = document.getElementById("dailyExtraDetails");

dailyExtraDetailsBox.addEventListener("click", async function (event) {

    const deleteButton = event.target.closest(
        ".delete-milk-status-btn"
    );

    if (!deleteButton) return;

    event.stopPropagation();

    const recordId = deleteButton.dataset.recordId;
    if (!recordId) return;

    if (!confirm("क्या आप इस Extra Milk Entry को Delete करना चाहते हैं?")) {
        return;
    }

    deleteButton.disabled = true;

    try {
        const response = await fetch(
            `${API_URL}/api/record/${encodeURIComponent(recordId)}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Extra Milk Delete नहीं हुआ।");
        }

        alert("Extra Milk Entry Delete हो गई!");

        await loadDailyCustomerRecords();

    } catch (error) {
        console.error("EXTRA MILK DELETE ERROR:", error);
        alert(error.message || "Delete करने में समस्या आई।");
        deleteButton.disabled = false;
    }
});


// REGULAR / EXTRA / NOT TAKEN / HISTORY VIEW BUTTONS

const dailyRegularPanel = document.getElementById("dailyRegularPanel");
const dailyExtraPanel = document.getElementById("dailyExtraPanel");
const dailyNotTakenPanel = document.getElementById("dailyNotTakenPanel");
const dailyHistoryPanel = document.getElementById("dailyHistoryPanel");

const dailyTabButtons = [
    "dailyShowRegular",
    "dailyShowExtra",
    "dailyShowNotTaken",
    "dailyShowHistory"
];

function showDailyTab(tabName) {
    const panels = {
        regular: dailyRegularPanel,
        extra: dailyExtraPanel,
        notTaken: dailyNotTakenPanel,
        history: dailyHistoryPanel
    };

    const activeButton = {
        regular: "dailyShowRegular",
        extra: "dailyShowExtra",
        notTaken: "dailyShowNotTaken",
        history: "dailyShowHistory"
    };

    Object.values(panels).forEach(panel => {
        panel.hidden = true;
        panel.classList.remove("tab-enter");
    });

    dailyTabButtons.forEach(id => {
        document.getElementById(id)?.classList.remove("active");
    });

    const selectedPanel = panels[tabName];

    if (selectedPanel) {
        selectedPanel.hidden = false;

        selectedPanel.animate(
            [
                {
                    opacity: 0,
                    transform: "translateX(35px)"
                },
                {
                    opacity: 1,
                    transform: "translateX(0)"
                }
            ],
            {
                duration: 400,
                easing: "ease-out"
            }
        );
    }

    document.getElementById(activeButton[tabName])
        ?.classList.add("active");
}

// Tab click events
document.getElementById("dailyShowRegular")
    ?.addEventListener("click", () => showDailyTab("regular"));

document.getElementById("dailyShowExtra")
    ?.addEventListener("click", () => showDailyTab("extra"));

document.getElementById("dailyShowNotTaken")
    ?.addEventListener("click", () => showDailyTab("notTaken"));

document.getElementById("dailyShowHistory")
    ?.addEventListener("click", () => showDailyTab("history"));


 
    
 // DELETE MILK / HISTORY ENTRY
document.getElementById("dailyNotTakenDetails")
    .addEventListener("click", async function (event) {

        const deleteButton = event.target.closest(
            ".delete-milk-status-btn"
        );

        if (!deleteButton) return;

        const recordId = deleteButton.dataset.recordId;

        if (!recordId) return;

        const confirmDelete = confirm(
            "क्या आप इस Milk / Extra Milk History Entry को Delete करना चाहते हैं?"
        );

        if (!confirmDelete) return;

        deleteButton.disabled = true;

        try {
            const response = await fetch(
                `${API_URL}/api/record/${encodeURIComponent(recordId)}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Record Delete नहीं हुआ।"
                );
            }

            alert("History Entry Delete हो गई!");

            await loadDailyCustomerRecords();

        } catch (error) {
            console.error("MILK / HISTORY DELETE ERROR:", error);

            alert(
                error.message || "Entry Delete करने में समस्या आई।"
            );

            deleteButton.disabled = false;
        }
    });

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
                    // AUTO UPDATE DAILY RECORD POPUP
if (
    selectedDailyCustomer &&
    String(selectedDailyCustomer._id) === String(customer._id)
) {
    await loadDailyCustomerRecords();
}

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



// =====================================
// EXTRA MILK ENTRY FORM
// =====================================

document.querySelector('[data-category="extra"]')
    .addEventListener("click", () => {

        const milkEntryArea = document.getElementById("milkEntryArea");

        if (customerData.length === 0) {
            milkEntryArea.innerHTML =
                "<p>पहले Add Customer से Customer सेव करें।</p>";
            return;
        }

        milkEntryArea.innerHTML = `
            <div class="milk-entry-form">
                <h3>🥛 Extra Milk Entry</h3>

                <label>Customer Name</label>
                <select id="extraCustomer" required>
                    <option value="">Select Customer</option>
                    ${customerData.map(c => `
                        <option value="${c._id}">
                            ${c.name} (${c.customerId || "-"})
                        </option>
                    `).join("")}
                </select>

                <p>Customer ID: <strong id="extraCustomerId">-</strong></p>

                <label>Date</label>
                <input type="date" id="extraDate" required>

                <label>Morning Extra Milk (Litre)</label>
                <input type="number" id="extraMorning"
                    min="0" step="0.01" value="0">

                <label>Evening Extra Milk (Litre)</label>
                <input type="number" id="extraEvening"
                    min="0" step="0.01" value="0">

                <label>Rate Type</label>
                <select id="extraRateType">
                    <option value="customer">Customer Rate</option>
                    <option value="custom">Custom Rate</option>
                </select>

                <div id="customRateArea" style="display:none;">
                    <label>Custom Rate (₹ per Litre)</label>
                    <input type="number" id="extraCustomRate"
                        min="0.01" step="0.01">
                </div>

                <p>Total Extra Milk:
                    <strong id="extraTotalQuantity">0 L</strong>
                </p>

                <p>Selected Rate:
                    <strong id="extraRateDisplay">₹0.00</strong>
                </p>

                <p>Total Amount:
                    <strong id="extraAmountDisplay">₹0.00</strong>
                </p>

                <button type="button" id="saveExtraMilk">
                    Save Extra Entry
                </button>
            </div>
        `;

        const now = new Date();

        document.getElementById("extraDate").value = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");

        const customerSelect =
            document.getElementById("extraCustomer");

        const rateType =
            document.getElementById("extraRateType");

        const customRateArea =
            document.getElementById("customRateArea");

        function calculateExtraMilk() {

            const customer = customerData.find(
                c => c._id === customerSelect.value
            );

            const morning =
                Number(document.getElementById("extraMorning").value) || 0;

            const evening =
                Number(document.getElementById("extraEvening").value) || 0;

            const total = morning + evening;

            const rate = rateType.value === "customer"
                ? Number(customer?.rate) || 0
                : Number(document.getElementById("extraCustomRate").value) || 0;

            document.getElementById("extraCustomerId").textContent =
                customer?.customerId || "-";

            document.getElementById("extraTotalQuantity").textContent =
                total.toFixed(2) + " L";

            document.getElementById("extraRateDisplay").textContent =
                "₹" + rate.toFixed(2);

            document.getElementById("extraAmountDisplay").textContent =
                "₹" + (total * rate).toFixed(2);
        }

        rateType.addEventListener("change", () => {
            customRateArea.style.display =
                rateType.value === "custom" ? "block" : "none";

            calculateExtraMilk();
        });

        customerSelect.addEventListener("change", calculateExtraMilk);

        document.getElementById("extraMorning")
            .addEventListener("input", calculateExtraMilk);

        document.getElementById("extraEvening")
            .addEventListener("input", calculateExtraMilk);

        document.getElementById("extraCustomRate")
            .addEventListener("input", calculateExtraMilk);

        // SAVE EXTRA MILK ENTRY
        document.getElementById("saveExtraMilk")
            .addEventListener("click", async () => {

                const customer = customerData.find(
                    c => c._id === customerSelect.value
                );

                const date =
                    document.getElementById("extraDate").value;

                const morning =
                    Number(document.getElementById("extraMorning").value) || 0;

                const evening =
                    Number(document.getElementById("extraEvening").value) || 0;

                const quantity = morning + evening;

                const selectedRateType = rateType.value;

                const rate = selectedRateType === "customer"
                    ? Number(customer?.rate) || 0
                    : Number(document.getElementById("extraCustomRate").value) || 0;

                if (!customer) {
                    alert("पहले Customer चुनें।");
                    return;
                }

                if (!date || quantity <= 0 || rate <= 0) {
                    alert("Date, कम से कम एक समय की Quantity और सही Rate भरें।");
                    return;
                }

                const record = {
                    entryType: "extra",
                    customerId: customer.customerId,
                    customerMongoId: customer._id,
                    customerName: customer.name,
                    date: date,

                    extraMorningMilk: morning,
                    extraEveningMilk: evening,
                    extraMilkQuantity: quantity,

                    extraMilkRateType: selectedRateType,
                    extraMilkRate: rate,
                    extraMilkAmount: quantity * rate
                };

                const saveButton =
                    document.getElementById("saveExtraMilk");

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
                            result.message || "Extra Entry Save Failed"
                        );
                    }

                    alert("Extra Milk Entry सफलतापूर्वक Save हुई!");

                    document.getElementById("extraMorning").value = "0";
                    document.getElementById("extraEvening").value = "0";
                    document.getElementById("extraCustomRate").value = "";

                    calculateExtraMilk();

                } catch (error) {
                    console.error(error);
                    alert(error.message || "Extra Entry Save नहीं हुई।");

                } finally {
                    saveButton.disabled = false;
                }
            });
    });




// INITIAL LOAD
loadCustomers();



 // NOT TAKEN / MILK STATUS ENTRY
const notTakenButton = document.querySelector('[data-category="notTaken"]');

if (notTakenButton) {
    notTakenButton.addEventListener("click", () => {

        const milkEntryArea = document.getElementById("milkEntryArea");

        if (customerData.length === 0) {
            milkEntryArea.innerHTML =
                "<p>पहले Add Customer से Customer सेव करें।</p>";
            return;
        }

        milkEntryArea.innerHTML = `
            <div class="milk-entry-form">
                <h3>🥛 Milk Status Management</h3>

                <label>Customer Name</label>
                <select id="notTakenCustomer" required>
                    <option value="">Select Customer</option>
                    ${customerData.map(c => `
                        <option value="${c._id}">
                            ${c.name} (${c.customerId || "-"})
                        </option>
                    `).join("")}
                </select>

                <p>Customer ID: <strong id="notTakenCustomerId">-</strong></p>

                <label>Date</label>
                <input type="date" id="notTakenDate" required>

                <hr>

                <h4>🌅 Morning Milk Status</h4>

                <select id="notTakenMorningStatus">
                    <option value="">No Change</option>
                    <option value="Leave">Leave</option>
                    <option value="Absent">Absent</option>
                    <option value="Not Taken">Not Taken</option>
                    <option value="Reduced Milk">Reduced Milk</option>
                </select>

                <div id="morningReducedArea" hidden>
                    <label>Morning Actual Milk (Litre)</label>
                    <input type="number" id="morningReducedQuantity"
                        min="0" step="0.01">
                </div>

                <hr>

                <h4>🌙 Evening Milk Status</h4>

                <select id="notTakenEveningStatus">
                    <option value="">No Change</option>
                    <option value="Leave">Leave</option>
                    <option value="Absent">Absent</option>
                    <option value="Not Taken">Not Taken</option>
                    <option value="Reduced Milk">Reduced Milk</option>
                </select>

                <div id="eveningReducedArea" hidden>
                    <label>Evening Actual Milk (Litre)</label>
                    <input type="number" id="eveningReducedQuantity"
                        min="0" step="0.01">
                </div>

                <button type="button" id="saveNotTaken">
                    Save Milk Status
                </button>
            </div>
        `;

        const now = new Date();

        document.getElementById("notTakenDate").value = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");

        const customerSelect =
            document.getElementById("notTakenCustomer");

        const morningStatus =
            document.getElementById("notTakenMorningStatus");

        const eveningStatus =
            document.getElementById("notTakenEveningStatus");

        // CUSTOMER ID
        customerSelect.addEventListener("change", () => {
            const customer = customerData.find(
                c => c._id === customerSelect.value
            );

            document.getElementById("notTakenCustomerId").textContent =
                customer?.customerId || "-";

            document.getElementById("morningReducedQuantity").value =
                Number(customer?.morningMilk) || 0;

            document.getElementById("eveningReducedQuantity").value =
                Number(customer?.eveningMilk) || 0;
        });

        // SHOW REDUCED QUANTITY
        morningStatus.addEventListener("change", () => {
            document.getElementById("morningReducedArea").hidden =
                morningStatus.value !== "Reduced Milk";
        });

        eveningStatus.addEventListener("change", () => {
            document.getElementById("eveningReducedArea").hidden =
                eveningStatus.value !== "Reduced Milk";
        });



// SAVE STATUS
document.getElementById("saveNotTaken")
.addEventListener("click", async () => {

    const saveButton = document.getElementById("saveNotTaken");

    // Duplicate Save रोकें
    if (saveButton.disabled) return;

    const customer = customerData.find(
        c => c._id === customerSelect.value
    );

    const date = document.getElementById("notTakenDate").value;
    const morning = morningStatus.value;
    const evening = eveningStatus.value;

    const morningQuantity = Number(
        document.getElementById("morningReducedQuantity").value
    );

    const eveningQuantity = Number(
        document.getElementById("eveningReducedQuantity").value
    );

    if (!customer) {
        alert("पहले Customer चुनें।");
        return;
    }

    if (!date || (!morning && !evening)) {
        alert("Date चुनें और Morning या Evening Status चुनें।");
        return;
    }

    if (
        morning === "Reduced Milk" &&
        (
            !Number.isFinite(morningQuantity) ||
            morningQuantity < 0 ||
            morningQuantity >= Number(customer.morningMilk)
        )
    ) {
        alert("Morning Reduced Milk की मात्रा निर्धारित मात्रा से कम भरें।");
        return;
    }

    if (
        evening === "Reduced Milk" &&
        (
            !Number.isFinite(eveningQuantity) ||
            eveningQuantity < 0 ||
            eveningQuantity >= Number(customer.eveningMilk)
        )
    ) {
        alert("Evening Reduced Milk की मात्रा निर्धारित मात्रा से कम भरें।");
        return;
    }

    const record = {
        entryType: "notTaken",
        customerId: customer.customerId,
        customerMongoId: customer._id,
        customerName: customer.name,
        date: date,

        morningStatus: morning,
        eveningStatus: evening,

        morningReducedQuantity:
            morning === "Reduced Milk" ? morningQuantity : 0,

        eveningReducedQuantity:
            evening === "Reduced Milk" ? eveningQuantity : 0,

        notTakenMorning:
            ["Leave", "Absent", "Not Taken"].includes(morning),

        notTakenEvening:
            ["Leave", "Absent", "Not Taken"].includes(evening)
    };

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

        alert("Milk Status सफलतापूर्वक Save हुआ!");

        // FORM RESET
        customerSelect.value = "";
        document.getElementById("notTakenDate").value =
            new Date().toLocaleDateString("en-CA");

        morningStatus.value = "";
        eveningStatus.value = "";

        document.getElementById("morningReducedQuantity").value = "";
        document.getElementById("eveningReducedQuantity").value = "";

        // Reduced Milk Quantity Boxes Hide
        document.getElementById("morningReducedArea").hidden = true;
        document.getElementById("eveningReducedArea").hidden = true;
       
        if (
            selectedDailyCustomer &&
            String(selectedDailyCustomer._id) === String(customer._id)
        ) {
            await loadDailyCustomerRecords();
        }

    } catch (error) {
        console.error(error);
        alert(error.message || "Entry Save नहीं हुई।");

    } finally {
        saveButton.disabled = false;
    }
});

    });
}


/* =====================================
   CUSTOMER BILL SYSTEM - GLASS POPUP
===================================== */

const billContent = document.getElementById("billContent");
const billModal = document.getElementById("billModal");
const billFormContent = document.getElementById("billFormContent");
const billViewModal = document.getElementById("billViewModal");
const billViewContent = document.getElementById("billViewContent");

function showBillForm(customerId = "") {
    const today = new Date();

    const currentMonth = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0")
    ].join("-");

    billFormContent.innerHTML = `
        <div class="bill-form">

            <h3>🧾 Generate Customer Bill</h3>

            <label>Customer Name</label>

            <select id="billCustomer" required>
                <option value="">Select Customer</option>

                ${customerData.map(customer => `
                    <option value="${customer._id}"
                        ${String(customer._id) === String(customerId) ? "selected" : ""}>
                        ${customer.name} (${customer.customerId || "-"})
                    </option>
                `).join("")}
            </select>

            <label>Bill Type</label>

            <select id="billType">
                <option value="current">Current Bill</option>
                <option value="total">Total Bill (Previous Balance Included)</option>
            </select>

            <label>Select Billing Month</label>

            <input
                type="month"
                id="billMonth"
                value="${currentMonth}"
                required
            >

            <button type="button" id="generateBillButton">
                Generate Bill
            </button>

            <div id="generatedBill"></div>

        </div>
    `;

    billModal.hidden = false;
}

// CUSTOMER LIST IN BILL TAB
function showBillCustomers() {
    if (!billContent) return;

    if (customerData.length === 0) {
        billContent.innerHTML = "<p>पहले Customer Add करें।</p>";
        return;
    }

    billContent.innerHTML = `
        <div class="bill-customer-list">

            ${customerData.map(customer => `
                <div class="bill-customer-card">

                    <div>
                        <strong>${customer.name}</strong>
                        <p>Customer ID: ${customer.customerId || "-"}</p>
                        <p>Rate: ₹${Number(customer.rate || 0).toFixed(2)} / L</p>
                    </div>

                    <button type="button"
                        class="open-customer-bill"
                        data-customer-id="${customer._id}">
                        Generate Bill
                    </button>

                </div>
            `).join("")}

        </div>
    `;
}

// CUSTOMER BILL BUTTON CLICK
billContent?.addEventListener("click", function(event) {
    const button = event.target.closest(".open-customer-bill");

    if (!button) return;

    showBillForm(button.dataset.customerId);
});

// CLOSE BILL POPUP
document.getElementById("closeBillModal")
    ?.addEventListener("click", function() {
        billModal.hidden = true;
    });
    // CLOSE GENERATED BILL
document.getElementById("closeBillView")
    ?.addEventListener("click", function () {
        billViewModal.hidden = true;
    });

// CLOSE BILL ON BACKGROUND CLICK
billViewModal?.addEventListener("click", function (event) {
    if (event.target === this) {
        billViewModal.hidden = true;
    }
});

// CLOSE ON BACKGROUND CLICK
billModal?.addEventListener("click", function(event) {
    if (event.target === this) {
        billModal.hidden = true;
    }
});

// INITIAL BILL CUSTOMER LIST
function loadBillCustomers() {
    showBillCustomers();
}


/* =====================================
   GENERATE CUSTOMER BILL - CALCULATION
===================================== */


document.addEventListener("click", async function (event) {

    // Quick Action से Form खोलें
    if (event.target.closest("#quickGenerateBill")) {
        showBillForm();
        return;
    }

    // केवल Generate Bill बटन पर Calculation चले
    if (!event.target.closest("#generateBillButton")) return;

    const customerSelect = document.getElementById("billCustomer");
    const billMonth = document.getElementById("billMonth");
    const billType = document.getElementById("billType");
    const output = document.getElementById("generatedBill");

    if (!customerSelect || !billMonth || !billType || !output) {
        alert("Bill Form नहीं मिला।");
        return;
    }

    const customerMongoId = customerSelect.value;
    const selectedMonth = billMonth.value;

    if (!customerMongoId || !selectedMonth) {
        alert("Customer और Billing Month चुनें।");
        return;
    }
try {
 // BILL DATE RANGE

const customer = customerData.find(c =>
    String(c._id) === String(customerMongoId)
);

if (!customer) {
    throw new Error("Customer नहीं मिला।");
}

let fromDate;
let toDate;

if (billType.value === "current") {

    // CURRENT BILL - SELECTED MONTH
    const [year, month] = selectedMonth.split("-").map(Number);

    fromDate = `${year}-${String(month).padStart(2, "0")}-01`;

    const lastDay = new Date(year, month, 0).getDate();

    toDate =
        `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

} else {

    // TOTAL BILL - CUSTOMER START DATE TO TODAY
    fromDate = String(customer.milkStartDate || "").slice(0, 10);

    const today = new Date();

    toDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (!fromDate) {
        throw new Error("Customer की Milk Start Date उपलब्ध नहीं है।");
    }
}
output.innerHTML = "Bill तैयार हो रहा है...";

const response = await fetch(`${API_URL}/api/record`, {
    method: "GET",
    credentials: "include"
});
if (!response.ok) {
    throw new Error("Records लोड नहीं हो सके।");
}

const result = await response.json();

const allRecords = Array.isArray(result)
    ? result
    : result.data || [];

const selectedRecords = allRecords.filter(record =>
    String(record.customerMongoId) === String(customerMongoId) &&
    String(record.date || "").slice(0, 10) >= fromDate &&
    String(record.date || "").slice(0, 10) <= toDate
);
console.log("BILL MONTH:", fromDate, toDate);
console.log("ALL RECORDS:", allRecords.length);
console.log("SELECTED MONTH RECORDS:", selectedRecords.length);

        const regularRecords = selectedRecords.filter(record =>
            record.entryType === "regular"
        );

        const extraRecords = selectedRecords.filter(record =>
            record.entryType === "extra"
        );

        const notTakenRecords = selectedRecords.filter(record =>
            record.entryType === "notTaken"
        );


 // REGULAR MILK - NOT TAKEN / REDUCED MILK ADJUSTMENT

const regularMilk = regularRecords.reduce((sum, record) => {
    const statusRecord = notTakenRecords.find(status =>
        String(status.date || "").slice(0, 10) ===
        String(record.date || "").slice(0, 10)
    );

    let morning = Number(record.morningMilk) || 0;
    let evening = Number(record.eveningMilk) || 0;

    if (statusRecord) {
        const morningStatus = statusRecord.morningStatus;
        const eveningStatus = statusRecord.eveningStatus;

        if (["Leave", "Absent", "Not Taken"].includes(morningStatus)) {
            morning = 0;
        } else if (morningStatus === "Reduced Milk") {
            morning = Number(statusRecord.morningReducedQuantity) || 0;
        }

        if (["Leave", "Absent", "Not Taken"].includes(eveningStatus)) {
            evening = 0;
        } else if (eveningStatus === "Reduced Milk") {
            evening = Number(statusRecord.eveningReducedQuantity) || 0;
        }
    }

    return sum + morning + evening;
}, 0);


const regularAmount = regularRecords.reduce((sum, record) => {
    const statusRecord = notTakenRecords.find(status =>
        String(status.date || "").slice(0, 10) ===
        String(record.date || "").slice(0, 10)
    );

    let morning = Number(record.morningMilk) || 0;
    let evening = Number(record.eveningMilk) || 0;

    if (statusRecord) {
        const morningStatus = statusRecord.morningStatus;
        const eveningStatus = statusRecord.eveningStatus;

        if (["Leave", "Absent", "Not Taken"].includes(morningStatus)) {
            morning = 0;
        } else if (morningStatus === "Reduced Milk") {
            morning = Number(statusRecord.morningReducedQuantity) || 0;
        }

        if (["Leave", "Absent", "Not Taken"].includes(eveningStatus)) {
            evening = 0;
        } else if (eveningStatus === "Reduced Milk") {
            evening = Number(statusRecord.eveningReducedQuantity) || 0;
        }
    }

    const rate = Number(record.rate) || 0;

    return sum + ((morning + evening) * rate);
}, 0);

const extraMilk = extraRecords.reduce((sum, record) => {
    const morning = Number(record.extraMorningMilk) || 0;
    const evening = Number(record.extraEveningMilk) || 0;

    const quantity = Number(record.extraMilkQuantity) || (morning + evening);

    return sum + quantity;
}, 0);

const extraAmount = extraRecords.reduce((sum, record) => {
    const morning = Number(record.extraMorningMilk) || 0;
    const evening = Number(record.extraEveningMilk) || 0;

    const quantity = Number(record.extraMilkQuantity) || (morning + evening);

    const rate = Number(record.extraMilkRate) || Number(record.rate) || 0;

    const amount = Number(record.extraMilkAmount) || (quantity * rate);

    return sum + amount;
}, 0);

const totalMilk = regularMilk + extraMilk;
const totalAmount = regularAmount + extraAmount;



const customerName = customer?.name || "-";
const customerMobile = customer?.mobile || "-";
const customerId = customer?.customerId || "-";

const billNumber = `SNDF-${selectedMonth.replace("-",
     "")}-${String(customerId).replace(/[^a-zA-Z0-9]/g, "")}`;

const billDate = new Date().toLocaleDateString("en-IN");

const regularRow = `
    <tr>
        <td>1</td>
        <td>Regular Milk</td>
        <td>${regularMilk.toFixed(2)} Ltr</td>
        <td>-</td>
        <td>₹ ${regularAmount.toFixed(2)}</td>
    </tr>
`;

const extraRow = `
    <tr class="bill-extra-row">
        <td>2</td>
        <td>⭐ Extra Milk</td>
        <td>${extraMilk.toFixed(2)} Ltr</td>
        <td>-</td>
        <td>₹ ${extraAmount.toFixed(2)}</td>
    </tr>
`;

const notTakenRow = `
    <tr class="bill-not-taken-row">
        <td>3</td>
        <td>🚫 Not Taken</td>
        <td>${notTakenRecords.length} Days</td>
        <td>-</td>
        <td>Details Below</td>
    </tr>
`;

;

billViewContent.innerHTML = `
    <div class="premium-bill">

        <div class="premium-bill-header">
            <div>
                <h1>SHIVALKAR</h1>
                <h2>Natural Dairy Farm</h2>
                <p>Pure Milk • Healthy Life</p>
            </div>

            <div class="bill-header-title">
                <h2>🧾 MILK BILL</h2>
                <p>Quality Milk • Trusted Service</p>
            </div>
        </div>

        <div class="premium-bill-layout">

            <div class="bill-customer-panel">
                <h3>👤 Customer Details</h3>

                <p>Name: <strong>${customerName}</strong></p>
                <p>Mobile: <strong>${customerMobile}</strong></p>
                <p>Customer ID: <strong>${customerId}</strong></p>

                <hr>

                <p>Bill Type:
                    <strong>${billType.value === "current"
                        ? "Current Bill"
                        : "Total Bill"}</strong>
                </p>

               <p>Billing Period:
    <strong>${fromDate} से ${toDate}</strong>
</p>

                <div class="bill-ready">
                    ✅ Bill Ready!
                    <small>All details are correct</small>
                </div>

                <div class="bill-quick-summary">
                    <h3>📊 Quick Summary</h3>
                    <p>Total Milk:
                        <strong>${totalMilk.toFixed(2)} Ltr</strong>
                    </p>
                    <p>Total Amount:
                        <strong>₹ ${totalAmount.toFixed(2)}</strong>
                    </p>
                </div>
            </div>

            <div class="bill-main-panel">

                <div class="bill-invoice-heading">
                    <div>
                        <h2>🧾 MILK INVOICE</h2>
                        <p>Shivalkar Natural Dairy Farm</p>
                    </div>

                    <div>
                        <p>Bill No.: <strong>${billNumber}</strong></p>
                        <p>Date: <strong>${billDate}</strong></p>
                    </div>
                </div>

                <div class="bill-table-wrapper">
                    <table class="premium-bill-table">
                        <thead>
                            <tr>
                                <th>S.No.</th>
                                <th>Particulars</th>
                                <th>Quantity</th>
                                <th>Rate (₹)</th>
                                <th>Amount (₹)</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${regularRow}
                            ${extraRow}
                            ${notTakenRow}
                        </tbody>
                    </table>
                </div>

                <div class="bill-total-cards">
                    <div>
                        🥛 Total Milk
                        <strong>${totalMilk.toFixed(2)} Ltr</strong>
                    </div>

                    <div>
                        💰 Total Amount
                        <strong>₹ ${totalAmount.toFixed(2)}</strong>
                    </div>

                    <div>
                        💳 Paid Amount
                        <strong>Payment data pending</strong>
                    </div>

                    <div>
                        ⚠️ Balance Amount
                        <strong>Payment data pending</strong>
                    </div>
                </div>

                <div class="bill-lower-section">
                    <div class="bill-payment-details">
                        <h3>💳 Payment Details</h3>
                        <p>Payment History will be added</p>
                    </div>

                    <div class="bill-remarks">
                        <h3>📝 Remarks</h3>
                        <p>धन्यवाद!</p>
                        <p>आपका विश्वास ही हमारी ताकत है।</p>
                    </div>
                </div>

                <div class="bill-action-buttons">
                    <button id="downloadCustomerBillPDF"
                        type="button" onclick="window.print()">
                        📄 Download / Print Bill
                    </button>

                    <button id="printCustomerBill"
                        type="button" onclick="window.print()">
                        🖨️ Print Bill
                    </button>
                </div>
            </div>
        </div>

        <div class="premium-bill-footer">
            ❤️ Shivalkar Natural Dairy Farm
            <br>
            Quality Milk • Trusted Service
        </div>

    </div>
`;

// Bill Form बंद करें
billModal.hidden = true;

// अलग Bill Popup खोलें
billViewModal.hidden = false;


    } catch (error) {

        console.error("Bill Generate Error:", error);

        output.innerHTML = `
            <p style="color:red;">
                Bill बनाने में समस्या आई। Console में Error देखें।
            </p>
        `;

    }

});


document.addEventListener("click", function(event) {

    if (
        event.target.id === "downloadCustomerBillPDF" ||
        event.target.id === "printCustomerBill"
    ) {
        window.print();
    }

});





/* =====================================
   CUSTOMER HISTORY CALENDAR
===================================== */

let historyCurrentMonth = new Date();
let historySelectedDate = "";

const historyPrevMonth = document.getElementById("historyPrevMonth");
const historyNextMonth = document.getElementById("historyNextMonth");
const historyMonthTitle = document.getElementById("historyMonthTitle");
const historyCalendarGrid = document.getElementById("historyCalendarGrid");

// PREVIOUS MONTH
historyPrevMonth.addEventListener("click", () => {
    historyCurrentMonth.setMonth(
        historyCurrentMonth.getMonth() - 1
    );

    renderHistoryCalendar();
});

// NEXT MONTH
historyNextMonth.addEventListener("click", () => {
    historyCurrentMonth.setMonth(
        historyCurrentMonth.getMonth() + 1
    );

    renderHistoryCalendar();
});

// CALENDAR RENDER WITH MONGODB RECORD COLORS
async function renderHistoryCalendar() {

    const year = historyCurrentMonth.getFullYear();
    const month = historyCurrentMonth.getMonth();

    historyMonthTitle.textContent =
        historyCurrentMonth.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    historyCalendarGrid.innerHTML = "Loading Calendar...";

    try {
        const response = await fetch(`${API_URL}/api/record`, {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Records Load Failed");
        }

        const result = await response.json();

        const records = Array.isArray(result)
            ? result
            : Array.isArray(result.data)
                ? result.data
                : [];

        // SELECTED CUSTOMER RECORDS
        const customerRecords = records.filter(record =>
            selectedDailyCustomer &&
            String(record.customerMongoId) ===
            String(selectedDailyCustomer._id)
        );
        console.log("ALL MONGODB RECORDS:", records);
console.log("SELECTED CUSTOMER:", selectedDailyCustomer);
console.log("FILTERED RECORDS:", customerRecords);


console.log("CUSTOMER RECORD DETAILS:", customerRecords.map(record => ({
    date: record.date,
    entryType: record.entryType,
    morningStatus: record.morningStatus,
    eveningStatus: record.eveningStatus,
    morningMilk: record.morningMilk,
    eveningMilk: record.eveningMilk
})));

        // DATE WISE SPECIAL RECORDS
        const specialDates = {};

        customerRecords.forEach(record => {

            const date = String(record.date || "").slice(0, 10);

            if (!date) return;

            if (!specialDates[date]) {
                specialDates[date] = [];
            }

            if (record.entryType === "extra") {
                specialDates[date].push("extra");
            }

            if (record.entryType === "notTaken") {

                const statuses = [
                    record.morningStatus,
                    record.eveningStatus
                ];

                if (statuses.includes("Reduced Milk")) {
                    specialDates[date].push("reduced");
                }

                if (
                    statuses.some(status =>
                        ["Leave", "Absent", "Not Taken"].includes(status)
                    )
                ) {
                    specialDates[date].push("notTaken");
                }
            }

            // OTHER SPECIAL RECORD TYPE
            if (
                record.entryType !== "regular" &&
                record.entryType !== "extra" &&
                record.entryType !== "notTaken"
            ) {
                specialDates[date].push("other");
            }
        });

        historyCalendarGrid.innerHTML = "";

        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            .forEach(day => {
                const cell = document.createElement("div");
                cell.textContent = day;
                cell.className = "history-calendar-day-name";
                historyCalendarGrid.appendChild(cell);
            });

        for (let i = 0; i < firstDay; i++) {
            const emptyCell = document.createElement("div");
            emptyCell.className = "history-calendar-empty";
            historyCalendarGrid.appendChild(emptyCell);
        }

        for (let day = 1; day <= totalDays; day++) {

            const cell = document.createElement("button");

            cell.type = "button";
            cell.textContent = day;
            cell.className = "history-calendar-date";

            const date = [
                year,
                String(month + 1).padStart(2, "0"),
                String(day).padStart(2, "0")
            ].join("-");

            const types = specialDates[date] || [];
            console.log("Calendar Date:", date);
console.log("Special Types:", types);
console.log("Calendar Classes:", cell.className);

            if (types.includes("notTaken")) {
                cell.classList.add("calendar-not-taken");
            } else if (types.includes("extra")) {
                cell.classList.add("calendar-extra");
            } else if (types.includes("reduced")) {
                cell.classList.add("calendar-reduced");
            } else if (types.includes("other")) {
                cell.classList.add("calendar-other");
            }

            cell.addEventListener("click", () => {

                historySelectedDate = date;

                document.getElementById(
                    "historySelectedDateTitle"
                ).textContent = historySelectedDate;

            });

            historyCalendarGrid.appendChild(cell);
        }

    } catch (error) {
        console.error("HISTORY CALENDAR ERROR:", error);
        historyCalendarGrid.innerHTML =
            "<p>Calendar Records Load नहीं हुए।</p>";
    }
}

