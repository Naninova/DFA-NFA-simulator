// ===============================
// LEVEL SYSTEM FOR DFA & NFA
// ===============================

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("levelsContainer");
  const mode = localStorage.getItem("selectedMode") || "DFA";
  const unlockedKey = `unlockedLevels_${mode}`;
  const totalLevels = 5;
  const unlockedLevels = parseInt(localStorage.getItem(unlockedKey) || "1");

  for (let i = 1; i <= totalLevels; i++) {
    const btn = document.createElement("button");
    btn.classList.add("level-btn");

    if (mode === "NFA") btn.classList.add("nfa-level");

    btn.textContent = `${mode} Level ${i}`;

    if (i <= unlockedLevels) {
      btn.classList.add("unlocked");
      btn.onclick = () => {
        localStorage.setItem("currentLevel", i);
        localStorage.setItem("currentMode", mode);
        window.location.href = "game.html";
      };
    } else {
      btn.classList.add("locked");
      btn.disabled = true;
    }

    container.appendChild(btn);
  }
});
