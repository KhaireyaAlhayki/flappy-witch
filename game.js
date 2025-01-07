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

// Add Mansion Element
const mansion = document.createElement("div");
mansion.id = "mansion";
mansion.style.position = "absolute";
mansion.style.width = "600px";
mansion.style.height = "500px";
mansion.style.backgroundImage = "url('./mansionh.png')"; // Replace with mansion image URL
mansion.style.backgroundSize = "cover";
mansion.style.left = "100px"; // Behind the bird
mansion.style.top = "50px"; // Vertically aligned with the bird
gameContainer.appendChild(mansion);

// Position the bird after the mansion
bird.style.position = "absolute";
bird.style.left = "700px"; // Position the bird to the right of the mansion
bird.style.top = `${birdTop}px`; // Maintain the initial vertical position


// Move the Mansion Out of View
function escapeMansion() {
    let mansionPosition = 100;
    const mansionInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(mansionInterval);
            mansion.remove();
        } else {
            mansionPosition -= 4; // Speed of mansion movement
            mansion.style.left = `${mansionPosition}px`;

            // Remove mansion when out of view
            if (mansionPosition < -600) {
                clearInterval(mansionInterval);
                mansion.remove();
                startBatsPhase();
            }
        }
    }, 16); // ~60 FPS
}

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
    const pipeGap = 170;
    const pipeHeight = Math.floor(Math.random() * 200) + 100;
    pipeTop.style.height = pipeHeight + "px";
    pipeTop.style.top = "0";
    pipeTop.style.left = "100%";
    pipeBottom.style.height = window.innerHeight - pipeHeight - pipeGap + "px";
    pipeBottom.style.bottom = "0";
    pipeBottom.style.left = "100%";
    gameContainer.appendChild(pipeTop);
    gameContainer.appendChild(pipeBottom);
    movePipes(pipeTop, pipeBottom);
}
// Move pipes to the left
function movePipes(pipeTop, pipeBottom) {
    let pipePosition = window.innerWidth;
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
                    birdTop + 30 > window.innerHeight - pipeBottom.offsetHeight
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
// Create flying rockets
function createRocket() {
    const rocket = document.createElement("div");
    rocket.classList.add("flying-object");
    // Position rockets off-screen on the right side
    const rocketPositionY = Math.floor(Math.random() * window.innerHeight); // Random vertical position
    rocket.style.left = `${window.innerWidth}px`; // Start off-screen on the right
    rocket.style.top = `${rocketPositionY}px`;
    gameContainer.appendChild(rocket);
    moveRocket(rocket);
}
// Move rockets from right to left
function moveRocket(rocket) {
    let rocketPositionX = window.innerWidth; // Start from the right side of the screen
    const rocketInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(rocketInterval);
            rocket.remove();
        } else {
            rocketPositionX -= 6; // Speed of rockets (moving left)
            rocket.style.left = `${rocketPositionX}px`;
            // Check for collision with the bird
            if (
                rocketPositionX <= 80 && 
                rocketPositionX >= 50 && // Check if the rocket intersects the bird's horizontal position
                parseInt(rocket.style.top) + 30 >= birdTop &&
                parseInt(rocket.style.top) <= birdTop + 30
            ) {
                gameOver();
            }
            // Remove rocket if off-screen (when it moves past the screen)
            if (rocketPositionX < -30) {
                clearInterval(rocketInterval);
                rocket.remove();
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
            if (birdTop >= window.innerHeight - 30 || birdTop <= 0) {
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
    escapeMansion();

    // Generate multiple rockets from right to left
    let rocketInterval = setInterval(() => {
        if (!isGameOver) {
            createRocket(); // Create new rockets every 1 second
            setTimeout(createRocket, 500); // Create a second rocket 0.5 seconds later
            setTimeout(createRocket, 900);
            setTimeout(createRocket, 1000);
            setTimeout(createRocket, 1300);
        }
    }, 1000); // Generate rockets every second (adjust to suit the speed)
    let pipeInterval = setInterval(() => {
        if (!isGameOver) {
            createPipe(); // Generate pipes every 2 seconds
        }
    }, 2000); // Generate pipes every 2 seconds
    // Stop rockets after pipes start appearing
    setTimeout(() => {
        clearInterval(rocketInterval); // Stop rocket creation when pipes start
    }, 2000); // Stop rockets after 2 seconds (when pipes start to appear)
}
// Add lives UI
const livesContainer = document.createElement("div");
livesContainer.id = "lives-container";
livesContainer.style.position = "absolute";
livesContainer.style.top = "50px"; // Below the score
livesContainer.style.left = "2px";
livesContainer.style.display = "flex";
livesContainer.style.gap = "5px"; // Space between hearts
gameContainer.appendChild(livesContainer);
// Add two hearts to represent lives
function updateLivesUI(lives) {
    livesContainer.innerHTML = ""; // Clear previous hearts
    for (let i = 0; i < lives; i++) {
        const heart = document.createElement("div");
        heart.style.width = "40px";
        heart.style.height = "40px";
        heart.style.backgroundImage = "url('./lifeHearts.png')"; // URL of heart icon
        heart.style.backgroundSize = "cover";
        livesContainer.appendChild(heart);
    }
}
// Variables for lives
let lives = 2; // Player starts with two lives
updateLivesUI(lives);
// Modify gameOver function to account for lives
function gameOver() {
    if (lives > 1) {
        // Lose a life and reset bird position
        lives--;
        updateLivesUI(lives);
        birdTop = 250; // Reset bird position to the starting point
        bird.style.top = `${birdTop}px`;
        alert("You lost a life! Be careful!");
    } else {
        // End the game if no lives are left
        isGameOver = true;
        alert(`Game Over! Your Score: ${score}`);
        location.reload(); // Reload the game
    }
}
startGame();
