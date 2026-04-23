const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 600;
const FPS = 60;
const FRAME_TIME = 1000 / FPS;

const BIRD = {
  radius: 12,
  width: 34,
  height: 24,
  hitboxWidth: 28,
  hitboxHeight: 20,
  spawnX: 100,
  spawnY: 300,
};

const PHYSICS = {
  gravity: 0.38,
  jumpVelocity: -6.8,
  maxUpwardVelocity: -7.2,
  terminalVelocity: 8.5,
};

const PIPES = {
  width: 60,
  gapHeight: 150,
  capHeight: 18,
  capOverhang: 6,
  minTopHeight: 90,
  maxTopHeight: 360,
  spawnX: 400,
  scrollSpeed: 2.4,
  firstSpawnDelay: 75,
  spawnInterval: 90,
};

const SCORE_POSITION = { x: 200, y: 64 };
const STORAGE_KEY = 'flappy-bird-high-score';
const RESTART_BUTTON = { x: 130, y: 325, width: 140, height: 40 };

const COLORS = {
  skyTop: '#70C5CE',
  skyBottom: '#CDEFFD',
  birdBody: '#FFD54F',
  birdWing: '#F4B400',
  birdBeak: '#FF8F00',
  eyeWhite: '#FFFFFF',
  eyePupil: '#2D2D2D',
  pipeMain: '#58C23A',
  pipeEdge: '#3E962B',
  uiText: '#FFFFFF',
  uiShadow: 'rgba(0, 0, 0, 0.35)',
  overlay: 'rgba(255, 255, 255, 0.92)',
  overlayText: '#1F2937',
  button: '#FFB703',
  buttonText: '#1F2937',
  hint: '#0F766E',
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const game = {
  state: 'start',
  frameCount: 0,
  score: 0,
  highScore: getStoredHighScore(),
  pipes: [],
  bird: createBird(),
  lastTime: 0,
  accumulator: 0,
  startedLoop: false,
};

let randomTopHeight = defaultRandomTopHeight;

window.__flappyDebug = {
  getState: () => ({
    state: game.state,
    frameCount: game.frameCount,
    score: game.score,
    highScore: game.highScore,
    bird: {
      ...game.bird,
    },
    pipes: game.pipes.map(pipe => ({ ...pipe })),
  }),
  setRandomSequence: (values = []) => {
    if (!Array.isArray(values)) return;
    const sequence = [...values];
    randomTopHeight = () => {
      if (sequence.length === 0) return PIPES.minTopHeight;
      const next = sequence.shift();
      return Math.max(PIPES.minTopHeight, Math.min(PIPES.maxTopHeight, next));
    };
  },
  resetRandom: () => {
    randomTopHeight = defaultRandomTopHeight;
  },
};

function createBird() {
  return {
    x: BIRD.spawnX,
    y: BIRD.spawnY,
    velocityY: 0,
    rotation: 0,
    idlePhase: 0,
  };
}

function getStoredHighScore() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  const parsed = Number.parseInt(raw ?? '0', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function storeHighScore() {
  window.localStorage.setItem(STORAGE_KEY, String(game.highScore));
}

function resetRound() {
  game.state = 'playing';
  game.frameCount = 0;
  game.score = 0;
  game.pipes = [];
  game.bird = createBird();
  game.bird.velocityY = PHYSICS.jumpVelocity;
}

function handleAction(event) {
  if (event) {
    if (event.type === 'keydown') {
      const validKey = event.code === 'Space' || event.code === 'ArrowUp';
      if (!validKey || event.repeat) return;
      event.preventDefault();
    } else {
      event.preventDefault();
    }
  }

  if (game.state === 'start' || game.state === 'gameover') {
    resetRound();
    return;
  }

  if (game.state === 'playing') {
    game.bird.velocityY = PHYSICS.jumpVelocity;
  }
}

function defaultRandomTopHeight() {
  return PIPES.minTopHeight + Math.random() * (PIPES.maxTopHeight - PIPES.minTopHeight);
}

function spawnPipe() {
  const topHeight = randomTopHeight();
  game.pipes.push({
    x: PIPES.spawnX,
    topHeight,
    bottomY: topHeight + PIPES.gapHeight,
    scored: false,
  });
}

function updateBird() {
  const bird = game.bird;
  bird.velocityY += PHYSICS.gravity;
  bird.velocityY = Math.min(PHYSICS.terminalVelocity, Math.max(PHYSICS.maxUpwardVelocity, bird.velocityY));
  bird.y += bird.velocityY;

  const tiltFactor = (bird.velocityY - PHYSICS.maxUpwardVelocity) / (PHYSICS.terminalVelocity - PHYSICS.maxUpwardVelocity);
  const degrees = -20 + Math.max(0, Math.min(1, tiltFactor)) * 95;
  bird.rotation = (degrees * Math.PI) / 180;
}

function updatePipes() {
  const shouldSpawn = game.frameCount === PIPES.firstSpawnDelay ||
    (game.frameCount > PIPES.firstSpawnDelay && (game.frameCount - PIPES.firstSpawnDelay) % PIPES.spawnInterval === 0);

  if (shouldSpawn) {
    spawnPipe();
  }

  for (const pipe of game.pipes) {
    pipe.x -= PIPES.scrollSpeed;
  }

  game.pipes = game.pipes.filter(pipe => pipe.x + PIPES.width >= 0);
}

function updateScore() {
  const birdCenterX = game.bird.x + BIRD.width / 2;

  for (const pipe of game.pipes) {
    if (!pipe.scored && birdCenterX > pipe.x + PIPES.width) {
      pipe.scored = true;
      game.score += 1;
    }
  }
}

function getBirdHitbox() {
  return {
    x: game.bird.x + 3,
    y: game.bird.y + 2,
    width: BIRD.hitboxWidth,
    height: BIRD.hitboxHeight,
  };
}

function intersects(a, b) {
  return a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y;
}

function checkCollision() {
  const hitbox = getBirdHitbox();

  if (hitbox.y <= 0 || hitbox.y + hitbox.height >= CANVAS_HEIGHT) {
    return true;
  }

  for (const pipe of game.pipes) {
    const topRect = { x: pipe.x, y: 0, width: PIPES.width, height: pipe.topHeight };
    const bottomRect = { x: pipe.x, y: pipe.bottomY, width: PIPES.width, height: CANVAS_HEIGHT - pipe.bottomY };

    if (intersects(hitbox, topRect) || intersects(hitbox, bottomRect)) {
      return true;
    }
  }

  return false;
}

function triggerGameOver() {
  game.state = 'gameover';
  if (game.score > game.highScore) {
    game.highScore = game.score;
    storeHighScore();
  }
}

function update() {
  if (game.state === 'start') {
    game.bird.idlePhase += 0.04;
    return;
  }

  if (game.state !== 'playing') {
    return;
  }

  game.frameCount += 1;
  updateBird();
  updatePipes();
  updateScore();

  if (checkCollision()) {
    triggerGameOver();
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  drawCloud(70, 100, 18);
  drawCloud(280, 150, 22);
  drawCloud(220, 80, 14);
}

function drawCloud(x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.arc(x + size, y - 6, size * 0.85, 0, Math.PI * 2);
  ctx.arc(x + size * 2, y, size * 0.95, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
}

function drawPipe(pipe) {
  const capWidth = PIPES.width + PIPES.capOverhang * 2;
  ctx.fillStyle = COLORS.pipeMain;
  ctx.fillRect(pipe.x, 0, PIPES.width, pipe.topHeight);
  ctx.fillRect(pipe.x, pipe.bottomY, PIPES.width, CANVAS_HEIGHT - pipe.bottomY);

  ctx.fillStyle = COLORS.pipeEdge;
  ctx.fillRect(pipe.x - PIPES.capOverhang, pipe.topHeight - PIPES.capHeight, capWidth, PIPES.capHeight);
  ctx.fillRect(pipe.x - PIPES.capOverhang, pipe.bottomY, capWidth, PIPES.capHeight);
}

function drawBird() {
  const bird = game.bird;
  const visualY = game.state === 'start'
    ? bird.y + Math.sin(bird.idlePhase) * 4
    : bird.y;

  ctx.save();
  ctx.translate(bird.x + BIRD.width / 2, visualY + BIRD.height / 2);
  ctx.rotate(game.state === 'start' ? -0.08 : bird.rotation);

  ctx.fillStyle = COLORS.birdBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.birdWing;
  ctx.beginPath();
  ctx.ellipse(-4, 2, 8, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.birdBeak;
  ctx.beginPath();
  ctx.moveTo(13, -1);
  ctx.lineTo(24, 3);
  ctx.lineTo(13, 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.eyeWhite;
  ctx.beginPath();
  ctx.arc(7, -5, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.eyePupil;
  ctx.beginPath();
  ctx.arc(8.5, -4.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScore() {
  ctx.save();
  ctx.font = 'bold 40px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.uiShadow;
  ctx.strokeText(String(game.score), SCORE_POSITION.x, SCORE_POSITION.y);
  ctx.fillStyle = COLORS.uiText;
  ctx.fillText(String(game.score), SCORE_POSITION.x, SCORE_POSITION.y);
  ctx.restore();
}

function roundRect(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawStartScreen() {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.uiText;
  ctx.strokeStyle = COLORS.uiShadow;

  ctx.font = 'bold 36px Arial, Helvetica, sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeText('Flappy Bird Clone', 200, 180);
  ctx.fillText('Flappy Bird Clone', 200, 180);

  ctx.font = '18px Arial, Helvetica, sans-serif';
  ctx.lineWidth = 3;
  ctx.strokeText('Tap or press Space to start', 200, 340);
  ctx.fillText('Tap or press Space to start', 200, 340);

  ctx.font = '14px Arial, Helvetica, sans-serif';
  ctx.strokeText('Avoid the pipes', 200, 380);
  ctx.fillText('Avoid the pipes', 200, 380);
  ctx.restore();
}

function drawGameOver() {
  ctx.save();
  roundRect(60, 180, 280, 180, 18);
  ctx.fillStyle = COLORS.overlay;
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.overlayText;

  ctx.font = 'bold 32px Arial, Helvetica, sans-serif';
  ctx.fillText('Game Over', 200, 220);

  ctx.font = 'bold 24px Arial, Helvetica, sans-serif';
  ctx.fillText(`Score: ${game.score}`, 200, 270);
  ctx.fillText(`Best: ${game.highScore}`, 200, 305);

  roundRect(RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.width, RESTART_BUTTON.height, 12);
  ctx.fillStyle = COLORS.button;
  ctx.fill();

  ctx.fillStyle = COLORS.buttonText;
  ctx.font = 'bold 20px Arial, Helvetica, sans-serif';
  ctx.fillText('Restart', 200, 351);

  ctx.fillStyle = COLORS.hint;
  ctx.font = '14px Arial, Helvetica, sans-serif';
  ctx.fillText('Tap or press Space', 200, 375);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackground();

  for (const pipe of game.pipes) {
    drawPipe(pipe);
  }

  drawBird();
  drawScore();

  if (game.state === 'start') {
    drawStartScreen();
  } else if (game.state === 'gameover') {
    drawGameOver();
  }
}

function gameLoop(timestamp) {
  if (!game.startedLoop) {
    game.startedLoop = true;
    game.lastTime = timestamp;
  }

  const delta = Math.min(timestamp - game.lastTime, FRAME_TIME * 3);
  game.lastTime = timestamp;
  game.accumulator += delta;

  while (game.accumulator >= FRAME_TIME) {
    update();
    game.accumulator -= FRAME_TIME;
  }

  render();
  window.requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', handleAction, { passive: false });
canvas.addEventListener('pointerdown', handleAction, { passive: false });
canvas.addEventListener('touchstart', handleAction, { passive: false });

render();
window.requestAnimationFrame(gameLoop);
