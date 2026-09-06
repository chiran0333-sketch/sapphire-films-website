/*
    SAPPHIRE FILMS ENTERTAINMENT
    Admin Account Creator
*/

require("dotenv").config();

const bcrypt = require("bcryptjs");

const db = require("./database/database.js");


/* =========================
   ADMIN DETAILS
========================= */

const adminName =
    process.env.ADMIN_NAME ||
    "Sapphire Admin";

const adminEmail =
    process.env.ADMIN_EMAIL;

const adminPassword =
    process.env.ADMIN_PASSWORD;


/* =========================
   VALIDATION
========================= */

if (
    !adminEmail ||
    !adminPassword
) {

    console.error("");

    console.error(
        "ERROR: Admin credentials are missing."
    );

    console.error("");

    console.error(
        "Add ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD to .env"
    );

    console.error("");

    process.exit(1);

}


if (adminPassword.length < 8) {

    console.error("");

    console.error(
        "ERROR: Admin password must contain at least 8 characters."
    );

    console.error("");

    process.exit(1);

}


/* =========================
   CHECK EXISTING ADMIN
========================= */

const existingAdmin =
    db.prepare(
        "SELECT id FROM admins WHERE email = ?"
    ).get(adminEmail);


if (existingAdmin) {

    console.error("");

    console.error(
        "An admin with this email already exists."
    );

    console.error("");

    process.exit(1);

}


/* =========================
   HASH PASSWORD
========================= */

const passwordHash =
    bcrypt.hashSync(
        adminPassword,
        12
    );


/* =========================
   CREATE ADMIN
========================= */

const createAdmin =
    db.prepare(`
        INSERT INTO admins
        (
            email,
            password,
            name,
            role
        )
        VALUES
        (
            ?,
            ?,
            ?,
            ?
        )
    `);


createAdmin.run(

    adminEmail,

    passwordHash,

    adminName,

    "admin"

);


/* =========================
   SUCCESS
========================= */

console.log("");

console.log(
    "================================"
);

console.log(
    " SAPPHIRE ADMIN CREATED"
);

console.log(
    "================================"
);

console.log(
    `Name: ${adminName}`
);

console.log(
    `Email: ${adminEmail}`
);

console.log(
    "Password: ********"
);

console.log(
    "================================"
);

console.log("");