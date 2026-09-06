/*
    SAPPHIRE FILMS ENTERTAINMENT
    MEDIA LIBRARY ADMINISTRATION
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
   ELEMENTS
========================================================= */

const mediaFormSection =
    document.getElementById("media-form-section");

const addMediaButton =
    document.getElementById("add-media-button");

const cancelMediaButton =
    document.getElementById("cancel-media-button");

const emptyAddMediaButton =
    document.getElementById("empty-add-media-button");

const mediaTypeButtons =
    document.querySelectorAll(".media-type-button");

const uploadMediaPanel =
    document.getElementById("upload-media-panel");

const externalMediaPanel =
    document.getElementById("external-media-panel");

const mediaUploadBox =
    document.getElementById("media-upload-box");

const mediaFile =
    document.getElementById("media-file");

const mediaPreview =
    document.getElementById("media-preview");

const mediaUploadStatus =
    document.getElementById("media-upload-status");

const externalUrlInput =
    document.getElementById("external-url");

const externalPreview =
    document.getElementById("external-preview");

const externalStatus =
    document.getElementById("external-status");

const mediaTitleInput =
    document.getElementById("media-title");

const mediaCategoryInput =
    document.getElementById("media-category");

const mediaFormMessage =
    document.getElementById("media-form-message");

const saveMediaButton =
    document.getElementById("save-media-button");

const mediaFilterButtons =
    document.querySelectorAll(".media-filter");

const mediaCountLabel =
    document.getElementById("media-count");

const mediaGrid =
    document.getElementById("media-grid");

const mediaEmpty =
    document.getElementById("media-empty");

const sidebarAdminName =
    document.getElementById("sidebar-admin-name");

const logoutButton =
    document.getElementById("logout-button");


/* =========================================================
   STATE
========================================================= */

let currentMediaType =
    "upload";

let currentFilter =
    "all";

let uploadedFile =
    null;

let allMediaItems =
    [];


/* =========================================================
   MEDIA URL
========================================================= */

function getMediaURL(url) {

    if (!url || typeof url !== "string") {
        return "";
    }


    if (
        url.startsWith("http://") ||
        url.startsWith("https://") ||
        url.startsWith("data:") ||
        url.startsWith("blob:")
    ) {
        return url;
    }


    if (url.startsWith("/")) {
        return `${API_URL}${url}`;
    }


    return url;
}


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
   FORM MESSAGE
========================================================= */

function showFormMessage(message, type = "") {

    if (!mediaFormMessage) {
        return;
    }


    mediaFormMessage.textContent = message;

    mediaFormMessage.className = "form-message";


    if (type) {
        mediaFormMessage.classList.add(type);
    }
}


/* =========================================================
   DETECT EXTERNAL KIND
========================================================= */

function detectExternalKind(url) {

    if (!url) {
        return "other";
    }


    const lower =
        url.toLowerCase();


    if (
        lower.includes("youtube.com") ||
        lower.includes("youtu.be")
    ) {
        return "youtube";
    }


    if (lower.includes("vimeo.com")) {
        return "vimeo";
    }


    if (/\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/.test(lower)) {
        return "image";
    }


    if (/\.(mp4|webm|mov|ogg)(\?.*)?$/.test(lower)) {
        return "video";
    }


    return "other";
}


/* =========================================================
   YOUTUBE / VIMEO EMBED URL
========================================================= */

function getEmbedURL(url, kind) {

    if (kind === "youtube") {

        const idMatch =
            url.match(
                /(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{6,})/
            );


        const videoId =
            idMatch ? idMatch[1] : "";


        return videoId
            ? `https://www.youtube.com/embed/${videoId}`
            : url;
    }


    if (kind === "vimeo") {

        const idMatch =
            url.match(/vimeo\.com\/(\d+)/);


        const videoId =
            idMatch ? idMatch[1] : "";


        return videoId
            ? `https://player.vimeo.com/video/${videoId}`
            : url;
    }


    return url;
}


/* =========================================================
   RENDER PREVIEW MARKUP
========================================================= */

