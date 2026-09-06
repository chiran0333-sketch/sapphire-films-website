/*
    SAPPHIRE FILMS ENTERTAINMENT
    PROJECT DETAIL PAGE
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
   INITIALIZE
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeMobileMenu();

        loadProject();

    }
);


/* =========================================
   LOAD PROJECT
========================================= */

async function loadProject() {

    const loading =
        document.getElementById(
            "project-loading"
        );

    const content =
        document.getElementById(
            "project-content"
        );

    const errorSection =
        document.getElementById(
            "project-error"
        );


    const params =
        new URLSearchParams(
            window.location.search
        );


    const slug =
        params.get(
            "slug"
        );


    if (!slug) {

        showProjectError();

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/projects`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Projects API returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (
            !data ||
            !data.success ||
            !Array.isArray(
                data.projects
            )
        ) {

            throw new Error(
                "Invalid projects API response."
            );

        }


        const project =
            data.projects.find(
                item =>
                    String(
                        item.slug || ""
                    ).toLowerCase() ===
                    String(
                        slug
                    ).toLowerCase()
            );


        if (!project) {

            showProjectError();

            return;

        }


        renderProject(
            project,
            data.projects
        );


        if (loading) {

            loading.hidden = true;

        }


        if (content) {

            content.hidden = false;

        }

    }

    catch (error) {

        console.error(
            "Could not load project:",
            error
        );


        showProjectError();

    }

}


/* =========================================
   RENDER PROJECT
========================================= */

function renderProject(
    project,
    projects
) {

    const title =
        project.title ||
        "UNTITLED PROJECT";


    const category =
        project.category ||
        "PROJECT";


    const year =
        project.year ||
        "";


    const description =
        project.description ||
        project.synopsis ||
        project.logline ||
        "";


    const heroURL =
        getMediaURL(
            project.hero_image_url ||
            project.hero_url ||
            project.heroUrl ||
            project.thumbnail_url ||
            project.thumbnailUrl ||
            ""
        );


    const trailerURL =
        getMediaURL(
            project.trailer_url ||
            project.trailerUrl ||
            project.video_url ||
            project.videoUrl ||
            ""
        );


    document.title =
        `${title} — Sapphire Films Entertainment`;


    setText(
        "project-title",
        title
    );


    setText(
        "project-category",
        category.toUpperCase()
    );


    setText(
        "project-year",
        year
    );


    setText(
        "project-meta-category",
        category.toUpperCase()
    );


    setText(
        "project-meta-year",
        year
    );


    const featuredTag =
        document.getElementById(
            "project-featured-tag"
        );


    if (featuredTag) {

        featuredTag.hidden =
            !(
                project.featured === true ||
                Number(project.featured) === 1
            );

    }


    renderDescription(
        description
    );


    renderHero(
        heroURL,
        title
    );


    renderTrailer(
        trailerURL
    );


    renderGallery(
        project
    );


    renderProjectNumber(
        project,
        projects
    );


    renderNextProject(
        project,
        projects
    );

}


/* =========================================
   HERO
========================================= */

function renderHero(
    url,
    title
) {

    const container =
        document.getElementById(
            "project-hero-media"
        );


    if (!container) {

        return;

    }


    if (!url) {

        container.innerHTML = `

            <div class="project-no-media">

                SAPPHIRE

            </div>

        `;

        return;

    }


    const extension =
        getFileExtension(
            url
        );


    const isVideo =
        [
            "mp4",
            "webm",
            "mov"
        ].includes(
            extension
        );


    if (isVideo) {

        container.innerHTML = `

            <video
                class="project-hero-video"
                autoplay
                muted
                loop
                playsinline
            >

                <source
                    src="${escapeHTML(url)}"
                >

            </video>

        `;

    }

    else {

        container.innerHTML = `

            <img
                class="project-hero-image"
                src="${escapeHTML(url)}"
                alt="${escapeHTML(title)}"
            >

        `;

    }

}


/* =========================================
   DESCRIPTION
========================================= */

function renderDescription(
    description
) {

    const container =
        document.getElementById(
            "project-description"
        );


    if (!container) {

        return;

    }


    if (!description) {

        container.innerHTML = `

            <p>
                A cinematic project by
                Sapphire Films Entertainment.
            </p>

        `;

        return;

    }


    const paragraphs =
        String(
            description
        )
            .split(
                /\n\s*\n|\n/
            )
            .map(
                paragraph =>
                    paragraph.trim()
            )
            .filter(
                paragraph =>
                    paragraph.length > 0
            );


    container.innerHTML =
        paragraphs
            .map(
                paragraph => `

                    <p>
                        ${escapeHTML(
                            paragraph
                        )}
                    </p>

                `
            )
            .join(
                ""
            );

}


/* =========================================
   TRAILER
========================================= */

function renderTrailer(
    url
) {

    const section =
        document.getElementById(
            "project-trailer-section"
        );

    const container =
        document.getElementById(
            "project-trailer"
        );


    if (
        !section ||
        !container
    ) {

        return;

    }


    if (!url) {

        section.hidden = true;

        return;

    }


    const extension =
        getFileExtension(
            url
        );


    const isVideo =
        [
            "mp4",
            "webm",
            "mov"
        ].includes(
            extension
        );


    const youTubeID =
        getYouTubeID(
            url
        );


    if (youTubeID) {

        container.innerHTML = `

            <iframe
                src="https://www.youtube.com/embed/${escapeHTML(youTubeID)}"
                title="Project trailer"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
            ></iframe>

        `;

    }

    else if (isVideo) {

        container.innerHTML = `

            <video
                controls
                controlsList="nodownload noremoteplayback"
                disablePictureInPicture
                playsinline
                preload="metadata"
                oncontextmenu="return false"
            >

                <source
                    src="${escapeHTML(url)}"
                >

            </video>

        `;

    }

    else {

        container.innerHTML = `

            <a
                href="${escapeHTML(url)}"
                target="_blank"
                rel="noopener"
                class="project-video-link"
            >
                WATCH PROJECT →
            </a>

        `;

    }


    section.hidden = false;

}


/* =========================================
   GALLERY
========================================= */

function renderGallery(
    project
) {

    const section =
        document.getElementById(
            "project-gallery-section"
        );

    const gallery =
        document.getElementById(
            "project-gallery"
        );


    if (
        !section ||
        !gallery
    ) {

        return;

    }


    let media =
        [];


    /*
        Support several possible
        backend field names.
    */

    if (
        Array.isArray(
            project.media
        )
    ) {

        media =
            project.media;

    }

    else if (
        Array.isArray(
            project.gallery
        )
    ) {

        media =
            project.gallery;

    }

    else if (
        Array.isArray(
            project.images
        )
    ) {

        media =
            project.images;

    }


    /*
        Convert media entries into
        usable URLs.
    */

    media =
        media
            .map(
                item => {

                    if (
                        typeof item ===
                        "string"
                    ) {

                        return getMediaURL(
                            item
                        );

                    }


                    if (
                        item &&
                        typeof item ===
                        "object"
                    ) {

                        return getMediaURL(
                            item.url ||
                            item.path ||
                            item.src ||
                            item.media_url ||
                            ""
                        );

                    }


                    return "";

                }
            )
            .filter(
                Boolean
            );


    /*
        Remove hero image from gallery
        if it already exists there.
    */

    const heroURL =
        getMediaURL(
            project.hero_image_url ||
            project.hero_url ||
            project.thumbnail_url ||
            ""
        );


    media =
        media.filter(
            url =>
                url !== heroURL
        );


    if (
        media.length === 0
    ) {

        section.hidden = true;

        return;

    }


    gallery.innerHTML =
        media
            .map(
                (
                    url,
                    index
                ) => {

                    const extension =
                        getFileExtension(
                            url
                        );


                    const isVideo =
                        [
                            "mp4",
                            "webm",
                            "mov"
                        ].includes(
                            extension
                        );


                    if (isVideo) {

                        return `

                            <div
                                class="gallery-item"
                            >

                                <video
                                    controls
                                    playsinline
                                    preload="metadata"
                                >

                                    <source
                                        src="${escapeHTML(url)}"
                                    >

                                </video>

                            </div>

                        `;

                    }


                    return `

                        <div
                            class="gallery-item"
                        >

                            <img
                                src="${escapeHTML(url)}"
                                alt="Project image ${
                                    index + 1
                                }"
                                loading="lazy"
                            >

                        </div>

                    `;

                }
            )
            .join(
                ""
            );


    section.hidden = false;

}


/* =========================================
   PROJECT NUMBER
========================================= */

function renderProjectNumber(
    project,
    projects
) {

    const element =
        document.getElementById(
            "project-number"
        );


    if (!element) {

        return;

    }


    const index =
        projects.findIndex(
            item =>
                item.slug ===
                project.slug
        );


    element.textContent =
        String(
            index >= 0
                ? index + 1
                : 1
        ).padStart(
            2,
            "0"
        );

}


/* =========================================
   NEXT PROJECT
========================================= */

function renderNextProject(
    project,
    projects
) {

    const link =
        document.getElementById(
            "next-project-link"
        );

    const title =
        document.getElementById(
            "next-project-title"
        );


    if (
        !link ||
        !title
    ) {

        return;

    }


    const currentIndex =
        projects.findIndex(
            item =>
                item.slug ===
                project.slug
        );


    if (
        currentIndex === -1 ||
        projects.length <= 1
    ) {

        link.href =
            "../index.html";

        title.textContent =
            "VIEW ALL WORK";

        return;

    }


    const nextIndex =
        (
            currentIndex + 1
        ) %
        projects.length;


    const nextProject =
        projects[
            nextIndex
        ];


    title.textContent =
        nextProject.title ||
        "NEXT PROJECT";


    link.href =
        `project.html?slug=${encodeURIComponent(
            nextProject.slug
        )}`;

}


/* =========================================
   MOBILE MENU
========================================= */

function initializeMobileMenu() {

    const menuButton =
        document.querySelector(
            ".menu-button"
        );


    const mobileMenu =
        document.querySelector(
            ".mobile-menu"
        );


    if (
        !menuButton ||
        !mobileMenu
    ) {

        return;

    }


    menuButton.addEventListener(
        "click",
        () => {

            const isOpen =
                document.body.classList.contains(
                    "mobile-menu-open"
                );


            if (isOpen) {

                closeMobileMenu();

            }

            else {

                openMobileMenu();

            }

        }
    );


    mobileMenu
        .querySelectorAll(
            "a"
        )
        .forEach(
            link => {

                link.addEventListener(
                    "click",
                    () => {

                        closeMobileMenu();

                    }
                );

            }
        );


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key ===
                "Escape"
            ) {

                closeMobileMenu();

            }

        }
    );

}


function openMobileMenu() {

    document.body.classList.add(
        "mobile-menu-open"
    );


    document.body.style.overflow =
        "hidden";


    const button =
        document.querySelector(
            ".menu-button"
        );


    if (button) {

        button.setAttribute(
            "aria-expanded",
            "true"
        );

        button.setAttribute(
            "aria-label",
            "Close navigation menu"
        );

    }

}


function closeMobileMenu() {

    document.body.classList.remove(
        "mobile-menu-open"
    );


    document.body.style.overflow =
        "";


    const button =
        document.querySelector(
            ".menu-button"
        );


    if (button) {

        button.setAttribute(
            "aria-expanded",
            "false"
        );

        button.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }

}


/* =========================================
   MEDIA URL
========================================= */

function getMediaURL(
    url
) {

    if (
        !url ||
        typeof url !== "string"
    ) {

        return "";

    }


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


    if (
        url.startsWith(
            "/"
        )
    ) {

        return `${API_URL}${url}`;

    }


    return url;

}


/* =========================================
   FILE EXTENSION
========================================= */

function getFileExtension(
    url
) {

    return String(
        url
    )
        .split(
            "?"
        )[0]
        .split(
            "#"
        )[0]
        .split(
            "."
        )
        .pop()
        .toLowerCase();

}


/* =========================================
   YOUTUBE ID
========================================= */

function getYouTubeID(
    url
) {

    if (!url) {
        return "";
    }


    const match =
        String(url).match(
            /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/
        );


    return match
        ? match[1]
        : "";

}


/* =========================================
   TEXT
========================================= */

function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.textContent =
            value || "";

    }

}


/* =========================================
   ERROR
========================================= */

function showProjectError() {

    const loading =
        document.getElementById(
            "project-loading"
        );

    const content =
        document.getElementById(
            "project-content"
        );

    const errorSection =
        document.getElementById(
            "project-error"
        );


    if (loading) {

        loading.hidden = true;

    }


    if (content) {

        content.hidden = true;

    }


    if (errorSection) {

        errorSection.hidden = false;

    }

}


/* =========================================
   ESCAPE HTML
========================================= */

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