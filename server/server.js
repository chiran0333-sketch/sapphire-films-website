/*
    SAPPHIRE FILMS ENTERTAINMENT
    CUSTOM NODE.JS BACKEND
*/

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const path = require("path");
const bcrypt = require("bcryptjs");


/* =========================
   DATABASE
========================= */

const db =
    require("./database/database.js");


/* =========================
   SEED FIRST ADMIN
========================= */

/*
    On a brand new database (e.g. a fresh
    deploy with no persisted data yet), there
    are no admin accounts and no way to log in.

    If the database has zero admins and
    ADMIN_EMAIL / ADMIN_PASSWORD are set in
    the environment, create that first admin
    automatically. This only ever runs once —
    as soon as one admin exists, it does nothing.
*/

(function seedFirstAdminIfNeeded() {

    const adminCount =
        db
            .prepare(
                "SELECT COUNT(*) AS count FROM admins"
            )
            .get()
            .count;


    if (adminCount > 0) {

        return;

    }


    const adminEmail =
        process.env.ADMIN_EMAIL;

    const adminPassword =
        process.env.ADMIN_PASSWORD;


    if (
        !adminEmail ||
        !adminPassword ||
        adminPassword.length < 8
    ) {

        console.log(
            "No admin account exists yet, and " +
            "ADMIN_EMAIL/ADMIN_PASSWORD are not " +
            "set (or the password is too short) " +
            "to auto-create one."
        );

        return;

    }


    const adminName =
        process.env.ADMIN_NAME ||
        "Sapphire Admin";


    const passwordHash =
        bcrypt.hashSync(
            adminPassword,
            12
        );


    db
        .prepare(`
            INSERT INTO admins
            (email, password, name, role)
            VALUES (?, ?, ?, ?)
        `)
        .run(
            adminEmail,
            passwordHash,
            adminName,
            "admin"
        );


    console.log(
        "First admin account created for: " +
        adminEmail
    );

})();


/* =========================
   ROUTES
========================= */

const authRoutes =
    require("./routes/auth.js");

const projectsRoutes =
    require("./routes/projects.js");

const uploadsRoutes =
    require("./routes/uploads.js");

const newsRoutes =
    require("./routes/news.js");

const mediaRoutes =
    require("./routes/media.js");

const contentRoutes =
    require("./routes/content.js");

const socialRoutes =
    require("./routes/social.js");

const contactRoutes =
    require("./routes/contact.js");


/* =========================
   AUTH MIDDLEWARE
========================= */

const {
    requireAdmin
} = require("./middleware/auth.js");


/* =========================
   EXPRESS
========================= */

const app =
    express();


/* =========================
   ENVIRONMENT
========================= */

const NODE_ENV =
    process.env.NODE_ENV ||
    "development";

const IS_PRODUCTION =
    NODE_ENV === "production";


/* =========================
   PORT
========================= */

const PORT =
    process.env.PORT ||
    3000;


/* =========================
   SESSION SECRET
========================= */

const SESSION_SECRET =
    process.env.SESSION_SECRET;


if (!SESSION_SECRET) {

    console.error("");

    console.error(
        "========================================"
    );

    console.error(
        "ERROR: SESSION_SECRET IS NOT SET"
    );

    console.error(
        "========================================"
    );

    console.error(
        "Add SESSION_SECRET to your .env file."
    );

    console.error("");

    process.exit(1);

}


/* =========================
   TRUST PROXY
========================= */

/*
    Required in production when the
    server is behind a reverse proxy.

    Examples:

    Render
    Railway
    Nginx
    Cloudflare
*/

if (IS_PRODUCTION) {

    app.set(
        "trust proxy",
        1
    );

}


/* =========================
   PRODUCTION SAFETY CHECKS
========================= */

/*
    Without FRONTEND_URL set in production,
    CORS below falls back to reflecting any
    origin while still allowing credentials —
    effectively open CORS with cookies. Refuse
    to start rather than silently allow that.
*/

