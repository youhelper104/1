document.addEventListener('DOMContentLoaded', function() {
    const typeButtons = document.querySelectorAll('.type-btn');
    const typeInputs = document.querySelectorAll('.type-inputs');
    const calculateButton = document.getElementById('calculate-percentage');
    const percentageResult = document.getElementById('percentage-result');
    const resultDetails = document.getElementById('result-details');
    const decimalResult = document.getElementById('decimal-result');
    const fractionResult = document.getElementById('fraction-result');
    const percentResult = document.getElementById('percent-result');
    const inputs = document.querySelectorAll('.percentage-calculator input[type="text"]');

    let percentageHistory = [];

    let currentType = 'percent-of';

    function checkIfPercentageCalculatorActive() {
        const percentageTab = document.getElementById('percentage-tab');
        return percentageTab && percentageTab.classList.contains('active');
    }

    typeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const type = this.dataset.type;

            typeButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            typeInputs.forEach(input => input.classList.remove('active'));
            document.querySelector(`.${type}-inputs`).classList.add('active');

            resetResults();
            
            currentType = type;

            updateTypeDescription();
        });
    });

    function updateTypeDescription() {
        const descriptionElement = document.getElementById('type-description');
        if (!descriptionElement) return;

        const descriptions = {
            'percent-of': 'Вычисляет процент от заданного числа. Например: 20% от 150 = 30.',
            'number-from-percent': 'Находит число, если известен его процент. Например: 30 это 20% от 150.',
            'percentage-change': 'Вычисляет процентное изменение между двумя значениями.',
            'fraction-convert': 'Конвертирует дробь в десятичное число и процент.'
        };

        descriptionElement.textContent = descriptions[currentType] || '';
    }

    inputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = this.value;

            value = value.replace(/[^\d.,]/g, '');

            value = value.replace(',', '.');

            const parts = value.split('.');
            if (parts.length > 2) {
                value = parts[0] + '.' + parts.slice(1).join('');
            }
            
            this.value = value;
        });

        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculatePercentage();
            }
        });

        input.addEventListener('focus', function() {
            this.style.background = 'var(--card-bg)';
            this.style.borderColor = 'var(--accent-color)';
        });

        input.addEventListener('blur', function() {
            this.style.background = 'var(--card-bg)';
            this.style.borderColor = 'var(--hover-effect)';
        });
    });

    const percentageCalculators = {
        percentOf: function() {
            const percent = parseFloat(document.getElementById('percent-value').value);
            const number = parseFloat(document.getElementById('base-number').value);
            
            if (!isNaN(percent) && !isNaN(number) && percent >= 0) {
                const result = (percent * number) / 100;
                return {
                    value: result,
                    explanation: `${percent}% от ${number} = ${result}`,
                    inputs: { percent: percent, number: number }
                };
            }
            return null;
        },

        numberFromPercent: function() {
            const partial = parseFloat(document.getElementById('partial-value').value);
            const percent = parseFloat(document.getElementById('total-percent').value);
            
            if (!isNaN(partial) && !isNaN(percent) && percent > 0) {
                const result = (partial * 100) / percent;
                return {
                    value: result,
                    explanation: `Если ${partial} это ${percent}%, то полное число = ${result}`,
                    inputs: { partial: partial, percent: percent }
                };
            }
            return null;
        },

        percentageChange: function() {
            const oldValue = parseFloat(document.getElementById('old-value').value);
            const newValue = parseFloat(document.getElementById('new-value').value);
            
            if (!isNaN(oldValue) && !isNaN(newValue) && oldValue !== 0) {
                const change = ((newValue - oldValue) / oldValue) * 100;
                const changeType = change >= 0 ? 'увеличение' : 'уменьшение';
                return {
                    value: Math.abs(change),
                    explanation: `Изменение от ${oldValue} до ${newValue} = ${Math.abs(change).toFixed(2)}% (${changeType})`,
                    inputs: { oldValue: oldValue, newValue: newValue, change: change }
                };
            }
            return null;
        },

        fractionConvert: function() {
            const numerator = parseFloat(document.getElementById('numerator').value);
            const denominator = parseFloat(document.getElementById('denominator').value);
            
            if (!isNaN(numerator) && !isNaN(denominator) && denominator !== 0) {
                const result = numerator / denominator;
                return {
                    value: result,
                    explanation: `${numerator}/${denominator} = ${result}`,
                    inputs: { numerator: numerator, denominator: denominator }
                };
            }
            return null;
        }
    };

    function calculatePercentage() {
        if (!checkIfPercentageCalculatorActive()) return;
        
        let calculationResult = null;
        
        switch (currentType) {
            case 'percent-of':
                calculationResult = percentageCalculators.percentOf();
                break;
            case 'number-from-percent':
                calculationResult = percentageCalculators.numberFromPercent();
                break;
            case 'percentage-change':
                calculationResult = percentageCalculators.percentageChange();
                break;
            case 'fraction-convert':
                calculationResult = percentageCalculators.fractionConvert();
                break;
        }
        
        if (calculationResult !== null) {
            const roundedValue = Math.round(calculationResult.value * 1000000) / 1000000;
            percentageResult.textContent = roundedValue;
            resultDetails.textContent = calculationResult.explanation;

            updateAdditionalFormats(roundedValue);

            addToPercentageHistory(currentType, calculationResult.inputs, roundedValue, calculationResult.explanation);

            percentageResult.style.transform = 'scale(1.1)';
            setTimeout(() => {
                percentageResult.style.transform = 'scale(1)';
            }, 200);
        } else {
            showError('Пожалуйста, введите корректные числа во все поля.');
        }
    }

    function updateAdditionalFormats(value) {
        decimalResult.textContent = value;
        
        const fraction = decimalToFraction(value);
        fractionResult.textContent = fraction;
        
        percentResult.textContent = (value * 100).toFixed(2) + '%';
    }

    function decimalToFraction(decimal) {
        if (decimal === 0) return '0/1';
        
        const tolerance = 1.0E-6;
        let numerator = 1;
        let denominator = 1;
        let fraction = numerator / denominator;
        
        while (Math.abs(fraction - decimal) > tolerance) {
            if (fraction < decimal) {
                numerator++;
            } else {
                denominator++;
                numerator = Math.round(decimal * denominator);
            }
            fraction = numerator / denominator;
        }

        const gcd = findGCD(numerator, denominator);
        numerator /= gcd;
        denominator /= gcd;
        
        return `${numerator}/${denominator}`;
    }

    function findGCD(a, b) {
        a = Math.round(Math.abs(a));
        b = Math.round(Math.abs(b));
        
        while (b !== 0) {
            const temp = b;
            b = a % b;
            a = temp;
        }
        return a;
    }

    function addToPercentageHistory(type, inputs, result, explanation) {
        percentageHistory.unshift({
            type: type,
            inputs: {...inputs},
            result: result,
            explanation: explanation,
            timestamp: new Date().toLocaleTimeString()
        });

        if (percentageHistory.length > 8) {
            percentageHistory.pop();
        }
        
        updatePercentageHistory();
    }

    function updatePercentageHistory() {
        const resultsList = document.getElementById('percentage-results');
        if (!resultsList) return;
        
        resultsList.innerHTML = '';
        
        if (percentageHistory.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'result-item';
            emptyMessage.textContent = 'Здесь появятся результаты вычислений';
            emptyMessage.style.opacity = '0.6';
            emptyMessage.style.textAlign = 'center';
            resultsList.appendChild(emptyMessage);
            return;
        }
        
        percentageHistory.forEach(item => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            
            let description = '';
            switch(item.type) {
                case 'percent-of':
                    description = `${item.inputs.percent}% от ${item.inputs.number}`;
                    break;
                case 'number-from-percent':
                    description = `Число из ${item.inputs.percent}% = ${item.inputs.partial}`;
                    break;
                case 'percentage-change':
                    description = `Изменение ${item.inputs.oldValue} → ${item.inputs.newValue}`;
                    break;
                case 'fraction-convert':
                    description = `${item.inputs.numerator}/${item.inputs.denominator}`;
                    break;
            }
            
            resultItem.innerHTML = `
                <div style="font-weight: 600; margin-bottom: 0.3rem;">${description}</div>
                <div style="color: var(--accent-color); font-size: 1.1rem; font-weight: 700;">= ${item.result}</div>
                <div style="font-size: 0.7rem; opacity: 0.8; margin-top: 0.2rem;">${item.explanation}</div>
                <div style="font-size: 0.7rem; opacity: 0.6; margin-top: 0.2rem;">${item.timestamp}</div>
            `;
            resultsList.appendChild(resultItem);
        });
    }

    function clearPercentageHistory() {
        percentageHistory = [];
        updatePercentageHistory();
    }

    function resetResults() {
        percentageResult.textContent = '0';
        resultDetails.textContent = '';
        decimalResult.textContent = '0';
        fractionResult.textContent = '0/1';
        percentResult.textContent = '0%';
    }

    function showError(message) {
        let errorElement = document.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            document.querySelector('.percentage-calculator').appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 3000);
    }

    calculateButton.addEventListener('click', calculatePercentage);

    typeButtons.forEach(button => {
        button.addEventListener('click', function() {
            inputs.forEach(input => {
                input.value = '';
            });
            resetResults();
        });
    });

    document.getElementById('clear-percentage-history')?.addEventListener('click', clearPercentageHistory);

    updateTypeDescription();
    updatePercentageHistory();
});