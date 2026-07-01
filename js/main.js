// ===============================
// 🎮 DFA/NFA SIMULATOR MAIN SCRIPT
// ===============================

if (!window.bgMusic) {
  const audio = new Audio("assets/sounds/bg-music.mp3");
  audio.loop = true;
  audio.volume = 0.5;
  window.bgMusic = audio;
  if (localStorage.getItem("musicOn") !== "false") {
    audio.play().catch(() => { });
  }
}

function fadeInMusic(audio) {
  audio.volume = 0;
  audio.play().catch(() => { });
  let vol = 0;
  const fade = setInterval(() => {
    if (vol < 0.5) { vol += 0.05; audio.volume = Math.min(vol, 0.5); }
    else clearInterval(fade);
  }, 200);
}

function toggleSettings() {
  const modal = document.getElementById("settingsModal");
  if (modal) modal.style.display = modal.style.display === "block" ? "none" : "block";
}

document.addEventListener("DOMContentLoaded", () => {
  const musicToggle = document.getElementById("musicToggle");
  const brightnessSlider = document.getElementById("brightness");
  const bgMusic = window.bgMusic;
  const coinsDisplay = document.getElementById("coins");
  const settingsBtn = document.getElementById("settingsBtn");

  if (settingsBtn) settingsBtn.addEventListener("click", toggleSettings);

  const savedMusic = localStorage.getItem("musicOn");
  const savedBrightness = localStorage.getItem("brightnessLevel");
  const coins = localStorage.getItem("coins") || 0;

  if (musicToggle && bgMusic) {
    if (savedMusic === "false") { musicToggle.checked = false; bgMusic.pause(); }
    else { musicToggle.checked = true; fadeInMusic(bgMusic); }
  }

  if (brightnessSlider && savedBrightness) {
    brightnessSlider.value = savedBrightness;
    document.body.style.filter = `brightness(${savedBrightness}%)`;
  }

  if (coinsDisplay) coinsDisplay.textContent = coins;

  if (musicToggle) {
    musicToggle.addEventListener("change", () => {
      if (musicToggle.checked) { localStorage.setItem("musicOn", "true"); fadeInMusic(bgMusic); }
      else { localStorage.setItem("musicOn", "false"); bgMusic.pause(); }
    });
  }

  if (brightnessSlider) {
    brightnessSlider.addEventListener("input", () => {
      document.body.style.filter = `brightness(${brightnessSlider.value}%)`;
      localStorage.setItem("brightnessLevel", brightnessSlider.value);
    });
  }

  const tapSound = document.getElementById("tapSound");
  if (tapSound) {
    document.querySelectorAll("button").forEach((btn) => {
      const link = btn.getAttribute("onclick");
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        tapSound.currentTime = 0;
        tapSound.play().catch(() => { });
        setTimeout(() => {
          if (link && link.includes("window.location.href")) {
            const match = link.match(/'([^']+)'/);
            if (match) window.location.href = match[1];
          } else if (btn.textContent.includes("Help")) {
            alert(
              "🟦 DFA Hint:\n" +
              "Think of a train on a fixed track. For every input (0 or 1), there is only one track to follow.\n\n" +
              "🟩 NFA Hint:\n" +
              "Think of a maze with multiple paths. For one input, you can choose different paths, and if any path reaches the goal, you win."
            );
          }
        }, 200);
      });
    });
  }
});
