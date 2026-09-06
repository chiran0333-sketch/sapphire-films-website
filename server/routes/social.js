/*
    SAPPHIRE FILMS ENTERTAINMENT
    SOCIAL MEDIA LINKS API
*/


const express =
    require("express");


const router =
    express.Router();


const {
    requireAdmin
} =
    require("../middleware/auth.js");


const db =
    require("../database/database.js");



/* =========================================================
   SOCIAL LINKS TABLE
========================================================= */

db.exec(`

    CREATE TABLE IF NOT EXISTS social_links (

        platform TEXT PRIMARY KEY,

        url TEXT,

        updated_at DATETIME
            DEFAULT CURRENT_TIMESTAMP

    )

`);



/* =========================================================
   ALLOWED PLATFORMS
========================================================= */

const ALLOWED_PLATFORMS = [

    "instagram",

    "linkedin",

    "youtube",

    "facebook",

    "x"

];



/* =========================================================
   GET SOCIAL LINKS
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
                            platform,
                            url
                        FROM social_links
                    `)
                    .all();


            const links = {};


            ALLOWED_PLATFORMS.forEach(
                platform => {
                    links[platform] = "";
                }
            );


            rows.forEach(
                row => {
                    links[row.platform] =
                        row.url || "";
                }
            );


            return res.json({

                success: true,

                links

            });

        }

        catch (error) {

            console.error(
                "Get social links error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Could not load social links."

            });

        }

    }
);



/* =========================================================
   UPDATE SOCIAL LINK
   ADMIN
========================================================= */

router.put(
    "/:platform",
    requireAdmin,
    (req, res) => {

        try {

            const platform =
                String(
                    req.params.platform || ""
                ).toLowerCase();


            if (
                !ALLOWED_PLATFORMS.includes(
                    platform
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Unknown social platform."

                });

            }


            const url =
                typeof req.body.url === "string"
                    ? req.body.url.trim()
                    : "";


            if (
                url &&
                !/^https?:\/\//i.test(url)
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "URL must start with http:// or https://."

                });

            }


            db
                .prepare(`
                    INSERT INTO social_links (
                        platform,
                        url,
                        updated_at
                    )

                    VALUES (
                        ?, ?, CURRENT_TIMESTAMP
                    )

                    ON CONFLICT(platform)

                    DO UPDATE SET
                        url = excluded.url,
                        updated_at = CURRENT_TIMESTAMP
                `)
                .run(
                    platform,
                    url
                );


            return res.json({

                success: true,

                message:
                    "Social link updated.",

                platform,

                url

            });

        }

        catch (error) {

            console.error(
                "Update social link error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Could not update social link."

            });

        }

    }
);



/* =========================================================
   EXPORT
========================================================= */

module.exports =
    router;
