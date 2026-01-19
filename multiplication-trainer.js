document.addEventListener('DOMContentLoaded', function() {

    const correctCount = document.getElementById('correct-count');
    const wrongCount = document.getElementById('wrong-count');
    const totalCount = document.getElementById('total-count');
    const currentLevel = document.getElementById('current-level');
    const exampleText = document.getElementById('example-text');
    const answerInput = document.getElementById('answer-input');
    const newExampleButton = document.getElementById('new-example');
    const resetStatsButton = document.getElementById('reset-stats');
    const resultFeedback = document.getElementById('result-feedback');
    const levelButtons = document.querySelectorAll('.level-btn');

    let stats = {
        correct: 0,
        wrong: 0,
        total: 0
    };

    let currentExample = {
        a: 0,
        b: 0,
        answer: 0
    };

    let currentLevelRange = '1-10';

    function checkIfMultiplicationActive() {
        const multiplicationTab = document.getElementById('multiplication-tab');
        return multiplicationTab && multiplicationTab.classList.contains('active');
    }

    function getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function getLevelRange(level) {
        switch(level) {
            case '1-10': return { min: 1, max: 10 };
            case '1-12': return { min: 1, max: 12 };
            case '6-15': return { min: 6, max: 15 };
            case '10-20': return { min: 10, max: 20 };
            default: return { min: 1, max: 10 };
        }
    }

    function generateNewExample() {
        if (!checkIfMultiplicationActive()) return;

        const range = getLevelRange(currentLevelRange);
        currentExample.a = getRandomNumber(range.min, range.max);
        currentExample.b = getRandomNumber(range.min, range.max);
        currentExample.answer = currentExample.a * currentExample.b;

        exampleText.textContent = `${currentExample.a} × ${currentExample.b} = ?`;
        answerInput.value = '';
        answerInput.focus();

        resultFeedback.style.display = 'none';
    }

    function checkAnswer() {
        if (!checkIfMultiplicationActive()) return;

        const userAnswer = parseInt(answerInput.value);
        
        if (isNaN(userAnswer)) {
            showFeedback('Пожалуйста, введите число!', false);
            return;
        }

        stats.total++;
        
        if (userAnswer === currentExample.answer) {
            stats.correct++;
            showFeedback('Правильно! 👍', true, '');
        } else {
            stats.wrong++;
            showFeedback('Неправильно! 👎', false, `Правильный ответ: ${currentExample.answer}`);
        }

        updateStats();

        setTimeout(generateNewExample, 2000);
    }

    function showFeedback(message, isCorrect, correctAnswer = '') {
        resultFeedback.style.display = 'block';
        const feedbackText = resultFeedback.querySelector('.feedback-text');
        const correctAnswerElem = resultFeedback.querySelector('.correct-answer');
        
        feedbackText.textContent = message;
        feedbackText.className = `feedback-text ${isCorrect ? 'correct' : 'wrong'}`;
        
        if (correctAnswer) {
            correctAnswerElem.textContent = correctAnswer;
            correctAnswerElem.style.display = 'block';
        } else {
            correctAnswerElem.style.display = 'none';
        }
    }

    function updateStats() {
        correctCount.textContent = stats.correct;
        wrongCount.textContent = stats.wrong;
        totalCount.textContent = stats.total;
        currentLevel.textContent = currentLevelRange;
    }

    function resetStats() {
        if (!checkIfMultiplicationActive()) return;

        stats = { correct: 0, wrong: 0, total: 0 };
        updateStats();
        generateNewExample();
    }

    function changeLevel(level) {
        if (!checkIfMultiplicationActive()) return;

        levelButtons.forEach(btn => btn.classList.remove('active'));
        currentLevelRange = level;
        currentLevel.textContent = currentLevelRange;
        
        generateNewExample();
    }

    answerInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });

    newExampleButton.addEventListener('click', generateNewExample);
    
    resetStatsButton.addEventListener('click', resetStats);

    levelButtons.forEach(button => {
        button.addEventListener('click', function() {
            changeLevel(this.dataset.level);
            this.classList.add('active');
        });
    });

    answerInput.addEventListener('input', function() {
        this.value = this.value.replace(/[^\d]/g, '');
    });

    function init() {
        levelButtons[0].classList.add('active');
        generateNewExample();
        updateStats();
    }

    const multiplicationTab = document.getElementById('multiplication-tab');
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                if (multiplicationTab.classList.contains('active')) {
                    init();
                }
            }
        });
    });

    observer.observe(multiplicationTab, { attributes: true });

    if (multiplicationTab.classList.contains('active')) {
        init();
    }
});