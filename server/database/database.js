/*
    SAPPHIRE FILMS ENTERTAINMENT
    SQLite Database
*/

const Database = require("better-sqlite3");
const path = require("path");


/* =========================
   DATABASE LOCATION
========================= */

const fs = require("fs");

const databasePath =
    process.env.DATA_DIR 
        ? path.join(process.env.DATA_DIR, "sapphire.db")
        : path.join(__dirname, "sapphire.db");

const dbDir = path.dirname(databasePath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}


/* =========================
   CREATE DATABASE
========================= */

const db =
    new Database(
        databasePath
    );


/* =========================
   DATABASE SETTINGS
========================= */

db.pragma(
    "journal_mode = WAL"
);


/* =========================
   ADMINS TABLE
========================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS admins (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        email TEXT UNIQUE NOT NULL,

        password TEXT NOT NULL,

        name TEXT NOT NULL,

        role TEXT DEFAULT 'admin',

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


/* =========================================================
   PASSWORD RESETS
========================================================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS password_resets (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        admin_id INTEGER NOT NULL,

        token_hash TEXT NOT NULL,

        expires_at DATETIME NOT NULL,

        used INTEGER DEFAULT 0,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (admin_id) REFERENCES admins(id)

    );
`);


/* =========================
   PROJECTS TABLE
========================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS projects (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        title TEXT NOT NULL,

        slug TEXT UNIQUE NOT NULL,

        category TEXT NOT NULL,

        year INTEGER,

        description TEXT,

        thumbnail_url TEXT,

        hero_image_url TEXT,

        trailer_url TEXT,

        featured INTEGER DEFAULT 0,

        status TEXT DEFAULT 'published',

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


/* =========================
   NEWS TABLE
========================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS news (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        title TEXT NOT NULL,

        slug TEXT UNIQUE NOT NULL,

        description TEXT,

        image_url TEXT,

        video_url TEXT,

        external_url TEXT,

        published INTEGER DEFAULT 1,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


/* =========================================================
   NEWS TABLE MIGRATION
   Adds new media columns to existing databases
========================================================= */

function addColumnIfMissing(
    tableName,
    columnName,
    columnDefinition
) {

    const columns =
        db
            .prepare(
                `PRAGMA table_info(${tableName})`
            )
            .all();


    const exists =
        columns.some(
            column =>
                column.name === columnName
        );


    if (
        !exists
    ) {

        db.exec(
            `
                ALTER TABLE
                    ${tableName}

                ADD COLUMN
                    ${columnName}
                    ${columnDefinition}
            `
        );


        console.log(
            `Added column ${columnName} to ${tableName}.`
        );

    }

}


/* =========================
   NEWS MEDIA COLUMNS
========================= */

addColumnIfMissing(
    "news",
    "video_url",
    "TEXT"
);


addColumnIfMissing(
    "news",
    "external_url",
    "TEXT"
);


/* =========================
   MEDIA TABLE
========================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS media (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        filename TEXT NOT NULL,

        original_name TEXT,

        file_type TEXT,

        file_size INTEGER,

        file_url TEXT,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


/* =========================================================
   MEDIA TABLE MIGRATION
   Adds title / category / external columns
========================================================= */

addColumnIfMissing(
    "media",
    "title",
    "TEXT"
);


addColumnIfMissing(
    "media",
    "category",
    "TEXT"
);


addColumnIfMissing(
    "media",
    "is_external",
    "INTEGER DEFAULT 0"
);


/* =========================================================
   MAVERICK UNIT / TEAM MEMBERS
========================================================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS team_members (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT NOT NULL,

        role TEXT,

        bio TEXT,

        image_url TEXT,

        display_order INTEGER DEFAULT 0,

        published INTEGER DEFAULT 1,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


/* =========================
   TEAM MEMBER MIGRATIONS
========================= */

addColumnIfMissing(
    "team_members",
    "role",
    "TEXT"
);


addColumnIfMissing(
    "team_members",
    "bio",
    "TEXT"
);


addColumnIfMissing(
    "team_members",
    "image_url",
    "TEXT"
);


addColumnIfMissing(
    "team_members",
    "display_order",
    "INTEGER DEFAULT 0"
);


addColumnIfMissing(
    "team_members",
    "published",
    "INTEGER DEFAULT 1"
);


addColumnIfMissing(
    "team_members",
    "updated_at",
    "DATETIME DEFAULT CURRENT_TIMESTAMP"
);


/* =========================================================
   SITE CONTENT
   Editable headings for each public page
========================================================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS site_content (

        page_key TEXT PRIMARY KEY,

        heading TEXT,

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


addColumnIfMissing(
    "site_content",
    "font_size",
    "TEXT"
);


addColumnIfMissing(
    "site_content",
    "alignment",
    "TEXT"
);


/* =========================================================
   CONTACT INFO TABLE
   Editable emails and location
========================================================= */

db.exec(`
    CREATE TABLE IF NOT EXISTS contact_info (

        key TEXT PRIMARY KEY,

        value TEXT,

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );
`);


/* =========================
   DATABASE READY
========================= */

console.log(
    "SQLite database initialized."
);


/* =========================
   EXPORT DATABASE
========================= */

module.exports =
    db;