/*
    SAPPHIRE FILMS ENTERTAINMENT
    NEWS ADMINISTRATION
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

const newsFormSection =
    document.getElementById("news-form-section");

const newsForm =
    document.getElementById("news-form");

const newsList =
    document.getElementById("news-list");

const newsId =
    document.getElementById("news-id");

const titleInput =
    document.getElementById("title");

const slugInput =
    document.getElementById("slug");

const descriptionInput =
    document.getElementById("description");

const imageFile =
    document.getElementById("image-file");

const imagePreview =
    document.getElementById("image-preview");

const imageStatus =
    document.getElementById("image-status");

const imageUrlInput =
    document.getElementById("image-url");

const videoUrlInput =
    document.getElementById("video-url");

const videoFile =
    document.getElementById("video-file");

const videoPreview =
    document.getElementById("video-preview");

const videoStatus =
    document.getElementById("video-status");

const publishedInput =
    document.getElementById("published");

const formMessage =
    document.getElementById("form-message");

const formTitle =
    document.getElementById("form-title");

const addNewsButton =
    document.getElementById("add-news-button");

const cancelButton =
    document.getElementById("cancel-button");

const publishButton =
    document.getElementById("publish-news-button");

const sidebarAdminName =
    document.getElementById("sidebar-admin-name");

const logoutButton =
    document.getElementById("logout-button");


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
   MESSAGE
========================================================= */

function showMessage(message, type = "") {

    if (!formMessage) {
        return;
    }


    formMessage.textContent = message;

    formMessage.className = "form-message";


    if (type) {
        formMessage.classList.add(type);
    }
}


/* =========================================================
   IMAGE STATUS
========================================================= */

function showImageStatus(message, type = "") {

    if (!imageStatus) {
        return;
    }


    imageStatus.textContent = message;

    imageStatus.className = "upload-status";


    if (type) {
        imageStatus.classList.add(type);
    }
}


/* =========================================================
   VIDEO STATUS
========================================================= */

function showVideoStatus(message, type = "") {

    if (!videoStatus) {
        return;
    }


    videoStatus.textContent = message;

    videoStatus.className = "upload-status";


    if (type) {
        videoStatus.classList.add(type);
    }
}


/* =========================================================
   IS YOUTUBE URL
========================================================= */

function isYouTubeURL(url) {

    return (
        /(?:youtube\.com|youtu\.be)/i.test(
            String(url || "")
        )
    );
}


/* =========================================================
   RESET FORM
========================================================= */

function resetForm() {

    if (newsForm) {
        newsForm.reset();
    }


    if (newsId) {
        newsId.value = "";
    }


    if (imageUrlInput) {
        imageUrlInput.value = "";
    }


    if (imageFile) {
        imageFile.value = "";
    }


    if (imagePreview) {

        imagePreview.innerHTML = "";

        imagePreview.classList.add("hidden");

        imagePreview.hidden = true;
    }


    if (videoUrlInput) {
        videoUrlInput.value = "";
    }


    if (videoFile) {
        videoFile.value = "";
    }


    if (videoPreview) {

        videoPreview.innerHTML = "";

        videoPreview.classList.add("hidden");

        videoPreview.hidden = true;
    }


    if (publishedInput) {
        publishedInput.checked = true;
    }


    showImageStatus("");

    showVideoStatus("");

    showMessage("");
}


/* =========================================================
   SHOW FORM
========================================================= */

