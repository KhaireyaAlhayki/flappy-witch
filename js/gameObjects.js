export class PipeManager {
  constructor(gameContainer, witch, scoreboard, audioManager, gameState) {
      this.gameContainer = gameContainer;
      this.witch = witch;
      this.scoreboard = scoreboard;
      this.audio = audioManager;
      this.gameState = gameState;
      this.pipeID = 0;
      this.pipeHorizontalGap = 300;
      this.lastPipeX = window.innerWidth;
      this.potions = [];
      this.isRestarting = false;
      this.collectibleAnimations = [];
  }

  createCollectible(pipeX, gapCenterY) {
      const isPotion = Math.random() < 0.5;
      const collectible = document.createElement("div");
      collectible.classList.add(isPotion ? "potion" : "poison");
      collectible.style.position = "absolute";
      
      // Randomly choose top or bottom placement
      const isTop = Math.random() < 0.5;
      
      // Place collectible between pipes horizontally
      collectible.style.left = `${pipeX + 150}px`;
      
      if (isTop) {
          collectible.style.top = "50px";
      } else {
          collectible.style.bottom = "50px";
      }
      
      collectible.style.width = "50px";
      collectible.style.height = "50px";
      collectible.style.backgroundImage = `url('pictures/${isPotion ? 'potion' : 'poison'}.png')`;
      collectible.style.backgroundSize = "contain";
      collectible.style.backgroundRepeat = "no-repeat";
      collectible.style.zIndex = "5";
      
      this.gameContainer.appendChild(collectible);
      this.potions.push(collectible);
      this.moveCollectible(collectible, isPotion);
      return collectible;
  }

  moveCollectible(collectible, isPotion) {
      const animate = () => {
          if (this.gameState.isGameOver || !collectible.parentElement) {
              this.collectibleAnimations = this.collectibleAnimations.filter(a => a !== animate);
              return;
          }
          
          if (!this.gameState.isPaused) {
              const collectibleX = parseInt(collectible.style.left) - 2;
              collectible.style.left = `${collectibleX}px`;

              const witchRect = this.witch.getBoundingClientRect();
              const collectibleRect = collectible.getBoundingClientRect();

              // Add collision margin for more precise collision
              const collisionMargin = 15;  // Smaller margin for more precise collision
              const witchCollisionBox = {
                  top: witchRect.top + collisionMargin,
                  bottom: witchRect.bottom - collisionMargin,
                  left: witchRect.left + collisionMargin,
                  right: witchRect.right - collisionMargin
              };

              // Use more precise collision detection
              if (this.checkCollision(witchCollisionBox, collectibleRect)) {
                  // Play different sound based on type
                  this.audio.play(isPotion ? 'potion' : 'poison');
                  
                  if (isPotion) {
                      this.gameState.score += 3;
                  } else {
                      this.gameState.score = Math.max(0, this.gameState.score - 3);
                      if (this.gameState.score <= 0) {
                          this.gameState.lives = 0;
                          this.gameState.gameOver();
                          return;
                      }
                  }
                  this.scoreboard.textContent = this.gameState.score;
                  collectible.remove();
                  this.potions = this.potions.filter(p => p !== collectible);
              }

              if (collectibleX < -50) {
                  collectible.remove();
                  this.potions = this.potions.filter(p => p !== collectible);
                  this.collectibleAnimations = this.collectibleAnimations.filter(a => a !== animate);
                  return;
              }
          }
          requestAnimationFrame(animate);
      };
      
      this.collectibleAnimations.push(animate);
      animate();
  }

  createPipe() {
      const pipes = document.querySelectorAll('.pipe');
      const lastPipe = pipes[pipes.length - 1];
      
      if (lastPipe) {
          const lastPipePosition = parseInt(lastPipe.style.left);
          if (lastPipePosition > window.innerWidth - this.pipeHorizontalGap) {
              return;
          }
      }

      const pipeTop = document.createElement("div");
      const pipeBottom = document.createElement("div");
      pipeTop.classList.add("pipe");
      pipeBottom.classList.add("pipe");

      const pipeGap = 190;
      const pipeHeight = Math.floor(Math.random() * 200) + 100;
      const gapCenterY = pipeHeight + (pipeGap / 2);

      if (Math.random() < 0.3) {
          this.createCollectible(window.innerWidth, gapCenterY);
      }

      pipeTop.style.height = pipeHeight + "px";
      pipeTop.style.top = "0";
      pipeTop.style.left = `${window.innerWidth}px`;
      
      pipeBottom.style.height = window.innerHeight - pipeHeight - pipeGap + "px";
      pipeBottom.style.bottom = "0";
      pipeBottom.style.left = `${window.innerWidth}px`;

      pipeTop.setAttribute("data-pipe-id", this.pipeID);
      pipeBottom.setAttribute("data-pipe-id", this.pipeID);
      this.pipeID++;

      this.gameContainer.appendChild(pipeTop);
      this.gameContainer.appendChild(pipeBottom);
      this.movePipes(pipeTop, pipeBottom);
  }

  movePipes(pipeTop, pipeBottom) {
      let pipePosition = window.innerWidth;
      let scoreGiven = false;

      const animate = () => {
          if (this.gameState.isGameOver || this.isRestarting) {
              pipeTop.remove();
              pipeBottom.remove();
              return;
          }

          if (!this.gameState.isPaused) {
              pipePosition -= 2;
              pipeTop.style.left = `${pipePosition}px`;
              pipeBottom.style.left = `${pipePosition}px`;
              
              if (pipePosition < 100 && pipePosition > 40 && !this.isRestarting) {
                  this.checkPipeCollision(pipeTop, pipeBottom);
              }

              if (pipePosition <= 40 && !scoreGiven && !this.isRestarting) {
                  scoreGiven = true;
                  if (!this.gameState.collisionCooldown) {
                      this.audio.play('pipe');
                      this.gameState.score++;
                      this.scoreboard.textContent = this.gameState.score;
                  }
              }

              if (pipePosition < -60) {
                  pipeTop.remove();
                  pipeBottom.remove();
                  return;
              }
          }
          requestAnimationFrame(animate);
      };
      animate();
  }

  checkPipeCollision(pipeTop, pipeBottom) {
      const witchRect = this.witch.getBoundingClientRect();
      const topPipeRect = pipeTop.getBoundingClientRect();
      const bottomPipeRect = pipeBottom.getBoundingClientRect();
      const collisionMargin = 40;
      
      const witchCollisionBox = {
          top: witchRect.top + collisionMargin,
          bottom: witchRect.bottom - collisionMargin,
          left: witchRect.left + collisionMargin,
          right: witchRect.right - collisionMargin
      };

      if (this.checkCollision(witchCollisionBox, topPipeRect) || 
          this.checkCollision(witchCollisionBox, bottomPipeRect)) {
          const collidedPipeID = pipeTop.getAttribute("data-pipe-id");
          
          // Remove the pipes that were hit
          const pipes = document.querySelectorAll(`[data-pipe-id="${collidedPipeID}"]`);
          pipes.forEach(pipe => pipe.remove());
          
          // Handle the collision after removing pipes
          if (!this.gameState.collisionCooldown) {
              this.gameState.handleCollision(collidedPipeID);
          }
      }
  }

  checkCollision(rect1, rect2) {
      return (rect1.right > rect2.left &&
              rect1.left < rect2.right &&
              rect1.bottom > rect2.top &&
              rect1.top < rect2.bottom);
  }

  clearCollectibles() {
      this.collectibleAnimations.forEach(animate => {
          cancelAnimationFrame(animate);
      });
      this.collectibleAnimations = [];
      
      this.potions.forEach(potion => {
          if (potion.parentElement) {
              potion.remove();
          }
      });
      this.potions = [];
  }
}