if (
    IS_PRODUCTION &&
    !process.env.FRONTEND_URL
) {

    console.error("");

    console.error(
        "========================================"
    );

    console.error(
        "ERROR: FRONTEND_URL IS NOT SET"
    );

    console.error(
        "========================================"
    );

    console.error(
        "Set FRONTEND_URL in your production .env " +
        "(e.g. https://sapphirefilmsentertainment.com) " +
        "before starting the server."
    );

    console.error("");

    process.exit(1);

}


/* =========================
   SECURITY HEADERS
========================= */

app.disable(
    "x-powered-by"
);


app.use(
    (req, res, next) => {

        res.setHeader(
            "X-Content-Type-Options",
            "nosniff"
        );

        res.setHeader(
            "X-Frame-Options",
            "DENY"
        );

        res.setHeader(
            "Referrer-Policy",
            "strict-origin-when-cross-origin"
        );

        if (IS_PRODUCTION) {

            res.setHeader(
                "Strict-Transport-Security",
                "max-age=63072000; includeSubDomains"
            );

        }

        next();

    }
);


/* =========================
   CORS
========================= */

/*
    Development:
    Allow local frontend.

    Production:
    Use FRONTEND_URL from .env

    Example:

    FRONTEND_URL=https://sapphirefilmsentertainment.com
*/

const allowedOrigin =
    process.env.FRONTEND_URL ||
    true;


app.use(

    cors({

        origin:
            allowedOrigin,

        credentials:
            true

    })

);


/* =========================
   BODY PARSING
========================= */

app.use(

    express.json({

        limit:
            "10mb"

    })

);


app.use(

    express.urlencoded({

        extended:
            true,

        limit:
            "10mb"

    })

);


const sessionDir = process.env.DATA_DIR || path.join(__dirname, "database");
const fs = require("fs");
if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
}

app.use(

    session({

        store:
            new SQLiteStore({

                db:
                    "sessions.db",

                dir: sessionDir

            }),

        name:
            "sapphire.sid",

        secret:
            SESSION_SECRET,

        resave:
            false,

        saveUninitialized:
            false,

        cookie: {

            httpOnly:
                true,

            secure:
                IS_PRODUCTION,

            sameSite:
                "lax",

            maxAge:
                1000 *
                60 *
                60 *
                24

        }

    })

);


/* =========================
   UPLOADS
========================= */

app.use(

    "/uploads",

    express.static(

        process.env.DATA_DIR 
            ? path.join(process.env.DATA_DIR, "uploads")
            : path.join(__dirname, "uploads"),

        {

            maxAge:
                IS_PRODUCTION
                    ? "7d"
                    : 0

        }

    )

);


/* =========================
   PUBLIC FRONTEND
========================= */

/*
    Serves the static site (public pages + admin
    panel) from this same server, so a single
    deployed process can host everything.

    Only these specific folders are exposed —
    never the project root itself, which would
    also expose server/, node_modules/ and .env.
*/

const projectRoot =
    path.join(
        __dirname,
        ".."
    );


app.use(
    "/css",
    express.static(
        path.join(projectRoot, "css")
    )
);

app.use(
    "/js",
    express.static(
        path.join(projectRoot, "js")
    )
);

app.use(
    "/assets",
    express.static(
        path.join(projectRoot, "assets")
    )
);

app.use(
    "/pages",
    express.static(
        path.join(projectRoot, "pages")
    )
);

app.use(
    "/admin",
    express.static(
        path.join(projectRoot, "admin")
    )
);


app.get(
    ["/", "/index.html"],
    (req, res) => {

        res.sendFile(
            path.join(projectRoot, "index.html")
        );

    }
);


app.get(
    "/robots.txt",
    (req, res) => {

        res.sendFile(
            path.join(projectRoot, "robots.txt")
        );

    }
);


app.get(
    "/sitemap.xml",
    (req, res) => {

        res.sendFile(
            path.join(projectRoot, "sitemap.xml")
        );

    }
);


/* =========================
   AUTH API
========================= */

app.use(

    "/api/auth",

    authRoutes

);


/* =========================
   PROJECT API
========================= */

app.use(

    "/api/projects",

    projectsRoutes

);


/* =========================
   UPLOAD API
========================= */

app.use(

    "/api/uploads",

    uploadsRoutes

);


/* =========================
   NEWS API
========================= */

