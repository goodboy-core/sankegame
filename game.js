
const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best-score");
const overlay = document.getElementById("game-overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const overlayIcon = document.getElementById("overlay-icon");
const startButton = document.getElementById("start-button");
const statusElement = document.getElementById("game-status");

const GRID = 20;
const CELL = canvas.width / GRID;

let snake;
let food;
let direction;
let nextDirection;
let score = 0;
let bestScore = Number(localStorage.getItem("cremadSnakeBest")) || 0;
let gameTimer = null;
let running = false;
let paused = false;
let gameOver = false;

bestElement.textContent = String(bestScore).padStart(3, "0");

function createSnake() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
}

function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * GRID),
            y: Math.floor(Math.random() * GRID)
        };
    } while (snake.some(part => part.x === food.x && part.y === food.y));
}

function drawBoard() {
    ctx.fillStyle = "#071009";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw subtle arcade grid
    ctx.strokeStyle = "#14251a";
    ctx.lineWidth = 1;

    for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(canvas.width, i * CELL);
        ctx.stroke();
    }
}

function drawFood() {
    const centerX = food.x * CELL + CELL / 2;
    const centerY = food.y * CELL + CELL / 2;

    ctx.save();
    ctx.shadowColor = "#ff5269";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#ff5269";

    ctx.beginPath();
    ctx.arc(centerX, centerY, CELL * 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawSnake() {
    snake.forEach((part, index) => {
        const padding = 2;

        ctx.save();

        ctx.fillStyle = index === 0 ? "#c0ff9b" : "#54e96a";
        ctx.shadowColor = "#54e96a";
        ctx.shadowBlur = index === 0 ? 13 : 5;

        ctx.beginPath();
        ctx.roundRect(
            part.x * CELL + padding,
            part.y * CELL + padding,
            CELL - padding * 2,
            CELL - padding * 2,
            5
        );
        ctx.fill();

        ctx.restore();

        // Eyes on snake head
        if (index === 0) {
            ctx.fillStyle = "#071009";

            let eye1;
            let eye2;

            if (direction.x === 1) {
                eye1 = [0.7, 0.3];
                eye2 = [0.7, 0.7];
            } else if (direction.x === -1) {
                eye1 = [0.3, 0.3];
                eye2 = [0.3, 0.7];
            } else if (direction.y === -1) {
                eye1 = [0.3, 0.3];
                eye2 = [0.7, 0.3];
            } else {
                eye1 = [0.3, 0.7];
                eye2 = [0.7, 0.7];
            }

            [eye1, eye2].forEach(eye => {
                ctx.beginPath();
                ctx.arc(
                    part.x * CELL + CELL * eye[0],
                    part.y * CELL + CELL * eye[1],
                    2,
                    0,
                    Math.PI * 2
                );
                ctx.fill();
            });
        }
    });
}

function drawGame() {
    drawBoard();
    drawFood();
    drawSnake();
}

function updateScore() {
    scoreElement.textContent = String(score).padStart(3, "0");

    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("cremadSnakeBest", bestScore);
        bestElement.textContent = String(bestScore).padStart(3, "0");
    }
}

function changeDirection(x, y) {
    if (!running || paused || gameOver) return;

    // Prevent reversing into yourself
    if (x === -direction.x && y === -direction.y) return;

    nextDirection = { x, y };
}

function moveSnake() {
    direction = { ...nextDirection };

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Wall collision
    if (
        head.x < 0 ||
        head.x >= GRID ||
        head.y < 0 ||
        head.y >= GRID
    ) {
        endGame();
        return;
    }

    const eating = head.x === food.x && head.y === food.y;

    // Allow moving into the old tail position if it moves away
    const bodyToCheck = eating ? snake : snake.slice(0, -1);

    if (bodyToCheck.some(part => part.x === head.x && part.y === head.y)) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (eating) {
        score += 10;
        updateScore();
        createFood();
        changeSpeed();
    } else {
        snake.pop();
    }

    drawGame();
}

function changeSpeed() {
    clearInterval(gameTimer);

    const speed = Math.max(65, 130 - Math.floor(score / 50) * 8);
    gameTimer = setInterval(moveSnake, speed);
}

function startGame() {
    clearInterval(gameTimer);

    score = 0;
    updateScore();

    createSnake();
    createFood();

    running = true;
    paused = false;
    gameOver = false;

    overlay.classList.add("hidden");
    statusElement.textContent = "PLAYING";

    drawGame();
    changeSpeed();
}

function endGame() {
    clearInterval(gameTimer);

    running = false;
    paused = false;
    gameOver = true;

    statusElement.textContent = "GAME OVER";

    overlayIcon.textContent = "💀";
    overlayTitle.textContent = "GAME OVER";
    overlayMessage.textContent = `Your final score: ${score}. Try again and beat your record!`;
    startButton.textContent = "↻ PLAY AGAIN";

    overlay.classList.remove("hidden");
}

function pauseGame() {
    if (!running || gameOver) return;

    if (paused) {
        paused = false;
        statusElement.textContent = "PLAYING";
        document.getElementById("pause-button").textContent = "Ⅱ PAUSE";
        document.getElementById("desktop-pause").textContent = "Ⅱ PAUSE";
        gameTimer = setInterval(moveSnake, Math.max(65, 130 - Math.floor(score / 50) * 8));
    } else {
        paused = true;
        clearInterval(gameTimer);
        statusElement.textContent = "PAUSED";
        document.getElementById("pause-button").textContent = "▶ RESUME";
        document.getElementById("desktop-pause").textContent = "▶ RESUME";
    }
}

function showReadyScreen() {
    createSnake();
    createFood();
    drawGame();

    overlay.classList.remove("hidden");
    overlayIcon.textContent = "🐍";
    overlayTitle.textContent = "READY PLAYER?";
    overlayMessage.textContent = "Your arcade adventure starts here.";
    startButton.textContent = "▶ START GAME";
    statusElement.textContent = "READY";
}

function restartGame() {
    startGame();
}

// Keyboard controls
document.addEventListener("keydown", event => {
    const keys = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0]
    };

    if (keys[event.key]) {
        event.preventDefault();
        changeDirection(...keys[event.key]);
    }

    if (event.code === "Space") {
        event.preventDefault();
        if (!running && !gameOver) startGame();
        else pauseGame();
    }

    if (event.key.toLowerCase() === "r") {
        restartGame();
    }
});

// Touch and click controls
document.getElementById("up").addEventListener("pointerdown", () => changeDirection(0, -1));
document.getElementById("down").addEventListener("pointerdown", () => changeDirection(0, 1));
document.getElementById("left").addEventListener("pointerdown", () => changeDirection(-1, 0));
document.getElementById("right").addEventListener("pointerdown", () => changeDirection(1, 0));

startButton.addEventListener("click", startGame);

document.getElementById("pause-button").addEventListener("click", pauseGame);
document.getElementById("desktop-pause").addEventListener("click", pauseGame);

document.getElementById("restart-button").addEventListener("click", restartGame);
document.getElementById("desktop-restart").addEventListener("click", restartGame);

showReadyScreen();
