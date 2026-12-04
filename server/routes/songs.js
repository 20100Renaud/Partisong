const express = require("express");
const router = express.Router();
const db = require("../database/db");

// GET ALL SONGS
router.get("/", (req, res) => {
  db.all(
    `
    SELECT *
    FROM songs
    ORDER BY id DESC
    `,
    [],
    (err, songs) => {
      if (err) {
        return res.status(500).json(err);
      }

      return res.json(
        songs.map((song) => ({
          ...song,
          hasGroove: Boolean(song.has_groove),
          columnCount: song.column_count ?? 2,
        })),
      );
    },
  );
});

// GET SONG BY ID
router.get("/:id", (req, res) => {
  const songId = req.params.id;

  db.get(`SELECT * FROM songs WHERE id = ?`, [songId], (err, song) => {
    if (err) return res.status(500).json(err);
    if (!song) return res.status(404).json({ error: "Song not found" });

    db.all(
      `SELECT * FROM progressions WHERE song_id = ? ORDER BY position`,
      [songId],
      (err, progressions) => {
        if (err) return res.status(500).json(err);

        db.all(
          `SELECT * FROM chords WHERE progression_id IN
          (SELECT id FROM progressions WHERE song_id = ?)`,
          [songId],
          (err, chords) => {
            if (err) return res.status(500).json(err);

            db.all(
              `SELECT * FROM lyrics_blocks WHERE song_id = ? ORDER BY position`,
              [songId],
              (err, lyricsBlocks) => {
                if (err) return res.status(500).json(err);

                db.get(
                  `SELECT * FROM groove WHERE song_id = ?`,
                  [songId],
                  (err, grooveRow) => {
                    if (err) return res.status(500).json(err);

                    // Build progression map
                    const progressionMap = new Map(
                      progressions.map((p) => [
                        p.id,
                        { ...p, chords: [], lyricsBlocks: [] },
                      ]),
                    );

                    // attach chords
                    chords.forEach((c) => {
                      const p = progressionMap.get(c.progression_id);
                      if (p) {
                        p.chords.push({
                          id: c.id,
                          value: c.value,
                          position: c.position,
                        });
                      }
                    });

                    // attach lyrics blocks
                    lyricsBlocks.forEach((l) => {
                      const p = progressionMap.get(l.progression_id);
                      if (p) {
                        p.lyricsBlocks.push(l);
                      }
                    });

                    // finalize
                    const enrichedProgressions = Array.from(
                      progressionMap.values(),
                    ).map((p) => ({
                      ...p,
                      chords: p.chords.sort((a, b) => a.position - b.position),
                      lyricsBlocks: p.lyricsBlocks.sort(
                        (a, b) => a.position - b.position,
                      ),
                    }));

                    res.json({
                      ...song,
                      hasGroove: Boolean(song.has_groove),
                      columnCount: song.column_count ?? 2,
                      progressions: enrichedProgressions,
                      groove: grooveRow
                        ? {
                            ...grooveRow,
                            beats: JSON.parse(grooveRow.beats || "[]"),
                            pattern: JSON.parse(grooveRow.pattern || "[]"),
                            strumming: JSON.parse(grooveRow.strumming || "[]"),
                          }
                        : {
                            beats: [],
                            pattern: [],
                            strumming: [],
                          },
                    });
                  },
                );
              },
            );
          },
        );
      },
    );
  });
});

// Update song
router.patch("/:id", (req, res) => {
  const { id } = req.params;
  const allowedFields = [
    "title",
    "artist",
    "capo",
    "notes",
    "hasGroove",
    "columnCount",
  ];

  const updates = [];
  const values = [];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      const dbField =
        {
          hasGroove: "has_groove",
          columnCount: "column_count",
        }[field] || field;

      updates.push(`${dbField} = ?`);

      values.push(
        field === "hasGroove" ? (req.body[field] ? 1 : 0) : req.body[field],
      );
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({
      error: "No valid fields to update",
    });
  }

  values.push(id);

  db.run(
    `UPDATE songs SET ${updates.join(", ")} WHERE id = ?`,
    values,
    function (err) {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        updated: this.changes,
      });
    },
  );
});

