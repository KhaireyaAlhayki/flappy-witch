// Create custom alert elements
const customAlert = document.createElement("div");
customAlert.id = "custom-alert";
const alertContent = document.createElement("div");
alertContent.id = "alert-content";
// Create text container for the alert
const alertText = document.createElement("p");
alertText.id = "alert-text";
alertText.style.margin = "0"; // Remove default margin
alertContent.appendChild(alertText);
// Create restart button for the alert
const alertRestartButton = document.createElement("button");
alertRestartButton.textContent = "Restart";
alertRestartButton.style.marginTop = "20px";
alertRestartButton.style.padding = "10px 20px";
alertRestartButton.style.backgroundColor = "white";
alertRestartButton.style.color = "black";
alertRestartButton.style.border = "none";
alertRestartButton.style.borderRadius = "5px";
alertRestartButton.style.cursor = "pointer";
alertRestartButton.style.fontWeight = "bold";
alertRestartButton.addEventListener("click", () => {
    // location.reload(); // Reload the game
    // Reset variables and game state before starting again
    isGameOver = false;
    score = 0;
    lives = 3;
    birdTop = 250;
    timeLeft = 60;
    scoreboard.textContent = score;
    timerDisplay.textContent = timeLeft;
    gameContainer.style.display = "block"; // Ensure game is visible
    customAlert.style.display = "none"; // Hide restart message
    startGame(); // Restart the game logic
});
alertContent.appendChild(alertRestartButton);
customAlert.appendChild(alertContent);
document.body.appendChild(customAlert);
// Function to show the custom alert
function showCustomAlert(message) {
    alertText.textContent = message; // Set the alert message
    customAlert.style.display = "flex"; // Show the alert
}
// Select game elements
const gameContainer = document.getElementById("game-container");
const bird = document.getElementById("bird");
const scoreboard = document.getElementById("score");
const timerDisplay = document.createElement("div");
timerDisplay.id = "timer";
timerDisplay.style.position = "absolute";
timerDisplay.style.top = "120px"; // Positioned below the hearts
timerDisplay.style.left = "10px"; // Align to the left
timerDisplay.style.color = "white";
timerDisplay.style.fontSize = "30px";
timerDisplay.style.fontWeight = "bold";
timerDisplay.textContent = "60"; // Initial timer value
gameContainer.appendChild(timerDisplay);
let birdTop = 250; // Initial bird position
let gravity = 2; // Gravity effect
let isGameOver = false;
let score = 0;
let timeLeft = 60; // Timer duration in seconds
let isPaused = false; // Tracks whether the game is paused
function togglePause() {
    isPaused = !isPaused; // Toggle the pause state
    // Display pause feedback
    if (isPaused) {
        pauseOverlay.style.display = "flex"; // Show pause overlay
    } else {
        pauseOverlay.style.display = "none"; // Hide pause overlay
    }
}
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        togglePause();
    }
});
const pauseOverlay = document.createElement("div");
pauseOverlay.id = "pause-overlay";
pauseOverlay.style.position = "absolute";
pauseOverlay.style.top = "0";
pauseOverlay.style.left = "0";
pauseOverlay.style.width = "100%";
pauseOverlay.style.height = "100%";
pauseOverlay.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
pauseOverlay.style.color = "white";
pauseOverlay.style.fontSize = "40px";
pauseOverlay.style.fontWeight = "bold";
pauseOverlay.style.display = "flex";
pauseOverlay.style.justifyContent = "center";
pauseOverlay.style.alignItems = "center";
pauseOverlay.style.zIndex = "9999";
pauseOverlay.style.display = "none"; // Initially hidden
pauseOverlay.textContent = "Paused";
gameContainer.appendChild(pauseOverlay);
// Timer countdown
function startTimer() {
    const timerInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(timerInterval);
        } else if (!isPaused) {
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
    showCustomAlert(`You Win! Your Score: ${score}`);
}
// Variable to control horizontal gap between pipes
const pipeHorizontalGap = 300; // Adjust this value as needed for consistent spacing
let lastPipeX = window.innerWidth; // Start pipes off-screen
let pipeID = 0; // Unique identifier for each pipe pair
function createPipe() {
    const pipeTop = document.createElement("div");
    const pipeBottom = document.createElement("div");
    pipeTop.classList.add("pipe");
    pipeBottom.classList.add("pipe");
    const pipeGap = 170;
    const pipeHeight = Math.floor(Math.random() * 200) + 100;
    pipeTop.style.height = pipeHeight + "px";
    pipeTop.style.top = "0";
    pipeTop.style.left = `${lastPipeX}px`; // Use tracked position
    pipeBottom.style.height = window.innerHeight - pipeHeight - pipeGap + "px";
    pipeBottom.style.bottom = "0";
    pipeBottom.style.left = `${lastPipeX}px`;
    // Assign unique IDs to the pipes
    pipeTop.setAttribute("data-pipe-id", pipeID);
    pipeBottom.setAttribute("data-pipe-id", pipeID);
    pipeID++; // Increment pipe ID
    gameContainer.appendChild(pipeTop);
    gameContainer.appendChild(pipeBottom);
     // Update the position of the next pipe
     lastPipeX += pipeHorizontalGap;
    movePipes(pipeTop, pipeBottom);
}
// Move pipes to the left
function movePipes(pipeTop, pipeBottom) {
    let pipePosition = window.innerWidth;
    function animate() {
        if (isGameOver) {
            pipeTop.remove();
            pipeBottom.remove();
            return;
        }
        if (!isPaused) {
            pipePosition -= 2; // Speed of pipes
            pipeTop.style.left = `${pipePosition}px`;
            pipeBottom.style.left = `${pipePosition}px`;
            // Collision detection
            if (pipePosition < 100 && pipePosition > 40) {
                if (
                    birdTop < pipeTop.offsetHeight ||
                    birdTop + 30 > window.innerHeight - pipeBottom.offsetHeight
                ) {
                    const collidedPipeID = pipeTop.getAttribute("data-pipe-id");
                    handleCollision(collidedPipeID); // Handle collision
                }
            }
            // Increment score and remove pipes if off-screen
            if (pipePosition === 40) {
                score++;
                scoreboard.textContent = score;
            }
            if (pipePosition < -60) {
                pipeTop.remove();
                pipeBottom.remove();
                return; // Exit if pipes are off-screen
            }
        }
        requestAnimationFrame(animate); // Call the next frame
    }
    animate(); // Start the animation
}
// Create flying rockets
function createRocket() {
    if (isPaused) return; // Prevent rocket creation when paused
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
    let rocketPositionX = window.innerWidth;
    function animate() {
        if (isGameOver) {
            rocket.remove();
            return;
        }
        if (!isPaused) {
            rocketPositionX -= 6; // Speed of rockets
            rocket.style.left = `${rocketPositionX}px`;
            // Check for collision with the bird
            if (
                rocketPositionX <= 80 && 
                rocketPositionX >= 50 && 
                parseInt(rocket.style.top) + 30 >= birdTop &&
                parseInt(rocket.style.top) <= birdTop + 30
            ) {
                if (!collisionCooldown) {
                    collisionCooldown = true; // Activate cooldown
                    setTimeout(() => {
                        collisionCooldown = false; // Reset cooldown after 500ms
                    }, 500);
                    gameOver();
                }
            }
            // Remove rocket if off-screen
            if (rocketPositionX < -30) {
                rocket.remove();
                return;
            }
        }
        requestAnimationFrame(animate); // Call the next frame
    }
    animate(); // Start the animation
}

