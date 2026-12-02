
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   ADMINISTRATOR DASHBOARD CONTROLLER
========================================== */

(function () {

    "use strict";


    /* ======================================
       1. INITIALIZE SHARED SYSTEMS
    ====================================== */

    const db = window.SanitStore;
    const ui = window.SanitUI;


    if (!db || !ui) {

        console.error(
            "SANIT GLOBAL AUTO'S LTD: Administrator system could not initialize."
        );

        return;

    }


    const $ = function (id) {

        return document.getElementById(id);

    };


    /* ======================================
       2. STORAGE HELPERS
    ====================================== */

    function get(key, fallback) {

        return db.read(key, fallback);

    }


    function set(key, value) {

        return db.write(key, value);

    }


    function readArray(key) {

        const result = get(key, []);

        return Array.isArray(result) ? result : [];

    }


    function vehicles() {

        try {

            const result = db.allVehicles();

            return Array.isArray(result) ? result : [];

        } catch (error) {

            console.error("Unable to read vehicle inventory:", error);

            return [];

        }

    }


    function users() {

        return readArray(db.keys.customers);

    }


    function orders() {

        return readArray(db.keys.orders);

    }


    function messages() {

        return readArray(db.keys.messages);

    }


    function adminName() {

        return get(db.keys.admin, {})?.name || "Administrator";

    }


    function esc(value) {

        return ui.escapeHTML(value ?? "");

    }


    function money(value) {

        return ui.money(value);

    }


    function moneyOrDash(value) {

        return Number(value) > 0 ? money(value) : "—";

    }


    function isAvailable(car) {

        return [

            "available",
            "in-stock"

        ].includes(

            String(car?.availability || "").toLowerCase()

        );

    }



    /* ======================================
       3. DASHBOARD SECTION TITLES
    ====================================== */

    const titles = {

        dashboard: "Dashboard",

        vehicles: "Vehicle Inventory",

        "add-vehicle": "Add New Vehicle",

        categories: "Categories",

        customers: "Customers",

        orders: "Orders & Enquiries",

        payments: "Payments",

        messages: "Messages",

        inspections: "Inspections",

        enquiries: "Enquiries",

        requests: "Vehicle Requests",

        reports: "Reports",

        settings: "Settings"

    };


    let deleteId = null;

    let activeConversation = null;



    /* ======================================
       4. ADMINISTRATOR PASSWORD HASHING
    ====================================== */

    async function hash(password, salt) {

        if (
            !window.crypto ||
            !window.crypto.subtle ||
            typeof TextEncoder === "undefined"
        ) {

            throw new Error(
                "Open this app through VS Code Live Server to use administrator sign-in."
            );

        }


        const encoder = new TextEncoder();


        const key = await window.crypto.subtle.importKey(

            "raw",

            encoder.encode(password),

            "PBKDF2",

            false,

            ["deriveBits"]

        );


        const bits = await window.crypto.subtle.deriveBits(

            {

                name: "PBKDF2",

                salt: encoder.encode(salt),

                iterations: 120000,

                hash: "SHA-256"

            },

            key,

            256

        );


        return Array.from(

            new Uint8Array(bits),

            function (byte) {

                return byte.toString(16).padStart(2, "0");

            }

        ).join("");

    }



    /* ======================================
       5. NOTIFICATION SYSTEM
    ====================================== */

    function toast(message, type) {

        const box = $("adminToastContainer");

        if (!box) {

            console.log(message);

            return;

        }


        const note = document.createElement("div");


        note.className =
            `admin-toast ${type || "success"}`;


        note.textContent = message;


        box.appendChild(note);


        window.setTimeout(function () {

            note.remove();

        }, 3500);

    }



    /* ======================================
       6. ORDER STATUS OPTIONS
    ====================================== */

    function statusOptions(current) {

        const statuses = [

            "pending",
            "confirmed",
            "completed",
            "cancelled"

        ];


        return statuses.map(function (status) {

            return `

                <option

                    value="${status}"

                    ${status === current ? "selected" : ""}

                >

                    ${esc(status)}

                </option>

            `;

        }).join("");

    }



    /* ======================================
       7. NAVIGATION
    ====================================== */

    function showSection(id) {

        const section = $(id);

        if (!section) return;


        document.querySelectorAll(".admin-section").forEach(
            function (item) {

                item.classList.toggle(
                    "active",
                    item.id === id
                );

            }
        );


        document.querySelectorAll(".nav-link").forEach(
            function (item) {

                item.classList.toggle(
                    "active",
                    item.dataset.section === id
                );

            }
        );


        const pageTitle = $("pageTitle");

        const pageSubtitle = $("pageSubtitle");


        if (pageTitle) {

            pageTitle.textContent = titles[id] || id;

        }


        if (pageSubtitle) {

            pageSubtitle.textContent = id === "dashboard"

                ? "A quick view of your dealership activity."

                : "Manage your dealership workspace.";

        }


        if (location.hash !== "#" + id) {

            history.replaceState(
                null,
                "",
                "#" + id
            );

        }


        if (id === "add-vehicle") {

            const vehicleId = $("vehicleId");

            if (vehicleId && !vehicleId.value) {

                resetVehicleForm();

            }

        }


        refresh();

    }



    /* ======================================
       8. VEHICLE AVAILABILITY LABEL
    ====================================== */

    function inStockLabel(value) {

        return [

            "available",
            "in-stock"

        ].includes(

            String(value || "").toLowerCase()

        )

            ? "In Stock"

            : "Out Of Stock";

    }



    /* ======================================
       9. VEHICLE INVENTORY TABLE
    ====================================== */

    function renderVehicleRows() {

        const table = $("vehicleInventoryTable");

        if (!table) return;


        const query = (

            $("vehicleSearch")?.value || ""

        ).trim().toLowerCase();


        const stock =

            $("vehicleStockFilter")?.value || "all";


        const condition =

            $("vehicleConditionFilter")?.value || "all";


        const allVehicles = vehicles();


        const list = allVehicles.filter(function (car) {

            const searchText = [

                car.name,
                car.brand,
                car.model,
                car.category

            ].join(" ").toLowerCase();


            const matches = searchText.includes(query);


            const inStock = isAvailable(car);


            const conditionValue =

                car.condition === "new"

                    ? "brand-new"

                    : car.condition;


            return (

                matches &&

                (

                    stock === "all" ||

                    (stock === "in-stock" && inStock) ||

                    (stock === "out-of-stock" && !inStock)

                ) &&

                (

                    condition === "all" ||

                    conditionValue === condition

                )

            );

        });


        table.innerHTML = list.length

            ? list.map(function (car) {

                return `

                    <tr>

                        <td>
                            ${esc(car.name || "Unnamed Vehicle")}
                        </td>

                        <td>
                            ${esc(car.category || "—")}
                        </td>

                        <td>
                            ${esc(
                                car.condition === "new"
                                    ? "Brand New"
                                    : car.condition || "—"
                            )}
                        </td>

                        <td>
                            ${moneyOrDash(car.price)}
                        </td>

                        <td>

                            <span class="status-pill">

                                ${inStockLabel(car.availability)}

                            </span>

                        </td>

                        <td>

                            <button

                                class="secondary-admin-button"

                                data-edit-vehicle="${esc(car.id)}"

                                type="button"

                            >

                                Edit

                            </button>


                            <button

                                class="danger-admin-button"

                                data-delete-vehicle="${esc(car.id)}"

                                type="button"

                            >

                                Delete

                            </button>

                        </td>

                    </tr>

                `;

            }).join("")

            : `

                <tr>

                    <td colspan="6">
                        No vehicles match these filters.
                    </td>

                </tr>

            `;


        const total = $("inventoryTotal");

        const available = $("inventoryAvailable");

        const unavailable = $("inventoryUnavailable");


        if (total) {

            total.textContent = allVehicles.length;

        }


        if (available) {

            available.textContent =

                allVehicles.filter(isAvailable).length;

        }


        if (unavailable) {

            unavailable.textContent =

                allVehicles.filter(function (car) {

                    return !isAvailable(car);

                }).length;

        }

    }



    /* ======================================
       10. CUSTOMER MANAGEMENT TABLE
    ====================================== */

    function renderCustomers() {

        const table = $("customersTable");

        if (!table) return;


        const query = (

            $("customerSearch")?.value || ""

        ).toLowerCase();


        const list = users().filter(function (user) {

            const searchText = [

                user.name,
                user.email,
                user.phone

            ].join(" ").toLowerCase();


            return searchText.includes(query);

        });


        table.innerHTML = list.length

            ? list.map(function (user) {

                return `

                    <tr>

                        <td>
                            ${esc(user.name || "—")}
                        </td>

                        <td>
                            ${esc(user.email || "—")}
                        </td>

                        <td>
                            ${esc(user.phone || "—")}
                        </td>

                        <td>
                            ${ui.formatDate(user.createdAt)}
                        </td>

                        <td>

                            <span class="status-pill">
                                Active
                            </span>

                        </td>

                        <td>—</td>

                    </tr>

                `;

            }).join("")

            : `

                <tr>

                    <td colspan="6">
                        No customer accounts have been created
                        in this browser yet.
                    </td>

                </tr>

            `;

    }



    /* ======================================
       11. ORDERS AND ENQUIRIES
    ====================================== */

    function renderOrders() {

        const table = $("ordersTable");

        const enquiryTable = $("enquiriesTable");


        const query = (

            $("orderSearch")?.value || ""

        ).toLowerCase();


        const filter =

            $("orderStatusFilter")?.value || "all";


        const allCustomers = users();


        const list = orders().filter(function (order) {

            const customer = allCustomers.find(function (user) {

                return user.id === order.customerId;

            });


            const searchText = [

                order.reference,
                order.vehicleName,
                customer?.name

            ].join(" ").toLowerCase();


            return (

                searchText.includes(query) &&

                (

                    filter === "all" ||

                    order.status === filter

                )

            );

        });


        if (table) {

            table.innerHTML = list.length

                ? list.map(function (order) {

                    const customer = allCustomers.find(function (user) {

                        return user.id === order.customerId;

                    });


                    return `

                        <tr>

                            <td>
                                ${esc(order.reference || "—")}
                            </td>

                            <td>
                                ${esc(customer?.name || "Customer")}
                            </td>

                            <td>
                                ${esc(order.vehicleName || "—")}
                            </td>

                            <td>
                                ${moneyOrDash(order.amount)}
                            </td>

                            <td>—</td>

                            <td>

                                <select
                                    data-order-status="${esc(order.id)}"
                                    aria-label="Update enquiry status"
                                >

                                    ${statusOptions(order.status)}

                                </select>

                            </td>

                            <td>

                                <button

                                    class="secondary-admin-button"

                                    type="button"

                                    data-view-enquiry="${esc(order.id)}"

                                >

                                    View enquiry

                                </button>

                            </td>

                        </tr>

                    `;

                }).join("")

                : `

                    <tr>

                        <td colspan="7">
                            No enquiries have been submitted
                            in this browser.
                        </td>

                    </tr>

                `;

        }


        if (enquiryTable) {

            enquiryTable.innerHTML = list.length

                ? list.map(function (order) {

                    const customer = allCustomers.find(function (user) {

                        return user.id === order.customerId;

                    });


                    return `

                        <tr>

                            <td>
                                ${esc(order.reference || "—")}
                            </td>

                            <td>
                                ${esc(customer?.name || "Customer")}
                            </td>

                            <td>
                                ${esc(order.vehicleName || "—")}
                            </td>

                            <td>
                                ${esc(order.message || "—")}
                            </td>

                            <td>
                                ${ui.formatDate(order.createdAt)}
                            </td>

                            <td>

                                <span class="status-pill">
                                    ${esc(order.status || "pending")}
                                </span>

                            </td>

                            <td>

                                <button

                                    class="secondary-admin-button"

                                    type="button"

                                    data-view-enquiry="${esc(order.id)}"

                                >

                                    View

                                </button>

                            </td>

                        </tr>

                    `;

                }).join("")

                : `

                    <tr>

                        <td colspan="7">
                            No vehicle enquiries have been submitted
                            in this browser.
                        </td>

                    </tr>

                `;

        }

    }



    /* ======================================
       12. ADMINISTRATOR DASHBOARD STATISTICS
    ====================================== */

    function renderDashboard() {

        const cars = vehicles();

        const enquiries = orders();

        const customers = users();

        const allMessages = messages();


        const totalVehicles = $("totalVehicles");

        const vehiclesInStock = $("vehiclesInStock");

        const vehiclesOutOfStock = $("vehiclesOutOfStock");

        const totalCustomers = $("totalCustomers");

        const totalOrders = $("totalOrders");

        const totalInspections = $("totalInspections");

        const dashboardDate = $("dashboardDate");


        if (totalVehicles) {

            totalVehicles.textContent = cars.length;

        }


        if (vehiclesInStock) {

            vehiclesInStock.textContent =

                cars.filter(isAvailable).length;

        }


        if (vehiclesOutOfStock) {

            vehiclesOutOfStock.textContent =

                cars.filter(function (car) {

                    return !isAvailable(car);

                }).length;

        }


        if (totalCustomers) {

            totalCustomers.textContent = customers.length;

        }


        if (totalOrders) {

            totalOrders.textContent = enquiries.length;

        }


        if (totalInspections) {

            totalInspections.textContent = enquiries.filter(

                function (item) {

                    return item.status === "inspection scheduled";

                }

            ).length;

        }


        if (dashboardDate) {

            dashboardDate.textContent =

                new Intl.DateTimeFormat("en-NG", {

                    dateStyle: "long"

                }).format(new Date());

        }


        /* RECENT ENQUIRIES */

        const recentOrdersTable = $("recentOrdersTable");


        if (recentOrdersTable) {

            recentOrdersTable.innerHTML = enquiries.length

                ? enquiries.slice(0, 5).map(function (order) {

                    const customer = customers.find(function (user) {

                        return user.id === order.customerId;

                    });


                    return `

                        <tr>

                            <td>
                                ${esc(order.reference || "—")}
                            </td>

                            <td>
                                ${esc(customer?.name || "Customer")}
                            </td>

                            <td>
                                ${esc(order.vehicleName || "—")}
                            </td>

                            <td>

                                <span class="status-pill">
                                    ${esc(order.status || "pending")}
                                </span>

                            </td>

                        </tr>

                    `;

                }).join("")

                : `

                    <tr>

                        <td colspan="4">
                            No new enquiries.
                        </td>

                    </tr>

                `;

        }


        /* RECENT ACTIVITIES */

        const recentActivities = $("recentActivities");


        if (recentActivities) {

            recentActivities.innerHTML = `

                <p>
                    ${cars.length} vehicles listed
                </p>

                <p>
                    ${customers.length} customer accounts
                </p>

                <p>
                    ${enquiries.length} customer enquiries
                </p>

            `;

        }


        /* MESSAGE COUNT */

        const messageCount = $("messageCount");


        if (messageCount) {

            messageCount.textContent = allMessages.length;

        }


        /* REVENUE */

        const confirmedRevenue = $("confirmedRevenue");

        const completedSales = $("completedSales");


        const completedOrders = enquiries.filter(function (order) {

            return order.status === "completed";

        });


        if (confirmedRevenue) {

            const revenue = completedOrders.reduce(

                function (sum, order) {

                    return sum + Number(order.amount || 0);

                },

                0

            );


            confirmedRevenue.textContent = money(revenue);

        }


        if (completedSales) {

            completedSales.textContent =
                completedOrders.length;

        }


        const reportCustomers = $("reportCustomers");


        if (reportCustomers) {

            reportCustomers.textContent = customers.length;

        }

    }



    /* ======================================
       13. REFRESH DASHBOARD
    ====================================== */

    function renderTables() {

        renderVehicleRows();

        renderCustomers();

        renderOrders();

    }


    function refresh() {

        renderDashboard();

        renderTables();

        renderMessages();

    }



    /* ======================================
       14. RESET VEHICLE FORM
    ====================================== */

    function resetVehicleForm() {

        const form = $("vehicleForm");

        const vehicleId = $("vehicleId");

        const title = $("vehicleFormTitle");

        const saveButton = $("saveVehicleButton");

        const message = $("vehicleFormMessage");

        const preview = $("vehicleImagePreview");


        if (form) {

            form.reset();

        }


        if (vehicleId) {

            vehicleId.value = "";

        }


        if (title) {

            title.textContent = "Add New Vehicle";

        }


        if (saveButton) {

            saveButton.innerHTML =

                '<i class="fa-solid fa-floppy-disk"></i> Save Vehicle';

        }


        if (message) {

            message.textContent = "";

        }


        if (preview) {

            preview.innerHTML = "";

        }

    }



    /* ======================================
       15. EDIT VEHICLE
    ====================================== */

    function editVehicle(id) {

        const car = vehicles().find(function (item) {

            return String(item.id) === String(id);

        });


        if (!car) {

            toast("Vehicle could not be found.", "error");

            return;

        }


        showSection("add-vehicle");


        const values = {

            vehicleId: "id",

            vehicleName: "name",

            vehicleBrand: "brand",

            vehicleModel: "model",

            vehicleYear: "year",

            vehiclePrice: "price",

            vehicleCategory: "category",

            vehicleCondition: "condition",

            vehicleFuel: "fuel",

            vehicleTransmission: "transmission",

            vehicleMileage: "mileage",

            vehicleColour: "colour",

            vehicleEngine: "engine",

            vehicleAvailability: "availability",

            vehicleFeatured: "featured",

            vehicleDescription: "description"

        };


        Object.entries(values).forEach(function ([field, key]) {

            const element = $(field);

            if (!element) return;


            element.value = car[key] ?? "";

        });


        const condition = $("vehicleCondition");

        if (condition) {

            condition.value =

                car.condition === "new"

                    ? "brand-new"

                    : car.condition;

        }


        const availability = $("vehicleAvailability");

        if (availability) {

            availability.value = isAvailable(car)

                ? "in-stock"

                : "out-of-stock";

        }


        const featured = $("vehicleFeatured");

        if (featured) {

            featured.value = car.featured ? "yes" : "no";

        }


        const title = $("vehicleFormTitle");

        const saveButton = $("saveVehicleButton");

        const nameInput = $("vehicleName");


        if (title) {

            title.textContent = "Edit Vehicle";

        }


        if (saveButton) {

            saveButton.textContent = "Save Changes";

        }


        if (nameInput) {

            nameInput.focus();

        }

    }



    /* ======================================
       16. ADMINISTRATOR MESSAGES
    ====================================== */

    function renderMessages() {

        const allMessages = messages();

        const list = $("adminConversationList");


        if (!list) return;


        list.innerHTML = allMessages.length

            ? allMessages.map(function (conversation) {

                const conversationMessages =

                    Array.isArray(conversation.messages)

                        ? conversation.messages

                        : [];


                const lastMessage = conversationMessages.length

                    ? conversationMessages[conversationMessages.length - 1]

                    : null;


                return `

                    <button

                        type="button"

                        class="conversation-item ${
                            activeConversation === conversation.id
                                ? "active"
                                : ""
                        }"

                        data-conversation="${esc(conversation.id)}"

                    >

                        <strong>
                            ${esc(conversation.customerName || "Customer")}
                        </strong>

                        <span>
                            ${esc(lastMessage?.text || "No messages")}
                        </span>

                    </button>

                `;

            }).join("")

            : `

                <p class="muted">
                    Customer messages will appear here when
                    messages are available.
                </p>

            `;


        const active = allMessages.find(function (item) {

            return item.id === activeConversation;

        });


        const empty = $("adminChatEmpty");

        const chat = $("adminChatInterface");


        if (empty) {

            empty.style.display = active ? "none" : "block";

        }


        if (chat) {

            chat.style.display = active ? "block" : "none";

        }


        if (!active) return;


        const customerName = $("chatCustomerName");

        const customerEmail = $("chatCustomerEmail");

        const chatMessages = $("adminChatMessages");


        if (customerName) {

            customerName.textContent =
                active.customerName || "Customer";

        }


        if (customerEmail) {

            customerEmail.textContent =
                active.email || "";

        }


        if (chatMessages) {

            const conversationMessages =

                Array.isArray(active.messages)

                    ? active.messages

                    : [];


            chatMessages.innerHTML = conversationMessages.map(

                function (message) {

                    return `

                        <p>

                            <strong>
                                ${esc(message.sender || "Customer")}:
                            </strong>

                            ${esc(message.text || "")}

                        </p>

                    `;

                }

            ).join("");

        }

    }



    /* ======================================
       17. IMAGE PROCESSING
    ====================================== */

    async function processVehicleImage(file) {

        if (!file) {

            return null;

        }


        if (!file.type.startsWith("image/")) {

            throw new Error(
                "Please select a valid image file."
            );

        }


        if (file.size > 8 * 1024 * 1024) {

            throw new Error(
                "Choose an image under 8 MB."
            );

        }


        if (typeof createImageBitmap !== "function") {

            throw new Error(
                "This browser does not support image processing. Please use a modern browser."
            );

        }


        let bitmap;


        try {

            bitmap = await createImageBitmap(file);


            if (!bitmap.width || !bitmap.height) {

                throw new Error("Invalid image dimensions.");

            }


            const canvas = document.createElement("canvas");


            const scale = Math.min(

                1,

                1200 / bitmap.width

            );


            canvas.width = Math.round(bitmap.width * scale);

            canvas.height = Math.round(bitmap.height * scale);


            const context = canvas.getContext("2d");


            if (!context) {

                throw new Error("Unable to process image.");

            }


            context.drawImage(

                bitmap,

                0,

                0,

                canvas.width,

                canvas.height

            );


            return canvas.toDataURL("image/jpeg", 0.78);


        } finally {

            if (bitmap) {

                bitmap.close();

            }

        }

    }



    /* ======================================
       18. SAVE VEHICLE
    ====================================== */

    async function saveVehicle(event) {

        event.preventDefault();


        const message = $("vehicleFormMessage");


        const showError = function (text) {

            if (message) {

                message.textContent = text;

            }

        };


        const id = $("vehicleId")?.value || "";


        const list = vehicles();


        const old = list.find(function (item) {

            return String(item.id) === String(id);

        });


        let image = old?.image ||

            "Assets/Images/lexusrx350.jpeg";


        const fileInput = $("vehicleImages");

        const file = fileInput?.files?.[0];


        try {

            if (file) {

                image = await processVehicleImage(file);

            }

        } catch (error) {

            showError(error.message);

            return;

        }


        const name = $("vehicleName")?.value.trim() || "";

        const brand = $("vehicleBrand")?.value.trim() || "";

        const model = $("vehicleModel")?.value.trim() || "";


        if (!name || !brand || !model) {

            showError(
                "Please complete the vehicle name, brand and model."
            );

            return;

        }


        const year = Number($("vehicleYear")?.value);

        const price = Number($("vehiclePrice")?.value);


        if (
            !Number.isInteger(year) ||
            year < 1900 ||
            year > new Date().getFullYear() + 2
        ) {

            showError("Please enter a valid vehicle year.");

            return;

        }


        if (!Number.isFinite(price) || price < 0) {

            showError("Please enter a valid vehicle price.");

            return;

        }


        const availability =

            $("vehicleAvailability")?.value === "in-stock"

                ? "available"

                : "sold";


        const car = {

            ...(old || {}),

            id: id || db.makeId("car"),

            name: name,

            brand: brand,

            model: model,

            year: year,

            price: price,

            category: $("vehicleCategory")?.value || "",

            condition: $("vehicleCondition")?.value || "",

            fuel: $("vehicleFuel")?.value || "",

            transmission: $("vehicleTransmission")?.value || "",

            mileage: Number($("vehicleMileage")?.value) || 0,

            colour: $("vehicleColour")?.value.trim() || "",

            engine: $("vehicleEngine")?.value.trim() || "",

            availability: availability,

            featured: $("vehicleFeatured")?.value === "yes",

            description: $("vehicleDescription")?.value.trim() || "",

            image: image,

            updatedAt: new Date().toISOString()

        };


        const index = list.findIndex(function (item) {

            return String(item.id) === String(id);

        });


        if (index < 0) {

            list.unshift(car);

        } else {

            list[index] = car;

        }


        const saved = set(db.keys.vehicles, list);


        if (saved === false) {

            showError(
                "Browser storage is full. Remove some images or listings and try again."
            );

            return;

        }


        resetVehicleForm();


        toast(

            index < 0

                ? "Vehicle added to inventory."

                : "Vehicle details updated."

        );


        showSection("vehicles");

    }



    /* ======================================
       19. DELETE VEHICLE
    ====================================== */

    function closeDeleteModal() {

        deleteId = null;

        $("deleteVehicleModal")?.classList.remove("show");

    }


    function confirmDeleteVehicle() {

        if (!deleteId) return;


        const all = vehicles();


        const updated = all.filter(function (car) {

            return String(car.id) !== String(deleteId);

        });


        if (updated.length === all.length) {

            closeDeleteModal();

            toast("Vehicle could not be found.", "error");

            return;

        }


        const saved = set(db.keys.vehicles, updated);


        if (saved === false) {

            toast("Unable to update vehicle inventory.", "error");

            return;

        }


        closeDeleteModal();


        refresh();


        toast("Vehicle removed from inventory.");

    }



    /* ======================================
       20. VIEW CUSTOMER ENQUIRY
    ====================================== */

    function viewEnquiry(id) {

        const item = orders().find(function (order) {

            return String(order.id) === String(id);

        });


        if (!item) {

            toast("Enquiry could not be found.", "error");

            return;

        }


        window.alert(

            `${item.reference || "Customer Enquiry"}\n\n` +

            `${item.message || "No message added."}`

        );

    }



    /* ======================================
       21. UPDATE ENQUIRY STATUS
    ====================================== */

    function updateOrderStatus(select) {

        const all = orders();


        const order = all.find(function (item) {

            return String(item.id) === String(
                select.dataset.orderStatus
            );

        });


        if (!order) return;


        order.status = select.value;


        const saved = set(db.keys.orders, all);


        if (saved === false) {

            toast("Unable to update enquiry status.", "error");

            return;

        }


        refresh();


        toast("Enquiry status updated.");

    }



    /* ======================================
       22. ADMINISTRATOR LOGIN
    ====================================== */

    function enterDashboard() {

        const login = $("adminLoginSection");

        const dashboard = $("adminDashboard");


        if (!login || !dashboard) {

            console.error(
                "Administrator dashboard HTML elements are missing."
            );

            return;

        }


        login.style.display = "none";

        dashboard.style.display = "flex";


        const admin = get(db.keys.admin, {});


        const sidebarName = $("sidebarAdminName");

        const topbarName = $("topbarAdminName");

        const profileName = $("profileAdminName");

        const profileEmail = $("profileAdminEmail");


        if (sidebarName) {

            sidebarName.textContent =
                admin.name || "Administrator";

        }


        if (topbarName) {

            topbarName.textContent =
                admin.name || "Administrator";

        }


        if (profileName) {

            profileName.value = admin.name || "";

        }


        if (profileEmail) {

            profileEmail.value = admin.email || "";

        }


        refresh();


        const requestedSection = location.hash.slice(1);


        showSection(

            Object.prototype.hasOwnProperty.call(
                titles,
                requestedSection
            )

                ? requestedSection

                : "dashboard"

        );

    }



    /* ======================================
       23. ADMINISTRATOR LOGIN FORM
    ====================================== */

    function initializeLogin() {

        const loginForm = $("adminLoginForm");

        if (!loginForm) return;


        const adminExists = !!get(db.keys.admin, null);


        const title = document.querySelector(
            "#adminLoginSection h1"
        );


        const submit = loginForm.querySelector(
            "button[type=submit]"
        );


        const description = document.querySelector(
            ".login-description"
        );


        if (!adminExists) {

            if (title) {

                title.textContent = "Set Up Administrator";

            }


            const buttonText = submit?.querySelector("span");


            if (buttonText) {

                buttonText.textContent =
                    "Create Administrator";

            }


            if (description) {

                description.textContent =

                    "First use on this browser: choose an administrator email and a password with at least 10 characters.";

            }

        }


        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();


            const emailInput = $("adminEmail");

            const passwordInput = $("adminPassword");

            const message = $("loginMessage");


            if (!emailInput || !passwordInput || !message) {

                return;

            }


            const email = emailInput.value.trim().toLowerCase();

            const password = passwordInput.value;


            message.textContent = "";


            try {

                if (!email || !email.includes("@")) {

                    throw new Error(
                        "Please enter a valid administrator email."
                    );

                }


                const admin = get(db.keys.admin, null);


                /* FIRST-TIME ADMINISTRATOR SETUP */

                if (!admin) {

                    if (password.length < 10) {

                        throw new Error(
                            "Choose a password with at least 10 characters."
                        );

                    }


                    const salt = db.makeId("salt");


                    const name = email.split("@")[0];


                    const newAdmin = {

                        email: email,

                        name: name,

                        salt: salt,

                        passwordHash: await hash(password, salt)

                    };


                    if (set(db.keys.admin, newAdmin) === false) {

                        throw new Error(
                            "Unable to save administrator account."
                        );

                    }


                    set(db.keys.adminSession, {

                        email: email

                    });


                    enterDashboard();

                    return;

                }


                /* NORMAL ADMINISTRATOR LOGIN */

                if (
                    !admin.salt ||
                    !admin.passwordHash ||
                    admin.email !== email
                ) {

                    throw new Error(
                        "Email or password was not recognised."
                    );

                }


                const enteredHash = await hash(
                    password,
                    admin.salt
                );


                if (enteredHash !== admin.passwordHash) {

                    throw new Error(
                        "Email or password was not recognised."
                    );

                }


                set(db.keys.adminSession, {

                    email: email

                });


                enterDashboard();


            } catch (error) {

                message.textContent =
                    error.message || "Unable to sign in.";

            }

        });

    }



    /* ======================================
       24. ADMINISTRATOR SESSION CHECK
    ====================================== */

    function checkAdminSession() {

        const admin = get(db.keys.admin, null);

        const session = get(db.keys.adminSession, null);


        if (!admin || !session) {

            return false;

        }


        if (
            !session.email ||
            session.email !== admin.email
        ) {

            localStorage.removeItem(
                db.keys.adminSession
            );

            return false;

        }


        return true;

    }



    /* ======================================
       25. ADMINISTRATOR PASSWORD VISIBILITY
    ====================================== */

    function initializePasswordToggle() {

        const button = $("toggleAdminPassword");

        const input = $("adminPassword");


        if (!button || !input) return;


        button.addEventListener("click", function () {

            const show = input.type === "password";


            input.type = show ? "text" : "password";


            button.setAttribute(

                "aria-label",

                show ? "Hide password" : "Show password"

            );

        });

    }



    /* ======================================
       26. FORGOT PASSWORD
    ====================================== */

    function initializeForgotPassword() {

        $("forgotAdminPassword")?.addEventListener(

            "click",

            function (event) {

                event.preventDefault();


                const message = $("loginMessage");


                if (message) {

                    message.textContent =

                        "Password reset is not available in this local demonstration. Contact the system administrator.";

                }

            }

        );

    }



    /* ======================================
       27. ADMINISTRATOR LOGOUT
    ====================================== */

    function initializeLogout() {

        $("adminLogoutButton")?.addEventListener(

            "click",

            function () {

                localStorage.removeItem(
                    db.keys.adminSession
                );


                location.reload();

            }

        );

    }



    /* ======================================
       28. NAVIGATION EVENTS
    ====================================== */

    function initializeNavigation() {

        document.querySelectorAll(
            ".nav-link[data-section]"
        ).forEach(function (link) {

            link.addEventListener("click", function (event) {

                event.preventDefault();


                showSection(link.dataset.section);


                document.body.classList.remove(
                    "sidebar-open"
                );

            });

        });


        document.querySelectorAll(
            "[data-section-target]"
        ).forEach(function (button) {

            button.addEventListener("click", function () {

                showSection(
                    button.dataset.sectionTarget
                );

            });

        });


        $("sidebarToggle")?.addEventListener(

            "click",

            function () {

                document.body.classList.toggle(
                    "sidebar-open"
                );

            }

        );

    }



    /* ======================================
       29. SEARCH AND FILTER EVENTS
    ====================================== */

    function initializeFilters() {

        $("vehicleSearch")?.addEventListener(

            "input",

            renderVehicleRows

        );


        $("vehicleStockFilter")?.addEventListener(

            "change",

            renderVehicleRows

        );


        $("vehicleConditionFilter")?.addEventListener(

            "change",

            renderVehicleRows

        );


        $("customerSearch")?.addEventListener(

            "input",

            renderCustomers

        );


        $("orderSearch")?.addEventListener(

            "input",

            renderOrders

        );


        $("orderStatusFilter")?.addEventListener(

            "change",

            renderOrders

        );

    }



    /* ======================================
       30. VEHICLE IMAGE PREVIEW
    ====================================== */

    function initializeImagePreview() {

        const input = $("vehicleImages");

        const preview = $("vehicleImagePreview");


        if (!input || !preview) return;


        input.addEventListener("change", function () {

            preview.innerHTML = "";


            const file = input.files?.[0];


            if (!file) return;


            if (!file.type.startsWith("image/")) {

                preview.textContent =
                    "Please select a valid image file.";

                input.value = "";

                return;

            }


            if (file.size > 8 * 1024 * 1024) {

                preview.textContent =
                    "Choose an image under 8 MB.";

                input.value = "";

                return;

            }


            const imageURL = URL.createObjectURL(file);


            const image = document.createElement("img");


            image.src = imageURL;

            image.alt = "Selected vehicle photo preview";

            image.style.maxWidth = "180px";

            image.style.maxHeight = "120px";

            image.style.objectFit = "cover";

            image.style.borderRadius = "8px";


            image.onload = function () {

                URL.revokeObjectURL(imageURL);

            };


            image.onerror = function () {

                URL.revokeObjectURL(imageURL);

                preview.textContent =
                    "Unable to preview this image.";

            };


            preview.appendChild(image);

        });

    }



    /* ======================================
       31. VEHICLE FORM EVENTS
    ====================================== */

    function initializeVehicleForm() {

        $("vehicleForm")?.addEventListener(

            "submit",

            saveVehicle

        );


        $("resetVehicleForm")?.addEventListener(

            "click",

            function () {

                window.setTimeout(

                    resetVehicleForm,

                    0

                );

            }

        );

    }



    /* ======================================
       32. INVENTORY AND MESSAGE CLICK EVENTS
    ====================================== */

    function initializeDocumentClicks() {

        document.addEventListener("click", function (event) {

            const target = event.target;


            if (!target || typeof target.closest !== "function") {

                return;

            }


            /* VIEW ENQUIRY */

            const enquiryButton = target.closest(
                "[data-view-enquiry]"
            );


            if (enquiryButton) {

                viewEnquiry(
                    enquiryButton.dataset.viewEnquiry
                );

                return;

            }


            /* EDIT VEHICLE */

            const edit = target.closest(
                "[data-edit-vehicle]"
            );


            if (edit) {

                editVehicle(
                    edit.dataset.editVehicle
                );

                return;

            }


            /* DELETE VEHICLE */

            const remove = target.closest(
                "[data-delete-vehicle]"
            );


            if (remove) {

                deleteId = remove.dataset.deleteVehicle;


                const modal = $("deleteVehicleModal");


                if (modal) {

                    modal.classList.add("show");

                } else {

                    toast(
                        "Delete confirmation window is unavailable.",
                        "error"
                    );

                }

                return;

            }


            /* OPEN CONVERSATION */

            const conversation = target.closest(
                "[data-conversation]"
            );


            if (conversation) {

                activeConversation =
                    conversation.dataset.conversation;


                renderMessages();

            }

        });

    }



    /* ======================================
       33. DELETE MODAL EVENTS
    ====================================== */

    function initializeDeleteModal() {

        $("cancelDeleteVehicle")?.addEventListener(

            "click",

            closeDeleteModal

        );


        $("confirmDeleteVehicle")?.addEventListener(

            "click",

            confirmDeleteVehicle

        );

    }



    /* ======================================
       34. ENQUIRY STATUS EVENTS
    ====================================== */

    function initializeOrderStatus() {

        document.addEventListener("change", function (event) {

            const target = event.target;


            if (!target || typeof target.closest !== "function") {

                return;

            }


            const select = target.closest(
                "[data-order-status]"
            );


            if (!select) return;


            updateOrderStatus(select);

        });

    }



    /* ======================================
       35. ADMINISTRATOR REPLIES
    ====================================== */

    function initializeReplyForm() {

        $("adminReplyForm")?.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();


                const all = messages();


                const item = all.find(function (entry) {

                    return entry.id === activeConversation;

                });


                const input = $("adminReplyInput");

                const text = input?.value.trim() || "";


                if (!item || !text) return;


                if (!Array.isArray(item.messages)) {

                    item.messages = [];

                }


                item.messages.push({

                    sender: adminName(),

                    text: text,

                    createdAt: new Date().toISOString()

                });


                const saved = set(db.keys.messages, all);


                if (saved === false) {

                    toast(
                        "Unable to save your reply.",
                        "error"
                    );

                    return;

                }


                if (input) {

                    input.value = "";

                }


                renderMessages();


                toast("Reply saved on this device.");

            }

        );

    }



    /* ======================================
       36. ADMINISTRATOR PROFILE
    ====================================== */

    function initializeProfileForm() {

        $("adminProfileForm")?.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();


                const admin = get(db.keys.admin, {});


                const name = $("profileAdminName")?.value.trim() || "";

                const email = $("profileAdminEmail")?.value.trim().toLowerCase() || "";


                if (!name || !email || !email.includes("@")) {

                    toast(
                        "Enter a valid administrator name and email.",
                        "error"
                    );

                    return;

                }


                admin.name = name;

                admin.email = email;


                if (set(db.keys.admin, admin) === false) {

                    toast(
                        "Unable to save administrator profile.",
                        "error"
                    );

                    return;

                }


                set(db.keys.adminSession, {

                    email: email

                });


                refresh();


                const sidebarName = $("sidebarAdminName");

                const topbarName = $("topbarAdminName");


                if (sidebarName) {

                    sidebarName.textContent = name;

                }


                if (topbarName) {

                    topbarName.textContent = name;

                }


                toast("Administrator profile saved on this device.");

            }

        );

    }



    /* ======================================
       37. ADMINISTRATOR PASSWORD CHANGE
    ====================================== */

    function initializePasswordForm() {

        $("adminPasswordForm")?.addEventListener(

            "submit",

            async function (event) {

                event.preventDefault();


                const admin = get(db.keys.admin, {});


                const currentPassword =
                    $("currentAdminPassword")?.value || "";


                const newPassword =
                    $("newAdminPassword")?.value || "";


                const confirmPassword =
                    $("confirmAdminPassword")?.value || "";


                const message = $("settingsMessage");


                if (!message) return;


                message.textContent = "";


                try {

                    const currentHash = await hash(

                        currentPassword,

                        admin.salt

                    );


                    if (currentHash !== admin.passwordHash) {

                        throw new Error(
                            "Current password did not match."
                        );

                    }


                    if (newPassword.length < 10) {

                        throw new Error(
                            "Your new password must contain at least 10 characters."
                        );

                    }


                    if (newPassword !== confirmPassword) {

                        throw new Error(
                            "Both new passwords must match."
                        );

                    }


                    admin.salt = db.makeId("salt");


                    admin.passwordHash = await hash(

                        newPassword,

                        admin.salt

                    );


                    if (set(db.keys.admin, admin) === false) {

                        throw new Error(
                            "Unable to save the new password."
                        );

                    }


                    $("adminPasswordForm").reset();


                    message.textContent =
                        "Password changed on this device.";


                } catch (error) {

                    message.textContent =
                        error.message || "Unable to change password.";

                }

            }

        );

    }



    /* ======================================
       38. NOTIFICATION BUTTON
    ====================================== */

    function initializeNotifications() {

        $("notificationButton")?.addEventListener(

            "click",

            function () {

                toast(

                    `${orders().length} customer enquiries in this browser.`

                );

            }

        );

    }



    /* ======================================
       39. FOOTER YEAR
    ====================================== */

    function initializeFooter() {

        const footerYear = $("adminFooterYear");


        if (footerYear) {

            footerYear.textContent =
                new Date().getFullYear();

        }

    }



    /* ======================================
       40. INITIALIZE ADMINISTRATOR SYSTEM
    ====================================== */

    function boot() {

        initializeFooter();


        initializeLogin();

        initializePasswordToggle();

        initializeForgotPassword();

        initializeLogout();

        initializeNavigation();

        initializeFilters();

        initializeImagePreview();

        initializeVehicleForm();

        initializeDocumentClicks();

        initializeDeleteModal();

        initializeOrderStatus();

        initializeReplyForm();

        initializeProfileForm();

        initializePasswordForm();

        initializeNotifications();


        /*
            Only restore the dashboard when the saved
            session matches the registered administrator.

            This is a development-level browser check,
            not production authentication.
        */

        if (checkAdminSession()) {

            enterDashboard();

        }

    }



    /* ======================================
       41. START APPLICATION
    ====================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            boot

        );

    } else {

        boot();

    }


})();