function showForm() {

    if (!newsFormSection) {
        return;
    }


    newsFormSection.classList.remove("hidden");

    newsFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================================
   HIDE FORM
========================================================= */

function hideForm() {

    if (!newsFormSection) {
        return;
    }


    newsFormSection.classList.add("hidden");

    resetForm();
}


/* =========================================================
   OPEN ADD NEWS
========================================================= */

function openAddNews() {

    resetForm();


    if (formTitle) {
        formTitle.textContent = "ADD NEWS";
    }


    if (publishButton) {
        publishButton.textContent = "PUBLISH NEWS";
    }


    showForm();


    setTimeout(() => {

        if (titleInput) {
            titleInput.focus();
        }

    }, 200);
}


/* =========================================================
   CREATE IMAGE PREVIEW
========================================================= */

function showImagePreview(url) {

    const mediaURL =
        getMediaURL(url);


    if (!imagePreview || !mediaURL) {
        return;
    }


    imagePreview.innerHTML = `
        <img
            src="${escapeHTML(mediaURL)}"
            alt="News image preview"
        >
    `;


    imagePreview.hidden = false;

    imagePreview.classList.remove("hidden");
}


/* =========================================================
   LOAD EXISTING IMAGE
========================================================= */

function loadExistingImage(url) {

    if (!url) {

        if (imagePreview) {
            imagePreview.innerHTML = "";
            imagePreview.classList.add("hidden");
            imagePreview.hidden = true;
        }

        showImageStatus("");

        return;
    }


    if (imageUrlInput) {
        imageUrlInput.value = url;
    }


    showImagePreview(url);

    showImageStatus("CURRENT IMAGE");
}


/* =========================================================
   UPLOAD NEWS IMAGE
========================================================= */

async function uploadNewsImage(file) {

    if (!file) {
        return null;
    }


    /* -----------------------------------------
       TYPE CHECK
    ----------------------------------------- */

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];


    if (!allowedTypes.includes(file.type)) {

        throw new Error(
            "Please select a JPG, PNG, WEBP or GIF image."
        );
    }


    /* -----------------------------------------
       SIZE CHECK
    ----------------------------------------- */

    if (file.size > 20 * 1024 * 1024) {

        throw new Error(
            "News image must be smaller than 20 MB."
        );
    }


    showImageStatus(
        "UPLOADING IMAGE..."
    );


    const formData =
        new FormData();


    /*
        IMPORTANT

        Your Sapphire backend upload endpoint is:

            POST /api/uploads

        The uploaded file field is:

            media
    */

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

        } catch (error) {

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


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `Upload failed with HTTP ${response.status}.`
            );
        }


        if (!data || !data.success) {

            throw new Error(
                data?.message ||
                "Could not upload image."
            );
        }


        if (!data.url) {

            throw new Error(
                "Upload completed but the server did not return an image URL."
            );
        }


        if (imageUrlInput) {
            imageUrlInput.value = data.url;
        }


        showImagePreview(
            data.url
        );


        showImageStatus(
            "IMAGE UPLOADED",
            "success"
        );


        return data.url;

    }

    catch (error) {

        console.error(
            "News image upload error:",
            error
        );


        showImageStatus(
            error.message,
            "error"
        );


        throw error;
    }
}


/* =========================================================
   CREATE VIDEO PREVIEW
========================================================= */

function showVideoPreview(url) {

    if (!videoPreview) {
        return;
    }


    if (!url) {

        videoPreview.innerHTML = "";

        videoPreview.classList.add("hidden");

        videoPreview.hidden = true;

        return;
    }


    if (isYouTubeURL(url)) {

        videoPreview.innerHTML = `
            <a
                href="${escapeHTML(url)}"
                target="_blank"
                rel="noopener"
            >
                ▶ YOUTUBE LINK — OPEN TO PREVIEW
            </a>
        `;

    }

    else {

        const mediaURL =
            getMediaURL(url);


        videoPreview.innerHTML = `
            <video
                src="${escapeHTML(mediaURL)}"
                controls
                preload="metadata"
            ></video>
        `;

    }


    videoPreview.hidden = false;

    videoPreview.classList.remove("hidden");
}


/* =========================================================
   LOAD EXISTING VIDEO
========================================================= */

function loadExistingVideo(url) {

    if (videoUrlInput) {
        videoUrlInput.value = url || "";
    }


    if (!url) {

        showVideoPreview("");

        showVideoStatus("");

        return;
    }


    showVideoPreview(url);

    showVideoStatus(
        isYouTubeURL(url)
            ? "CURRENT VIDEO — YOUTUBE"
            : "CURRENT VIDEO"
    );
}


/* =========================================================
   UPLOAD NEWS VIDEO
========================================================= */

