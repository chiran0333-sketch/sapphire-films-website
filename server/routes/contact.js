/*
    SAPPHIRE FILMS ENTERTAINMENT
    CONTACT INFORMATION API
*/

const express = require("express");

const router = express.Router();

const {
    requireAdmin
} = require("../middleware/auth.js");

const db = require("../database/database.js");


/* =========================================================
   CONTACT INFO TABLE SETUP
========================================================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS contact_info (
        key TEXT PRIMARY KEY,
        value TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);


/* =========================================================
   DEFAULT CONTACT VALUES
========================================================= */

const DEFAULT_CONTACT = {
    general_email: "shaikmunavvarhameed@gmail.com",
    films_email: "hello@sapphirefilmsentertainment.com",
    location: "Bengaluru, Karnataka, India",
    short_location: "BENGALURU / INDIA"
};

const ALLOWED_KEYS = [
    "general_email",
    "films_email",
    "location",
    "short_location"
];


/* =========================================================
   HELPER: VALIDATE EMAIL
========================================================= */

function isValidEmail(email) {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


/* =========================================================
   GET CONTACT INFO
   PUBLIC
========================================================= */

router.get(
    "/",
    (req, res) => {
        try {
            const rows = db
                .prepare(`
                    SELECT key, value
                    FROM contact_info
                `)
                .all();

            const contact = { ...DEFAULT_CONTACT };

            rows.forEach(row => {
                if (ALLOWED_KEYS.includes(row.key)) {
                    contact[row.key] = row.value !== null && row.value !== undefined ? row.value : DEFAULT_CONTACT[row.key];
                }
            });

            return res.json({
                success: true,
                contact
            });
        } catch (error) {
            console.error("Get contact info error:", error);

            return res.status(500).json({
                success: false,
                message: "Could not load contact information."
            });
        }
    }
);


/* =========================================================
   UPDATE ALL CONTACT INFO
   ADMIN
========================================================= */

router.put(
    "/",
    requireAdmin,
    (req, res) => {
        try {
            const data = req.body || {};

            const generalEmail = typeof data.general_email === "string" ? data.general_email.trim() : null;
            const filmsEmail = typeof data.films_email === "string" ? data.films_email.trim() : null;
            const location = typeof data.location === "string" ? data.location.trim() : null;
            const shortLocation = typeof data.short_location === "string" ? data.short_location.trim() : null;

            if (generalEmail && !isValidEmail(generalEmail)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid General Email address."
                });
            }

            if (filmsEmail && !isValidEmail(filmsEmail)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Films Entertainment Email address."
                });
            }

            const upsertStmt = db.prepare(`
                INSERT INTO contact_info (key, value, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key)
                DO UPDATE SET
                    value = excluded.value,
                    updated_at = CURRENT_TIMESTAMP
            `);

            const updates = [
                { key: "general_email", value: generalEmail !== null ? generalEmail : DEFAULT_CONTACT.general_email },
                { key: "films_email", value: filmsEmail !== null ? filmsEmail : DEFAULT_CONTACT.films_email },
                { key: "location", value: location !== null ? location : DEFAULT_CONTACT.location },
                { key: "short_location", value: shortLocation !== null ? shortLocation : DEFAULT_CONTACT.short_location }
            ];

            const saveTransaction = db.transaction((items) => {
                for (const item of items) {
                    upsertStmt.run(item.key, item.value);
                }
            });

            saveTransaction(updates);

            const updatedContact = { ...DEFAULT_CONTACT };
            updates.forEach(u => {
                updatedContact[u.key] = u.value;
            });

            return res.json({
                success: true,
                message: "Contact information updated successfully.",
                contact: updatedContact
            });
        } catch (error) {
            console.error("Update contact info error:", error);

            return res.status(500).json({
                success: false,
                message: "Could not update contact information."
            });
        }
    }
);


/* =========================================================
   UPDATE INDIVIDUAL CONTACT FIELD
   ADMIN
========================================================= */

router.put(
    "/:key",
    requireAdmin,
    (req, res) => {
        try {
            const key = String(req.params.key || "").trim().toLowerCase();

            if (!ALLOWED_KEYS.includes(key)) {
                return res.status(400).json({
                    success: false,
                    message: "Unknown contact field key."
                });
            }

            const value = typeof req.body.value === "string" ? req.body.value.trim() : "";

            if ((key === "general_email" || key === "films_email") && value && !isValidEmail(value)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid email address for ${key}.`
                });
            }

            db.prepare(`
                INSERT INTO contact_info (key, value, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key)
                DO UPDATE SET
                    value = excluded.value,
                    updated_at = CURRENT_TIMESTAMP
            `).run(key, value || DEFAULT_CONTACT[key]);

            return res.json({
                success: true,
                message: "Contact field updated.",
                key,
                value: value || DEFAULT_CONTACT[key]
            });
        } catch (error) {
            console.error("Update contact field error:", error);

            return res.status(500).json({
                success: false,
                message: "Could not update contact field."
            });
        }
    }
);


module.exports = router;

