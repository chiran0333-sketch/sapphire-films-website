/*
    SAPPHIRE FILMS ENTERTAINMENT
    SITE MEDIA / BACKGROUND MANAGER

    Controls:

    - Homepage Hero
    - Films Hero
    - Commercials Hero
    - About Hero
    - Contact Hero
*/


/* =========================================================
   API
========================================================= */

const SITE_MEDIA_API_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"

        ? "http://localhost:3000"

        : window.location.origin;



/* =========================================================
   SITE MEDIA SLOTS
========================================================= */

const SITE_MEDIA_CATEGORIES = [

    "BRANDING",

    "HOMEPAGE SECTIONS",

    "PAGE HEROES"

];


const SITE_MEDIA_SLOTS = [

    /* =========================
       BRANDING
    ========================= */

    {
        slot:
            "site_logo",

        category:
            "BRANDING",

        title:
            "SITE LOGO",

        description:
            "Replaces the logo shown in the header and footer across every page. Leave unset to keep the default logo.",

        recommended:
            "PNG with transparent background (JPG / WEBP also accepted)",

        type:
            "image"

    },


    /* =========================
       HOMEPAGE SECTIONS
    ========================= */

    {
        slot:
            "homepage_hero",

        category:
            "HOMEPAGE SECTIONS",

        title:
            "HOMEPAGE HERO",

        description:
            "Full-screen video or image displayed at the very top of the homepage.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "home_reel",

        category:
            "HOMEPAGE SECTIONS",

        title:
            "CINEMATIC EXECUTION",

        description:
            "Background video behind \"FROM FIRST FRAME TO FINAL CUT.\" on the homepage.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "home_cta",

        category:
            "HOMEPAGE SECTIONS",

        title:
            "COMMERCIAL PRODUCTION",

        description:
            "Background media behind \"YOUR BRAND. OUR VISION.\" on the homepage.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "home_about_contact",

        category:
            "HOMEPAGE SECTIONS",

        title:
            "ABOUT / CONTACT",

        description:
            "Background media for the combined About + Contact section on the homepage.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    /* =========================
       PAGE HEROES
    ========================= */

    {
        slot:
            "films_hero",

        category:
            "PAGE HEROES",

        title:
            "FILMS PAGE",

        description:
            "Background media for the Films page.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "commercials_hero",

        category:
            "PAGE HEROES",

        title:
            "COMMERCIALS PAGE",

        description:
            "Background media for the Commercials page.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "news_hero",

        category:
            "PAGE HEROES",

        title:
            "NEWS PAGE",

        description:
            "Background media for the News page.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "about_hero",

        category:
            "PAGE HEROES",

        title:
            "ABOUT PAGE",

        description:
            "Background media for the About page.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    },


    {
        slot:
            "contact_hero",

        category:
            "PAGE HEROES",

        title:
            "CONTACT PAGE",

        description:
            "Background media for the Contact page.",

        recommended:
            "MP4 / WEBM / MOV / JPG / PNG / WEBP",

        type:
            "video"

    }

];



/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /*
            Only initialize the manager
            on the Media admin page.
        */

        if (
            !window.location.pathname.endsWith(
                "/media.html"
            )
        ) {

            return;

        }


        initializeSiteMediaManager();

    }
);



/* =========================================================
   INITIALIZE MANAGER
========================================================= */

async function initializeSiteMediaManager() {

    injectSiteMediaStyles();

    injectSiteMediaManager();

    await loadSiteMediaAssignments();

}



/* =========================================================
   INJECT MANAGER
========================================================= */

