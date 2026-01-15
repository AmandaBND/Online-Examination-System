const express = require("express");
const db = require("../config/db");
const router = express.Router();

router.post("/", (req, res) => {
  const { exam_name, duration } = req.body;
  db.query(
    "INSERT INTO exams (exam_name, duration) VALUES (?,?)",
    [exam_name, duration],
    () => res.send({ message: "Exam created" })
  );
});

router.get("/", (req, res) => {
  db.query("SELECT * FROM exams", (err, data) => res.send(data));
});


const multer = require("multer");
const upload = multer({ dest: "backend/uploads/" });
const mammoth = require("mammoth");


router.post("/schedule", upload.single("file"), async (req, res) => {
  try {
    const { exam_name, duration } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // 1️⃣ CREATE EXAM
    db.query(
      "INSERT INTO exams (exam_name, duration) VALUES (?,?)",
      [exam_name, duration],
      async (err, result) => {
        if (err) {
          console.error("❌ EXAM INSERT ERROR:", err);
          return res.status(500).json({ error: "Exam creation failed" });
        }

        const examId = result.insertId;

        // 2️⃣ REUSE QUESTION PARSING LOGIC (SAME AS question.routes.js)
        const parsed = await mammoth.extractRawText({
          path: req.file.path
        });

        const questions = parsed.value
          .split(/\n\s*\d+\.\s*/)
          .filter(q => q.trim() !== "");

        questions.forEach((qText, index) => {
          const lines = qText
            .split("\n")
            .map(l => l.trim())
            .filter(Boolean);

          let question = `${index + 1}. ${lines[0]}`;
          let optionA = "", optionB = "", optionC = "", optionD = "";
          let correct = "", explanation = "";

          lines.forEach(line => {
            if (line.startsWith("A.")) optionA = line.substring(2).trim();
            if (line.startsWith("B.")) optionB = line.substring(2).trim();
            if (line.startsWith("C.")) optionC = line.substring(2).trim();
            if (line.startsWith("D.")) optionD = line.substring(2).trim();
            if (line.startsWith("Correct Answer"))
              correct = line.split(":")[1].trim();
            if (line.startsWith("Explanation"))
              explanation = line.split(":")[1].trim();
          });

          db.query(
            `INSERT INTO questions
             (exam_id, question, option_a, option_b, option_c, option_d, correct_option, explanation)
             VALUES (?,?,?,?,?,?,?,?)`,
            [
              examId,
              question,
              optionA,
              optionB,
              optionC,
              optionD,
              correct,
              explanation
            ]
          );
        });

        res.json({
          message: "Exam scheduled successfully",
          exam_id: examId
        });
      }
    );
  } catch (e) {
    console.error("❌ SCHEDULE FAILED:", e);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 EXAM MANAGER LIST
router.get("/manager", (req, res) => {
  db.query(
    `SELECT e.exam_id, e.exam_name, e.duration,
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

// 🔹 DELETE EXAM
router.delete("/:id", (req, res) => {
  db.query(
    "DELETE FROM exams WHERE exam_id=?",
    [req.params.id],
    () => res.json({ message: "Exam deleted" })
  );
});

// UPDATE EXAM
router.put("/:id", (req, res) => {
  const { exam_name, duration } = req.body;
  db.query(
    "UPDATE exams SET exam_name=?, duration=? WHERE exam_id=?",
    [exam_name, duration, req.params.id],
    () => res.json({ message: "Exam updated" })
  );
});


module.exports = router;
