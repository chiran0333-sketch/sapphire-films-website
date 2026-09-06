/*
    SAPPHIRE FILMS ENTERTAINMENT
    NEWS API

    Handles:

    - Public news listing
    - Admin news listing
    - Creating news
    - Updating news
    - Deleting news
*/

const express = require("express");

const router = express.Router();

const {
    requireAdmin
} = require("../middleware/auth.js");

const db =
    require("../database/database.js");


/* =========================================================
   DATABASE MIGRATION
========================================================= */

/*
    Make sure the news table exists.

    This keeps the backend safe if the table has not
    already been created by the main database setup.
*/

db.exec(`
    CREATE TABLE IF NOT EXISTS news (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        title TEXT NOT NULL,

        slug TEXT NOT NULL UNIQUE,

        description TEXT,

        image_url TEXT,

        video_url TEXT,

        external_url TEXT,

        published INTEGER NOT NULL DEFAULT 1,

        created_at DATETIME
            DEFAULT CURRENT_TIMESTAMP,

        updated_at DATETIME
            DEFAULT CURRENT_TIMESTAMP

    )
`);


/* =========================================================
   HELPERS
========================================================= */


/*
    Create a URL-friendly slug from a title.
*/

function createSlug(value) {

    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

}


/*
    Make sure a slug is unique.

    If "my-news" already exists, this will create:

    my-news-2
    my-news-3
    etc.
*/

function createUniqueSlug(
    requestedSlug,
    excludeId = null
) {

    let baseSlug =
        createSlug(
            requestedSlug
        );


    if (!baseSlug) {

        baseSlug =
            "news";

    }


    let slug =
        baseSlug;

    let counter =
        2;


    while (true) {

        let existing;


        if (excludeId) {

            existing =
                db
                    .prepare(`
                        SELECT id
                        FROM news
                        WHERE slug = ?
                        AND id != ?
                        LIMIT 1
                    `)
                    .get(
                        slug,
                        excludeId
                    );

        }

        else {

            existing =
                db
                    .prepare(`
                        SELECT id
                        FROM news
                        WHERE slug = ?
                        LIMIT 1
                    `)
                    .get(
                        slug
                    );

        }


        if (!existing) {

            return slug;

        }


        slug =
            `${baseSlug}-${counter}`;

        counter++;

    }

}


/*
    Convert published values into SQLite 0 / 1.
*/

function cleanPublished(
    value
) {

    if (
        value === false ||
        value === 0 ||
        value === "0" ||
        value === "false"
    ) {

        return 0;

    }


    return 1;

}


/* =========================================================
   PUBLIC
   GET ALL PUBLISHED NEWS
========================================================= */

router.get(
    "/",
    (req, res) => {

        try {

            const news =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            description,
                            image_url,
                            video_url,
                            external_url,
                            published,
                            created_at,
                            updated_at

                        FROM news

                        WHERE published = 1

                        ORDER BY
                            created_at DESC,
                            id DESC
                    `)
                    .all();


            return res.json({

                success:
                    true,

                news

            });

        }

        catch (error) {

            console.error(
                "Get public news error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not load news."

            });

        }

    }
);


/* =========================================================
   ADMIN
   GET ALL NEWS
========================================================= */

router.get(
    "/admin",
    requireAdmin,
    (req, res) => {

        try {

            const news =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            description,
                            image_url,
                            video_url,
                            external_url,
                            published,
                            created_at,
                            updated_at

                        FROM news

                        ORDER BY
                            created_at DESC,
                            id DESC
                    `)
                    .all();


            return res.json({

                success:
                    true,

                news

            });

        }

        catch (error) {

            console.error(
                "Get admin news error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not load news."

            });

        }

    }
);


/* =========================================================
   GET SINGLE PUBLIC NEWS
========================================================= */

router.get(
    "/:id",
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

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Invalid news ID."

                });

            }


            const item =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            description,
                            image_url,
                            video_url,
                            external_url,
                            published,
                            created_at,
                            updated_at

                        FROM news

                        WHERE
                            id = ?

                            AND published = 1
                    `)
                    .get(
                        id
                    );


            if (!item) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "News item not found."

                });

            }


            return res.json({

                success:
                    true,

                news:
                    item

            });

        }

        catch (error) {

            console.error(
                "Get single news error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not load news item."

            });

        }

    }
);


/* =========================================================
   CREATE NEWS
   ADMIN
========================================================= */

router.post(
    "/",
    requireAdmin,
    (req, res) => {

        try {

            const {

                title,

                slug,

                description,

                image_url,

                video_url,

                external_url,

                published

            } =
                req.body;


            /* =========================
               VALIDATION
            ========================== */

            if (
                !title ||
                !String(
                    title
                ).trim()
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Title is required."

                });

            }


            const cleanTitle =
                String(
                    title
                ).trim();


            const cleanDescription =
                description !== undefined &&
                description !== null

                    ?

                    String(
                        description
                    ).trim()

                    :

                    null;


            const cleanImageURL =
                image_url !== undefined &&
                image_url !== null &&
                String(
                    image_url
                ).trim()

                    ?

                    String(
                        image_url
                    ).trim()

                    :

                    null;


            const cleanVideoURL =
                video_url !== undefined &&
                video_url !== null &&
                String(
                    video_url
                ).trim()

                    ?

                    String(
                        video_url
                    ).trim()

                    :

                    null;


            const cleanExternalURL =
                external_url !== undefined &&
                external_url !== null &&
                String(
                    external_url
                ).trim()

                    ?

                    String(
                        external_url
                    ).trim()

                    :

                    null;


            const cleanSlug =
                createUniqueSlug(
                    slug ||
                    cleanTitle
                );


            const cleanPublishedValue =
                cleanPublished(
                    published
                );


            const result =
                db
                    .prepare(`
                        INSERT INTO news (

                            title,

                            slug,

                            description,

                            image_url,

                            video_url,

                            external_url,

                            published

                        )

                        VALUES (

                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?

                        )
                    `)
                    .run(

                        cleanTitle,

                        cleanSlug,

                        cleanDescription,

                        cleanImageURL,

                        cleanVideoURL,

                        cleanExternalURL,

                        cleanPublishedValue

                    );


            const news =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            description,
                            image_url,
                            video_url,
                            external_url,
                            published,
                            created_at,
                            updated_at

                        FROM news

                        WHERE id = ?
                    `)
                    .get(
                        result.lastInsertRowid
                    );


            console.log(
                "News created:",
                news.id,
                news.title
            );


            return res.status(
                201
            ).json({

                success:
                    true,

                message:
                    "News published successfully.",

                news

            });

        }

        catch (error) {

            console.error(
                "Create news error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not publish news."

            });

        }

    }
);


