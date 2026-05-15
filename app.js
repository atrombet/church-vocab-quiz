(function () {
  const questions = window.QUIZ_QUESTIONS || [];
  const total = questions.length;

  const startScreen = document.getElementById("start-screen");
  const questionScreen = document.getElementById("question-screen");
  const resultsScreen = document.getElementById("results-screen");
  const startBtn = document.getElementById("start-btn");
  const nextBtn = document.getElementById("next-btn");
  const shareBtn = document.getElementById("share-btn");
  const shareStatusEl = document.getElementById("share-status");
  const progressEl = document.getElementById("progress");
  const definitionEl = document.getElementById("definition");
  const optionsEl = document.getElementById("options");
  const scoreEl = document.getElementById("score");
  const reviewEl = document.getElementById("review");

  let currentIndex = 0;
  let answers = new Array(total).fill(null);
  let correctCount = 0;
  let shareStatusTimer = null;

  function getOptionsForQuestion(i) {
    const correct = questions[i].answer;
    const distractors = [
      questions[(i + 1) % total].answer,
      questions[(i + 2) % total].answer,
      questions[(i + 3) % total].answer,
    ];
    return [correct, ...distractors].sort((a, b) => a.localeCompare(b));
  }

  function showScreen(screen) {
    startScreen.hidden = screen !== startScreen;
    questionScreen.hidden = screen !== questionScreen;
    resultsScreen.hidden = screen !== resultsScreen;
  }

  function renderQuestion() {
    const q = questions[currentIndex];
    progressEl.textContent = "Question " + (currentIndex + 1) + " of " + total;
    definitionEl.textContent = q.definition;

    optionsEl.innerHTML = "";
    const options = getOptionsForQuestion(currentIndex);
    const selected = answers[currentIndex];

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn" + (selected === opt ? " selected" : "");
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        answers[currentIndex] = opt;
        renderQuestion();
      });
      optionsEl.appendChild(btn);
    });

    nextBtn.disabled = selected === null;
    nextBtn.textContent = currentIndex === total - 1 ? "See Results" : "Next";
  }

  function renderResults() {
    correctCount = 0;
    reviewEl.innerHTML = "";

    questions.forEach((q, i) => {
      const userAnswer = answers[i];
      const isCorrect = userAnswer === q.answer;
      if (isCorrect) correctCount += 1;

      const li = document.createElement("li");

      const defP = document.createElement("p");
      defP.className = "review-def";
      defP.textContent = q.definition;
      li.appendChild(defP);

      const ansP = document.createElement("p");
      ansP.className = "review-answer-line";

      if (isCorrect) {
        const span = document.createElement("span");
        span.className = "correct";
        span.textContent = q.answer;
        ansP.appendChild(span);
      } else {
        if (userAnswer) {
          const wrongSpan = document.createElement("span");
          wrongSpan.className = "wrong";
          wrongSpan.textContent = userAnswer;
          ansP.appendChild(wrongSpan);
        }
        const correctSpan = document.createElement("span");
        correctSpan.className = "correct";
        correctSpan.textContent = q.answer;
        ansP.appendChild(correctSpan);
      }

      li.appendChild(ansP);
      reviewEl.appendChild(li);
    });

    scoreEl.textContent = "You got " + correctCount + " / " + total;
  }

  startBtn.addEventListener("click", () => {
    currentIndex = 0;
    answers = new Array(total).fill(null);
    showScreen(questionScreen);
    renderQuestion();
  });

  nextBtn.addEventListener("click", () => {
    if (answers[currentIndex] === null) return;
    if (currentIndex < total - 1) {
      currentIndex += 1;
      renderQuestion();
    } else {
      renderResults();
      showScreen(resultsScreen);
    }
  });

  function buildShareText() {
    const lines = ["Vocab Quiz — " + correctCount + " / " + total, ""];
    questions.forEach((q, i) => {
      const userAnswer = answers[i];
      const isCorrect = userAnswer === q.answer;
      lines.push(i + 1 + ". " + q.definition);
      if (isCorrect) {
        lines.push("   Correct: " + q.answer);
      } else {
        lines.push("   Your answer: " + (userAnswer || "(none)"));
        lines.push("   Correct: " + q.answer);
      }
      lines.push("");
    });
    return lines.join("\n").trimEnd();
  }

  function showShareStatus(message) {
    shareStatusEl.textContent = message;
    shareStatusEl.hidden = false;
    if (shareStatusTimer) clearTimeout(shareStatusTimer);
    shareStatusTimer = setTimeout(() => {
      shareStatusEl.hidden = true;
    }, 2500);
  }

  shareBtn.addEventListener("click", async () => {
    const text = buildShareText();
    const shareData = { title: "Vocab Quiz Results", text };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showShareStatus("Copied to clipboard");
    } catch (err) {
      showShareStatus("Couldn't share — try a screenshot");
    }
  });

  showScreen(startScreen);
})();
