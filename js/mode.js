// function selectMode(mode) {
//   localStorage.setItem('selectedMode', mode);
//   window.location.href = 'levels.html';
// }
function previewMode(mode) {
  const bgVideo = document.getElementById('bgVideo');
  const videoSource = document.getElementById('videoSource');

  if (mode === 'DFA') {
    videoSource.src = 'assets/videos/dfa-bg.mp4';
  } else if (mode === 'NFA') {
    videoSource.src = 'assets/videos/nfa-bg.mp4';
  }

  // Reload video and play
  bgVideo.load();
  bgVideo.play();

  // Save mode
  localStorage.setItem('selectedMode', mode);

  // Small delay for smooth video preview before redirect
  setTimeout(() => {
    window.location.href = 'levels.html';
  }, 1500); // 1.5 seconds delay
}
// 🔆 Brightness Control
const brightnessSlider = document.getElementById("brightnessControl");

if(brightnessSlider){
  brightnessSlider.addEventListener("input", () => {
    const value = brightnessSlider.value;
    document.documentElement.style.filter = `brightness(${value}%)`;
    localStorage.setItem("brightness", value);
  });

  // Load saved brightness
  const savedBrightness = localStorage.getItem("brightness") || 100;
  brightnessSlider.value = savedBrightness;
  document.documentElement.style.filter = `brightness(${savedBrightness}%)`;
}