// Update groove
router.patch("/:id/groove", (req, res) => {
  const { id } = req.params;
  const { beats, pattern, strumming } = req.body;

  db.run(
    `
    UPDATE groove
    SET beats = ?, pattern = ?, strumming = ?
    WHERE song_id = ?
    `,
    [
      JSON.stringify(beats),
      JSON.stringify(pattern),
      JSON.stringify(strumming),
      id,
    ],
    function (err) {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        updated: this.changes,
      });
    },
  );
});

// Create a new song
router.post("/", (req, res) => {
  const { title, artist, capo, columnCount = 2 } = req.body;

  const grooveSeed = {
    beats: ["1", "2", "3", "4", "5", "6", "7", "8"],
    pattern: ["B", "", "x", "", "", "x", "x", "x"],
    strumming: ["↓", "↑", "↓", "↑", "↓", "↑", "↓", "↑"],
  };

  const defaultProgressions = [
    {
      label: "Intro",
      position: 1,
      theme: "yellow",
      content: " ",
    },
    {
      label: "Couplet 1",
      position: 2,
      theme: "red",
      content: "Couplet 1",
    },
    {
      label: "Couplet 2",
      position: 3,
      theme: "green",
      content: "Couplet 2",
    },
    {
      label: "Refrain",
      position: 4,
      theme: "blue",
      content: "Refrain",
    },
    {
      label: "Final",
      position: 5,
      theme: "yellow",
      content: " ",
    },
  ];

  db.run(
    `
    INSERT INTO songs (title, artist, capo, column_count)
    VALUES (?, ?, ?, ?)
    `,
    [title || "Nouvelle chanson", artist || "Artiste", capo ?? 0, columnCount],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
      }

      const songId = this.lastID;

      // Create default groove
      db.run(
        `
        INSERT INTO groove
        (song_id, beats, pattern, strumming)
        VALUES (?, ?, ?, ?)
        `,
        [
          songId,
          JSON.stringify(grooveSeed.beats),
          JSON.stringify(grooveSeed.pattern),
          JSON.stringify(grooveSeed.strumming),
        ],
        function (err) {
          if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
          }

          // Create default progressions
          const progressionStmt = db.prepare(`
            INSERT INTO progressions
            (song_id, label, position, theme)
            VALUES (?, ?, ?, ?)
          `);

          defaultProgressions.forEach((progression) => {
            progressionStmt.run(
              songId,
              progression.label,
              progression.position,
              progression.theme,
              function (err) {
                if (err) {
                  console.error(err);
                  return;
                }

                const progressionId = this.lastID;

                // Create 4 empty chords
                const chordStmt = db.prepare(`
                  INSERT INTO chords
                  (progression_id, value, position)
                  VALUES (?, ?, ?)
                `);

                for (let i = 0; i < 4; i++) {
                  chordStmt.run(progressionId, "", i);
                }

                chordStmt.finalize();

                // Create a default lyrics block
                const isIntroOrFinal =
                  progression.label === "Intro" ||
                  progression.label === "Final";

                const showChords = isIntroOrFinal ? 1 : 0;

                const mb =
                  isIntroOrFinal || progression.label === "Refrain" ? 4 : 0;

                const displayLabel = isIntroOrFinal ? "full" : "short";

                db.run(
                  `
                  INSERT INTO lyrics_blocks
                  (song_id, progression_id, content, show_chords, position, mb, display_label)
                  VALUES (?, ?, ?, ?, ?, ?, ?)
                  `,
                  [
                    songId,
                    progressionId,
                    progression.content,
                    showChords,
                    0,
                    mb,
                    displayLabel,
                  ],
                  (err) => {
                    if (err) {
                      console.error(err);
                    }
                  },
                );
              },
            );
          });

          progressionStmt.finalize((err) => {
            if (err) {
              console.error(err);
              return res.status(500).json({ error: err.message });
            }

            res.json({
              id: songId,
              title: title || "Nouvelle chanson",
              artist: artist || "Artiste",
              capo: capo ?? 0,
              hasGroove: true,
              groove: grooveSeed,
              columnCount,
            });
          });
        },
      );
    },
  );
});

// Delete song
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM songs WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: err.message });
    }

    res.json({ success: true });
  });
});

module.exports = router;