function buildPreviewMarkup(url, kind) {

    if (kind === "image") {

        return `
            <img
                src="${escapeHTML(url)}"
                alt="Media preview"
            >
        `;
    }


    if (kind === "video") {

        return `
            <video
                src="${escapeHTML(url)}"
                controls
                muted
            ></video>
        `;
    }


    if (kind === "youtube" || kind === "vimeo") {

        return `
            <iframe
                src="${escapeHTML(getEmbedURL(url, kind))}"
                allow="autoplay; fullscreen"
                allowfullscreen
            ></iframe>
        `;
    }


    return `
        <div class="media-external-placeholder">
            <span class="media-external-icon">&#128279;</span>
            <span class="media-external-label">EXTERNAL LINK</span>
        </div>
    `;
}


/* =========================================================
   MEDIA TYPE SWITCHER
========================================================= */

function setMediaType(type) {

    currentMediaType = type;


    mediaTypeButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.mediaType === type
        );

    });


    if (uploadMediaPanel) {

        uploadMediaPanel.classList.toggle(
            "active",
            type === "upload"
        );

    }


    if (externalMediaPanel) {

        externalMediaPanel.classList.toggle(
            "active",
            type === "external"
        );

    }
}


mediaTypeButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {
            setMediaType(button.dataset.mediaType);
        }
    );

});


/* =========================================================
   RESET FORM
========================================================= */

function resetMediaForm() {

    setMediaType("upload");


    uploadedFile = null;


    if (mediaFile) {
        mediaFile.value = "";
    }


    if (mediaPreview) {

        mediaPreview.innerHTML = "";

        mediaPreview.classList.add("hidden");

        mediaPreview.hidden = true;
    }


    if (mediaUploadBox) {

        mediaUploadBox.classList.remove(
            "has-file",
            "uploading"
        );

    }


    if (mediaUploadStatus) {
        mediaUploadStatus.textContent = "";
        mediaUploadStatus.className = "upload-status";
    }


    if (externalUrlInput) {
        externalUrlInput.value = "";
    }


    if (externalPreview) {

        externalPreview.innerHTML = "";

        externalPreview.classList.add("hidden");

        externalPreview.hidden = true;
    }


    if (externalStatus) {
        externalStatus.textContent = "";
        externalStatus.className = "upload-status";
    }


    if (mediaTitleInput) {
        mediaTitleInput.value = "";
    }


    if (mediaCategoryInput) {
        mediaCategoryInput.value = "";
    }


    showFormMessage("");
}


/* =========================================================
   SHOW / HIDE FORM
========================================================= */

