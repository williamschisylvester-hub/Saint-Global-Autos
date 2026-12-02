
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   CUSTOMER AUTHENTICATION & ACCOUNT SYSTEM
========================================== */

(function () {

    "use strict";


    /* ======================================
       1. INITIALIZE SHARED SYSTEMS
    ====================================== */

    const store = window.SanitStore;
    const ui = window.SanitUI;


    if (!store || !ui) {

        console.error(
            "SANIT GLOBAL AUTO'S LTD: Customer authentication could not initialize."
        );

        return;

    }


    const $ = function (id) {

        return document.getElementById(id);

    };



    /* ======================================
       2. STORAGE HELPERS
    ====================================== */

    function readCustomers() {

        const result = store.read(
            store.keys.customers,
            []
        );

        return Array.isArray(result) ? result : [];

    }


    function readSession() {

        return store.read(
            store.keys.customerSession,
            null
        );

    }


    function readArray(key) {

        const result = store.read(key, []);

        return Array.isArray(result) ? result : [];

    }


    function getCurrentCustomer() {

        const currentSession = readSession();

        if (!currentSession || !currentSession.customerId) {

            return null;

        }


        return readCustomers().find(function (customer) {

            return customer.id === currentSession.customerId;

        }) || null;

    }



    /* ======================================
       3. PASSWORD HASHING
    ====================================== */

    async function hashPassword(password, salt) {

        if (
            !window.crypto ||
            !window.crypto.subtle ||
            typeof TextEncoder === "undefined"
        ) {

            throw new Error(
                "Please open this app through a local web server, such as VS Code Live Server, to use account features."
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


        const result = await window.crypto.subtle.deriveBits(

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

            new Uint8Array(result),

            function (byte) {

                return byte.toString(16).padStart(2, "0");

            }

        ).join("");

    }



    /* ======================================
       4. SESSION PROTECTION
    ====================================== */

    function requireSession() {

        const customer = getCurrentCustomer();


        if (!customer) {

            const currentPage =
                location.pathname.split("/").pop() +
                location.search;


            location.href =
                "login.html?next=" +
                encodeURIComponent(currentPage);


            return null;

        }


        return customer;

    }



    /* ======================================
       5. CUSTOMER HEADER
    ====================================== */

    function renderHeader() {

        const holder = $("customerHeader");

        if (!holder) return;


        const signedIn = !!getCurrentCustomer();


        holder.innerHTML = `

            <a
                class="customer-brand"
                href="../index.html"
            >
                SANIT GLOBAL AUTO'S
            </a>


            <nav
                class="customer-nav"
                aria-label="Customer navigation"
            >

                <a href="../index.html#collection">
                    Browse cars
                </a>

                <a href="dashboard.html">
                    My dashboard
                </a>

                <a href="account.html">
                    My account
                </a>


                ${
                    signedIn

                        ? '<a href="#" data-logout>Sign out</a>'

                        : '<a href="login.html">Sign in</a>'
                }

            </nav>

        `;

    }



    /* ======================================
       6. LOGOUT
    ====================================== */

    function logout() {

        localStorage.removeItem(
            store.keys.customerSession
        );


        location.href = "login.html";

    }



    /* ======================================
       7. VEHICLE IMAGE PATH
    ====================================== */

    function getImagePath(path) {

        const fallback =
            "../Assets/Images/lexusrx350.jpeg";


        if (typeof path !== "string" || !path.trim()) {

            return fallback;

        }


        const value = path.trim();


        /*
            Allow HTTP and HTTPS image URLs.
        */

        if (/^https?:\/\//i.test(value)) {

            return value;

        }


        /*
            Allow data and blob image URLs.
            These should only be supplied by trusted
            application data.
        */

        if (/^(data:image\/|blob:)/i.test(value)) {

            return value;

        }


        /*
            Convert normal relative image paths
            to paths relative to the Customer folder.
        */

        if (/^(?!\/)(?![a-z][a-z0-9+.-]*:)[^\s]+$/i.test(value)) {

            if (value.startsWith("../")) {

                return value;

            }

            return "../" + value;

        }


        return fallback;

    }



    /* ======================================
       8. VEHICLE AVAILABILITY
    ====================================== */

    function isVehicleAvailable(car) {

        if (!car) return false;


        const status = String(
            car.availability || ""
        ).trim().toLowerCase();


        return [

            "available",
            "in-stock"

        ].includes(status);

    }



    /* ======================================
       9. VEHICLE CARD FOR CUSTOMER DASHBOARD
    ====================================== */

    function createVehicleCard(car) {

        if (!car || car.id === undefined || car.id === null) {

            return "";

        }


        return `

            <article class="car-tile">

                <img
                    src="${ui.escapeHTML(getImagePath(car.image))}"
                    alt="${ui.escapeHTML(car.name || "Vehicle")}"
                    loading="lazy"
                >


                <div class="car-tile-body">

                    <p class="muted">

                        ${ui.escapeHTML(car.condition || "Condition not specified")}

                        ·

                        ${ui.escapeHTML(car.category || "Vehicle")}

                    </p>


                    <h3>
                        ${ui.escapeHTML(car.name || "Unnamed Vehicle")}
                    </h3>


                    <strong>
                        ${ui.money(car.price)}
                    </strong>


                    <div class="car-actions">

                        <a
                            class="button-primary"
                            href="car-details.html?id=${encodeURIComponent(car.id)}"
                        >
                            View details
                        </a>


                        <button
                            class="button-secondary"
                            type="button"
                            data-wishlist="${ui.escapeHTML(car.id)}"
                            aria-pressed="true"
                        >
                            Saved
                        </button>

                    </div>

                </div>

            </article>

        `;

    }



    /* ======================================
       10. WISHLIST MANAGEMENT
    ====================================== */

    function toggleWishlist(button) {

        const id = button.dataset.wishlist ||
                   button.dataset.wishlistToggle;


        if (!id) return;


        const ids = readArray(store.keys.wishlist);


        const alreadySaved = ids.includes(id);


        const updated = alreadySaved

            ? ids.filter(function (item) {

                return item !== id;

            })

            : [...ids, id];


        store.write(
            store.keys.wishlist,
            updated
        );


        const saved = !alreadySaved;


        button.textContent = saved
            ? "Saved"
            : "Save vehicle";


        button.setAttribute(
            "aria-pressed",
            String(saved)
        );


        /*
            Remove the card from the dashboard
            when the customer unsaves it.
        */

        if (
            document.body.dataset.page === "dashboard" &&
            !saved
        ) {

            button.closest(".car-tile")?.remove();


            const list = $("savedVehicles");


            if (
                list &&
                !list.querySelector(".car-tile")
            ) {

                list.innerHTML = `

                    <p class="empty-state">
                        You have not saved any vehicles yet.
                        Browse the collection and save cars
                        you are interested in.
                    </p>

                `;

            }

        }


        if (typeof ui.notify === "function") {

            ui.notify(

                saved

                    ? "Vehicle saved to your list."

                    : "Removed from saved vehicles."

            );

        }

    }



    /* ======================================
       11. GLOBAL CUSTOMER CLICK EVENTS
    ====================================== */

    document.addEventListener("click", function (event) {

        const target = event.target;


        if (!target || typeof target.closest !== "function") {

            return;

        }


        /* LOGOUT */

        const logoutButton = target.closest("[data-logout]");


        if (logoutButton) {

            event.preventDefault();

            logout();

            return;

        }


        /* WISHLIST */

        const saveButton = target.closest(
            "[data-wishlist], [data-wishlist-toggle]"
        );


        if (saveButton) {

            event.preventDefault();

            toggleWishlist(saveButton);

        }

    });



    /* ======================================
       12. CUSTOMER LOGIN
    ====================================== */

    const loginForm = $("customerLoginForm");


    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();


            const message = $("authMessage");

            const emailInput = $("email");

            const passwordInput = $("password");


            if (!emailInput || !passwordInput || !message) {

                return;

            }


            const email = emailInput.value.trim().toLowerCase();

            const password = passwordInput.value;


            message.textContent = "";


            try {

                const user = readCustomers().find(function (customer) {

                    return String(customer.email || "").toLowerCase() === email;

                });


                if (!user || !user.salt || !user.passwordHash) {

                    throw new Error(
                        "Email or password was not recognised."
                    );

                }


                const enteredHash = await hashPassword(
                    password,
                    user.salt
                );


                if (enteredHash !== user.passwordHash) {

                    throw new Error(
                        "Email or password was not recognised."
                    );

                }


                store.write(

                    store.keys.customerSession,

                    {

                        customerId: user.id,

                        signedInAt: new Date().toISOString()

                    }

                );


                const requestedPage =
                    new URLSearchParams(location.search).get("next");


                const allowedPages = [

                    "dashboard.html",
                    "account.html",
                    "checkout.html"

                ];


                const nextPage = requestedPage
                    ? requestedPage.split("?")[0]
                    : "dashboard.html";


                if (allowedPages.includes(nextPage)) {

                    location.href = requestedPage;

                } else {

                    location.href = "dashboard.html";

                }


            } catch (error) {

                message.textContent =
                    error.message || "Unable to sign in. Please try again.";

            }

        });

    }



    /* ======================================
       13. CUSTOMER REGISTRATION
    ====================================== */

    const registerForm = $("customerRegisterForm");


    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();


            const message = $("authMessage");

            const nameInput = $("name");

            const emailInput = $("email");

            const phoneInput = $("phone");

            const passwordInput = $("password");


            if (
                !message ||
                !nameInput ||
                !emailInput ||
                !phoneInput ||
                !passwordInput
            ) {

                return;

            }


            const name = nameInput.value.trim();

            const email = emailInput.value.trim().toLowerCase();

            const phone = phoneInput.value.trim();

            const password = passwordInput.value;


            message.textContent = "";


            if (!name || !email || !phone || !password) {

                message.textContent =
                    "Please complete all required fields.";

                return;

            }


            if (password.length < 8) {

                message.textContent =
                    "Choose a password with at least 8 characters.";

                return;

            }


            const allCustomers = readCustomers();


            const existingCustomer = allCustomers.some(function (customer) {

                return String(customer.email || "").toLowerCase() === email;

            });


            if (existingCustomer) {

                message.textContent =
                    "An account with this email already exists. Please sign in.";

                return;

            }


            try {

                const salt = store.makeId("salt");


                const user = {

                    id: store.makeId("customer"),

                    name: name,

                    email: email,

                    phone: phone,

                    createdAt: new Date().toISOString(),

                    salt: salt,

                    passwordHash: await hashPassword(password, salt)

                };


                allCustomers.push(user);


                store.write(
                    store.keys.customers,
                    allCustomers
                );


                store.write(

                    store.keys.customerSession,

                    {

                        customerId: user.id,

                        signedInAt: new Date().toISOString()

                    }

                );


                location.href = "dashboard.html";


            } catch (error) {

                message.textContent =
                    error.message || "Unable to create your account. Please try again.";

            }

        });

    }



    /* ======================================
       14. CUSTOMER DASHBOARD
    ====================================== */

    if (document.body.dataset.page === "dashboard") {

        const user = requireSession();


        if (user) {

            const welcomeName = $("welcomeName");

            const vehicleCount = $("vehicleCount");

            const savedVehicles = $("savedVehicles");

            const customerOrders = $("customerOrders");

            const customerMessages = $("customerMessages");


            /* CUSTOMER NAME */

            if (welcomeName) {

                welcomeName.textContent =
                    user.name.split(" ")[0];

            }


            /* VEHICLE COUNT */

            const vehicles = store.allVehicles();


            const availableVehicles = Array.isArray(vehicles)

                ? vehicles.filter(isVehicleAvailable)

                : [];


            if (vehicleCount) {

                vehicleCount.textContent =
                    availableVehicles.length;

            }


            /* SAVED VEHICLES */

            const savedIDs = readArray(
                store.keys.wishlist
            );


            const savedCars = Array.isArray(vehicles)

                ? vehicles.filter(function (car) {

                    return savedIDs.includes(car.id);

                })

                : [];


            if (savedVehicles) {

                savedVehicles.innerHTML = savedCars.length

                    ? savedCars.map(createVehicleCard).join("")

                    : `

                        <p class="empty-state">
                            You have not saved any vehicles yet.
                            Browse the collection and save cars
                            you are interested in.
                        </p>

                    `;

            }


            /* CUSTOMER ENQUIRIES */

            const orders = readArray(
                store.keys.orders
            ).filter(function (order) {

                return order.customerId === user.id;

            });


            if (customerOrders) {

                customerOrders.innerHTML = orders.length

                    ? orders.map(function (order) {

                        return `

                            <tr>

                                <td>
                                    ${ui.escapeHTML(order.reference || "—")}
                                </td>

                                <td>
                                    ${ui.escapeHTML(order.vehicleName || "—")}
                                </td>

                                <td>
                                    ${ui.formatDate(order.createdAt)}
                                </td>

                                <td>

                                    <span class="status-pill">
                                        ${ui.escapeHTML(order.status || "Pending")}
                                    </span>

                                </td>

                            </tr>

                        `;

                    }).join("")

                    : `

                        <tr>

                            <td colspan="4">
                                No enquiries yet.
                            </td>

                        </tr>

                    `;

            }


            /* CUSTOMER MESSAGES */

            const messages = readArray(
                store.keys.messages
            ).filter(function (item) {

                return item.customerId === user.id;

            });


            if (customerMessages) {

                customerMessages.innerHTML = messages.length

                    ? messages.map(function (item) {

                        const conversation = Array.isArray(item.messages)

                            ? item.messages

                            : [];


                        if (!conversation.length) {

                            return "";

                        }


                        return `

                            <article class="customer-message">

                                <h3>
                                    ${ui.escapeHTML(
                                        conversation[0].text || "Vehicle enquiry"
                                    )}
                                </h3>


                                ${conversation.map(function (message) {

                                    return `

                                        <p>

                                            <strong>
                                                ${ui.escapeHTML(message.sender || "Customer")}:
                                            </strong>

                                            ${ui.escapeHTML(message.text || "")}

                                        </p>

                                    `;

                                }).join("")}

                            </article>

                        `;

                    }).join("")

                    : `

                        <p class="empty-state">
                            Your dealership messages will appear here
                            after you submit a vehicle enquiry.
                        </p>

                    `;

            }

        }

    }



    /* ======================================
       15. CUSTOMER ACCOUNT
    ====================================== */

    if (document.body.dataset.page === "account") {

        const user = requireSession();


        if (user) {

            const accountName = $("accountName");

            const accountEmail = $("accountEmail");

            const accountPhone = $("accountPhone");

            const accountForm = $("accountForm");

            const accountMessage = $("accountMessage");


            if (
                accountName &&
                accountEmail &&
                accountPhone
            ) {

                accountName.value = user.name;

                accountEmail.value = user.email;

                accountPhone.value = user.phone || "";

            }


            if (accountForm) {

                accountForm.addEventListener("submit", function (event) {

                    event.preventDefault();


                    if (!accountMessage || !accountName || !accountPhone) {

                        return;

                    }


                    const all = readCustomers();


                    const index = all.findIndex(function (customer) {

                        return customer.id === user.id;

                    });


                    if (index === -1) {

                        accountMessage.textContent =
                            "Your account could not be found. Please sign in again.";

                        return;

                    }


                    const updatedName = accountName.value.trim();

                    const updatedPhone = accountPhone.value.trim();


                    if (!updatedName || !updatedPhone) {

                        accountMessage.textContent =
                            "Please enter your name and phone number.";

                        return;

                    }


                    all[index] = {

                        ...all[index],

                        name: updatedName,

                        phone: updatedPhone

                    };


                    store.write(
                        store.keys.customers,
                        all
                    );


                    accountMessage.textContent =
                        "Your profile has been updated on this device.";

                });

            }

        }

    }



    /* ======================================
       16. VEHICLE DETAILS
    ====================================== */

    if (document.body.dataset.page === "car-details") {

        const id = new URLSearchParams(
            location.search
        ).get("id");


        const vehicles = store.allVehicles();


        const car = Array.isArray(vehicles)

            ? vehicles.find(function (item) {

                return String(item.id) === String(id);

            })

            : null;


        const panel = $("carDetail");


        if (panel) {

            if (car) {

                const available = isVehicleAvailable(car);


                panel.innerHTML = `

                    <div class="customer-panel">

                        <img

                            style="width:100%;max-height:420px;object-fit:cover;border-radius:10px"

                            src="${ui.escapeHTML(getImagePath(car.image))}"

                            alt="${ui.escapeHTML(car.name || "Vehicle")}"

                        >


                        <p class="muted">

                            ${ui.escapeHTML(car.condition || "Condition not specified")}

                            ·

                            ${ui.escapeHTML(car.year || "Year unlisted")}

                            ·

                            ${ui.escapeHTML(car.category || "Vehicle")}

                        </p>


                        <h1>
                            ${ui.escapeHTML(car.name || "Vehicle details")}
                        </h1>


                        <p>
                            <strong>
                                ${ui.money(car.price)}
                            </strong>
                        </p>


                        <p>
                            ${ui.escapeHTML(
                                car.description ||
                                "Contact us to confirm vehicle details and availability."
                            )}
                        </p>


                        <p class="status-pill">

                            ${available ? "Available" : "Currently unavailable"}

                        </p>


                        <div class="button-row">

                            ${
                                available

                                    ? `

                                        <a
                                            class="button-primary"
                                            href="checkout.html?id=${encodeURIComponent(car.id)}"
                                        >
                                            Send an enquiry
                                        </a>

                                    `

                                    : `

                                        <button
                                            class="button-primary"
                                            type="button"
                                            disabled
                                        >
                                            Currently unavailable
                                        </button>

                                    `
                            }


                            <button

                                class="button-secondary"

                                type="button"

                                data-wishlist="${ui.escapeHTML(car.id)}"

                                aria-pressed="${readArray(store.keys.wishlist).includes(car.id)}"

                            >

                                ${
                                    readArray(store.keys.wishlist).includes(car.id)

                                        ? "Saved"

                                        : "Save vehicle"
                                }

                            </button>

                        </div>

                    </div>

                `;

            } else {

                panel.innerHTML = `

                    <div class="customer-panel">

                        <h1>
                            Vehicle details
                        </h1>


                        <p>
                            This vehicle could not be found in the
                            current inventory. Please browse the
                            collection and choose another vehicle.
                        </p>


                        <a
                            class="button-primary"
                            href="../index.html#collection"
                        >
                            Browse vehicles
                        </a>

                    </div>

                `;

            }

        }

    }



    /* ======================================
       17. CUSTOMER VEHICLE ENQUIRY
    ====================================== */

    if (document.body.dataset.page === "checkout") {

        const user = requireSession();


        const id = new URLSearchParams(
            location.search
        ).get("id");


        const vehicles = store.allVehicles();


        const car = Array.isArray(vehicles)

            ? vehicles.find(function (item) {

                return String(item.id) === String(id);

            })

            : null;


        const vehicleDisplay = $("enquiryVehicle");

        const form = $("enquiryForm");

        const messageInput = $("enquiryMessage");


        if (vehicleDisplay) {

            vehicleDisplay.textContent = car

                ? car.name

                : "Vehicle not found";

        }


        if (!car && vehicleDisplay) {

            vehicleDisplay.textContent =
                "This vehicle is no longer available.";

        }


        if (
            form &&
            user &&
            car &&
            isVehicleAvailable(car)
        ) {

            form.addEventListener("submit", function (event) {

                event.preventDefault();


                const enquiryMessage =
                    messageInput?.value.trim() || "";


                if (!enquiryMessage) {

                    if (messageInput) {

                        messageInput.focus();

                    }

                    return;

                }


                /*
                    Check the inventory again before saving
                    the enquiry, in case availability changed.
                */

                const latestVehicles = store.allVehicles();


                const latestCar = Array.isArray(latestVehicles)

                    ? latestVehicles.find(function (item) {

                        return String(item.id) === String(car.id);

                    })

                    : null;


                if (!latestCar || !isVehicleAvailable(latestCar)) {

                    if (vehicleDisplay) {

                        vehicleDisplay.textContent =
                            "This vehicle is currently unavailable.";

                    }

                    ui.notify(
                        "This vehicle is no longer available."
                    );

                    return;

                }


                /* CREATE ENQUIRY */

                const orders = readArray(
                    store.keys.orders
                );


                const createdAt =
                    new Date().toISOString();


                const enquiry = {

                    id: store.makeId("enquiry"),

                    reference:
                        "SGA-" + Date.now().toString().slice(-6),

                    customerId: user.id,

                    vehicleId: latestCar.id,

                    vehicleName: latestCar.name,

                    message: enquiryMessage,

                    status: "pending",

                    createdAt: createdAt

                };


                orders.unshift(enquiry);


                store.write(
                    store.keys.orders,
                    orders
                );


                /* CREATE CUSTOMER MESSAGE */

                const messages = readArray(
                    store.keys.messages
                );


                messages.unshift({

                    id: enquiry.id,

                    customerId: user.id,

                    customerName: user.name,

                    email: user.email,

                    messages: [

                        {

                            sender: user.name,

                            text: enquiryMessage,

                            createdAt: createdAt

                        }

                    ]

                });


                store.write(
                    store.keys.messages,
                    messages
                );


                if (typeof ui.notify === "function") {

                    ui.notify(
                        "Your enquiry was saved on this device."
                    );

                }


                location.href = "dashboard.html";

            });

        } else if (form && car && !isVehicleAvailable(car)) {

            form.addEventListener("submit", function (event) {

                event.preventDefault();


                ui.notify(
                    "This vehicle is currently unavailable."
                );

            });

        }

    }



    /* ======================================
       18. INITIALIZE CUSTOMER HEADER
    ====================================== */

    renderHeader();


})();
