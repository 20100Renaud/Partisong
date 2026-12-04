const router = require("express").Router();
const db = require("../database/db");


// UPDATE progression
router.patch("/:id", (req, res) => {
  const { id } = req.params;
  const allowedFields = [
    "label",
    "position",
    "theme",
    "show_in_header",
  ];

  const updates = Object.entries(req.body).filter(([key]) =>
    allowedFields.includes(key),
  );

  if (updates.length === 0) {
    return res.status(400).json({
      error: "No valid fields to update",
    });
  }

  const sql = `
    UPDATE progressions
    SET ${updates.map(([key]) => `${key} = ?`).join(", ")}
    WHERE id = ?
  `;

  const values = updates.map(([, value]) => value);

  db.run(sql, [...values, id], function (err) {
    if (err) return res.status(500).json(err);

    res.json({ updated: this.changes });
  });
});

// CREATE new progression
router.post("/", (req, res) => {
  const {
    song_id,
    label,
    position,
    theme,
    chordCount,
  } = req.body;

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
    [song_id, label, position, theme],
    function (err) {
      if (err) return res.status(500).json(err);

      const id = this.lastID;

      // create empty chords
      const stmt = db.prepare(`
        INSERT INTO chords (progression_id, value, position)
        VALUES (?, ?, ?)
      `);

      const count = chordCount || 4;

      for (let i = 0; i < count; i++) {
        stmt.run(id, "", i);
      }

      stmt.finalize(() => {
        db.all(
          `
          SELECT id, value, position
          FROM chords
          WHERE progression_id = ?
          ORDER BY position
          `,
          [id],
          (err, rows) => {
            if (err) return res.status(500).json(err);

            res.json({
              id,
              song_id,
              label,
              position,
              theme,
              show_in_header: 1,
              chords: rows,
            });
          },
        );
      });
    },
  );
});

//Delete progression
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.prepare("DELETE FROM progressions WHERE id = ?").run(id);

  res.json({ success: true });
});

module.exports = router;
