/*
    SAPPHIRE FILMS ENTERTAINMENT
    SITE CONTENT ADMINISTRATION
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
   FONT SIZE PRESETS
========================================================= */

const LABEL_SIZES = [
    { value: "", label: "DEFAULT" },
    { value: "9px", label: "SMALL" },
    { value: "11px", label: "MEDIUM" },
    { value: "14px", label: "LARGE" }
];

const HEADING_SIZES = [
    { value: "", label: "DEFAULT" },
    { value: "clamp(28px, 5vw, 48px)", label: "SMALL" },
    { value: "clamp(42px, 6.5vw, 78px)", label: "MEDIUM" },
    { value: "clamp(56px, 7.6vw, 110px)", label: "LARGE" },
    { value: "clamp(70px, 9vw, 140px)", label: "EXTRA LARGE" }
];

const BODY_SIZES = [
    { value: "", label: "DEFAULT" },
    { value: "14px", label: "SMALL (14px)" },
    { value: "17px", label: "MEDIUM (17px)" },
    { value: "20px", label: "LARGE (20px)" },
    { value: "24px", label: "EXTRA LARGE (24px)" }
];

const ALIGNMENTS = [
    { value: "", label: "DEFAULT" },
    { value: "left", label: "LEFT" },
    { value: "center", label: "CENTER" },
    { value: "right", label: "RIGHT" }
];


/* =========================================================
   CONTENT FIELDS
========================================================= */

const CONTENT_FIELDS = [

    {
        group: "HOMEPAGE HERO",
        key: "home",
        label: "Main heading",
        placeholder: "WE MAKE\nSTORIES.",
        type: "heading"
    },

    {
        group: "CINEMATIC EXECUTION SECTION",
        key: "home_reel_kicker",
        label: "Section label",
        placeholder: "CINEMATIC EXECUTION",
        type: "label"
    },

    {
        group: "CINEMATIC EXECUTION SECTION",
        key: "home_reel_heading",
        label: "Heading",
        placeholder: "FROM FIRST FRAME\nTO FINAL CUT.",
        type: "heading"
    },

    {
        group: "COMMERCIAL PRODUCTION SECTION",
        key: "home_cta_kicker",
        label: "Section label",
        placeholder: "COMMERCIAL PRODUCTION",
        type: "label"
    },

    {
        group: "COMMERCIAL PRODUCTION SECTION",
        key: "home_cta_heading",
        label: "Heading",
        placeholder: "YOUR BRAND.\nOUR VISION.",
        type: "heading"
    },

    {
        group: "MAVERICK UNIT SECTION",
        key: "home_team_kicker",
        label: "Section label",
        placeholder: "THE MAVERICK UNIT",
        type: "label"
    },

    {
        group: "MAVERICK UNIT SECTION",
        key: "team",
        label: "Heading",
        placeholder: "MAVERICK UNIT",
        type: "heading"
    },

    {
        group: "LATEST NEWS SECTION",
        key: "home_news_kicker",
        label: "Section label",
        placeholder: "LATEST NEWS",
        type: "label"
    },

    {
        group: "LATEST NEWS SECTION",
        key: "home_news_heading",
        label: "Heading",
        placeholder: "NEWS",
        type: "heading"
    },

    {
        group: "FILMS PAGE",
        key: "films",
        label: "Hero heading",
        placeholder: "FILMS",
        type: "heading"
    },

    {
        group: "COMMERCIALS PAGE",
        key: "commercials",
        label: "Hero heading",
        placeholder: "COMMERCIALS",
        type: "heading"
    },

    {
        group: "NEWS PAGE",
        key: "news",
        label: "Hero heading",
        placeholder: "NEWS",
        type: "heading"
    },

    {
        group: "ABOUT PAGE",
        key: "about",
        label: "Hero heading",
        placeholder: "ABOUT",
        type: "heading"
    },

    {
        group: "ABOUT PAGE",
        key: "about_lead",
        label: "Main statement (Lead text)",
        placeholder: "Sapphire is an independent\nproduction house built around\nstories, images and ideas that\ndeserve to be felt.",
        type: "heading"
    },

    {
        group: "ABOUT PAGE",
        key: "about_p1",
        label: "Description (Paragraph 1)",
        placeholder: "We develop and produce feature films, commercial films and visual campaigns with a strong emphasis on storytelling, cinematic craft and visual identity.",
        type: "body"
    },

    {
        group: "ABOUT PAGE",
        key: "about_p2",
        label: "Description (Paragraph 2)",
        placeholder: "From the first idea to the final frame, Sapphire brings writing, direction, production, cinematography and post together under one creative vision.",
        type: "body"
    },

    {
        group: "ABOUT PAGE",
        key: "about_cta_heading",
        label: "Bottom CTA heading",
        placeholder: "LET'S MAKE\nSOMETHING\nWORTH SEEING.",
        type: "heading"
    },

    {
        group: "CONTACT PAGE",
        key: "contact",
        label: "Hero heading",
        placeholder: "CONTACT",
        type: "heading"
    }

];


