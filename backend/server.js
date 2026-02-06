const express = require("express");
const cors = require("cors");
require("dotenv").config();

const examRoutes = require("./routes/exam.routes");
const questionRoutes = require("./routes/question.routes");
const attemptRoutes = require("./routes/attempt.routes");
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();
app.use(cors({
  origin: "*", // later restrict
  methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());

const path = require("path");
app.use(express.static(path.join(__dirname, "../frontend")));


app.use("/api/exams", examRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.get("/admin/analytics", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/admin-dashboard.html"));
});
app.get("/result/:attemptId", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/result.html"))
);
app.get("/exam/:examId", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/exam.html"));
});
app.get("/result", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/result.html"))
);
app.get("/Home", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/index.html"))
);
app.get("/Nav", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/components/navbar.html"))
);
app.get("/components/footer", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/components/footer.html"))
);
app.get("/admin/components/footer", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/components/footer.html"))
);
app.get("/components/support-cta", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/components/support-cta.html"))
);
app.get("/admin/components/support-cta", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/components/support-cta.html"))
);
app.get("/assets/bg_online_exam", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/assets/bg_online_exam.png"))
);
app.get("/admin/assets/bg_online_exam", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/assets/bg_online_exam.png"))
);
app.get("/admin/schedule", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/admin-schedule.html"))
);
app.get("/admin/exam-manager", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/admin-exam-manager.html"))
);
app.get("/admin/attempts", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/admin-attempts.html"))
);
app.get("/profile", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/profile.html"))
);
app.get("/help", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/help.html"))
);
app.get("/exams", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/exams.html"))
);
app.get("/exam", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/exam.html"))
);
app.get("/login", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/login.html"))
);
app.get("/privacy", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/privacy.html"))
);
app.get("/terms", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/terms.html"))
);
app.get("/admin-dashboard", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/admin-dashboard.html"))
);
app.get("/admin/script.js", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/script.js"))
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

