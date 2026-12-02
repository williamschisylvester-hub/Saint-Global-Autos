(function (global) {
    "use strict";

    /**
     * Converts values into safe HTML text.
     */
    const escapeHTML = (value) => {
        return String(value == null ? "" : value).replace(
            /[&<>"']/g,
            (char) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char])
        );
    };


    /**
     * Formats numbers as Nigerian Naira.
     * If the price is unavailable, displays an enquiry message.
     */
    const money = (value) => {
        const amount = Number(value);

        if (!Number.isFinite(amount) || amount <= 0) {
            return "Enquire for price";
        }

        const currency = global.SanitConfig?.currency || "NGN";

        try {
            return new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: currency,
                maximumFractionDigits: 0
            }).format(amount);

        } catch (error) {
            return "₦" + amount.toLocaleString("en-NG");
        }
    };


    /**
     * Formats dates for display.
     */
    const formatDate = (value) => {
        if (!value) {
            return "—";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return new Intl.DateTimeFormat("en-NG", {
            dateStyle: "medium"
        }).format(date);
    };


    /**
     * Displays temporary application notifications.
     */
    const notify = (message, type) => {

        if (!global.document || !document.body) {
            return;
        }

        let box = document.getElementById("appToast");

        if (!box) {
            box = document.createElement("div");

            box.id = "appToast";
            box.className = "app-toast";

            box.setAttribute("role", "status");
            box.setAttribute("aria-live", "polite");

            document.body.appendChild(box);
        }

        box.textContent = String(message || "");

        box.dataset.type = type || "success";

        box.classList.add("visible");

        if (box._timer) {
            clearTimeout(box._timer);
        }

        box._timer = setTimeout(() => {
            box.classList.remove("visible");
            box._timer = null;
        }, 3200);
    };


    /**
     * Makes shared utilities available to other scripts.
     */
    global.SanitUI = {
        escapeHTML,
        money,
        formatDate,
        notify
    };

})(window);