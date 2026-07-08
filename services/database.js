const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "data");

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

const db = new sqlite3.Database(path.join(dataDir, "placements.db"));

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS placements (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            title TEXT,

            date TEXT,

            pdf TEXT UNIQUE,

            created_at DATETIME DEFAULT CURRENT_TIMESTAMP

        )
    `);

});

function exists(pdf) {

    return new Promise((resolve, reject) => {

        db.get(
            "SELECT id FROM placements WHERE pdf=?",
            [pdf],
            (err, row) => {

                if (err) return reject(err);

                resolve(!!row);

            }
        );

    });

}

function insert(placement) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            INSERT INTO placements(title,date,pdf)
            VALUES(?,?,?)
        `,
            [
                placement.title,
                placement.date,
                placement.pdf
            ],
            function (err) {

                if (err) return reject(err);

                resolve(this.lastID);

            }
        );

    });

}

function close() {

    db.close(() => {

        console.log("Database Closed");

    });

}

module.exports = {
    exists,
    insert,
    close
};
