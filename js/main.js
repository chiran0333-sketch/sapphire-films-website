/*
    SAPPHIRE FILMS ENTERTAINMENT
    MAIN WEBSITE SCRIPT

    Handles:

    - Homepage News
    - Homepage Hero Media
    - Commercial Hero Media reuse
    - Project Media URLs
    - Mobile Navigation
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

        loadSiteContent();

        loadContactInfoGlobal();

        loadHomepageNews();

        loadHomepageTeam();

        loadHomepageHeroMedia();

        loadHomeReelMedia();

        loadCommercialVisionMedia();

        loadAboutContactMedia();

        loadContactMaverick();

        initializeAboutContactSplit();

        initializeCurrentMobileMenu();

        initializeMobileMenu();

        initializeHomepageScroll();

    }
);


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
        url.startsWith("http://") ||
        url.startsWith("https://") ||
        url.startsWith("data:") ||
        url.startsWith("blob:")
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
   SITE CONTENT
========================================================= */

function applyDynamicField(id, field) {

    if (!field || !field.text) {
        return;
    }


    const element =
        document.getElementById(id);


    if (!element) {
        return;
    }


    const lines =
        String(field.text)
            .split("\n")
            .map(line => line.trim())
            .filter(line => line.length > 0);


    if (!lines.length) {
        return;
    }


    if (element.tagName === "P") {
        element.innerHTML =
            lines
                .map(line => escapeHTML(line))
                .join("<br>\n");
    } else {
        element.innerHTML =
            lines
                .map(line => `<span>${escapeHTML(line)}</span>`)
                .join("");
    }


    if (field.fontSize) {
        element.style.fontSize = field.fontSize;
    }


    if (field.alignment) {
        element.style.textAlign = field.alignment;
    }

}


async function loadSiteContent() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/content`
            );


        if (!response.ok) {
            return;
        }


        const data =
            await response.json();


        if (!data || !data.success || !data.content) {
            return;
        }


        const content =
            data.content;


        const fieldMap = {
            "home-heading": content.home,
            "home-reel-kicker": content.home_reel_kicker,
            "home-reel-heading": content.home_reel_heading,
            "home-cta-kicker": content.home_cta_kicker,
            "home-cta-heading": content.home_cta_heading,
            "home-team-kicker": content.home_team_kicker,
            "team-heading": content.team,
            "home-news-kicker": content.home_news_kicker,
            "home-news-heading": content.home_news_heading,
            "about-heading": content.about,
            "about-lead": content.about_lead,
            "about-p1": content.about_p1,
            "about-p2": content.about_p2,
            "about-cta-heading": content.about_cta_heading,
            "contact-heading": content.contact
        };


        Object.keys(fieldMap).forEach(id => {

            applyDynamicField(
                id,
                fieldMap[id]
            );

        });

    }

    catch (error) {

        console.log(
            "Could not load site content."
        );
    }

}


/* =========================================================
   CONTACT INFO GLOBAL
========================================================= */

async function loadContactInfoGlobal() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/contact`,
                { cache: "no-store" }
            );

        if (!response.ok) {
            return;
        }

        const data =
            await response.json();

        if (!data || !data.success || !data.contact) {
            return;
        }

        const {
            general_email,
            films_email,
            location,
            short_location
        } = data.contact;

        if (general_email) {
            document.querySelectorAll(
                '[data-contact="general_email"], #contact-general-email'
            ).forEach(el => {
                el.textContent = general_email;
                if (el.tagName === "A") {
                    el.href = "mailto:" + general_email;
                }
            });
        }

        if (films_email) {
            document.querySelectorAll(
                '[data-contact="films_email"], #contact-films-email'
            ).forEach(el => {
                el.textContent = films_email;
                if (el.tagName === "A") {
                    el.href = "mailto:" + films_email;
                }
            });

            document.querySelectorAll(
                '[data-contact="cta_email"], #contact-cta-email'
            ).forEach(el => {
                if (el.tagName === "A") {
                    el.href = "mailto:" + films_email;
                }
            });
        }

        if (location) {
            document.querySelectorAll(
                '[data-contact="location"], #contact-location-text'
            ).forEach(el => {
                const lines =
                    location.split("\n").map(l => l.trim()).filter(Boolean);
                if (lines.length > 1) {
                    el.innerHTML =
                        lines.map(line => escapeHTML(line)).join("<br>\n");
                } else {
                    el.textContent = location;
                }
            });
        }

        const resolvedShortLocation =
            short_location || (location ? location.split(",")[0].trim() : "");

        if (resolvedShortLocation) {
            document.querySelectorAll(
                '[data-contact="short_location"], [data-site-location], #contact-hero-location'
            ).forEach(el => {
                el.textContent = resolvedShortLocation;
            });
        }

    }

    catch (error) {
        // Fallback gracefully
    }

}


