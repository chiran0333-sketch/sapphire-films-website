/*
    SAPPHIRE FILMS ENTERTAINMENT
    PROJECTS API
*/

const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");

const db =
    require("../database/database.js");

const {
    requireAdmin
} = require("../middleware/auth.js");


/* =========================================================
   MEDIA DIRECTORY
========================================================= */

const uploadDirectory =
    path.join(
        __dirname,
        "..",
        "uploads",
        "projects"
    );


/* =========================================================
   DELETE MEDIA FILE SAFELY
========================================================= */

function deleteMediaFile(
    fileUrl
) {

    if (
        !fileUrl ||
        typeof fileUrl !== "string"
    ) {

        return;

    }


    /*
        Only process files belonging
        to our own project uploads.
    */

    if (
        !fileUrl.startsWith(
            "/uploads/projects/"
        )
    ) {

        return;

    }


    const filename =
        path.basename(
            fileUrl
        );


    if (!filename) {

        return;

    }


    const filePath =
        path.join(
            uploadDirectory,
            filename
        );


    /*
        Extra safety check:
        make sure the resolved path
        remains inside the upload folder.
    */

    const resolvedDirectory =
        path.resolve(
            uploadDirectory
        );


    const resolvedFile =
        path.resolve(
            filePath
        );


    if (
        !resolvedFile.startsWith(
            resolvedDirectory + path.sep
        )
    ) {

        console.error(
            "Blocked unsafe media deletion:",
            fileUrl
        );

        return;

    }


    try {

        if (
            fs.existsSync(
                resolvedFile
            )
        ) {

            fs.unlinkSync(
                resolvedFile
            );


            console.log(
                "Deleted media:",
                filename
            );

        }

    }

    catch (error) {

        console.error(
            "Could not delete media:",
            filename,
            error
        );

    }

}


/* =========================================================
   PUBLIC — GET PUBLISHED PROJECTS
========================================================= */

router.get(
    "/",
    (req, res) => {

        try {

            const projects =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            category,
                            year,
                            description,
                            thumbnail_url,
                            hero_image_url,
                            trailer_url,
                            featured
                        FROM projects
                        WHERE status = 'published'
                        ORDER BY
                            featured DESC,
                            created_at DESC
                    `)
                    .all();


            res.json({

                success: true,

                projects

            });

        }

        catch (error) {

            console.error(
                "Public projects error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not load projects."

            });

        }

    }
);


/* =========================================================
   ADMIN — GET ALL PROJECTS
========================================================= */

router.get(
    "/admin",
    requireAdmin,
    (req, res) => {

        try {

            const projects =
                db
                    .prepare(`
                        SELECT
                            id,
                            title,
                            slug,
                            category,
                            year,
                            description,
                            thumbnail_url,
                            hero_image_url,
                            trailer_url,
                            featured,
                            status,
                            created_at,
                            updated_at
                        FROM projects
                        ORDER BY
                            created_at DESC
                    `)
                    .all();


            res.json({

                success: true,

                projects

            });

        }

        catch (error) {

            console.error(
                "Admin projects error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not load projects."

            });

        }

    }
);


/* =========================================================
   ADMIN — CREATE PROJECT
========================================================= */

router.post(
    "/",
    requireAdmin,
    (req, res) => {

        try {

            const {

                title,

                slug,

                category,

                year,

                description,

                thumbnail_url,

                hero_image_url,

                trailer_url,

                featured,

                status

            } = req.body;


            if (
                !title ||
                !slug ||
                !category
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Title, slug and category are required."

                });

            }


            const existing =
                db
                    .prepare(`
                        SELECT id
                        FROM projects
                        WHERE slug = ?
                    `)
                    .get(
                        slug.trim()
                    );


            if (existing) {

                return res.status(400).json({

                    success: false,

                    message:
                        "A project with this slug already exists."

                });

            }


            const result =
                db
                    .prepare(`
                        INSERT INTO projects (

                            title,
                            slug,
                            category,
                            year,
                            description,
                            thumbnail_url,
                            hero_image_url,
                            trailer_url,
                            featured,
                            status

                        )

                        VALUES (

                            ?,
                            ?,
                            ?,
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

                        title.trim(),

                        slug.trim(),

                        category.trim(),

                        year
                            ? Number(year)
                            : null,

                        description || "",

                        thumbnail_url || "",

                        hero_image_url || "",

                        trailer_url || "",

                        featured
                            ? 1
                            : 0,

                        status ||
                            "published"

                    );


            res.status(201).json({

                success: true,

                message:
                    "Project created successfully.",

                projectId:
                    result.lastInsertRowid

            });

        }

        catch (error) {

            console.error(
                "Create project error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not create project."

            });

        }

    }
);


