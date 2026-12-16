
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");
const message = document.getElementById("message");

const W = canvas.width;
const H = canvas.height;

const laneX = [100, 200, 300];

let lane = 1;
let obstacles = [];
let coins = [];
let score = 0;
let coinCount = 0;
let running = false;
let jumping = 0;
let speed = 5;
let frame = 0;
let animationId = null;

function resetGame() {
  lane = 1;
  obstacles = [];
  coins = [];
  score = 0;
  coinCount = 0;
  jumping = 0;
  speed = 5;
  frame = 0;

  scoreText.textContent = "Score: 0";
  coinsText.textContent = "Coins: 0";
}

function drawRoad() {
  ctx.fillStyle = "#24733e";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#30343b";
  ctx.beginPath();
  ctx.moveTo(105, 0);
  ctx.lineTo(295, 0);
  ctx.lineTo(400, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;
  ctx.setLineDash([22, 22]);

  ctx.beginPath();
  ctx.moveTo(168, 0);
  ctx.lineTo(133, H);
  ctx.moveTo(232, 0);
  ctx.lineTo(267, H);
  ctx.stroke();

  ctx.setLineDash([]);
}

function drawPlayer() {
  const x = laneX[lane];
  const y = 490 - jumping;

  ctx.fillStyle = "#172554";
  ctx.fillRect(x - 15, y + 20, 12, 22);
  ctx.fillRect(x + 4, y + 20, 12, 22);

  ctx.fillStyle = "#ffcc00";
  ctx.fillRect(x - 18, y - 18, 36, 43);

  ctx.fillStyle = "#f2b880";
  ctx.beginPath();
  ctx.arc(x, y - 29, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#292524";
  ctx.fillRect(x - 12, y - 43, 24, 7);
}

function drawObstacles() {
  obstacles.forEach(o => {
    const x = laneX[o.lane];

    ctx.fillStyle = "#ff3155";
    ctx.fillRect(x - 23, o.y, 46, 48);
  });
}

function drawCoins() {
  coins.forEach(c => {
    const x = laneX[c.lane];

    ctx.fillStyle = "#ffe600";
    ctx.beginPath();
    ctx.arc(x, c.y, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ff9f00";
    ctx.lineWidth = 3;
    ctx.stroke();
  });
}

function update() {
  frame++;
  score++;

  if (frame % 65 === 0) {
    obstacles.push({
      lane: Math.floor(Math.random() * 3),
      y: -55
    });
  }

  if (frame % 42 === 0) {
    coins.push({
      lane: Math.floor(Math.random() * 3),
      y: -20
    });
  }

  obstacles.forEach(o => o.y += speed);
  coins.forEach(c => c.y += speed);

  for (const o of obstacles) {
    if (
      o.lane === lane &&
      o.y + 45 > 472 - jumping &&
      o.y < 532 - jumping &&
      jumping < 35
    ) {
      endGame();
      return;
    }
  }

  coins = coins.filter(c => {
    if (
      c.lane === lane &&
      c.y > 455 - jumping &&
      c.y < 535 - jumping
    ) {
      coinCount++;
      return false;
    }

    return c.y < H + 30;
  });

  obstacles = obstacles.filter(o => o.y < H + 60);

  if (jumping > 0) {
    jumping = Math.max(0, jumping - 7);
  }

  speed = Math.min(10, speed + 0.0008);

  scoreText.textContent =
    "Score: " + Math.floor(score / 5);

  coinsText.textContent =
    "Coins: " + coinCount;
}

function draw() {
  drawRoad();
  drawCoins();
  drawObstacles();
  drawPlayer();
}

function gameLoop() {
  if (!running) return;

  update();

  if (!running) return;

  draw();
  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  resetGame();
  running = true;

  message.textContent = "Run! Collect coins!";
  draw();
  gameLoop();
}

function endGame() {
  running = false;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  message.textContent =
    "GAME OVER! Press START GAME to play again.";

  draw();
}

function moveLeft() {
  if (running && lane > 0) {
    lane--;
  }
}

function moveRight() {
  if (running && lane < 2) {
    lane++;
  }
}

function jumpPlayer() {
  if (running && jumping === 0) {
    jumping = 105;
  }
}

document.getElementById("start")
  .addEventListener("click", startGame);

document.getElementById("left")
  .addEventListener("click", moveLeft);

document.getElementById("right")
  .addEventListener("click", moveRight);

document.getElementById("jump")
  .addEventListener("click", jumpPlayer);

document.addEventListener("keydown", event => {
  if (
    event.key === "ArrowLeft" ||
    event.key === "ArrowRight" ||
    event.key === "ArrowUp" ||
    event.code === "Space"
  ) {
    event.preventDefault();
  }

  if (event.key === "ArrowLeft") moveLeft();
  if (event.key === "ArrowRight") moveRight();

  if (
    event.key === "ArrowUp" ||
    event.code === "Space"
  ) {
    jumpPlayer();
  }
});

draw();