/* =========================================================
   HOMEPAGE NEWS
========================================================= */

async function loadHomepageNews() {

    const newsContainer =
        document.getElementById(
            "homepage-news"
        );


    if (
        !newsContainer
    ) {

        return;

    }


    try {

        newsContainer.innerHTML = `

            <div class="home-news-empty">
                LOADING NEWS...
            </div>

        `;


        const response =
            await fetch(
                `${API_URL}/api/news`,
                {

                    method:
                        "GET",

                    cache:
                        "no-store"

                }
            );


        if (
            !response.ok
        ) {

            throw new Error(
                `News API returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (
            !data ||
            !data.success ||
            !Array.isArray(
                data.news
            )
        ) {

            throw new Error(
                "Invalid news API response."
            );

        }


        const news =
            data.news
                .slice(
                    0,
                    3
                );


        if (
            news.length === 0
        ) {

            newsContainer.innerHTML = `

                <div class="home-news-empty">

                    NO NEWS PUBLISHED YET.

                </div>

            `;

            return;

        }


        newsContainer.innerHTML =
            news
                .map(
                    (
                        item,
                        index
                    ) => {

                        return createHomepageNewsCard(
                            item,
                            index
                        );

                    }
                )
                .join("");


    }

    catch (
        error
    ) {

        console.error(
            "Homepage news loading error:",
            error
        );


        newsContainer.innerHTML = `

            <div class="home-news-empty">

                UNABLE TO LOAD NEWS.

            </div>

        `;

    }

}


/* =========================================================
   CREATE NEWS CARD
========================================================= */

function createHomepageNewsCard(
    item,
    index
) {

    const title =
        item.title ||
        "UNTITLED NEWS";


    const description =
        item.description ||
        "";


    const imageURL =
        getMediaURL(
            item.image_url
        );


    const date =
        formatNewsDate(
            item.created_at
        );


    /*
        News can use an external URL.

        If none exists, use the public
        news detail route.
    */

    const externalURL =
        item.external_url
            ? item.external_url
            : `pages/news.html?id=${encodeURIComponent(
                item.id
            )}`;


    const image =
        imageURL

            ?

            `
                <img
                    src="${escapeHTML(
                        imageURL
                    )}"
                    alt="${escapeHTML(
                        title
                    )}"
                    loading="${
                        index === 0
                            ? "eager"
                            : "lazy"
                    }"
                >
            `

            :

            `
                <div class="home-news-no-image">
                    SAPPHIRE
                </div>
            `;


    const cleanDescription =
        truncateText(
            description,
            140
        );


    return `

        <a
            href="${escapeHTML(
                externalURL
            )}"
            class="home-news-card"
            ${
                item.external_url
                    ? 'target="_blank" rel="noopener noreferrer"'
                    : ""
            }
        >

            <div class="home-news-image">

                ${image}

            </div>


            <div class="home-news-info">


                ${
                    date

                        ?

                        `
                            <div class="home-news-date">

                                ${escapeHTML(
                                    date
                                )}

                            </div>
                        `

                        :

                        ""

                }


                <h3 class="home-news-title">

                    ${escapeHTML(
                        title
                    )}

                </h3>


                ${
                    cleanDescription

                        ?

                        `
                            <p class="home-news-description">

                                ${escapeHTML(
                                    cleanDescription
                                )}

                            </p>
                        `

                        :

                        ""

                }


                <div class="home-news-view">

                    READ MORE →

                </div>


            </div>

        </a>

    `;

}


/* =========================================================
   NEWS DATE
========================================================= */

function formatNewsDate(
    value
) {

    if (
        !value
    ) {

        return "";

    }


    const date =
        new Date(
            value
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "";

    }


    return date
        .toLocaleDateString(
            "en-IN",
            {

                day:
                    "2-digit",

                month:
                    "short",

                year:
                    "numeric"

            }
        )
        .toUpperCase();

}


/* =========================================================
   TRUNCATE TEXT
========================================================= */

function truncateText(
    value,
    length
) {

    const text =
        String(
            value ||
            ""
        )
        .trim();


    if (
        text.length <= length
    ) {

        return text;

    }


    return (
        text
            .slice(
                0,
                length
            )
            .trimEnd()
        +
        "..."
    );

}


/* =========================================================
   HOMEPAGE TEAM — MAVERICK UNIT
========================================================= */

async function loadHomepageTeam() {

    const teamContainer =
        document.getElementById(
            "homepage-team"
        );


    if (
        !teamContainer
    ) {

        return;

    }


    try {

        teamContainer.innerHTML = `

            <div class="home-team-empty">
                LOADING TEAM...
            </div>

        `;


        const response =
            await fetch(
                `${API_URL}/api/team`,
                {

                    method:
                        "GET",

                    cache:
                        "no-store"

                }
            );


        if (
            !response.ok
        ) {

            throw new Error(
                `Team API returned ${response.status}`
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
                "Invalid team API response."
            );

        }


        const members =
            data.members;


        if (
            members.length === 0
        ) {

            teamContainer.innerHTML = `

                <div class="home-team-empty">

                    TEAM COMING SOON.

                </div>

            `;

            return;

        }


        teamContainer.innerHTML =
            members
                .map(
                    (
                        member,
                        index
                    ) => {

                        return createHomepageTeamCard(
                            member,
                            index
                        );

                    }
                )
                .join("");


    }

    catch (
        error
    ) {

        console.error(
            "Homepage team loading error:",
            error
        );


        teamContainer.innerHTML = `

            <div class="home-team-empty">

                UNABLE TO LOAD TEAM.

            </div>

        `;

    }

}


/* =========================================================
   CREATE TEAM CARD
========================================================= */

function createHomepageTeamCard(
    member,
    index
) {

    const name =
        member.name ||
        "UNTITLED";


    const role =
        member.role ||
        "";


    const bio =
        member.bio ||
        "";


    const imageURL =
        getMediaURL(
            member.image_url
        );


    const image =
        imageURL

            ?

            `
                <img
                    src="${escapeHTML(
                        imageURL
                    )}"
                    alt="${escapeHTML(
                        name
                    )}"
                    loading="${
                        index === 0
                            ? "eager"
                            : "lazy"
                    }"
                >
            `

            :

            `
                <div class="home-team-no-image">
                    SAPPHIRE
                </div>
            `;


    const cleanBio =
        truncateText(
            bio,
            120
        );


    return `

        <div class="home-team-card">

            <div class="home-team-image">

                ${image}

            </div>


            <div class="home-team-info">

                <h3 class="home-team-name">

                    ${escapeHTML(
                        name
                    )}

                </h3>


                ${
                    role

                        ?

                        `
                            <div class="home-team-role">

                                ${escapeHTML(
                                    role
                                )}

                            </div>
                        `

                        :

                        ""

                }


                ${
                    cleanBio

                        ?

                        `
                            <p class="home-team-bio">

                                ${escapeHTML(
                                    cleanBio
                                )}

                            </p>
                        `

                        :

                        ""

                }

            </div>

        </div>

    `;

}


/* =========================================================
   CONTACT PAGE — MAVERICK UNIT
========================================================= */

async function loadContactMaverick() {

    const container =
        document.getElementById(
            "contact-maverick-members"
        );


    if (!container) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/team`
            );


        if (!response.ok) {

            throw new Error(
                `Team API returned HTTP ${response.status}.`
            );
        }


        const data =
            await response.json();


        const members =
            Array.isArray(data.members)
                ? data.members
                : [];


        if (!members.length) {

            container.innerHTML = `
                <div class="contact-maverick-empty">
                    NO TEAM MEMBERS YET.
                </div>
            `;

            return;
        }


        container.innerHTML =
            members
                .map(
                    (member, index) =>
                        createContactMaverickCard(
                            member,
                            index
                        )
                )
                .join("");

    }

    catch (error) {

        console.error(
            "Could not load Maverick Unit:",
            error
        );


        container.innerHTML = `
            <div class="contact-maverick-error">
                COULD NOT LOAD THE TEAM.
            </div>
        `;

    }

}


