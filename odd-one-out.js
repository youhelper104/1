console.log('Загрузка игры "Найди лишнее"...');

const oddCategories = {
    fruits: {
        name: "Фрукты и овощи",
        items: [
            { type: "fruit", icon: "fas fa-apple-alt", text: "Яблоко" },
            { type: "fruit", icon: "fas fa-lemon", text: "Лимон" },
            { type: "fruit", icon: "fas fa-orange", text: "Апельсин" },
            { type: "fruit", icon: "fas fa-pear", text: "Груша" },
            { type: "vegetable", icon: "fas fa-carrot", text: "Морковь" },
            { type: "vegetable", icon: "fas fa-pepper-hot", text: "Перец" },
            { type: "vegetable", icon: "fas fa-leaf", text: "Капуста" }
        ]
    },
    animals: {
        name: "Животные",
        items: [
            { type: "mammal", icon: "fas fa-cat", text: "Кот" },
            { type: "mammal", icon: "fas fa-dog", text: "Собака" },
            { type: "mammal", icon: "fas fa-horse", text: "Лошадь" },
            { type: "bird", icon: "fas fa-dove", text: "Птица" },
            { type: "fish", icon: "fas fa-fish", text: "Рыба" },
            { type: "insect", icon: "fas fa-spider", text: "Паук" }
        ]
    },
    shapes: {
        name: "Геометрические фигуры",
        items: [
            { type: "round", icon: "fas fa-circle", text: "Круг" },
            { type: "round", icon: "fas fa-egg", text: "Овал" },
            { type: "angular", icon: "fas fa-square", text: "Квадрат" },
            { type: "angular", icon: "fas fa-play", text: "Треугольник" },
            { type: "angular", icon: "fas fa-rectangle-landscape", text: "Прямоугольник" }
        ]
    },
    numbers: {
        name: "Числа",
        items: [
            { type: "even", icon: "fas fa-2", text: "2" },
            { type: "even", icon: "fas fa-4", text: "4" },
            { type: "even", icon: "fas fa-6", text: "6" },
            { type: "even", icon: "fas fa-8", text: "8" },
            { type: "odd", icon: "fas fa-1", text: "1" },
            { type: "odd", icon: "fas fa-3", text: "3" },
            { type: "odd", icon: "fas fa-5", text: "5" },
            { type: "odd", icon: "fas fa-7", text: "7" }
        ]
    },
    transport: {
        name: "Транспорт",
        items: [
            { type: "ground", icon: "fas fa-car", text: "Машина" },
            { type: "ground", icon: "fas fa-bus", text: "Автобус" },
            { type: "ground", icon: "fas fa-bicycle", text: "Велосипед" },
            { type: "air", icon: "fas fa-plane", text: "Самолет" },
            { type: "water", icon: "fas fa-ship", text: "Корабль" }
        ]
    }
};

let oddState = {
    score: 0,
    correctAnswers: 0,
    currentCategory: null,
    currentItems: [],
    oddItemIndex: -1,
    isPlaying: false,
    canSelect: false
};

function initOddGame() {
    console.log('Инициализация игры "Найди лишнее"...');
    
    resetOddGame();
    setupOddEventListeners();
    
    console.log('Игра "Найди лишнее" инициализирована!');
}

function setupOddEventListeners() {
    console.log('Настройка обработчиков для игры "Найди лишнее"');
    
    const startButton = document.getElementById('start-odd');
    const resetButton = document.getElementById('reset-odd');

    if (startButton) {
        console.log('Кнопка "Начать игру" найдена');
        startButton.onclick = startOddGame;
    } else {
        console.error('Кнопка "Начать игру" не найдена!');
    }
    
    if (resetButton) {
        resetButton.onclick = resetOddGame;
    }
}

function resetOddGame() {
    console.log('Сброс игры "Найди лишнее"');
    
    oddState = {
        score: 0,
        correctAnswers: 0,
        currentCategory: null,
        currentItems: [],
        oddItemIndex: -1,
        isPlaying: false,
        canSelect: false
    };
    
    updateOddDisplay();
    
    const startButton = document.getElementById('start-odd');
    const feedback = document.getElementById('odd-feedback');
    
    if (startButton) startButton.disabled = false;
    if (feedback) {
        feedback.className = 'feedback';
        feedback.style.display = 'none';
    }
 
    const elementsContainer = document.getElementById('odd-elements');
    if (elementsContainer) {
        elementsContainer.innerHTML = '';
        elementsContainer.classList.add('compact-mode'); 
    }

    const questionElement = document.getElementById('odd-question');
    if (questionElement) {
        questionElement.textContent = 'Нажмите "Начать игру"';
    }
}