/*
    Public:

    GET
    /api/news

    Admin:

    GET
    /api/news/admin

    POST
    /api/news

    PUT
    /api/news/:id

    DELETE
    /api/news/:id
*/

app.use(

    "/api/news",

    newsRoutes

);


/* =========================
   MEDIA LIBRARY API
========================= */

app.use(

    "/api/media",

    mediaRoutes

);


/* =========================
   SITE CONTENT API
========================= */

app.use(

    "/api/content",

    contentRoutes

);


/* =========================
   SOCIAL LINKS API
========================= */

app.use(

    "/api/social",

    socialRoutes

);


/* =========================
   CONTACT INFO API
========================= */

app.use(

    "/api/contact",

    contactRoutes

);


/* =========================================================
   MAVERICK UNIT / TEAM API
========================================================= */


/* =========================
   GET TEAM MEMBERS
   PUBLIC
========================= */

app.get(

    "/api/team",

    (req, res) => {

        try {

            const members =
                db
                    .prepare(`
                        SELECT
                            id,
                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published,
                            created_at,
                            updated_at

                        FROM team_members

                        WHERE published = 1

                        ORDER BY
                            display_order ASC,
                            id ASC
                    `)
                    .all();


            res.json({

                success:
                    true,

                members

            });

        }

        catch (error) {

            console.error(
                "Get team members error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not load team members."

            });

        }

    }

);


/* =========================
   GET ALL TEAM MEMBERS
   ADMIN
========================= */

app.get(

    "/api/team/admin",

    requireAdmin,

    (req, res) => {

        try {

            const members =
                db
                    .prepare(`
                        SELECT
                            id,
                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published,
                            created_at,
                            updated_at

                        FROM team_members

                        ORDER BY
                            display_order ASC,
                            id ASC
                    `)
                    .all();


            res.json({

                success:
                    true,

                members

            });

        }

        catch (error) {

            console.error(
                "Get admin team members error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not load team members."

            });

        }

    }

);


/* =========================
   GET SINGLE TEAM MEMBER
   PUBLIC
========================= */

app.get(

    "/api/team/:id",

    (req, res) => {

        try {

            const id =
                Number(
                    req.params.id
                );


            if (
                !Number.isInteger(id) ||
                id <= 0
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Invalid team member ID."

                });

            }


            const member =
                db
                    .prepare(`
                        SELECT
                            id,
                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published,
                            created_at,
                            updated_at

                        FROM team_members

                        WHERE
                            id = ?

                            AND

                            published = 1
                    `)
                    .get(id);


            if (!member) {

                return res.status(404).json({

                    success:
                        false,

                    message:
                        "Team member not found."

                });

            }


            res.json({

                success:
                    true,

                member

            });

        }

        catch (error) {

            console.error(
                "Get team member error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not load team member."

            });

        }

    }

);


/* =========================
   ADD TEAM MEMBER
   ADMIN
========================= */

app.post(

    "/api/team",

    requireAdmin,

    (req, res) => {

        try {

            const {

                name,
                role,
                bio,
                image_url,
                display_order,
                published

            } = req.body;


            if (
                !name ||
                !String(name).trim()
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Name is required."

                });

            }


            const cleanName =
                String(
                    name
                ).trim();


            const cleanRole =
                role
                    ? String(
                        role
                    ).trim()
                    : null;


            const cleanBio =
                bio
                    ? String(
                        bio
                    ).trim()
                    : null;


            const cleanImageURL =
                image_url
                    ? String(
                        image_url
                    ).trim()
                    : null;


            const cleanDisplayOrder =
                Number.isFinite(
                    Number(
                        display_order
                    )
                )
                    ? Number(
                        display_order
                    )
                    : 0;


            const cleanPublished =
                published === false ||
                published === 0 ||
                published === "0"

                    ? 0

                    : 1;


            const result =
                db
                    .prepare(`
                        INSERT INTO team_members (

                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published

                        )

                        VALUES (

                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?

                        )
                    `)
                    .run(

                        cleanName,

                        cleanRole,

                        cleanBio,

                        cleanImageURL,

                        cleanDisplayOrder,

                        cleanPublished

                    );


            const member =
                db
                    .prepare(`
                        SELECT
                            id,
                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published,
                            created_at,
                            updated_at

                        FROM team_members

                        WHERE id = ?
                    `)
                    .get(
                        result.lastInsertRowid
                    );


            res.status(201).json({

                success:
                    true,

                message:
                    "Team member added successfully.",

                member

            });

        }

        catch (error) {

            console.error(
                "Add team member error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not add team member."

            });

        }

    }

);


