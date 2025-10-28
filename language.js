// ==========================
// Simple Language Flashcards with Quiz Mode
// ==========================

// --- Selectors ---
const frontText = document.getElementById("frontText");
const backText = document.getElementById("backText");
const card = document.getElementById("card");
const cardMeta = document.getElementById("cardMeta");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const flipBtn = document.getElementById("flipBtn");
const addCardBtn = document.getElementById("addCardBtn");
const termIn = document.getElementById("termIn");
const defIn = document.getElementById("defIn");
const cardList = document.getElementById("cardList");
const statTotal = document.getElementById("statTotal");
const statMastered = document.getElementById("statMastered");
const statCorrect = document.getElementById("statCorrect");
const statStreak = document.getElementById("statStreak");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const quizArea = document.getElementById("quizArea");
const mcChoices = document.getElementById("mcChoices");
const studyModeBtn = document.getElementById("studyMode");
const quizModeBtn = document.getElementById("quizMode");
const resetStatsBtn = document.getElementById("resetStats");
const control = document.getElementById("control");

// --- State ---
let cards = [];
let stats = { total: 0, mastered: 0, correct: 0, streak: 0 };
let current = 0;
let flipped = false;
let mode = "study";

// --- Predefined Quiz Questions ---
const quizQuestions = [
  {
    question: "What is 'Hello' in French?",
    options: ["Hola", "Bonjour", "Ciao", "Hallo"],
    answer: "Bonjour"
  },
  {
    question: "What is 'Thank you' in Spanish?",
    options: ["Merci", "Gracias", "Danke", "Grazie"],
    answer: "Gracias"
  },
  {
    question: "What is 'Yes' in German?",
    options: ["Oui", "Ja", "Hai", "Sí"],
    answer: "Ja"
  },
  {
    question: "What is 'Goodbye' in Italian?",
    options: ["Ciao", "Adiós", "Au revoir", "Arrivederci"],
    answer: "Arrivederci"
  }
];
let quizIndex = 0;
let quizScore = 0;

// --- Core Functions ---
function renderStats() {
  stats.total = cards.length;
  statTotal.textContent = stats.total;
  statMastered.textContent = stats.mastered;
  statCorrect.textContent = stats.correct;
  statStreak.textContent = stats.streak;
}

function renderCard() {
  // ✅ If we are in quiz mode, don't show flashcards at all
  if (mode === "quiz") {
    frontText.parentElement.parentElement.style.display = "none";
    flipBtn.style.display = "none";
    control.style.display = "none";
    cardMeta.textContent = "";
    startQuiz();
    return;
  }else if (mode === "study") {
    frontText.parentElement.parentElement.style.display = "block";
    control.style.display = "flex";
  }

  // ✅ Only show “No cards yet” in study mode
  if (cards.length === 0) {
    frontText.textContent = "No cards yet";
    backText.textContent = "Add new words below.";
    cardMeta.textContent = "0 / 0";
    flipBtn.style.display = "inline-block";
    return;
  }

  // Normal study mode rendering
  const cardData = cards[current];
  frontText.textContent = cardData.term;
  backText.textContent = cardData.def;
  cardMeta.textContent = `${current + 1} / ${cards.length}`;
  flipped = false;
  card.classList.remove("flipped");
  updateProgress();
}

function updateProgress() {
  if (cards.length === 0) {
    progressFill.style.width = "0%";
    progressLabel.textContent = "0%";
    return;
  }
  const percent = ((current + 1) / cards.length) * 100;
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${Math.round(percent)}%`;
}

function renderList() {
  cardList.innerHTML = "";
  cards.forEach((c, i) => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerHTML = `
      <span>${c.term} — ${c.def}</span>
      <button class="btn small secondary" onclick="deleteCard(${i})">x</button>
    `;
    cardList.appendChild(div);
  });
}

function deleteCard(index) {
  cards.splice(index, 1);
  if (current >= cards.length) current = cards.length - 1;
  renderList();
  renderStats();
  renderCard();
}

function addCard() {
  const term = termIn.value.trim();
  const def = defIn.value.trim();
  if (!term || !def) return alert("Enter both term and definition!");
  cards.push({ term, def, correct: 0 });
  termIn.value = "";
  defIn.value = "";
  renderList();
  renderStats();
  renderCard();
}

function nextCard() {
  if (cards.length === 0) return;
  current = (current + 1) % cards.length;
  renderCard();
}

function prevCard() {
  if (cards.length === 0) return;
  current = (current - 1 + cards.length) % cards.length;
  renderCard();
}

function flipCard() {
  if (cards.length === 0 || mode === "quiz") return;
  flipped = !flipped;
  card.classList.toggle("flipped", flipped);
}

function resetStats() {
  if (!confirm("Reset progress and stats?")) return;
  stats = { total: cards.length, mastered: 0, correct: 0, streak: 0 };
  renderStats();
}

// --- Mode Switching ---
function setMode(newMode) {
  mode = newMode;
  quizArea.style.display = mode === "quiz" ? "block" : "none";
  studyModeBtn.classList.toggle("active", mode === "study");
  quizModeBtn.classList.toggle("active", mode === "quiz");
  renderCard();
}

// --- Quiz System ---
function startQuiz() {
  if (quizIndex >= quizQuestions.length) {
    showQuizResult();
    return;
  }

  const q = quizQuestions[quizIndex];
  mcChoices.innerHTML = `<h4>${q.question}</h4>`;
  q.options.forEach(opt => {
    const div = document.createElement("div");
    div.className = "choice";
    div.textContent = opt;
    div.onclick = () => selectAnswer(opt, q.answer);
    mcChoices.appendChild(div);
  });
}

function selectAnswer(selected, correct) {
  const options = document.querySelectorAll(".choice");
  options.forEach(o => (o.onclick = null));
  options.forEach(o => {
    if (o.textContent === correct) o.classList.add("correct");
    if (o.textContent === selected && selected !== correct)
      o.classList.add("wrong");
  });
  if (selected === correct) quizScore++;
  quizIndex++;
  setTimeout(startQuiz, 1000);
}

function showQuizResult() {
  mcChoices.innerHTML = `
    <h3>Quiz Completed!</h3>
    <p>You got <b>${quizScore}</b> out of <b>${quizQuestions.length}</b> correct.</p>
    <button class="btn" onclick="restartQuiz()">Restart Quiz</button>
  `;
}

function restartQuiz() {
  quizIndex = 0;
  quizScore = 0;
  startQuiz();
}

// --- Events ---
addCardBtn.onclick = addCard;
nextBtn.onclick = nextCard;
prevBtn.onclick = prevCard;
flipBtn.onclick = flipCard;
resetStatsBtn.onclick = resetStats;
studyModeBtn.onclick = () => setMode("study");
quizModeBtn.onclick = () => setMode("quiz");

// --- Initialize ---
renderStats();
renderCard();
