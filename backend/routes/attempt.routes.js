const express = require("express");
const db = require("../config/db");
const router = express.Router();

router.post("/submit", (req, res) => {
  const { exam_id, answers } = req.body;
  let score = 0;
  let processed = 0; // ✅ tracks completed checks

  // 1️⃣ Create attempt first
  db.query(
    "INSERT INTO attempts (exam_id, score) VALUES (?, 0)",
    [exam_id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to create attempt" });
      }

      const attemptId = result.insertId;

      // 2️⃣ Evaluate answers
      answers.forEach(ans => {
        db.query(
          "SELECT correct_option FROM questions WHERE question_id = ?",
          [ans.question_id],
          (err, q) => {
            if (err) {
              console.error(err);
              return;
            }

            const isCorrect = q[0].correct_option === ans.selected;
            if (isCorrect) score++;

            // 3️⃣ Store answer
            db.query(
              "INSERT INTO answers (attempt_id, question_id, selected_option, is_correct) VALUES (?,?,?,?)",
              [attemptId, ans.question_id, ans.selected, isCorrect]
            );

            processed++;

            // 4️⃣ AFTER all answers processed
            if (processed === answers.length) {
              db.query(
                "UPDATE attempts SET score = ? WHERE attempt_id = ?",
                [score, attemptId],
                () => {
                  // ✅ NOW send response
                  res.json({ attempt_id: attemptId, score });
                }
              );
            }
          }
        );
      });
    }
  );
});

// Get result with unanswered questions
router.get("/result/:attemptId", (req, res) => {
  const attemptId = req.params.attemptId;

  const sql = `
    SELECT 
      q.question,
      q.option_a,
      q.option_b,
      q.option_c,
      q.option_d,
      q.correct_option,
      q.explanation,
      a.selected_option,
      a.is_correct
    FROM questions q
    LEFT JOIN answers a 
      ON q.question_id = a.question_id 
      AND a.attempt_id = ?
    WHERE q.exam_id = (
      SELECT exam_id FROM attempts WHERE attempt_id = ?
    )
  `;

  db.query(sql, [attemptId, attemptId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Result fetch failed" });
    }
    res.json(results);
  });
});




router.get("/", (req, res) => {
  const sql = `
    SELECT 
      a.attempt_id,
      a.score,
      a.submitted_at,
      e.exam_name,
      'Guest' AS user_name
    FROM attempts a
    JOIN exams e ON a.exam_id = e.exam_id
    ORDER BY a.submitted_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ ATTEMPTS FETCH ERROR:", err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json(results);
  });
});


module.exports = router;
