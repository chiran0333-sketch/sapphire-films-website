/*
    SAPPHIRE FILMS ENTERTAINMENT
    ADMIN PROJECT MANAGEMENT
*/


/* =========================================
   API
========================================= */

const API_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"

        ? "http://localhost:3000"

        : window.location.origin;



/* =========================================
   ELEMENTS
========================================= */

const projectFormSection =
    document.getElementById(
        "project-form-section"
    );

const projectForm =
    document.getElementById(
        "project-form"
    );

const addProjectButton =
    document.getElementById(
        "add-project-button"
    );

const cancelButton =
    document.getElementById(
        "cancel-button"
    );

const projectsList =
    document.getElementById(
        "projects-list"
    );

const projectCount =
    document.getElementById(
        "project-count"
    );

const formTitle =
    document.getElementById(
        "form-title"
    );

const formMessage =
    document.getElementById(
        "form-message"
    );

const publishButton =
    document.getElementById(
        "publish-project-button"
    );

const logoutButton =
    document.getElementById(
        "logout-button"
    );

const sidebarAdminName =
    document.getElementById(
        "sidebar-admin-name"
    );



/* =========================================
   STATE
========================================= */

let slugManuallyEdited =
    false;

let uploadInProgress =
    false;



/* =========================================
   INITIALIZE
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setupSlug();

        setupMediaUploads();

        setupForm();

        loadProjects();

        loadAdminName();

    }
);



/* =========================================
   SLUG
========================================= */

function setupSlug() {

    const title =
        document.getElementById(
            "title"
        );

    const slug =
        document.getElementById(
            "slug"
        );


    if (
        !title ||
        !slug
    ) {

        return;

    }


    title.addEventListener(
        "input",
        () => {

            if (
                slugManuallyEdited
            ) {

                return;

            }


            slug.value =
                createSlug(
                    title.value
                );

        }
    );


    slug.addEventListener(
        "input",
        () => {

            slugManuallyEdited =
                true;


            slug.value =
                createSlug(
                    slug.value
                );

        }
    );

}



/* =========================================
   CREATE SLUG
========================================= */

function createSlug(
    value
) {

    return String(
        value || ""
    )

        .toLowerCase()

        .trim()

        .replace(
            /[^a-z0-9\s-]/g,
            ""
        )

        .replace(
            /\s+/g,
            "-"
        )

        .replace(
            /-+/g,
            "-"
        )

        .replace(
            /^-+|-+$/g,
            ""
        );

}



/* =========================================
   MEDIA UPLOAD SETUP
========================================= */

function setupMediaUploads() {

    setupSingleMediaUpload(
        "thumbnail-file",
        "thumbnail-url",
        "thumbnail-preview",
        "thumbnail-status",
        "image"
    );


    setupSingleMediaUpload(
        "hero-image-file",
        "hero-image-url",
        "hero-preview",
        "hero-status",
        "image"
    );


    setupSingleMediaUpload(
        "trailer-file",
        "trailer-url",
        "trailer-preview",
        "trailer-status",
        "video"
    );


    const trailerURLInput =
        document.getElementById(
            "trailer-url"
        );


    if (
        trailerURLInput
    ) {

        trailerURLInput.addEventListener(
            "input",
            () => {

                const preview =
                    document.getElementById(
                        "trailer-preview"
                    );


                showMediaPreview(
                    preview,
                    trailerURLInput.value.trim(),
                    "video"
                );

            }
        );

    }

}



/* =========================================
   SINGLE MEDIA UPLOAD
========================================= */