async function uploadNewsVideo(file) {

    if (!file) {
        return null;
    }


    const allowedTypes = [
        "video/mp4",
        "video/webm",
        "video/quicktime"
    ];


    if (!allowedTypes.includes(file.type)) {

        throw new Error(
            "Please select an MP4, WEBM or MOV video."
        );
    }


    if (file.size > 500 * 1024 * 1024) {

        throw new Error(
            "Video must be smaller than 500 MB."
        );
    }


    showVideoStatus(
        "UPLOADING VIDEO..."
    );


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

        } catch (error) {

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


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `Upload failed with HTTP ${response.status}.`
            );
        }


        if (!data || !data.success) {

            throw new Error(
                data?.message ||
                "Could not upload video."
            );
        }


        if (!data.url) {

            throw new Error(
                "Upload completed but the server did not return a video URL."
            );
        }


        if (videoUrlInput) {
            videoUrlInput.value = data.url;
        }


        showVideoPreview(
            data.url
        );


        showVideoStatus(
            "VIDEO UPLOADED",
            "success"
        );


        return data.url;

    }

    catch (error) {

        console.error(
            "News video upload error:",
            error
        );


        showVideoStatus(
            error.message,
            "error"
        );


        throw error;
    }
}


/* =========================================================
   VIDEO FILE CHANGE
========================================================= */

if (videoFile) {

    videoFile.addEventListener(
        "change",
        async function () {

            const file =
                videoFile.files &&
                videoFile.files[0];


            if (!file) {
                return;
            }


            if (
                videoUrlInput &&
                videoUrlInput.value.trim()
            ) {

                const confirmed =
                    window.confirm(
                        "This will replace the current video URL:\n\n" +
                        videoUrlInput.value.trim() +
                        "\n\nContinue with the upload?"
                    );


                if (!confirmed) {

                    videoFile.value = "";

                    return;
                }
            }


            try {

                await uploadNewsVideo(
                    file
                );

            }

            catch (error) {

                videoFile.value = "";

            }

        }
    );

}


/* =========================================================
   VIDEO URL MANUAL INPUT
========================================================= */

if (videoUrlInput) {

    videoUrlInput.addEventListener(
        "input",
        function () {

            showVideoPreview(
                videoUrlInput.value.trim()
            );

            showVideoStatus("");

        }
    );

}


/* =========================================================
   IMAGE FILE CHANGE
========================================================= */

if (imageFile) {

    imageFile.addEventListener(
        "change",
        async function () {

            const file =
                imageFile.files &&
                imageFile.files[0];


            if (!file) {
                return;
            }


            try {

                await uploadNewsImage(
                    file
                );

            }

            catch (error) {

                imageFile.value = "";

                if (imageUrlInput) {
                    imageUrlInput.value = "";
                }

                if (imagePreview) {

                    imagePreview.innerHTML = "";

                    imagePreview.classList.add(
                        "hidden"
                    );

                    imagePreview.hidden = true;
                }

            }

        }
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
   LOAD NEWS
========================================================= */

async function loadNews() {

    if (!newsList) {
        return;
    }


    newsList.innerHTML = `
        <div class="loading-state">
            LOADING NEWS...
        </div>
    `;


    try {

        /*
            First try the admin endpoint.
        */

        let response =
            await fetch(
                `${API_URL}/api/news/admin`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        /*
            If the backend does not have
            /api/news/admin, fall back to
            /api/news.
        */

        if (response.status === 404) {

            response =
                await fetch(
                    `${API_URL}/api/news`,
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );
        }


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            newsList.innerHTML = `
                <div class="empty-state">

                    <strong>
                        ADMIN LOGIN REQUIRED
                    </strong>

                    <span>
                        Please log in to manage News.
                    </span>

                </div>
            `;

            return;
        }


        const data =
            await parseResponse(
                response
            );


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `News API returned HTTP ${response.status}.`
            );
        }


        /*
            Support different backend
            response formats.
        */

        let articles = [];


        if (Array.isArray(data)) {

            articles = data;

        }

        else if (
            data &&
            Array.isArray(data.news)
        ) {

            articles = data.news;

        }

        else if (
            data &&
            Array.isArray(data.articles)
        ) {

            articles = data.articles;

        }

        else if (
            data &&
            Array.isArray(data.data)
        ) {

            articles = data.data;
        }


        renderNews(
            articles
        );

    }

    catch (error) {

        console.error(
            "News loading error:",
            error
        );


        newsList.innerHTML = `
            <div class="empty-state">

                <strong>
                    UNABLE TO LOAD NEWS
                </strong>

                <span>
                    ${escapeHTML(
                        error.message
                    )}
                </span>

            </div>
        `;
    }
}


