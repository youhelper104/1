document.addEventListener('DOMContentLoaded', function() {
    const display = document.getElementById('display');
    if (!display) return;

    const previousOperationElement = document.querySelector('.previous-operation');
    
    let currentInput = '0';
    let previousInput = '';
    let operation = null;
    let shouldResetDisplay = false;
    
    let calculationHistory = [];

    function checkIfCalculatorActive() {
        const basicTab = document.getElementById('basic-tab');
        return basicTab && basicTab.classList.contains('active');
    }

    function updateDisplay() {
        display.textContent = currentInput;
        if (operation) {
            previousOperationElement.textContent = `${previousInput} ${getOperationSymbol(operation)}`;
        } else {
            previousOperationElement.textContent = '';
        }
    }

    function getOperationSymbol(op) {
        const symbols = {
            'add': '+',
            'subtract': '−',
            'multiply': '×',
            'divide': '/'
        };
        return symbols[op] || op;
    }

    function inputNumber(number) {
        if (currentInput === '0' || shouldResetDisplay) {
            currentInput = number;
            shouldResetDisplay = false;
        } else {
            currentInput += number;
        }
    }

    function inputDecimal() {
        if (shouldResetDisplay) {
            currentInput = '0.';
            shouldResetDisplay = false;
            return;
        }
        
        if (!currentInput.includes('.')) {
            currentInput += '.';
        }
    }

    function handleOperation(nextOperation) {
        const inputValue = parseFloat(currentInput);
        
        if (operation && !shouldResetDisplay) {
            calculateResult();
        }
        
        previousInput = currentInput;
        operation = nextOperation;
        shouldResetDisplay = true;
    }

    function calculateResult() {
        if (!operation || shouldResetDisplay) return;
        
        const prevValue = parseFloat(previousInput);
        const currentValue = parseFloat(currentInput);
        let result = 0;
        
        switch (operation) {
            case 'add':
                result = prevValue + currentValue;
                break;
            case 'subtract':
                result = prevValue - currentValue;
                break;
            case 'multiply':
                result = prevValue * currentValue;
                break;
            case 'divide':
                if (currentValue === 0) {
                    showError('Нельзя делить на ноль!');
                    clearCalculator();
                    return;
                }
                result = prevValue / currentValue;
                break;
            default:
                return;
        }
        
        result = Math.round(result * 100000000) / 100000000;

        const expression = `${previousInput} ${getOperationSymbol(operation)} ${currentInput}`;
        addToHistory(expression, result.toString());
        
        currentInput = result.toString();
        operation = null;
        previousInput = '';
        shouldResetDisplay = true;
    }

    function clearCalculator() {
        currentInput = '0';
        previousInput = '';
        operation = null;
        shouldResetDisplay = false;
    }

    function clearEntry() {
        currentInput = '0';
    }

    function backspace() {
        if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
    }

    function addToHistory(expression, result) {
        calculationHistory.unshift({
            expression: expression,
            result: result,
            timestamp: new Date().toLocaleTimeString()
        });

        if (calculationHistory.length > 10) {
            calculationHistory.pop();
        }
        
        updateHistoryDisplay();
    }

    function updateHistoryDisplay() {
        const historyList = document.getElementById('calc-history');
        if (!historyList) return;
        
        historyList.innerHTML = '';
        
        if (calculationHistory.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'history-item';
            emptyMessage.textContent = 'История вычислений пуста';
            emptyMessage.style.opacity = '0.6';
            emptyMessage.style.textAlign = 'center';
            historyList.appendChild(emptyMessage);
            return;
        }
        
        calculationHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div style="font-weight: 600; margin-bottom: 0.3rem;">${item.expression}</div>
                <div style="color: var(--accent-color); font-size: 1.1rem; font-weight: 700;">= ${item.result}</div>
                <div style="font-size: 0.7rem; opacity: 0.6; margin-top: 0.2rem;">${item.timestamp}</div>
            `;
            historyList.appendChild(historyItem);
        });
    }

    function clearHistory() {
        calculationHistory = [];
        updateHistoryDisplay();
    }

    function showError(message) {
        let errorElement = document.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            document.querySelector('.calculator').appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 3000);
    }

    document.querySelectorAll('.calc-btn').forEach(button => {
        button.addEventListener('click', function() {
            if (!checkIfCalculatorActive()) return;
            
            const action = this.dataset.action;
            const number = this.dataset.number;

            if (number) {
                if (number === '.') {
                    inputDecimal();
                } else {
                    inputNumber(number);
                }
                updateDisplay();
                return;
            }

            switch (action) {
                case 'clear':
                    clearCalculator();
                    break;
                case 'clear-entry':
                    clearEntry();
                    break;
                case 'backspace':
                    backspace();
                    break;
                case 'add':
                case 'subtract':
                case 'multiply':
                case 'divide':
                    handleOperation(action);
                    break;
                case 'calculate':
                    calculateResult();
                    break;
            }
            
            updateDisplay();
        });
    });

    document.addEventListener('keydown', function(event) {
        if (!checkIfCalculatorActive()) return;
        
        const key = event.key;
        
        if (/[0-9]/.test(key)) {
            event.preventDefault();
            inputNumber(key);
            updateDisplay();
        } else if (key === '.') {
            event.preventDefault();
            inputDecimal();
            updateDisplay();
        } else if (key === '+') {
            event.preventDefault();
            handleOperation('add');
            updateDisplay();
        } else if (key === '-') {
            event.preventDefault();
            handleOperation('subtract');
            updateDisplay();
        } else if (key === '*') {
            event.preventDefault();
            handleOperation('multiply');
            updateDisplay();
        } else if (key === '/') {
            event.preventDefault();
            handleOperation('divide');
            updateDisplay();
        } else if (key === 'Enter' || key === '=') {
            event.preventDefault();
            calculateResult();
            updateDisplay();
        } else if (key === 'Escape' || key === 'Delete') {
            event.preventDefault();
            clearCalculator();
            updateDisplay();
        } else if (key === 'Backspace') {
            event.preventDefault();
            backspace();
            updateDisplay();
        }
    });

    document.getElementById('clear-history')?.addEventListener('click', clearHistory);

    updateDisplay();
    updateHistoryDisplay();
});