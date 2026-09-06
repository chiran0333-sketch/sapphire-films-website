/*
    SAPPHIRE FILMS ENTERTAINMENT
    Authentication Routes
*/

const express = require("express");

const bcrypt =
    require("bcryptjs");

const crypto =
    require("crypto");

const path =
    require("path");

const Database =
    require("better-sqlite3");


const router =
    express.Router();


/* =========================
   DATABASE
========================= */

const db =
    require("../database/database.js");


/* =========================
   MAILER
========================= */

const {
    sendPasswordResetEmail
} = require("../utils/mailer.js");


/* =========================
   SESSION STORE ACCESS
========================= */

/*
    Used only to log out any existing
    logged-in sessions when a password is
    reset, so a stolen/leaked session cookie
    stops working immediately.
*/

let sessionsDB =
    null;


function getSessionsDB() {

    if (sessionsDB) {

        return sessionsDB;

    }


    sessionsDB =
        new Database(
            path.join(
                __dirname,
                "../database/sessions.db"
            )
        );


    return sessionsDB;

}


function destroyAllSessions() {

    try {

        getSessionsDB()
            .prepare(
                "DELETE FROM sessions"
            )
            .run();

    }

    catch (error) {

        console.error(
            "Could not clear sessions after password reset:",
            error.message
        );

    }

}


/* =========================
   LOGIN RATE LIMITER
========================= */

/*
    Simple in-memory protection against
    repeated login attempts.

    This is intentionally lightweight and
    requires no additional dependency.

    Production infrastructure can later
    add a reverse-proxy/WAF rate limiter
    as an additional layer.
*/

const loginAttempts =
    new Map();


const MAX_ATTEMPTS =
    10;


const WINDOW_MS =
    15 * 60 * 1000;


function getClientKey(req) {

    return (
        req.ip ||
        req.socket?.remoteAddress ||
        "unknown"
    );

}


function isRateLimited(
    req
) {

    const key =
        getClientKey(req);


    const now =
        Date.now();


    const record =
        loginAttempts.get(
            key
        );


    if (!record) {

        return false;

    }


    if (
        now -
        record.firstAttempt
        >
        WINDOW_MS
    ) {

        loginAttempts.delete(
            key
        );

        return false;

    }


    return (
        record.count >=
        MAX_ATTEMPTS
    );

}


function recordFailedLogin(
    req
) {

    const key =
        getClientKey(req);


    const now =
        Date.now();


    const record =
        loginAttempts.get(
            key
        );


    if (
        !record ||
        now -
            record.firstAttempt
            >
            WINDOW_MS
    ) {

        loginAttempts.set(
            key,
            {

                count: 1,

                firstAttempt:
                    now

            }
        );

        return;

    }


    record.count += 1;

}


function clearLoginAttempts(
    req
) {

    loginAttempts.delete(
        getClientKey(req)
    );

}


/* =========================
   CLEAN OLD RATE LIMIT DATA
========================= */

setInterval(
    () => {

        const now =
            Date.now();


        for (
            const [
                key,
                record
            ]
            of loginAttempts
        ) {

            if (
                now -
                record.firstAttempt
                >
                WINDOW_MS
            ) {

                loginAttempts.delete(
                    key
                );

            }

        }

    },
    WINDOW_MS
).unref();


/* =========================
   LOGIN
========================= */