/* =========================
   UPDATE TEAM MEMBER
   ADMIN
========================= */

app.put(

    "/api/team/:id",

    requireAdmin,

    (req, res) => {

        try {

            const id =
                Number(
                    req.params.id
                );


            if (
                !Number.isInteger(id) ||
                id <= 0
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Invalid team member ID."

                });

            }


            const existing =
                db
                    .prepare(`
                        SELECT
                            id

                        FROM team_members

                        WHERE id = ?
                    `)
                    .get(id);


            if (!existing) {

                return res.status(404).json({

                    success:
                        false,

                    message:
                        "Team member not found."

                });

            }


            const {

                name,
                role,
                bio,
                image_url,
                display_order,
                published

            } = req.body;


            if (
                name !== undefined &&
                !String(name).trim()
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Name cannot be empty."

                });

            }


            const current =
                db
                    .prepare(`
                        SELECT
                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published

                        FROM team_members

                        WHERE id = ?
                    `)
                    .get(id);


            const cleanName =
                name !== undefined
                    ? String(
                        name
                    ).trim()
                    : current.name;


            const cleanRole =
                role !== undefined
                    ? (
                        role === null
                            ? null
                            : String(
                                role
                            ).trim()
                    )
                    : current.role;


            const cleanBio =
                bio !== undefined
                    ? (
                        bio === null
                            ? null
                            : String(
                                bio
                            ).trim()
                    )
                    : current.bio;


            const cleanImageURL =
                image_url !== undefined
                    ? (
                        image_url === null
                            ? null
                            : String(
                                image_url
                            ).trim()
                    )
                    : current.image_url;


            const cleanDisplayOrder =
                display_order !== undefined

                    ? (
                        Number.isFinite(
                            Number(
                                display_order
                            )
                        )
                            ? Number(
                                display_order
                            )
                            : current.display_order
                    )

                    : current.display_order;


            const cleanPublished =
                published !== undefined

                    ? (
                        published === false ||
                        published === 0 ||
                        published === "0"

                            ? 0

                            : 1
                    )

                    : current.published;


            db
                .prepare(`
                    UPDATE team_members

                    SET

                        name = ?,

                        role = ?,

                        bio = ?,

                        image_url = ?,

                        display_order = ?,

                        published = ?,

                        updated_at =
                            CURRENT_TIMESTAMP

                    WHERE
                        id = ?
                `)
                .run(

                    cleanName,

                    cleanRole,

                    cleanBio,

                    cleanImageURL,

                    cleanDisplayOrder,

                    cleanPublished,

                    id

                );


            const member =
                db
                    .prepare(`
                        SELECT
                            id,
                            name,
                            role,
                            bio,
                            image_url,
                            display_order,
                            published,
                            created_at,
                            updated_at

                        FROM team_members

                        WHERE id = ?
                    `)
                    .get(id);


            res.json({

                success:
                    true,

                message:
                    "Team member updated successfully.",

                member

            });

        }

        catch (error) {

            console.error(
                "Update team member error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not update team member."

            });

        }

    }

);


/* =========================
   DELETE TEAM MEMBER
   ADMIN
========================= */

app.delete(

    "/api/team/:id",

    requireAdmin,

    (req, res) => {

        try {

            const id =
                Number(
                    req.params.id
                );


            if (
                !Number.isInteger(id) ||
                id <= 0
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Invalid team member ID."

                });

            }


            const existing =
                db
                    .prepare(`
                        SELECT
                            id

                        FROM team_members

                        WHERE id = ?
                    `)
                    .get(id);


            if (!existing) {

                return res.status(404).json({

                    success:
                        false,

                    message:
                        "Team member not found."

                });

            }


            db
                .prepare(`
                    DELETE FROM team_members

                    WHERE id = ?
                `)
                .run(id);


            res.json({

                success:
                    true,

                message:
                    "Team member deleted successfully."

            });

        }

        catch (error) {

            console.error(
                "Delete team member error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not delete team member."

            });

        }

    }

);