const startButton = document.getElementById('start-button');
const startScreen = document.getElementById('start-screen');

// When the start button is clicked, hide the start screen and show the game
startButton.addEventListener('click', () => {
  startScreen.style.opacity = 0;
  gameContainer.style.display = 'block';
  gameContainer.style.opacity = 1;

  setTimeout(() => {
    startScreen.style.display = 'none'; // Hide start screen completely after transition
    startGame(); // Start the game only when the button is clicked
  }, 500); // Duration of the fade-out transition
});



// Apply gravity
function applyGravity() {
    function animate() {
        if (isGameOver) return;
        if (!isPaused) {
            birdTop += gravity;
            bird.style.top = `${birdTop}px`;
            // Check if bird hits the ground or flies out of bounds
            if (birdTop >= window.innerHeight - 30 || birdTop <= 0) {
                gameOver();
            }
        }
        requestAnimationFrame(animate); // Call the next frame
    }
    animate(); // Start the animation
}
// Make the bird jump
function flap() {
    birdTop -= 40; // Jump height
}
// End the game
// function gameOver() {
//     isGameOver = true;
//     alert(`Game Over! Your Score: ${score}`);
//     location.reload(); // Reload the game
// }
// Event listeners for user input
document.addEventListener("keydown", (event) => {
    if (!isGameOver) {
        // Check for ArrowUp, W, w, or Tab keys
        if (event.key === "ArrowUp" || event.key === "w" || event.key === "W" || event.key === " ") {
            event.preventDefault();
            flap(); // Bird moves when any of the listed keys are pressed
        }
    }
});