function createContactMaverickCard(
    member,
    index
) {

    const name =
        member.name ||
        "UNNAMED";

    const role =
        member.role ||
        "";

    const bio =
        member.bio ||
        "";

    const imageURL =
        getMediaURL(
            member.image_url ||
            ""
        );

    const number =
        String(index + 1).padStart(2, "0");


    const image =
        imageURL

            ?

            `
                <img
                    src="${escapeHTML(imageURL)}"
                    alt="${escapeHTML(name)}"
                    loading="lazy"
                >
            `

            :

            `
                <div class="contact-maverick-member-no-image">
                    SAPPHIRE
                </div>
            `;


    return `

        <article class="contact-maverick-member">

            <div class="contact-maverick-member-image">

                ${image}

                <span class="contact-maverick-member-index">
                    ${number}
                </span>

            </div>


            <div class="contact-maverick-member-info">

                <h3 class="contact-maverick-member-name">
                    ${escapeHTML(name)}
                </h3>

                ${
                    role

                        ?

                        `
                            <span class="contact-maverick-member-role">
                                ${escapeHTML(role)}
                            </span>
                        `

                        :

                        ""
                }

                ${
                    bio

                        ?

                        `
                            <p class="contact-maverick-member-bio">
                                ${escapeHTML(bio)}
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
   SITE MEDIA
========================================================= */

let siteMediaFetchPromise = null;

async function loadSiteMedia() {

    if (siteMediaFetchPromise) {
        return siteMediaFetchPromise;
    }

    siteMediaFetchPromise = (async () => {
        const response =
            await fetch(
                `${API_URL}/api/uploads/site`,
                {

                    method:
                        "GET",

                    cache:
                        "no-store"

                }
            );


        if (
            !response.ok
        ) {

            throw new Error(
                `Site media API returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (
            !data ||
            !data.success ||
            !Array.isArray(
                data.media
            )
        ) {

            throw new Error(
                "Invalid site media response."
            );

        }


        return data.media;
    })();

    return siteMediaFetchPromise;

}


/* =========================================================
   HOMEPAGE HERO MEDIA
========================================================= */

async function loadHomepageHeroMedia() {

    const container =
        document.getElementById(
            "home-hero-media"
        );


    if (
        !container
    ) {

        return;

    }


    try {

        const media =
            await loadSiteMedia();


        const item =
            media.find(
                mediaItem =>
                    mediaItem.slot ===
                    "homepage_hero"
            );


        if (
            !item ||
            !item.url
        ) {

            /*
                No homepage hero media.

                Leave the dark background.
            */

            if (
                container.children.length === 0
            ) {

                container.innerHTML =
                    "";

            }

            return;

        }


        const mediaURL =
            getMediaURL(
                item.url
            );


        const mediaType =
            String(
                item.media_type ||
                ""
            )
            .toLowerCase();


        if (
            mediaType ===
            "video"
        ) {

            const video =
                document.createElement(
                    "video"
                );


            video.src =
                mediaURL;


            video.autoplay =
                true;


            video.muted =
                true;


            video.loop =
                true;


            video.playsInline =
                true;


            video.preload =
                "auto";


            video.setAttribute(
                "aria-hidden",
                "true"
            );


            container.innerHTML =
                "";


            container.appendChild(
                video
            );


            video.play().catch(
                () => {}
            );


            return;

        }


        const image =
            document.createElement(
                "img"
            );


        image.src =
            mediaURL;


        image.alt =
            "";


        image.decoding =
            "async";


        container.innerHTML =
            "";


        container.appendChild(
            image
        );

    }

    catch (
        error
    ) {

        if (
            container.children.length === 0
        ) {

            console.error(
                "Homepage hero media error:",
                error
            );

        }


        if (
            container.children.length === 0
        ) {

            container.innerHTML =
                "";

        }

    }

}


/* =========================================================
   HOME REEL MEDIA
   ("CINEMATIC EXECUTION" section)
========================================================= */

async function loadHomeReelMedia() {

    const container =
        document.getElementById(
            "home-reel-media"
        );


    if (
        !container
    ) {

        return;

    }


    try {

        const media =
            await loadSiteMedia();


        const item =
            media.find(
                mediaItem =>
                    mediaItem.slot ===
                    "home_reel"
            );


        if (
            !item ||
            !item.url
        ) {

            /*
                No media set for this slot.
                Restore default sapphire-logo.mp4 video if custom media was previously present.
            */
            if (!container.querySelector("source[src*='sapphire-logo.mp4']")) {
                container.innerHTML = `
                    <video
                        autoplay
                        muted
                        loop
                        playsinline
                        preload="metadata"
                    >
                        <source
                            src="assets/videos/sapphire-logo.mp4"
                            type="video/mp4"
                        >
                    </video>
                `;
            }

            return;

        }


        const mediaURL =
            getMediaURL(
                item.url
            );


        const mediaType =
            String(
                item.media_type ||
                ""
            )
            .toLowerCase();


        if (
            mediaType ===
            "video"
        ) {

            const video =
                document.createElement(
                    "video"
                );


            video.src =
                mediaURL;


            video.autoplay =
                true;


            video.muted =
                true;

            video.defaultMuted =
                true;

            video.loop =
                true;


            video.playsInline =
                true;


            video.preload =
                "auto";


            video.setAttribute(
                "aria-hidden",
                "true"
            );

            video.setAttribute("muted", "");
            video.setAttribute("playsinline", "");
            video.setAttribute("autoplay", "");
            video.setAttribute("loop", "");


            container.innerHTML =
                "";


            container.appendChild(
                video
            );


            video.play().catch(
                () => {}
            );


            return;

        }


        const image =
            document.createElement(
                "img"
            );


        image.src =
            mediaURL;


        image.alt =
            "";


        image.decoding =
            "async";


        container.innerHTML =
            "";


        container.appendChild(
            image
        );

    }

    catch (
        error
    ) {

        console.error(
            "Home reel media error:",
            error
        );

    }

}


/* =========================================================
   COMMERCIAL VISION MEDIA
========================================================= */

/*
    Uses a dedicated media slot for the
    homepage's "COMMERCIAL PRODUCTION"
    section:

        home_cta

    controlled from:

        ADMIN
        →
        MEDIA
        →
        HOMEPAGE — COMMERCIAL PRODUCTION
*/

async function loadCommercialVisionMedia() {

    const container =
        document.getElementById(
            "brand-vision-media"
        );


    if (
        !container
    ) {

        return;

    }


    try {

        const media =
            await loadSiteMedia();


        const item =
            media.find(
                mediaItem =>
                    mediaItem.slot ===
                    "home_cta"
            );


        if (
            !item ||
            !item.url
        ) {

            container.innerHTML =
                "";

            return;

        }


        const mediaURL =
            getMediaURL(
                item.url
            );


        const mediaType =
            String(
                item.media_type ||
                ""
            )
            .toLowerCase();


        if (
            mediaType ===
            "video"
        ) {

            const video =
                document.createElement(
                    "video"
                );


            video.src =
                mediaURL;


            video.autoplay =
                true;


            video.muted =
                true;


            video.loop =
                true;


            video.playsInline =
                true;


            video.preload =
                "auto";


            video.setAttribute(
                "aria-hidden",
                "true"
            );


            container.innerHTML =
                "";


            container.appendChild(
                video
            );


            video.play().catch(
                () => {}
            );


            return;

        }


        const image =
            document.createElement(
                "img"
            );


        image.src =
            mediaURL;


        image.alt =
            "";


        image.decoding =
            "async";


        container.innerHTML =
            "";


        container.appendChild(
            image
        );

    }

    catch (
        error
    ) {

        console.error(
            "Commercial vision media error:",
            error
        );


        container.innerHTML =
            "";

    }

}


/* =========================================================
   ABOUT / CONTACT MEDIA
========================================================= */

/*
    Uses a dedicated media slot for the
    homepage's combined About + Contact
    section:

        home_about_contact

    controlled from:

        ADMIN
        →
        MEDIA
        →
        HOMEPAGE — ABOUT / CONTACT
*/

async function loadAboutContactMedia() {

    const container =
        document.getElementById(
            "about-contact-media"
        );


    if (
        !container
    ) {

        return;

    }


    try {

        const media =
            await loadSiteMedia();


        const item =
            media.find(
                mediaItem =>
                    mediaItem.slot ===
                    "home_about_contact"
            );


        if (
            !item ||
            !item.url
        ) {

            container.innerHTML =
                "";

            return;

        }


        const mediaURL =
            getMediaURL(
                item.url
            );


        const mediaType =
            String(
                item.media_type ||
                ""
            )
            .toLowerCase();


        if (
            mediaType ===
            "video"
        ) {

            const video =
                document.createElement(
                    "video"
                );


            video.src =
                mediaURL;


            video.autoplay =
                true;


            video.muted =
                true;


            video.loop =
                true;


            video.playsInline =
                true;


            video.preload =
                "auto";


            video.setAttribute(
                "aria-hidden",
                "true"
            );


            container.innerHTML =
                "";


            container.appendChild(
                video
            );


            video.play().catch(
                () => {}
            );


            return;

        }


        const image =
            document.createElement(
                "img"
            );


        image.src =
            mediaURL;


        image.alt =
            "";


        image.decoding =
            "async";


        container.innerHTML =
            "";


        container.appendChild(
            image
        );

    }

    catch (
        error
    ) {

        console.error(
            "About/contact media error:",
            error
        );


        container.innerHTML =
            "";

    }

}


/* =========================================================
   ABOUT / CONTACT HOVER SPLIT
========================================================= */

function initializeAboutContactSplit() {

    const grid =
        document.querySelector(
            ".about-contact-grid"
        );


    if (
        !grid
    ) {

        return;

    }


    const panels =
        grid.querySelectorAll(
            ".about-contact-panel"
        );


    const activate =
        activePanel => {

            grid.classList.add(
                "has-active-panel"
            );

            panels.forEach(
                panel => {

                    panel.classList.toggle(
                        "is-active",
                        panel === activePanel
                    );

                }
            );

        };


    const deactivate =
        () => {

            grid.classList.remove(
                "has-active-panel"
            );

            panels.forEach(
                panel => {

                    panel.classList.remove(
                        "is-active"
                    );

                }
            );

        };


    panels.forEach(
        panel => {

            panel.addEventListener(
                "mouseenter",
                () => activate(
                    panel
                )
            );


            panel.addEventListener(
                "focus",
                () => activate(
                    panel
                )
            );


            panel.addEventListener(
                "mouseleave",
                deactivate
            );


            panel.addEventListener(
                "blur",
                deactivate
            );

        }
    );

}


/* =========================================================
   MOBILE NAVIGATION
========================================================= */

function initializeCurrentMobileMenu() {

    const mainNav =
        document.querySelector(
            ".home-nav"
        );


    if (
        !mainNav
    ) {

        return;

    }


    /*
        Desktop navigation remains
        untouched.

        Only create the mobile menu
        when required.
    */

    if (
        document.querySelector(
            ".mobile-menu-button"
        )
    ) {

        return;

    }


    const button =
        document.createElement(
            "button"
        );


    button.className =
        "mobile-menu-button";


    button.type =
        "button";


    button.setAttribute(
        "aria-label",
        "Open navigation menu"
    );


    button.innerHTML = `
        <span></span>
        <span></span>
    `;


    document.body.appendChild(
        button
    );


    const menu =
        document.createElement(
            "div"
        );


    menu.className =
        "mobile-home-menu";


    menu.innerHTML = `

        <div class="mobile-home-menu-inner">

            <div class="mobile-home-menu-label">
                SAPPHIRE FILMS ENTERTAINMENT / NAVIGATION
            </div>

            <nav class="mobile-home-menu-links">

                <a href="index.html">
                    HOME
                </a>

                <a href="pages/news.html">
                    NEWS
                </a>

                <a href="#team">
                    TEAM
                </a>

                <a href="pages/films.html">
                    FILMS
                </a>

                <a href="pages/commercials.html">
                    COMMERCIALS
                </a>

                <a href="pages/about.html">
                    ABOUT
                </a>

                <a href="pages/contact.html">
                    CONTACT
                </a>

            </nav>

            <div class="mobile-home-menu-footer">

                <span>
                    SAPPHIRE FILMS ENTERTAINMENT
                </span>

                <span>
                    BENGALURU · INDIA
                </span>

            </div>

        </div>

    `;


    document.body.appendChild(
        menu
    );


    injectMobileMenuStyles();


    button.addEventListener(
        "click",
        () => {

            const open =
                document.body.classList.contains(
                    "mobile-home-menu-open"
                );


            if (
                open
            ) {

                closeCurrentMobileMenu();

            }

            else {

                openMobileMenu();

            }

        }
    );


    menu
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


/* =========================================================
   OPEN MOBILE MENU
========================================================= */

function openMobileMenu() {

    document.body.classList.add(
        "mobile-home-menu-open"
    );


    const button =
        document.querySelector(
            ".mobile-menu-button"
        );


    if (
        button
    ) {

        button.setAttribute(
            "aria-expanded",
            "true"
        );

    }

}


/* =========================================================
   CLOSE MOBILE MENU
========================================================= */

function closeMobileMenu() {

    document.body.classList.remove(
        "mobile-home-menu-open"
    );


    const button =
        document.querySelector(
            ".mobile-menu-button"
        );


    if (
        button
    ) {

        button.setAttribute(
            "aria-expanded",
            "false"
        );

    }

}


/* =========================================================
   MOBILE MENU STYLES
========================================================= */

function injectMobileMenuStyles() {

    if (
        document.getElementById(
            "sapphire-mobile-home-styles"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "sapphire-mobile-home-styles";


    style.textContent = `

        .mobile-menu-button {

            display: none;

            position: fixed;

            top: 20px;

            right: 20px;

            z-index: 1001;

            width: 40px;

            height: 40px;

            padding: 10px;

            border: 1px solid rgba(255,255,255,.18);

            background: rgba(0,0,0,.45);

            backdrop-filter: blur(10px);

            cursor: pointer;

        }


        .mobile-menu-button span {

            display: block;

            width: 100%;

            height: 1px;

            margin: 5px 0;

            background: #ffffff;

        }


        .mobile-home-menu {

            position: fixed;

            inset: 0;

            z-index: 1000;

            background: #050505;

            opacity: 0;

            visibility: hidden;

            pointer-events: none;

            transition:
                opacity .35s ease,
                visibility .35s ease;

        }


        .mobile-home-menu-inner {

            min-height: 100%;

            padding: 110px 25px 30px;

            display: flex;

            flex-direction: column;

            justify-content: space-between;

        }


        .mobile-home-menu-label {

            font-size: 8px;

            letter-spacing: 2px;

            opacity: .35;

        }


        .mobile-home-menu-links {

            display: flex;

            flex-direction: column;

            gap: 12px;

        }


        .mobile-home-menu-links a {

            color: #ffffff;

            text-decoration: none;

            font-size: clamp(45px, 13vw, 80px);

            line-height: .85;

            letter-spacing: -3px;

            font-weight: 300;

        }


        .mobile-home-menu-footer {

            display: flex;

            justify-content: space-between;

            gap: 20px;

            font-size: 7px;

            letter-spacing: 1.5px;

            opacity: .35;

        }


        .mobile-home-menu-open
        .mobile-home-menu {

            opacity: 1;

            visibility: visible;

            pointer-events: auto;

        }


        @media (
            max-width: 767px
        ) {

            .mobile-menu-button {

                display: block;

            }


            .home-nav {

                display: none !important;

            }

        }

    `;


    document.head.appendChild(
        style
    );

}


/* =========================================================
   HOMEPAGE SCROLL EXPERIENCE
========================================================= */

function initializeHomepageScroll() {

    const hero =
        document.querySelector(
            ".hero"
        );

    const heroMedia =
        document.querySelector(
            ".hero-background video, .hero-background img"
        );

    const heroTitleLines =
        document.querySelectorAll(
            ".hero-title span"
        );

    const heroLabel =
        document.querySelector(
            ".hero-label"
        );

    const heroBottom =
        document.querySelector(
            ".hero-bottom"
        );

    const parallaxImages =
        document.querySelectorAll(
            ".home-project-image img"
        );


    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        document
            .querySelectorAll(
                ".reveal-on-scroll"
            )
            .forEach(
                element => {

                    element.classList.add(
                        "is-visible"
                    );

                }
            );

        return;

    }


    const revealObserver =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        if (
                            entry.isIntersecting
                        ) {

                            entry.target.classList.add(
                                "is-visible"
                            );

                        }

                    }
                );

            },
            {

                threshold:
                    0.18,

                rootMargin:
                    "0px 0px -8% 0px"

            }
        );


    document
        .querySelectorAll(
            ".reveal-on-scroll"
        )
        .forEach(
            element => {

                revealObserver.observe(
                    element
                );

            }
        );


    let ticking =
        false;


    const clamp =
        (
            value,
            min,
            max
        ) => Math.min(
            Math.max(
                value,
                min
            ),
            max
        );


    const updateScroll =
        () => {

            ticking =
                false;

            const viewportHeight =
                window.innerHeight ||
                1;


            if (
                hero
            ) {

                const heroRect =
                    hero.getBoundingClientRect();

                const heroProgress =
                    clamp(
                        -heroRect.top /
                        viewportHeight,
                        0,
                        1
                    );


                if (
                    heroMedia
                ) {

                    heroMedia.style.transform =
                        `scale(${1.08 + heroProgress * 0.12}) translateY(${heroProgress * 8}vh)`;

                }


                heroTitleLines.forEach(
                    (
                        line,
                        index
                    ) => {

                        const direction =
                            index === 0
                                ? -1
                                : 1;

                        line.style.transform =
                            `translate3d(${direction * heroProgress * 8}vw, ${heroProgress * -8}vh, 0)`;

                        line.style.opacity =
                            String(
                                1 - heroProgress * 0.55
                            );

                    }
                );


                if (
                    heroLabel
                ) {

                    heroLabel.style.transform =
                        `translateY(${heroProgress * -40}px)`;

                    heroLabel.style.opacity =
                        String(
                            0.85 - heroProgress * 0.55
                        );

                }


                if (
                    heroBottom
                ) {

                    heroBottom.style.transform =
                        `translateY(${heroProgress * 48}px)`;

                    heroBottom.style.opacity =
                        String(
                            1 - heroProgress * 0.7
                        );

                }

            }


            parallaxImages.forEach(
                image => {

                    const rect =
                        image
                            .parentElement
                            .getBoundingClientRect();

                    const progress =
                        clamp(
                            (
                                viewportHeight -
                                rect.top
                            ) /
                            (
                                viewportHeight +
                                rect.height
                            ),
                            0,
                            1
                        );

                    const shift =
                        -14 + progress * 14;

                    image.style.setProperty(
                        "--media-shift",
                        `${shift}%`
                    );

                }
            );

        };


    const requestUpdate =
        () => {

            if (
                ticking
            ) {

                return;

            }

            ticking =
                true;

            window.requestAnimationFrame(
                updateScroll
            );

        };


    updateScroll();

    window.addEventListener(
        "scroll",
        requestUpdate,
        {
            passive:
                true
        }
    );

    window.addEventListener(
        "resize",
        requestUpdate
    );

}


/* =========================================================
   CURRENT MOBILE NAVIGATION
========================================================= */

function initializeMobileMenu() {

    const mainNav =
        document.querySelector(
            ".main-nav"
        );

    const button =
        document.querySelector(
            ".menu-button"
        );


    if (
        !mainNav ||
        !button
    ) {

        return;

    }


    if (
        document.querySelector(
            ".mobile-menu-panel"
        )
    ) {

        return;

    }


    const menu =
        document.createElement(
            "div"
        );


    menu.className =
        "mobile-menu-panel";


    /*
        Build the link list straight from the
        page's own .main-nav, so the mobile menu
        can never drift out of sync with the
        desktop navigation again.
    */

    const linksMarkup =
        Array
            .from(
                mainNav.querySelectorAll("a")
            )
            .map(
                (link, index) => `
                    <a
                        class="mobile-menu-link${
                            link.classList.contains("active")
                                ? " active"
                                : ""
                        }"
                        style="--menu-index: ${index}"
                        href="${link.getAttribute("href")}"
                    >${link.textContent.trim()}</a>
                `
            )
            .join("");


    menu.innerHTML = `
        <div class="mobile-menu-background"></div>
        <div class="mobile-menu-content">
            <div class="mobile-menu-label">
                SAPPHIRE FILMS ENTERTAINMENT / NAVIGATION
            </div>
            <nav class="mobile-menu-links">
                ${linksMarkup}
            </nav>
            <div class="mobile-menu-footer">
                <span>SAPPHIRE FILMS ENTERTAINMENT</span>
                <span>BENGALURU / INDIA</span>
            </div>
        </div>
    `;


    document.body.appendChild(
        menu
    );


    button.addEventListener(
        "click",
        () => {

            if (
                document.body.classList.contains(
                    "mobile-menu-open"
                )
            ) {

                closeCurrentMobileMenu();

                return;

            }

            openCurrentMobileMenu();

        }
    );


    menu
        .querySelectorAll(
            "a"
        )
        .forEach(
            link => {

                link.addEventListener(
                    "click",
                    closeCurrentMobileMenu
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

                closeCurrentMobileMenu();

            }

        }
    );

}


function openCurrentMobileMenu() {

    document.body.classList.add(
        "mobile-menu-open"
    );

    const button =
        document.querySelector(
            ".menu-button"
        );

    if (
        button
    ) {

        button.setAttribute(
            "aria-expanded",
            "true"
        );

    }

}


function closeCurrentMobileMenu() {

    document.body.classList.remove(
        "mobile-menu-open"
    );

    const button =
        document.querySelector(
            ".menu-button"
        );

    if (
        button
    ) {

        button.setAttribute(
            "aria-expanded",
            "false"
        );

    }

}


/* =========================================================
   PUBLIC FUNCTIONS
========================================================= */

window.loadHomepageNews =
    loadHomepageNews;

window.loadHomepageTeam =
    loadHomepageTeam;

window.loadCommercialVisionMedia =
    loadCommercialVisionMedia;

window.loadAboutContactMedia =
    loadAboutContactMedia;

window.loadHomepageHeroMedia =
    loadHomepageHeroMedia;
