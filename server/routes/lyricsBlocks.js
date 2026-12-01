const router = require("express").Router();
const db = require("../database/db");

router.patch("/:id", (req, res) => {
  const { id } = req.params;

  const allowedFields = [
    "content",
    "content_type",
    "progression_id",
    "show_chords",
    "position",
    "mb",
    "display_label",
  ];

  const updates = [];
  const values = [];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);
      values.push(req.body[field]);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({
      error: "No valid fields to update",
    });
  }

  values.push(id);

  db.run(
    `UPDATE lyrics_blocks SET ${updates.join(", ")} WHERE id = ?`,
    values,
    function (err) {
      if (err) return res.status(500).json(err);

      res.json({ updated: this.changes });
    },
  );
});

router.post("/", (req, res) => {
  const {
    song_id,
    progression_id,
    content,
    content_type = "text",
    show_chords,
    position,
    mb = 4,
    display_label = null,
  } = req.body;

  db.run(
    `
  INSERT INTO lyrics_blocks
  (
    song_id,
    progression_id,
    content,
    content_type,
    show_chords,
    position,
    mb,
    display_label
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `,
    [
      song_id,
      progression_id,
      content,
      content_type,
      show_chords,
      position,
      mb,
      display_label,
    ],
    function (err) {
      if (err) {
        console.error("Erreur création lyrics block :", err);
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        song_id,
        progression_id,
        content,
        content_type,
        show_chords,
        position,
        mb,
        display_label,
      });
    },
  );
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.prepare("DELETE FROM lyrics_blocks WHERE id = ?").run(id);

  res.json({ success: true });
});

module.exports = router;
