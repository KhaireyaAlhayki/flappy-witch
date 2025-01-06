// Select game elements
const gameContainer = document.getElementById("game-container");
const bird = document.getElementById("bird");
const scoreboard = document.getElementById("score");
const timerDisplay = document.createElement("div");

timerDisplay.id = "timer";
timerDisplay.style.position = "absolute";
timerDisplay.style.top = "10px";
timerDisplay.style.right = "10px";
timerDisplay.style.color = "black";
timerDisplay.style.fontSize = "20px";
timerDisplay.textContent = "60";
gameContainer.appendChild(timerDisplay);

let birdTop = 250; // Initial bird position
let gravity = 2; // Gravity effect
let isGameOver = false;
let score = 0;
let timeLeft = 60; // Timer duration in seconds

// Timer countdown
function startTimer() {
    const timerInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(timerInterval);
        } else {
            timeLeft--;
            timerDisplay.textContent = timeLeft;
            if (timeLeft === 0) {
                clearInterval(timerInterval);
                checkWinCondition();
            }
        }
    }, 1000); // Decrease time every second
}

// Check win/loss condition
function checkWinCondition() {
    isGameOver = true;
    alert(`You Win! Your Score: ${score}`);
    location.reload(); // Reload the game
}

// Create pipes
function createPipe() {
    const pipeTop = document.createElement("div");
    const pipeBottom = document.createElement("div");

    pipeTop.classList.add("pipe");
    pipeBottom.classList.add("pipe");

    const pipeGap = 150;
    const pipeHeight = Math.floor(Math.random() * 200) + 100;

    pipeTop.style.height = pipeHeight + "px";
    pipeTop.style.top = "0";
    pipeTop.style.left = "400px";

    pipeBottom.style.height = 600 - pipeHeight - pipeGap + "px";
    pipeBottom.style.bottom = "0";
    pipeBottom.style.left = "400px";

    gameContainer.appendChild(pipeTop);
    gameContainer.appendChild(pipeBottom);

    movePipes(pipeTop, pipeBottom);
}

// Move pipes to the left
function movePipes(pipeTop, pipeBottom) {
    let pipePosition = 400;

    const pipeInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(pipeInterval);
            pipeTop.remove();
            pipeBottom.remove();
        } else {
            pipePosition -= 2; // Speed of pipes
            pipeTop.style.left = `${pipePosition}px`;
            pipeBottom.style.left = `${pipePosition}px`;

            // Collision detection
            if (pipePosition < 100 && pipePosition > 40) {
                if (
                    birdTop < pipeTop.offsetHeight ||
                    birdTop + 30 > 600 - pipeBottom.offsetHeight
                ) {
                    gameOver();
                }
            }

            // Update score
            if (pipePosition === 40) { // Increment score when the pipe passes the bird
                score++;
                scoreboard.textContent = score;
            }

            // Remove pipes if off-screen
            if (pipePosition < -60) {
                clearInterval(pipeInterval);
                pipeTop.remove();
                pipeBottom.remove();
            }
        }
    }, 16); // ~60 FPS
}

// Apply gravity
function applyGravity() {
    const gravityInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(gravityInterval);
        } else {
            birdTop += gravity;
            bird.style.top = `${birdTop}px`;

            // Check if bird hits the ground or flies out of bounds
            if (birdTop >= 570 || birdTop <= 0) {
                gameOver();
            }
        }
    }, 16); // ~60 FPS
}

// Make the bird jump
function flap() {
    birdTop -= 40; // Jump height
}

// End the game
function gameOver() {
    isGameOver = true;
    alert(`Game Over! Your Score: ${score}`);
    location.reload(); // Reload the game
}

// Event listeners for user input
document.addEventListener("keydown", () => {
    if (!isGameOver) {
        flap();
    }
});

// Start the game
function startGame() {
    startTimer();
    applyGravity();
    setInterval(() => {
        if (!isGameOver) {
            createPipe();
        }
    }, 2000); // Generate pipes every 2 seconds
}

startGame();
