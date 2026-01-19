console.log('Загрузка тетриса...');

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const EMPTY = 'empty';

const PIECES = {
    i: { shape: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], color: 'i' },
    o: { shape: [[1,1],[1,1]], color: 'o' },
    t: { shape: [[0,1,0],[1,1,1],[0,0,0]], color: 't' },
    s: { shape: [[0,1,1],[1,1,0],[0,0,0]], color: 's' },
    z: { shape: [[1,1,0],[0,1,1],[0,0,0]], color: 'z' },
    j: { shape: [[1,0,0],[1,1,1],[0,0,0]], color: 'j' },
    l: { shape: [[0,0,1],[1,1,1],[0,0,0]], color: 'l' }
};

let gameState = {
    board: [],
    currentPiece: null,
    nextPiece: null,
    position: { x: 0, y: 0 },
    score: 0,
    level: 1,
    lines: 0,
    isPlaying: false,
    isPaused: false,
    gameInterval: null
};

function initTetris() {
    console.log('Инициализация тетриса...');

    resetGame();

    createBoard();
    setupEventListeners();
    
    console.log('Тетрис инициализирован!');
}

function createBoard() {
    const tetrisBoard = document.getElementById('tetris-board');
    if (!tetrisBoard) {
        console.error('Не найден элемент tetris-board');
        return;
    }
    
    tetrisBoard.innerHTML = '';
    gameState.board = [];
    
    for (let y = 0; y < BOARD_HEIGHT; y++) {
        gameState.board[y] = [];
        for (let x = 0; x < BOARD_WIDTH; x++) {
            gameState.board[y][x] = EMPTY;
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.x = x;
            cell.dataset.y = y;
            tetrisBoard.appendChild(cell);
        }
    }
}

function setupEventListeners() {
    const startButton = document.getElementById('start-tetris');
    const pauseButton = document.getElementById('pause-tetris');
    const resetButton = document.getElementById('reset-tetris');
    const restartButton = document.getElementById('restart-tetris');

    if (startButton) {
        startButton.onclick = startGame;
    }
    if (pauseButton) {
        pauseButton.onclick = togglePause;
    }
    if (resetButton) {
        resetButton.onclick = resetGame;
    }
    if (restartButton) {
        restartButton.onclick = function() {
            document.getElementById('game-over').style.display = 'none';
            startGame();
        };
    }

    document.addEventListener('keydown', handleKeyPress);
}

function handleKeyPress(e) {
    if (!gameState.isPlaying) return;

    const controlKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '];
    
    if (controlKeys.includes(e.key)) {
        e.preventDefault();
    }
    
    switch(e.key) {
        case 'ArrowLeft':
            moveLeft();
            break;
        case 'ArrowRight':
            moveRight();
            break;
        case 'ArrowDown':
            moveDown();
            break;
        case 'ArrowUp':
            rotatePiece();
            break;
        case ' ':
            if (e.target === document.body) {
                togglePause();
            }
            break;
    }
}

function resetGame() {
    console.log('Сброс игры...');

    if (gameState.gameInterval) {
        clearInterval(gameState.gameInterval);
        gameState.gameInterval = null;
    }

    gameState.board = Array(BOARD_HEIGHT).fill().map(() => Array(BOARD_WIDTH).fill(EMPTY));
    gameState.score = 0;
    gameState.level = 1;
    gameState.lines = 0;
    gameState.isPlaying = false;
    gameState.isPaused = false;

    const startButton = document.getElementById('start-tetris');
    const pauseButton = document.getElementById('pause-tetris');
    const gamePause = document.getElementById('game-pause');
    const gameOver = document.getElementById('game-over');
    
    if (startButton) startButton.disabled = false;
    if (pauseButton) pauseButton.disabled = true;
    if (gamePause) gamePause.style.display = 'none';
    if (gameOver) gameOver.style.display = 'none';

    generateNewPiece();

    updateDisplay();
    renderBoard();
}