function startOddGame() {
    console.log('Начало игры "Найди лишнее"');
    
    oddState.isPlaying = true;
    oddState.canSelect = true;
    
    const startButton = document.getElementById('start-odd');
    if (startButton) startButton.disabled = true;
    

    const elementsContainer = document.getElementById('odd-elements');
    if (elementsContainer) {
        elementsContainer.classList.remove('compact-mode');
    }
    
    const questionElement = document.getElementById('odd-question');
    if (questionElement) {
        questionElement.textContent = 'Найди лишний элемент';
    }
    
    generateOddQuestion();
}
function generateOddQuestion() {
    console.log('Генерация нового вопроса');

    const categoryKeys = Object.keys(oddCategories);
    const randomCategoryKey = categoryKeys[Math.floor(Math.random() * categoryKeys.length)];
    oddState.currentCategory = oddCategories[randomCategoryKey];

    const types = [...new Set(oddState.currentCategory.items.map(item => item.type))];

    const mainType = types[Math.floor(Math.random() * types.length)];

    const oddTypes = types.filter(type => type !== mainType);
    const oddType = oddTypes[Math.floor(Math.random() * oddTypes.length)];

    const mainItems = oddState.currentCategory.items.filter(item => item.type === mainType);
    const oddItems = oddState.currentCategory.items.filter(item => item.type === oddType);
 
    if (mainItems.length < 3 || oddItems.length < 1) {
        console.warn('Недостаточно элементов в категории, выбираем другую');
        generateOddQuestion();
        return;
    }

    const selectedMainItems = shuffleArray([...mainItems]).slice(0, 3);
    const selectedOddItem = oddItems[Math.floor(Math.random() * oddItems.length)];

    oddState.currentItems = [...selectedMainItems, selectedOddItem];

    const uniqueItems = [];
    const usedTexts = new Set();
    
    for (const item of oddState.currentItems) {
        if (!usedTexts.has(item.text)) {
            uniqueItems.push(item);
            usedTexts.add(item.text);
        }
    }

    oddState.currentItems = shuffleArray(uniqueItems);

    oddState.oddItemIndex = oddState.currentItems.findIndex(item => item.type === oddType);
    
    console.log('Лишний элемент:', oddState.oddItemIndex, oddState.currentItems[oddState.oddItemIndex]);

    updateOddQuestion();
}

function updateOddQuestion() {
    const elementsContainer = document.getElementById('odd-elements');
    
    if (elementsContainer) {
        elementsContainer.innerHTML = '';

        oddState.currentItems.forEach((item, index) => {
            const elementDiv = document.createElement('div');
            elementDiv.className = 'odd-element';

            elementDiv.innerHTML = `<i class="${item.icon}"></i><span class="element-text">${item.text}</span>`;
            
            elementDiv.addEventListener('click', () => handleOddSelection(index));
            
            elementsContainer.appendChild(elementDiv);
        });
    }

    const feedback = document.getElementById('odd-feedback');
    if (feedback) {
        feedback.className = 'feedback';
        feedback.style.display = 'none';
    }
    
    oddState.canSelect = true;
}

function handleOddSelection(selectedIndex) {
    if (!oddState.canSelect || !oddState.isPlaying) return;
    
    console.log('Выбран элемент:', selectedIndex);
    
    oddState.canSelect = false;
    const elements = document.querySelectorAll('.odd-element');
    const feedback = document.getElementById('odd-feedback');
    const feedbackText = document.getElementById('feedback-text');
    
    if (selectedIndex === oddState.oddItemIndex) {
        elements[selectedIndex].classList.add('correct');
        
        if (feedback && feedbackText) {
            feedback.className = 'feedback correct';
            feedbackText.textContent = 'Правильно! Молодец!';
            feedback.style.display = 'block';
        }
        
        oddState.score += 10;
        oddState.correctAnswers++;
        
    } else {
        elements[selectedIndex].classList.add('wrong');
        elements[oddState.oddItemIndex].classList.add('correct');
        
        if (feedback && feedbackText) {
            feedback.className = 'feedback wrong';
            feedbackText.textContent = `Неправильно! Лишний элемент: ${oddState.currentItems[oddState.oddItemIndex].text}`;
            feedback.style.display = 'block';
        }
    }
    
    updateOddDisplay();
    
    setTimeout(() => {
        if (oddState.isPlaying) {
            generateOddQuestion();
        }
    }, 1500);
}

function updateOddDisplay() {
    const scoreElement = document.getElementById('odd-score');
    const correctElement = document.getElementById('odd-correct');
    
    if (scoreElement) scoreElement.textContent = oddState.score;
    if (correctElement) correctElement.textContent = oddState.correctAnswers;
}

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

window.initOddGame = initOddGame;

console.log('Игра "Найди лишнее" загружена, функция initOddGame доступна');