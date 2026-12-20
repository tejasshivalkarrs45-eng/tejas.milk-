
require("dotenv").config({
    path: __dirname + "/.env"
});

const cron = require("node-cron");
let webpush;

async function initializeWebPush() {
    const webPushModule = await import("web-push");

    webpush = webPushModule.default || webPushModule;
           console.log("WEBPUSH TYPE:", typeof webpush);
console.log("SET VAPID TYPE:", typeof webpush.setVapidDetails);



   const webPushReady = (async () => {
    const webPushModule = await import("web-push");

    webpush = webPushModule.default || webPushModule;

   const webPushReady = (async () => {
    const module = await import("web-push");
    webpush = module.default || module;

    webpush.setVapidDetails(
        process.env.VAPID_SUBJECT,
        vapidPublicKey,
        process.env.VAPID_PRIVATE_KEY.trim()
    );

    console.log("WEB PUSH INITIALIZED SUCCESSFULLY");
})();

    console.log("WEB PUSH INITIALIZED SUCCESSFULLY");
})();

    console.log("WEB PUSH INITIALIZED SUCCESSFULLY");
}

const webPushReady = initializeWebPush();




// =====================================
// WEB PUSH CONFIGURATION
// =====================================

const vapidPublicKey = process.env.VAPID_PUBLIC_KEY.trim();

console.log("VAPID SUBJECT:", process.env.VAPID_SUBJECT);
console.log("KEY LENGTH:", vapidPublicKey.length);
console.log("KEY FORMAT VALID:", /^[A-Za-z0-9_-]+$/.test(vapidPublicKey));
console.log(
    "KEY DECODED LENGTH:",
    Buffer.from(vapidPublicKey, "base64url").length
);
console.log("PRIVATE KEY PRESENT:", !!process.env.VAPID_PRIVATE_KEY);



const cors = require("cors");

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const crypto = require("crypto");

const app = express();

app.set("trust proxy", 1);
app.use(express.json());


app.use(cors({
    origin: true,
    credentials: true
}));

// Frontend files
app.use(express.static(path.join(__dirname, "..")));

// Dashboard sessions
const activeSessions = new Map();
const SESSION_DURATION = 12 * 60 * 60 * 1000;

// Cookie से Token निकालना
function getToken(req) {
    const cookie = req.headers.cookie || "";
    const match = cookie.match(/(?:^|;\s*)dashboard_token=([^;]+)/);
    return match ? match[1] : null;
}

// Session जाँचना
function isValidSession(req) {
    const token = getToken(req);

    if (!token || !activeSessions.has(token)) {
        return false;
    }

    const expiresAt = activeSessions.get(token);

    if (Date.now() > expiresAt) {
        activeSessions.delete(token);
        return false;
    }

    return true;
}

// Protected API
function requireDashboard(req, res, next) {
    if (!isValidSession(req)) {
        return res.status(401).json({
            success: false,
            message: "कृपया दोबारा Login करें।"
        });
    }

    next();
}

// Dashboard page protection
app.use("/dashboard", (req, res, next) => {
    if (!isValidSession(req)) {
      return res.redirect("/");
    }

    res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    next();
});

// index  page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../index/index.html"));
});

// Dashboard index
app.post("/api/dashboard-login", (req, res) => {
    const enteredPassword = req.body.password;
    const correctPassword = process.env.DASHBOARD_PASSWORD;

    if (!correctPassword) {
        return res.status(500).json({
            success: false,
            message: "Server पर Dashboard Password सेट नहीं है।"
        });
    }

    if (enteredPassword !== correctPassword) {
        return res.status(401).json({
            success: false,
            message: "गलत पासवर्ड!"
        });
    }

    const token = crypto.randomBytes(32).toString("hex");



    activeSessions.set(
        token,
        Date.now() + SESSION_DURATION
    );

const isProduction = process.env.NODE_ENV === "production";

res.setHeader(
    "Set-Cookie",
    `dashboard_token=${token}; HttpOnly; Path=/; SameSite=${isProduction ? "None" : "Lax"}${isProduction ? "; Secure" : ""}; Max-Age=43200`
);

    res.json({
        success: true,
        message: "Login सफल!"
    });
});

// Dashboard Session Check
app.get("/api/dashboard-check", requireDashboard, (req, res) => {
    res.json({ success: true });
});

// Dashboard Logout
app.post("/api/dashboard-exit", (req, res) => {
    const token = getToken(req);

    if (token) {
        activeSessions.delete(token);
    }

    const secureCookie =
        process.env.NODE_ENV === "production" ? "; Secure" : "";

    res.setHeader(
        "Set-Cookie",
        `dashboard_token=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureCookie}`
    );

    res.json({ success: true });
});

// MongoDB Schemas
const recordSchema = new mongoose.Schema({}, {
    strict: false,
    timestamps: true
});

const supplierSchema = new mongoose.Schema({}, {
    strict: false,
    timestamps: true
});

// MongoDB Models
const Record = mongoose.models.Record ||
    mongoose.model("Record", recordSchema);
    // =====================================
// CUSTOMER BILLING SCHEMA
// =====================================
// =====================================
// CUSTOMER BILLING SCHEMA
// =====================================

const billSchema = new mongoose.Schema({

    billNumber: {
        type: String,
        required: true,
        unique: true
    },

    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true
    },

    customerCode: String,
    customerName: String,
    customerMobile: String,
    customerAddress: String,

    billType: {
        type: String,
        enum: ["Monthly", "Custom", "Final Settlement"],
        required: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true
    },

    dailyDetails: [{
        date: Date,

        morning: {
            quantity: { type: Number, default: 0 },
            rate: { type: Number, default: 0 },
            amount: { type: Number, default: 0 },
            status: String
        },

        evening: {
            quantity: { type: Number, default: 0 },
            rate: { type: Number, default: 0 },
            amount: { type: Number, default: 0 },
            status: String
        },

        extraMilk: {
            quantity: { type: Number, default: 0 },
            rate: { type: Number, default: 0 },
            amount: { type: Number, default: 0 }
        },

        dailyTotal: { type: Number, default: 0 }
    }],

    regularMilkAmount: { type: Number, default: 0 },
    extraMilkAmount: { type: Number, default: 0 },
    notTakenDeduction: { type: Number, default: 0 },

    totalMilk: { type: Number, default: 0 },
    netMilkBill: { type: Number, default: 0 },

    deliveryCharges: { type: Number, default: 0 },

    previousBalance: { type: Number, default: 0 },

    payments: [{
        amount: { type: Number, required: true },
        paymentDate: { type: Date, default: Date.now },
        paymentMode: { type: String, default: "Cash" },
        note: String
    }],

    paymentReceived: { type: Number, default: 0 },

    advanceBalance: { type: Number, default: 0 },

    finalOutstanding: { type: Number, default: 0 },

    status: {
        type: String,
        enum: ["Generated", "Paid", "Partially Paid", "Unpaid", "Closed"],
        default: "Generated"
    },

    generatedAt: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true
});

const Bill = mongoose.models.Bill ||
    mongoose.model("Bill", billSchema);
    // ================= CUSTOMER PAYMENT SCHEMA =================

const customerPaymentSchema = new mongoose.Schema({
    customerMongoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true
    },

    customerCode: {
        type: String,
        default: ""
    },

    customerName: {
        type: String,
        default: ""
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01
    },

    paymentDate: {
        type: Date,
        default: Date.now
    },

    paymentMode: {
        type: String,
        enum: ["Cash", "UPI", "Other"],
        default: "Cash"
    },

    periodStart: {
        type: Date,
        default: null
    },

    periodEnd: {
        type: Date,
        default: null
    },

    periodLabel: {
        type: String,
        default: ""
    },

    note: {
        type: String,
        default: ""
    }

}, {
    timestamps: true
});

const CustomerPayment = mongoose.models.CustomerPayment ||
    mongoose.model("CustomerPayment", customerPaymentSchema);

// =====================================
// AUTO COUNTER SCHEMA
// =====================================

const counterSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },

    sequence: {
        type: Number,
        default: 0
    }
});

const Counter = mongoose.models.Counter ||
    mongoose.model("Counter", counterSchema);

const Supplier = mongoose.models.Supplier ||
    mongoose.model("Supplier", supplierSchema);
// NEW CUSTOMER MODEL
// MORNING / EVENING MILK STATUS


const milkStatusSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ["Regular", "Leave", "Absent", "Reduced"],
        default: "Regular"
    },

    leaveStartDate: {
        type: Date,
        default: null
    },

    leaveEndDate: {
        type: Date,
        default: null
    },

    resumeDate: {
        type: Date,
        default: null
    },
    scheduledStatus: {
    type: String,
    enum: ["Leave", "Absent", "Reduced", null],
    default: null
},

scheduledStartDate: {
    type: Date,
    default: null
},

    reducedQuantity: {
        type: Number,
        default: null,
        min: 0
    },

    history: [{
        status: {
            type: String,
            enum: ["Regular", "Leave", "Absent", "Reduced"]
        },
        startDate: Date,
        endDate: Date,
        resumeDate: Date,
        quantity: Number,
        updatedAt: {
            type: Date,
            default: Date.now
        }
    }]
}, { _id: false });

