/*
    SAPPHIRE FILMS ENTERTAINMENT
    MEDIA LIBRARY ROUTES
*/

const express =
    require("express");

const fs =
    require("fs");

const path =
    require("path");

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
   GET MEDIA LIBRARY
   ADMIN
========================================================= */

router.get(
    "/admin",
    requireAdmin,
    (req, res) => {

        try {

            const media =
                db
                    .prepare(`
                        SELECT
                            id,
                            filename,
                            original_name,
                            file_type,
                            file_size,
                            file_url,
                            title,
                            category,
                            is_external,
                            created_at

                        FROM media

                        ORDER BY
                            created_at DESC,
                            id DESC
                    `)
                    .all();


            res.json({

                success:
                    true,

                media

            });

        }

        catch (error) {

            console.error(
                "Get media library error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not load media library."

            });

        }

    }

);



/* =========================================================
   ADD MEDIA ITEM
   ADMIN
========================================================= */

router.post(
    "/",
    requireAdmin,
    (req, res) => {

        try {

            const {
                file_url,
                title,
                category,
                original_name,
                file_type,
                file_size,
                is_external
            } = req.body;


            if (
                !file_url ||
                typeof file_url !== "string"
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "A file upload or external URL is required."

                });

            }


            const result =
                db
                    .prepare(`
                        INSERT INTO media (
                            filename,
                            original_name,
                            file_type,
                            file_size,
                            file_url,
                            title,
                            category,
                            is_external
                        )

                        VALUES (
                            ?, ?, ?, ?, ?, ?, ?, ?
                        )
                    `)
                    .run(
                        original_name || null,
                        original_name || null,
                        file_type || null,
                        file_size || null,
                        file_url,
                        title || null,
                        category || null,
                        is_external ? 1 : 0
                    );


            const item =
                db
                    .prepare(
                        "SELECT * FROM media WHERE id = ?"
                    )
                    .get(
                        result.lastInsertRowid
                    );


            res.status(201).json({

                success:
                    true,

                message:
                    "Media item added.",

                media:
                    item

            });

        }

        catch (error) {

            console.error(
                "Add media item error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not add media item."

            });

        }

    }

);



/* =========================================================
   DELETE MEDIA ITEM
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


            const item =
                db
                    .prepare(
                        "SELECT * FROM media WHERE id = ?"
                    )
                    .get(
                        id
                    );


            if (
                !item
            ) {

                return res.status(404).json({

                    success:
                        false,

                    message:
                        "Media item not found."

                });

            }


            db
                .prepare(
                    "DELETE FROM media WHERE id = ?"
                )
                .run(
                    id
                );


            /*
                Best-effort cleanup of the
                uploaded file on disk. External
                links have nothing local to remove.
            */

            if (
                !item.is_external &&
                item.file_url &&
                item.file_url.startsWith("/uploads/")
            ) {

                const filePath =
                    path.join(
                        __dirname,
                        "..",
                        item.file_url
                    );


                fs.unlink(
                    filePath,
                    () => {}
                );

            }


            res.json({

                success:
                    true,

                message:
                    "Media item deleted."

            });

        }

        catch (error) {

            console.error(
                "Delete media item error:",
                error
            );


            res.status(500).json({

                success:
                    false,

                message:
                    "Could not delete media item."

            });

        }

    }

);



module.exports =
    router;
