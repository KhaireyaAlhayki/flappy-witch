import { createCustomAlert, createPauseOverlay, createLivesUI } from './ui.js';
import { AudioManager } from './audio.js';
import { PipeManager, BatManager } from './gameObjects.js';

class Game {
    constructor() {
        // Game elements
        this.gameContainer = document.getElementById("game-container");
        this.witch = document.getElementById("witch");
        this.scoreboard = document.getElementById("score");
        this.startButton = document.getElementById('start-button');
        this.startScreen = document.getElementById('start-screen');

        // Game state
        this.witchTop = 250;
        this.gravity = 2;
        this.isGameOver = false;
        this.score = 0;
        this.timeLeft = 60;
        this.isPaused = false;
        this.lives = 3;
        this.collisionCooldown = false;
        
        // Interval tracking
        this.gameLoop = null;
        this.currentAnimationFrame = null;
        this.timerInterval = null;
        this.pipeInterval = null;
        this.gameIntervals = [];

        // Create timer display
        this.timerDisplay = document.createElement("div");
        this.timerDisplay.id = "timer";
        this.timerDisplay.style.position = "absolute";
        this.timerDisplay.style.top = "120px";
        this.timerDisplay.style.left = "10px";
        this.timerDisplay.style.color = "white";
        this.timerDisplay.style.fontSize = "30px";
        this.timerDisplay.style.fontWeight = "bold";
        this.timerDisplay.textContent = "60";
        this.gameContainer.appendChild(this.timerDisplay);

        // Initialize managers
        this.pipeManager = new PipeManager(this.gameContainer, this.witch, this.scoreboard, AudioManager, this);
        this.batManager = new BatManager(this.gameContainer, this.witch, AudioManager, this);

        // Initialize UI
        const { customAlert, showCustomAlert } = createCustomAlert(this, AudioManager, () => this.restartGame());
        this.customAlert = customAlert;
        this.showCustomAlert = showCustomAlert;

        const pauseOverlay = createPauseOverlay(this, AudioManager);
        this.pauseOverlay = pauseOverlay;
        this.gameContainer.appendChild(pauseOverlay);

        const { livesContainer, updateLivesUI } = createLivesUI();
        this.livesContainer = livesContainer;
        this.updateLivesUI = updateLivesUI;
        this.gameContainer.appendChild(livesContainer);
        //calls update function with current lives
        this.updateLivesUI(this.lives);

        // Setup event listeners
        this.setupEventListeners();

        // thunder sound plays as soon as the game loads
        AudioManager.play('thunder');

        this.isRestarting = false;
    }