function setupSingleMediaUpload(
    fileInputId,
    urlInputId,
    previewId,
    statusId,
    type
) {

    const fileInput =
        document.getElementById(
            fileInputId
        );


    if (
        !fileInput
    ) {

        console.warn(
            "Upload input not found:",
            fileInputId
        );

        return;

    }


    fileInput.addEventListener(
        "change",
        async () => {

            const file =
                fileInput.files &&
                fileInput.files[0];


            if (
                !file
            ) {

                return;

            }


            /*
                Trailer and Hero both allow a
                manually pasted link (e.g. a
                YouTube URL) in the same field
                an upload would fill. Confirm
                before silently replacing it.
            */

            const canHaveManualLink =
                fileInputId === "trailer-file" ||
                fileInputId === "hero-image-file";


            const urlField =
                document.getElementById(
                    urlInputId
                );


            if (
                canHaveManualLink &&
                urlField &&
                urlField.value.trim()
            ) {

                const confirmed =
                    window.confirm(
                        "This will replace the current video/URL:\n\n" +
                        urlField.value.trim() +
                        "\n\nContinue with the upload?"
                    );


                if (!confirmed) {

                    fileInput.value =
                        "";

                    return;

                }

            }


            /*
                Some fields (like Hero) accept
                both images and video. Detect
                the real type from the file
                itself rather than trusting the
                field's default type.
            */

            const resolvedType =
                file.type &&
                file.type.startsWith("video/")
                    ? "video"
                    : type;


            await uploadMedia(
                file,
                fileInput,
                urlInputId,
                previewId,
                statusId,
                resolvedType
            );

        }
    );

}



/* =========================================
   UPLOAD MEDIA
========================================= */

async function uploadMedia(
    file,
    fileInput,
    urlInputId,
    previewId,
    statusId,
    type
) {

    const urlInput =
        document.getElementById(
            urlInputId
        );

    const preview =
        document.getElementById(
            previewId
        );

    const status =
        document.getElementById(
            statusId
        );


    if (
        !urlInput
    ) {

        console.error(
            "URL input not found:",
            urlInputId
        );

        return;

    }


    if (
        !status
    ) {

        console.error(
            "Upload status element not found:",
            statusId
        );

        return;

    }


    if (
        uploadInProgress
    ) {

        status.textContent =
            "ANOTHER UPLOAD IS IN PROGRESS.";

        status.className =
            "upload-status error";

        return;

    }


    uploadInProgress =
        true;

    fileInput.dataset.uploading =
        "true";

    fileInput.disabled =
        true;


    status.textContent =
        "UPLOADING...";

    status.className =
        "upload-status";


    try {

        const formData =
            new FormData();


        formData.append(
            "media",
            file
        );


        console.log(
            "Uploading:",
            file.name,
            file.type,
            file.size
        );


        const response =
            await fetch(
                `${API_URL}/api/uploads`,
                {

                    method:
                        "POST",

                    credentials:
                        "include",

                    body:
                        formData

                }
            );


        const data =
            await response.json();


        console.log(
            "Upload response:",
            data
        );


        if (
            response.status === 401
        ) {

            window.location.href =
                "index.html";

            return;

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Upload failed."
            );

        }


        if (
            !data.url
        ) {

            throw new Error(
                "Server did not return a media URL."
            );

        }


        /*
            Store URL returned
            by backend.
        */

        urlInput.value =
            data.url;


        /*
            Display preview.
        */

        showMediaPreview(
            preview,
            data.url,
            type
        );


        status.textContent =
            "UPLOAD COMPLETE";

        status.className =
            "upload-status success";


        console.log(
            "Media URL saved:",
            data.url
        );

    }

    catch (
        error
    ) {

        console.error(
            "Media upload error:",
            error
        );


        status.textContent =
            error.message ||
            "UPLOAD FAILED";

        status.className =
            "upload-status error";


        urlInput.value =
            "";

    }

    finally {

        fileInput.dataset.uploading =
            "false";

        fileInput.disabled =
            false;

        uploadInProgress =
            false;

    }

}



/* =========================================
   IS VIDEO URL
========================================= */

function isVideoURL(
    url
) {

    return (
        /\.(mp4|webm|mov)(\?|#|$)/i.test(
            String(url || "")
        )
    );

}



/* =========================================
   MEDIA PREVIEW
========================================= */