const customerSchema = new mongoose.Schema({
    customerId: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    mobile: {
        type: String,
        default: ""
    },
    address: {
        type: String,
        default: ""
    },
    rate: {
        type: Number,
        required: true,
        min: 0
    },

    // REGULAR MILK SETTINGS
    morningMilk: {
        type: Number,
        default: 0,
        min: 0
    },
    eveningMilk: {
        type: Number,
        default: 0,
        min: 0
    },
    milkStartDate: {
        type: Date,
        default: null
    },

    // SEPARATE MORNING AND EVENING STATUS
    morningStatus: {
        type: milkStatusSchema,
        default: () => ({})
    },
    eveningStatus: {
        type: milkStatusSchema,
        default: () => ({})
    },

    status: {
        type: String,
        default: "Active"
    }
}, {
    timestamps: true
});

// GENERATE CUSTOMER ID

async function generateCustomerId() {
    const lastCustomer = await Customer.findOne()
        .sort({ createdAt: -1 });

    let nextNumber = 1;

    if (lastCustomer && lastCustomer.customerId) {
        const lastNumber = Number(
            lastCustomer.customerId.replace("SHV-", "")
        );

        nextNumber = lastNumber + 1;
    }

    return "SHV-" + String(nextNumber).padStart(4, "0");
}


 // ADD NEW CUSTOMER API

app.post("/api/customer", requireDashboard, async (req, res) => {
    try {
        const {
            name,
            mobile,
            address,
            rate,
            morningMilk,
            eveningMilk,
            milkStartDate
        } = req.body;

        if (!name?.trim() || rate === undefined || rate === null || rate === "") {
            return res.status(400).json({
                success: false,
                message: "Customer Name और Rate जरूरी हैं।"
            });
        }

        const customerRate = Number(rate);
        const morning = Number(morningMilk ?? 0);
        const evening = Number(eveningMilk ?? 0);

        if (!Number.isFinite(customerRate) || customerRate < 0) {
            return res.status(400).json({
                success: false,
                message: "सही Milk Rate दर्ज करें।"
            });
        }

        if (
            !Number.isFinite(morning) || morning < 0 ||
            !Number.isFinite(evening) || evening < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "सुबह और शाम की दूध मात्रा सही दर्ज करें।"
            });
        }

        let startDate = null;

        if (milkStartDate) {
            startDate = new Date(`${milkStartDate}T00:00:00.000Z`);

            if (
                !/^\d{4}-\d{2}-\d{2}$/.test(milkStartDate) ||
                Number.isNaN(startDate.getTime()) ||
                startDate.toISOString().slice(0, 10) !== milkStartDate
            ) {
                return res.status(400).json({
                    success: false,
                    message: "सही Milk Start Date दर्ज करें।"
                });
            }
        }

        const customerId = await generateCustomerId();

        const savedCustomer = await Customer.create({
            customerId,
            name: name.trim(),
            mobile: String(mobile || "").trim(),
            address: String(address || "").trim(),
            rate: customerRate,
            morningMilk: morning,
            eveningMilk: evening,
            milkStartDate: startDate
        });

        res.status(201).json({
            success: true,
            message: "Customer सफलतापूर्वक सेव हो गया।",
            data: savedCustomer
        });

    } catch (err) {
        console.error("Customer Save Error:", err);

        res.status(500).json({
            success: false,
            message: "Customer सेव नहीं हुआ।"
        });
    }
});
// GET ALL CUSTOMERS API

app.get("/api/customer", requireDashboard, async (req, res) => {
    try {
        const customers = await Customer.find()
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: customers
        });

    } catch (err) {
        console.error("Customer Load Error:", err);

        res.status(500).json({
            success: false,
            message: "Customer List लोड नहीं हुई।"
        });
    }
});

 // UPDATE CUSTOMER API

app.put("/api/customer/:id", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            mobile,
            address,
            rate,
            morningMilk,
            eveningMilk,
            milkStartDate
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Customer ID सही नहीं है।"
            });
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        const newRate = Number(rate);
        const morning = Number(morningMilk ?? 0);
        const evening = Number(eveningMilk ?? 0);

        if (
            !name?.trim() ||
            rate === undefined ||
            rate === null ||
            rate === "" ||
            !Number.isFinite(newRate) ||
            newRate < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "सही Customer Name और Rate दर्ज करें।"
            });
        }

        if (
            !Number.isFinite(morning) || morning < 0 ||
            !Number.isFinite(evening) || evening < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "सुबह और शाम की दूध मात्रा सही दर्ज करें।"
            });
        }

     let startDate = customer.milkStartDate;

if (milkStartDate) {
    startDate = new Date(`${milkStartDate}T00:00:00.000Z`);

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(milkStartDate) ||
        Number.isNaN(startDate.getTime()) ||
        startDate.toISOString().slice(0, 10) !== milkStartDate
    ) {
        return res.status(400).json({
            success: false,
            message: "सही Milk Start Date दर्ज करें।"
        });
    }
}
        customer.name = name.trim();
        customer.mobile = String(mobile || "").trim();
        customer.address = String(address || "").trim();
        customer.rate = newRate;
        customer.morningMilk = morning;
        customer.eveningMilk = evening;
        customer.milkStartDate = startDate;

        await customer.save();

        res.json({
            success: true,
            message: "Customer सफलतापूर्वक Update हो गया।",
            data: customer
        });

    } catch (err) {
        console.error("Customer Update Error:", err);

        res.status(500).json({
            success: false,
            message: "Customer Update नहीं हुआ।"
        });
    }
});
// DELETE CUSTOMER API

app.delete("/api/customer/:id", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Customer ID सही नहीं है।"
            });
        }

        const deletedCustomer = await Customer.findByIdAndDelete(id);

        if (!deletedCustomer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        res.json({
            success: true,
            message: "Customer सफलतापूर्वक Delete हो गया।"
        });

    } catch (err) {
        console.error("Customer Delete Error:", err);

        res.status(500).json({
            success: false,
            message: "Customer Delete नहीं हुआ।"
        });
    }
});
// GET SINGLE CUSTOMER API

app.get("/api/customer/:id", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Customer ID सही नहीं है।"
            });
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        res.json({
            success: true,
            data: customer
        });

    } catch (err) {
        console.error("Customer Details Error:", err);

        res.status(500).json({
            success: false,
            message: "Customer की जानकारी लोड नहीं हुई।"
        });
    }
});

const Customer = mongoose.models.Customer ||
    mongoose.model("Customer", customerSchema);


// NOTIFICATION MODEL

const notificationSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true
    },
    customerName: {
        type: String,
        required: true
    },
   slot: {
    type: String,
    enum: ["morning", "evening", "both"],
    required: true
},
    type: {
        type: String,
        default: "Leave Expired"
    },
    message: {
        type: String,
        required: true
    },
    leaveEndDate: {
        type: Date,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// SAME LEAVE DUPLICATE NOTIFICATION रोकना

notificationSchema.index(
    { customerId: 1, slot: 1, leaveEndDate: 1, type: 1 },
    { unique: true }
);

const Notification = mongoose.models.Notification ||
    mongoose.model("Notification", notificationSchema);

// CUSTOMER MILK STATUS API
app.put("/api/customer/:id/milk-status", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;
        const { slot, status, startDate, endDate, quantity, resumeDate } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Customer ID सही नहीं है।"
            });
        }

        if (!["morning", "evening"].includes(slot)) {
            return res.status(400).json({
                success: false,
                message: "Morning या Evening चुनें।"
            });
        }

        if (!["Leave", "Absent", "Reduced", "Regular"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "सही Milk Status चुनें।"
            });
        }

        function parseDate(value) {
            if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                return null;
            }

            const date = new Date(`${value}T00:00:00.000Z`);

            if (
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !== value
            ) {
                return null;
            }

            return date;
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        const statusField = slot === "morning"
            ? "morningStatus"
            : "eveningStatus";

       if (!customer[statusField]) {
    customer[statusField] = {
        status: "Regular",
        history: []
    };
}

const currentStatus = customer[statusField];

