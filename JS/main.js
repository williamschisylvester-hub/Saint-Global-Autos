
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   HOMEPAGE CONTROLLER
   Vehicle Discovery, Navigation and Newsletter
========================================== */

document.addEventListener("DOMContentLoaded", function () {


    /* ======================================
       1. VEHICLE COLLECTION ELEMENTS
    ====================================== */

    const vehicleCards = document.querySelectorAll(
        ".vehicle-card"
    );

    const vehicleGrid = document.getElementById(
        "vehicleGrid"
    );

    const filterButtons = document.querySelectorAll(
        ".filter-button"
    );

    const vehicleSearch = document.getElementById(
        "vehicleSearch"
    );

    const categoryFilter = document.getElementById(
        "categoryFilter"
    );

    const powertrainFilter = document.getElementById(
        "powertrainFilter"
    );

    const clearFiltersButton = document.getElementById(
        "clearFilters"
    );

    const resultsCount = document.getElementById(
        "resultsCount"
    );


    /* ======================================
       2. FILTER SETTINGS
    ====================================== */

    let activeCondition = "all";
    let activeCategory = "all";
    let activePowertrain = "all";
    let activeSearch = "";


    /* ======================================
       3. VEHICLE FILTER FUNCTION
    ====================================== */

    function filterVehicles() {

        let visibleCount = 0;

        vehicleCards.forEach(function (card) {

            const condition =
                (card.dataset.condition || "").toLowerCase();

            const category =
                (card.dataset.category || "").toLowerCase();

            const tags =
                (card.dataset.tags || "").toLowerCase();

            const powertrain =
                (card.dataset.powertrain || "").toLowerCase();


            /* CONDITION CHECK */

            const conditionMatches =
                activeCondition === "all" ||
                condition === activeCondition;


            /* CATEGORY CHECK */

            let categoryMatches = true;

            if (activeCategory !== "all") {

                if (activeCategory === "luxury") {

                    categoryMatches =
                        tags.includes("luxury");

                } else if (activeCategory === "electric") {

                    categoryMatches =
                        powertrain === "electric";

                } else {

                    categoryMatches =
                        category === activeCategory;

                }

            }


            /* POWERTRAIN CHECK */

            const powertrainMatches =
                activePowertrain === "all" ||
                powertrain === activePowertrain;


            /* SEARCH CHECK */

            const searchableText = [

                card.querySelector("h3")?.textContent || "",

                card.querySelector(".vehicle-category")?.textContent || "",

                card.querySelector(".vehicle-year")?.textContent || "",

                tags,

                category,

                condition,

                powertrain

            ].join(" ").toLowerCase();


            const searchMatches =
                activeSearch === "" ||
                searchableText.includes(activeSearch);


            /* FINAL FILTER RESULT */

            const shouldShow =
                conditionMatches &&
                categoryMatches &&
                powertrainMatches &&
                searchMatches;


            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }

        });


        /* ==================================
           EMPTY COLLECTION MESSAGE
        ================================== */

        if (vehicleGrid) {

            let emptyMessage = document.getElementById(
                "emptyCollection"
            );

            if (visibleCount === 0) {

                if (!emptyMessage) {

                    emptyMessage = document.createElement("div");

                    emptyMessage.id = "emptyCollection";

                    emptyMessage.className = "empty-collection";

                    emptyMessage.setAttribute("role", "status");

                    vehicleGrid.appendChild(emptyMessage);

                }

                emptyMessage.textContent =
                    "No vehicles match your search. Try changing your filters or search term.";

            } else if (emptyMessage) {

                emptyMessage.remove();

            }

        }


        /* ==================================
           UPDATE RESULTS COUNT
        ================================== */

        if (resultsCount) {

            resultsCount.textContent =
                "Showing " + visibleCount +
                " of " + vehicleCards.length +
                " vehicles";

        }

    }



    /* ======================================
       4. CONDITION FILTER BUTTONS
    ====================================== */

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            filterButtons.forEach(function (item) {

                item.classList.remove("active");

            });

            button.classList.add("active");

            activeCondition =
                (button.dataset.filter || "all").toLowerCase();

            filterVehicles();

        });

    });



    /* ======================================
       5. VEHICLE SEARCH
    ====================================== */

    if (vehicleSearch) {

        vehicleSearch.addEventListener("input", function () {

            activeSearch =
                vehicleSearch.value.trim().toLowerCase();

            filterVehicles();

        });

    }



    /* ======================================
       6. CATEGORY FILTER
    ====================================== */

    if (categoryFilter) {

        categoryFilter.addEventListener("change", function () {

            activeCategory =
                categoryFilter.value.toLowerCase();

            filterVehicles();

        });

    }



    /* ======================================
       7. POWERTRAIN FILTER
    ====================================== */

    if (powertrainFilter) {

        powertrainFilter.addEventListener("change", function () {

            activePowertrain =
                powertrainFilter.value.toLowerCase();

            filterVehicles();

        });

    }



    /* ======================================
       8. CATEGORY CARDS
    ====================================== */

    const categoryCards = document.querySelectorAll(
        ".category-card"
    );

    categoryCards.forEach(function (card) {

        card.addEventListener("click", function () {

            const selectedCategory =
                (card.dataset.categoryFilter || "all").toLowerCase();


            activeCategory = selectedCategory;

            activeCondition = "all";

            activePowertrain = "all";

            activeSearch = "";


            if (categoryFilter) {
                categoryFilter.value = selectedCategory;
            }

            if (powertrainFilter) {
                powertrainFilter.value = "all";
            }

            if (vehicleSearch) {
                vehicleSearch.value = "";
            }


            /* RESET CONDITION BUTTONS */

            filterButtons.forEach(function (button) {

                button.classList.toggle(
                    "active",
                    button.dataset.filter === "all"
                );

            });


            filterVehicles();

        });

    });



    /* ======================================
       9. ELECTRIC AND HYBRID SHOWCASE BUTTONS
    ====================================== */

    const electricExploreButtons = document.querySelectorAll(
        "[data-powertrain-link]"
    );

    electricExploreButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedPowertrain =
                (button.dataset.powertrainLink || "").toLowerCase();


            if (!selectedPowertrain) {
                return;
            }


            activeCondition = "all";

            activeCategory = "all";

            activePowertrain = selectedPowertrain;

            activeSearch = "";


            if (vehicleSearch) {
                vehicleSearch.value = "";
            }

            if (categoryFilter) {
                categoryFilter.value = "all";
            }

            if (powertrainFilter) {
                powertrainFilter.value = selectedPowertrain;
            }


            /* RESET CONDITION BUTTONS */

            filterButtons.forEach(function (filterButton) {

                filterButton.classList.toggle(
                    "active",
                    filterButton.dataset.filter === "all"
                );

            });


            filterVehicles();


            /* MOVE CUSTOMER TO VEHICLE COLLECTION */

            const collectionSection =
                document.getElementById("collection");

            if (collectionSection) {

                collectionSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });



    /* ======================================
       10. CLEAR ALL FILTERS
    ====================================== */

    if (clearFiltersButton) {

        clearFiltersButton.addEventListener("click", function () {

            activeCondition = "all";

            activeCategory = "all";

            activePowertrain = "all";

            activeSearch = "";


            if (vehicleSearch) {
                vehicleSearch.value = "";
            }

            if (categoryFilter) {
                categoryFilter.value = "all";
            }

            if (powertrainFilter) {
                powertrainFilter.value = "all";
            }


            /* RESET CONDITION BUTTONS */

            filterButtons.forEach(function (button) {

                button.classList.toggle(
                    "active",
                    button.dataset.filter === "all"
                );

            });


            filterVehicles();

        });

    }



    /* ======================================
       11. MOBILE NAVIGATION
    ====================================== */

    const menuToggle = document.getElementById(
        "menuToggle"
    );

    const mainNavigation = document.getElementById(
        "mainNavigation"
    );


    if (menuToggle && mainNavigation) {

        menuToggle.addEventListener("click", function () {

            const isOpen =
                mainNavigation.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });


        /* CLOSE MENU AFTER CLICKING A LINK */

        const navigationLinks =
            mainNavigation.querySelectorAll("a");

        navigationLinks.forEach(function (link) {

            link.addEventListener("click", function () {

                mainNavigation.classList.remove("open");

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });


        /* CLOSE MENU WITH ESCAPE KEY */

        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape") {

                mainNavigation.classList.remove("open");

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        });

    }



    /* ======================================
       12. NEWSLETTER FORM
    ====================================== */

    const newsletterForm = document.getElementById(
        "newsletterForm"
    );

    const newsletterEmail = document.getElementById(
        "newsletterEmail"
    );

    const newsletterMessage = document.getElementById(
        "newsletterMessage"
    );


    if (newsletterForm && newsletterEmail) {

        newsletterForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const email =
                    newsletterEmail.value.trim().toLowerCase();


                /* CHECK EMAIL VALIDITY */

                if (!newsletterEmail.checkValidity()) {

                    if (newsletterMessage) {

                        newsletterMessage.textContent =
                            "Please enter a valid email address.";

                    }

                    newsletterEmail.focus();

                    return;

                }


                /* CHECK SHARED STORAGE AVAILABILITY */

                const store = window.SanitStore;

                const storageKeys = store?.keys;

                if (
                    !store ||
                    typeof store.read !== "function" ||
                    typeof store.write !== "function" ||
                    !storageKeys ||
                    !storageKeys.newsletter
                ) {

                    if (newsletterMessage) {

                        newsletterMessage.textContent =
                            "Newsletter storage is currently unavailable. Please try again later.";

                    }

                    return;

                }


                /* READ EXISTING SUBSCRIPTIONS */

                let subscriptions = [];

                try {

                    const savedSubscriptions = store.read(
                        storageKeys.newsletter,
                        []
                    );

                    if (Array.isArray(savedSubscriptions)) {

                        subscriptions = savedSubscriptions;

                    }

                } catch (error) {

                    console.error(
                        "Unable to read newsletter subscriptions:",
                        error
                    );

                    if (newsletterMessage) {

                        newsletterMessage.textContent =
                            "Unable to access newsletter storage.";

                    }

                    return;

                }


                /* CHECK FOR DUPLICATE EMAIL */

                const alreadySubscribed =
                    subscriptions.some(function (savedEmail) {

                        return String(savedEmail).toLowerCase() === email;

                    });


                if (alreadySubscribed) {

                    if (newsletterMessage) {

                        newsletterMessage.textContent =
                            "This email is already on the local newsletter list.";

                    }

                    return;

                }


                /* SAVE NEWSLETTER SUBSCRIPTION */

                subscriptions.push(email);

                try {

                    const savedSuccessfully = store.write(
                        storageKeys.newsletter,
                        subscriptions
                    );

                    if (savedSuccessfully === false) {
                        throw new Error("Newsletter storage failed.");
                    }

                } catch (error) {

                    console.error(
                        "Unable to save newsletter subscription:",
                        error
                    );

                    if (newsletterMessage) {

                        newsletterMessage.textContent =
                            "Your subscription could not be saved. Please try again.";

                    }

                    return;

                }


                /* DISPLAY SUCCESS MESSAGE */

                if (newsletterMessage) {

                    newsletterMessage.textContent =
                        "Thank you! Your email was saved to this browser's demo newsletter list.";

                }


                newsletterForm.reset();

            }
        );

    }



    /* ======================================
       13. INITIALIZE HOMEPAGE
    ====================================== */

    filterVehicles();


    console.log(
        "SANIT GLOBAL AUTO'S LTD homepage initialized successfully."
    );

});
