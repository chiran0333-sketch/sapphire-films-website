/*
    SAPPHIRE FILMS ENTERTAINMENT
    MEDIA UPLOAD API

    Handles:

    - Project/media uploads
    - Media deletion
    - Site background assignments
*/


const express =
    require("express");


const multer =
    require("multer");


const path =
    require("path");


const fs =
    require("fs");


const router =
    express.Router();


const {
    requireAdmin
} =
    require("../middleware/auth.js");


const db =
    require("../database/database.js");



/* =========================================================
   UPLOAD DIRECTORY
========================================================= */

const uploadDirectory =
    process.env.DATA_DIR
        ? path.join(process.env.DATA_DIR, "uploads/projects")
        : path.join(__dirname, "../uploads/projects");



/* =========================================================
   CREATE DIRECTORY IF NEEDED
========================================================= */

if (
    !fs.existsSync(
        uploadDirectory
    )
) {

    fs.mkdirSync(
        uploadDirectory,
        {
            recursive:
                true
        }
    );

}



/* =========================================================
   SITE MEDIA DATABASE TABLE
========================================================= */

/*
    This table stores which uploaded media file
    is currently assigned to each website background.

    The table is created automatically.

    Existing database data is not affected.
*/

db.exec(`

    CREATE TABLE IF NOT EXISTS site_media (

        slot TEXT PRIMARY KEY,

        title TEXT,

        media_type TEXT,

        url TEXT,

        updated_at DATETIME
            DEFAULT CURRENT_TIMESTAMP

    )

`);



/* =========================================================
   VALID SITE MEDIA SLOTS
========================================================= */

const SITE_MEDIA_SLOTS = [

    "site_logo",

    "homepage_hero",

    "films_hero",

    "commercials_hero",

    "home_reel",

    "home_cta",

    "home_about_contact",

    "news_hero",

    "about_hero",

    "contact_hero"

];



/* =========================================================
   FILE STORAGE
========================================================= */

const storage =
    multer.diskStorage({

        destination:
            function (
                req,
                file,
                callback
            ) {

                callback(
                    null,
                    uploadDirectory
                );

            },


        filename:
            function (
                req,
                file,
                callback
            ) {

                const extension =
                    path.extname(
                        file.originalname
                    )
                    .toLowerCase();


                const baseName =
                    path.basename(
                        file.originalname,
                        extension
                    )
                    .replace(
                        /[^a-zA-Z0-9-_]/g,
                        "-"
                    )
                    .replace(
                        /-+/g,
                        "-"
                    )
                    .replace(
                        /^-+|-+$/g,
                        ""
                    )
                    .toLowerCase();


                const timestamp =
                    Date.now();


                const safeBaseName =
                    baseName ||
                    "media";


                callback(
                    null,
                    `${safeBaseName}-${timestamp}${extension}`
                );

            }

    });



/* =========================================================
   FILE FILTER
========================================================= */

const ALLOWED_MIME_TO_EXTENSIONS = {

    "image/jpeg": [".jpg", ".jpeg"],

    "image/png": [".png"],

    "image/webp": [".webp"],

    "image/gif": [".gif"],

    "video/mp4": [".mp4"],

    "video/webm": [".webm"],

    "video/quicktime": [".mov"]

};


function fileFilter(
    req,
    file,
    callback
) {

    const allowedExtensions =
        ALLOWED_MIME_TO_EXTENSIONS[
            file.mimetype
        ];


    const extension =
        path.extname(
            file.originalname
        )
        .toLowerCase();


    /*
        Both the declared MIME type and the
        file extension must be on the
        whitelist, and must agree with each
        other. A spoofed Content-Type alone
        (e.g. claiming image/png while
        uploading a .html file) is rejected.
    */

    if (
        allowedExtensions &&
        allowedExtensions.includes(
            extension
        )
    ) {

        callback(
            null,
            true
        );

    }

    else {

        callback(
            new multer.MulterError(
                "LIMIT_UNEXPECTED_FILE"
            )
        );

    }

}



/* =========================================================
   MULTER
========================================================= */

