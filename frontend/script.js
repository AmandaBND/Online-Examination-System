/*********************************
 * GLOBAL CONFIG
 *********************************/
const API = "/api";

/*********************************
 * NAVBAR LOAD (SAFE & STABLE)
 *********************************/
document.addEventListener("DOMContentLoaded", () => {
  loadNavbar();
  loadFooter();
});

/*********************************
 * LOAD NAVBAR
 *********************************/
function loadNavbar() {
  const navbarEl = document.getElementById("navbar");
  if (!navbarEl) return;

  fetch("/components/nav.html")
    .then(res => {
      if (!res.ok) throw new Error("Navbar not found");
      return res.text();
    })
    .then(html => {
      navbarEl.innerHTML = html;
      applyRoleUI();
    })
    .catch(err => console.error("Navbar load failed:", err));
}

/*********************************
 * LOAD FOOTER
 *********************************/
function loadFooter() {
  const footerEl = document.getElementById("footer");
  if (!footerEl) return;

  fetch("/components/footer.html")
    .then(res => {
      if (!res.ok) throw new Error("Footer not found");
      return res.text();
    })
    .then(html => {
      footerEl.innerHTML = html;
    })
    .catch(err => console.error("Footer load failed:", err));
}

/*********************************
 * AUTH UI HANDLING
 *********************************/
function applyRoleUI() {
  const role = localStorage.getItem("role");

  const adminMenu = document.getElementById("adminMenu");
  const loginLink = document.getElementById("loginLink");
  const logoutBtn = document.getElementById("logoutBtn");

  if (role) {
    loginLink?.classList.add("d-none");
    logoutBtn?.classList.remove("d-none");
  } else {
    loginLink?.classList.remove("d-none");
    logoutBtn?.classList.add("d-none");
  }

  if (role === "admin") {
    adminMenu?.classList.remove("d-none");
  }
}

/*********************************
 * LOGOUT
 *********************************/
function logout() {
  localStorage.clear();
  window.location.href = "/login";
}

/*********************************
 * EXAM PAGE LOGIC
 *********************************/
const form = document.getElementById("quizForm");
const timerEl = document.getElementById("timer");

if (form && timerEl) {
  loadExam();
}

/*********************************
 * LOAD EXAM QUESTIONS
 *********************************/
function loadExam() {
  const examId = localStorage.getItem("examId");
  let timeLeft = parseInt(localStorage.getItem("examTime") || "120");

  if (!examId) {
    alert("Exam not found");
    window.location.href = "/";
    return;
  }

  fetch(`${API}/questions/${examId}`)
    .then(res => {
      if (!res.ok) throw new Error("Questions API not found");
      return res.json();
    })
    .then(data => {
      data.forEach(q => {
        form.innerHTML += `
          <div class="question-box">
            <p class="fw-bold">${q.question}</p>

            ${createOption(q.question_id, "A", q.option_a)}
            ${createOption(q.question_id, "B", q.option_b)}
            ${createOption(q.question_id, "C", q.option_c)}
            ${createOption(q.question_id, "D", q.option_d)}
          </div>
        `;
      });
    })
    .catch(err => {
      console.error(err);
      alert("Failed to load exam questions");
    });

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
}

/*********************************
 * CREATE OPTION HTML
 *********************************/
function createOption(qid, value, text) {
  return `
    <div class="form-check">
      <input class="form-check-input" type="radio" name="${qid}" value="${value}">
      <label class="form-check-label">${text}</label>
    </div>
  `;
}

/*********************************
 * SUBMIT QUIZ
 *********************************/
function submitQuiz() {
  const examId = localStorage.getItem("examId");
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
    .then(res => {
      if (!res.ok) throw new Error("Submit failed");
      return res.json();
    })
    .then(data => {
      localStorage.setItem("attemptId", data.attempt_id);
      localStorage.setItem("score", data.score);
      window.location.href = "/result";
    })
    .catch(err => {
      console.error(err);
      alert("Failed to submit exam");
    });
}
