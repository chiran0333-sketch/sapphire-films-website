/*
    SAPPHIRE FILMS ENTERTAINMENT
    CUSTOM SITE LOGO

    If an admin has uploaded a custom logo via
    Admin -> Media -> SITE LOGO, this replaces
    the default logo image everywhere it's
    marked with [data-site-logo]. Otherwise the
    page's existing default logo stays as-is.
*/


(function () {


    const API_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
            ? "http://localhost:3000"
            : window.location.origin;


    function getMediaURL(url) {

        if (!url) {
            return "";
        }

        if (
            url.startsWith("http://") ||
            url.startsWith("https://")
        ) {
            return url;
        }

        if (url.startsWith("/")) {
            return API_URL + url;
        }

        return url;

    }


    async function applyCustomLogo() {

        try {

            const response =
                await fetch(
                    API_URL + "/api/uploads/site"
                );


            if (!response.ok) {
                return;
            }


            const data =
                await response.json();


            if (
                !data ||
                !data.success ||
                !Array.isArray(data.media)
            ) {
                return;
            }


            const logo =
                data.media.find(
                    function (item) {
                        return item.slot === "site_logo";
                    }
                );


            if (
                !logo ||
                !logo.url
            ) {
                return;
            }


            const url =
                getMediaURL(logo.url);


            document
                .querySelectorAll(
                    "[data-site-logo]"
                )
                .forEach(
                    function (img) {
                        img.src = url;
                    }
                );

        }

        catch (error) {

            console.log(
                "Could not load custom site logo."
            );

        }

    }


    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            applyCustomLogo
        );

    }

    else {

        applyCustomLogo();

    }


})();