if (!Array.isArray(currentStatus.history)) {
    currentStatus.history = [];
}

        let historyEntry = {
            status,
            updatedAt: new Date()
        };

        if (status === "Leave") {
            const from = parseDate(startDate);
            const to = parseDate(endDate);

            if (!from || !to || from > to) {
                return res.status(400).json({
                    success: false,
                    message: "Leave की सही Start और End Date दर्ज करें।"
                });
            }
const today = new Date();
today.setUTCHours(0, 0, 0, 0);

currentStatus.leaveStartDate = from;
currentStatus.leaveEndDate = to;
currentStatus.resumeDate = null;
currentStatus.reducedQuantity = null;

if (from <= today) {
    currentStatus.status = "Leave";
    currentStatus.scheduledStatus = null;
    currentStatus.scheduledStartDate = null;
} else {
    currentStatus.scheduledStatus = "Leave";
    currentStatus.scheduledStartDate = from;
}

            historyEntry.startDate = from;
            historyEntry.endDate = to;
        }

        if (status === "Absent") {
    const from = parseDate(startDate);

    if (!from) {
        return res.status(400).json({
            success: false,
            message: "Absent की सही Start Date दर्ज करें।"
        });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    currentStatus.leaveStartDate = null;
    currentStatus.leaveEndDate = null;
    currentStatus.resumeDate = null;
    currentStatus.reducedQuantity = null;

    if (from <= today) {
        currentStatus.status = "Absent";
        currentStatus.scheduledStatus = null;
        currentStatus.scheduledStartDate = null;
    } else {
        currentStatus.scheduledStatus = "Absent";
        currentStatus.scheduledStartDate = from;
    }

    historyEntry.startDate = from;
}

     if (status === "Reduced") {
    const from = parseDate(startDate);
    const reduced = Number(quantity);

    if (
        !from ||
        quantity === undefined ||
        quantity === null ||
        quantity === "" ||
        !Number.isFinite(reduced) ||
        reduced < 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Reduced Quantity और Start Date सही दर्ज करें।"
        });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    currentStatus.leaveStartDate = null;
    currentStatus.leaveEndDate = null;
    currentStatus.resumeDate = null;

    if (from <= today) {
        currentStatus.status = "Reduced";
        currentStatus.reducedQuantity = reduced;
        currentStatus.scheduledStatus = null;
        currentStatus.scheduledStartDate = null;
    } else {
        currentStatus.scheduledStatus = "Reduced";
        currentStatus.scheduledStartDate = from;
        currentStatus.reducedQuantity = reduced;
    }

    historyEntry.startDate = from;
    historyEntry.quantity = reduced;
}
        if (status === "Regular") {
            const resumed = parseDate(resumeDate);

            if (!resumed) {
                return res.status(400).json({
                    success: false,
                    message: "सही Resume Date दर्ज करें।"
                });
            }

            currentStatus.status = "Regular";
            currentStatus.resumeDate = resumed;
            currentStatus.leaveStartDate = null;
            currentStatus.leaveEndDate = null;
            currentStatus.reducedQuantity = null;

            historyEntry.startDate = resumed;
            historyEntry.resumeDate = resumed;
        }

        currentStatus.history.push(historyEntry);

        customer.markModified(statusField);
        await customer.save();

        res.json({
            success: true,
            message: `${slot === "morning" ? "Morning" : "Evening"} Status Update हो गया।`,
            data: customer
        });

    } catch (err) {
        console.error("Milk Status Update Error:", err);

        res.status(500).json({
            success: false,
            message: "Milk Status Update नहीं हुआ।"
        });
    }
});

// SCHEDULED MILK STATUS API
app.post("/api/scheduler/milk-status", async (req, res) => {
    try {
        const secret = req.headers["x-scheduler-secret"];
        const savedSecret = process.env.SCHEDULER_SECRET;

        if (
            !secret ||
            !savedSecret ||
            Buffer.byteLength(secret) !== Buffer.byteLength(savedSecret) ||
            !crypto.timingSafeEqual(
                Buffer.from(secret),
                Buffer.from(savedSecret)
            )
        ) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        await applyScheduledMilkStatus();

       


res.json({
    success: true,
    message: "Scheduled Milk Status Check Completed"
});
    } catch (error) {
        console.error("Scheduler API Error:", error);

        res.status(500).json({
            success: false,
            message: "Scheduler Check Failed"
        });
    }
});


// MORNING MILK SCHEDULER API
app.post("/api/scheduler/morning-entry", async (req, res) => {
    try {
        const secret = req.headers["x-scheduler-secret"];
        const savedSecret = process.env.SCHEDULER_SECRET;

        if (
            !secret ||
            !savedSecret ||
            Buffer.byteLength(secret) !== Buffer.byteLength(savedSecret) ||
            !crypto.timingSafeEqual(
                Buffer.from(secret),
                Buffer.from(savedSecret)
            )
        ) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        await applyScheduledMilkStatus();

        const result = await generateMorningMilkRecords();

        res.json({
            success: true,
            message: "Morning Milk Entry Completed",
            data: result
        });

    } catch (error) {
        console.error("Morning Scheduler Error:", error);

        res.status(500).json({
            success: false,
            message: "Morning Entry Failed"
        });
    }
});


// EVENING MILK SCHEDULER API
app.post("/api/scheduler/evening-entry", async (req, res) => {
    try {
        const secret = req.headers["x-scheduler-secret"];
        const savedSecret = process.env.SCHEDULER_SECRET;

        if (
            !secret ||
            !savedSecret ||
            Buffer.byteLength(secret) !== Buffer.byteLength(savedSecret) ||
            !crypto.timingSafeEqual(
                Buffer.from(secret),
                Buffer.from(savedSecret)
            )
        ) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        await applyScheduledMilkStatus();

        const result = await generateEveningMilkRecords();

        res.json({
            success: true,
            message: "Evening Milk Entry Completed",
            data: result
        });

    } catch (error) {
        console.error("Evening Scheduler Error:", error);

        res.status(500).json({
            success: false,
            message: "Evening Entry Failed"
        });
    }
});
// APPLY SCHEDULED MILK STATUS
async function applyScheduledMilkStatus() {
    try {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const customers = await Customer.find({
            $or: [
                { "morningStatus.scheduledStartDate": { $lte: today } },
                { "eveningStatus.scheduledStartDate": { $lte: today } }
            ]
        });

        for (const customer of customers) {
            for (const slot of ["morningStatus", "eveningStatus"]) {
                const currentStatus = customer[slot];

                if (
                    currentStatus &&
                    currentStatus.scheduledStatus &&
                    currentStatus.scheduledStartDate &&
                    new Date(currentStatus.scheduledStartDate) <= today
                ) {
                    currentStatus.status = currentStatus.scheduledStatus;
                    currentStatus.scheduledStatus = null;
                    currentStatus.scheduledStartDate = null;
                }
            }

            customer.markModified("morningStatus");
            customer.markModified("eveningStatus");

            await customer.save();
        }

        console.log("Scheduled Milk Status Check Completed");
    } catch (error) {
        console.error("Scheduled Milk Status Error:", error);
    }
}
// INDIA DATE (IST)
function getIndiaDate() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

 // AUTOMATIC DAILY REGULAR MILK RECORD GENERATOR
async function generateDailyRegularRecords() {
    try {
        const today = getIndiaDate();
        console.log("GENERATOR TODAY:", today);
        console.log("TEST MODE: Daily Generator Started");
console.log("India Date:", today);

        const endOfToday = new Date(
            today + "T23:59:59.999+05:30"
        );

        const customers = await Customer.find({
            status: "Active",
            milkStartDate: { $lte: endOfToday }
        });

        let created = 0;
        let skipped = 0;

        for (const customer of customers) {

            // CHECK EXISTING REGULAR RECORD
            const existingRecord = await Record.findOne({
                customerMongoId: String(customer._id),
                date: today,
                entryType: "regular"
            });

            if (existingRecord) {
                skipped++;
                continue;
            }

            // CHECK NOT TAKEN ENTRY
            const notTaken = await Record.find({
                customerMongoId: String(customer._id),
                date: today,
                entryType: "notTaken"
            });

            const morningNotTaken = notTaken.some(
                record => record.notTakenMorning === true
            );

            const eveningNotTaken = notTaken.some(
                record => record.notTakenEvening === true
            );

            // MORNING STATUS
            const morningStatus =
                customer.morningStatus?.status || "Regular";

            let morningMilk = Number(customer.morningMilk) || 0;

            if (
                ["Leave", "Absent"].includes(morningStatus) ||
                morningNotTaken
            ) {
                morningMilk = 0;
            } else if (morningStatus === "Reduced") {
                morningMilk =
                    Number(customer.morningStatus?.reducedQuantity) || 0;
            }

            // EVENING STATUS
            const eveningStatus =
                customer.eveningStatus?.status || "Regular";

            let eveningMilk = Number(customer.eveningMilk) || 0;

            if (
                ["Leave", "Absent"].includes(eveningStatus) ||
                eveningNotTaken
            ) {
                eveningMilk = 0;
            } else if (eveningStatus === "Reduced") {
                eveningMilk =
                    Number(customer.eveningStatus?.reducedQuantity) || 0;
            }

            // TOTAL CALCULATION
            const totalMilk = morningMilk + eveningMilk;
            const rate = Number(customer.rate) || 0;
            const totalAmount = totalMilk * rate;
            // TEST MODE: PREVIEW ONLY
console.log("DAILY RECORD PREVIEW:", {
    customer: customer.name,
    customerId: customer.customerId,
    date: today,
    morningMilk,
    eveningMilk,
    totalMilk,
    rate,
    totalAmount,
    savedToDatabase: false
});
            // TEST MODE: Database Save Block
const TEST_MODE = false;
if (TEST_MODE) {
    console.log("TEST MODE: Record Save Skipped");
    skipped++;
    continue;
}

            // SAVE DAILY RECORD
            await Record.create({
                entryType: "regular",
                autoGenerated: true,

                customerId: customer.customerId,
                customerMongoId: String(customer._id),
                customerName: customer.name,

                date: today,

                morningMilk,
                eveningMilk,
                totalMilk,

                rate,
                totalAmount
            });

            created++;
        }

        console.log("DAILY REGULAR RECORD GENERATOR:", {
            date: today,
            customers: customers.length,
            created,
            skipped
        });

        return {
            date: today,
            customers: customers.length,
            created,
            skipped
        };

    } catch (error) {
        console.error(
            "DAILY REGULAR RECORD GENERATOR ERROR:",
            error
        );

        throw error;
    }
}

 
 // MORNING ONLY MILK RECORD GENERATOR
