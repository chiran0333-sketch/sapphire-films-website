/*
    SAPPHIRE FILMS ENTERTAINMENT
    ADMIN DASHBOARD
*/


/* =========================================================
   API
========================================================= */

const API_URL =
    "http://localhost:3000";



/* =========================================================
   ELEMENTS
========================================================= */

const welcomeName =
    document.getElementById(
        "welcome-name"
    );


const sidebarAdmin =
    document.getElementById(
        "sidebar-admin-name"
    );


const projectCount =
    document.getElementById(
        "project-count"
    );


const newsCount =
    document.getElementById(
        "news-count"
    );


const mediaCount =
    document.getElementById(
        "media-count"
    );


const memberCount =
    document.getElementById(
        "member-count"
    );


const recentProjects =
    document.getElementById(
        "recent-projects"
    );


const logoutButton =
    document.getElementById(
        "logout-button"
    );



/* =========================================================
   LOAD DASHBOARD
========================================================= */

async function loadDashboard() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/admin/dashboard`,
                {

                    method:
                        "GET",

                    credentials:
                        "include"

                }
            );


        const data =
            await response.json();



        /* =================================================
           AUTHENTICATION
        ================================================== */

        if (
            !response.ok ||
            !data.success
        ) {

            window.location.href =
                "index.html";

            return;

        }



        /* =================================================
           ADMIN
        ================================================== */

        const admin =
            data.admin || {};


        const name =
            admin.name ||
            "ADMIN";


        const displayName =
            name.toUpperCase();


        welcomeName.textContent =
            `${displayName}.`;


        sidebarAdmin.textContent =
            displayName;



        /* =================================================
           STATISTICS
        ================================================== */

        const statistics =
            data.statistics || {};


        projectCount.textContent =
            statistics.projects ??
            0;


        newsCount.textContent =
            statistics.news ??
            0;


        mediaCount.textContent =
            statistics.media ??
            0;



        if (
            statistics.maverick !== undefined
        ) {

            memberCount.textContent =
                statistics.maverick;

        }

        else {

            memberCount.textContent =
                "—";

        }



        /* =================================================
           RECENT PROJECTS
        ================================================== */

        renderRecentProjects(
            data.recentProjects || []
        );

    }

    catch (error) {

        console.error(
            "Dashboard error:",
            error
        );


        recentProjects.innerHTML = `

            <div class="dashboard-error">

                UNABLE TO CONNECT TO THE SERVER.

            </div>

        `;

    }

}



/* =========================================================
   RENDER RECENT PROJECTS
========================================================= */

function renderRecentProjects(
    projects
) {

    if (
        !projects ||
        projects.length === 0
    ) {

        recentProjects.innerHTML = `

            <div class="empty-state">

                <div class="empty-number">
                    00
                </div>

                <h3>
                    NO PROJECTS YET
                </h3>

                <p>
                    Your projects will appear here
                    once you add them.
                </p>

                <a
                    href="projects.html"
                    class="empty-link"
                >
                    ADD YOUR FIRST PROJECT →
                </a>

            </div>

        `;

        return;

    }



    recentProjects.innerHTML =
        projects
            .map(
                (
                    project,
                    index
                ) => {

                    const title =
                        escapeHTML(
                            project.title ||
                            "Untitled Project"
                        );


                    const category =
                        escapeHTML(
                            project.category ||
                            "PROJECT"
                        );


                    const year =
                        project.year ||
                        "—";


                    const status =
                        escapeHTML(
                            project.status ||
                            "published"
                        );


                    return `

                        <article
                            class="project-row"
                        >


                            <div
                                class="project-main"
                            >

                                <span
                                    class="project-number"
                                >
                                    ${String(
                                        index + 1
                                    ).padStart(
                                        2,
                                        "0"
                                    )}
                                </span>


                                <div
                                    class="project-info"
                                >

                                    <h3>
                                        ${title}
                                    </h3>

                                    <p>
                                        ${category}
                                    </p>

                                </div>

                            </div>



                            <div
                                class="project-category"
                            >

                                ${category}

                            </div>



                            <div
                                class="project-year"
                            >

                                ${year}

                            </div>



                            <div
                                class="project-status"
                            >

                                ${status}

                            </div>



                            <a
                                href="projects.html"
                                class="project-edit"
                            >
                                EDIT →
                            </a>


                        </article>

                    `;

                }
            )
            .join("");

}



/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value ?? "";


    return div.innerHTML;

}



/* =========================================================
   LOGOUT
========================================================= */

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
   START
========================================================= */

loadDashboard();