router.post(
    "/login",
    (req, res) => {

        try {

            /* =========================
               RATE LIMIT
            ========================== */

            if (
                isRateLimited(
                    req
                )
            ) {

                return res.status(429).json({

                    success: false,

                    message:
                        "Too many login attempts. Please try again later."

                });

            }


            const email =
                typeof req.body.email ===
                    "string"
                    ?
                req.body.email
                    .trim()
                    .toLowerCase()
                    :
                "";


            const password =
                typeof req.body.password ===
                    "string"
                    ?
                req.body.password
                    :
                "";


            /* =========================
               VALIDATION
            ========================== */

            if (
                !email ||
                !password
            ) {

                recordFailedLogin(
                    req
                );


                return res.status(400).json({

                    success: false,

                    message:
                        "Email and password are required."

                });

            }


            /* =========================
               FIND ADMIN
            ========================== */

            const admin =
                db
                    .prepare(`
                        SELECT
                            id,
                            name,
                            email,
                            password,
                            role
                        FROM admins
                        WHERE LOWER(email) = ?
                        LIMIT 1
                    `)
                    .get(
                        email
                    );


            if (!admin) {

                recordFailedLogin(
                    req
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password."

                });

            }


            /* =========================
               CHECK PASSWORD
            ========================== */

            const passwordCorrect =
                bcrypt.compareSync(
                    password,
                    admin.password
                );


            if (
                !passwordCorrect
            ) {

                recordFailedLogin(
                    req
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password."

                });

            }


            /* =========================
               CHECK ROLE
            ========================== */

            if (
                admin.role !==
                "admin"
            ) {

                recordFailedLogin(
                    req
                );


                return res.status(403).json({

                    success: false,

                    message:
                        "This account does not have administrator access."

                });

            }


            /* =========================
               SUCCESS
            ========================== */

            clearLoginAttempts(
                req
            );


            /*
                Regenerate the session after
                authentication.

                This prevents session fixation.
            */

            req.session.regenerate(
                (error) => {

                    if (error) {

                        console.error(
                            "Session regeneration error:",
                            error
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Could not create secure login session."

                        });

                    }


                    /* =========================
                       CREATE SESSION
                    ========================== */

                    req.session.admin = {

                        id:
                            admin.id,

                        email:
                            admin.email,

                        name:
                            admin.name,

                        role:
                            admin.role

                    };


                    /* =========================
                       SAVE SESSION
                    ========================== */

                    req.session.save(
                        (saveError) => {

                            if (
                                saveError
                            ) {

                                console.error(
                                    "Session save error:",
                                    saveError
                                );


                                return res.status(500).json({

                                    success: false,

                                    message:
                                        "Could not save login session."

                                });

                            }


                            /* =========================
                               RESPONSE
                            ========================== */

                            return res.json({

                                success: true,

                                message:
                                    "Login successful.",

                                admin: {

                                    id:
                                        admin.id,

                                    name:
                                        admin.name,

                                    email:
                                        admin.email,

                                    role:
                                        admin.role

                                }

                            });

                        }
                    );

                }
            );

        }

        catch (error) {

            console.error(
                "Login error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Server error during login."

            });

        }

    }
);


/* =========================
   CHECK SESSION
========================= */

router.get(
    "/me",
    (req, res) => {

        if (
            !req.session ||
            !req.session.admin
        ) {

            return res.status(401).json({

                success: false,

                message:
                    "Not authenticated."

            });

        }


        return res.json({

            success: true,

            admin:
                req.session.admin

        });

    }
);


/* =========================
   LOGOUT
========================= */

router.post(
    "/logout",
    (req, res) => {

        if (
            !req.session
        ) {

            return res.json({

                success: true,

                message:
                    "Logged out successfully."

            });

        }


        req.session.destroy(
            (error) => {

                if (error) {

                    console.error(
                        "Logout error:",
                        error
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not log out."

                    });

                }


                /*
                    Remove the session cookie
                    from the browser.
                */

                res.clearCookie(
                    "sapphire.sid",
                    {

                        httpOnly:
                            true,

                        secure:
                            process.env.NODE_ENV ===
                            "production",

                        sameSite:
                            "lax"

                    }
                );


                return res.json({

                    success: true,

                    message:
                        "Logged out successfully."

                });

            }
        );

    }
);

/* =========================
   FORGOT PASSWORD RATE LIMITER
========================= */

const forgotPasswordAttempts =
    new Map();


const MAX_FORGOT_ATTEMPTS =
    5;


const FORGOT_WINDOW_MS =
    60 * 60 * 1000;


function isForgotPasswordRateLimited(
    req
) {

    const key =
        getClientKey(req);


    const now =
        Date.now();


    const record =
        forgotPasswordAttempts.get(
            key
        );


    if (!record) {

        forgotPasswordAttempts.set(
            key,
            {
                count: 1,
                firstAttempt: now
            }
        );

        return false;

    }


    if (
        now -
        record.firstAttempt
        >
        FORGOT_WINDOW_MS
    ) {

        forgotPasswordAttempts.set(
            key,
            {
                count: 1,
                firstAttempt: now
            }
        );

        return false;

    }


    record.count += 1;


    return (
        record.count >
        MAX_FORGOT_ATTEMPTS
    );

}


