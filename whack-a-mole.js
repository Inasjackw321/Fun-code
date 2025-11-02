// Game variables
let score = 0;
let timeLeft = 30;
let highScore = localStorage.getItem('whackAMoleHighScore') || 0;
let gameInterval;
let moleInterval;
let isGameActive = false;

// DOM elements
const scoreDisplay = document.getElementById('score');
const timeDisplay = document.getElementById('time');
const highScoreDisplay = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const gameBoard = document.getElementById('gameBoard');
const holes = document.querySelectorAll('.hole');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreDisplay = document.getElementById('finalScore');
const playAgainBtn = document.getElementById('playAgainBtn');

// Initialize high score display
highScoreDisplay.textContent = highScore;

// Event listeners
startBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', resetGame);

// Add click event to all holes
holes.forEach(hole => {
    hole.addEventListener('click', whackMole);
});

function startGame() {
    // Reset game state
    score = 0;
    timeLeft = 30;
    isGameActive = true;

    // Update displays
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;

    // Disable start button
    startBtn.disabled = true;
    startBtn.textContent = 'Game In Progress...';

    // Start the game timer
    gameInterval = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);

    // Start spawning moles
    spawnMoles();
}

function spawnMoles() {
    if (!isGameActive) return;

    // Remove all active moles
    holes.forEach(hole => {
        hole.classList.remove('active');
        hole.classList.remove('whacked');
    });

    // Randomly select holes to activate
    const numMoles = Math.floor(Math.random() * 2) + 1; // 1-2 moles at a time
    const availableHoles = Array.from(holes);

    for (let i = 0; i < numMoles; i++) {
        if (availableHoles.length === 0) break;

        const randomIndex = Math.floor(Math.random() * availableHoles.length);
        const selectedHole = availableHoles[randomIndex];

        selectedHole.classList.add('active');
        availableHoles.splice(randomIndex, 1);

        // Auto-hide mole after a random time
        const hideTime = Math.random() * 1000 + 800; // 800-1800ms
        setTimeout(() => {
            selectedHole.classList.remove('active');
            selectedHole.classList.remove('whacked');
        }, hideTime);
    }

    // Spawn next set of moles
    const nextSpawnTime = Math.random() * 800 + 400; // 400-1200ms
    moleInterval = setTimeout(spawnMoles, nextSpawnTime);
}

function whackMole(event) {
    if (!isGameActive) return;

    const hole = event.currentTarget;

    // Check if this hole has an active mole and hasn't been whacked yet
    if (hole.classList.contains('active') && !hole.classList.contains('whacked')) {
        hole.classList.add('whacked');

        // Increase score
        score++;
        scoreDisplay.textContent = score;

        // Show score popup
        showScorePopup(hole);

        // Play a sound effect (optional - would need audio file)
        // playSound('hit');

        // Remove active state after a short delay
        setTimeout(() => {
            hole.classList.remove('active');
            hole.classList.remove('whacked');
        }, 300);
    }
}

function showScorePopup(hole) {
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = '+1';
    hole.appendChild(popup);

    setTimeout(() => {
        popup.remove();
    }, 1000);
}

function endGame() {
    isGameActive = false;

    // Clear intervals
    clearInterval(gameInterval);
    clearTimeout(moleInterval);

    // Remove all active moles
    holes.forEach(hole => {
        hole.classList.remove('active');
        hole.classList.remove('whacked');
    });

    // Update high score if needed
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('whackAMoleHighScore', highScore);
        highScoreDisplay.textContent = highScore;
    }

    // Show game over screen
    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function resetGame() {
    // Hide game over screen
    gameOverScreen.classList.add('hidden');

    // Reset start button
    startBtn.disabled = false;
    startBtn.textContent = 'Start Game';

    // Reset displays
    scoreDisplay.textContent = '0';
    timeDisplay.textContent = '30';
}

// Add keyboard support for accessibility
document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !startBtn.disabled) {
        startGame();
    }
});

// Prevent context menu on moles
holes.forEach(hole => {
    hole.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
});
