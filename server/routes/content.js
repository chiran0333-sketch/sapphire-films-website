/*
    SAPPHIRE FILMS ENTERTAINMENT
    SITE CONTENT ROUTES
*/

const express =
    require("express");

const router =
    express.Router();


/* =========================
   DATABASE
========================= */

const db =
    require("../database/database.js");


/* =========================
   AUTH MIDDLEWARE
========================= */

const {
    requireAdmin
} = require("../middleware/auth.js");


/* =========================================================
   VALID FIELD KEY
   Letters, numbers and underscores only.
========================================================= */

function isValidFieldKey(value) {

    return (
        typeof value === "string" &&
        /^[a-z0-9_]{1,64}$/.test(value)
    );

}



/* =========================================================
   GET SITE CONTENT
   PUBLIC
========================================================= */

router.get(
    "/",
    (req, res) => {

        try {

            const rows =
                db
                    .prepare(`
                        SELECT
                            page_key,
                            heading,
                            font_size,
                            alignment

                        FROM site_content
                    `)
                    .all();


            const content = {};


            rows.forEach(
                row => {

                    content[row.page_key] = {

                        text:
                            row.heading || "",

                        fontSize:
                            row.font_size || "",

                        alignment:
                            row.alignment || ""

                    };

                }
            );


            res.json({

                success:
                    true,

                content

            });

        }

        catch (error) {

            console.error(
                "Get site content error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not load site content."

            });

        }

    }

);



/* =========================================================
   SAVE SITE CONTENT
   ADMIN
========================================================= */

router.put(
    "/:fieldKey",
    requireAdmin,
    (req, res) => {

        try {

            const fieldKey =
                req.params.fieldKey;


            if (
                !isValidFieldKey(
                    fieldKey
                )
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Invalid content field key."

                });

            }


            const text =
                typeof req.body.text === "string"
                    ? req.body.text
                    : "";


            const fontSize =
                typeof req.body.fontSize === "string"
                    ? req.body.fontSize
                    : "";


            const alignment =
                typeof req.body.alignment === "string"
                    ? req.body.alignment
                    : "";


            db
                .prepare(`
                    INSERT INTO site_content (
                        page_key,
                        heading,
                        font_size,
                        alignment,
                        updated_at
                    )

                    VALUES (
                        ?, ?, ?, ?, CURRENT_TIMESTAMP
                    )

                    ON CONFLICT(page_key)

                    DO UPDATE SET
                        heading = excluded.heading,
                        font_size = excluded.font_size,
                        alignment = excluded.alignment,
                        updated_at = CURRENT_TIMESTAMP
                `)
                .run(
                    fieldKey,
                    text,
                    fontSize,
                    alignment
                );


            res.json({

                success:
                    true,

                message:
                    "Content updated."

            });

        }

        catch (error) {

            console.error(
                "Save site content error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not save site content."

            });

        }

    }

);



module.exports =
    router;
