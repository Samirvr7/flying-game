// Load background image
const bgImg = new Image();
bgImg.src = "image.png"; // replace with your actual background image path

// Canvas setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Audio
const bgMusic = document.getElementById("bgMusic");
const loseSound = document.getElementById("loseSound");
const winSound = document.getElementById("winSound");

// UI elements
const startBtn = document.getElementById("startBtn");
const startScreen = document.getElementById("startScreen");

// Images
const playerImg = new Image();
playerImg.src = "player.png";
const playerWinImg = new Image();
playerWinImg.src = "player_win.png";
const obstacleImg = new Image();
obstacleImg.src = "obstacle.png";
const crackerImg = new Image();
crackerImg.src = "cracker.png";

// Player settings
let player = {
  x: 140,
  y: canvas.height / 2,
  width: 70,
  height: 70,
  velocity: 0,
  gravity: 0.5,
  lift: -10
};

let obstacles = [];
let frame = 0;
let score = 0;
let gameStarted = false;
let gameOver = false;
let startTime = 0;

// Start game
function startGame() {
  startScreen.style.display = "none";
  canvas.style.display = "block";
  bgMusic.play();
  gameStarted = true;
  startTime = Date.now();
  update();
}

// Draw player with border radius
function drawPlayer() {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(player.x, player.y, player.width, player.height, 25);
  ctx.clip();
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
  ctx.restore();
}

// Draw obstacles smaller
function drawObstacle(obs) {
  ctx.save();
  ctx.translate(obs.x + obs.width / 2, obs.y + obs.height / 2);
  ctx.rotate(obs.angle);
  const drawWidth = obs.width;
  const drawHeight = obs.height * 0.7;
  ctx.drawImage(obstacleImg, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();
}

// Update obstacles
function updateObstacles() {
  if (frame % 100 === 0) {
    let height = Math.random() * 80 + 50;
    let gap = 280;
    let y = Math.random() * (canvas.height - height - gap);
    let angle = (Math.random() - 0.5) * 0.2;

    obstacles.push({
      x: canvas.width,
      y: 0,
      width: 35,
      height: y + height,
      angle: angle
    });

    obstacles.push({
      x: canvas.width,
      y: y + height + gap,
      width: 35,
      height: canvas.height - (y + height + gap),
      angle: -angle
    });
  }

  obstacles.forEach(obs => obs.x -= 4);
  obstacles = obstacles.filter(obs => obs.x + obs.width > 0);

  if (frame % 120 === 0) score++;
  if (score >= 10 && !gameOver) {
    winGame();
  }
}

// Collision detection (improved fairness)
function checkCollision() {
  const playerCenterX = player.x + player.width / 2;
  const playerCenterY = player.y + player.height / 2;
  const playerRadius = player.width / 2.5;

  for (let obs of obstacles) {
    if (
      playerCenterX + playerRadius > obs.x &&
      playerCenterX - playerRadius < obs.x + obs.width &&
      playerCenterY + playerRadius > obs.y &&
      playerCenterY - playerRadius < obs.y + obs.height
    ) {
      loseGame();
    }
  }

  if (player.y + player.height > canvas.height || player.y < 0) {
    loseGame();
  }
}

// Lose Game
function loseGame() {
  if (!gameOver) {
    gameOver = true;
    bgMusic.pause();
    loseSound.play();
    alert("💥 You hit an obstacle! Score: " + score);
    document.location.reload();
  }
}

// Win Game
function winGame() {
  if (gameOver) return;
  gameOver = true;

  bgMusic.pause();
  winSound.play();
  obstacles = [];
  playerImg.src = playerWinImg.src;

  const targetX = canvas.width / 2;
  const targetY = canvas.height / 2;
  let step = 0;
  const totalSteps = 80;
  let crackerTimer = 0;
  let sizeIncrease = 1;

  function showWinEffect() {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height); // background always behind

    player.x += (targetX - player.x - player.width / 2) / (totalSteps - step + 1);
    player.y += (targetY - player.y - player.height / 2) / (totalSteps - step + 1);

    if (sizeIncrease < 2.5) sizeIncrease += 0.025;
    const newWidth = player.width * sizeIncrease;
    const newHeight = player.height * sizeIncrease;

    ctx.drawImage(
      playerImg,
      player.x - (newWidth - player.width) / 2,
      player.y - (newHeight - player.height) / 2,
      newWidth,
      newHeight
    );

    if (step > 30) {
      const crackerX = targetX;
      const crackerY = targetY - 100;
      ctx.drawImage(crackerImg, crackerX - 100, crackerY - 150, 200, 200);

      for (let i = 0; i < 12; i++) {
        const x = crackerX + Math.random() * 250 - 125;
        const y = crackerY + Math.random() * 200 - 100;
        const color = `hsl(${Math.random() * 360}, 100%, 60%)`;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }

      crackerTimer++;
    }

    ctx.fillStyle = "gold";
    ctx.font = "bold 60px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🎉 YOU WIN! 🎉", canvas.width / 2, canvas.height / 2 - 180);

    step++;

    if (step < totalSteps + 120) {
      requestAnimationFrame(showWinEffect);
    } else {
      setTimeout(() => document.location.reload(), 2000);
    }
  }

  showWinEffect();
}

// Game loop
function update() {
  if (gameOver) return;

  const elapsed = (Date.now() - startTime) / 1000;
  if (elapsed >= 20 && !gameOver) {
    winGame();
    return;
  }

  // Draw background first
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

  // Player physics
  player.velocity += player.gravity;
  player.y += player.velocity;

  drawPlayer();
  updateObstacles();
  obstacles.forEach(drawObstacle);
  checkCollision();

  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.fillText("Score: " + score, 20, 40);

  frame++;
  requestAnimationFrame(update);
}

// Controls
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && gameStarted) {
    player.velocity = player.lift;
  }
});

startBtn.addEventListener("click", startGame);