function showMediaPreview(
    preview,
    url,
    type
) {

    if (
        !preview
    ) {

        return;

    }


    if (
        !url
    ) {

        preview.innerHTML =
            "";

        preview.classList.add(
            "hidden"
        );

        return;

    }


    const fullURL =
        getMediaURL(
            url
        );


    preview.innerHTML =
        "";


    if (
        type === "video" &&
        /(?:youtube\.com|youtu\.be)/i.test(url || "")
    ) {

        const link =
            document.createElement(
                "a"
            );


        link.href =
            url;

        link.target =
            "_blank";

        link.rel =
            "noopener";

        link.textContent =
            "▶ YOUTUBE LINK — OPEN TO PREVIEW";


        preview.appendChild(
            link
        );

    }

    else if (
        type === "video"
    ) {

        const video =
            document.createElement(
                "video"
            );


        video.src =
            fullURL;

        video.controls =
            true;

        video.preload =
            "metadata";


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
            fullURL;

        image.alt =
            "Project media";


        preview.appendChild(
            image
        );

    }


    preview.classList.remove(
        "hidden"
    );

}



/* =========================================
   FORM SETUP
========================================= */

function setupForm() {

    if (
        addProjectButton
    ) {

        addProjectButton.addEventListener(
            "click",
            () => {

                resetForm();


                if (
                    projectFormSection
                ) {

                    projectFormSection.classList.remove(
                        "hidden"
                    );


                    projectFormSection.scrollIntoView({

                        behavior:
                            "smooth",

                        block:
                            "start"

                    });

                }

            }
        );

    }


    if (
        cancelButton
    ) {

        cancelButton.addEventListener(
            "click",
            () => {

                if (
                    projectFormSection
                ) {

                    projectFormSection.classList.add(
                        "hidden"
                    );

                }


                resetForm();

            }
        );

    }


    if (
        projectForm
    ) {

        projectForm.addEventListener(
            "submit",
            saveProject
        );

    }

}



/* =========================================
   SAVE PROJECT
========================================= */

async function saveProject(
    event
) {

    event.preventDefault();


    if (
        uploadInProgress
    ) {

        formMessage.textContent =
            "PLEASE WAIT FOR THE MEDIA UPLOAD TO FINISH.";

        formMessage.className =
            "form-message error";

        return;

    }


    const id =
        document.getElementById(
            "project-id"
        ).value.trim();


    const title =
        document.getElementById(
            "title"
        ).value.trim();


    const slug =
        document.getElementById(
            "slug"
        ).value.trim();


    const category =
        document.getElementById(
            "category"
        ).value;


    const year =
        document.getElementById(
            "year"
        ).value;


    const description =
        document.getElementById(
            "description"
        ).value.trim();


    const thumbnailURL =
        document.getElementById(
            "thumbnail-url"
        ).value.trim();


    const heroImageURL =
        document.getElementById(
            "hero-image-url"
        ).value.trim();


    const trailerURL =
        document.getElementById(
            "trailer-url"
        ).value.trim();


    const featured =
        document.getElementById(
            "featured"
        ).checked;


    const status =
        document.getElementById(
            "status"
        ).value;


    if (
        !title ||
        !slug ||
        !category
    ) {

        formMessage.textContent =
            "PLEASE COMPLETE THE REQUIRED FIELDS.";

        formMessage.className =
            "form-message error";

        return;

    }


    /*
        Thumbnail and hero are required
        when creating a new project.
    */

    if (
        !id &&
        !thumbnailURL
    ) {

        formMessage.textContent =
            "PLEASE UPLOAD A THUMBNAIL.";

        formMessage.className =
            "form-message error";

        return;

    }


    if (
        !id &&
        !heroImageURL
    ) {

        formMessage.textContent =
            "PLEASE UPLOAD A HERO IMAGE.";

        formMessage.className =
            "form-message error";

        return;

    }


    const project = {

        title,

        slug,

        category,

        year:
            year
                ? Number(year)
                : null,

        description,

        thumbnail_url:
            thumbnailURL,

        hero_image_url:
            heroImageURL,

        trailer_url:
            trailerURL,

        featured,

        status

    };


    try {

        formMessage.textContent =
            "SAVING PROJECT...";

        formMessage.className =
            "form-message";


        publishButton.disabled =
            true;


        const url =
            id

                ?

                `${API_URL}/api/projects/${id}`

                :

                `${API_URL}/api/projects`;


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
                            project
                        )

                }
            );


        const data =
            await response.json();


        if (
            response.status === 401
        ) {

            window.location.href =
                "index.html";

            return;

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not save project."
            );

        }


        formMessage.textContent =
            id

                ?

                "PROJECT UPDATED SUCCESSFULLY."

                :

                "PROJECT PUBLISHED SUCCESSFULLY.";


        formMessage.className =
            "form-message success";


        setTimeout(
            () => {

                if (
                    projectFormSection
                ) {

                    projectFormSection.classList.add(
                        "hidden"
                    );

                }


                resetForm();

                loadProjects();

            },
            800
        );

    }

    catch (
        error
    ) {

        console.error(
            "Save project error:",
            error
        );


        formMessage.textContent =
            error.message ||
            "Could not save project.";

        formMessage.className =
            "form-message error";

    }

    finally {

        publishButton.disabled =
            false;

    }

}



