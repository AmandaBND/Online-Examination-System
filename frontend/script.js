const API = "http://localhost:5000/api";

const examId = localStorage.getItem("examId");
let timeLeft = parseInt(localStorage.getItem("examTime") || "120");

const form = document.getElementById("quizForm");
const timerEl = document.getElementById("timer");

/* LOAD QUESTIONS */
fetch(`${API}/questions/${examId}`)
  .then(res => res.json())
  .then(data => {
    data.forEach(q => {
      form.innerHTML += `
        <div class="question-box">
          <p class="fw-bold">${q.question}</p>

          <div class="form-check">
            <input class="form-check-input" type="radio" name="${q.question_id}" value="A">
            <label class="form-check-label">${q.option_a}</label>
          </div>

          <div class="form-check">
            <input class="form-check-input" type="radio" name="${q.question_id}" value="B">
            <label class="form-check-label">${q.option_b}</label>
          </div>

          <div class="form-check">
            <input class="form-check-input" type="radio" name="${q.question_id}" value="C">
            <label class="form-check-label">${q.option_c}</label>
          </div>

          <div class="form-check">
            <input class="form-check-input" type="radio" name="${q.question_id}" value="D">
            <label class="form-check-label">${q.option_d}</label>
          </div>
        </div>
      `;
    });
  });

/* TIMER */
const timer = setInterval(() => {
  const min = Math.floor(timeLeft / 60);
  const sec = timeLeft % 60;

  timerEl.innerText = `⏱ ${min}:${sec < 10 ? "0" : ""}${sec}`;
  timeLeft--;

  if (timeLeft < 0) {
    clearInterval(timer);
    submitQuiz();
  }
}, 1000);

/* SUBMIT */
function submitQuiz() {
  clearInterval(timer);

  const answers = [];
  document.querySelectorAll("input:checked").forEach(i => {
    answers.push({
      question_id: i.name,
      selected: i.value
    });
  });

  fetch(`${API}/attempts/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      exam_id: examId,
      answers
    })
  })
    .then(res => res.json())
    .then(data => {
      localStorage.setItem("attemptId", data.attempt_id);
      localStorage.setItem("score", data.score);
      window.location.href = "result.html";
    });
}

// Load navbar
fetch("components/navbar.html")
  .then(res => res.text())
  .then(html => {
    document.getElementById("navbar").innerHTML = html;
    applyRoleUI();
  });

function applyRoleUI() {
  const role = localStorage.getItem("role");

  if (role) {
    document.getElementById("loginLink").classList.add("d-none");
    document.getElementById("logoutBtn").classList.remove("d-none");
  }

  if (role === "admin") {
    document.getElementById("adminMenu").classList.remove("d-none");
  }
}

function logout() {
  localStorage.clear();
  location.href = "index.html";
}

// Load Navbar Component
fetch("components/navbar.html")
  .then(res => res.text())
  .then(html => {
    document.getElementById("navbar").innerHTML = html;
    applyRoleUI();
  });

function applyRoleUI() {
  const role = localStorage.getItem("role");

  const adminMenu = document.getElementById("adminMenu");
  const loginLink = document.getElementById("loginLink");
  const logoutBtn = document.getElementById("logoutBtn");

  if (role) {
    loginLink?.classList.add("d-none");
    logoutBtn?.classList.remove("d-none");
  }

  if (role === "admin") {
    adminMenu?.classList.remove("d-none"); // ✅ THIS LINE FIXES IT
  }
}

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}
