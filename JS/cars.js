
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   VEHICLE COLLECTION CONTROLLER
   Homepage Vehicle Rendering
========================================== */

(function () {

    "use strict";


    /* ======================================
       1. INITIALIZE VEHICLE COLLECTION
    ====================================== */

    document.addEventListener("DOMContentLoaded", function () {

        const store = window.SanitStore;

        const grid = document.getElementById("vehicleGrid");


        /* CHECK REQUIRED ELEMENTS */

        if (!store || !grid) {

            console.warn(
                "SANIT GLOBAL AUTO'S LTD: Vehicle collection could not be initialized."
            );

            return;

        }


        /* CHECK STORAGE FUNCTION */

        if (typeof store.allVehicles !== "function") {

            console.error(
                "SanitStore.allVehicles() is unavailable."
            );

            grid.innerHTML = `
                <p class="empty-collection">
                    Vehicle information is currently unavailable.
                    Please try again later.
                </p>
            `;

            return;

        }



        /* ======================================
           2. HTML ESCAPING FUNCTION
        ====================================== */

        function escapeHTML(value) {

            return String(value ?? "").replace(
                /[&<>"']/g,
                function (character) {

                    const entities = {

                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        '"': "&quot;",
                        "'": "&#39;"

                    };

                    return entities[character];

                }
            );

        }



        /* ======================================
           3. NORMALIZE TEXT VALUES
        ====================================== */

        function normalize(value) {

            return String(value ?? "")
                .trim()
                .toLowerCase()
                .replace(/\s+/g, "-");

        }



        /* ======================================
           4. FORMAT VEHICLE PRICE
        ====================================== */

        function formatPrice(value) {

            const price = Number(value);

            if (!Number.isFinite(price) || price <= 0) {

                return "Enquire for price";

            }


            const currency =
                window.SanitConfig?.currency || "NGN";


            try {

                return new Intl.NumberFormat("en-NG", {

                    style: "currency",

                    currency: currency,

                    maximumFractionDigits: 0

                }).format(price);

            } catch (error) {

                console.error(
                    "Unable to format vehicle price:",
                    error
                );

                return "Enquire for price";

            }

        }



        /* ======================================
           5. FORMAT VEHICLE CONDITION
        ====================================== */

        function getCondition(condition) {

            const value = normalize(condition);


            const conditions = {

                "brand-new": {
                    value: "new",
                    label: "BRAND NEW"
                },

                "new": {
                    value: "new",
                    label: "BRAND NEW"
                },

                "foreign-used": {
                    value: "foreign-used",
                    label: "FOREIGN USED"
                },

                "nigerian-used": {
                    value: "nigerian-used",
                    label: "NIGERIAN USED"
                }

            };


            return conditions[value] || {

                value: "unknown",

                label: "CONDITION NOT SPECIFIED"

            };

        }



        /* ======================================
           6. DETERMINE VEHICLE POWERTRAIN
        ====================================== */

        function getPowertrain(car) {

            const fuel = normalize(car.fuel);

            const category = normalize(car.category);


            if (
                category === "electric" ||
                fuel === "electric" ||
                fuel === "ev"
            ) {

                return "electric";

            }


            if (
                fuel === "hybrid" ||
                fuel === "plug-in-hybrid" ||
                fuel === "plug-in-hybrid-electric"
            ) {

                return "hybrid";

            }


            return fuel || "petrol";

        }



        /* ======================================
           7. CHECK VEHICLE AVAILABILITY
        ====================================== */

        function isAvailable(availability) {

            const status = normalize(availability);


            return [

                "available",
                "in-stock"

            ].includes(status);

        }



        /* ======================================
           8. CHECK VEHICLE IMAGE
        ====================================== */

        function getVehicleImage(image) {

            const fallbackImage =
                "Assets/Images/lexusrx350.jpeg";


            if (typeof image !== "string" || !image.trim()) {

                return fallbackImage;

            }


            const imagePath = image.trim();


            /*
                Only allow normal web URLs or relative
                image paths. Reject unsafe URL schemes.
            */

            const safeURL =
                /^https?:\/\//i.test(imagePath);

            const safeRelativePath =
                /^(?!\/)(?![a-z][a-z0-9+.-]*:)[^\s]+$/i.test(imagePath);


            if (safeURL || safeRelativePath) {

                return imagePath;

            }


            return fallbackImage;

        }



        /* ======================================
           9. GENERATE VEHICLE CARD
        ====================================== */

        function createVehicleCard(car) {

            if (!car || car.id === undefined || car.id === null) {

                console.warn(
                    "A vehicle without a valid ID was skipped:",
                    car
                );

                return "";

            }


            const vehicleID = String(car.id);


            const name = String(

                car.name ||
                [car.brand, car.model].filter(Boolean).join(" ") ||
                "Unnamed Vehicle"

            );


            const condition = getCondition(car.condition);

            const category =
                normalize(car.category) || "vehicle";

            const powertrain =
                getPowertrain(car);

            const available =
                isAvailable(car.availability);

            const image =
                getVehicleImage(car.image);


            /* VEHICLE SEARCH TAGS */

            const tags = [

                car.brand || "",

                car.model || "",

                category === "luxury" || car.featured ? "luxury" : "",

                car.fuel || ""

            ].join(" ").toLowerCase();


            /* VEHICLE YEAR */

            const year = car.year || "Year unlisted";


            /* VEHICLE MILEAGE */

            const mileage = Number(car.mileage);

            const mileageText =
                Number.isFinite(mileage) && mileage > 0
                    ? ` · ${mileage.toLocaleString("en-NG")} km`
                    : "";


            /* VEHICLE POWERTRAIN LABEL */

            let powertrainLabel = "";


            if (powertrain === "electric") {

                powertrainLabel = `
                    <span class="powertrain-label electric-label">
                        FULLY ELECTRIC
                    </span>
                `;

            } else if (powertrain === "hybrid") {

                powertrainLabel = `
                    <span class="powertrain-label hybrid-label">
                        HYBRID
                    </span>
                `;

            }


            /* VEHICLE AVAILABILITY */

            const availabilityText = available
                ? "VIEW DETAILS"
                : "VIEW DETAILS - SOLD OUT";


            /* VEHICLE DETAIL URL */

            const detailURL =
                "Customer/car-details.html?id=" +
                encodeURIComponent(vehicleID);


            /* RETURN COMPLETE VEHICLE CARD */

            return `

                <article
                    class="vehicle-card"
                    data-vehicle-id="${escapeHTML(vehicleID)}"
                    data-condition="${escapeHTML(condition.value)}"
                    data-category="${escapeHTML(category)}"
                    data-tags="${escapeHTML(tags)}"
                    data-powertrain="${escapeHTML(powertrain)}"
                >

                    <div class="vehicle-image">

                        <img
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(name)}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='${escapeHTML("Assets/Images/lexusrx350.jpeg")}';"
                        >

                        <span class="condition-label ${escapeHTML(condition.value)}">
                            ${escapeHTML(condition.label)}
                        </span>

                        ${powertrainLabel}

                    </div>


                    <div class="vehicle-information">

                        <span class="vehicle-category">
                            ${escapeHTML(category.toUpperCase())}
                        </span>


                        <h3>
                            ${escapeHTML(name)}
                        </h3>


                        <p class="vehicle-year">
                            ${escapeHTML(year)}${escapeHTML(mileageText)}
                        </p>


                        <div class="vehicle-specifications">

                            <span>
                                ${escapeHTML(car.fuel || "—")}
                            </span>

                            <span>
                                ${escapeHTML(car.transmission || "—")}
                            </span>

                            <span>
                                ${escapeHTML(car.colour || "—")}
                            </span>

                        </div>


                        <div class="vehicle-bottom">

                            <span class="vehicle-price">
                                ${escapeHTML(formatPrice(car.price))}
                            </span>


                            <a
                                href="${escapeHTML(detailURL)}"
                                class="vehicle-link"
                                aria-label="View details for ${escapeHTML(name)}"
                            >
                                ${availabilityText}
                            </a>

                        </div>


                        <button
                            class="vehicle-save-button"
                            type="button"
                            data-wishlist-toggle="${escapeHTML(vehicleID)}"
                            aria-pressed="false"
                        >
                            ♡ Save vehicle
                        </button>

                    </div>

                </article>

            `;

        }



        /* ======================================
           10. LOAD VEHICLE RECORDS
        ====================================== */

        let vehicles = [];


        try {

            const storedVehicles = store.allVehicles();


            if (Array.isArray(storedVehicles)) {

                vehicles = storedVehicles;

            } else {

                console.error(
                    "Vehicle storage returned an invalid collection."
                );

            }

        } catch (error) {

            console.error(
                "Unable to load vehicle records:",
                error
            );


            grid.innerHTML = `

                <p class="empty-collection">
                    We are unable to load our vehicle collection
                    right now. Please try again later.
                </p>

            `;

            return;

        }



        /* ======================================
           11. DISPLAY VEHICLE CARDS
        ====================================== */

        const cards = vehicles.map(function (car) {

            return createVehicleCard(car);

        }).filter(Boolean);


        if (cards.length === 0) {

            grid.innerHTML = `

                <p class="empty-collection">
                    No vehicles are currently listed.
                    Please check back soon.
                </p>

            `;

        } else {

            grid.innerHTML = cards.join("");

        }



        /* ======================================
           12. INITIALIZATION MESSAGE
        ====================================== */

        console.log(

            "SANIT GLOBAL AUTO'S LTD vehicle collection initialized successfully.",

            {

                totalVehicles: vehicles.length,

                displayedVehicles: cards.length

            }

        );

    });

})();