/* =========================
   API HOME
========================= */

/*
    The root path ("/") is handled above, in the
    PUBLIC FRONTEND section — it now serves the
    real site instead of this dev status page.
*/


app.get(

    "/api",

    (req, res) => {

        res.json({

            success:
                true,

            message:
                "Sapphire backend is running.",

            server:
                "Node.js + Express + SQLite",

            environment:
                NODE_ENV,

            status:
                "online"

        });

    }

);


/* =========================
   API TEST
========================= */

app.get(

    "/api/test",

    (req, res) => {

        res.json({

            success:
                true,

            message:
                "Sapphire API is working.",

            database:
                "connected"

        });

    }

);


/* =========================
   DATABASE TEST
========================= */

app.get(

    "/api/database-test",

    (req, res) => {

        try {

            const result =
                db
                    .prepare(
                        "SELECT 1 AS connected"
                    )
                    .get();


            res.json({

                success:
                    true,

                database:
                    "SQLite",

                connected:
                    result.connected === 1

            });

        }

        catch (error) {

            console.error(
                "Database test error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Database connection failed."

            });

        }

    }

);


/* =========================
   ADMIN DASHBOARD
========================= */

app.get(

    "/api/admin/dashboard",

    requireAdmin,

    (req, res) => {

        try {

            const projectCount =
                db
                    .prepare(
                        "SELECT COUNT(*) AS count FROM projects"
                    )
                    .get();


            const newsCount =
                db
                    .prepare(
                        "SELECT COUNT(*) AS count FROM news"
                    )
                    .get();


            const mediaCount =
                db
                    .prepare(
                        "SELECT COUNT(*) AS count FROM media"
                    )
                    .get();


            const maverickCount =
                db
                    .prepare(
                        "SELECT COUNT(*) AS count FROM team_members"
                    )
                    .get();


            const recentProjects =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            category,
                            year,
                            status,
                            created_at

                        FROM projects

                        ORDER BY
                            created_at DESC

                        LIMIT 5
                    `)
                    .all();


            res.json({

                success:
                    true,

                admin:
                    req.session.admin,

                statistics: {

                    projects:
                        projectCount.count,

                    news:
                        newsCount.count,

                    media:
                        mediaCount.count,

                    maverick:
                        maverickCount.count

                },

                recentProjects

            });

        }

        catch (error) {

            console.error(
                "Dashboard error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not load dashboard."

            });

        }

    }

);


/* =========================
   404 API HANDLER
========================= */

app.use(

    "/api",

    (req, res) => {

        res.status(404).json({

            success:
                false,

            message:
                "API endpoint not found."

        });

    }

);


/* =========================
   GENERAL ERROR HANDLER
========================= */

app.use(

    (error, req, res, next) => {

        console.error(
            "Unhandled server error:",
            error
        );


        if (res.headersSent) {

            return next(
                error
            );

        }


        res.status(500).json({

            success:
                false,

            message:
                "Internal server error."

        });

    }

);


/* =========================
   START SERVER
========================= */

const server = app.listen(

    PORT,

    () => {

        console.log("");

        console.log(
            "================================"
        );

        console.log(
            " SAPPHIRE BACKEND"
        );

        console.log(
            "================================"
        );

        console.log(
            `Server: http://localhost:${PORT}`
        );

        console.log(
            `API: http://localhost:${PORT}/api`
        );

        console.log(
            "Database: SQLite"
        );

        console.log(
            "Authentication: Enabled"
        );

        console.log(
            "Projects API: Enabled"
        );

        console.log(
            "Uploads API: Enabled"
        );

        console.log(
            "News API: Enabled"
        );

        console.log(
            "Maverick Unit API: Enabled"
        );

        console.log(
            "Media Library API: Enabled"
        );

        console.log(
            `Environment: ${NODE_ENV}`
        );

        console.log(
            "================================"
        );

        console.log("");

    }

);

/*
    Extend timeouts for large media/video uploads
    so connection is not prematurely dropped.
*/
server.timeout = 15 * 60 * 1000;
server.keepAliveTimeout = 65000;