/* =========================================================
   ELEMENTS
========================================================= */

const contentSections =
    document.getElementById("content-sections");

const sidebarAdminName =
    document.getElementById("sidebar-admin-name");

const logoutButton =
    document.getElementById("logout-button");


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================================
   BUILD SELECT OPTIONS
========================================================= */

function buildOptions(options, selectedValue) {

    return options
        .map(option => `
            <option
                value="${escapeHTML(option.value)}"
                ${option.value === (selectedValue || "") ? "selected" : ""}
            >${escapeHTML(option.label)}</option>
        `)
        .join("");

}


/* =========================================================
   RENDER SECTIONS
========================================================= */

function renderSections(content) {

    if (!contentSections) {
        return;
    }


    contentSections.innerHTML =
        CONTENT_FIELDS
            .map(field => {

                const saved =
                    content[field.key] || {};

                const sizeOptions =
                    field.type === "label"
                        ? LABEL_SIZES
                        : field.type === "body"
                        ? BODY_SIZES
                        : HEADING_SIZES;


                return `
                    <div
                        class="content-card"
                        data-field-key="${escapeHTML(field.key)}"
                    >

                        <div class="content-card-label">
                            ${escapeHTML(field.group)}
                        </div>

                        <div class="content-card-title">
                            ${escapeHTML(field.label)}
                        </div>


                        <textarea
                            data-heading-input
                            placeholder="${escapeHTML(field.placeholder)}"
                        >${escapeHTML(saved.text || "")}</textarea>


                        <small>
                            Leave blank to use the default:
                            "${escapeHTML(
                                field.placeholder.replace(/\n/g, " / ")
                            )}"
                        </small>


                        <div class="content-card-controls">

                            <label>
                                FONT SIZE
                                <select data-size-input>
                                    ${buildOptions(sizeOptions, saved.fontSize)}
                                </select>
                            </label>

                            <label>
                                ALIGNMENT
                                <select data-align-input>
                                    ${buildOptions(ALIGNMENTS, saved.alignment)}
                                </select>
                            </label>

                        </div>


                        <div class="content-card-footer">

                            <button
                                type="button"
                                class="content-save-button"
                                data-save-button
                            >
                                SAVE
                            </button>

                            <span
                                class="content-card-message"
                                data-save-message
                            ></span>

                        </div>

                    </div>
                `;

            })
            .join("");


    contentSections
        .querySelectorAll("[data-save-button]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const card =
                        button.closest(".content-card");


                    if (card) {
                        saveContentCard(card);
                    }

                }
            );

        });

}


/* =========================================================
   SAVE CONTENT CARD
========================================================= */