function injectSiteMediaManager() {

    if (
        document.getElementById(
            "site-media-manager"
        )
    ) {

        return;

    }


    const main =
        document.querySelector(
            ".admin-main"
        );


    if (
        !main
    ) {

        return;

    }


    const manager =
        document.createElement(
            "section"
        );


    manager.id =
        "site-media-manager";


    manager.className =
        "site-media-manager";


    manager.innerHTML = `

        <div class="site-media-manager-header">

            <div>

                <p class="site-media-eyebrow">
                    SAPPHIRE / SITE CONTROL
                </p>

                <h2>
                    SITE MEDIA
                </h2>

                <p class="site-media-intro">
                    Control the visual backgrounds
                    used throughout the Sapphire website.
                </p>

            </div>

        </div>


        ${

            SITE_MEDIA_CATEGORIES
                .map(
                    createSiteMediaCategorySection
                )
                .join("")

        }

    `;


    const firstSection =
        main.querySelector(
            ".media-form-section"
        );


    if (
        firstSection
    ) {

        main.insertBefore(
            manager,
            firstSection
        );

    }

    else {

        main.prepend(
            manager
        );

    }


    initializeSiteMediaEvents();

}



/* =========================================================
   CREATE CATEGORY SECTION
========================================================= */

function createSiteMediaCategorySection(
    category
) {

    const slots =
        SITE_MEDIA_SLOTS.filter(
            config =>
                config.category ===
                category
        );


    if (
        !slots.length
    ) {

        return "";

    }


    return `

        <div class="site-media-category">

            <div class="site-media-category-heading">
                ${category}
            </div>


            <div class="site-media-grid">

                ${

                    slots
                        .map(
                            createSiteMediaCard
                        )
                        .join("")

                }

            </div>

        </div>

    `;

}



/* =========================================================
   CREATE CARD
========================================================= */

function createSiteMediaCard(
    config
) {

    return `

        <article
            class="site-media-card"
            data-slot="${config.slot}"
        >

            <div class="site-media-card-top">

                <div>

                    <span class="site-media-card-number">
                        ${getSlotNumber(
                            config.slot
                        )}
                    </span>

                    <span class="site-media-card-label">
                        SITE BACKGROUND
                    </span>

                </div>

                <span
                    class="site-media-status"
                    data-status="${config.slot}"
                >
                    NOT SET
                </span>

            </div>


            <div class="site-media-card-title">
                ${config.title}
            </div>


            <p class="site-media-card-description">
                ${config.description}
            </p>


            <div
                class="site-media-preview"
                data-preview="${config.slot}"
            >

                <div class="site-media-empty-preview">
                    NO BACKGROUND ASSIGNED
                </div>

            </div>


            <div class="site-media-file-row">

                <label
                    class="site-media-upload-button"
                    for="site-media-file-${config.slot}"
                >

                    CHOOSE FROM LAPTOP

                </label>


                <input
                    type="file"
                    id="site-media-file-${config.slot}"
                    data-file="${config.slot}"
                    accept="
                        image/jpeg,
                        image/png,
                        image/webp,
                        image/gif,
                        video/mp4,
                        video/webm,
                        video/quicktime
                    "
                    hidden
                >

            </div>


            <div
                class="site-media-selected-file"
                data-file-name="${config.slot}"
            >
                NO FILE SELECTED
            </div>


            <div
                class="site-media-upload-status"
                data-upload-status="${config.slot}"
            ></div>


            <div class="site-media-actions">

                <button
                    type="button"
                    class="site-media-set-button"
                    data-set="${config.slot}"
                >
                    UPLOAD & SET
                </button>


                <button
                    type="button"
                    class="site-media-remove-button"
                    data-remove="${config.slot}"
                >
                    REMOVE
                </button>

            </div>

        </article>

    `;

}



/* =========================================================
   SLOT NUMBER
========================================================= */

function getSlotNumber(
    slot
) {

    const index =
        SITE_MEDIA_SLOTS.findIndex(
            item =>
                item.slot === slot
        );


    return String(
        index + 1
    ).padStart(
        2,
        "0"
    );

}



/* =========================================================
   EVENTS
========================================================= */

