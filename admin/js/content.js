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
        group: "CINEMATIC EXECUTION SECTION",
        key: "home_reel_media",
        label: "Background Video",
        slot: "home_reel",
        type: "video_slot",
        description: "Background video behind \"FROM FIRST FRAME TO FINAL CUT.\" on the homepage."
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

                if (field.type === "video_slot") {
                    return `
                        <div
                            class="content-card content-card-video"
                            data-video-slot="${escapeHTML(field.slot)}"
                        >
                            <div class="content-card-label">
                                ${escapeHTML(field.group)}
                            </div>

                            <div class="content-card-title">
                                ${escapeHTML(field.label)}
                            </div>

                            <p style="font-size: 11px; opacity: .5; margin-bottom: 14px; line-height: 1.6;">
                                ${escapeHTML(field.description || "")}
                            </p>

                            <div
                                class="content-video-preview"
                                data-slot-preview="${escapeHTML(field.slot)}"
                                style="width: 100%; height: 160px; background: #080808; border: 1px solid rgba(255,255,255,0.08); margin-bottom: 14px; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;"
                            >
                                <span style="font-size: 8px; letter-spacing: 2px; opacity: 0.4;">
                                    LOADING VIDEO...
                                </span>
                            </div>

                            <div style="margin-bottom: 12px;">
                                <label
                                    class="content-file-btn"
                                    style="display: inline-block; padding: 8px 14px; background: #ffffff; color: #000000; font-size: 8px; letter-spacing: 2px; font-weight: 600; cursor: pointer;"
                                >
                                    CHOOSE VIDEO
                                    <input
                                        type="file"
                                        accept="video/mp4,video/webm,video/quicktime,image/*"
                                        data-slot-file="${escapeHTML(field.slot)}"
                                        style="display: none;"
                                    >
                                </label>
                                <span
                                    data-slot-filename="${escapeHTML(field.slot)}"
                                    style="margin-left: 10px; font-size: 8px; opacity: 0.6; word-break: break-all;"
                                >
                                    NO FILE SELECTED
                                </span>
                            </div>

                            <div class="content-card-footer" style="margin-top: 14px;">
                                <button
                                    type="button"
                                    class="content-save-button"
                                    data-slot-upload="${escapeHTML(field.slot)}"
                                    disabled
                                >
                                    UPLOAD & SET
                                </button>

                                <button
                                    type="button"
                                    data-slot-remove="${escapeHTML(field.slot)}"
                                    style="background: transparent; border: 1px solid rgba(255,255,255,0.15); color: #ffffff; padding: 10px 14px; font-size: 8px; letter-spacing: 2px; cursor: pointer;"
                                >
                                    RESET DEFAULT
                                </button>

                                <span
                                    class="content-card-message"
                                    data-slot-status="${escapeHTML(field.slot)}"
                                ></span>
                            </div>
                        </div>
                    `;
                }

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

    initializeVideoSlotCards();

}


/* =========================================================
   MEDIA URL HELPER
========================================================= */

function getMediaURL(url) {
    if (!url || typeof url !== "string") return "";
    if (
        url.startsWith("http://") ||
        url.startsWith("https://") ||
        url.startsWith("blob:") ||
        url.startsWith("data:")
    ) {
        return url;
    }
    if (url.startsWith("/")) {
        return `${API_URL}${url}`;
    }
    return `${API_URL}/${url}`;
}


/* =========================================================
   INITIALIZE VIDEO SLOT CARDS
========================================================= */