async function saveContentCard(card) {

    const fieldKey =
        card.dataset.fieldKey;

    const textarea =
        card.querySelector("[data-heading-input]");

    const sizeSelect =
        card.querySelector("[data-size-input]");

    const alignSelect =
        card.querySelector("[data-align-input]");

    const button =
        card.querySelector("[data-save-button]");

    const message =
        card.querySelector("[data-save-message]");


    if (!fieldKey || !textarea) {
        return;
    }


    if (button) {

        button.disabled = true;

        button.textContent = "SAVING...";

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/content/${fieldKey}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        text: textarea.value,
                        fontSize: sizeSelect ? sizeSelect.value : "",
                        alignment: alignSelect ? alignSelect.value : ""
                    })
                }
            );


        let data = null;


        try {

            data =
                await response.json();

        }

        catch (jsonError) {

            data = null;
        }


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            throw new Error(
                "ADMIN LOGIN REQUIRED. Please log in again."
            );
        }


        if (!response.ok || (data && data.success === false)) {

            throw new Error(
                data?.message ||
                "Could not save content."
            );
        }


        if (message) {

            message.textContent = "SAVED";

            message.classList.add("visible");


            setTimeout(
                () => {
                    message.classList.remove("visible");
                },
                2000
            );

        }

    }

    catch (error) {

        console.error(
            "Save content error:",
            error
        );


        if (message) {

            message.textContent =
                error.message;

            message.classList.add("visible");

        }

    }

    finally {

        if (button) {

            button.disabled = false;

            button.textContent = "SAVE";

        }

    }

}


/* =========================================================
   LOAD CONTENT
========================================================= */

async function loadContent() {

    if (!contentSections) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/content`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        const data =
            await response.json();


        if (!response.ok || !data.success) {

            throw new Error(
                data?.message ||
                "Could not load site content."
            );
        }


        renderSections(
            data.content || {}
        );

    }

    catch (error) {

        console.error(
            "Load content error:",
            error
        );


        contentSections.innerHTML = `
            <div class="loading-state">
                COULD NOT LOAD SITE CONTENT.
            </div>
        `;

    }

}


/* =========================================================
   LOGOUT
========================================================= */

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        async () => {

            try {

                await fetch(
                    `${API_URL}/api/auth/logout`,
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

            }

            catch (error) {

                console.error(
                    "Logout error:",
                    error
                );

            }


            window.location.href = "index.html";

        }
    );

}


/* =========================================================
   LOAD ADMIN NAME
========================================================= */

async function loadAdminName() {

    if (!sidebarAdminName) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/auth/me`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        if (!response.ok) {
            return;
        }


        const data =
            await response.json();


        const user =
            data?.user ||
            data?.admin ||
            data?.data;


        if (user) {

            sidebarAdminName.textContent =
                user.name ||
                user.email ||
                "ADMIN";
        }

    }

    catch (error) {

        console.log(
            "Could not load admin name."
        );
    }
}


/* =========================================================
   SOCIAL LINKS
========================================================= */

const SOCIAL_PLATFORMS = [
    "instagram",
    "linkedin",
    "youtube",
    "facebook",
    "x"
];


function showSocialStatus(message, type = "") {

    const status =
        document.getElementById(
            "social-status"
        );


    if (!status) {
        return;
    }


    status.textContent = message;

    status.className = "content-status";


    if (type) {
        status.classList.add(type);
    }
}


