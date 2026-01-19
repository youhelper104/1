document.addEventListener('DOMContentLoaded', function() {
    console.log('Загрузка переключения вкладок игр...');
    
    const tabButtons = document.querySelectorAll('.games-tabs .tab-btn');
    const tabContents = document.querySelectorAll('.games-tabs .tab-content');

    function switchTab(tabName) {
        console.log('Переключаем на вкладку:', tabName);

        tabButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        
        tabContents.forEach(content => {
            content.classList.remove('active');
        });

        const activeButton = document.querySelector(`.games-tabs .tab-btn[data-tab="${tabName}"]`);
        const activeContent = document.getElementById(`${tabName}-tab`);
        
        if (activeButton && activeContent) {
            activeButton.classList.add('active');
            activeContent.classList.add('active');

            setTimeout(() => {
                if (tabName === 'tetris' && typeof window.initTetris === 'function') {
                    console.log('Инициализируем тетрис...');
                    window.initTetris();
                } else if (tabName === 'memory' && typeof window.initMemoryGame === 'function') {
                    console.log('Инициализируем поиск пар...');
                    window.initMemoryGame();
                } else if (tabName === 'find-differences' && typeof window.initOddGame === 'function') {
                    console.log('Инициализируем "Найди лишнее"...');
                    window.initOddGame();
                }
            }, 100);
        } else {
            console.warn('Вкладка не найдена:', tabName);
        }
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            console.log('Клик по вкладке:', tabName);
            if (tabName) {
                switchTab(tabName);
            }
        });
    });

    const activeTab = document.querySelector('.games-tabs .tab-btn.active');
    if (activeTab) {
        const activeTabName = activeTab.getAttribute('data-tab');
        console.log('Активная вкладка при загрузке:', activeTabName);
        
        setTimeout(() => {
            if (activeTabName === 'tetris' && typeof window.initTetris === 'function') {
                console.log('Первоначальная инициализация тетриса...');
                window.initTetris();
            } else if (activeTabName === 'memory' && typeof window.initMemoryGame === 'function') {
                console.log('Первоначальная инициализация поиска пар...');
                window.initMemoryGame();
            } else if (activeTabName === 'find-differences' && typeof window.initOddGame === 'function') {
                console.log('Первоначальная инициализация "Найди лишнее"...');
                window.initOddGame();
            }
        }, 500);
    }
    
    console.log('Инициализация переключения вкладок завершена');
});