// Start the game
function startGame() {
    startTimer();
    applyGravity();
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
        if (!isGameOver && !isPaused) {
            createPipe(); // Generate pipes every 2 seconds
        }
    }, 2700); // Generate pipes every 2 seconds
    
    // Stop rockets after pipes start appearing
    setTimeout(() => {
        clearInterval(rocketInterval); // Stop rocket creation when pipes start
    }, 2000); // Stop rockets after 2 seconds (when pipes start to appear)
}
// Add lives UI
const livesContainer = document.createElement("div");
livesContainer.id = "lives-container";
livesContainer.style.position = "absolute";
livesContainer.style.top = "15px"; // Below the score
livesContainer.style.left = "2px";
livesContainer.style.display = "flex";
livesContainer.style.gap = "5px"; // Space between hearts
livesContainer.style.zIndex = '9999';
gameContainer.appendChild(livesContainer);
// Add two hearts to represent lives
function updateLivesUI(lives) {
    livesContainer.innerHTML = ""; // Clear previous hearts
    for (let i = 0; i < lives; i++) {
        const heart = document.createElement("div");
        heart.style.width = "40px";
        heart.style.height = "40px";
        heart.style.backgroundImage = "url('pictures/po.gif')"; // URL of heart icon
        heart.style.backgroundSize = "cover";
        livesContainer.appendChild(heart);
    }
}
// Variables for lives
let lives = 3; // Player starts with two lives
updateLivesUI(lives);
let collisionCooldown = false; // Tracks if the bird is in a collision cooldown period
function handleCollision(collidedPipeID) {
    if (collisionCooldown) return; // Skip if in cooldown
    collisionCooldown = true; // Activate cooldown
    setTimeout(() => {
        collisionCooldown = false; // Reset cooldown after 500ms
    }, 500);
    const pipes = document.querySelectorAll(`[data-pipe-id="${collidedPipeID}"]`);
    // Remove the pipes from the DOM
    pipes.forEach(pipe => pipe.remove());
    gameOver(); // Call the gameOver logic to handle lives
}
// Modify gameOver function to account for lives
function gameOver() {
    if (lives > 1) {
        // Lose a life and reset bird position
        lives--;
        updateLivesUI(lives);
        birdTop = 250; // Reset bird position to the starting point
        bird.style.top = `${birdTop}px`;
        //alert("You lost a life! Be careful!");
    } else {
        // End the game if no lives are left
        isGameOver = true;
        showCustomAlert(`Game Over!Your Score: ${score}`);
    }
}