function showMediaForm() {

    if (!mediaFormSection) {
        return;
    }


    mediaFormSection.classList.remove("hidden");

    mediaFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function hideMediaForm() {

    if (!mediaFormSection) {
        return;
    }


    mediaFormSection.classList.add("hidden");

    resetMediaForm();
}


function openAddMedia() {

    resetMediaForm();

    showMediaForm();
}


/* =========================================================
   UPLOAD FILE
========================================================= */

async function uploadMediaFile(file) {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
        "video/quicktime"
    ];


    if (!allowedTypes.includes(file.type)) {

        throw new Error(
            "Please select a JPG, PNG, WEBP, GIF, MP4, WEBM or MOV file."
        );
    }


    if (file.size > 500 * 1024 * 1024) {

        throw new Error(
            "File must be smaller than 500 MB."
        );
    }


    if (mediaUploadBox) {
        mediaUploadBox.classList.add("uploading");
    }


    if (mediaUploadStatus) {
        mediaUploadStatus.textContent = "UPLOADING...";
        mediaUploadStatus.className = "upload-status";
    }


    const formData =
        new FormData();


    formData.append(
        "media",
        file
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/uploads`,
                {
                    method: "POST",
                    credentials: "include",
                    body: formData
                }
            );


        let data = null;


        try {

            data =
                await response.json();

        }

        catch (jsonError) {

            throw new Error(
                `Upload server returned HTTP ${response.status}.`
            );
        }


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            throw new Error(
                "ADMIN LOGIN REQUIRED. Please log in again."
            );
        }


        if (!response.ok || !data.success) {

            throw new Error(
                data?.message ||
                "Could not upload file."
            );
        }


        uploadedFile = {
            url: data.url,
            originalName: data.filename || file.name,
            mimeType: file.type,
            size: data.size || file.size
        };


        const kind =
            file.type.startsWith("video/")
                ? "video"
                : "image";


        if (mediaPreview) {

            mediaPreview.innerHTML =
                buildPreviewMarkup(
                    getMediaURL(data.url),
                    kind
                );

            mediaPreview.hidden = false;

            mediaPreview.classList.remove("hidden");
        }


        if (mediaUploadBox) {

            mediaUploadBox.classList.remove("uploading");

            mediaUploadBox.classList.add("has-file");
        }


        if (mediaUploadStatus) {

            mediaUploadStatus.textContent =
                "FILE UPLOADED";

            mediaUploadStatus.className =
                "upload-status success";
        }

    }

    catch (error) {

        uploadedFile = null;


        if (mediaUploadBox) {
            mediaUploadBox.classList.remove("uploading");
        }


        if (mediaUploadStatus) {

            mediaUploadStatus.textContent =
                error.message;

            mediaUploadStatus.className =
                "upload-status error";
        }


        throw error;
    }
}


if (mediaFile) {

    mediaFile.addEventListener(
        "change",
        async () => {

            const file =
                mediaFile.files &&
                mediaFile.files[0];


            if (!file) {
                return;
            }


            try {

                await uploadMediaFile(file);

            }

            catch (error) {

                mediaFile.value = "";
            }

        }
    );

}


/* =========================================================
   EXTERNAL URL PREVIEW
========================================================= */

if (externalUrlInput) {

    externalUrlInput.addEventListener(
        "input",
        () => {

            const url =
                externalUrlInput.value.trim();


            if (!url) {

                if (externalPreview) {
                    externalPreview.innerHTML = "";
                    externalPreview.classList.add("hidden");
                    externalPreview.hidden = true;
                }


                if (externalStatus) {
                    externalStatus.textContent = "";
                    externalStatus.className = "upload-status";
                }


                return;
            }


            try {
                new URL(url);
            }

            catch (error) {

                if (externalStatus) {
                    externalStatus.textContent =
                        "ENTER A VALID URL.";
                    externalStatus.className =
                        "upload-status error";
                }

                return;
            }


            const kind =
                detectExternalKind(url);


            if (externalPreview) {

                externalPreview.innerHTML =
                    buildPreviewMarkup(url, kind);

                externalPreview.hidden = false;

                externalPreview.classList.remove("hidden");
            }


            if (externalStatus) {
                externalStatus.textContent =
                    "LINK READY";
                externalStatus.className =
                    "upload-status success";
            }

        }
    );

}


/* =========================================================
   SAVE MEDIA ITEM
========================================================= */

async function saveMediaItem() {

    const title =
        mediaTitleInput
            ? mediaTitleInput.value.trim()
            : "";

    const category =
        mediaCategoryInput
            ? mediaCategoryInput.value
            : "";


    let payload = null;


    if (currentMediaType === "upload") {

        if (!uploadedFile) {

            showFormMessage(
                "PLEASE CHOOSE A FILE TO UPLOAD.",
                "error"
            );

            return;
        }


        payload = {
            file_url: uploadedFile.url,
            original_name: uploadedFile.originalName,
            file_type: uploadedFile.mimeType,
            file_size: uploadedFile.size,
            is_external: false,
            title,
            category
        };

    }

    else {

        const url =
            externalUrlInput
                ? externalUrlInput.value.trim()
                : "";


        if (!url) {

            showFormMessage(
                "PLEASE ENTER AN EXTERNAL MEDIA URL.",
                "error"
            );

            return;
        }


        try {
            new URL(url);
        }

        catch (error) {

            showFormMessage(
                "ENTER A VALID URL.",
                "error"
            );

            return;
        }


        payload = {
            file_url: url,
            original_name: null,
            file_type: null,
            file_size: null,
            is_external: true,
            title,
            category
        };

    }


    if (saveMediaButton) {

        saveMediaButton.disabled = true;

        saveMediaButton.textContent = "SAVING...";
    }


    showFormMessage("SAVING MEDIA ITEM...");


    try {

        const response =
            await fetch(
                `${API_URL}/api/media`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );


        const data =
            await parseResponse(response);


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
                `Media API returned HTTP ${response.status}.`
            );
        }


        showFormMessage(
            "MEDIA ITEM ADDED.",
            "success"
        );


        await loadMedia();


        setTimeout(
            () => {
                hideMediaForm();
            },
            700
        );

    }

    catch (error) {

        console.error(
            "Save media error:",
            error
        );


        showFormMessage(
            error.message,
            "error"
        );

    }

    finally {

        if (saveMediaButton) {

            saveMediaButton.disabled = false;

            saveMediaButton.textContent =
                "ADD TO MEDIA LIBRARY";

        }

    }
}


if (saveMediaButton) {

    saveMediaButton.addEventListener(
        "click",
        saveMediaItem
    );

}


/* =========================================================
   API RESPONSE HELPER
========================================================= */

async function parseResponse(response) {

    let data = null;


    try {

        data =
            await response.json();

    }

    catch (error) {

        data = null;
    }


    return data;
}


/* =========================================================
   LOAD MEDIA LIBRARY
========================================================= */

async function loadMedia() {

    if (!mediaGrid) {
        return;
    }


    mediaGrid.innerHTML = `
        <div class="loading-state">
            LOADING MEDIA...
        </div>
    `;


    try {

        const response =
            await fetch(
                `${API_URL}/api/media/admin`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        if (response.status === 401) {

            window.location.href = "index.html";

            return;
        }


        const data =
            await parseResponse(response);


        if (!response.ok || !data || !data.success) {

            throw new Error(
                data?.message ||
                "Could not load media library."
            );
        }


        allMediaItems =
            Array.isArray(data.media)
                ? data.media
                : [];


        renderMedia();

    }

    catch (error) {

        console.error(
            "Load media error:",
            error
        );


        mediaGrid.innerHTML = `
            <div class="loading-state">
                COULD NOT LOAD MEDIA LIBRARY.
            </div>
        `;

    }
}


/* =========================================================
   DISPLAY TYPE
========================================================= */

function getDisplayType(item) {

    if (Number(item.is_external) === 1) {
        return "external";
    }


    if (
        item.file_type &&
        item.file_type.startsWith("video/")
    ) {
        return "video";
    }


    return "image";
}


/* =========================================================
   FORMAT DATE
========================================================= */

function formatMediaDate(value) {

    if (!value) {
        return "";
    }


    const date =
        new Date(value);


    if (Number.isNaN(date.getTime())) {
        return "";
    }


    return date.toLocaleDateString(
        "en-US",
        {
            year: "numeric",
            month: "short",
            day: "numeric"
        }
    );
}


/* =========================================================
   RENDER MEDIA GRID
========================================================= */

function renderMedia() {

    if (!mediaGrid) {
        return;
    }


    const filtered =
        currentFilter === "all"
            ? allMediaItems
            : allMediaItems.filter(
                item =>
                    getDisplayType(item) === currentFilter
            );


    if (mediaCountLabel) {

        mediaCountLabel.textContent =
            `${allMediaItems.length} ${
                allMediaItems.length === 1
                    ? "ITEM"
                    : "ITEMS"
            }`;

    }


    if (!allMediaItems.length) {

        mediaGrid.innerHTML = "";

        if (mediaEmpty) {
            mediaEmpty.classList.remove("hidden");
        }

        return;
    }


    if (mediaEmpty) {
        mediaEmpty.classList.add("hidden");
    }


    if (!filtered.length) {

        mediaGrid.innerHTML = `
            <div class="loading-state">
                NO MEDIA MATCHES THIS FILTER.
            </div>
        `;

        return;
    }


    mediaGrid.innerHTML =
        filtered
            .map(createMediaCard)
            .join("");
}


/* =========================================================
   CREATE MEDIA CARD
========================================================= */

function createMediaCard(item) {

    const displayType =
        getDisplayType(item);

    const fullURL =
        displayType === "external"
            ? item.file_url
            : getMediaURL(item.file_url);

    const previewKind =
        displayType === "external"
            ? detectExternalKind(item.file_url)
            : displayType;

    const title =
        item.title ||
        item.original_name ||
        "UNTITLED";

    return `
        <article
            class="media-card"
            data-id="${escapeHTML(item.id)}"
        >

            <div class="media-card-preview">

                ${buildPreviewMarkup(fullURL, previewKind)}

                <span class="media-type-badge">
                    ${displayType.toUpperCase()}
                </span>

            </div>


            <div class="media-card-info">

                <div class="media-card-title">
                    ${escapeHTML(title)}
                </div>


                <div class="media-card-meta">

                    <span>
                        ${escapeHTML(item.category || "GENERAL")}
                    </span>

                    <span>
                        ${escapeHTML(formatMediaDate(item.created_at))}
                    </span>

                </div>


                <div class="media-card-url">
                    ${escapeHTML(fullURL)}
                </div>

            </div>


            <div class="media-card-actions">

                <button
                    type="button"
                    class="media-action-button"
                    data-action="copy"
                    data-id="${escapeHTML(item.id)}"
                >
                    COPY URL
                </button>

                <button
                    type="button"
                    class="media-action-button delete"
                    data-action="delete"
                    data-id="${escapeHTML(item.id)}"
                >
                    DELETE
                </button>

            </div>

        </article>
    `;
}


/* =========================================================
   COPY MEDIA URL
========================================================= */

async function copyMediaURL(id, button) {

    const item =
        allMediaItems.find(
            entry =>
                Number(entry.id) === Number(id)
        );


    if (!item) {
        return;
    }


    const url =
        getDisplayType(item) === "external"
            ? item.file_url
            : getMediaURL(item.file_url);


    try {

        await navigator.clipboard.writeText(url);


        if (button) {

            const original =
                button.textContent;


            button.textContent = "COPIED";


            setTimeout(
                () => {
                    button.textContent = original;
                },
                1500
            );

        }

    }

    catch (error) {

        console.error(
            "Copy media URL error:",
            error
        );

    }
}


/* =========================================================
   DELETE MEDIA ITEM
========================================================= */

async function deleteMediaItem(id) {

    const confirmed =
        window.confirm(
            "Delete this media item permanently?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/media/${id}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );


        const data =
            await parseResponse(response);


        if (!response.ok || (data && data.success === false)) {

            throw new Error(
                data?.message ||
                "Could not delete media item."
            );
        }


        await loadMedia();

    }

    catch (error) {

        console.error(
            "Delete media error:",
            error
        );


        alert(
            error.message ||
            "Could not delete media item."
        );

    }
}


/* =========================================================
   MEDIA GRID ACTIONS
========================================================= */

if (mediaGrid) {

    mediaGrid.addEventListener(
        "click",
        event => {

            const button =
                event.target.closest(".media-action-button");


            if (!button) {
                return;
            }


            const action =
                button.dataset.action;

            const id =
                button.dataset.id;


            if (!id) {
                return;
            }


            if (action === "copy") {
                copyMediaURL(id, button);
            }


            if (action === "delete") {
                deleteMediaItem(id);
            }

        }
    );

}


/* =========================================================
   FILTERS
========================================================= */

mediaFilterButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            currentFilter = button.dataset.filter;


            mediaFilterButtons.forEach(item => {

                item.classList.toggle(
                    "active",
                    item === button
                );

            });


            renderMedia();

        }
    );

});


/* =========================================================
   ADD / CANCEL BUTTONS
========================================================= */

if (addMediaButton) {

    addMediaButton.addEventListener(
        "click",
        openAddMedia
    );

}


if (cancelMediaButton) {

    cancelMediaButton.addEventListener(
        "click",
        hideMediaForm
    );

}


if (emptyAddMediaButton) {

    emptyAddMediaButton.addEventListener(
        "click",
        openAddMedia
    );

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
   START
========================================================= */

loadMedia();

loadAdminName();
