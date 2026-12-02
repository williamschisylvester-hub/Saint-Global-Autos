
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   WISHLIST MANAGEMENT
   Homepage Vehicle Collection
========================================== */

(function () {

    "use strict";


    /* ======================================
       1. INITIALIZE WISHLIST
    ====================================== */

    document.addEventListener("DOMContentLoaded", function () {

        const store = window.SanitStore;


        if (!store) {

            console.error(
                "SANIT GLOBAL AUTO'S LTD: Wishlist storage is unavailable."
            );

            return;

        }



        /* ======================================
           2. READ SAVED VEHICLES
        ====================================== */

        function getSavedVehicles() {

            const saved = store.read(
                store.keys.wishlist,
                []
            );


            return Array.isArray(saved) ? saved : [];

        }



        /* ======================================
           3. UPDATE WISHLIST BUTTONS
        ====================================== */

        function updateWishlistButtons() {

            const saved = getSavedVehicles();


            const buttons = document.querySelectorAll(
                "[data-wishlist-toggle]"
            );


            buttons.forEach(function (button) {

                const vehicleID =
                    button.dataset.wishlistToggle;


                const isSaved = saved.includes(vehicleID);


                button.setAttribute(
                    "aria-pressed",
                    String(isSaved)
                );


                button.textContent = isSaved

                    ? "♥ Saved"

                    : "♡ Save vehicle";


                button.classList.toggle(
                    "is-saved",
                    isSaved
                );

            });

        }



        /* ======================================
           4. TOGGLE VEHICLE WISHLIST
        ====================================== */

        function toggleWishlist(button) {

            const vehicleID =
                button.dataset.wishlistToggle;


            if (!vehicleID) return;


            const saved = getSavedVehicles();


            const alreadySaved =
                saved.includes(vehicleID);


            let updated;


            if (alreadySaved) {

                updated = saved.filter(function (id) {

                    return id !== vehicleID;

                });

            } else {

                updated = [...saved, vehicleID];

            }


            /* SAVE UPDATED WISHLIST */

            store.write(
                store.keys.wishlist,
                updated
            );


            /* REFRESH ALL WISHLIST BUTTONS */

            updateWishlistButtons();


            /* DISPLAY USER FEEDBACK */

            if (window.SanitUI && typeof window.SanitUI.notify === "function") {

                window.SanitUI.notify(

                    alreadySaved

                        ? "Vehicle removed from your saved list."

                        : "Vehicle saved to your list."

                );

            }

        }



        /* ======================================
           5. WISHLIST CLICK EVENT
        ====================================== */

        document.addEventListener("click", function (event) {

            const target = event.target;


            if (!target || typeof target.closest !== "function") {

                return;

            }


            const button = target.closest(
                "[data-wishlist-toggle]"
            );


            if (!button) return;


            event.preventDefault();


            toggleWishlist(button);

        });



        /* ======================================
           6. INITIALIZE BUTTON STATES
        ====================================== */

        updateWishlistButtons();



        /* ======================================
           7. EXPOSE REFRESH FUNCTION
        ====================================== */

        window.SanitWishlist = {

            update: updateWishlistButtons

        };


        console.log(
            "SANIT GLOBAL AUTO'S LTD wishlist initialized successfully."
        );

    });

})();