/* =========================================
   LOAD PROJECTS
========================================= */

async function loadProjects() {

    if (
        !projectsList
    ) {

        return;

    }


    projectsList.innerHTML =
        `
            <div class="loading-state">
                LOADING PROJECTS...
            </div>
        `;


    try {

        const response =
            await fetch(
                `${API_URL}/api/projects/admin`,
                {

                    credentials:
                        "include"

                }
            );


        const data =
            await response.json();


        if (
            response.status === 401
        ) {

            window.location.href =
                "index.html";

            return;

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not load projects."
            );

        }


        renderProjects(
            data.projects || []
        );

    }

    catch (
        error
    ) {

        console.error(
            "Load projects error:",
            error
        );


        projectsList.innerHTML =
            `
                <div class="empty-state">
                    COULD NOT LOAD PROJECTS.
                </div>
            `;

    }

}



/* =========================================
   RENDER PROJECTS
========================================= */

function renderProjects(
    projects
) {

    if (
        projectCount
    ) {

        projectCount.textContent =
            `${projects.length} ${
                projects.length === 1
                    ? "PROJECT"
                    : "PROJECTS"
            }`;

    }


    if (
        !projects.length
    ) {

        projectsList.innerHTML =
            `
                <div class="empty-state">
                    NO PROJECTS YET.
                </div>
            `;

        return;

    }


    projectsList.innerHTML =
        projects
            .map(
                project =>
                    createProjectCard(
                        project
                    )
            )
            .join("");


    projectsList
        .querySelectorAll(
            "[data-edit-id]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        editProject(
                            Number(
                                button.dataset.editId
                            )
                        );

                    }
                );

            }
        );


    projectsList
        .querySelectorAll(
            "[data-delete-id]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        deleteProject(
                            Number(
                                button.dataset.deleteId
                            )
                        );

                    }
                );

            }
        );


    projectsList
        .querySelectorAll(
            "[data-copy-slug]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        copyProjectLink(
                            button.dataset.copySlug,
                            button
                        );

                    }
                );

            }
        );

}



/* =========================================
   PROJECT CARD
========================================= */

function createProjectCard(
    project
) {

    const thumbnail =
        project.thumbnail_url
            ? getMediaURL(
                project.thumbnail_url
            )
            : "";


    const featured =
        Number(
            project.featured
        ) === 1;


    const status =
        project.status ||
        "published";


    return `

        <article class="project-card">


            <div class="project-card-image">

                ${
                    thumbnail

                        ?

                        `
                            <img
                                src="${escapeHTML(
                                    thumbnail
                                )}"
                                alt="${escapeHTML(
                                    project.title
                                )}"
                            >
                        `

                        :

                        `
                            <div class="project-card-placeholder">
                                NO IMAGE
                            </div>
                        `
                }

            </div>



            <div class="project-card-info">


                <h3 class="project-card-title">

                    ${escapeHTML(
                        project.title
                    )}

                    ${
                        featured

                            ?

                            `
                                <span class="featured-badge">
                                    FEATURED
                                </span>
                            `

                            :

                            ""
                    }

                </h3>



                <div class="project-card-meta">

                    <span>
                        ${escapeHTML(
                            project.category
                        )}
                    </span>


                    ${
                        project.year

                            ?

                            `
                                <span>
                                    ${escapeHTML(
                                        project.year
                                    )}
                                </span>
                            `

                            :

                            ""
                    }


                    <span>
                        /${escapeHTML(
                            project.slug
                        )}
                    </span>

                </div>



                ${
                    project.description

                        ?

                        `
                            <div class="project-card-description">

                                ${escapeHTML(
                                    project.description
                                )}

                            </div>
                        `

                        :

                        ""
                }



                <div
                    class="project-status ${escapeHTML(
                        status
                    )}"
                >

                    ${escapeHTML(
                        status
                    ).toUpperCase()}

                </div>


            </div>



            <div class="project-card-actions">


                <button
                    type="button"
                    class="project-action"
                    data-copy-slug="${escapeHTML(
                        project.slug
                    )}"
                >
                    COPY LINK
                </button>


                <button
                    type="button"
                    class="project-action"
                    data-edit-id="${project.id}"
                >
                    EDIT
                </button>


                <button
                    type="button"
                    class="project-action delete"
                    data-delete-id="${project.id}"
                >
                    DELETE
                </button>


            </div>


        </article>

    `;

}