async function generateMorningMilkRecords() {
    try {
        const today = getIndiaDate();

        const endOfToday = new Date(
            today + "T23:59:59.999+05:30"
        );

        const customers = await Customer.find({
            status: "Active",
            milkStartDate: { $lte: endOfToday }
        });

        let created = 0;
        let skipped = 0;

        for (const customer of customers) {

            // Existing regular record को overwrite नहीं करना
            const existingRecord = await Record.findOne({
                customerMongoId: String(customer._id),
                date: today,
                entryType: "regular"
            });

            if (existingRecord) {
                skipped++;
                continue;
            }

            const notTaken = await Record.find({
                customerMongoId: String(customer._id),
                date: today,
                entryType: "notTaken"
            });

            const morningNotTaken = notTaken.some(
                record => record.notTakenMorning === true
            );

            const morningStatus =
                customer.morningStatus?.status || "Regular";

            let morningMilk = Number(customer.morningMilk) || 0;

            if (
                ["Leave", "Absent"].includes(morningStatus) ||
                morningNotTaken
            ) {
                morningMilk = 0;
            } else if (morningStatus === "Reduced") {
                morningMilk =
                    Number(customer.morningStatus?.reducedQuantity) || 0;
            }

            const rate = Number(customer.rate) || 0;

            await Record.create({
                entryType: "regular",
                autoGenerated: true,

                customerId: customer.customerId,
                customerMongoId: String(customer._id),
                customerName: customer.name,

                date: today,

                morningMilk,
                eveningMilk: 0,

                totalMilk: morningMilk,
                rate,
                totalAmount: morningMilk * rate
            });

            created++;
        }

        console.log("MORNING MILK GENERATOR:", {
            date: today,
            customers: customers.length,
            created,
            skipped
        });

        return { date: today, created, skipped };

    } catch (error) {
        console.error("MORNING MILK GENERATOR ERROR:", error);
        throw error;
    }
}



// EVENING ONLY MILK RECORD GENERATOR
async function generateEveningMilkRecords() {
    try {
        const today = getIndiaDate();

        const endOfToday = new Date(
            today + "T23:59:59.999+05:30"
        );

        const customers = await Customer.find({
            status: "Active",
            milkStartDate: { $lte: endOfToday }
        });

        let created = 0;
        let updated = 0;
        let skipped = 0;

        for (const customer of customers) {

            const notTaken = await Record.find({
                customerMongoId: String(customer._id),
                date: today,
                entryType: "notTaken"
            });

            const eveningNotTaken = notTaken.some(
                record => record.notTakenEvening === true
            );

            const eveningStatus =
                customer.eveningStatus?.status || "Regular";

            let eveningMilk = Number(customer.eveningMilk) || 0;

            if (
                ["Leave", "Absent"].includes(eveningStatus) ||
                eveningNotTaken
            ) {
                eveningMilk = 0;
            } else if (eveningStatus === "Reduced") {
                eveningMilk =
                    Number(customer.eveningStatus?.reducedQuantity) || 0;
            }

            let record = await Record.findOne({
                customerMongoId: String(customer._id),
                date: today,
                entryType: "regular"
            });

            const rate = Number(customer.rate) || 0;

            if (record) {

                // Manual record को overwrite नहीं करना
                if (record.autoGenerated !== true) {
                    skipped++;
                    continue;
                }

                // Evening पहले generate हो चुकी है तो दोबारा न बदलें
                if (record.eveningAutoGenerated === true) {
                    skipped++;
                    continue;
                }

                // Morning मात्रा सुरक्षित रखें
                record.eveningMilk = eveningMilk;
                record.eveningAutoGenerated = true;

                record.totalMilk =
                    (Number(record.morningMilk) || 0) +
                    eveningMilk;

                record.totalAmount =
                    record.totalMilk * (Number(record.rate) || rate);

                await record.save();
                updated++;

            } else {

                const morningStatus =
                    customer.morningStatus?.status || "Regular";

                let morningMilk =
                    Number(customer.morningMilk) || 0;

                if (["Leave", "Absent"].includes(morningStatus)) {
                    morningMilk = 0;
                } else if (morningStatus === "Reduced") {
                    morningMilk =
                        Number(customer.morningStatus?.reducedQuantity) || 0;
                }

                await Record.create({
                    entryType: "regular",
                    autoGenerated: true,
                    morningAutoGenerated: true,
                    eveningAutoGenerated: true,

                    customerId: customer.customerId,
                    customerMongoId: String(customer._id),
                    customerName: customer.name,

                    date: today,

                    morningMilk,
                    eveningMilk,

                    totalMilk: morningMilk + eveningMilk,
                    rate,
                    totalAmount: (morningMilk + eveningMilk) * rate
                });

                created++;
            }
        }

        console.log("EVENING MILK GENERATOR:", {
            date: today,
            customers: customers.length,
            created,
            updated,
            skipped
        });

        return {
            date: today,
            created,
            updated,
            skipped
        };

    } catch (error) {
        console.error("EVENING MILK GENERATOR ERROR:", error);
        throw error;
    }
}

// ===== TODAY MORNING / EVENING RECOVERY API =====
app.post(
    "/api/records/recover-today",
    requireDashboard,
    async (req, res) => {
        try {
            await applyScheduledMilkStatus();

            const indiaTime = new Date().toLocaleTimeString(
                "en-GB",
                {
                    timeZone: "Asia/Kolkata",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }
            );

            const currentMinutes =
                Number(indiaTime.split(":")[0]) * 60 +
                Number(indiaTime.split(":")[1]);

            let morningResult = null;
            let eveningResult = null;

            // सुबह 8 बजे के बाद Morning Recovery
            if (currentMinutes >= 8 * 60) {
                morningResult =
                    await generateMorningMilkRecords();
            }

            // रात 9 बजे के बाद Evening Recovery
            if (currentMinutes >= 21 * 60) {
                eveningResult =
                    await generateEveningMilkRecords();
            }

            res.json({
                success: true,
                message: "Today's Recovery Completed",
                morning: morningResult,
                evening: eveningResult
            });

        } catch (error) {
            console.error("TODAY RECOVERY API ERROR:", error);

            res.status(500).json({
                success: false,
                message: "Today's Recovery Failed"
            });
        }
    }
);

async function generateRegularRecordsForDate(date) {
    try {
        let created = 0;
        let skipped = 0;

        const endOfDate = new Date(
            date + "T23:59:59.999+05:30"
        );

        const customers = await Customer.find({
            status: "Active",
            milkStartDate: { $lte: endOfDate }
        });

        for (const customer of customers) {

            // Already existing regular record
            const existingRecord = await Record.findOne({
                customerMongoId: String(customer._id),
                date: date,
                entryType: "regular"
            });

            if (existingRecord) {
                skipped++;
                continue;
            }

            // Milk status history for the selected date
            function getStatusForDate(slot) {
                const current = customer[slot + "Status"];
                const history = current?.history || [];

                let status = "Regular";
                let quantity = Number(customer[slot + "Milk"]) || 0;

                const entries = [...history].sort((a, b) =>
                    String(a.startDate || "").localeCompare(
                        String(b.startDate || "")
                    )
                );

                for (const item of entries) {
                    if (!item.startDate || item.startDate > date) {
                        continue;
                    }

                    if (
                        item.endDate &&
                        date > item.endDate
                    ) {
                        continue;
                    }

                    status = item.status || "Regular";

                    if (status === "Reduced") {
                        quantity = Number(item.quantity) || 0;
                    } else if (status === "Regular") {
                        quantity =
                            Number(customer[slot + "Milk"]) || 0;
                    }
                }

                return { status, quantity };
            }

            const morning = getStatusForDate("morning");
            const evening = getStatusForDate("evening");

            let morningMilk = morning.quantity;
            let eveningMilk = evening.quantity;

            if (["Leave", "Absent"].includes(morning.status)) {
                morningMilk = 0;
            }

            if (["Leave", "Absent"].includes(evening.status)) {
                eveningMilk = 0;
            }

            // Date-specific extra status entries
            const notTaken = await Record.find({
                customerMongoId: String(customer._id),
                date: date,
                entryType: "notTaken"
            });

            if (
                notTaken.some(r => r.notTakenMorning === true)
            ) {
                morningMilk = 0;
            }

            if (
                notTaken.some(r => r.notTakenEvening === true)
            ) {
                eveningMilk = 0;
            }

            const totalMilk = morningMilk + eveningMilk;
            const rate = Number(customer.rate) || 0;

            await Record.create({
                entryType: "regular",
                autoGenerated: true,
                recoveryGenerated: true,

                customerId: customer.customerId,
                customerMongoId: String(customer._id),
                customerName: customer.name,

                date: date,
                morningMilk,
                eveningMilk,
                totalMilk,
                rate,
                totalAmount: totalMilk * rate
            });

            created++;
        }

        return {
            date,
            customers: customers.length,
            created,
            skipped
        };

    } catch (error) {
        console.error(
            "RECOVERY DATE GENERATOR ERROR:",
            date,
            error
        );

        throw error;
    }
}


