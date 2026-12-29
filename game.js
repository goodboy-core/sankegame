const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const message = document.getElementById("message");
const startButton = document.getElementById("start-button");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake;
let food;
let direction;
let nextDirection;
let score;
let gameRunning = false;
let gameLoop;

function startGame() {
    clearInterval(gameLoop);

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    scoreDisplay.textContent = score;

    createFood();

    gameRunning = true;
    message.textContent = "Good luck!";
    startButton.textContent = "Restart Game";

    drawGame();

    gameLoop = setInterval(updateGame, 120);
}

function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    } while (snake.some(part => part.x === food.x && part.y === food.y));
}

function updateGame() {
    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    const eatingFood = head.x === food.x && head.y === food.y;

    const bodyToCheck = eatingFood ? snake : snake.slice(0, -1);

    const hitWall =
        head.x < 0 ||
        head.x >= tileCount ||
        head.y < 0 ||
        head.y >= tileCount;

    const hitSelf = bodyToCheck.some(
        part => part.x === head.x && part.y === head.y
    );

    if (hitWall || hitSelf) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (eatingFood) {
        score += 10;
        scoreDisplay.textContent = score;
        createFood();
    } else {
        snake.pop();
    }

    drawGame();
}

function drawGame() {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw food
    ctx.fillStyle = "#ff3333";
    ctx.fillRect(
        food.x * gridSize,
        food.y * gridSize,
        gridSize - 2,
        gridSize - 2
    );

    // Draw snake
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#ffffff" : "#00ff66";

        ctx.fillRect(
            part.x * gridSize,
            part.y * gridSize,
            gridSize - 2,
            gridSize - 2
        );
    });
}

function endGame() {
    gameRunning = false;
    clearInterval(gameLoop);
    message.textContent = "Game Over! Final Score: " + score;
}

document.addEventListener("keydown", event => {
    const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

    if (keys.includes(event.key)) {
        event.preventDefault();
    }

    if (!gameRunning) return;

    if (event.key === "ArrowUp" && direction.y !== 1) {
        nextDirection = { x: 0, y: -1 };
    } else if (event.key === "ArrowDown" && direction.y !== -1) {
        nextDirection = { x: 0, y: 1 };
    } else if (event.key === "ArrowLeft" && direction.x !== 1) {
        nextDirection = { x: -1, y: 0 };
    } else if (event.key === "ArrowRight" && direction.x !== -1) {
        nextDirection = { x: 1, y: 0 };
    }
});

startButton.addEventListener("click", startGame);