function generateNewPiece() {
    const pieces = Object.keys(PIECES);
    
    if (!gameState.nextPiece) {
        gameState.nextPiece = pieces[Math.floor(Math.random() * pieces.length)];
    }
    gameState.currentPiece = gameState.nextPiece;
    gameState.nextPiece = pieces[Math.floor(Math.random() * pieces.length)];
    
    gameState.position = {
        x: Math.floor(BOARD_WIDTH / 2) - Math.floor(PIECES[gameState.currentPiece].shape[0].length / 2),
        y: 0
    };

    if (checkCollision()) {
        endGame();
        return;
    }
    
    updateNextPieceDisplay();
}

function updateNextPieceDisplay() {
    const nextPieceElement = document.getElementById('next-piece');
    if (!nextPieceElement || !gameState.nextPiece) return;
    
    nextPieceElement.innerHTML = '';
    const piece = PIECES[gameState.nextPiece];
    
    for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
            const cell = document.createElement('div');
            if (piece.shape[y] && piece.shape[y][x]) {
                cell.className = `cell ${piece.color}`;
            } else {
                cell.className = 'cell';
            }
            nextPieceElement.appendChild(cell);
        }
    }
}

function renderBoard() {
    const tetrisBoard = document.getElementById('tetris-board');
    if (!tetrisBoard) return;
    
    const cells = tetrisBoard.querySelectorAll('.cell');

    cells.forEach(cell => {
        cell.className = 'cell';
    });

    for (let y = 0; y < BOARD_HEIGHT; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
            if (gameState.board[y][x] !== EMPTY) {
                const cell = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
                if (cell) {
                    cell.className = `cell filled ${gameState.board[y][x]}`;
                }
            }
        }
    }

    if (gameState.currentPiece && gameState.isPlaying) {
        const piece = PIECES[gameState.currentPiece];
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const boardX = gameState.position.x + x;
                    const boardY = gameState.position.y + y;
                    
                    if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
                        const cell = document.querySelector(`.cell[data-x="${boardX}"][data-y="${boardY}"]`);
                        if (cell) {
                            cell.className = `cell filled ${piece.color} new-piece`;
                        }
                    }
                }
            }
        }
    }
}

function checkCollision() {
    if (!gameState.currentPiece) return true;
    
    const piece = PIECES[gameState.currentPiece];
    
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const boardX = gameState.position.x + x;
                const boardY = gameState.position.y + y;
                
                if (
                    boardX < 0 ||
                    boardX >= BOARD_WIDTH ||
                    boardY >= BOARD_HEIGHT ||
                    (boardY >= 0 && gameState.board[boardY][boardX] !== EMPTY)
                ) {
                    return true;
                }
            }
        }
    }
    return false;
}

function moveDown() {
    if (!gameState.isPlaying || gameState.isPaused || !gameState.currentPiece) return;
    
    gameState.position.y++;
    if (checkCollision()) {
        gameState.position.y--;
        lockPiece();
    }
    renderBoard();
}

function moveLeft() {
    if (!gameState.isPlaying || gameState.isPaused || !gameState.currentPiece) return;
    
    gameState.position.x--;
    if (checkCollision()) {
        gameState.position.x++;
    }
    renderBoard();
}

function moveRight() {
    if (!gameState.isPlaying || gameState.isPaused || !gameState.currentPiece) return;
    
    gameState.position.x++;
    if (checkCollision()) {
        gameState.position.x--;
    }
    renderBoard();
}

function rotatePiece() {
    if (!gameState.isPlaying || gameState.isPaused || !gameState.currentPiece) return;
    
    const piece = PIECES[gameState.currentPiece];
    const rotated = [];

    for (let y = 0; y < piece.shape[0].length; y++) {
        rotated[y] = [];
        for (let x = 0; x < piece.shape.length; x++) {
            rotated[y][x] = piece.shape[piece.shape.length - 1 - x][y];
        }
    }
    
    const originalShape = piece.shape;
    piece.shape = rotated;
    
    if (checkCollision()) {
        piece.shape = originalShape;
    }
    
    renderBoard();
}