/* =========================================================
   RENDER NEWS
========================================================= */

function renderNews(articles) {

    if (!newsList) {
        return;
    }


    if (!articles || articles.length === 0) {

        newsList.innerHTML = `
            <div class="empty-state">

                <strong>
                    NO NEWS YET
                </strong>

                <span>
                    Add your first Sapphire story.
                </span>

            </div>
        `;

        return;
    }


    newsList.innerHTML =
        articles
            .map(
                article =>
                    createNewsCard(
                        article
                    )
            )
            .join("");
}


/* =========================================================
   CREATE NEWS CARD
========================================================= */

function createNewsCard(article) {

    const id =
        article.id;


    const title =
        article.title ||
        "UNTITLED NEWS";


    const slug =
        article.slug ||
        "";


    const description =
        article.description ||
        article.excerpt ||
        "";


    const date =
        article.date ||
        article.published_at ||
        article.created_at ||
        "";


    const imageURL =
        getMediaURL(
            article.image_url ||
            article.image ||
            ""
        );


    const published =
        article.published === true ||
        Number(article.published) === 1 ||
        article.status === "published";


    const image =
        imageURL

            ?

            `
                <img
                    src="${escapeHTML(imageURL)}"
                    alt="${escapeHTML(title)}"
                    loading="lazy"
                >
            `

            :

            `
                <div class="news-placeholder">
                    SAPPHIRE
                </div>
            `;


    return `
        <article
            class="news-card"
            data-id="${escapeHTML(id)}"
        >

            <div class="news-card-image">

                ${image}

            </div>


            <div class="news-card-content">


                <div class="news-card-meta">

                    <span>
                        NEWS
                    </span>

                    <span>
                        ${escapeHTML(date)}
                    </span>

                </div>


                <h3>
                    ${escapeHTML(title)}
                </h3>


                ${
                    description

                        ?

                        `
                            <p>
                                ${escapeHTML(description)}
                            </p>
                        `

                        :

                        ""
                }


                ${
                    slug

                        ?

                        `
                            <small>
                                /${escapeHTML(slug)}
                            </small>
                        `

                        :

                        ""
                }


                <div class="news-card-footer">


                    <span
                        class="
                            news-status
                            ${
                                published
                                    ? "published"
                                    : "hidden"
                            }
                        "
                    >
                        ${
                            published
                                ? "PUBLISHED"
                                : "HIDDEN"
                        }
                    </span>


                    <div class="news-actions">


                        <button
                            type="button"
                            class="news-action"
                            data-action="copy"
                            data-id="${escapeHTML(id)}"
                        >
                            COPY LINK
                        </button>


                        <button
                            type="button"
                            class="news-action"
                            data-action="edit"
                            data-id="${escapeHTML(id)}"
                        >
                            EDIT
                        </button>


                        <button
                            type="button"
                            class="news-action"
                            data-action="delete"
                            data-id="${escapeHTML(id)}"
                        >
                            DELETE
                        </button>


                    </div>


                </div>


            </div>

        </article>
    `;
}


/* =========================================================
   LOAD SINGLE NEWS ARTICLE
========================================================= */

