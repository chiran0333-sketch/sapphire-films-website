/*
    SAPPHIRE FILMS ENTERTAINMENT
    FOOTER SOCIAL LINKS
*/


(function () {


    const API_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
            ? "http://localhost:3000"
            : window.location.origin;


    const PLATFORMS = [
        "instagram",
        "linkedin",
        "youtube",
        "facebook",
        "x"
    ];


    function applyLinks(links) {

        PLATFORMS.forEach(
            function (platform) {

                const url =
                    links &&
                    links[platform];

                const elements =
                    document.querySelectorAll(
                        '[data-social="' + platform + '"]'
                    );


                elements.forEach(
                    function (element) {

                        if (url) {

                            element.href = url;

                            element.hidden = false;

                        }

                        else {

                            element.hidden = true;

                        }

                    }
                );

            }
        );

    }


    async function loadSocialLinks() {

        try {

            const response =
                await fetch(
                    API_URL + "/api/social"
                );


            if (!response.ok) {
                return;
            }


            const data =
                await response.json();


            if (
                data &&
                data.success &&
                data.links
            ) {

                applyLinks(
                    data.links
                );

            }

        }

        catch (error) {

            console.log(
                "Could not load social links."
            );

        }

    }


    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            loadSocialLinks
        );

    }

    else {

        loadSocialLinks();

    }


})();