async function initializeVideoSlotCards() {

    if (!contentSections) return;

    const videoCards =
        contentSections.querySelectorAll("[data-video-slot]");

    if (!videoCards.length) return;

    let siteMediaList = [];

    try {
        const res = await fetch(`${API_URL}/api/uploads/site/admin`, {
            credentials: "include"
        });
        const json = await res.json();
        if (json.success && Array.isArray(json.media)) {
            siteMediaList = json.media;
        }
    } catch (e) {
        console.warn("Could not load site media for video slots:", e);
    }

    videoCards.forEach(card => {
        const slot = card.dataset.videoSlot;
        const previewEl = card.querySelector(`[data-slot-preview="${slot}"]`);
        const fileInput = card.querySelector(`[data-slot-file="${slot}"]`);
        const filenameEl = card.querySelector(`[data-slot-filename="${slot}"]`);
        const uploadBtn = card.querySelector(`[data-slot-upload="${slot}"]`);
        const removeBtn = card.querySelector(`[data-slot-remove="${slot}"]`);
        const statusEl = card.querySelector(`[data-slot-status="${slot}"]`);

        const assigned = siteMediaList.find(item => item.slot === slot);

        function updateSlotPreview(url, isVideo = true, isDefault = false) {
            if (!previewEl) return;
            if (!url) {
                previewEl.innerHTML = `
                    <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: #050505;">
                        <video src="../assets/videos/sapphire-logo.mp4" autoplay muted loop playsinline style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.35;"></video>
                        <span style="position: relative; z-index: 2; font-size: 8px; letter-spacing: 2px; color: rgba(255,255,255,0.7); text-align: center; padding: 0 10px;">DEFAULT VIDEO (sapphire-logo.mp4)</span>
                    </div>
                `;
                return;
            }
            if (isVideo) {
                previewEl.innerHTML = `
                    <video src="${url}" autoplay muted loop playsinline controls style="width: 100%; height: 100%; object-fit: cover;"></video>
                `;
            } else {
                previewEl.innerHTML = `
                    <img src="${url}" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;">
                `;
            }
        }

        if (assigned && assigned.url) {
            updateSlotPreview(getMediaURL(assigned.url), assigned.media_type === "video");
            if (statusEl) {
                statusEl.textContent = "CUSTOM MEDIA ACTIVE";
                statusEl.className = "content-card-message success";
            }
        } else {
            updateSlotPreview(null, true, true);
        }

        if (fileInput) {
            fileInput.addEventListener("change", () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return;

                if (filenameEl) {
                    filenameEl.textContent = file.name;
                }

                const isVid = file.type.startsWith("video/");
                const objUrl = URL.createObjectURL(file);
                updateSlotPreview(objUrl, isVid);

                if (uploadBtn) {
                    uploadBtn.disabled = false;
                }

                if (statusEl) {
                    statusEl.textContent = "READY TO UPLOAD";
                    statusEl.className = "content-card-message";
                }
            });
        }

        if (uploadBtn) {
            uploadBtn.addEventListener("click", async () => {
                const file = fileInput && fileInput.files && fileInput.files[0];
                if (!file) return;

                uploadBtn.disabled = true;
                uploadBtn.textContent = "UPLOADING...";
                if (statusEl) {
                    statusEl.textContent = "UPLOADING MEDIA...";
                    statusEl.className = "content-card-message";
                }

                try {
                    const formData = new FormData();
                    formData.append("media", file);

                    const upRes = await fetch(`${API_URL}/api/uploads/`, {
                        method: "POST",
                        credentials: "include",
                        body: formData
                    });
                    const upData = await upRes.json();
                    if (!upRes.ok || !upData.success) {
                        throw new Error(upData.message || "Upload failed.");
                    }

                    const mediaURL = upData.url;
                    const mediaType = file.type.startsWith("video/") ? "video" : "image";

                    const assignRes = await fetch(`${API_URL}/api/uploads/site`, {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            slot,
                            title: "CINEMATIC EXECUTION",
                            media_type: mediaType,
                            url: mediaURL
                        })
                    });
                    const assignData = await assignRes.json();
                    if (!assignRes.ok || !assignData.success) {
                        throw new Error(assignData.message || "Could not assign site media.");
                    }

                    updateSlotPreview(getMediaURL(mediaURL), mediaType === "video");
                    fileInput.value = "";
                    if (filenameEl) {
                        filenameEl.textContent = "NO FILE SELECTED";
                    }
                    uploadBtn.textContent = "UPLOAD & SET";
                    uploadBtn.disabled = true;

                    if (statusEl) {
                        statusEl.textContent = "VIDEO UPDATED SUCCESSFULLY.";
                        statusEl.className = "content-card-message success";
                    }
                } catch (err) {
                    console.error("Video slot error:", err);
                    uploadBtn.disabled = false;
                    uploadBtn.textContent = "UPLOAD & SET";
                    if (statusEl) {
                        statusEl.textContent = err.message || "Upload failed.";
                        statusEl.className = "content-card-message error";
                    }
                }
            });
        }

        if (removeBtn) {
            removeBtn.addEventListener("click", async () => {
                if (!confirm("Reset to default background video (sapphire-logo.mp4)?")) return;

                try {
                    const delRes = await fetch(`${API_URL}/api/uploads/site/${slot}`, {
                        method: "DELETE",
                        credentials: "include"
                    });
                    const delData = await delRes.json();
                    if (!delRes.ok || !delData.success) {
                        throw new Error(delData.message || "Could not remove media assignment.");
                    }

                    updateSlotPreview(null, true, true);
                    if (fileInput) fileInput.value = "";
                    if (filenameEl) filenameEl.textContent = "NO FILE SELECTED";
                    if (uploadBtn) uploadBtn.disabled = true;

                    if (statusEl) {
                        statusEl.textContent = "RESET TO DEFAULT BACKGROUND.";
                        statusEl.className = "content-card-message success";
                    }
                } catch (err) {
                    console.error("Remove slot error:", err);
                    if (statusEl) {
                        statusEl.textContent = err.message || "Could not reset.";
                        statusEl.className = "content-card-message error";
                    }
                }
            });
        }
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

