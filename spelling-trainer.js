document.addEventListener('DOMContentLoaded', function() {
    const correctCount = document.getElementById('spelling-correct');
    const wrongCount = document.getElementById('spelling-wrong');
    const totalCount = document.getElementById('spelling-total');
    const feedback = document.getElementById('spelling-feedback');
    
    const nextWordBtn = document.getElementById('next-spelling-word');
    const resetStatsBtn = document.getElementById('reset-spelling-stats');

    const wordDatabase = [
        { word: 'кровать', gap: 1, hint: 'Предмет мебели для сна' },
        { word: 'солнце', gap: 3, hint: 'Звезда, которая светит днём' },
        { word: 'дерево', gap: 2, hint: 'Растение с листьями и стволом' },
        { word: 'тетрадь', gap: 3, hint: 'Для записей и уроков' },
        { word: 'карандаш', gap: 5, hint: 'Пишет серым стержнем' },
        { word: 'учитель', gap: 2, hint: 'Преподает в школе' },
        { word: 'портфель', gap: 5, hint: 'Для учебников и тетрадей' },
        { word: 'математика', gap: 6, hint: 'Наука о числах' },
        { word: 'ручка', gap: 2, hint: 'Пишущий инструмент' },
        { word: 'линейка', gap: 3, hint: 'Для черчения прямых линий' },
        { word: 'ластик', gap: 2, hint: 'Стирает карандаш' },
        { word: 'пенал', gap: 2, hint: 'Коробка для ручек' },
        { word: 'учебник', gap: 4, hint: 'Книга для занятий' },
        { word: 'доска', gap: 2, hint: 'На ней пишет учитель' },
        { word: 'мелок', gap: 2, hint: 'Им пишут на доске' },
        { word: 'парта', gap: 3, hint: 'Школьный стол' },
        { word: 'стол', gap: 2, hint: 'Мебель для работы' },
        { word: 'стул', gap: 3, hint: 'Мебель для сидения' },
        { word: 'окно', gap: 2, hint: 'В стене для света' },
        { word: 'дверь', gap: 3, hint: 'Вход в комнату' },
        { word: 'человек', gap: 3, hint: 'Разумное существо' },
        { word: 'девочка', gap: 2, hint: 'Ребёнок женского пола' },
        { word: 'мальчик', gap: 4, hint: 'Ребёнок мужского пола' },
        { word: 'родители', gap: 5, hint: 'Мама и папа' },
        { word: 'бабушка', gap: 3, hint: 'Мамина или папина мама' },
        { word: 'дедушка', gap: 3, hint: 'Мамин или папин папа' },
        { word: 'сестра', gap: 4, hint: 'Дочь тех же родителей' },
        { word: 'брат', gap: 2, hint: 'Сын тех же родителей' },
        { word: 'друг', gap: 3, hint: 'Тот, с кем дружишь' },
        { word: 'школа', gap: 2, hint: 'Место, где учатся' }
    ];

    let stats = {
        correct: 0,
        wrong: 0,
        total: 0
    };

    let currentWordIndex = 0;
    let currentWordData = null;
    let gapInputs = [];

    function checkIfSpellingActive() {
        const spellingTab = document.getElementById('spelling-tab');
        return spellingTab && spellingTab.classList.contains('active');
    }

    function generateNewWord() {
        if (!checkIfSpellingActive()) return;

        currentWordIndex = Math.floor(Math.random() * wordDatabase.length);
        currentWordData = wordDatabase[currentWordIndex];
        setupMissingLettersExercise();

        feedback.style.display = 'none';
    }

    function setupMissingLettersExercise() {
        const word = currentWordData.word;
        const gapIndex = currentWordData.gap;
        const wordWithGaps = document.getElementById('word-with-gaps');

        wordWithGaps.innerHTML = '';
        gapInputs = [];

        for (let i = 0; i < word.length; i++) {
            if (i === gapIndex) {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'gap-input';
                input.maxLength = 1;
                input.dataset.index = i;

                input.addEventListener('input', function(e) {
                    handleGapInput(this, e);
                });
                
                input.addEventListener('focus', function() {
                    this.select();
                });
                
                wordWithGaps.appendChild(input);
                gapInputs.push(input);
            } else {
                const span = document.createElement('span');
                span.className = 'word-letter';
                span.textContent = word[i];
                wordWithGaps.appendChild(span);
            }
        }
        
        document.getElementById('word-hint').textContent = currentWordData.hint;
        
        if (gapInputs.length > 0) {
            gapInputs[0].focus();
        }
    }

    function handleGapInput(input, event) {
        input.value = input.value.replace(/[^а-яА-Яa-zA-Z]/g, '');

        if (input.value.length === 1) {
            checkMissingLetter();
        }
    }

    function checkMissingLetter() {
        if (!checkIfSpellingActive()) return;

        let userAnswer = '';

        if (gapInputs.length > 0) {
            userAnswer = gapInputs[0].value.toLowerCase();
        }
        
        const correctLetter = currentWordData.word[currentWordData.gap].toLowerCase();
        
        if (!userAnswer) {
            return;
        }

        stats.total++;
        
        if (userAnswer === correctLetter) {
            stats.correct++;
            showFeedback('Правильно! 👍', true, '');

            gapInputs.forEach(input => {
                input.classList.add('correct-gap');
            });

            setTimeout(() => {
                generateNewWord();
            }, 2000);
        } else {
            stats.wrong++;
            showFeedback('Неправильно! 👎', false, `Правильная буква: ${correctLetter}`);

            gapInputs.forEach(input => {
                input.classList.add('wrong-gap');
            });
        }
        
        updateStats();
    }

    function showFeedback(message, isCorrect, correctAnswer = '') {
        feedback.style.display = 'block';
        const feedbackText = feedback.querySelector('.feedback-text');
        const correctAnswerElem = feedback.querySelector('.correct-answer');
        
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
    }

    function resetStats() {
        if (!checkIfSpellingActive()) return;

        stats = { correct: 0, wrong: 0, total: 0 };
        updateStats();
        generateNewWord();
    }

    nextWordBtn.addEventListener('click', function() {
        generateNewWord();
    });

    resetStatsBtn.addEventListener('click', resetStats);

    function init() {
        generateNewWord();
        updateStats();
    }

    const spellingTab = document.getElementById('spelling-tab');
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                if (spellingTab.classList.contains('active')) {
                    init();
                }
            }
        });
    });

    if (spellingTab) {
        observer.observe(spellingTab, { attributes: true });
    }

    if (spellingTab && spellingTab.classList.contains('active')) {
        init();
    }
});