const MAX_UPLOAD_SIZE_MB =
    parseInt(process.env.MAX_UPLOAD_SIZE_MB, 10) || 2048;

const MAX_UPLOAD_SIZE_BYTES =
    MAX_UPLOAD_SIZE_MB * 1024 * 1024;

const MAX_UPLOAD_SIZE_LABEL =
    MAX_UPLOAD_SIZE_MB >= 1024
        ? `${(MAX_UPLOAD_SIZE_MB / 1024).toFixed(MAX_UPLOAD_SIZE_MB % 1024 === 0 ? 0 : 1)} GB`
        : `${MAX_UPLOAD_SIZE_MB} MB`;

const upload =
    multer({

        storage,

        fileFilter,

        limits: {

            /*
                Maximum file size:
                Configurable via MAX_UPLOAD_SIZE_MB, defaults to 2 GB (2048 MB)
            */

            fileSize:
                MAX_UPLOAD_SIZE_BYTES

        }

    });



/* =========================================================
   SINGLE MEDIA UPLOAD
========================================================= */

router.post(
    "/",
    requireAdmin,
    function (
        req,
        res
    ) {

        upload.single("media")(
            req,
            res,
            function (
                error
            ) {

                if (
                    error
                ) {

                    console.error(
                        "Multer upload error:",
                        error
                    );


                    if (
                        error instanceof
                        multer.MulterError
                    ) {

                        if (
                            error.code ===
                            "LIMIT_FILE_SIZE"
                        ) {

                            return res.status(
                                413
                            ).json({

                                success:
                                    false,

                                message:
                                    `File is too large. Maximum allowed size is ${MAX_UPLOAD_SIZE_LABEL}.`

                            });

                        }


                        if (
                            error.code ===
                            "LIMIT_UNEXPECTED_FILE"
                        ) {

                            return res.status(
                                400
                            ).json({

                                success:
                                    false,

                                message:
                                    "Only image and video files are allowed."

                            });

                        }


                        return res.status(
                            400
                        ).json({

                            success:
                                false,

                            message:
                                error.message ||
                                "Upload failed."

                        });

                    }


                    return res.status(
                        500
                    ).json({

                        success:
                            false,

                        message:
                            error.message ||
                            "Could not upload file."

                    });

                }


                try {

                    if (
                        !req.file
                    ) {

                        return res.status(
                            400
                        ).json({

                            success:
                                false,

                            message:
                                "No file uploaded."

                        });

                    }


                    const fileUrl =
                        `/uploads/projects/${req.file.filename}`;


                    console.log(
                        "File uploaded successfully:",
                        req.file.filename
                    );


                    return res.status(
                        201
                    ).json({

                        success:
                            true,

                        message:
                            "File uploaded successfully.",

                        url:
                            fileUrl,

                        filename:
                            req.file.filename,

                        originalName:
                            req.file.originalname,

                        mimeType:
                            req.file.mimetype,

                        size:
                            req.file.size

                    });

                }

                catch (
                    error
                ) {

                    console.error(
                        "Upload error:",
                        error
                    );


                    return res.status(
                        500
                    ).json({

                        success:
                            false,

                        message:
                            "Upload failed."

                    });

                }

            }
        );

    }
);



/* =========================================================
   SITE MEDIA — PUBLIC
   GET ALL ACTIVE BACKGROUNDS
========================================================= */

router.get(
    "/site",
    function (
        req,
        res
    ) {

        try {

            const media =
                db
                    .prepare(`

                        SELECT

                            slot,

                            title,

                            media_type,

                            url,

                            updated_at

                        FROM site_media

                        ORDER BY
                            slot ASC

                    `)
                    .all();


            return res.json({

                success:
                    true,

                media

            });

        }

        catch (
            error
        ) {

            console.error(
                "Get site media error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not load site media."

            });

        }

    }
);



/* =========================================================
   SITE MEDIA — ADMIN
   GET ALL BACKGROUNDS
========================================================= */

