// Game State
let gameState = {
  winPoints: 100,
  playerCount: null,
  players: [],
  currentLeader: null
};

// DOM Elements
const setupScreen = document.getElementById('setupScreen');
const gameScreen = document.getElementById('gameScreen');
const winnerModal = document.getElementById('winnerModal');
const startGameBtn = document.getElementById('startGameBtn');
const resetGameBtn = document.getElementById('resetGameBtn');
const newGameBtn = document.getElementById('newGameBtn');
const newGameFromModalBtn = document.getElementById('newGameFromModalBtn');
const playersList = document.getElementById('playersList');
const winPointsDisplay = document.getElementById('winPointsDisplay');
const winnerName = document.getElementById('winnerName');
const winnerScore = document.getElementById('winnerScore');
const finalStandingsList = document.getElementById('finalStandingsList');
const customWinInput = document.getElementById('customWinInput');
const customWinPoints = document.getElementById('customWinPoints');
const customCountInput = document.getElementById('customCountInput');
const customPlayerCount = document.getElementById('customPlayerCount');
const playerNamesGroup = document.getElementById('playerNamesGroup');
const playersGrid = document.getElementById('playersGrid');

// Win Points Selection
document.querySelectorAll('.win-point-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.win-point-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (btn.dataset.points === 'custom') {
      customWinInput.classList.add('active');
      customWinPoints.focus();
    } else {
      customWinInput.classList.remove('active');
      gameState.winPoints = parseInt(btn.dataset.points);
    }

    checkIfCanStart();
  });
});

// Custom win points input
customWinPoints.addEventListener('input', (e) => {
  const value = parseInt(e.target.value);
  if (value > 0) {
    gameState.winPoints = value;
  }
  checkIfCanStart();
});

// Player Count Selection
document.querySelectorAll('.player-count-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.player-count-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (btn.dataset.count === 'custom') {
      customCountInput.classList.add('active');
      customPlayerCount.focus();
    } else {
      customCountInput.classList.remove('active');
      gameState.playerCount = parseInt(btn.dataset.count);
      generatePlayerInputs(gameState.playerCount);
    }

    checkIfCanStart();
  });
});

// Custom player count input
customPlayerCount.addEventListener('input', (e) => {
  const value = parseInt(e.target.value);
  if (value >= 2 && value <= 20) {
    gameState.playerCount = value;
    generatePlayerInputs(value);
    checkIfCanStart();
  }
});

// Generate Player Input Fields
function generatePlayerInputs(count) {
  playersGrid.innerHTML = '';
  playerNamesGroup.style.display = 'block';

  for (let i = 1; i <= count; i++) {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'player-name-input';
    input.placeholder = `اللاعب ${i}`;
    input.dataset.player = i;
    playersGrid.appendChild(input);
  }
}

// Check if can start
function checkIfCanStart() {
  const hasWinPoints = gameState.winPoints > 0;
  const hasPlayerCount = gameState.playerCount !== null && gameState.playerCount >= 2;

  startGameBtn.disabled = !(hasWinPoints && hasPlayerCount);
}

// Start Game
startGameBtn.addEventListener('click', () => {
  const playerInputs = document.querySelectorAll('.player-name-input');
  const selectedWinBtn = document.querySelector('.win-point-btn.active');

  // Validate win points
  if (!selectedWinBtn) {
    alert('⚠️ يرجى اختيار نقاط الفوز');
    return;
  }

  if (selectedWinBtn.dataset.points === 'custom') {
    const customValue = parseInt(customWinPoints.value);
    if (!customValue || customValue <= 0) {
      alert('⚠️ يرجى إدخال عدد نقاط صحيح');
      return;
    }
    gameState.winPoints = customValue;
  }

  // Initialize players
  gameState.players = [];
  playerInputs.forEach((input, index) => {
    const name = input.value.trim() || `اللاعب ${index + 1}`;
    gameState.players.push({
      id: index + 1,
      name: name,
      score: 0
    });
  });

  // Save to localStorage
  saveGame();

  // Show game screen
  setupScreen.classList.add('hidden');
  gameScreen.classList.add('active');
  winPointsDisplay.textContent = gameState.winPoints;

  renderPlayers();
});

