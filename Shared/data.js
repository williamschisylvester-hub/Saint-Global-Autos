
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   SHARED DATA STORAGE SYSTEM

   LOCAL DEVELOPMENT VERSION

   IMPORTANT:
   This is a browser-based prototype.
   Replace with an authenticated backend API
   before launching the real dealership.
========================================== */

(function (global) {

    "use strict";


    /* ======================================
       1. STORAGE CONFIGURATION
    ====================================== */

    const prefix =
        global.SanitConfig?.storagePrefix || "sanit";


    /* ======================================
       2. APPLICATION STORAGE KEYS
    ====================================== */

    const storageNames = [

        "vehicles",

        "customers",

        "orders",

        "enquiries",

        "messages",

        "wishlist",

        "cart",

        "customer-session",

        "admin",

        "admin-session",

        "newsletter"

    ];


    const keys = Object.fromEntries(

        storageNames.map(function (name) {

            const propertyName = name.replace(
                /-([a-z])/g,

                function (_, letter) {

                    return letter.toUpperCase();

                }

            );


            return [

                propertyName,

                `${prefix}.${name}.v1`

            ];

        })

    );



    /* ======================================
       3. READ DATA FROM STORAGE
    ====================================== */

    function read(key, fallback) {

        try {

            if (!global.localStorage) {

                return fallback;

            }


            const raw = global.localStorage.getItem(key);


            if (raw === null) {

                return fallback;

            }


            return JSON.parse(raw);

        } catch (error) {

            console.error(

                "SANIT GLOBAL AUTO'S LTD: Unable to read stored data.",

                error

            );


            return fallback;

        }

    }



    /* ======================================
       4. SAVE DATA TO STORAGE
    ====================================== */

    function write(key, value) {

        try {

            if (!global.localStorage) {

                return false;

            }


            global.localStorage.setItem(

                key,

                JSON.stringify(value)

            );


            return true;

        } catch (error) {

            console.error(

                "SANIT GLOBAL AUTO'S LTD: Unable to save data.",

                error

            );


            return false;

        }

    }



    /* ======================================
       5. REMOVE DATA FROM STORAGE
    ====================================== */

    function remove(key) {

        try {

            if (!global.localStorage) {

                return false;

            }


            global.localStorage.removeItem(key);


            return true;

        } catch (error) {

            console.error(

                "SANIT GLOBAL AUTO'S LTD: Unable to remove stored data.",

                error

            );


            return false;

        }

    }



    /* ======================================
       6. GENERATE UNIQUE IDS
    ====================================== */

    function makeId(itemPrefix) {

        const prefixName = itemPrefix || "item";


        let uniquePart;


        if (
            global.crypto &&
            typeof global.crypto.randomUUID === "function"
        ) {

            uniquePart = global.crypto.randomUUID();

        } else {

            uniquePart =

                Date.now().toString(36) +

                "-" +

                Math.random().toString(36).slice(2, 10);

        }


        return `${prefixName}-${uniquePart}`;

    }



    /* ======================================
       7. GET VEHICLE INVENTORY
    ====================================== */

    function allVehicles() {

        let savedVehicles = read(

            keys.vehicles,

            null

        );


        /*
            If inventory does not exist or is invalid,
            start with an empty inventory.

            Real vehicles must be added by the
            administrator.
        */

        if (!Array.isArray(savedVehicles)) {

            savedVehicles = [];


            write(

                keys.vehicles,

                savedVehicles

            );


            return savedVehicles;

        }



        /* ==================================
           REMOVE OLD DEMONSTRATION LISTINGS
        ================================== */

        /*
            Previous development versions automatically
            inserted vehicles with IDs beginning "demo-".

            Remove those records while preserving genuine
            administrator-created inventory records.
        */

        const cleanedVehicles = savedVehicles.filter(

            function (vehicle) {

                if (!vehicle || typeof vehicle !== "object") {

                    return false;

                }


                const id = String(vehicle.id || "");


                return !id.startsWith("demo-");

            }

        );


        /*
            Save the cleaned inventory only when
            demonstration records or invalid records
            were actually removed.
        */

        if (cleanedVehicles.length !== savedVehicles.length) {

            const saved = write(

                keys.vehicles,

                cleanedVehicles

            );


            if (!saved) {

                console.warn(

                    "Old demonstration vehicles could not be removed from browser storage."

                );

            }

        }


        return cleanedVehicles;

    }



    /* ======================================
       8. CHECK STORAGE AVAILABILITY
    ====================================== */

    function storageAvailable() {

        try {

            const testKey =
                `${prefix}.storage-test`;


            global.localStorage.setItem(

                testKey,

                "available"

            );


            global.localStorage.removeItem(

                testKey

            );


            return true;

        } catch (error) {

            return false;

        }

    }



    /* ======================================
       9. CLEAR CUSTOMER SESSION
    ====================================== */

    function clearCustomerSession() {

        return remove(

            keys.customerSession

        );

    }



    /* ======================================
       10. CLEAR ADMINISTRATOR SESSION
    ====================================== */

    function clearAdminSession() {

        return remove(

            keys.adminSession

        );

    }



    /* ======================================
       11. EXPOSE SHARED STORAGE SYSTEM
    ====================================== */

    global.SanitStore = {

        keys,

        read,

        write,

        remove,

        allVehicles,

        makeId,

        storageAvailable,

        clearCustomerSession,

        clearAdminSession

    };


    console.log(

        "SANIT GLOBAL AUTO'S LTD shared storage initialized."

    );


})(window);
