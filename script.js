const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelDisplay = document.getElementById('level-display');
const messageArea = document.getElementById('message-area');

const startScreen = document.getElementById('start-screen');
const gameContainer = document.getElementById('game-container');
const playerNameInput = document.getElementById('playerNameInput');
const startGameBtn = document.getElementById('startGameBtn');
const playerNameDisplay = document.getElementById('playerNameDisplay');
const avatarBtns = document.querySelectorAll('.avatar-btn');

const restartBtn = document.getElementById('restart-btn');
const customizeBtn = document.getElementById('customize-btn');
const exitBtn = document.getElementById('exit-btn');
const customizePanel = document.getElementById('customize-panel');
const closeCustomizeBtn = document.getElementById('close-customize-btn');
const wallColorPicker = document.getElementById('wallColorPicker');
const pathColorPicker = document.getElementById('pathColorPicker');
const endColorPicker = document.getElementById('endColorPicker');
const playerColorPicker = document.getElementById('playerColorPicker');

// --- Configuración del juego ---
const tileSize = 20;

let currentLevel = 0;
let player = { x: 0, y: 0 };
let maze = [];
let playerName = '';
let playerAvatar = '🤖';
let isGameActive = false;
let goalAnimationInterval;

// --- Colores configurables (valores iniciales) ---
let wallColor = '#6c42f5';
let pathColor = '#1a1a1a';
let endColor = '#ff4d4d';
let playerColor = '#f5f542';

// --- Algoritmo de generación de laberintos (Recursive Backtracking) ---
function generateMaze(width, height) {
    const mazeWidth = width % 2 === 0 ? width + 1 : width;
    const mazeHeight = height % 2 === 0 ? height + 1 : height;

    let grid = Array(mazeHeight).fill(null).map(() => Array(mazeWidth).fill(1));
    const stack = [];

    let startX = 1;
    let startY = 1;

    grid[startY][startX] = 0;
    stack.push([startX, startY]);

    while (stack.length > 0) {
        const [currentX, currentY] = stack[stack.length - 1];
        const neighbors = [];
        const potentialMoves = [
            [currentX + 2, currentY],
            [currentX - 2, currentY],
            [currentX, currentY + 2],
            [currentX, currentY - 2]
        ];

        for (const [nextX, nextY] of potentialMoves) {
            if (nextX > 0 && nextX < mazeWidth - 1 && nextY > 0 && nextY < mazeHeight - 1 && grid[nextY][nextX] === 1) {
                neighbors.push([nextX, nextY]);
            }
        }

        if (neighbors.length > 0) {
            const [nextX, nextY] = neighbors[Math.floor(Math.random() * neighbors.length)];
            const wallX = currentX + (nextX - currentX) / 2;
            const wallY = currentY + (nextY - currentY) / 2;
            grid[wallY][wallX] = 0;
            grid[nextY][nextX] = 0;
            stack.push([nextX, nextY]);
        } else {
            stack.pop();
        }
    }
    return grid;
}

// --- Funciones del juego ---
function loadLevel() {
    // El laberinto empieza pequeño y crece hasta un tamaño máximo
    const baseSize = 17;
    const levelIncrease = 4;
    const maxDimension = 33;

    let mazeSize = baseSize + currentLevel * levelIncrease;
    if (mazeSize % 2 === 0) mazeSize++;

    mazeSize = Math.min(mazeSize, maxDimension);

    maze = generateMaze(mazeSize, mazeSize);

    canvas.width = maze[0].length * tileSize;
    canvas.height = maze.length * tileSize;

    player.x = 1;
    player.y = 1;

    levelDisplay.textContent = currentLevel + 1;
    messageArea.textContent = '¡Busca el tesoro!';

    clearInterval(goalAnimationInterval);
    drawMaze();
    startGoalAnimation();
}

function drawMaze() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            const cell = maze[row][col];
            const x = col * tileSize;
            const y = row * tileSize;

            if (cell === 1) {
                ctx.fillStyle = wallColor;
                ctx.shadowColor = wallColor;
                ctx.shadowBlur = 10;
                ctx.fillRect(x, y, tileSize, tileSize);
                ctx.shadowBlur = 0;
            } else if (cell === 0) {
                ctx.fillStyle = pathColor;
                ctx.fillRect(x, y, tileSize, tileSize);
            }
        }
    }
    drawPlayer();
}

function drawGoal(alpha) {
    const end = { x: maze[0].length - 2, y: maze.length - 2 };

    const treasureColor = '#FFD700';
    const treasureGlow = '#FFFF00';

    ctx.fillStyle = treasureColor;
    ctx.shadowColor = treasureGlow;
    ctx.shadowBlur = 20 + (1 - alpha) * 15;

    ctx.beginPath();
    ctx.fillRect(end.x * tileSize + tileSize * 0.1, end.y * tileSize + tileSize * 0.4, tileSize * 0.8, tileSize * 0.5);
    ctx.fillRect(end.x * tileSize + tileSize * 0.2, end.y * tileSize + tileSize * 0.3, tileSize * 0.6, tileSize * 0.2);
    ctx.fillStyle = `rgba(255, 255, 0, ${alpha})`;
    ctx.fillRect(end.x * tileSize + tileSize * 0.45, end.y * tileSize + tileSize * 0.25, tileSize * 0.1, tileSize * 0.1);

    ctx.shadowBlur = 0;
}

