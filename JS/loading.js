
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   PREMIUM LOADING CONTROLLER
========================================== */

document.addEventListener("DOMContentLoaded", function () {


    /* ======================================
       1. LOADING SCREEN ELEMENTS
    ====================================== */

    const loadingScreen =
        document.getElementById("loadingScreen");

    const website =
        document.getElementById("website");

    const skipButton =
        document.getElementById("skipLoading");

    const loadingText =
        document.getElementById("loadingText");


    /* ======================================
       2. INITIAL SETTINGS
    ====================================== */

    let animationFinished = false;

    let loadingTimer = null;

    let hideScreenTimer = null;

    const messageTimers = [];

    const previousBodyOverflow =
        document.body.style.overflow;


    /* ======================================
       3. CHECK LOADING SCREEN
    ====================================== */

    if (!loadingScreen) {

        console.log(
            "SANIT GLOBAL AUTO'S LTD: No loading screen found on this page."
        );

        return;

    }


    /* ======================================
       4. PREVENT SCROLLING DURING LOADING
    ====================================== */

    document.body.style.overflow = "hidden";


    /* ======================================
       5. LOADING TEXT SEQUENCE
    ====================================== */

    const messages = [

        "PREPARING YOUR EXPERIENCE",

        "WELCOME TO SANIT GLOBAL AUTO'S LTD",

        "EXPERIENCE AUTOMOTIVE EXCELLENCE"

    ];


    if (loadingText) {

        messages.forEach(function (message, index) {

            const messageTimer = setTimeout(function () {

                if (!animationFinished) {

                    loadingText.textContent = message;

                }

            }, index * 1500);


            messageTimers.push(messageTimer);

        });

    }



    /* ======================================
       6. FINISH LOADING FUNCTION
    ====================================== */

    function finishLoading() {

        /* PREVENT MULTIPLE EXECUTIONS */

        if (animationFinished) {
            return;
        }


        animationFinished = true;


        /* STOP REMAINING TIMERS */

        if (loadingTimer !== null) {

            clearTimeout(loadingTimer);

        }


        messageTimers.forEach(function (timer) {

            clearTimeout(timer);

        });


        /* START LOADING SCREEN EXIT ANIMATION */

        loadingScreen.classList.add("finished");


        /* REVEAL WEBSITE */

        if (website) {

            website.classList.add("visible");

        }


        /* RESTORE ORIGINAL SCROLL SETTING */

        document.body.style.overflow =
            previousBodyOverflow;


        /* REMOVE LOADING SCREEN AFTER ANIMATION */

        hideScreenTimer = setTimeout(function () {

            loadingScreen.style.display = "none";

        }, 1300);

    }



    /* ======================================
       7. CHECK REDUCED MOTION PREFERENCE
    ====================================== */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    const loadingDuration =
        reducedMotion.matches ? 1200 : 6500;



    /* ======================================
       8. AUTOMATIC LOADING COMPLETION
    ====================================== */

    loadingTimer = setTimeout(function () {

        finishLoading();

    }, loadingDuration);



    /* ======================================
       9. SKIP INTRO BUTTON
    ====================================== */

    if (skipButton) {

        skipButton.addEventListener("click", function () {

            finishLoading();

        });

    }



    /* ======================================
       10. LOADING CONTROLLER INITIALIZED
    ====================================== */

    console.log(
        "SANIT GLOBAL AUTO'S LTD loading controller initialized successfully."
    );


});
