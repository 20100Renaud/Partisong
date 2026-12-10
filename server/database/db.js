const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

const { DEFAULT_GROOVE } = require("../../shared/groove.js");
const lyricsSeedPath = path.resolve(__dirname, "../../data/lyricsSeed.json");
const lyricsSeed = JSON.parse(fs.readFileSync(lyricsSeedPath, "utf8"));

const dbPath = path.resolve(__dirname, "../data/songs.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

db.run("PRAGMA foreign_keys = ON");

// const themes = [
//   {
//     name: "red",
//     textColor: "text-red-500",
//     borderColor: "border-red-500",
//     bgColor: "bg-red-500/10",
//     badgeColor: "bg-red-500",
//   },
//   {
//     name: "green",
//     textColor: "text-green-500",
//     borderColor: "border-green-500",
//     bgColor: "bg-green-500/10",
//     badgeColor: "bg-green-500",
//   },
//   {
//     name: "blue",
//     textColor: "text-blue-500",
//     borderColor: "border-blue-500",
//     bgColor: "bg-blue-500/10",
//     badgeColor: "bg-blue-500",
//   },
//   {
//     name: "purple",
//     textColor: "text-purple-500",
//     borderColor: "border-purple-500",
//     bgColor: "bg-purple-500/10",
//     badgeColor: "bg-purple-500",
//   },
//   {
//     name: "yellow",
//     textColor: "text-yellow-500",
//     borderColor: "border-yellow-500",
//     bgColor: "bg-yellow-500/10",
//     badgeColor: "bg-yellow-500",
//   },
// ];

const progressionSeed = [
  {
    id: 1,
    label: "Intro",
    theme: "red",
    chords: ["C", "Em", "Am", "Gx2"],
  },
  {
    id: 2,
    label: "Couplet 1",
    theme: "yellow",
    chords: ["C", "Em", "Am", "G"],
  },
  {
    id: 3,
    label: "Couplet 2",
    theme: "green",
    chords: ["Dm", "G", "Am", "G"],
  },
  {
    id: 4,
    label: "Refrain 1",
    theme: "blue",
    chords: ["Am", "Em", "Am", "Em"],
  },
  {
    id: 5,
    label: "Refrain 2",
    theme: "purple",
    chords: ["Dm", "G", "G", "Gx2"],
  },
  {
    id: 6,
    label: "Final",
    theme: "purple",
    chords: ["C", "Em", "Am", "Gx2"],
  },
];

function seedDatabase() {
  // SONG
  db.run(
    `
    INSERT INTO songs (title, artist, capo)
    VALUES (?, ?, ?)
  `,
    ["Partons vite", "Kaolin", 3],
    function (err) {
      if (err) return console.error(err);

      const songId = this.lastID;

      // GROOVE
      db.run(
        `
        INSERT INTO groove
        (song_id, beats, pattern, strumming)
        VALUES (?, ?, ?, ?)
      `,
        [
          songId,
          JSON.stringify(DEFAULT_GROOVE.beats),
          JSON.stringify(DEFAULT_GROOVE.pattern),
          JSON.stringify(DEFAULT_GROOVE.strumming),
        ],
      );

      const progressionIds = [];
      let completed = 0;

      // PROGRESSIONS
      progressionSeed.forEach((p, index) => {
        db.run(
          `
          INSERT INTO progressions
          (
            song_id,
            label,
            position,
            theme
          )
          VALUES (?, ?, ?, ?)
        `,
          [songId, p.label, index, p.theme],
          function (err) {
            if (err) return console.error(err);

            const progressionId = this.lastID;
            progressionIds[index] = progressionId;

            // CHORDS
            p.chords.forEach((chord, chordIndex) => {
              db.run(
                `
                INSERT INTO chords
                (progression_id, value, position)
                VALUES (?, ?, ?)
              `,
                [progressionId, chord, chordIndex],
              );
            });

            completed++;

            // LYRICS BLOCKS
            if (completed === progressionSeed.length) {
              lyricsSeed.forEach((block) => {
                const progressionId = progressionIds.find(
                  (id, index) =>
                    progressionSeed[index].label === block.progression,
                );

                if (!progressionId) {
                  console.warn(
                    `No progression found for "${block.progression}"`,
                  );
                  return;
                }

                db.run(
                  `
                  INSERT INTO lyrics_blocks
                  (
                    song_id,
                    progression_id,
                    content,
                    position,
                    show_chords,
                    mb,
                    display_label
                  )
                  VALUES (?, ?, ?, ?, ?, ?, ?)
                  `,
                  [
                    songId,
                    progressionId,
                    block.content,
                    block.position,
                    block.show_chords,
                    block.mb,
                    block.display_label,
                  ],
                );
              });
            }
          },
        );
      });
    },
  );
}

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS songs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      capo INTEGER,
      notes TEXT DEFAULT '',
      column_count INTEGER DEFAULT 2
    )
  `);

  db.run(`
  CREATE TABLE IF NOT EXISTS progressions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    song_id INTEGER NOT NULL,
    label TEXT,
    position INTEGER,
    theme TEXT,

    FOREIGN KEY(song_id) REFERENCES songs(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS chords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      progression_id INTEGER NOT NULL,
      value TEXT,
      position INTEGER,

      FOREIGN KEY(progression_id) REFERENCES progressions(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS lyrics_blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      song_id INTEGER NOT NULL,
      progression_id INTEGER,
      content TEXT,
      content_type TEXT DEFAULT 'text',
      position INTEGER,
      show_chords INTEGER DEFAULT 0,
      mb INTEGER DEFAULT 4,
      display_label TEXT,

      FOREIGN KEY(song_id) REFERENCES songs(id) ON DELETE CASCADE,
      FOREIGN KEY(progression_id) REFERENCES progressions(id) ON DELETE SET NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS groove (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      song_id INTEGER NOT NULL,
      beats TEXT,
      pattern TEXT,
      strumming TEXT,

      FOREIGN KEY(song_id) REFERENCES songs(id) ON DELETE CASCADE
    )
  `);

  db.run(`ALTER TABLE songs ADD COLUMN notes TEXT DEFAULT ''`, (err) => {
    if (err && !err.message.includes("duplicate column name")) {
      console.error(err);
    }
  });

  db.run(`ALTER TABLE songs ADD COLUMN has_groove INTEGER DEFAULT 1`, (err) => {
    if (err && !err.message.includes("duplicate column name")) {
      console.error(err);
    }
  });

  db.run(
    `ALTER TABLE songs ADD COLUMN column_count INTEGER DEFAULT 2`,
    (err) => {
      if (err && !err.message.includes("duplicate column name")) {
        console.error(err);
      }
    },
  );

  db.run(
    `ALTER TABLE lyrics_blocks ADD COLUMN content_type TEXT DEFAULT 'text'`,
    (err) => {
      if (err && !err.message.includes("duplicate column name")) {
        console.error(err);
      }
    },
  );

  db.run(
    `ALTER TABLE progressions ADD COLUMN show_in_header INTEGER DEFAULT 1`,
    (err) => {
      if (err && !err.message.includes("duplicate column name")) {
        console.error(err);
      }
    },
  );

  db.get("SELECT COUNT(*) as count FROM songs", (err, row) => {
    if (row.count === 0) {
      seedDatabase();
    }
  });
});
module.exports = db;
