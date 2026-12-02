
/* ==========================================
   SANIT GLOBAL AUTO'S LTD
   PREMIUM LOADING CONTROLLER
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const loadingScreen =
        document.getElementById("loadingScreen");

    const website =
        document.getElementById("website");

    const skipButton =
        document.getElementById("skipLoading");

    const loadingText =
        document.getElementById("loadingText");

    let animationFinished = false;


    /* PREVENT SCROLLING DURING LOADING */

    document.body.style.overflow = "hidden";


    /* LOADING TEXT SEQUENCE */

    const messages = [
        "PREPARING YOUR EXPERIENCE",
        "WELCOME TO SANIT GLOBAL AUTO'S LTD",
        "EXPERIENCE AUTOMOTIVE EXCELLENCE"
    ];

    messages.forEach(function (message, index) {

        setTimeout(function () {

            if (!animationFinished) {
                loadingText.textContent = message;
            }

        }, index * 1500);

    });


    /* FINISH LOADING */

    function finishLoading() {

        if (animationFinished) return;

        animationFinished = true;

        loadingScreen.classList.add("finished");

        website.classList.add("visible");

        document.body.style.overflow = "auto";

        setTimeout(function () {

            loadingScreen.style.display = "none";

        }, 1300);

    }


    /* AUTOMATIC LOADING */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const loadingDuration = reducedMotion.matches ? 1200 : 6500;

    const loadingTimer = setTimeout(function () {

        finishLoading();

    }, loadingDuration);


    /* SKIP INTRO */

    skipButton.addEventListener("click", function () {

        clearTimeout(loadingTimer);

        finishLoading();

    });

});