export class BatManager {
  constructor(gameContainer, witch, audioManager, gameState) {
      this.gameContainer = gameContainer;
      this.witch = witch;
      this.audio = audioManager;
      this.gameState = gameState;
      this.hasPlayedBatSound = false;
  }

  createBats() {
      if (this.gameState.isPaused) return;
      
      if (!this.hasPlayedBatSound) {
          this.audio.play('bat');
          this.hasPlayedBatSound = true;
      }
      
      const bat = document.createElement("div");
      bat.classList.add("flying-object");
      const batPositionY = Math.floor(Math.random() * window.innerHeight);
      bat.style.left = `${window.innerWidth}px`;
      bat.style.top = `${batPositionY}px`;
      this.gameContainer.appendChild(bat);
      this.moveBat(bat);
  }

  moveBat(bat) {
      let batPositionX = window.innerWidth;
      const animate = () => {
          if (this.gameState.isGameOver) {
              bat.remove();
              return;
          }
          if (!this.gameState.isPaused) {
              batPositionX -= 6;
              bat.style.left = `${batPositionX}px`;
              
              if (this.checkBatCollision(bat, batPositionX)) {
                  if (!this.gameState.collisionCooldown) {
                      this.gameState.collisionCooldown = true;
                      setTimeout(() => {
                          this.gameState.collisionCooldown = false;
                      }, 500);
                      bat.remove();
                      this.gameState.gameOver();
                  }
              }

              if (batPositionX < -30) {
                  bat.remove();
                  return;
              }
          }
          requestAnimationFrame(animate);
      };
      animate();
  }

  checkBatCollision(bat, batPositionX) {
      return (
          batPositionX <= 80 && 
          batPositionX >= 50 && 
          parseInt(bat.style.top) + 30 >= parseInt(this.witch.style.top) &&
          parseInt(bat.style.top) <= parseInt(this.witch.style.top) + 30
      );
  }
} 