/* =========================================
   COPY PROJECT LINK
========================================= */

async function copyProjectLink(
    slug,
    button
) {

    if (!slug) {
        return;
    }


    const url =
        `${window.location.origin}/pages/project.html?slug=${encodeURIComponent(
            slug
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
            "Copy project link error:",
            error
        );

    }

}



/* =========================================
   EDIT PROJECT
========================================= */

async function editProject(
    id
) {

    try {

        const response =
            await fetch(
                `${API_URL}/api/projects/admin`,
                {

                    credentials:
                        "include"

                }
            );


        const data =
            await response.json();


        if (
            response.status === 401
        ) {

            window.location.href =
                "index.html";

            return;

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not load project."
            );

        }


        const project =
            data.projects.find(
                item =>
                    Number(item.id) ===
                    Number(id)
            );


        if (
            !project
        ) {

            alert(
                "Project not found."
            );

            return;

        }


        document.getElementById(
            "project-id"
        ).value =
            project.id;


        document.getElementById(
            "title"
        ).value =
            project.title || "";


        document.getElementById(
            "slug"
        ).value =
            project.slug || "";


        slugManuallyEdited =
            true;


        document.getElementById(
            "category"
        ).value =
            project.category || "";


        document.getElementById(
            "year"
        ).value =
            project.year || "";


        document.getElementById(
            "description"
        ).value =
            project.description || "";


        document.getElementById(
            "thumbnail-url"
        ).value =
            project.thumbnail_url || "";


        document.getElementById(
            "hero-image-url"
        ).value =
            project.hero_image_url || "";


        document.getElementById(
            "trailer-url"
        ).value =
            project.trailer_url || "";


        document.getElementById(
            "featured"
        ).checked =
            Boolean(
                Number(
                    project.featured
                )
            );


        document.getElementById(
            "status"
        ).value =
            project.status ||
            "published";


        const thumbnailFile =
            document.getElementById(
                "thumbnail-file"
            );


        const heroFile =
            document.getElementById(
                "hero-image-file"
            );


        const trailerFile =
            document.getElementById(
                "trailer-file"
            );


        if (
            thumbnailFile
        ) {

            thumbnailFile.value =
                "";

        }


        if (
            heroFile
        ) {

            heroFile.value =
                "";

        }


        if (
            trailerFile
        ) {

            trailerFile.value =
                "";

        }


        showExistingMedia(
            "thumbnail-preview",
            project.thumbnail_url,
            "image"
        );


        showExistingMedia(
            "hero-preview",
            project.hero_image_url,
            isVideoURL(project.hero_image_url)
                ? "video"
                : "image"
        );


        showExistingMedia(
            "trailer-preview",
            project.trailer_url,
            "video"
        );


        formTitle.textContent =
            "EDIT PROJECT";


        formMessage.textContent =
            "";


        formMessage.className =
            "form-message";


        publishButton.textContent =
            "UPDATE PROJECT";


        if (
            projectFormSection
        ) {

            projectFormSection.classList.remove(
                "hidden"
            );


            projectFormSection.scrollIntoView({

                behavior:
                    "smooth",

                block:
                    "start"

            });

        }

    }

    catch (
        error
    ) {

        console.error(
            "Edit project error:",
            error
        );


        alert(
            error.message ||
            "Could not load project."
        );

    }

}



/* =========================================
   EXISTING MEDIA
========================================= */

function showExistingMedia(
    previewId,
    url,
    type
) {

    const preview =
        document.getElementById(
            previewId
        );


    if (
        !preview
    ) {

        return;

    }


    if (
        !url
    ) {

        preview.innerHTML =
            "";

        preview.classList.add(
            "hidden"
        );

        return;

    }


    showMediaPreview(
        preview,
        url,
        type
    );

}



/* =========================================
   DELETE PROJECT
========================================= */

async function deleteProject(
    id
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this project?"
        );


    if (
        !confirmed
    ) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/projects/${id}`,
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
            response.status === 401
        ) {

            window.location.href =
                "index.html";

            return;

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not delete project."
            );

        }


        loadProjects();

    }

    catch (
        error
    ) {

        console.error(
            "Delete project error:",
            error
        );


        alert(
            error.message ||
            "Could not delete project."
        );

    }

}



