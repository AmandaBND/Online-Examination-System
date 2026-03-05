const express = require("express");
const cors = require("cors");
require("dotenv").config();

const path = require("path");


const examRoutes = require("./routes/exam.routes");
const questionRoutes = require("./routes/question.routes");
const attemptRoutes = require("./routes/attempt.routes");
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const redirectRoutes = require("./routes/redirect.routes");


const app = express();

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());

/* -----------------------------
   API ROUTES ONLY
------------------------------ */



app.get("/api", (req, res) => {
  res.json({ status: "API is running" });
});


const contactRoutes = require("./routes/contact.routes");
app.use("/api/contact", contactRoutes);


app.use("/api/exams", examRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);




/* -----------------------------
   NO FRONTEND ROUTES HERE
------------------------------ */
app.get("/admin/admin-contacts", (req, res) => {
  res.sendFile(path.join(__dirname, "admin-contacts.html"));
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});