function initializeSiteMediaEvents() {

    document
        .querySelectorAll(
            "[data-file]"
        )
        .forEach(
            input => {

                input.addEventListener(
                    "change",
                    handleFileSelection
                );

            }
        );


    document
        .querySelectorAll(
            "[data-set]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        setSiteMedia(
                            button.dataset.set
                        );

                    }
                );

            }
        );


    document
        .querySelectorAll(
            "[data-remove]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        removeSiteMedia(
                            button.dataset.remove
                        );

                    }
                );

            }
        );

}



/* =========================================================
   FILE SELECTION
========================================================= */

function handleFileSelection(
    event
) {

    const input =
        event.currentTarget;


    const slot =
        input.dataset.file;


    const file =
        input.files &&
        input.files[0];


    const fileName =
        document.querySelector(
            `[data-file-name="${slot}"]`
        );


    const status =
        document.querySelector(
            `[data-upload-status="${slot}"]`
        );


    if (
        !file
    ) {

        if (
            fileName
        ) {

            fileName.textContent =
                "NO FILE SELECTED";

        }

        return;

    }


    if (
        fileName
    ) {

        fileName.textContent =
            file.name;

    }


    if (
        status
    ) {

        status.textContent =
            `${formatFileSize(
                file.size
            )} — READY TO UPLOAD`;

        status.className =
            "site-media-upload-status ready";

    }


    showLocalPreview(
        slot,
        file
    );

}



/* =========================================================
   LOCAL PREVIEW
========================================================= */

function showLocalPreview(
    slot,
    file
) {

    const preview =
        document.querySelector(
            `[data-preview="${slot}"]`
        );


    if (
        !preview
    ) {

        return;

    }


    const objectURL =
        URL.createObjectURL(
            file
        );


    preview.innerHTML =
        "";


    if (
        file.type.startsWith(
            "video/"
        )
    ) {

        const video =
            document.createElement(
                "video"
            );


        video.src =
            objectURL;

        video.muted =
            true;

        video.loop =
            true;

        video.autoplay =
            true;

        video.playsInline =
            true;

        video.controls =
            true;


        preview.appendChild(
            video
        );

    }

    else {

        const image =
            document.createElement(
                "img"
            );


        image.src =
            objectURL;

        image.alt =
            "Selected site background";


        preview.appendChild(
            image
        );

    }

}



/* =========================================================
   UPLOAD + SET
========================================================= */

async function setSiteMedia(
    slot
) {

    const input =
        document.querySelector(
            `[data-file="${slot}"]`
        );


    const file =
        input &&
        input.files &&
        input.files[0];


    if (
        !file
    ) {

        showSiteMediaStatus(
            slot,
            "CHOOSE AN IMAGE OR VIDEO FIRST.",
            "error"
        );

        return;

    }


    const config =
        SITE_MEDIA_SLOTS.find(
            item =>
                item.slot === slot
        );


    if (
        !config
    ) {

        return;

    }


    const button =
        document.querySelector(
            `[data-set="${slot}"]`
        );


    if (
        button
    ) {

        button.disabled =
            true;

        button.textContent =
            "UPLOADING...";

    }


    try {

        showSiteMediaStatus(
            slot,
            "UPLOADING MEDIA..."
        );


        /* =========================
           UPLOAD FILE
        ========================== */

        const formData =
            new FormData();


        formData.append(
            "media",
            file
        );


        const uploadResponse =
            await fetch(
                `${SITE_MEDIA_API_URL}/api/uploads/`,
                {

                    method:
                        "POST",

                    credentials:
                        "include",

                    body:
                        formData

                }
            );


        const uploadData =
            await uploadResponse.json();


        if (
            !uploadResponse.ok ||
            !uploadData.success
        ) {

            throw new Error(
                uploadData.message ||
                "Could not upload media."
            );

        }


        const mediaURL =
            uploadData.url;


        const mediaType =
            file.type.startsWith(
                "video/"
            )

                ? "video"

                : "image";


        showSiteMediaStatus(
            slot,
            "ASSIGNING TO WEBSITE..."
        );


        /* =========================
           ASSIGN MEDIA
        ========================== */

        const assignResponse =
            await fetch(
                `${SITE_MEDIA_API_URL}/api/uploads/site`,
                {

                    method:
                        "POST",

                    credentials:
                        "include",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            slot,

                            title:
                                config.title,

                            media_type:
                                mediaType,

                            url:
                                mediaURL

                        })

                }
            );


        const assignData =
            await assignResponse.json();


        if (
            !assignResponse.ok ||
            !assignData.success
        ) {

            throw new Error(
                assignData.message ||
                "Could not assign site media."
            );

        }


        renderAssignedMedia(
            assignData.media
        );


        showSiteMediaStatus(
            slot,
            "BACKGROUND UPDATED SUCCESSFULLY.",
            "success"
        );


        updateStatusBadge(
            slot,
            true
        );


        /*
            Reset file input after
            successful assignment.
        */

        input.value =
            "";


        const fileName =
            document.querySelector(
                `[data-file-name="${slot}"]`
            );


        if (
            fileName
        ) {

            fileName.textContent =
                "NO FILE SELECTED";

        }

    }

    catch (
        error
    ) {

        console.error(
            "Site media upload error:",
            error
        );


        showSiteMediaStatus(
            slot,
            error.message ||
            "Could not update background.",
            "error"
        );

    }

    finally {

        if (
            button
        ) {

            button.disabled =
                false;

            button.textContent =
                "UPLOAD & SET";

        }

    }

}



