/*
    SAPPHIRE FILMS ENTERTAINMENT
    COOKIE CONSENT BANNER
*/


/* =========================================================
   CONFIG
========================================================= */

const COOKIE_CONSENT_KEY =
    "sapphireCookieConsent";


/* =========================================================
   POLICY LINK
   Points to pages/privacy.html from either
   the homepage or a page inside /pages/.
========================================================= */

function getPrivacyPolicyURL() {

    const isInPagesFolder =
        window.location.pathname.includes(
            "/pages/"
        );


    return isInPagesFolder
        ? "privacy.html"
        : "pages/privacy.html";

}


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeCookieBanner();

    }
);


function initializeCookieBanner() {

    let existingChoice = null;


    try {

        existingChoice =
            window.localStorage.getItem(
                COOKIE_CONSENT_KEY
            );

    }

    catch (error) {

        /*
            localStorage unavailable
            (private browsing, blocked
            storage, etc).

            Do not show the banner in
            this case rather than risk
            it reappearing every visit.
        */

        return;

    }


    if (existingChoice) {
        return;
    }


    showCookieBanner();

}


/* =========================================================
   SHOW BANNER
========================================================= */

function showCookieBanner() {

    if (
        document.getElementById(
            "cookie-banner"
        )
    ) {

        return;

    }


    const banner =
        document.createElement(
            "div"
        );


    banner.id =
        "cookie-banner";


    banner.className =
        "cookie-banner";


    banner.setAttribute(
        "role",
        "dialog"
    );


    banner.setAttribute(
        "aria-label",
        "Cookie notice"
    );


    banner.innerHTML = `
        <p>
            This site uses a small number of essential
            cookies to keep the admin panel signed in.
            We don't use tracking or advertising cookies.
            <a href="${getPrivacyPolicyURL()}">
                Learn more
            </a>
        </p>

        <div class="cookie-banner-actions">

            <button
                type="button"
                class="cookie-banner-decline"
                id="cookie-banner-decline"
            >
                DECLINE
            </button>

            <button
                type="button"
                class="cookie-banner-accept"
                id="cookie-banner-accept"
            >
                ACCEPT
            </button>

        </div>
    `;


    document.body.appendChild(
        banner
    );


    requestAnimationFrame(
        () => {

            requestAnimationFrame(
                () => {

                    banner.classList.add(
                        "visible"
                    );

                }
            );

        }
    );


    const acceptButton =
        document.getElementById(
            "cookie-banner-accept"
        );

    const declineButton =
        document.getElementById(
            "cookie-banner-decline"
        );


    if (acceptButton) {

        acceptButton.addEventListener(
            "click",
            () => {
                setCookieChoice("accepted");
            }
        );

    }


    if (declineButton) {

        declineButton.addEventListener(
            "click",
            () => {
                setCookieChoice("declined");
            }
        );

    }

}


/* =========================================================
   SET CHOICE
========================================================= */

function setCookieChoice(choice) {

    try {

        window.localStorage.setItem(
            COOKIE_CONSENT_KEY,
            choice
        );

    }

    catch (error) {

        /*
            Storage unavailable.

            Still hide the banner for
            this page view.
        */

    }


    const banner =
        document.getElementById(
            "cookie-banner"
        );


    if (!banner) {
        return;
    }


    banner.classList.remove(
        "visible"
    );


    setTimeout(
        () => {

            banner.remove();

        },
        500
    );

}
