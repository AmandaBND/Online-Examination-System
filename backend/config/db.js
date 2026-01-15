const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root123",   // your real password
  database: "online_exam"
});

db.connect(err => {
  if (err) {
    console.error("DB CONNECTION FAILED:", err);
  } else {
    console.log("MySQL Connected");
  }
});

module.exports = db;
