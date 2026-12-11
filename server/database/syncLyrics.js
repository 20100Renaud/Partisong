const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

const dbPath = path.resolve(__dirname, "../data/songs.db");
const seedPath = path.resolve(__dirname, "../../data/lyricsSeed.json");

const lyricsSeed = JSON.parse(fs.readFileSync(seedPath, "utf8"));

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");

  db.get(
    "SELECT id FROM songs WHERE title = ? AND artist = ?",
    ["Partons vite", "Kaolin"],
    (err, song) => {
      if (err) {
        console.error(err);
        return close(1);
      }

      if (!song) {
        console.error("Song 'Partons vite' not found.");
        return close(1);
      }

      db.all(
        "SELECT id, label, position FROM progressions WHERE song_id = ? ORDER BY position",
        [song.id],
        (err, progressions) => {
          if (err) {
            console.error(err);
            return close(1);
          }

          // Les IDs du JSON correspondent aux positions 1, 2, 3...
          const progressionMap = Object.fromEntries(
            progressions.map((p, index) => [String(index + 1), p.id]),
          );

          db.run("BEGIN TRANSACTION", (err) => {
            if (err) {
              console.error(err);
              return close(1);
            }

            db.run(
              "DELETE FROM lyrics_blocks WHERE song_id = ?",
              [song.id],
              (err) => {
                if (err) {
                  console.error(err);
                  return rollback();
                }

                const stmt = db.prepare(`
                  INSERT INTO lyrics_blocks (
                    song_id,
                    progression_id,
                    content,
                    position,
                    show_chords,
                    mb,
                    display_label
                  )
                  VALUES (?, ?, ?, ?, ?, ?, ?)
                `);

                let failed = false;

                for (const block of lyricsSeed) {
                  const progressionId = progressionMap[block.progression];

                  if (!progressionId) {
                    console.error(
                      `Progression not found: ${block.progression}`,
                    );
                    failed = true;
                    break;
                  }

                  stmt.run([
                    song.id,
                    progressionId,
                    block.content,
                    block.position,
                    block.show_chords,
                    block.mb,
                    block.display_label,
                  ]);
                }

                stmt.finalize((err) => {
                  if (err || failed) {
                    console.error(err || "Seed synchronization failed.");
                    return rollback();
                  }

                  db.run("COMMIT", (err) => {
                    if (err) {
                      console.error(err);
                      return rollback();
                    }

                    console.log(
                      `Successfully synchronized ${lyricsSeed.length} lyrics blocks.`,
                    );

                    close(0);
                  });
                });
              },
            );
          });

          function rollback() {
            db.run("ROLLBACK", () => close(1));
          }
        },
      );
    },
  );
});

function close(code) {
  db.close(() => {
    process.exitCode = code;
  });
}
