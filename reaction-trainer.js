document.addEventListener('DOMContentLoaded', function() {
    const avgTime = document.getElementById('avg-time');
    const bestTime = document.getElementById('best-time');
    const attemptsCount = document.getElementById('attempts-count');
    const startButton = document.getElementById('start-game');
    const resetButton = document.getElementById('reset-reaction-stats');

    const typeButtons = document.querySelectorAll('.reaction-trainer .type-btn');
    const gameContents = document.querySelectorAll('.game-content');

    const clickTestBtn = document.getElementById('click-test-btn');
    const clickResult = document.getElementById('click-result');
    const sequenceGrid = document.getElementById('sequence-grid');
    const sequenceResult = document.getElementById('sequence-result');
    const leaderboard = document.getElementById('leaderboard');

    let stats = {
        attempts: 0,
        totalTime: 0,
        bestTime: 0,
        averageTime: 0,
        results: []
    };

    let currentGameType = 'click-test';
    let gameStarted = false;
    let startTime = 0;
    let timer = null;
    let currentSequence = [];
    let currentNumber = 1;
    let gameTimeout = null;

    function checkIfReactionActive() {
        const reactionTab = document.getElementById('reaction-tab');
        return reactionTab && reactionTab.classList.contains('active');
    }

    function loadStats() {
        const savedStats = localStorage.getItem('reactionStats');
        if (savedStats) {
            stats = JSON.parse(savedStats);
            updateStats();
            updateLeaderboard();
        }
    }

    function saveStats() {
        localStorage.setItem('reactionStats', JSON.stringify(stats));
    }

    typeButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (gameStarted) {
                stopGame();
            }
            
            const type = this.dataset.type;

            typeButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            gameContents.forEach(game => game.classList.remove('active'));
            document.querySelector(`.${type}-game`).classList.add('active');
            
            currentGameType = type;
            resetGameState();
        });
    });

    function toggleGame() {
        if (!checkIfReactionActive()) return;

        if (!gameStarted) {
            startGame();
        } else {
            stopGame();
        }
    }

    function startGame() {
        gameStarted = true;
        startButton.innerHTML = '<i class="fas fa-stop"></i> Остановить игру';
        startButton.classList.add('stop');

        resetGameState();
        
        switch(currentGameType) {
            case 'click-test':
                startClickTest();
                break;
            case 'sequence-test':
                startSequenceTest();
                break;
        }
    }

    function stopGame() {
        gameStarted = false;
        startButton.innerHTML = '<i class="fas fa-play"></i> Начать игру';
        startButton.classList.remove('stop');

        clearAllTimers();

        resetGameState();
    }

    function clearAllTimers() {
        clearTimeout(timer);
        clearTimeout(gameTimeout);
    }

    function startClickTest() {
        clickTestBtn.textContent = 'ЖДИ СИГНАЛА...';
        clickTestBtn.classList.remove('ready');
        clickResult.style.display = 'none';

        const delay = Math.random() * 2000 + 1000;
        
        timer = setTimeout(() => {
            if (gameStarted) {
                clickTestBtn.textContent = 'ЖМИ!';
                clickTestBtn.classList.add('ready');
                startTime = Date.now();

                gameTimeout = setTimeout(() => {
                    if (gameStarted) {
                        showGameResult('ВРЕМЯ ВЫШЛО!', clickResult);
                        stopGame();
                    }
                }, 3000);
            }
        }, delay);
    }

    function handleClickTest() {
        if (!gameStarted) return;

        if (!clickTestBtn.classList.contains('ready')) {
            showGameResult('Слишком рано! Дождитесь зелёного цвета.', clickResult);
            setTimeout(() => stopGame(), 1500);
            return;
        }

        const reactionTime = Date.now() - startTime;
        showGameResult(`Ваша реакция: ${reactionTime} мс`, clickResult);
        saveReactionTime(reactionTime);
        setTimeout(() => stopGame(), 1500);
    }

    function startSequenceTest() {
        currentSequence = generateSequence();
        currentNumber = 1;
        sequenceGrid.innerHTML = '';
        sequenceResult.style.display = 'none';

        currentSequence.forEach(num => {
            const numberBox = document.createElement('div');
            numberBox.className = 'number-box';
            numberBox.textContent = num;
            numberBox.dataset.number = num;
            sequenceGrid.appendChild(numberBox);
        });
        
        startTime = Date.now();

        gameTimeout = setTimeout(() => {
            if (gameStarted) {
                showGameResult('ВРЕМЯ ВЫШЛО!', sequenceResult);
                stopGame();
            }
        }, 15000);
    }

    function handleSequenceClick(numberBox) {
        if (!gameStarted) return;

        const number = parseInt(numberBox.dataset.number);
        
        if (number === currentNumber) {
            numberBox.classList.add('correct');
            currentNumber++;
            
            if (currentNumber > 9) {
                clearAllTimers();
                const totalTime = Date.now() - startTime;
                showGameResult(`Время: ${totalTime} мс`, sequenceResult);
                saveReactionTime(totalTime);
                setTimeout(() => stopGame(), 1500);
            }
        } else {
            numberBox.classList.add('wrong');
            showGameResult('ОШИБКА! Начинайте заново.', sequenceResult);
            setTimeout(() => stopGame(), 1500);
        }
    }

    function showGameResult(message, element) {
        element.textContent = message;
        element.style.display = 'block';

        element.style.transform = 'scale(1.1)';
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 200);
    }

    function saveReactionTime(time) {
        stats.attempts++;
        stats.totalTime += time;
        stats.averageTime = Math.round(stats.totalTime / stats.attempts);
        
        if (stats.bestTime === 0 || time < stats.bestTime) {
            stats.bestTime = time;
        }
        
        stats.results.push(time);
        if (stats.results.length > 10) {
            stats.results.shift();
        }
        
        updateStats();
        updateLeaderboard();
        saveStats();
    }

    function updateStats() {
        attemptsCount.textContent = stats.attempts;
        avgTime.textContent = stats.averageTime > 0 ? `${stats.averageTime} мс` : '0 мс';
        bestTime.textContent = stats.bestTime > 0 ? `${stats.bestTime} мс` : '0 мс';
    }

    function updateLeaderboard() {
        const bestResults = [...stats.results].sort((a, b) => a - b).slice(0, 3);
        const leaderboardItems = leaderboard.querySelectorAll('.leaderboard-item');
        
        leaderboardItems.forEach((item, index) => {
            if (bestResults[index]) {
                item.textContent = `${index + 1}. ${bestResults[index]} мс`;
            } else {
                item.textContent = `${index + 1}. ---`;
            }
        });
    }

    function resetGameState() {
        clearAllTimers();
        
        if (clickTestBtn) {
            clickTestBtn.classList.remove('ready');
            clickTestBtn.textContent = 'ЖДИ СИГНАЛА...';
        }
        
        if (sequenceGrid) {
            sequenceGrid.innerHTML = '';
        }
        
        const results = document.querySelectorAll('.result-display');
        results.forEach(result => {
            result.style.display = 'none';
        });

        currentNumber = 1;
    }

    function resetStats() {
        if (!checkIfReactionActive()) return;

        if (gameStarted) {
            stopGame();
        }

        stats = {
            attempts: 0,
            totalTime: 0,
            bestTime: 0,
            averageTime: 0,
            results: []
        };
        
        updateStats();
        updateLeaderboard();
        saveStats();
        resetGameState();
    }

    function generateSequence() {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
        return numbers;
    }

    startButton.addEventListener('click', toggleGame);
    resetButton.addEventListener('click', resetStats);

    if (clickTestBtn) {
        clickTestBtn.addEventListener('click', handleClickTest);
    }

    if (sequenceGrid) {
        sequenceGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('number-box')) {
                handleSequenceClick(e.target);
            }
        });
    }

    function init() {
        loadStats();
        resetGameState();
    }

    const reactionTab = document.getElementById('reaction-tab');
    if (reactionTab) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    if (reactionTab.classList.contains('active')) {
                        init();
                    }
                }
            });
        });

        observer.observe(reactionTab, { attributes: true });

        if (reactionTab.classList.contains('active')) {
            init();
        }
    }
});