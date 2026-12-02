
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   PHASE 2 - HOMEPAGE CONTROLLER
========================================== */

document.addEventListener("DOMContentLoaded", function () {


    /* ======================================
       1. VEHICLE COLLECTION FILTERING
    ====================================== */

    const vehicleCards = document.querySelectorAll(
        ".vehicle-card"
    );

    const filterButtons = document.querySelectorAll(
        ".filter-button"
    );

    const vehicleGrid = document.getElementById(
        "vehicleGrid"
    );

    let activeCondition = "all";
    let activeCategory = "all";


    function filterVehicles() {

        let visibleCount = 0;

        vehicleCards.forEach(function (card) {

            const condition = card.dataset.condition;
            const category = card.dataset.category;

            const conditionMatches =
                activeCondition === "all" ||
                condition === activeCondition;

            const categoryMatches =
                activeCategory === "all" ||
                category === activeCategory ||
                (
                    activeCategory === "luxury" &&
                    category === "suv"
                );

            const shouldShow =
                conditionMatches && categoryMatches;

            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }

        });


        /* EMPTY COLLECTION MESSAGE */

        let emptyMessage = document.getElementById(
            "emptyCollection"
        );

        if (visibleCount === 0) {

            if (!emptyMessage) {

                emptyMessage = document.createElement("p");

                emptyMessage.id = "emptyCollection";

                emptyMessage.className = "empty-collection";

                emptyMessage.textContent =
                    "No vehicles are currently displayed in this category. Please check back later.";

                vehicleGrid.appendChild(emptyMessage);

            }

        } else if (emptyMessage) {

            emptyMessage.remove();

        }

    }


    /* CONDITION FILTER BUTTONS */

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            filterButtons.forEach(function (item) {
                item.classList.remove("active");
            });

            button.classList.add("active");

            activeCondition = button.dataset.filter;

            activeCategory = "all";

            filterVehicles();

        });

    });


    /* CATEGORY FILTER BUTTONS */

    const categoryButtons = document.querySelectorAll(
        ".category-card"
    );

    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            activeCategory =
                button.dataset.categoryFilter;

            activeCondition = "all";

            filterButtons.forEach(function (item) {

                item.classList.toggle(
                    "active",
                    item.dataset.filter === "all"
                );

            });

            filterVehicles();

        });

    });



    /* ======================================
       2. MOBILE NAVIGATION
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

    }



    /* ======================================
       3. NEWSLETTER FORM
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


    if (newsletterForm) {

        newsletterForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                const email =
                    newsletterEmail.value.trim();

                if (!newsletterEmail.checkValidity()) {

                    newsletterMessage.textContent =
                        "Please enter a valid email address.";

                    return;

                }


                newsletterMessage.textContent =
                    "Thank you! Newsletter registration will be available when our backend is connected.";


                newsletterForm.reset();

            }
        );

    }



    /* ======================================
       4. INITIALIZE HOMEPAGE
    ====================================== */

    filterVehicles();

    console.log(
        "SANIT GLOBAL AUTO'S LTD homepage initialized successfully."
    );

});