async function getNewsArticle(id) {

    /*
        First attempt direct endpoint.
    */

    let response =
        await fetch(
            `${API_URL}/api/news/${id}`,
            {
                method: "GET",
                credentials: "include"
            }
        );


    /*
        If direct endpoint isn't available,
        load the complete list and find it.
    */

    if (response.status === 404) {

        response =
            await fetch(
                `${API_URL}/api/news/admin`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        if (response.status === 404) {

            response =
                await fetch(
                    `${API_URL}/api/news`,
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );
        }


        const data =
            await parseResponse(
                response
            );


        let articles = [];


        if (Array.isArray(data)) {
            articles = data;
        }

        else if (
            Array.isArray(data?.news)
        ) {
            articles = data.news;
        }

        else if (
            Array.isArray(data?.articles)
        ) {
            articles = data.articles;
        }

        else if (
            Array.isArray(data?.data)
        ) {
            articles = data.data;
        }


        return articles.find(
            article =>
                Number(article.id) ===
                Number(id)
        );
    }


    const data =
        await parseResponse(
            response
        );


    if (!response.ok) {

        throw new Error(
            data?.message ||
            `Could not load News article. HTTP ${response.status}.`
        );
    }


    if (data?.news) {
        return data.news;
    }


    if (data?.article) {
        return data.article;
    }


    if (data?.data) {
        return data.data;
    }


    return data;
}


/* =========================================================
   OPEN EDIT NEWS
========================================================= */

async function openEditNews(id) {

    showForm();


    if (formTitle) {
        formTitle.textContent = "EDIT NEWS";
    }


    if (publishButton) {
        publishButton.textContent = "UPDATE NEWS";
    }


    showMessage(
        "LOADING NEWS ARTICLE..."
    );


    try {

        const article =
            await getNewsArticle(
                id
            );


        if (!article) {

            throw new Error(
                "News article not found."
            );
        }


        if (newsId) {
            newsId.value =
                article.id || "";
        }


        if (titleInput) {
            titleInput.value =
                article.title || "";
        }


        if (slugInput) {
            slugInput.value =
                article.slug || "";
        }


        if (descriptionInput) {
            descriptionInput.value =
                article.description ||
                article.excerpt ||
                "";
        }


        if (publishedInput) {

            publishedInput.checked =
                article.published === true ||
                Number(article.published) === 1 ||
                article.status === "published";
        }


        loadExistingImage(
            article.image_url ||
            article.image ||
            ""
        );


        loadExistingVideo(
            article.video_url ||
            article.video ||
            ""
        );


        showMessage("");


        if (titleInput) {
            titleInput.focus();
        }

    }

    catch (error) {

        console.error(
            "Edit News error:",
            error
        );


        showMessage(
            error.message,
            "error"
        );
    }
}


/* =========================================================
   SAVE NEWS
========================================================= */

async function saveNews(event) {

    event.preventDefault();


    if (!titleInput) {
        return;
    }


    const id =
        newsId
            ? newsId.value.trim()
            : "";


    const payload = {

        title:
            titleInput.value.trim(),

        slug:
            slugInput
                ? slugInput.value.trim()
                : "",

        description:
            descriptionInput
                ? descriptionInput.value.trim()
                : "",

        image_url:
            imageUrlInput
                ? imageUrlInput.value.trim()
                : "",

        video_url:
            videoUrlInput
                ? videoUrlInput.value.trim()
                : "",

        published:
            publishedInput &&
            publishedInput.checked
                ? 1
                : 0

    };


    if (!payload.title) {

        showMessage(
            "NEWS TITLE IS REQUIRED.",
            "error"
        );


        titleInput.focus();


        return;
    }


    if (!payload.slug) {

        payload.slug =
            payload.title
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "");


        if (slugInput) {
            slugInput.value =
                payload.slug;
        }
    }


    if (publishButton) {

        publishButton.disabled =
            true;


        publishButton.textContent =
            id
                ? "UPDATING..."
                : "PUBLISHING...";
    }


    showMessage(
        id
            ? "UPDATING NEWS..."
            : "PUBLISHING NEWS..."
    );


    try {

        const url =
            id
                ? `${API_URL}/api/news/${id}`
                : `${API_URL}/api/news`;


        const method =
            id
                ? "PUT"
                : "POST";


        const response =
            await fetch(
                url,
                {

                    method,

                    credentials:
                        "include",

                    headers: {

                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            payload
                        )
                }
            );


        const data =
            await parseResponse(
                response
            );


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            throw new Error(
                "ADMIN LOGIN REQUIRED. Please log in again."
            );
        }


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `News API returned HTTP ${response.status}.`
            );
        }


        if (
            data &&
            data.success === false
        ) {

            throw new Error(
                data.message ||
                "Could not save News article."
            );
        }


        showMessage(
            id
                ? "NEWS ARTICLE UPDATED."
                : "NEWS ARTICLE PUBLISHED.",
            "success"
        );


        await loadNews();


        setTimeout(
            () => {
                hideForm();
            },
            700
        );

    }

    catch (error) {

        console.error(
            "Save News error:",
            error
        );


        showMessage(
            error.message,
            "error"
        );

    }

    finally {

        if (publishButton) {

            publishButton.disabled =
                false;


            publishButton.textContent =
                id
                    ? "UPDATE NEWS"
                    : "PUBLISH NEWS";
        }
    }
}


