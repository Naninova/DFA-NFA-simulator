// 🎇 Sparkle / Coin Animation Effect
function showCoinAnimation(x, y) {
  const coin = document.createElement('div');
  coin.classList.add('coin');
  coin.style.left = `${x}px`;
  coin.style.top = `${y}px`;
  document.body.appendChild(coin);

  // Animate upward float and fade
  setTimeout(() => {
    coin.style.transform = 'translateY(-100px)';
    coin.style.opacity = '0';
  }, 10);

  // Remove after animation
  setTimeout(() => {
    coin.remove();
  }, 1000);
}

// 💰 Add coins to the player's balance with animation
function addCoins(amount) {
  const coinCount = document.getElementById('coins');
  let current = parseInt(localStorage.getItem('coins') || '0');
  current += amount;
  localStorage.setItem('coins', current);
  coinCount.textContent = current;

  // Random position animation
  const x = Math.random() * window.innerWidth;
  const y = Math.random() * window.innerHeight;
  showCoinAnimation(x, y);
}

// 🏆 Win Animation — trigger when level is completed
function showWinEffect() {
  const overlay = document.createElement('div');
  overlay.classList.add('win-overlay');
  overlay.innerHTML = `
    <div class="win-text">🎉 Level Complete! 🎉</div>
  `;
  document.body.appendChild(overlay);

  // Auto remove after 2.5 sec
  setTimeout(() => {
    overlay.remove();
  }, 2500);
}