/* =========================================================
   LOAD ASSIGNMENTS
========================================================= */

async function loadSiteMediaAssignments() {

    try {

        const response =
            await fetch(
                `${SITE_MEDIA_API_URL}/api/uploads/site/admin`,
                {

                    credentials:
                        "include"

                }
            );


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            console.error(
                "Admin login required for site media."
            );

            return;

        }


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not load site media."
            );

        }


        (data.media || [])
            .forEach(
                media => {

                    renderAssignedMedia(
                        media
                    );

                    updateStatusBadge(
                        media.slot,
                        true
                    );

                }
            );

    }

    catch (
        error
    ) {

        console.error(
            "Site media loading error:",
            error
        );

    }

}



/* =========================================================
   RENDER ASSIGNED MEDIA
========================================================= */

function renderAssignedMedia(
    media
) {

    if (
        !media ||
        !media.slot ||
        !media.url
    ) {

        return;

    }


    const preview =
        document.querySelector(
            `[data-preview="${media.slot}"]`
        );


    if (
        !preview
    ) {

        return;

    }


    const url =
        getSiteMediaURL(
            media.url
        );


    preview.innerHTML =
        "";


    if (
        media.media_type ===
        "video"
    ) {

        const video =
            document.createElement(
                "video"
            );


        video.src =
            url;

        video.muted =
            true;

        video.loop =
            true;

        video.autoplay =
            true;

        video.playsInline =
            true;

        video.controls =
            true;


        preview.appendChild(
            video
        );

    }

    else {

        const image =
            document.createElement(
                "img"
            );


        image.src =
            url;

        image.alt =
            media.title ||
            "Site background";


        preview.appendChild(
            image
        );

    }

}



/* =========================================================
   REMOVE ASSIGNMENT
========================================================= */

async function removeSiteMedia(
    slot
) {

    const confirmed =
        window.confirm(
            "Remove this background from the website?"
        );


    if (
        !confirmed
    ) {

        return;

    }


    try {

        const response =
            await fetch(
                `${SITE_MEDIA_API_URL}/api/uploads/site/${encodeURIComponent(
                    slot
                )}`,
                {

                    method:
                        "DELETE",

                    credentials:
                        "include"

                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not remove background."
            );

        }


        const preview =
            document.querySelector(
                `[data-preview="${slot}"]`
            );


        if (
            preview
        ) {

            preview.innerHTML = `

                <div class="site-media-empty-preview">
                    NO BACKGROUND ASSIGNED
                </div>

            `;

        }


        updateStatusBadge(
            slot,
            false
        );


        showSiteMediaStatus(
            slot,
            "BACKGROUND REMOVED.",
            "success"
        );

    }

    catch (
        error
    ) {

        console.error(
            "Remove site media error:",
            error
        );


        showSiteMediaStatus(
            slot,
            error.message ||
            "Could not remove background.",
            "error"
        );

    }

}