app.post(
    "/api/records/recover-current-month",
    requireDashboard,
    async (req, res) => {
        try {
            const result =
                await recoverCurrentMonthRegularRecords();

            res.json({
                success: true,
                message: "Monthly records recovery completed",
                ...result
            });

        } catch (error) {
            console.error("MONTHLY RECOVERY API ERROR:", error);

            res.status(500).json({
                success: false,
                message: "Monthly records recovery failed"
            });
        }
    }
);


// TODAY'S MORNING / EVENING RECOVERY API
app.post(
    "/api/records/recover-today",
    requireDashboard,
    async (req, res) => {
        try {
            await applyScheduledMilkStatus();

            const indiaTime = new Date().toLocaleTimeString(
                "en-GB",
                {
                    timeZone: "Asia/Kolkata",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }
            );

            const currentMinutes =
                Number(indiaTime.split(":")[0]) * 60 +
                Number(indiaTime.split(":")[1]);

            let morningResult = null;
            let eveningResult = null;

            // Morning Recovery: 8 AM के बाद
            if (currentMinutes >= 8 * 60) {
                morningResult =
                    await generateMorningMilkRecords();
            }

            // Evening Recovery: 9 PM के बाद
            if (currentMinutes >= 21 * 60) {
                eveningResult =
                    await generateEveningMilkRecords();
            }

            res.json({
                success: true,
                message: "Today's Recovery Completed",
                morning: morningResult,
                evening: eveningResult
            });

        } catch (error) {
            console.error("TODAY RECOVERY API ERROR:", error);

            res.status(500).json({
                success: false,
                message: "Today's Recovery Failed"
            });
        }
    }
);



async function recoverCurrentMonthRegularRecords() {
    try {
        const today = getIndiaDate();
        const [year, month] = today.split("-").map(Number);

        const firstDay = `${year}-${String(month).padStart(2, "0")}-01`;

        let created = 0;
        let skipped = 0;

        console.log("MONTHLY RECOVERY START:", firstDay, "TO", today);

        for (
            let current = new Date(`${firstDay}T12:00:00+05:30`);
           current < new Date(`${today}T12:00:00+05:30`);
            current.setDate(current.getDate() + 1)
        ) {
            const date = [
                current.getFullYear(),
                String(current.getMonth() + 1).padStart(2, "0"),
                String(current.getDate()).padStart(2, "0")
            ].join("-");

            const result = await generateRegularRecordsForDate(date);

            created += result.created;
            skipped += result.skipped;
        }

        console.log("MONTHLY RECOVERY COMPLETE:", {
            firstDay,
            today,
            created,
            skipped
        });

        return { firstDay, today, created, skipped };

    } catch (error) {
        console.error("MONTHLY RECOVERY ERROR:", error);
        throw error;
    }
}

// NEW SUPPLIER PERSONAL ID MODEL
const supplierProfileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    mobile: {
        type: String,
        default: ""
    },
    email: {
        type: String,
        default: ""
    },
    rate: {
        type: Number,
        required: true,
        min: 0
    },

openingBalance: {
    type: Number,
    default: 0,
    min: 0
},

    rateHistory: [{
        rate: {
            type: Number,
            required: true
        },
        effectiveFrom: {
            type: Date,
            default: Date.now
        }
    }],
    status: {
        type: String,
        default: "Active"
    }
}, {
    timestamps: true
});

const SupplierProfile = mongoose.models.SupplierProfile ||
    mongoose.model("SupplierProfile", supplierProfileSchema);

// DAILY MILK ENTRY MODEL
const milkEntrySchema = new mongoose.Schema({
    supplierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SupplierProfile",
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    morning: {
        type: Number,
        default: 0,
        min: 0
    },
    evening: {
        type: Number,
        default: 0,
        min: 0
    },
    rate: {
        type: Number,
        required: true,
        min: 0
    },
    totalMilk: {
        type: Number,
        required: true,
        min: 0
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    }
}, {
    timestamps: true
});

const MilkEntry = mongoose.models.MilkEntry ||
    mongoose.model("MilkEntry", milkEntrySchema);

// SUPPLIER PAYMENT MODEL
const paymentSchema = new mongoose.Schema({
    supplierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SupplierProfile",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    date: {
        type: Date,
        default: Date.now
    },
    paymentMode: {
        type: String,
        default: "Cash"
    },
    note: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const Payment = mongoose.models.Payment ||
    mongoose.model("Payment", paymentSchema);

// GET ALL MILK RECORDS FOR CUSTOMER BILL
app.get("/api/record", requireDashboard, async (req, res) => {
    try {
        const records = await Record.find().sort({ date: 1 });

        res.json({
            success: true,
            data: records
        });

    } catch (err) {
        console.error("Get Records Error:", err);

        res.status(500).json({
            success: false,
            message: "Records Load Failed"
        });
    }
});

 // Save Record
app.post("/api/record", requireDashboard, async (req, res) => {
    try {
        const recordData = req.body;

        // MILK STATUS MANAGEMENT
        if (recordData.entryType === "notTaken") {

            const {
                customerMongoId,
                customerId,
                customerName,
                date,
                morningStatus,
                eveningStatus,
                morningReducedQuantity,
                eveningReducedQuantity
            } = recordData;

            const allowedStatuses = [
                "Leave",
                "Absent",
                "Not Taken",
                "Reduced Milk"
            ];

            if (!customerMongoId || !date) {
                return res.status(400).json({
                    success: false,
                    message: "Customer और Date जरूरी हैं।"
                });
            }

            // FIND CUSTOMER
            const customer = await Customer.findById(customerMongoId);

            if (!customer) {
                return res.status(404).json({
                    success: false,
                    message: "Customer नहीं मिला।"
                });
            }

            // FIND EXISTING REGULAR RECORD
            let regularRecord = await Record.findOne({
                customerMongoId: String(customerMongoId),
                date: date,
                entryType: "regular"
            });

            // CREATE DAILY RECORD IF NOT EXISTS
            if (!regularRecord) {
                regularRecord = await Record.create({
                    entryType: "regular",
                    autoGenerated: true,
                    customerId: customer.customerId,
                    customerMongoId: String(customer._id),
                    customerName: customer.name,
                    date: date,
                    morningMilk: Number(customer.morningMilk) || 0,
                    eveningMilk: Number(customer.eveningMilk) || 0,
                    rate: Number(customer.rate) || 0
                });
            }

            const rate = Number(regularRecord.rate) || 0;

            // APPLY MORNING STATUS
            if (morningStatus) {

                if (!allowedStatuses.includes(morningStatus)) {
                    return res.status(400).json({
                        success: false,
                        message: "Morning Status गलत है।"
                    });
                }

                if (morningStatus === "Reduced Milk") {
                    const quantity = Number(morningReducedQuantity);

                    if (!Number.isFinite(quantity) || quantity < 0) {
                        return res.status(400).json({
                            success: false,
                            message: "Morning Reduced Quantity सही भरें।"
                        });
                    }

                    regularRecord.morningMilk = quantity;

                } else {
                    regularRecord.morningMilk = 0;
                }
            }

            // APPLY EVENING STATUS
            if (eveningStatus) {

                if (!allowedStatuses.includes(eveningStatus)) {
                    return res.status(400).json({
                        success: false,
                        message: "Evening Status गलत है।"
                    });
                }

                if (eveningStatus === "Reduced Milk") {
                    const quantity = Number(eveningReducedQuantity);

                    if (!Number.isFinite(quantity) || quantity < 0) {
                        return res.status(400).json({
                            success: false,
                            message: "Evening Reduced Quantity सही भरें।"
                        });
                    }

                    regularRecord.eveningMilk = quantity;

                } else {
                    regularRecord.eveningMilk = 0;
                }
            }

            // RECALCULATE TOTAL
            regularRecord.totalMilk =
                (Number(regularRecord.morningMilk) || 0) +
                (Number(regularRecord.eveningMilk) || 0);

            regularRecord.totalAmount =
                regularRecord.totalMilk * rate;

            await regularRecord.save();

            // SAVE STATUS HISTORY
            const savedRecord = await Record.create({
                ...recordData,
                entryType: "notTaken",
                customerMongoId: String(customerMongoId),
                customerId: customerId || customer.customerId,
                customerName: customerName || customer.name
            });

            return res.json({
                success: true,
                message: "Milk Status सेव हुआ और Regular Record अपडेट हुआ।",
                data: savedRecord
            });
        }

        // OTHER RECORDS
        const savedRecord = await Record.create(recordData);

        res.json({
            success: true,
            message: "Record Saved",
            data: savedRecord
        });

    } catch (err) {
        console.error("Record Error:", err);

        res.status(500).json({
            success: false,
            message: "Record Save Failed"
        });
    }
});
// Get All Milk Records for Bill Generation
app.get("/api/record", requireDashboard, async (req, res) => {
    try {
        const records = await Record.find().sort({ date: 1 });

        res.json({
            success: true,
            data: records
        });
    } catch (err) {
        console.error("Get Records Error:", err);

        res.status(500).json({
            success: false,
            message: "Records Load Failed"
        });
    }
});

 // DELETE MILK STATUS / EXTRA MILK HISTORY
app.delete("/api/record/:id", requireDashboard, async (req, res) => {
    try {
        const historyRecord = await Record.findById(req.params.id);

        if (!historyRecord) {
            return res.status(404).json({
                success: false,
                message: "History Record नहीं मिला।"
            });
        }

        // EXTRA MILK HISTORY DELETE
        if (historyRecord.entryType === "extra") {
            await Record.findByIdAndDelete(historyRecord._id);

            return res.json({
                success: true,
                message: "Extra Milk History Delete हो गई।"
            });
        }

        // केवल Milk Status History के लिए आगे का Recalculate
        if (historyRecord.entryType !== "notTaken") {
            return res.status(400).json({
                success: false,
                message: "यह History Record Delete नहीं कर सकते।"
            });
        }

        const customerMongoId = historyRecord.customerMongoId;
        const date = historyRecord.date;

        const customer = await Customer.findById(customerMongoId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        await Record.findByIdAndDelete(historyRecord._id);

        const regularRecord = await Record.findOne({
            customerMongoId: String(customer._id),
            date: date,
            entryType: "regular"
        });

        if (regularRecord) {
            let morningMilk = Number(customer.morningMilk) || 0;
            let eveningMilk = Number(customer.eveningMilk) || 0;

            const remainingHistory = await Record.find({
                customerMongoId: String(customer._id),
                date: date,
                entryType: "notTaken"
            }).sort({ createdAt: 1, _id: 1 });

            for (const item of remainingHistory) {
                if (item.morningStatus) {
                    morningMilk =
                        item.morningStatus === "Reduced Milk"
                            ? Number(item.morningReducedQuantity) || 0
                            : 0;
                }

                if (item.eveningStatus) {
                    eveningMilk =
                        item.eveningStatus === "Reduced Milk"
                            ? Number(item.eveningReducedQuantity) || 0
                            : 0;
                }
            }

            const rate = Number(regularRecord.rate) || 0;

            regularRecord.morningMilk = morningMilk;
            regularRecord.eveningMilk = eveningMilk;
            regularRecord.totalMilk = morningMilk + eveningMilk;
            regularRecord.totalAmount = regularRecord.totalMilk * rate;

            await regularRecord.save();
        }

        res.json({
            success: true,
            message: "Milk Status History Delete हुई और Record Recalculate हुआ।"
        });

    } catch (err) {
        console.error("Delete Milk / History Error:", err);

        res.status(500).json({
            success: false,
            message: "History Delete नहीं हो सकी।"
        });
    }
});




 // Delete Record
app.delete("/api/record/:id", requireDashboard, async (req, res) => {
    try {
        const deletedRecord = await Record.findByIdAndDelete(req.params.id);

        if (!deletedRecord) {
            return res.status(404).json({
                success: false,
                message: "Record नहीं मिला।"
            });
        }

        res.json({
            success: true,
            message: "Record सफलतापूर्वक Delete हो गया।"
        });

    } catch (err) {
        console.error("Record Delete Error:", err);

        res.status(500).json({
            success: false,
            message: "Record Delete Failed"
        });
    }
});

// Update Record
app.put("/api/record/:id", requireDashboard, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Record ID"
            });
        }

        const updatedRecord = await Record.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedRecord) {
            return res.status(404).json({
                success: false,
                message: "Record नहीं मिला।"
            });
        }

        res.json({
            success: true,
            message: "Record सफलतापूर्वक Update हो गया।",
            data: updatedRecord
        });

    } catch (err) {
        console.error("Record Update Error:", err);

        res.status(500).json({
            success: false,
            message: "Record Update Failed"
        });
    }
});

