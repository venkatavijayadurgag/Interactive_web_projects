// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreDisplay = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const restartBtnBottom = document.getElementById('restartBtnBottom');

// Game constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

// Game state
let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = true;
let gameSpeed = 150; // milliseconds

// Initialize
highScoreDisplay.textContent = highScore;

// Event listeners
document.addEventListener('keydown', handleKeyPress);
restartBtn.addEventListener('click', restartGame);
restartBtnBottom.addEventListener('click', restartGame);

function handleKeyPress(e) {
    const key = e.key.toLowerCase();

    // Arrow keys
    if (e.key === 'ArrowUp' || key === 'w') {
        if (direction.y === 0) {
            nextDirection = { x: 0, y: -1 };
            e.preventDefault();
        }
    } else if (e.key === 'ArrowDown' || key === 's') {
        if (direction.y === 0) {
            nextDirection = { x: 0, y: 1 };
            e.preventDefault();
        }
    } else if (e.key === 'ArrowLeft' || key === 'a') {
        if (direction.x === 0) {
            nextDirection = { x: -1, y: 0 };
            e.preventDefault();
        }
    } else if (e.key === 'ArrowRight' || key === 'd') {
        if (direction.x === 0) {
            nextDirection = { x: 1, y: 0 };
            e.preventDefault();
        }
    }
}

function generateFood() {
    let newFood;
    let validPosition = false;

    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };

        // Check if food position conflicts with snake
        validPosition = !snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }

    food = newFood;
}

function update() {
    if (!gameRunning) return;

    // Update direction
    direction = nextDirection;

    // Calculate new head position
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Check wall collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        endGame();
        return;
    }

    // Check self collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return;
    }

    // Add new head
    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreDisplay.textContent = score;
        generateFood();
        // Increase speed slightly as score increases
        gameSpeed = Math.max(50, 100 - Math.floor(score / 50));
    } else {
        // Remove tail if no food eaten
        snake.pop();
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid (optional, for visual reference)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Head
            ctx.fillStyle = '#00ff88';
            ctx.shadowColor = 'rgba(0, 255, 136, 0.8)';
            ctx.shadowBlur = 10;
        } else {
            // Body
            ctx.fillStyle = '#00dd66';
            ctx.shadowColor = 'rgba(0, 221, 102, 0.5)';
            ctx.shadowBlur = 5;
        }

        ctx.fillRect(
            segment.x * GRID_SIZE + 1,
            segment.y * GRID_SIZE + 1,
            GRID_SIZE - 2,
            GRID_SIZE - 2
        );
    });

    ctx.shadowColor = 'transparent';

    // Draw food
    ctx.fillStyle = '#ff6b6b';
    ctx.shadowColor = 'rgba(255, 107, 107, 0.8)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 1,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.shadowColor = 'transparent';
}

function endGame() {
    gameRunning = false;

    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreDisplay.textContent = highScore;
    }

    // Show game over screen
    finalScoreDisplay.textContent = `Final Score: ${score}`;
    gameOverScreen.classList.add('show');
}

function restartGame() {
    snake = [{ x: 10, y: 10 }];
    food = { x: 15, y: 15 };
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    gameRunning = true;
    gameSpeed = 150;
    scoreDisplay.textContent = score;
    gameOverScreen.classList.remove('show');
    gameLoop();
}

function gameLoop() {
    update();
    draw();

    if (gameRunning) {
        setTimeout(gameLoop, gameSpeed);
    }
}

// Start the game
gameLoop();