/* =========================================================
   STATUS BADGE
========================================================= */

function updateStatusBadge(
    slot,
    active
) {

    const badge =
        document.querySelector(
            `[data-status="${slot}"]`
        );


    if (
        !badge
    ) {

        return;

    }


    badge.textContent =
        active
            ? "ACTIVE"
            : "NOT SET";


    badge.className =
        active

            ? "site-media-status active"

            : "site-media-status";

}



/* =========================================================
   STATUS MESSAGE
========================================================= */

function showSiteMediaStatus(
    slot,
    message,
    type = ""
) {

    const status =
        document.querySelector(
            `[data-upload-status="${slot}"]`
        );


    if (
        !status
    ) {

        return;

    }


    status.textContent =
        message;


    status.className =
        "site-media-upload-status";


    if (
        type
    ) {

        status.classList.add(
            type
        );

    }

}



/* =========================================================
   MEDIA URL
========================================================= */

function getSiteMediaURL(
    url
) {

    if (
        !url
    ) {

        return "";

    }


    if (
        url.startsWith(
            "http://"
        ) ||
        url.startsWith(
            "https://"
        )
    ) {

        return url;

    }


    if (
        url.startsWith(
            "/"
        )
    ) {

        return `${SITE_MEDIA_API_URL}${url}`;

    }


    return url;

}



/* =========================================================
   FILE SIZE
========================================================= */

function formatFileSize(
    bytes
) {

    if (
        bytes < 1024
    ) {

        return `${bytes} B`;

    }


    if (
        bytes < 1024 * 1024
    ) {

        return `${(
            bytes /
            1024
        ).toFixed(1)} KB`;

    }


    if (
        bytes < 1024 * 1024 * 1024
    ) {

        return `${(
            bytes /
            (
                1024 *
                1024
            )
        ).toFixed(1)} MB`;

    }


    return `${(
        bytes /
        (
            1024 *
            1024 *
            1024
        )
    ).toFixed(1)} GB`;

}



/* =========================================================
   STYLES
========================================================= */

