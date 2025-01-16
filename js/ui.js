export function createCustomAlert(gameState, AudioManager, restartGame) {
  const customAlert = document.createElement("div");
  customAlert.id = "custom-alert";
  const alertContent = document.createElement("div");
  alertContent.id = "alert-content";
  const alertText = document.createElement("p");
  alertText.id = "alert-text";
  alertText.style.margin = "0";
  alertContent.appendChild(alertText);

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
      AudioManager.play('menu');
      AudioManager.play('start');
      customAlert.style.display = "none";
      restartGame();
  });

  alertContent.appendChild(alertRestartButton);
  customAlert.appendChild(alertContent);
  document.body.appendChild(customAlert);

  function showCustomAlert(isWin) {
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

      // Create container for score and medal
      const scoreContainer = document.createElement("div");
      scoreContainer.style.display = "flex";
      scoreContainer.style.alignItems = "center";
      scoreContainer.style.justifyContent = "center";
      scoreContainer.style.position = "relative";
      scoreContainer.style.margin = "0 0 30px 0";

      const scoreText = document.createElement("p");
      scoreText.textContent = `YOUR SCORE: ${gameState.score}`;
      scoreText.style.fontFamily = "'Mystery Quest', cursive";
      scoreText.style.color = "white";
      scoreText.style.fontSize = "36px";
      scoreText.style.margin = "0";
      scoreText.style.textShadow = "2px 2px 4px rgba(0, 0, 0, 0.5)";
      
      // Add medal if player wins
      if (isWin) {
          const medal = document.createElement("img");
          medal.style.width = "150px";
          medal.style.height = "200px";
          medal.style.position = "absolute";
          medal.style.right = "-180px";
          medal.style.top = "-130px";
          
          // Choose medal based on score
          if (gameState.score > 35) {
              medal.src = "pictures/gold.png";
          } else if (gameState.score > 25) {
              medal.src = "pictures/silver.png";
          } else if (gameState.score >= 0) {
              medal.src = "pictures/bronze.png";
          }
          
          scoreContainer.appendChild(scoreText);
          scoreContainer.appendChild(medal);
      } else {
          scoreContainer.appendChild(scoreText);
      }

      alertText.innerHTML = '';
      alertText.appendChild(titleText);
      alertText.appendChild(subtitleText);
      alertText.appendChild(scoreContainer);
      
      customAlert.style.display = "flex";
  }

  return { customAlert, showCustomAlert };
}

export function createPauseOverlay(gameState, AudioManager) {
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

  const pauseTitle = document.createElement("h2");
  pauseTitle.textContent = "PAUSED";
  pauseTitle.style.color = "white";
  pauseTitle.style.fontFamily = "'Mystery Quest', cursive";
  pauseTitle.style.fontSize = "48px";
  pauseTitle.style.margin = "0 0 20px 0";
  pauseOverlay.appendChild(pauseTitle);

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
      AudioManager.play('menu');
      gameState.togglePause();
  });
  pauseOverlay.appendChild(resumeButton);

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
      AudioManager.play('menu');
      AudioManager.play('start');
      gameState.restartGame();
  });
  pauseOverlay.appendChild(restartButton);

  return pauseOverlay;
}

export function createLivesUI() {
  const livesContainer = document.createElement("div");
  livesContainer.id = "lives-container";
  livesContainer.style.position = "absolute";
  livesContainer.style.top = "15px";
  livesContainer.style.left = "2px";
  livesContainer.style.display = "flex";
  livesContainer.style.gap = "5px";
  livesContainer.style.zIndex = "9998";

  function updateLivesUI(lives) {
      livesContainer.innerHTML = "";
      for (let i = 0; i < lives; i++) {
          const heart = document.createElement("div");
          heart.style.width = "40px";
          heart.style.height = "40px";
          heart.style.backgroundImage = "url('pictures/po.gif')";
          heart.style.backgroundSize = "cover";
          livesContainer.appendChild(heart);
      }
  }

  return { livesContainer, updateLivesUI };
} 