setInterval(
    () => {

        const now =
            Date.now();


        for (
            const [key, record]
            of forgotPasswordAttempts
        ) {

            if (
                now -
                record.firstAttempt
                >
                FORGOT_WINDOW_MS
            ) {

                forgotPasswordAttempts.delete(
                    key
                );

            }

        }

    },
    FORGOT_WINDOW_MS
).unref();



/* =========================
   FORGOT PASSWORD
========================= */

router.post(
    "/forgot-password",
    async (req, res) => {

        try {

            if (
                isForgotPasswordRateLimited(
                    req
                )
            ) {

                return res.status(429).json({

                    success: false,

                    message:
                        "Too many requests. Please try again later."

                });

            }


            const email =
                typeof req.body.email === "string"
                    ? req.body.email.trim().toLowerCase()
                    : "";


            /*
                Always respond with the same
                generic message, whether or not
                the email exists. This prevents
                attackers from discovering valid
                admin accounts.
            */

            const genericResponse = {

                success: true,

                message:
                    "If that email is registered, a reset link has been sent."

            };


            if (!email) {

                return res.json(
                    genericResponse
                );

            }


            const admin =
                db
                    .prepare(
                        "SELECT id, email FROM admins WHERE LOWER(email) = ?"
                    )
                    .get(
                        email
                    );


            if (!admin) {

                return res.json(
                    genericResponse
                );

            }


            const rawToken =
                crypto
                    .randomBytes(32)
                    .toString("hex");


            const tokenHash =
                crypto
                    .createHash("sha256")
                    .update(rawToken)
                    .digest("hex");


            const expiresAt =
                new Date(
                    Date.now() +
                    30 * 60 * 1000
                ).toISOString();


            db
                .prepare(`
                    INSERT INTO password_resets (
                        admin_id,
                        token_hash,
                        expires_at
                    )

                    VALUES (
                        ?, ?, ?
                    )
                `)
                .run(
                    admin.id,
                    tokenHash,
                    expiresAt
                );


            const frontendBase =
                process.env.FRONTEND_URL ||
                "http://localhost:5173";


            const resetURL =
                `${frontendBase}/admin/reset-password.html?token=${rawToken}`;


            try {

                await sendPasswordResetEmail(
                    admin.email,
                    resetURL
                );

            }

            catch (mailError) {

                console.error(
                    "Password reset email error:",
                    mailError.message
                );


                return res.status(500).json({

                    success: false,

                    message:
                        "Could not send the reset email. Email sending is not configured yet."

                });

            }


            return res.json(
                genericResponse
            );

        }

        catch (error) {

            console.error(
                "Forgot password error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Server error while processing the request."

            });

        }

    }

);



/* =========================
   RESET PASSWORD
========================= */

router.post(
    "/reset-password",
    async (req, res) => {

        try {

            const token =
                typeof req.body.token === "string"
                    ? req.body.token
                    : "";


            const newPassword =
                typeof req.body.password === "string"
                    ? req.body.password
                    : "";


            if (
                !token ||
                !newPassword
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "A reset token and new password are required."

                });

            }


            if (
                newPassword.length < 8
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Password must be at least 8 characters."

                });

            }


            const tokenHash =
                crypto
                    .createHash("sha256")
                    .update(token)
                    .digest("hex");


            const resetRecord =
                db
                    .prepare(`
                        SELECT
                            id,
                            admin_id,
                            expires_at,
                            used

                        FROM password_resets

                        WHERE token_hash = ?
                    `)
                    .get(
                        tokenHash
                    );


            if (
                !resetRecord ||
                resetRecord.used ||
                new Date(resetRecord.expires_at) < new Date()
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "This reset link is invalid or has expired."

                });

            }


            const passwordHash =
                bcrypt.hashSync(
                    newPassword,
                    12
                );


            db
                .prepare(
                    "UPDATE admins SET password = ? WHERE id = ?"
                )
                .run(
                    passwordHash,
                    resetRecord.admin_id
                );


            db
                .prepare(
                    "UPDATE password_resets SET used = 1 WHERE id = ?"
                )
                .run(
                    resetRecord.id
                );


            /*
                Log out any existing sessions so a
                leaked/stolen session cookie can't
                keep working after the password changes.
            */

            destroyAllSessions();


            return res.json({

                success: true,

                message:
                    "Your password has been updated. You can now log in."

            });

        }

        catch (error) {

            console.error(
                "Reset password error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Server error while resetting the password."

            });

        }

    }

);



module.exports =
    router;