// CREATE SUPPLIER PERSONAL ID

// CREATE SUPPLIER PERSONAL ID
app.post("/api/supplier-profile", requireDashboard, async (req, res) => {
    try {
        const { name, mobile, email, rate, openingBalance } = req.body;

        if (!name || rate === undefined || rate === null || rate === "") {
            return res.status(400).json({
                success: false,
                message: "Supplier Name और Rate जरूरी हैं।"
            });
        }

        const supplierRate = Number(rate);
        const oldBalance = Number(openingBalance || 0);

        if (!Number.isFinite(supplierRate) || supplierRate < 0) {
            return res.status(400).json({
                success: false,
                message: "सही Rate दर्ज करें।"
            });
        }

        if (!Number.isFinite(oldBalance) || oldBalance < 0) {
            return res.status(400).json({
                success: false,
                message: "सही Opening Balance दर्ज करें।"
            });
        }

        const savedProfile = await SupplierProfile.create({
            name: name.trim(),
            mobile: String(mobile || "").trim(),
            email: String(email || "").trim(),
            rate: supplierRate,
            openingBalance: oldBalance,
            rateHistory: [{
                rate: supplierRate,
                effectiveFrom: new Date()
            }]
        });

        res.status(201).json({
            success: true,
            message: "Supplier Personal ID बन गई।",
            data: savedProfile
        });

    } catch (err) {
        console.error("Supplier Profile Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier Personal ID नहीं बन पाई।"
        });
    }
});

// GET SINGLE SUPPLIER PERSONAL ID
app.get("/api/supplier-profile/:id", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const supplier = await SupplierProfile.findById(id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        res.json({
            success: true,
            data: supplier
        });

    } catch (err) {
        console.error("Supplier Profile Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier की जानकारी लोड नहीं हुई।"
        });
    }
});

// GET ALL SUPPLIER PERSONAL IDs
app.get("/api/supplier-profile", requireDashboard, async (req, res) => {
    try {
        const profiles = await SupplierProfile.find()
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: profiles
        });

    } catch (err) {
        console.error("Supplier Profile Load Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier List Load नहीं हुई।"
        });
    }
});


// EDIT SUPPLIER PERSONAL ID
app.put("/api/supplier-profile/:id", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, mobile, email, rate, openingBalance } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const supplier = await SupplierProfile.findById(id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        const newName = String(name || "").trim();
        const newRate = Number(rate);
        const newOpeningBalance = Number(openingBalance);

        if (!newName || !Number.isFinite(newRate) || newRate < 0 ||
            !Number.isFinite(newOpeningBalance) || newOpeningBalance < 0) {
            return res.status(400).json({
                success: false,
                message: "सही नाम, Rate और Opening Balance दर्ज करें।"
            });
        }

        supplier.name = newName;
        supplier.mobile = String(mobile || "").trim();
        supplier.email = String(email || "").trim();
        supplier.openingBalance = newOpeningBalance;

        // Rate बदलने पर ही Rate History अपडेट होगी
        if (newRate !== Number(supplier.rate)) {
            supplier.rate = newRate;

            supplier.rateHistory.push({
                rate: newRate,
                effectiveFrom: new Date()
            });
        }

        await supplier.save();

        res.json({
            success: true,
            message: "Supplier की जानकारी अपडेट हो गई।",
            data: supplier
        });

    } catch (err) {
        console.error("Supplier Update Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier अपडेट नहीं हुआ।"
        });
    }
});


// GET SUPPLIER MILK HISTORY
app.get("/api/milk-entry/:supplierId", requireDashboard, async (req, res) => {
    try {
        const { supplierId } = req.params;

        if (!mongoose.isValidObjectId(supplierId)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const supplier = await SupplierProfile.findById(supplierId);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        const entries = await MilkEntry.find({
            supplierId: supplierId
        }).sort({ date: -1, createdAt: -1 });

        res.json({
            success: true,
            data: entries
        });

    } catch (err) {
        console.error("Milk History Error:", err);

        res.status(500).json({
            success: false,
            message: "Milk History लोड नहीं हुई।"
        });
    }
});


// SAVE DAILY MILK ENTRY
app.post("/api/milk-entry", requireDashboard, async (req, res) => {
    try {
        const { supplierId, morning, evening } = req.body;

        if (!mongoose.isValidObjectId(supplierId)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const supplier = await SupplierProfile.findById(supplierId);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        const morningMilk = Number(morning);
        const eveningMilk = Number(evening);

        if (
            !Number.isFinite(morningMilk) ||
            !Number.isFinite(eveningMilk) ||
            morningMilk < 0 ||
            eveningMilk < 0 ||
            morningMilk + eveningMilk <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "सुबह या शाम का सही दूध दर्ज करें।"
            });
        }

        // Supplier ID से वर्तमान Rate लेना
        const currentRate = Number(supplier.rate);

        // कुल दूध और रकम अपने आप निकालना
        const totalMilk = morningMilk + eveningMilk;
        const amount = Number((totalMilk * currentRate).toFixed(2));
       const savedEntry = await MilkEntry.create({
            supplierId: supplier._id,
            date: new Date(),
            morning: morningMilk,
            evening: eveningMilk,
            rate: currentRate,
            totalMilk: totalMilk,
            amount: amount
        });

        res.status(201).json({
            success: true,
            message: "दूध की एंट्री सफलतापूर्वक सेव हो गई।",
            data: savedEntry
        });

    } catch (err) {
        console.error("Milk Entry Error:", err);

        res.status(500).json({
            success: false,
            message: "दूध की एंट्री सेव नहीं हुई।"
        });
    }
});

