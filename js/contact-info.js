/*
    SAPPHIRE FILMS ENTERTAINMENT
    DYNAMIC CONTACT INFORMATION SCRIPT

    Automatically loads and updates:
    - General contact email
    - Films Entertainment contact email
    - Location address
    - Short location in hero and footers
*/

(function () {

    const API_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
            ? "http://localhost:3000"
            : window.location.origin;

    function escapeHTML(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function applyContactInfo(contact) {
        if (!contact) return;

        const generalEmail = contact.general_email;
        const filmsEmail = contact.films_email;
        const location = contact.location;
        const shortLocation = contact.short_location || (location ? location.split(",")[0].trim() : "");

        // General Email elements
        if (generalEmail) {
            const generalEls = document.querySelectorAll(
                '[data-contact="general_email"], #contact-general-email'
            );
            generalEls.forEach(el => {
                el.textContent = generalEmail;
                if (el.tagName === "A") {
                    el.href = "mailto:" + generalEmail;
                }
            });
        }

        // Films Entertainment Email elements
        if (filmsEmail) {
            const filmsEls = document.querySelectorAll(
                '[data-contact="films_email"], #contact-films-email'
            );
            filmsEls.forEach(el => {
                el.textContent = filmsEmail;
                if (el.tagName === "A") {
                    el.href = "mailto:" + filmsEmail;
                }
            });

            // Start a Conversation / CTA email button
            const ctaEls = document.querySelectorAll(
                '[data-contact="cta_email"], #contact-cta-email'
            );
            ctaEls.forEach(el => {
                if (el.tagName === "A") {
                    el.href = "mailto:" + filmsEmail;
                }
            });
        }

        // Location elements
        if (location) {
            const locationEls = document.querySelectorAll(
                '[data-contact="location"], #contact-location-text'
            );
            locationEls.forEach(el => {
                const lines = location
                    .split("\n")
                    .map(l => l.trim())
                    .filter(Boolean);

                if (lines.length > 1) {
                    el.innerHTML = lines.map(line => escapeHTML(line)).join("<br>\n");
                } else {
                    el.textContent = location;
                }
            });
        }

        // Short location (Hero metadata, page footers)
        if (shortLocation) {
            const shortEls = document.querySelectorAll(
                '[data-contact="short_location"], [data-site-location], #contact-hero-location'
            );
            shortEls.forEach(el => {
                el.textContent = shortLocation;
            });
        }
    }

    async function loadContactInfo() {
        try {
            const response = await fetch(API_URL + "/api/contact", {
                cache: "no-store"
            });

            if (!response.ok) return;

            const data = await response.json();

            if (data && data.success && data.contact) {
                applyContactInfo(data.contact);
            }
        } catch (error) {
            console.log("Could not load contact info:", error);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadContactInfo);
    } else {
        loadContactInfo();
    }

    window.refreshContactInfo = loadContactInfo;

})();