function startGoalAnimation() {
    let alpha = 0.8;
    let increasing = true;
    goalAnimationInterval = setInterval(() => {
        drawMaze();
        drawGoal(alpha);
        if (increasing) {
            alpha += 0.05;
            if (alpha >= 1) increasing = false;
        } else {
            alpha -= 0.05;
            if (alpha <= 0.5) increasing = true;
        }
    }, 100);
}

function drawPlayer() {
    ctx.font = `${tileSize * 0.9}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = playerColor;
    ctx.shadowColor = playerColor;
    ctx.shadowBlur = 15;
    ctx.fillText(playerAvatar, player.x * tileSize + tileSize / 2, player.y * tileSize + tileSize / 2);
    ctx.shadowBlur = 0;
}

function createParticle(x, y) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    document.body.appendChild(particle);

    const size = Math.random() * 5 + 3;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    const canvasRect = canvas.getBoundingClientRect();
    particle.style.left = `${canvasRect.left + x + Math.random() * tileSize - tileSize / 2}px`;
    particle.style.top = `${canvasRect.top + y + Math.random() * tileSize - tileSize / 2}px`;

    particle.style.backgroundColor = playerColor;

    particle.addEventListener('animationend', () => {
        particle.remove();
    });
}

function checkCollision(x, y) {
    if (x < 0 || x >= maze[0].length || y < 0 || y >= maze.length) {
        return true;
    }
    return maze[y][x] === 1;
}

function updateGame(e) {
    if (!isGameActive) return;

    let newX = player.x;
    let newY = player.y;
    let moved = false;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            newY--;
            moved = true;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            newY++;
            moved = true;
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            newX--;
            moved = true;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            newX++;
            moved = true;
            break;
    }

    if (moved && !checkCollision(newX, newY)) {
        createParticle(player.x * tileSize + tileSize / 2, player.y * tileSize + tileSize / 2);

        player.x = newX;
        player.y = newY;

        drawMaze();
        if (goalAnimationInterval) {
            drawGoal(0.8);
        }

        const end = { x: maze[0].length - 2, y: maze.length - 2 };
        if (player.x === end.x && player.y === end.y) {
            nextLevel();
        }
    }
}

function nextLevel() {
    isGameActive = false;
    clearInterval(goalAnimationInterval);
    currentLevel++;
    messageArea.textContent = '¡Nivel completado! ¡Tesoro encontrado!';

    setTimeout(() => {
        loadLevel();
        isGameActive = true;
    }, 2000);
}

function restartLevel() {
    clearInterval(goalAnimationInterval);
    messageArea.textContent = 'Nivel reiniciado.';
    loadLevel();
    isGameActive = true;
}

function exitGame() {
    clearInterval(goalAnimationInterval);
    isGameActive = false;
    gameContainer.classList.remove('active');
    startScreen.classList.add('active');
    messageArea.textContent = '';
    playerNameInput.value = '';
    
    // Vuelve a mostrar el mensaje de bienvenida al salir del juego
    displayWelcomeMessage();
}

function initGame() {
    startScreen.classList.remove('active');
    gameContainer.classList.add('active');

    playerName = playerNameInput.value.trim() || 'Jugador';
    playerNameDisplay.textContent = playerName;

    currentLevel = 0;
    loadLevel();
    isGameActive = true;

    document.addEventListener('keydown', updateGame);
}

// --- Manejo de la pantalla de inicio ---
function displayWelcomeMessage() {
    // Muestra el mensaje en el nuevo div de la pantalla de inicio
    const welcomeMessageElement = document.querySelector('#start-screen .welcome-message');
    if (welcomeMessageElement) {
        welcomeMessageElement.textContent = 'Bienvenidos a mi juego, disfrutenlo atte: L.Pretell';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    displayWelcomeMessage();
});

avatarBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        avatarBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        playerAvatar = btn.dataset.avatar;
    });
});

startGameBtn.addEventListener('click', initGame);

// --- Manejo de la personalización ---
customizeBtn.addEventListener('click', () => {
    customizePanel.classList.add('active');
    isGameActive = false;
});

closeCustomizeBtn.addEventListener('click', () => {
    customizePanel.classList.remove('active');
    isGameActive = true;
});

wallColorPicker.addEventListener('input', (e) => {
    wallColor = e.target.value;
    drawMaze();
});

pathColorPicker.addEventListener('input', (e) => {
    pathColor = e.target.value;
    drawMaze();
});

endColorPicker.addEventListener('input', (e) => {
    endColor = e.target.value;
    drawGoal(1);
});

playerColorPicker.addEventListener('input', (e) => {
    playerColor = e.target.value;
    drawPlayer();
});

// --- Manejo de botones de juego ---
restartBtn.addEventListener('click', restartLevel);
exitBtn.addEventListener('click', exitGame);