async function loadSocialLinks() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/social`
            );


        const data =
            await response.json();


        if (!data || !data.success) {
            return;
        }


        SOCIAL_PLATFORMS.forEach(
            platform => {

                const input =
                    document.getElementById(
                        `social-${platform}`
                    );


                if (input) {

                    input.value =
                        data.links[platform] || "";
                }

            }
        );

    }

    catch (error) {

        console.error(
            "Load social links error:",
            error
        );
    }
}


async function saveSocialLinks() {

    const button =
        document.getElementById(
            "save-social-links"
        );


    if (button) {

        button.disabled = true;

        button.textContent = "SAVING...";
    }


    showSocialStatus(
        "SAVING SOCIAL LINKS..."
    );


    try {

        const results =
            await Promise.all(
                SOCIAL_PLATFORMS.map(
                    platform => {

                        const input =
                            document.getElementById(
                                `social-${platform}`
                            );


                        const url =
                            input
                                ? input.value.trim()
                                : "";


                        return fetch(
                            `${API_URL}/api/social/${platform}`,
                            {
                                method: "PUT",

                                credentials: "include",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    url
                                })
                            }
                        ).then(
                            response =>
                                response.json()
                                    .then(
                                        data => ({
                                            response,
                                            data
                                        })
                                    )
                        );

                    }
                )
            );


        const failed =
            results.find(
                result =>
                    !result.response.ok ||
                    !result.data ||
                    result.data.success === false
            );


        if (failed) {

            throw new Error(
                failed.data?.message ||
                "Could not save one or more social links."
            );
        }


        showSocialStatus(
            "SOCIAL LINKS SAVED.",
            "success"
        );

    }

    catch (error) {

        console.error(
            "Save social links error:",
            error
        );


        showSocialStatus(
            error.message,
            "error"
        );

    }

    finally {

        if (button) {

            button.disabled = false;

            button.textContent = "SAVE SOCIAL LINKS";
        }

    }

}


/* =========================================================
   CONTACT INFORMATION
========================================================= */

function showContactStatus(message, type = "") {

    const status =
        document.getElementById(
            "contact-status"
        );


    if (!status) {
        return;
    }


    status.textContent = message;

    status.className = "content-status";


    if (type) {
        status.classList.add(type);
    }

}


async function loadContactInfo() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/contact`,
                {
                    cache: "no-store"
                }
            );


        if (!response.ok) {
            return;
        }


        const data =
            await response.json();


        if (!data || !data.success || !data.contact) {
            return;
        }


        const contact = data.contact;

        const generalInput =
            document.getElementById("contact-general-email");

        const filmsInput =
            document.getElementById("contact-films-email");

        const locationInput =
            document.getElementById("contact-location");

        const shortLocationInput =
            document.getElementById("contact-short-location");


        if (generalInput) {
            generalInput.value = contact.general_email || "";
        }

        if (filmsInput) {
            filmsInput.value = contact.films_email || "";
        }

        if (locationInput) {
            locationInput.value = contact.location || "";
        }

        if (shortLocationInput) {
            shortLocationInput.value = contact.short_location || "";
        }

    }

    catch (error) {

        console.error(
            "Load contact info error:",
            error
        );

    }

}


async function saveContactInfo() {

    const button =
        document.getElementById(
            "save-contact-info"
        );


    const generalEmail =
        document.getElementById("contact-general-email")?.value.trim() || "";

    const filmsEmail =
        document.getElementById("contact-films-email")?.value.trim() || "";

    const location =
        document.getElementById("contact-location")?.value.trim() || "";

    const shortLocation =
        document.getElementById("contact-short-location")?.value.trim() || "";


    if (button) {

        button.disabled = true;

        button.textContent = "SAVING...";

    }


    showContactStatus(
        "SAVING CONTACT INFORMATION..."
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/contact`,
                {
                    method: "PUT",

                    credentials: "include",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        general_email: generalEmail,
                        films_email: filmsEmail,
                        location: location,
                        short_location: shortLocation
                    })
                }
            );


        const data =
            await response.json();


        if (!response.ok || !data || !data.success) {

            throw new Error(
                data?.message ||
                "Could not save contact information."
            );

        }


        showContactStatus(
            "CONTACT INFORMATION SAVED SUCCESSFULLY.",
            "success"
        );

    }

    catch (error) {

        console.error(
            "Save contact info error:",
            error
        );


        showContactStatus(
            error.message,
            "error"
        );

    }

    finally {

        if (button) {

            button.disabled = false;

            button.textContent = "SAVE CONTACT INFORMATION";

        }

    }

}


const saveContactButton =
    document.getElementById(
        "save-contact-info"
    );


if (saveContactButton) {

    saveContactButton.addEventListener(
        "click",
        saveContactInfo
    );

}


/* =========================================================
   START
========================================================= */

loadContent();

loadAdminName();

loadContactInfo();

loadSocialLinks();