function injectSiteMediaStyles() {

    if (
        document.getElementById(
            "site-media-manager-styles"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "site-media-manager-styles";


    style.textContent = `

        .site-media-manager {

            margin-bottom:
                90px;

            padding:
                45px;

            border:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    0.12
                );

            background:
                rgba(
                    255,
                    255,
                    255,
                    0.015
                );

        }


        .site-media-manager-header {

            display:
                flex;

            justify-content:
                space-between;

            margin-bottom:
                45px;

        }


        .site-media-eyebrow {

            margin-bottom:
                14px;

            font-size:
                9px;

            letter-spacing:
                3px;

            opacity:
                0.45;

        }


        .site-media-manager h2 {

            margin:
                0;

            font-size:
                clamp(
                    36px,
                    5vw,
                    70px
                );

            font-weight:
                400;

            letter-spacing:
                -3px;

        }


        .site-media-intro {

            max-width:
                550px;

            margin-top:
                20px;

            font-size:
                12px;

            line-height:
                1.6;

            opacity:
                0.45;

        }


        .site-media-category {

            margin-bottom:
                55px;

        }


        .site-media-category:last-child {

            margin-bottom:
                0;

        }


        .site-media-category-heading {

            margin-bottom:
                22px;

            padding-bottom:
                14px;

            border-bottom:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    .12
                );

            font-size:
                9px;

            letter-spacing:
                3px;

            opacity:
                .5;

        }


        .site-media-grid {

            display:
                grid;

            grid-template-columns:
                repeat(
                    2,
                    minmax(
                        0,
                        1fr
                    )
                );

            gap:
                25px;

        }


        .site-media-card {

            padding:
                25px;

            border:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    0.1
                );

            background:
                #0b0b0b;

        }


        .site-media-card-top {

            display:
                flex;

            align-items:
                center;

            justify-content:
                space-between;

            margin-bottom:
                25px;

            font-size:
                8px;

            letter-spacing:
                2px;

        }


        .site-media-card-number {

            margin-right:
                12px;

            opacity:
                0.4;

        }


        .site-media-card-label {

            opacity:
                0.35;

        }


        .site-media-status {

            padding:
                6px 9px;

            border:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    0.15
                );

            font-size:
                7px;

            letter-spacing:
                1.5px;

            opacity:
                0.45;

        }


        .site-media-status.active {

            opacity:
                1;

        }


        .site-media-card-title {

            margin-bottom:
                10px;

            font-size:
                23px;

            letter-spacing:
                -0.5px;

        }


        .site-media-card-description {

            min-height:
                38px;

            margin-bottom:
                20px;

            font-size:
                10px;

            line-height:
                1.5;

            opacity:
                0.4;

        }


        .site-media-preview {

            width:
                100%;

            aspect-ratio:
                16 / 8;

            margin-bottom:
                20px;

            overflow:
                hidden;

            background:
                #050505;

            border:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    0.08
                );

        }


        .site-media-preview img,
        .site-media-preview video {

            width:
                100%;

            height:
                100%;

            object-fit:
                cover;

            display:
                block;

        }


        .site-media-empty-preview {

            width:
                100%;

            height:
                100%;

            display:
                flex;

            align-items:
                center;

            justify-content:
                center;

            font-size:
                8px;

            letter-spacing:
                2px;

            opacity:
                0.25;

        }


        .site-media-file-row {

            margin-bottom:
                12px;

        }


        .site-media-upload-button {

            display:
                inline-flex;

            align-items:
                center;

            justify-content:
                center;

            padding:
                13px 18px;

            border:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    0.2
                );

            cursor:
                pointer;

            font-size:
                8px;

            letter-spacing:
                2px;

            transition:
                background
                0.25s ease;

        }


        .site-media-upload-button:hover {

            background:
                rgba(
                    255,
                    255,
                    255,
                    0.08
                );

        }


        .site-media-selected-file {

            margin-bottom:
                10px;

            min-height:
                15px;

            font-size:
                8px;

            letter-spacing:
                1px;

            opacity:
                0.35;

            overflow:
                hidden;

            text-overflow:
                ellipsis;

            white-space:
                nowrap;

        }


        .site-media-upload-status {

            min-height:
                18px;

            margin-bottom:
                18px;

            font-size:
                8px;

            letter-spacing:
                1.5px;

            opacity:
                0.45;

        }


        .site-media-upload-status.success {

            opacity:
                1;

        }


        .site-media-upload-status.error {

            opacity:
                1;

        }


        .site-media-actions {

            display:
                flex;

            gap:
                10px;

        }


        .site-media-set-button,
        .site-media-remove-button {

            flex:
                1;

            min-height:
                42px;

            border:
                1px solid
                rgba(
                    255,
                    255,
                    255,
                    0.18
                );

            background:
                transparent;

            color:
                #ffffff;

            cursor:
                pointer;

            font-family:
                inherit;

            font-size:
                8px;

            letter-spacing:
                2px;

        }


        .site-media-set-button {

            background:
                #ffffff;

            color:
                #000000;

            border-color:
                #ffffff;

        }


        .site-media-set-button:disabled {

            opacity:
                0.4;

            cursor:
                wait;

        }


        .site-media-remove-button {

            opacity:
                0.5;

        }


        .site-media-remove-button:hover {

            opacity:
                1;

        }


        @media (
            max-width: 900px
        ) {

            .site-media-grid {

                grid-template-columns:
                    1fr;

            }

            .site-media-manager {

                padding:
                    25px;

            }

        }

    `;


    document.head.appendChild(
        style
    );

}