// Render Players
function renderPlayers() {
  playersList.innerHTML = '';

  // Sort players by score (descending)
  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);
  const leaderId = sortedPlayers[0].id;

  gameState.players.forEach(player => {
    const isLeader = player.id === leaderId && player.score > 0;
    const progressPercent = Math.max(0, Math.min(100, (player.score / gameState.winPoints) * 100));

    const playerCard = document.createElement('div');
    playerCard.className = `player-card ${isLeader ? 'leader' : ''}`;
    playerCard.innerHTML = `
      <div class="player-header">
        <div class="player-name">
          ${player.name}
          ${isLeader ? '<span class="leader-badge">👑 المتصدر</span>' : ''}
        </div>
        <div class="player-score ${player.score < 0 ? 'negative' : ''}">${player.score}</div>
      </div>
      
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${progressPercent}%"></div>
      </div>
      
      <div class="score-controls">
        <button class="score-btn" onclick="addScore(${player.id}, 5)">+5</button>
        <button class="score-btn" onclick="addScore(${player.id}, 10)">+10</button>
        <button class="score-btn" onclick="addScore(${player.id}, 15)">+15</button>
        <button class="score-btn" onclick="addScore(${player.id}, 20)">+20</button>
      </div>
      
      <div class="custom-score-input">
        <input 
          type="number" 
          placeholder="نقاط مخصصة (+ أو -)" 
          id="customScore${player.id}"
          onkeypress="handleCustomScoreEnter(event, ${player.id})"
        >
        <button class="btn-add" onclick="addCustomScore(${player.id})">إضافة</button>
      </div>
    `;

    playersList.appendChild(playerCard);
  });
}

// Add Score
function addScore(playerId, points) {
  const player = gameState.players.find(p => p.id === playerId);
  if (player) {
    player.score += points;
    saveGame();
    renderPlayers();
    checkWinner();
  }
}

// Add Custom Score
function addCustomScore(playerId) {
  const input = document.getElementById(`customScore${playerId}`);
  const points = parseInt(input.value);

  if (isNaN(points)) {
    alert('⚠️ يرجى إدخال رقم صحيح');
    return;
  }

  const player = gameState.players.find(p => p.id === playerId);
  if (player) {
    player.score += points;
    input.value = '';
    saveGame();
    renderPlayers();
    checkWinner();
  }
}

// Handle Enter key in custom score input
function handleCustomScoreEnter(event, playerId) {
  if (event.key === 'Enter') {
    addCustomScore(playerId);
  }
}

// Check Winner
function checkWinner() {
  const winner = gameState.players.find(p => p.score >= gameState.winPoints);

  if (winner) {
    showWinnerModal(winner);
  }
}

// Show Winner Modal
function showWinnerModal(winner) {
  winnerName.textContent = winner.name;
  winnerScore.textContent = winner.score;

  // Generate final standings
  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);
  finalStandingsList.innerHTML = sortedPlayers.map((player, index) => `
    <div class="standing-item">
      <span><span class="standing-rank">#${index + 1}</span> ${player.name}</span>
      <span>${player.score} نقطة</span>
    </div>
  `).join('');

  winnerModal.classList.add('active');
}

// Reset Game
resetGameBtn.addEventListener('click', () => {
  if (confirm('⚠️ هل أنت متأكد من إعادة تعيين النقاط؟')) {
    gameState.players.forEach(player => {
      player.score = 0;
    });
    saveGame();
    renderPlayers();
  }
});

// New Game
function startNewGame() {
  if (confirm('⚠️ هل تريد بدء لعبة جديدة؟ سيتم فقدان البيانات الحالية.')) {
    gameState = {
      winPoints: 100,
      playerCount: null,
      players: [],
      currentLeader: null
    };

    // Reset inputs
    playersGrid.innerHTML = '';
    playerNamesGroup.style.display = 'none';

    document.querySelectorAll('.win-point-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    document.querySelectorAll('.player-count-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    customWinInput.classList.remove('active');
    customWinPoints.value = '';
    customCountInput.classList.remove('active');
    customPlayerCount.value = '';

    startGameBtn.disabled = true;

    // Clear localStorage
    localStorage.removeItem('minus50Game');

    // Show setup screen
    gameScreen.classList.remove('active');
    setupScreen.classList.remove('hidden');
    winnerModal.classList.remove('active');
  }
}

newGameBtn.addEventListener('click', startNewGame);
newGameFromModalBtn.addEventListener('click', startNewGame);

// Save Game to LocalStorage
function saveGame() {
  localStorage.setItem('minus50Game', JSON.stringify(gameState));
}

// Load Game from LocalStorage
function loadGame() {
  const saved = localStorage.getItem('minus50Game');
  if (saved) {
    gameState = JSON.parse(saved);

    if (gameState.players && gameState.players.length > 0) {
      // Restore the game screen
      setupScreen.classList.add('hidden');
      gameScreen.classList.add('active');
      winPointsDisplay.textContent = gameState.winPoints;
      renderPlayers();
    }
  }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
  loadGame();
});