// UPDATE SUPPLIER OPENING BALANCE
app.put("/api/supplier-profile/:id/opening-balance", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;
        const openingBalance = Number(req.body.openingBalance);

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        if (
            req.body.openingBalance === undefined ||
            req.body.openingBalance === null ||
            req.body.openingBalance === "" ||
            !Number.isFinite(openingBalance) ||
            openingBalance < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "कृपया सही Opening Balance दर्ज करें।"
            });
        }

        const supplier = await SupplierProfile.findById(id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        supplier.openingBalance = openingBalance;
        await supplier.save();

        res.json({
            success: true,
            message: "Opening Balance सफलतापूर्वक Update हो गया।",
            data: supplier
        });

    } catch (err) {
        console.error("Opening Balance Update Error:", err);

        res.status(500).json({
            success: false,
            message: "Opening Balance Update नहीं हुआ।"
        });
    }
});


// UPDATE SUPPLIER RATE
app.put("/api/supplier-profile/:id/rate", requireDashboard, async (req, res) => {
    try {
        const { id } = req.params;
        const newRate = Number(req.body.rate);

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        if (
            req.body.rate === undefined ||
            req.body.rate === null ||
            req.body.rate === "" ||
            !Number.isFinite(newRate) ||
            newRate < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "कृपया सही नया Rate दर्ज करें।"
            });
        }

        const supplier = await SupplierProfile.findById(id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        supplier.rate = newRate;

        supplier.rateHistory.push({
            rate: newRate,
            effectiveFrom: new Date()
        });

        await supplier.save();

        res.json({
            success: true,
            message: "Supplier का नया Rate सफलतापूर्वक Update हो गया।",
            data: supplier
        });

    } catch (err) {
        console.error("Rate Update Error:", err);

        res.status(500).json({
            success: false,
            message: "Rate Update नहीं हुआ।"
        });
    }
});


// SAVE SUPPLIER PAYMENT

app.post("/api/payment", requireDashboard, async (req, res) => {
    try {
        const { supplierId, amount, paymentMode, note } = req.body;

        if (!mongoose.isValidObjectId(supplierId)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const paymentAmount = Number(amount);

        if (
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(paymentAmount) ||
            paymentAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "कृपया सही Payment राशि दर्ज करें।"
            });
        }

        const supplier = await SupplierProfile.findById(supplierId);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        const savedPayment = await Payment.create({
            supplierId: supplier._id,
            amount: paymentAmount,
            paymentMode: paymentMode || "Cash",
            note: note || "",
            date: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Payment सफलतापूर्वक सेव हो गया।",
            data: savedPayment
        });

    } catch (err) {
        console.error("Payment Save Error:", err);

        res.status(500).json({
            success: false,
            message: "Payment सेव नहीं हुआ।"
        });
    }
});

// ================= CUSTOMER PAYMENT SAVE API =================

app.post("/api/customer-payment", requireDashboard, async (req, res) => {
    try {
        const {
            customerMongoId,
            amount,
            paymentDate,
            paymentMode,
            periodStart,
            periodEnd,
            periodLabel,
            note
        } = req.body;

        if (!mongoose.isValidObjectId(customerMongoId)) {
            return res.status(400).json({
                success: false,
                message: "Customer ID सही नहीं है।"
            });
        }

        const paymentAmount = Number(amount);

        if (
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(paymentAmount) ||
            paymentAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "कृपया सही Payment राशि दर्ज करें।"
            });
        }

        const customer = await Customer.findById(customerMongoId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        const savedPayment = await CustomerPayment.create({
            customerMongoId: customer._id,
            customerCode: customer.customerId || "",
            customerName: customer.name || "",
            amount: paymentAmount,
            paymentDate: paymentDate || new Date(),
            paymentMode: paymentMode || "Cash",
            periodStart: periodStart || null,
            periodEnd: periodEnd || null,
            periodLabel: periodLabel || "",
            note: note || ""
        });

        res.status(201).json({
            success: true,
            message: "Customer Payment सफलतापूर्वक सेव हो गया।",
            data: savedPayment
        });

    } catch (err) {
        console.error("Customer Payment Save Error:", err);

        res.status(500).json({
            success: false,
            message: "Customer Payment सेव नहीं हुआ।"
        });
    }
});

// ================= CUSTOMER PAYMENT HISTORY API =================

app.get("/api/customer-payment/:customerId", requireDashboard, async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!mongoose.isValidObjectId(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Customer ID सही नहीं है।"
            });
        }

        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer नहीं मिला।"
            });
        }

        const payments = await CustomerPayment.find({
            customerMongoId: customer._id
        }).sort({ paymentDate: -1 });

        res.json({
            success: true,
            data: payments
        });

    } catch (err) {
        console.error("Customer Payment History Error:", err);

        res.status(500).json({
            success: false,
            message: "Payment History प्राप्त नहीं हुई।"
        });
    }
});
// GET SUPPLIER PAYMENT HISTORY
app.get("/api/payment/:supplierId", requireDashboard, async (req, res) => {
    try {
        const { supplierId } = req.params;

        if (!mongoose.isValidObjectId(supplierId)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const supplier = await SupplierProfile.findById(supplierId);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        const payments = await Payment.find({
            supplierId: supplierId
        }).sort({ date: -1, createdAt: -1 });

        res.json({
            success: true,
            data: payments
        });

    } catch (err) {
        console.error("Payment History Error:", err);

        res.status(500).json({
            success: false,
            message: "Payment History लोड नहीं हुई।"
        });
    }
});


// GET COMPLETE SUPPLIER ACCOUNT
app.get("/api/supplier-account/:supplierId", requireDashboard, async (req, res) => {
    try {
        const { supplierId } = req.params;

        if (!mongoose.isValidObjectId(supplierId)) {
            return res.status(400).json({
                success: false,
                message: "Supplier ID सही नहीं है।"
            });
        }

        const supplier = await SupplierProfile.findById(supplierId);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier नहीं मिला।"
            });
        }

        const [milkEntries, payments] = await Promise.all([
            MilkEntry.find({ supplierId }).sort({ date: -1 }),
            Payment.find({ supplierId }).sort({ date: -1 })
        ]);

        const totalMilk = milkEntries.reduce(
            (sum, item) => sum + Number(item.totalMilk || 0), 0
        );

        const totalAmount = milkEntries.reduce(
            (sum, item) => sum + Number(item.amount || 0), 0
        );

        const totalPaid = payments.reduce(
            (sum, item) => sum + Number(item.amount || 0), 0
        );

       const openingBalance = Number(supplier.openingBalance || 0);

const balance = Number(
    (openingBalance + totalAmount - totalPaid).toFixed(2)
);
        res.json({
            success: true,
            data: {
                supplier,
                openingBalance,
                totalMilk: Number(totalMilk.toFixed(2)),
                totalAmount: Number(totalAmount.toFixed(2)),
                totalPaid: Number(totalPaid.toFixed(2)),
                balance,
                milkEntries,
                payments
            }
        });

    } catch (err) {
        console.error("Supplier Account Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier का हिसाब लोड नहीं हुआ।"
        });
    }
});

// Save Supplier
app.post("/api/supplier", requireDashboard, async (req, res) => {
    try {
        const savedSupplier = await Supplier.create(req.body);

        res.json({
            success: true,
            message: "Supplier Saved",
            data: savedSupplier
        });
    } catch (err) {
        console.error("Supplier Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier Save Failed"
        });
    }
});

// Get Suppliers
app.get("/api/supplier", requireDashboard, async (req, res) => {
    try {
        const data = await Supplier.find().sort({ createdAt: -1 });
        res.json(data);
    } catch (err) {
        console.error("Supplier Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier Load Failed"
        });
    }
});

// Delete Supplier
app.delete("/api/supplier/:id", requireDashboard, async (req, res) => {
    try {
        const deletedSupplier = await Supplier.findByIdAndDelete(req.params.id);

        if (!deletedSupplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier Record नहीं मिला।"
            });
        }

        res.json({
            success: true,
            message: "Supplier Record सफलतापूर्वक Delete हो गया।"
        });

    } catch (err) {
        console.error("Supplier Delete Error:", err);

        res.status(500).json({
            success: false,
            message: "Supplier Delete Failed"
        });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await webPushReady;
console.log("WEB PUSH READY - SERVER STARTING");
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: "shivalkar_dairy"
        });

        console.log("MongoDB Connected Successfully!");


        // =====================================
// CREATE DASHBOARD NOTIFICATION
// =====================================

async function createDashboardNotification({
    title,
    message,
    type = "general",
    icon = "🔔",
    notificationKey
}) {
    try {
        if (notificationKey) {
            const exists = await DashboardNotification.findOne({
                notificationKey
            });

            if (exists) return exists;
        }

        return await DashboardNotification.create({
            title,
            message,
            type,
            icon,
            notificationKey
        });

    } catch (error) {
        console.error("Create Dashboard Notification Error:", error);
    }
}
        // =====================================
// DASHBOARD NOTIFICATION APIs
// =====================================