/* =========================================================
   UPDATE NEWS
   ADMIN
========================================================= */

router.put(
    "/:id",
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

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Invalid news ID."

                });

            }


            const existing =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            description,
                            image_url,
                            video_url,
                            external_url,
                            published

                        FROM news

                        WHERE id = ?
                    `)
                    .get(
                        id
                    );


            if (!existing) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "News item not found."

                });

            }


            const {

                title,

                slug,

                description,

                image_url,

                video_url,

                external_url,

                published

            } =
                req.body;


            /* =========================
               TITLE
            ========================== */

            let cleanTitle =
                existing.title;


            if (
                title !== undefined
            ) {

                if (
                    !String(
                        title
                    ).trim()
                ) {

                    return res.status(
                        400
                    ).json({

                        success:
                            false,

                        message:
                            "Title cannot be empty."

                    });

                }


                cleanTitle =
                    String(
                        title
                    ).trim();

            }


            /* =========================
               SLUG
            ========================== */

            let cleanSlug =
                existing.slug;


            if (
                slug !== undefined
            ) {

                cleanSlug =
                    createUniqueSlug(
                        slug ||
                        cleanTitle,
                        id
                    );

            }


            /* =========================
               DESCRIPTION
            ========================== */

            const cleanDescription =
                description !== undefined

                    ?

                    (
                        description === null

                            ?

                            null

                            :

                            String(
                                description
                            ).trim()
                    )

                    :

                    existing.description;


            /* =========================
               IMAGE
            ========================== */

            const cleanImageURL =
                image_url !== undefined

                    ?

                    (
                        image_url === null

                            ?

                            null

                            :

                            String(
                                image_url
                            ).trim()
                    )

                    :

                    existing.image_url;


            /* =========================
               VIDEO
            ========================== */

            const cleanVideoURL =
                video_url !== undefined

                    ?

                    (
                        video_url === null

                            ?

                            null

                            :

                            String(
                                video_url
                            ).trim()
                    )

                    :

                    existing.video_url;


            /* =========================
               EXTERNAL URL
            ========================== */

            const cleanExternalURL =
                external_url !== undefined

                    ?

                    (
                        external_url === null

                            ?

                            null

                            :

                            String(
                                external_url
                            ).trim()
                    )

                    :

                    existing.external_url;


            /* =========================
               PUBLISHED
            ========================== */

            const finalPublished =
                published !== undefined

                    ?

                    cleanPublished(
                        published
                    )

                    :

                    existing.published;


            /* =========================
               UPDATE
            ========================== */

            db
                .prepare(`
                    UPDATE news

                    SET

                        title = ?,

                        slug = ?,

                        description = ?,

                        image_url = ?,

                        video_url = ?,

                        external_url = ?,

                        published = ?,

                        updated_at =
                            CURRENT_TIMESTAMP

                    WHERE id = ?
                `)
                .run(

                    cleanTitle,

                    cleanSlug,

                    cleanDescription,

                    cleanImageURL,

                    cleanVideoURL,

                    cleanExternalURL,

                    finalPublished,

                    id

                );


            const news =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            description,
                            image_url,
                            video_url,
                            external_url,
                            published,
                            created_at,
                            updated_at

                        FROM news

                        WHERE id = ?
                    `)
                    .get(
                        id
                    );


            console.log(
                "News updated:",
                news.id,
                news.title
            );


            return res.json({

                success:
                    true,

                message:
                    "News updated successfully.",

                news

            });

        }

        catch (error) {

            console.error(
                "Update news error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not update news."

            });

        }

    }
);


/* =========================================================
   DELETE NEWS
   ADMIN
========================================================= */

router.delete(
    "/:id",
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

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Invalid news ID."

                });

            }


            const existing =
                db
                    .prepare(`
                        SELECT
                            id

                        FROM news

                        WHERE id = ?
                    `)
                    .get(
                        id
                    );


            if (!existing) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "News item not found."

                });

            }


            db
                .prepare(`
                    DELETE FROM news

                    WHERE id = ?
                `)
                .run(
                    id
                );


            console.log(
                "News deleted:",
                id
            );


            return res.json({

                success:
                    true,

                message:
                    "News deleted successfully."

            });

        }

        catch (error) {

            console.error(
                "Delete news error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not delete news."

            });

        }

    }
);


/* =========================================================
   EXPORT
========================================================= */

module.exports =
    router;