/*
    SAPPHIRE FILMS ENTERTAINMENT
    BACKUP SCRIPT

    Copies the SQLite database files and the
    uploads folder into a timestamped backup
    directory.

    Run manually:

        node server/backup.js

    Or wire it into a scheduled task/cron job
    on your host once deployed, e.g. daily.
*/

const fs =
    require("fs");

const path =
    require("path");


const timestamp =
    new Date()
        .toISOString()
        .replace(/[:.]/g, "-");


const backupDir =
    path.join(
        __dirname,
        "..",
        "backups",
        timestamp
    );


fs.mkdirSync(
    backupDir,
    { recursive: true }
);


const databaseDir =
    path.join(
        __dirname,
        "database"
    );


const uploadsDir =
    path.join(
        __dirname,
        "uploads"
    );


if (
    fs.existsSync(databaseDir)
) {

    fs.cpSync(
        databaseDir,
        path.join(backupDir, "database"),
        { recursive: true }
    );

    console.log(
        "Backed up database ->",
        path.join(backupDir, "database")
    );

}


if (
    fs.existsSync(uploadsDir)
) {

    fs.cpSync(
        uploadsDir,
        path.join(backupDir, "uploads"),
        { recursive: true }
    );

    console.log(
        "Backed up uploads ->",
        path.join(backupDir, "uploads")
    );

}


console.log(
    "Backup complete:",
    backupDir
);