function lockPiece() {
    if (!gameState.currentPiece) return;
    
    const piece = PIECES[gameState.currentPiece];
    
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const boardY = gameState.position.y + y;
                if (boardY < 0) {
                    endGame();
                    return;
                }
                gameState.board[boardY][gameState.position.x + x] = piece.color;
            }
        }
    }
    
    clearLines();
    generateNewPiece();
}

function clearLines() {
    let linesCleared = 0;
    
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
        if (gameState.board[y].every(cell => cell !== EMPTY)) {
            for (let x = 0; x < BOARD_WIDTH; x++) {
                const cell = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
                if (cell) cell.classList.add('clearing');
            }

            gameState.board.splice(y, 1);
            gameState.board.unshift(Array(BOARD_WIDTH).fill(EMPTY));
            linesCleared++;
            y++;
        }
    }
    
    if (linesCleared > 0) {
        updateScore(linesCleared);
    }
}

function updateScore(linesCleared) {
    const linePoints = [0, 40, 100, 300, 1200];
    gameState.lines += linesCleared;
    gameState.score += linePoints[linesCleared] * gameState.level;
    gameState.level = Math.floor(gameState.lines / 10) + 1;
    
    updateDisplay();
}

function updateDisplay() {
    const scoreElement = document.getElementById('score');
    const levelElement = document.getElementById('level');
    const linesElement = document.getElementById('lines');
    
    if (scoreElement) scoreElement.textContent = gameState.score;
    if (levelElement) levelElement.textContent = gameState.level;
    if (linesElement) linesElement.textContent = gameState.lines;
}

function togglePause() {
    if (!gameState.isPlaying) return;
    
    gameState.isPaused = !gameState.isPaused;
    
    const pauseButton = document.getElementById('pause-tetris');
    const gamePause = document.getElementById('game-pause');
    
    if (gameState.isPaused) {
        if (gamePause) gamePause.style.display = 'flex';
        if (pauseButton) pauseButton.innerHTML = '<i class="fas fa-play"></i> Продолжить';
    } else {
        if (gamePause) gamePause.style.display = 'none';
        if (pauseButton) pauseButton.innerHTML = '<i class="fas fa-pause"></i> Пауза';
    }
}

function endGame() {
    gameState.isPlaying = false;
    if (gameState.gameInterval) {
        clearInterval(gameState.gameInterval);
        gameState.gameInterval = null;
    }
    
    const finalScore = document.getElementById('final-score');
    const finalLines = document.getElementById('final-lines');
    const gameOver = document.getElementById('game-over');
    const startButton = document.getElementById('start-tetris');
    const pauseButton = document.getElementById('pause-tetris');
    
    if (finalScore) finalScore.textContent = gameState.score;
    if (finalLines) finalLines.textContent = gameState.lines;
    if (gameOver) gameOver.style.display = 'flex';
    if (startButton) startButton.disabled = false;
    if (pauseButton) pauseButton.disabled = true;
}

function startGame() {
    if (gameState.isPlaying) return;
    
    resetGame();
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    const startButton = document.getElementById('start-tetris');
    const pauseButton = document.getElementById('pause-tetris');
    
    if (startButton) startButton.disabled = true;
    if (pauseButton) {
        pauseButton.disabled = false;
        pauseButton.innerHTML = '<i class="fas fa-pause"></i> Пауза';
    }

    gameState.gameInterval = setInterval(() => {
        if (!gameState.isPaused) {
            moveDown();
        }
    }, 1000 - (gameState.level - 1) * 50);
}

window.initTetris = initTetris;

console.log('Тетрис загружен, функция initTetris доступна');