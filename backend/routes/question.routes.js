const express = require("express");
const multer = require("multer");
const mammoth = require("mammoth");
const db = require("../config/db");

const router = express.Router();

const upload = multer({
  dest: "backend/uploads/"
});

router.post("/upload/:examId", upload.single("file"), async (req, res) => {
  try {
    const examId = req.params.examId;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const result = await mammoth.extractRawText({
      path: req.file.path
    });

    console.log("📄 RAW TEXT:\n", result.value);

    // 🔥 SPLIT BY QUESTION NUMBER (1., 2., 3., ...)
    const questions = result.value
      .split(/\n\s*\d+\.\s*/)
      .filter(q => q.trim() !== "");

    questions.forEach((qText, index) => {
      const lines = qText
        .split("\n")
        .map(l => l.trim())
        .filter(Boolean);

      let question = `${index + 1}. ${lines[0]}`;
      let optionA = "";
      let optionB = "";
      let optionC = "";
      let optionD = "";
      let correct = "";
      let explanation = "";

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

      console.log("🧩 PARSED:", {
        question,
        optionA,
        optionB,
        optionC,
        optionD,
        correct,
        explanation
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
        ],
        (err, result) => {
          if (err) {
            console.error("❌ INSERT ERROR:", err.sqlMessage);
          } else {
            console.log("✅ INSERTED QUESTION ID:", result.insertId);
          }
        }
      );
    });

    res.json({ message: "Questions uploaded successfully" });

  } catch (err) {
    console.error("❌ UPLOAD FAILED:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET questions by examId
router.get("/:examId", (req, res) => {
  const examId = req.params.examId;

  db.query(
    "SELECT question_id, question, option_a, option_b, option_c, option_d, correct_option, explanation FROM questions WHERE exam_id = ?",
    [examId],
    (err, results) => {
      if (err) {
        console.error("DB ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json(results);
    }
  );
});


module.exports = router;
