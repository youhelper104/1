console.log('Загрузка игры "Поиск пар чисел"...');

let memoryState = {
    board: [],
    flippedCards: [],
    matchedPairs: 0,
    totalPairs: 0,
    moves: 0,
    timer: 0,
    isPlaying: false,
    isPaused: false,
    timerInterval: null,
    canFlip: true
};

function initMemoryGame() {
    console.log('Инициализация игры "Поиск пар чисел"...');

    resetMemoryGame();

    setupMemoryEventListeners();
    
    console.log('Игра "Поиск пар чисел" инициализирована!');
}

function setupMemoryEventListeners() {
    const startButton = document.getElementById('start-memory');
    const resetButton = document.getElementById('reset-memory');
    const restartButton = document.getElementById('restart-memory');

    if (startButton) {
        startButton.onclick = startMemoryGame;
    }
    if (resetButton) {
        resetButton.onclick = resetMemoryGame;
    }
    if (restartButton) {
        restartButton.onclick = function() {
            document.getElementById('memory-result').style.display = 'none';
            resetMemoryGame();
            startMemoryGame();
        };
    }

    const difficultyButtons = document.querySelectorAll('.memory-game .difficulty-btn');
    difficultyButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (memoryState.isPlaying) return;
            
            difficultyButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            resetMemoryGame();
        });
    });
}

function resetMemoryGame() {
    console.log('Сброс игры "Поиск пар чисел"...');

    if (memoryState.timerInterval) {
        clearInterval(memoryState.timerInterval);
        memoryState.timerInterval = null;
    }

    memoryState = {
        board: [],
        flippedCards: [],
        matchedPairs: 0,
        totalPairs: 0,
        moves: 0,
        timer: 0,
        isPlaying: false,
        isPaused: false,
        timerInterval: null,
        canFlip: true
    };

    const startButton = document.getElementById('start-memory');
    const gameResult = document.getElementById('memory-result');
    
    if (startButton) startButton.disabled = false;
    if (gameResult) gameResult.style.display = 'none';

    createMemoryBoard();

    updateMemoryDisplay();
}

function createMemoryBoard() {
    const memoryBoard = document.getElementById('memory-board');
    if (!memoryBoard) {
        console.error('Не найден элемент memory-board');
        return;
    }

    const activeDifficulty = document.querySelector('.memory-game .difficulty-btn.active');
    const difficulty = activeDifficulty ? activeDifficulty.dataset.difficulty : 'easy';
    
    let gridSize, pairsCount;
    
    switch(difficulty) {
        case 'easy':
            gridSize = 4;
            pairsCount = 8;
            memoryBoard.className = 'memory-board easy';
            break;
        case 'medium':
            gridSize = 6;
            pairsCount = 18;
            memoryBoard.className = 'memory-board medium';
            break;
        case 'hard':
            gridSize = 8;
            pairsCount = 32;
            memoryBoard.className = 'memory-board hard';
            break;
        default:
            gridSize = 4;
            pairsCount = 8;
            memoryBoard.className = 'memory-board easy';
    }
    
    memoryBoard.innerHTML = '';
    memoryState.totalPairs = pairsCount;

    let numbers = [];
    for (let i = 1; i <= pairsCount; i++) {
        numbers.push(i, i); 
    }

    numbers = shuffleArray(numbers);

    memoryState.board = [];
    for (let i = 0; i < numbers.length; i++) {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = i;
        card.dataset.value = numbers[i];
        
        const front = document.createElement('div');
        front.className = 'front';
        front.innerHTML = '<i class="fas fa-question"></i>';
        
        const back = document.createElement('div');
        back.className = 'back';
        back.textContent = numbers[i];
        
        card.appendChild(front);
        card.appendChild(back);
        
        card.addEventListener('click', () => handleCardClick(card));
        
        memoryBoard.appendChild(card);
        memoryState.board.push({
            element: card,
            value: numbers[i],
            isFlipped: false,
            isMatched: false
        });
    }
    
    updatePairsDisplay();
}

function handleCardClick(card) {
    if (!memoryState.isPlaying || !memoryState.canFlip) return;
    
    const index = parseInt(card.dataset.index);
    const cardData = memoryState.board[index];

    if (cardData.isFlipped || cardData.isMatched || memoryState.flippedCards.length >= 2) {
        return;
    }

    flipCard(card, index);

    memoryState.flippedCards.push({ element: card, index: index, value: cardData.value });

    if (memoryState.flippedCards.length === 2) {
        memoryState.canFlip = false;
        memoryState.moves++;
        updateMemoryDisplay();
        
        setTimeout(checkMatch, 800);
    }
}

function flipCard(card, index) {
    memoryState.board[index].isFlipped = true;
    card.classList.add('flipped');
}


function checkMatch() {
    const [card1, card2] = memoryState.flippedCards;
    
    if (card1.value === card2.value) {
        memoryState.board[card1.index].isMatched = true;
        memoryState.board[card2.index].isMatched = true;
        
        card1.element.classList.add('matched');
        card2.element.classList.add('matched');
        
        memoryState.matchedPairs++;
        updatePairsDisplay();

        if (memoryState.matchedPairs === memoryState.totalPairs) {
            endMemoryGame();
        }
    } else {
        card1.element.classList.add('mismatch');
        card2.element.classList.add('mismatch');
        
        setTimeout(() => {
            memoryState.board[card1.index].isFlipped = false;
            memoryState.board[card2.index].isFlipped = false;
            
            card1.element.classList.remove('flipped', 'mismatch');
            card2.element.classList.remove('flipped', 'mismatch');
        }, 600);
    }

    memoryState.flippedCards = [];
    memoryState.canFlip = true;
}

function updateMemoryDisplay() {
    const timerElement = document.getElementById('memory-timer');
    const movesElement = document.getElementById('memory-moves');
    
    if (timerElement) timerElement.textContent = formatTime(memoryState.timer);
    if (movesElement) movesElement.textContent = memoryState.moves;
}

function updatePairsDisplay() {
    const pairsElement = document.getElementById('memory-pairs');
    if (pairsElement) {
        pairsElement.textContent = `${memoryState.matchedPairs}/${memoryState.totalPairs}`;
    }
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function startMemoryGame() {
    if (memoryState.isPlaying) return;
    
    memoryState.isPlaying = true;
    
    const startButton = document.getElementById('start-memory');
    if (startButton) startButton.disabled = true;

    memoryState.timerInterval = setInterval(() => {
        if (memoryState.isPlaying && !memoryState.isPaused) {
            memoryState.timer++;
            updateMemoryDisplay();
        }
    }, 1000);
}

function endMemoryGame() {
    memoryState.isPlaying = false;
    
    if (memoryState.timerInterval) {
        clearInterval(memoryState.timerInterval);
        memoryState.timerInterval = null;
    }
    
    const finalTime = document.getElementById('final-memory-time');
    const finalMoves = document.getElementById('final-memory-moves');
    const gameResult = document.getElementById('memory-result');
    
    if (finalTime) finalTime.textContent = formatTime(memoryState.timer);
    if (finalMoves) finalMoves.textContent = memoryState.moves;
    if (gameResult) gameResult.style.display = 'flex';

    const cards = document.querySelectorAll('.memory-card.matched');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.transform = 'scale(1.1)';
            setTimeout(() => {
                card.style.transform = 'scale(1)';
            }, 200);
        }, index * 50);
    });
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

window.initMemoryGame = initMemoryGame;

console.log('Игра "Поиск пар чисел" загружена, функция initMemoryGame доступна');