/*
    SAPPHIRE FILMS ENTERTAINMENT
    CONTACT PAGE
    MAVERICK UNIT
*/


/* =========================================================
   API
========================================================= */

const API_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"

        ? "http://localhost:3000"

        : window.location.origin;


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadMaverickUnit();

    }
);


/* =========================================================
   ELEMENTS
========================================================= */

const maverickGrid =
    document.getElementById(
        "maverick-public-grid"
    );


/* =========================================================
   MEDIA URL
========================================================= */

function getMediaURL(
    url
) {

    if (
        !url ||
        typeof url !== "string"
    ) {

        return "";

    }


    /*
        Absolute URLs can be used directly.
    */

    if (
        url.startsWith(
            "http://"
        ) ||
        url.startsWith(
            "https://"
        ) ||
        url.startsWith(
            "data:"
        ) ||
        url.startsWith(
            "blob:"
        )
    ) {

        return url;

    }


    /*
        Uploaded images are normally stored
        as paths such as:

        /uploads/team/member-image.jpg

        Express serves /uploads publicly,
        so prepend the backend URL locally.
    */

    if (
        url.startsWith(
            "/"
        )
    ) {

        return `${API_URL}${url}`;

    }


    return url;

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(
    value
) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   LOAD MAVERICK UNIT
========================================================= */

async function loadMaverickUnit() {

    if (
        !maverickGrid
    ) {

        return;

    }


    try {

        maverickGrid.innerHTML = `

            <div class="maverick-loading">
                LOADING MAVERICK UNIT
            </div>

        `;


        const response =
            await fetch(
                `${API_URL}/api/team`,
                {

                    method:
                        "GET",

                    credentials:
                        "include"

                }
            );


        if (
            !response.ok
        ) {

            throw new Error(
                `Maverick Unit API returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (
            !data ||
            !data.success ||
            !Array.isArray(
                data.members
            )
        ) {

            throw new Error(
                "Invalid Maverick Unit API response."
            );

        }


        renderMaverickUnit(
            data.members
        );

    }

    catch (
        error
    ) {

        console.error(
            "Could not load Maverick Unit:",
            error
        );


        maverickGrid.innerHTML = `

            <div class="maverick-error">

                UNABLE TO LOAD MAVERICK UNIT.

            </div>

        `;

    }

}


/* =========================================================
   RENDER MAVERICK UNIT
========================================================= */

function renderMaverickUnit(
    members
) {

    if (
        !members ||
        members.length === 0
    ) {

        maverickGrid.innerHTML = `

            <div class="maverick-empty">

                MAVERICK UNIT / COMING SOON

            </div>

        `;

        return;

    }


    maverickGrid.innerHTML =
        members
            .map(
                (
                    member
                ) => {

                    return createMaverickMember(
                        member
                    );

                }
            )
            .join(
                ""
            );


    initializeMemberImages();

}


/* =========================================================
   CREATE MEMBER
========================================================= */

function createMaverickMember(
    member
) {

    const name =
        escapeHTML(
            member.name ||
            "SAPPHIRE"
        );


    const role =
        escapeHTML(
            member.role ||
            "MAVERICK UNIT"
        );


    const bio =
        escapeHTML(
            member.bio ||
            ""
        );


    const image =
        getMediaURL(
            member.image_url
        );


    return `

        <article
            class="maverick-member"
        >


            <div
                class="maverick-member-image"
            >

                ${
                    image

                        ?

                    `
                        <img
                            src="${escapeHTML(
                                image
                            )}"
                            alt="${name}"
                            loading="lazy"
                        >
                    `

                        :

                    `
                        <div
                            class="maverick-member-no-image"
                        >
                            SAPPHIRE
                        </div>
                    `
                }

            </div>


            <div
                class="maverick-member-info"
            >

                <div>

                    <h3
                        class="maverick-member-name"
                    >
                        ${name}
                    </h3>


                    <p
                        class="maverick-member-role"
                    >
                        ${role}
                    </p>

                </div>


                ${
                    bio

                        ?

                    `
                        <p
                            class="maverick-member-bio"
                        >
                            ${bio}
                        </p>
                    `

                        :

                    ""
                }

            </div>


        </article>

    `;

}


/* =========================================================
   IMAGE INITIALIZATION
========================================================= */

function initializeMemberImages() {

    const images =
        document.querySelectorAll(
            "#maverick-public-grid img"
        );


    images.forEach(
        (
            image
        ) => {

            image.addEventListener(
                "error",
                () => {

                    const container =
                        image.closest(
                            ".maverick-member-image"
                        );


                    if (
                        !container
                    ) {

                        return;

                    }


                    container.innerHTML = `

                        <div
                            class="maverick-member-no-image"
                        >
                            SAPPHIRE
                        </div>

                    `;

                },
                {
                    once:
                        true
                }
            );

        }
    );

}


/* =========================================================
   PUBLIC REFRESH FUNCTION
========================================================= */

window.loadMaverickUnit =
    loadMaverickUnit;