/* =========================================
   RESET FORM
========================================= */

function resetForm() {

    if (
        projectForm
    ) {

        projectForm.reset();

    }


    const mediaInputs = [

        document.getElementById(
            "thumbnail-file"
        ),

        document.getElementById(
            "hero-image-file"
        ),

        document.getElementById(
            "trailer-file"
        )

    ];


    mediaInputs.forEach(
        input => {

            if (
                input
            ) {

                input.value =
                    "";

                input.dataset.uploading =
                    "false";

                input.disabled =
                    false;

            }

        }
    );


    const projectId =
        document.getElementById(
            "project-id"
        );


    if (
        projectId
    ) {

        projectId.value =
            "";

    }


    const thumbnailURL =
        document.getElementById(
            "thumbnail-url"
        );


    const heroImageURL =
        document.getElementById(
            "hero-image-url"
        );


    const trailerURL =
        document.getElementById(
            "trailer-url"
        );


    if (
        thumbnailURL
    ) {

        thumbnailURL.value =
            "";

    }


    if (
        heroImageURL
    ) {

        heroImageURL.value =
            "";

    }


    if (
        trailerURL
    ) {

        trailerURL.value =
            "";

    }


    const previews = [

        "thumbnail-preview",

        "hero-preview",

        "trailer-preview"

    ];


    previews.forEach(
        id => {

            const preview =
                document.getElementById(
                    id
                );


            if (
                preview
            ) {

                preview.innerHTML =
                    "";

                preview.classList.add(
                    "hidden"
                );

            }

        }
    );


    const statuses = [

        "thumbnail-status",

        "hero-status",

        "trailer-status"

    ];


    statuses.forEach(
        id => {

            const status =
                document.getElementById(
                    id
                );


            if (
                status
            ) {

                status.textContent =
                    "";

                status.className =
                    "upload-status";

            }

        }
    );


    if (
        formTitle
    ) {

        formTitle.textContent =
            "ADD PROJECT";

    }


    if (
        publishButton
    ) {

        publishButton.textContent =
            "PUBLISH PROJECT";

        publishButton.disabled =
            false;

    }


    if (
        formMessage
    ) {

        formMessage.textContent =
            "";

        formMessage.className =
            "form-message";

    }


    slugManuallyEdited =
        false;

}



/* =========================================
   MEDIA URL
========================================= */

function getMediaURL(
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
        )

        ||

        url.startsWith(
            "https://"
        )
    ) {

        return url;

    }


    if (
        url.startsWith("/")
    ) {

        return `${API_URL}${url}`;

    }


    return url;

}



/* =========================================
   ESCAPE HTML
========================================= */

function escapeHTML(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value === null ||
        value === undefined

            ?

            ""

            :

            String(
                value
            );


    return div.innerHTML;

}



/* =========================================
   LOGOUT
========================================= */

if (
    logoutButton
) {

    logoutButton.addEventListener(
        "click",
        async () => {

            try {

                await fetch(
                    `${API_URL}/api/auth/logout`,
                    {

                        method:
                            "POST",

                        credentials:
                            "include"

                    }
                );

            }

            catch (
                error
            ) {

                console.error(
                    "Logout error:",
                    error
                );

            }

            finally {

                window.location.href =
                    "index.html";

            }

        }
    );

}



/* =========================================
   LOAD ADMIN NAME
========================================= */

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