// GET ALL NOTIFICATIONS
app.get("/api/dashboard-notifications", requireDashboard, async (req, res) => {
    try {
        const notifications = await DashboardNotification
            .find()
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(notifications);
    } catch (error) {
        console.error("Notification Fetch Error:", error);
        res.status(500).json({
            success: false,
            message: "Notifications fetch failed"
        });
    }
});

// MARK ALL NOTIFICATIONS AS READ
app.patch("/api/dashboard-notifications/read-all", requireDashboard, async (req, res) => {
    try {
        await DashboardNotification.updateMany(
            { isRead: false },
            { $set: { isRead: true } }
        );

        res.json({
            success: true,
            message: "All notifications marked as read"
        });
    } catch (error) {
        console.error("Mark All Read Error:", error);
        res.status(500).json({
            success: false,
            message: "Mark all read failed"
        });
    }
});

// MARK SINGLE NOTIFICATION AS READ
app.patch("/api/dashboard-notifications/:id/read", requireDashboard, async (req, res) => {
    try {
        const notification = await DashboardNotification.findByIdAndUpdate(
            req.params.id,
            { $set: { isRead: true } },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.json({
            success: true,
            notification
        });
    } catch (error) {
        console.error("Single Notification Read Error:", error);
        res.status(500).json({
            success: false,
            message: "Notification update failed"
        });
    }
});

// CLEAR ALL NOTIFICATIONS
app.delete("/api/dashboard-notifications", requireDashboard, async (req, res) => {
    try {
        await DashboardNotification.deleteMany({});

        res.json({
            success: true,
            message: "All notifications cleared"
        });
    } catch (error) {
        console.error("Clear Notifications Error:", error);
        res.status(500).json({
            success: false,
            message: "Clear notifications failed"
        });
    }
});


// =====================================
// SAVE PUSH SUBSCRIPTION API
// =====================================

app.post("/api/push/subscribe", requireDashboard, async (req, res) => {
    try {
        const { subscription, deviceName } = req.body;

        if (!subscription || !subscription.endpoint) {
            return res.status(400).json({
                success: false,
                message: "Invalid push subscription"
            });
        }

        await PushSubscription.findOneAndUpdate(
            { endpoint: subscription.endpoint },
            {
                endpoint: subscription.endpoint,
                subscription,
                deviceName: deviceName || "Dairy Mobile"
            },
            { upsert: true, new: true }
        );

        res.json({
            success: true,
            message: "Push subscription saved"
        });

    } catch (error) {
        console.error("Push Subscribe Error:", error);

        res.status(500).json({
            success: false,
            message: "Push subscription save failed"
        });
    }
});



// =====================================
// TEST PUSH NOTIFICATION
// =====================================

app.post("/api/push/test", requireDashboard, async (req, res) => {
    try {
        const result = await sendPushNotification(
            "Test Notification 🐄",
            "Shivalkar Dairy की Push Notification सफलतापूर्वक टेस्ट हो रही है।"
        );

        if (result.success === 0) {
            return res.status(502).json({
                success: false,
                message: "Push Notification Failed",
                result
            });
        }

        res.json({
            success: true,
            message: "Push Notification Sent",
            result
        });

    } catch (error) {
        console.error("Test Push Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Test Push Failed",
            error: error.message
        });
    }
});

// =====================================
// SEND PUSH NOTIFICATION API
// =====================================

app.post("/api/push/send", requireDashboard, async (req, res) => {
    try {
        const { title, message, icon } = req.body;

        const subscriptions = await PushSubscription.find();

        const payload = JSON.stringify({
            title: title || "Shivalkar Natural Dairy Farm",
            message: message || "आपके Dairy Dashboard में नया अपडेट है।",
            icon: icon || "/dashboard/cow.png"
        });

        let sentCount = 0;

        for (const item of subscriptions) {
            try {
                await webpush.sendNotification(
                    item.subscription,
                    payload
                );

                sentCount++;
            } catch (pushError) {
                console.error("Push Send Error:", pushError.statusCode);

                if (pushError.statusCode === 404 || pushError.statusCode === 410) {
                    await PushSubscription.deleteOne({
                        _id: item._id
                    });
                }
            }
        }

        res.json({
            success: true,
            sentCount,
            message: "Push notifications processed"
        });

    } catch (error) {
        console.error("Push Notification API Error:", error);

        res.status(500).json({
            success: false,
            message: "Push notification send failed"
        });
    }
});



// =====================================
// TEST PUSH NOTIFICATION API
// =====================================


app.post("/api/push/send", requireDashboard, async (req, res) => {
    try {
        const { title, message, icon } = req.body;

        const subscriptions = await PushSubscription.find();

        console.log("Push Subscribers Found:", subscriptions.length);

        if (subscriptions.length === 0) {
            return res.json({
                success: false,
                sentCount: 0,
                failedCount: 0,
                message: "No Push Subscribers Found"
            });
        }

        const payload = JSON.stringify({
            title: title || "Shivalkar Natural Dairy Farm",
            message: message || "आपके Dairy Dashboard में नया अपडेट है।",
            icon: icon || "/dashboard/cow.png"
        });

        let sentCount = 0;
        let failedCount = 0;

        for (const item of subscriptions) {
            try {
                const response = await webpush.sendNotification(
                    item.subscription,
                    payload
                );

                sentCount++;

                console.log("Push Accepted:", response.statusCode);

            } catch (pushError) {
                failedCount++;

                console.error("Push Send Error:", {
                    statusCode: pushError.statusCode,
                    message: pushError.message
                });

                if (pushError.statusCode === 404 || pushError.statusCode === 410) {
                    await PushSubscription.deleteOne({
                        _id: item._id
                    });
                }
            }
        }

        res.json({
            success: sentCount > 0,
            sentCount,
            failedCount,
            total: subscriptions.length,
            message: sentCount > 0
                ? "Push Service Accepted Notification"
                : "All Push Notifications Failed"
        });

    } catch (error) {
        console.error("Push Notification API Error:", error);

        res.status(500).json({
            success: false,
            message: "Push notification send failed"
        });
    }
});



// =====================================
// DAILY DAIRY REMINDER PUSH NOTIFICATIONS
// =====================================

cron.schedule("0 8 * * *", async () => {
    await sendPushNotification(
        "Good Morning! 🌅",
        "Please update today's dairy milk records and manage your daily entries."
    );
}, {
    timezone: "Asia/Kolkata"
});

cron.schedule("0 12 * * *", async () => {
    await sendPushNotification(
        "Dairy Reminder! 🐄",
        "Please check your records, customer entries, and pending dairy work."
    );
}, {
    timezone: "Asia/Kolkata"
});

cron.schedule("0 20 * * *", async () => {
    await sendPushNotification(
        "Good Evening! 🌙",
        "Please complete today's dairy records and check pending bills and payments."
    );
}, {
    timezone: "Asia/Kolkata"
});
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("MongoDB Connection Error:", err);
        process.exit(1);
    }
}

startServer();


// =====================================
// DASHBOARD NOTIFICATION MODEL
// =====================================

const DashboardNotificationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    message: {
        type: String,
        required: true
    },

    type: {
        type: String,
        default: "general"
    },

    icon: {
        type: String,
        default: "🔔"
    },

    isRead: {
        type: Boolean,
        default: false
    },

    notificationKey: {
        type: String,
        unique: true,
        sparse: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const DashboardNotification = mongoose.model(
    "DashboardNotification",
    DashboardNotificationSchema
);

// =====================================
// PUSH SUBSCRIPTION MODEL
// =====================================

const PushSubscriptionSchema = new mongoose.Schema({
    endpoint: {
        type: String,
        required: true,
        unique: true
    },

    subscription: {
        type: Object,
        required: true
    },

    deviceName: {
        type: String,
        default: "Dairy Mobile"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const PushSubscription = mongoose.model(
    "PushSubscription",
    PushSubscriptionSchema
);

// =====================================
// SEND PUSH NOTIFICATION TO ALL DEVICES
// =====================================


async function sendPushNotification(title, message) {
    const subscriptions = await PushSubscription.find({});

    console.log("Total Push Subscriptions:", subscriptions.length);

    if (subscriptions.length === 0) {
        return {
            total: 0,
            success: 0,
            failed: 0,
            errors: ["No Push Subscribers Found"]
        };
    }

    const payload = JSON.stringify({
        title,
        message,
        icon: "/dashboard/cow.png"
    });

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (const item of subscriptions) {
        try {
            const response = await webpush.sendNotification(
                item.subscription,
                payload
            );

            successCount++;

            console.log("Push Accepted:", response.statusCode);

        } catch (error) {
            errorCount++;

            console.error("Push Send Failed:", {
                statusCode: error.statusCode,
                message: error.message
            });

            errors.push({
                statusCode: error.statusCode || 500,
                message: error.message
            });

            if (error.statusCode === 404 || error.statusCode === 410) {
                await PushSubscription.deleteOne({
                    endpoint: item.endpoint
                });

                console.log("Expired Subscription Deleted");
            }
        }
    }

    const result = {
        total: subscriptions.length,
        success: successCount,
        failed: errorCount,
        errors
    };

    console.log("Push Result:", result);

    return result;
}