/* =========================================================
   ADMIN — UPDATE PROJECT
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


            const {

                title,

                slug,

                category,

                year,

                description,

                thumbnail_url,

                hero_image_url,

                trailer_url,

                featured,

                status

            } = req.body;


            if (
                !title ||
                !slug ||
                !category
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Title, slug and category are required."

                });

            }


            const project =
                db
                    .prepare(`
                        SELECT
                            id,
                            thumbnail_url,
                            hero_image_url,
                            trailer_url
                        FROM projects
                        WHERE id = ?
                    `)
                    .get(
                        id
                    );


            if (!project) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Project not found."

                });

            }


            const cleanSlug =
                slug.trim();


            const duplicate =
                db
                    .prepare(`
                        SELECT id
                        FROM projects
                        WHERE slug = ?
                        AND id != ?
                    `)
                    .get(
                        cleanSlug,
                        id
                    );


            if (duplicate) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Another project already uses this slug."

                });

            }


            /*
                Save the new project data first.
            */

            db
                .prepare(`
                    UPDATE projects

                    SET

                        title = ?,

                        slug = ?,

                        category = ?,

                        year = ?,

                        description = ?,

                        thumbnail_url = ?,

                        hero_image_url = ?,

                        trailer_url = ?,

                        featured = ?,

                        status = ?,

                        updated_at =
                            CURRENT_TIMESTAMP

                    WHERE id = ?

                `)
                .run(

                    title.trim(),

                    cleanSlug,

                    category.trim(),

                    year
                        ? Number(year)
                        : null,

                    description || "",

                    thumbnail_url || "",

                    hero_image_url || "",

                    trailer_url || "",

                    featured
                        ? 1
                        : 0,

                    status ||
                        "published",

                    id

                );


            /*
                Delete old media only when
                the URL has actually changed.
            */

            if (
                project.thumbnail_url &&
                project.thumbnail_url !==
                    (thumbnail_url || "")
            ) {

                deleteMediaFile(
                    project.thumbnail_url
                );

            }


            if (
                project.hero_image_url &&
                project.hero_image_url !==
                    (hero_image_url || "")
            ) {

                deleteMediaFile(
                    project.hero_image_url
                );

            }


            if (
                project.trailer_url &&
                project.trailer_url !==
                    (trailer_url || "")
            ) {

                deleteMediaFile(
                    project.trailer_url
                );

            }


            res.json({

                success: true,

                message:
                    "Project updated successfully."

            });

        }

        catch (error) {

            console.error(
                "Update project error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not update project."

            });

        }

    }
);


/* =========================================================
   ADMIN — DELETE PROJECT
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


            /*
                Get the project's media
                BEFORE deleting the database row.
            */

            const project =
                db
                    .prepare(`
                        SELECT
                            id,
                            thumbnail_url,
                            hero_image_url,
                            trailer_url
                        FROM projects
                        WHERE id = ?
                    `)
                    .get(
                        id
                    );


            if (!project) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Project not found."

                });

            }


            /*
                Delete database record.
            */

            const result =
                db
                    .prepare(`
                        DELETE FROM projects
                        WHERE id = ?
                    `)
                    .run(
                        id
                    );


            if (
                result.changes === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Project could not be deleted."

                });

            }


            /*
                Delete associated media.
            */

            deleteMediaFile(
                project.thumbnail_url
            );


            deleteMediaFile(
                project.hero_image_url
            );


            deleteMediaFile(
                project.trailer_url
            );


            res.json({

                success: true,

                message:
                    "Project and associated media deleted successfully."

            });

        }

        catch (error) {

            console.error(
                "Delete project error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not delete project."

            });

        }

    }
);


module.exports =
    router;