router.get(
    "/site/admin",
    requireAdmin,
    function (
        req,
        res
    ) {

        try {

            const media =
                db
                    .prepare(`

                        SELECT

                            slot,

                            title,

                            media_type,

                            url,

                            updated_at

                        FROM site_media

                        ORDER BY
                            slot ASC

                    `)
                    .all();


            return res.json({

                success:
                    true,

                media

            });

        }

        catch (
            error
        ) {

            console.error(
                "Get admin site media error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not load site media."

            });

        }

    }
);



/* =========================================================
   SITE MEDIA — ASSIGN BACKGROUND
========================================================= */

router.post(
    "/site",
    requireAdmin,
    function (
        req,
        res
    ) {

        try {

            const {

                slot,

                title,

                media_type,

                url

            } =
                req.body;


            /* =========================
               VALIDATION
            ========================== */

            if (
                !slot ||
                !SITE_MEDIA_SLOTS.includes(
                    slot
                )
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Invalid site media slot."

                });

            }


            if (
                !url ||
                !String(
                    url
                ).trim()
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Media URL is required."

                });

            }


            const cleanTitle =
                title
                    ? String(
                        title
                    ).trim()
                    : slot;


            const cleanMediaType =
                media_type === "image"
                    ? "image"
                    : "video";


            const cleanURL =
                String(
                    url
                ).trim();



            /* =========================
               UPSERT
            ========================== */

            db
                .prepare(`

                    INSERT INTO site_media (

                        slot,

                        title,

                        media_type,

                        url,

                        updated_at

                    )

                    VALUES (

                        ?,

                        ?,

                        ?,

                        ?,

                        CURRENT_TIMESTAMP

                    )

                    ON CONFLICT(slot)

                    DO UPDATE SET

                        title =
                            excluded.title,

                        media_type =
                            excluded.media_type,

                        url =
                            excluded.url,

                        updated_at =
                            CURRENT_TIMESTAMP

                `)
                .run(

                    slot,

                    cleanTitle,

                    cleanMediaType,

                    cleanURL

                );


            const media =
                db
                    .prepare(`

                        SELECT

                            slot,

                            title,

                            media_type,

                            url,

                            updated_at

                        FROM site_media

                        WHERE slot = ?

                    `)
                    .get(
                        slot
                    );


            console.log(
                "Site media assigned:",
                slot,
                cleanURL
            );


            return res.json({

                success:
                    true,

                message:
                    "Site background updated successfully.",

                media

            });

        }

        catch (
            error
        ) {

            console.error(
                "Assign site media error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not assign site media."

            });

        }

    }
);



/* =========================================================
   SITE MEDIA — REMOVE ASSIGNMENT
========================================================= */

router.delete(
    "/site/:slot",
    requireAdmin,
    function (
        req,
        res
    ) {

        try {

            const slot =
                req.params.slot;


            if (
                !SITE_MEDIA_SLOTS.includes(
                    slot
                )
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Invalid site media slot."

                });

            }


            db
                .prepare(`

                    DELETE FROM site_media

                    WHERE slot = ?

                `)
                .run(
                    slot
                );


            return res.json({

                success:
                    true,

                message:
                    "Site background assignment removed."

            });

        }

        catch (
            error
        ) {

            console.error(
                "Remove site media error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not remove site media."

            });

        }

    }
);



/* =========================================================
   DELETE MEDIA FILE
========================================================= */

router.delete(
    "/",
    requireAdmin,
    (req, res) => {

        try {

            const {
                filename
            } =
                req.body;


            if (
                !filename
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Filename is required."

                });

            }


            const safeFilename =
                path.basename(
                    filename
                );


            const filePath =
                path.join(
                    uploadDirectory,
                    safeFilename
                );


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
                    resolvedDirectory +
                    path.sep
                )
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Invalid filename."

                });

            }


            if (
                !fs.existsSync(
                    resolvedFile
                )
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "File not found."

                });

            }


            fs.unlinkSync(
                resolvedFile
            );


            console.log(
                "Deleted uploaded media:",
                safeFilename
            );


            return res.json({

                success:
                    true,

                message:
                    "File deleted successfully."

            });

        }

        catch (
            error
        ) {

            console.error(
                "Delete upload error:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Could not delete file."

                });

        }

    }
);



/* =========================================================
   EXPORT
========================================================= */

module.exports =
    router;