const express = require("express");
const db = require("../config/db");
const router = express.Router();
const multer = require("multer");
const upload = multer({ dest: "backend/uploads/" });
const mammoth = require("mammoth");


router.post("/", (req, res) => {

  const { exam_name, duration } = req.body;

  db.query(

    "INSERT INTO exams (exam_name, duration) VALUES (?,?)",

    [exam_name, duration],

    () => res.send({ message: "Exam created" })

  );

});




router.get("/", (req, res) => {

  const { category, difficulty } = req.query;



  let sql = `

    SELECT

      e.exam_id,

      e.exam_name,

      e.duration,

      e.category,

      e.difficulty,

      COUNT(q.question_id) AS question_count

    FROM exams e

    LEFT JOIN questions q ON e.exam_id = q.exam_id

    WHERE 1=1

  `;



  const params = [];



  if (category) {

    sql += " AND e.category = ?";

    params.push(category);

  }



  if (difficulty) {

    sql += " AND e.difficulty = ?";

    params.push(difficulty);

  }



  sql += " GROUP BY e.exam_id";



  db.query(sql, params, (err, data) => {

    if (err) {

      console.error(err);

      return res.status(500).json({ error: "Database error" });

    }

    res.json(data);

  });

});


function normalizeText(text) {
  return text
    .replace(/\r/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/–|—/g, "-")
    .replace(/\n{2,}/g, "\n")
    .trim();
}


function splitQuestions(text) {
  // Splits by "1. ", "2. ", etc. at the start of a section
  return text
    .split(/(?:^|\n)\s*\d+\.\s+/)
    .map(q => q.trim())
    .filter(q => q.length > 10);
}


router.post("/schedule", upload.single("file"), async (req, res) => {
  const { exam_name, duration, category, difficulty } = req.body;

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  try {
    const parsed = await mammoth.extractRawText({ path: req.file.path });
    const cleanText = normalizeText(parsed.value);
    const blocks = splitQuestions(cleanText);

    const parsedQuestions = [];

    blocks.forEach(qText => {
      // 1. Extract Question: Everything from the start until "A."
      const questionMatch = qText.match(/^(.*?)(?=A\.)/s);
      const question = questionMatch ? questionMatch[1].trim() : "";

      // 2. Extract Options using Lookaheads
      // This finds text between "A." and "B.", "B." and "C.", etc.
      const optA = qText.match(/A\.(.*?)(?=B\.)/s);
      const optB = qText.match(/B\.(.*?)(?=C\.)/s);
      const optC = qText.match(/C\.(.*?)(?=D\.)/s);
      const optD = qText.match(/D\.(.*?)(?=Correct Answer)/s);

      // 3. Extract Correct Answer and Explanation
      const correctMatch = qText.match(/Correct Answer:\s*([A-D])/i);
      const explanationMatch = qText.match(/Explanation:\s*(.*)/is);

      const optionA = optA ? optA[1].trim() : "";
      const optionB = optB ? optB[1].trim() : "";
      const optionC = optC ? optC[1].trim() : "";
      const optionD = optD ? optD[1].trim() : "";
      const correct = correctMatch ? correctMatch[1].trim() : "";
      const explanation = explanationMatch ? explanationMatch[1].trim() : "";

      // VALIDATION: Only push if all essential parts are found
      if (question && optionA && optionB && optionC && optionD && correct) {
        parsedQuestions.push([
          question,
          optionA,
          optionB,
          optionC,
          optionD,
          correct,
          explanation
        ]);
      }
    });

    if (parsedQuestions.length === 0) {
      return res.status(400).json({
        error: "Could not find valid questions. Ensure format is: 1. Question A. Op1 B. Op2 C. Op3 D. Op4 Correct Answer: X"
      });
    }

    // TRANSACTION LOGIC
    db.beginTransaction(err => {
      if (err) return res.status(500).json({ error: "Transaction failed" });

      db.query(
        "INSERT INTO exams (exam_name, duration, category, difficulty) VALUES (?,?,?,?)",
        [exam_name, duration, category, difficulty],
        (err, examResult) => {
          if (err) return db.rollback(() => res.status(500).json({ error: "Exam creation failed" }));

          const examId = examResult.insertId;
          const values = parsedQuestions.map(q => [examId, ...q]);

          db.query(
            `INSERT INTO questions (exam_id, question, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES ?`,
            [values],
            err => {
              if (err) return db.rollback(() => res.status(400).json({ error: "Database insertion failed" }));

              db.commit(err => {
                if (err) return db.rollback(() => res.status(500).json({ error: "Commit failed" }));
                res.json({ message: "Exam scheduled successfully", exam_id: examId });
              });
            }
          );
        }
      );
    });

  } catch (err) {
    console.error("❌ PARSE ERROR:", err);
    res.status(500).json({ error: "Document parsing failed" });
  }
});



router.get("/manager", (req, res) => {

  db.query(

    `SELECT

        e.exam_id,

        e.exam_name,

        e.category,

        e.difficulty,

        e.duration,

        COUNT(q.question_id) AS question_count

     FROM exams e

     LEFT JOIN questions q ON e.exam_id = q.exam_id

     GROUP BY e.exam_id`,

    (err, data) => {

      if (err) return res.status(500).json(err);

      res.json(data);

    }

  );

});




router.delete("/:id", (req, res) => {

  db.query(

    "DELETE FROM exams WHERE exam_id=?",

    [req.params.id],

    () => res.json({ message: "Exam deleted" })

  );

});




router.put("/:id", (req, res) => {

  const { exam_name, duration, category, difficulty } = req.body;



  db.query(

    `UPDATE exams

     SET exam_name=?, duration=?, category=?, difficulty=?

     WHERE exam_id=?`,

    [exam_name, duration, category, difficulty, req.params.id],

    err => {

      if (err) return res.status(500).json(err);

      res.json({ message: "Exam updated" });

    }

  );

});
module.exports = router;