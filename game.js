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
    menuSound.currentTime = 0;
    menuSound.play();
    startSound.currentTime = 0;
    startSound.play();
    customAlert.style.display = "none";
    restartGame();
});
alertContent.appendChild(alertRestartButton);
customAlert.appendChild(alertContent);
document.body.appendChild(customAlert);
// Function to show the custom alert
function showCustomAlert(isWin) {
    // Create message elements with proper styling
    const titleText = document.createElement("h1");
    titleText.textContent = isWin ? "YOU WIN!!!" : "GAME OVER!!!";
    titleText.style.fontFamily = "'Mystery Quest', cursive";
    titleText.style.color = "white";
    titleText.style.fontSize = "48px";
    titleText.style.margin = "0 0 10px 0";
    titleText.style.textShadow = "2px 2px 4px rgba(0, 0, 0, 0.5)";
    const subtitleText = document.createElement("h2");
    subtitleText.textContent = isWin ? "YOU ESCAPED!" : "YOU COULDN'T ESCAPE";
    subtitleText.style.fontFamily = "'Mystery Quest', cursive";
    subtitleText.style.color = "white";
    subtitleText.style.fontSize = "32px";
    subtitleText.style.margin = "0 0 20px 0";
    subtitleText.style.textShadow = "2px 2px 4px rgba(0, 0, 0, 0.5)";
    const scoreText = document.createElement("p");
    scoreText.textContent = `YOUR SCORE: ${score}`;
    scoreText.style.fontFamily = "'Mystery Quest', cursive";
    scoreText.style.color = "white";
    scoreText.style.fontSize = "36px";
    scoreText.style.margin = "0 0 30px 0";
    scoreText.style.textShadow = "2px 2px 4px rgba(0, 0, 0, 0.5)";
    // Clear previous content
    alertText.innerHTML = '';
    
    // Add new elements
    alertText.appendChild(titleText);
    alertText.appendChild(subtitleText);
    alertText.appendChild(scoreText);
    
    customAlert.style.display = "flex";
}
// Select game elements
const gameContainer = document.getElementById("game-container");
const witch = document.getElementById("witch");
const scoreboard = document.getElementById("score");
const timerDisplay = document.createElement("div");
let potions = []
timerDisplay.id = "timer";
timerDisplay.style.position = "absolute";
timerDisplay.style.top = "120px"; // Positioned below the hearts
timerDisplay.style.left = "10px"; // Align to the left
timerDisplay.style.color = "white";
timerDisplay.style.fontSize = "30px";
timerDisplay.style.fontWeight = "bold";
timerDisplay.textContent = "60"; // Initial timer value
gameContainer.appendChild(timerDisplay);
let witchTop = 250; // Initial witch position
let gravity = 2; // Gravity effect
let isGameOver = false;
let score = 0;
let timeLeft = 60; // Timer duration in seconds
let isPaused = false; // Tracks whether the game is paused
let gameLoop = null;
let currentAnimationFrame = null;
const startSound = new Audio('sounds/witch-cackle.mp3');
const batSound = new Audio('sounds/bats-flapping.mp3');
const menuSound = new Audio('sounds/game-menu.mp3');
const backgroundMusic = new Audio('sounds/background-sound.mp3');
const pipeSound = new Audio('sounds/pipes.mp3');
const potionSound = new Audio('sounds/potion.mp3');
const winSound = new Audio('sounds/win.mp3');
const loseSound = new Audio('sounds/lose.mp3');
const pointLossSound = new Audio('sounds/point-loss.mp3');
const thunderSound = new Audio('sounds/thunder.mp3');
startSound.volume = 0.3;
batSound.volume = 0.2;
menuSound.volume = 0.3;
backgroundMusic.volume = 0.2;
pipeSound.volume = 0.3;
potionSound.volume = 0.3;
winSound.volume = 0.4;
loseSound.volume = 0.4;
pointLossSound.volume = 0.3;
thunderSound.volume = 0.6;
thunderSound.loop = true;
thunderSound.play();
let hasPlayedBatSound = false;
let isRestarting = false;  // New flag to track restart state
function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        pauseOverlay.style.display = "flex";
        // Store current time of all playing sounds and pause them
        const sounds = [
            startSound, batSound, menuSound, pipeSound, 
            potionSound, winSound, loseSound, pointLossSound
        ];
        
        sounds.forEach(sound => {
            if (!sound.paused && sound.currentTime > 0) {
                sound.pause();
                // Store the current time position
                sound.dataset.pausedAt = sound.currentTime;
            }
        });
    } else {
        pauseOverlay.style.display = "none";
        // Resume all sounds that were playing
        const sounds = [
            startSound, batSound, menuSound, pipeSound, 
            potionSound, winSound, loseSound, pointLossSound
        ];
        
        sounds.forEach(sound => {
            if (sound.dataset.pausedAt) {
                sound.currentTime = parseFloat(sound.dataset.pausedAt);
                sound.play();
                delete sound.dataset.pausedAt;
            }
        });
    }
}
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !isGameOver) { // Only allow pause menu when game is not over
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
pauseOverlay.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
pauseOverlay.style.display = "none";
pauseOverlay.style.justifyContent = "center";
pauseOverlay.style.alignItems = "center";
pauseOverlay.style.flexDirection = "column";
pauseOverlay.style.zIndex = "10000";
// Create pause title
const pauseTitle = document.createElement("h2");
pauseTitle.textContent = "PAUSED";
pauseTitle.style.color = "white";
pauseTitle.style.fontFamily = "'Mystery Quest', cursive";
pauseTitle.style.fontSize = "48px";
pauseTitle.style.margin = "0 0 20px 0";
pauseOverlay.appendChild(pauseTitle);
// Create Resume button
const resumeButton = document.createElement("button");
resumeButton.textContent = "Resume";
resumeButton.style.padding = "10px 20px";
resumeButton.style.width = "200px";
resumeButton.style.fontSize = "20px";
resumeButton.style.backgroundColor = "white";
resumeButton.style.border = "none";
resumeButton.style.borderRadius = "5px";
resumeButton.style.cursor = "pointer";
resumeButton.style.margin = "10px";
resumeButton.style.fontFamily = "inherit";
resumeButton.style.fontWeight = "bold";
resumeButton.addEventListener("click", () => {
    menuSound.currentTime = 0;
    menuSound.play();
    togglePause();
});
pauseOverlay.appendChild(resumeButton);
// Create Restart button
const restartButton = document.createElement("button");
restartButton.textContent = "Restart";
restartButton.style.padding = "10px 20px";
restartButton.style.width = "200px";
restartButton.style.fontSize = "20px";
restartButton.style.backgroundColor = "white";
restartButton.style.border = "none";
restartButton.style.borderRadius = "5px";
restartButton.style.cursor = "pointer";
restartButton.style.margin = "10px";
restartButton.style.fontFamily = "inherit";
restartButton.style.fontWeight = "bold";
restartButton.addEventListener("click", () => {
    isRestarting = true;  // Set flag before restarting
    menuSound.currentTime = 0;
    menuSound.play();
    startSound.currentTime = 0;
    startSound.play();
    restartGame();
});
pauseOverlay.appendChild(restartButton);
gameContainer.appendChild(pauseOverlay);
// Timer countdown - FIXED VERSION
let timerInterval = null;  // Add this to track the timer interval
function startTimer() {
    // Clear existing timer if any
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    timerInterval = setInterval(() => {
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
    }, 1000);
}
// Check win/loss condition
function checkWinCondition() {
    isGameOver = true;
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
    winSound.currentTime = 0;
    winSound.play();
    showCustomAlert(true);
}
function createPotion(pipeX, gapCenterY) {
    const potion = document.createElement("div");
    potion.classList.add("potion");
    potion.style.position = "absolute";
    potion.style.left = `${pipeX + 30}px`; // Center in pipe gap
    potion.style.top = `${gapCenterY - 25}px`; // Center vertically in gap
    potion.style.width = "50px";
    potion.style.height = "50px";
    potion.style.backgroundImage = "url('pictures/potion.png')";
    potion.style.backgroundSize = "contain";
    potion.style.backgroundRepeat = "no-repeat";
    potion.style.zIndex = "5";
    gameContainer.appendChild(potion);
    potions.push(potion);
    return potion;
}
// Variable to control horizontal gap between pipes
const pipeHorizontalGap = 300; // Adjust this value as needed for consistent spacing
let lastPipeX = window.innerWidth; // Start pipes off-screen
let pipeID = 0; // Unique identifier for each pipe pair
function createPipe() {
    // Only create a new pipe if there's enough space
    const pipes = document.querySelectorAll('.pipe');
    const lastPipe = pipes[pipes.length - 1];
    
    if (lastPipe) {
        const lastPipePosition = parseInt(lastPipe.style.left);
        if (lastPipePosition > window.innerWidth - pipeHorizontalGap) {
            return; // Skip creating a new pipe if there isn't enough space
        }
    }
    const pipeTop = document.createElement("div");
    const pipeBottom = document.createElement("div");
    pipeTop.classList.add("pipe");
    pipeBottom.classList.add("pipe");
    const pipeGap = 190;
    const pipeHeight = Math.floor(Math.random() * 200) + 100;
     // Calculate gap center for potion placement
     const gapCenterY = pipeHeight + (pipeGap / 2);
     // 30% chance to add a potion
     if (Math.random() < 0.3) {
         const potion = createPotion(window.innerWidth, gapCenterY);
         
         // Move the potion with the pipes
         function movePotion() {
             if (isGameOver || !potion.parentElement) return;
             
             if (!isPaused) {
                 const potionX = parseInt(potion.style.left) - 2; // Same speed as pipes
                 potion.style.left = `${potionX}px`;
 
                 // Check for collision with witch
                 const witchRect = witch.getBoundingClientRect();
                 const potionRect = potion.getBoundingClientRect();
 
                 if (
                     witchRect.right > potionRect.left &&
                     witchRect.left < potionRect.right &&
                     witchRect.bottom > potionRect.top &&
                     witchRect.top < potionRect.bottom
                 ) {
                     potionSound.currentTime = 0;
                     potionSound.play();
                     score += 3;
                     scoreboard.textContent = score;
                     potion.remove();
                     potions = potions.filter(p => p !== potion);
                 }
 
                 // Remove potion if off screen
                 if (potionX < -50) {
                     potion.remove();
                     potions = potions.filter(p => p !== potion);
                 }
             }
             requestAnimationFrame(movePotion);
         }
         movePotion();
     }
 
    
    pipeTop.style.height = pipeHeight + "px";
    pipeTop.style.top = "0";
    pipeTop.style.left = `${window.innerWidth}px`;
    
    pipeBottom.style.height = window.innerHeight - pipeHeight - pipeGap + "px";
    pipeBottom.style.bottom = "0";
    pipeBottom.style.left = `${window.innerWidth}px`;
    // Assign unique IDs to the pipes
    pipeTop.setAttribute("data-pipe-id", pipeID);
    pipeBottom.setAttribute("data-pipe-id", pipeID);
    pipeID++;
    gameContainer.appendChild(pipeTop);
    gameContainer.appendChild(pipeBottom);
    movePipes(pipeTop, pipeBottom);
}
// Move pipes to the left
function movePipes(pipeTop, pipeBottom) {
    let pipePosition = window.innerWidth;
    let scoreGiven = false;

    function animate() {
        // Check for game over or restart
        if (isGameOver || isRestarting) {
            pipeTop.remove();
            pipeBottom.remove();
            return;
        }
        if (!isPaused) {
            pipePosition -= 2;
            pipeTop.style.left = `${pipePosition}px`;
            pipeBottom.style.left = `${pipePosition}px`;
            
            // Collision detection - Make sure it works even during restart
            if (pipePosition < 100 && pipePosition > 40 && !isRestarting) {
                const witchRect = witch.getBoundingClientRect();
                const topPipeRect = pipeTop.getBoundingClientRect();
                const bottomPipeRect = pipeBottom.getBoundingClientRect();
                
                // Adjust collision box to be smaller than the witch element
                const collisionMargin = 40;
                const witchCollisionBox = {
                    top: witchRect.top + collisionMargin,
                    bottom: witchRect.bottom - collisionMargin,
                    left: witchRect.left + collisionMargin,
                    right: witchRect.right - collisionMargin
                };
                
                // Check collision with pipes
                if (witchCollisionBox.right > topPipeRect.left && 
                    witchCollisionBox.left < topPipeRect.right && 
                    (witchCollisionBox.top < topPipeRect.bottom || 
                     witchCollisionBox.bottom > bottomPipeRect.top)) {
                    const collidedPipeID = pipeTop.getAttribute("data-pipe-id");
                    handleCollision(collidedPipeID);
                }
            }

            // Score increment
            if (pipePosition <= 40 && !scoreGiven && !isRestarting) {
                scoreGiven = true;
                if (!collisionCooldown) {
                    pipeSound.currentTime = 0;
                    pipeSound.play();
                    score++;
                    scoreboard.textContent = score;
                }
            }

            if (pipePosition < -60) {
                pipeTop.remove();
                pipeBottom.remove();
                return;
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}
// Create flying bats towards witch
function createBats() {
    if (isPaused) return;
    
    // Play bat sound only for the first bat
    if (!hasPlayedBatSound) {
        batSound.currentTime = 0;
        batSound.play();
        hasPlayedBatSound = true;
    }
    
    const bat = document.createElement("div");
    bat.classList.add("flying-object");
    const batPositionY = Math.floor(Math.random() * window.innerHeight);
    bat.style.left = `${window.innerWidth}px`;
    bat.style.top = `${batPositionY}px`;
    gameContainer.appendChild(bat);
    moveBats(bat);
}
// Move bats from right to left
function moveBats(bat) {
    let batPositionX = window.innerWidth;
    function animate() {
        if (isGameOver) {
            bat.remove();
            return;
        }
        if (!isPaused) {
            batPositionX -= 6; // Speed of bats flying
            bat.style.left = `${batPositionX}px`;
            // Check for collision with the witch
            if (
                batPositionX <= 80 && 
                batPositionX >= 50 && 
                parseInt(bat.style.top) + 30 >= witchTop &&
                parseInt(bat.style.top) <= witchTop + 30
            ) {
                if (!collisionCooldown) {
                    collisionCooldown = true; // Activate cooldown
                    setTimeout(() => {
                        collisionCooldown = false; // Reset cooldown after 500ms
                    }, 500);
                    gameOver();
                }
            }
            // Remove bats if off-screen
            if (batPositionX < -30) {
                bat.remove();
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
    thunderSound.pause();
    thunderSound.currentTime = 0;
    
    menuSound.currentTime = 0;
    menuSound.play();
    startSound.currentTime = 0;
    startSound.play();
    startScreen.style.opacity = 0;
    gameContainer.style.display = 'block';
    gameContainer.style.opacity = 1;
    setTimeout(() => {
        startScreen.style.display = 'none';
        startGame();
    }, 500);
});
// Apply gravity
function applyGravity() {
    // Cancel any existing animation frame
    if (currentAnimationFrame) {
        cancelAnimationFrame(currentAnimationFrame);
    }
    function animate() {
        if (isGameOver) return;
        if (!isPaused) {
            witchTop += gravity;
            witch.style.top = `${witchTop}px`;
            // Check if thw witch hits the ground or flies out of bounds
            if (witchTop >= window.innerHeight - 30 || witchTop <= 0) {
                gameOver();
            }
        }
        currentAnimationFrame = requestAnimationFrame(animate);
    }
    animate();
}
// Make the witch jump
function flap() {
    witchTop -= 40; // Jump height
}
// Event listeners for user input
document.addEventListener("keydown", (event) => {
    if (!isGameOver) {
        // Check for ArrowUp, W, w, or Tab keys
        if (event.key === "ArrowUp" || event.key === "w" || event.key === "W" || event.key === " ") {
            event.preventDefault();
            flap(); // the witch moves when any of the listed keys are pressed
        }
    }
});
// Add this function before the pause overlay creation
function restartGame() {
    isRestarting = true;  // Set flag during restart
    
    // Clear the timer interval first
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Reset the bat sound flag
    hasPlayedBatSound = false;
    
    // Clear any existing animation frame
    if (currentAnimationFrame) {
        cancelAnimationFrame(currentAnimationFrame);
    }
    
    // Clear any existing game loop
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    
    // Reset game state variables
    isGameOver = false;
    score = 0;
    lives = 3;
    witchTop = 250;
    timeLeft = 60;
    potions.forEach(potion => potion.remove());
    potions = [];
    
    // Reset UI elements
    scoreboard.textContent = "0";
    timerDisplay.textContent = "60";
    updateLivesUI(lives);
    
    // Clear existing pipes
    const pipes = document.querySelectorAll('.pipe');
    pipes.forEach(pipe => pipe.remove());
    
    // Clear existing bats
    const bats = document.querySelectorAll('.flying-object');
    bats.forEach(bat => bat.remove());
    
    // Reset witch position
    witch.style.top = `${witchTop}px`;
    
    // Show game container
    gameContainer.style.display = "block";
    
    // Reset pipe ID counter
    pipeID = 0;
    lastPipeX = window.innerWidth;
    
    // Unpause and start fresh game
    isPaused = false;
    pauseOverlay.style.display = "none";
    
    // Clear any existing intervals
    if (window.gameIntervals) {
        window.gameIntervals.forEach(interval => clearInterval(interval));
    }
    window.gameIntervals = [];
    
    // Reset the background music
    backgroundMusic.currentTime = 0;
    backgroundMusic.play();
    
    // Start fresh game with a small delay
    setTimeout(() => {
        isRestarting = false;  // Reset flag after restart
        startGame();
    }, 50);
}
// Add lives UI
const livesContainer = document.createElement("div");
livesContainer.id = "lives-container";
livesContainer.style.position = "absolute";
livesContainer.style.top = "15px"; // Below the score
livesContainer.style.left = "2px";
livesContainer.style.display = "flex";
livesContainer.style.gap = "5px"; // Space between hearts
livesContainer.style.zIndex = "9998";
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
let collisionCooldown = false; // Tracks if the witch is in a collision cooldown period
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
        lives--; // Decrease life first
        pointLossSound.currentTime = 0; // Play sound immediately after life decrease
        pointLossSound.play();
        
        // Then do the rest of the updates
        updateLivesUI(lives);
        witchTop = 250;
        witch.style.top = `${witchTop}px`;
    } else {
        // End the game if no lives are left
        isGameOver = true;
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
        loseSound.currentTime = 0;
        loseSound.play();
        showCustomAlert(false);
    }
}
// Modify startGame function to store intervals
function startGame() {
    // Start background music
    backgroundMusic.currentTime = 0;
    backgroundMusic.play();
    
    // Clear any existing game loop
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    
    // Clear any existing animation frame
    if (currentAnimationFrame) {
        cancelAnimationFrame(currentAnimationFrame);
    }
    startTimer();
    applyGravity();
    
    // Generate multiple bats from right to left
    gameLoop = setInterval(() => {
        if (!isGameOver) {
            createBats();
            setTimeout(createBats, 500);
            setTimeout(createBats, 900);
            setTimeout(createBats, 1000);
            setTimeout(createBats, 1300);
        }
    }, 1000);
    
    let pipeInterval = setInterval(() => {
        if (!isGameOver && !isPaused) {
            createPipe();
        }
    }, 2700);
    
    // Store intervals for cleanup
    window.gameIntervals = [gameLoop, pipeInterval];
    
    // Stop bats after pipes start appearing
    setTimeout(() => {
        clearInterval(gameLoop);
        window.gameIntervals = window.gameIntervals.filter(interval => interval !== gameLoop);
    }, 2000);
}
