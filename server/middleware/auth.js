/*
    SAPPHIRE FILMS ENTERTAINMENT
    Authentication Middleware
*/


/* =========================
   REQUIRE ADMIN
========================= */

function requireAdmin(
    req,
    res,
    next
) {

    /* =========================
       CHECK SESSION
    ========================= */

    if (
        !req.session ||
        !req.session.admin
    ) {

        return res.status(401).json({

            success: false,

            message:
                "Authentication required."

        });

    }


    /* =========================
       CHECK ADMIN ROLE
    ========================= */

    if (
        req.session.admin.role !==
        "admin"
    ) {

        return res.status(403).json({

            success: false,

            message:
                "Administrator access required."

        });

    }


    /* =========================
       AUTHORIZED
    ========================= */

    next();

}


module.exports = {

    requireAdmin

};