/* =========================================================
   DELETE NEWS
========================================================= */

async function deleteNews(id) {

    const confirmed =
        window.confirm(
            "Delete this News article permanently?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/news/${id}`,
                {

                    method:
                        "DELETE",

                    credentials:
                        "include"
                }
            );


        const data =
            await parseResponse(
                response
            );


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            throw new Error(
                "ADMIN LOGIN REQUIRED. Please log in again."
            );
        }


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `Could not delete News article. HTTP ${response.status}.`
            );
        }


        if (
            data &&
            data.success === false
        ) {

            throw new Error(
                data.message ||
                "Could not delete News article."
            );
        }


        await loadNews();

    }

    catch (error) {

        console.error(
            "Delete News error:",
            error
        );


        alert(
            error.message
        );
    }
}


/* =========================================================
   AUTO SLUG
========================================================= */

if (titleInput && slugInput) {

    titleInput.addEventListener(
        "input",
        () => {

            /*
                Only automatically generate the slug
                when the user hasn't manually changed it.
            */

            if (
                !slugInput.dataset.manual
            ) {

                slugInput.value =
                    titleInput.value
                        .toLowerCase()
                        .trim()
                        .replace(
                            /[^a-z0-9]+/g,
                            "-"
                        )
                        .replace(
                            /^-+|-+$/g,
                            ""
                        );
            }

        }
    );


    slugInput.addEventListener(
        "input",
        () => {

            slugInput.dataset.manual =
                "true";
        }
    );
}


/* =========================================================
   ADD BUTTON
========================================================= */

if (addNewsButton) {

    addNewsButton.addEventListener(
        "click",
        openAddNews
    );
}


/* =========================================================
   CANCEL
========================================================= */

if (cancelButton) {

    cancelButton.addEventListener(
        "click",
        hideForm
    );
}


/* =========================================================
   FORM SUBMIT
========================================================= */

if (newsForm) {

    newsForm.addEventListener(
        "submit",
        saveNews
    );
}


/* =========================================================
   NEWS ACTIONS
========================================================= */

document.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest(
                ".news-action"
            );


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

            copyNewsLink(
                id,
                button
            );
        }


        if (action === "edit") {

            openEditNews(
                id
            );
        }


        if (action === "delete") {

            deleteNews(
                id
            );
        }

    }
);



/* =========================================================
   COPY NEWS LINK
========================================================= */

async function copyNewsLink(
    id,
    button
) {

    if (!id) {
        return;
    }


    const url =
        `${window.location.origin}/pages/news.html?id=${encodeURIComponent(
            id
        )}`;


    try {

        await navigator.clipboard.writeText(
            url
        );


        if (button) {

            const original =
                button.textContent;


            button.textContent =
                "COPIED";


            setTimeout(
                () => {

                    button.textContent =
                        original;

                },
                1500
            );

        }

    }

    catch (error) {

        console.error(
            "Copy news link error:",
            error
        );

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


            window.location.href =
                "index.html";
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
            await parseResponse(
                response
            );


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

loadAdminName();

loadNews();