    setupEventListeners() {
        this.startButton.addEventListener('click', () => {
            AudioManager.pause('thunder');
            AudioManager.play('menu');
            AudioManager.play('start');
            
            //Fade out start screen
            this.startScreen.style.opacity = 0;
            // Makes game container visible once starting the game
            this.gameContainer.style.display = 'block';
            // Makes game container fully visible
            this.gameContainer.style.opacity = 1;
            
            //After 0.5 seconds start screen is completely removed from view and the game starts
            setTimeout(() => {
                this.startScreen.style.display = 'none';
                this.startGame();
            }, 500);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !this.isGameOver) {
                this.togglePause();
            }
            if (!this.isGameOver && !this.isPaused &&
                (event.key === "ArrowUp" || event.key === "w" || 
                event.key === "W" || event.key === " ")) {
                event.preventDefault();
                this.flap();
            }
        });
    }

    clearAllIntervals() {
        // Clear all stored intervals
        if (this.gameIntervals.length > 0) {
            this.gameIntervals.forEach(interval => {
                clearInterval(interval);
            });
            this.gameIntervals = [];
        }

        // Clear specific intervals
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        if (this.pipeInterval) {
            clearInterval(this.pipeInterval);
            this.pipeInterval = null;
        }
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.pauseOverlay.style.display = "flex";
            
            // Store current time of all playing sounds and pause them
            const sounds = [
                'start', 'bat', 'menu', 'pipe', 
                'potion', 'win', 'lose', 'pointLoss'
            ];
            
            sounds.forEach(soundName => {
                const sound = AudioManager.sounds[soundName];
                if (!sound.paused && sound.currentTime > 0) {
                    sound.pause();
                    // Store the current time position
                    sound.dataset.pausedAt = sound.currentTime;
                }
            });
        } else {
            this.pauseOverlay.style.display = "none";
            
            // Resume all sounds that were playing
            const sounds = [
                'start', 'bat', 'menu', 'pipe', 
                'potion', 'win', 'lose', 'pointLoss'
            ];
            
            sounds.forEach(soundName => {
                const sound = AudioManager.sounds[soundName];
                if (sound.dataset.pausedAt) {
                    sound.currentTime = parseFloat(sound.dataset.pausedAt);
                    sound.play();
                    delete sound.dataset.pausedAt;
                }
            });
        }
    }

    startTimer() {
        // Clear existing timer if any
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        this.timerInterval = setInterval(() => {
            if (this.isGameOver) {
                clearInterval(this.timerInterval);
            } else if (!this.isPaused) {
                this.timeLeft--;
                this.timerDisplay.textContent = this.timeLeft;
                if (this.timeLeft === 0) {
                    clearInterval(this.timerInterval);
                    this.checkWinCondition();
                }
            }
        }, 1000); //run timer every 1000 milliseconds (1 second)

        // to add the timer interval to the gameIntervals array
        this.gameIntervals.push(this.timerInterval);
    }

    applyGravity() {
        if (this.currentAnimationFrame) {
            cancelAnimationFrame(this.currentAnimationFrame);
        }

        const animate = () => {
            if (this.isGameOver) return;
            if (!this.isPaused) {
                this.witchTop += this.gravity;
                this.witch.style.top = `${this.witchTop}px`;
                if (this.witchTop >= window.innerHeight - 30 || this.witchTop <= 0) {
                    this.gameOver();
                }
            }
            this.currentAnimationFrame = requestAnimationFrame(animate);
        };
        animate();
    }

    flap() {
        if (!this.isPaused && !this.isGameOver) {
            this.witchTop -= 40;
            this.witch.style.top = `${this.witchTop}px`;
        }
    }

    handleCollision() {
        if (!this.collisionCooldown) {
            this.gameOver();
        }
    }

    gameOver() {
        if (this.lives > 1) {
            this.lives--;
            AudioManager.play('pointLoss');
            this.updateLivesUI(this.lives);
            this.witchTop = 250;
            this.witch.style.top = `${this.witchTop}px`;
        } else {
            this.isGameOver = true;
            AudioManager.pause('background');
            AudioManager.play('lose');
            this.showCustomAlert(false);
        }
    }

    checkWinCondition() {
        this.isGameOver = true;
        AudioManager.pause('background');
        AudioManager.play('win');
        this.showCustomAlert(true);
    }

    restartGame() {
        this.isRestarting = true;
        this.pipeManager.isRestarting = true;
        
        this.pipeManager.clearCollectibles();
        
        this.batManager.hasPlayedBatSound = false;
        
        // Clear all intervals and animations
        this.clearAllIntervals();
        
        if (this.currentAnimationFrame) {
            cancelAnimationFrame(this.currentAnimationFrame);
        }
        
        // Reset game state
        this.isGameOver = false;
        this.score = 0;
        this.lives = 3;
        this.witchTop = 250;
        this.timeLeft = 60;
        this.collisionCooldown = false;
        
        // Reset UI
        this.scoreboard.textContent = "0";
        this.timerDisplay.textContent = "60";
        this.updateLivesUI(this.lives);
        
        // Clear game objects - add poison class to selector
        document.querySelectorAll('.pipe, .flying-object, .potion, .poison').forEach(el => el.remove());
        
        // Reset witch position
        this.witch.style.top = `${this.witchTop}px`;
        
        // Reset game state
        this.isPaused = false;
        this.pauseOverlay.style.display = "none";
        
        // Reset and play background music
        AudioManager.play('background');
        
        setTimeout(() => {
            this.isRestarting = false;
            this.pipeManager.isRestarting = false;
            this.startGame();
        }, 50);
    }

    startGame() {
        // Clear all existing intervals before starting new ones
        this.clearAllIntervals();
        
        AudioManager.play('background');
        
        this.startTimer();
        this.applyGravity();
        
        // Generate bats
        this.gameLoop = setInterval(() => {
            if (!this.isGameOver) {
                this.batManager.createBats();
                setTimeout(() => this.batManager.createBats(), 500);
                setTimeout(() => this.batManager.createBats(), 900);
                setTimeout(() => this.batManager.createBats(), 1000);
                setTimeout(() => this.batManager.createBats(), 1300);
            }
        }, 1000);
        
        // Generate pipes
        this.pipeInterval = setInterval(() => {
            if (!this.isGameOver && !this.isPaused) {
                this.pipeManager.createPipe();
            }
        }, 2700);
        
        // Store all intervals
        this.gameIntervals.push(this.gameLoop, this.pipeInterval);
        
        setTimeout(() => {
            clearInterval(this.gameLoop);
            this.gameIntervals = this.gameIntervals.filter(interval => interval !== this.gameLoop);
        }, 2000);
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
});