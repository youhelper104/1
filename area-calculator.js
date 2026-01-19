document.addEventListener('DOMContentLoaded', function() {
    const shapeButtons = document.querySelectorAll('.shape-btn');
    const inputGroups = document.querySelectorAll('.input-group');
    const calculateButton = document.getElementById('calculate-area');
    const areaResult = document.getElementById('area-result');
    const inputs = document.querySelectorAll('.area-calculator input[type="text"]');

    let areaHistory = [];

    function checkIfAreaCalculatorActive() {
        const areaTab = document.getElementById('area-tab');
        return areaTab && areaTab.classList.contains('active');
    }

    const formulas = {
        square: 'S = a²',
        rectangle: 'S = a × b',
        triangle: 'S = (a × h) ÷ 2',
        circle: 'S = π × r²'
    };

    const shapeNames = {
        square: 'Квадрат',
        rectangle: 'Прямоугольник',
        triangle: 'Треугольник',
        circle: 'Круг'
    };

    const formulaDescriptions = {
        square: 'Площадь квадрата равна квадрату длины его стороны.',
        rectangle: 'Площадь прямоугольника равна произведению длины на ширину.',
        triangle: 'Площадь треугольника равна половине произведения основания на высоту.',
        circle: 'Площадь круга равна числу π, умноженному на квадрат радиуса.'
    };

    let currentShape = 'square';

    function addToAreaHistory(shape, inputs, result) {
        areaHistory.unshift({
            shape: shape,
            inputs: {...inputs},
            result: result,
            timestamp: new Date().toLocaleTimeString()
        });
        
        if (areaHistory.length > 8) {
            areaHistory.pop();
        }
        
        updateAreaHistoryDisplay();
    }

    function updateAreaHistoryDisplay() {
        const historyList = document.getElementById('area-history');
        if (!historyList) return;
        
        historyList.innerHTML = '';
        
        if (areaHistory.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'history-item';
            emptyMessage.textContent = 'История вычислений пуста';
            emptyMessage.style.opacity = '0.6';
            emptyMessage.style.textAlign = 'center';
            historyList.appendChild(emptyMessage);
            return;
        }
        
        areaHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            let description = '';
            let details = '';
            
            switch(item.shape) {
                case 'square':
                    description = `${shapeNames[item.shape]}`;
                    details = `Сторона: ${item.inputs.side} см`;
                    break;
                case 'rectangle':
                    description = `${shapeNames[item.shape]}`;
                    details = `${item.inputs.length} × ${item.inputs.width} см`;
                    break;
                case 'triangle':
                    description = `${shapeNames[item.shape]}`;
                    details = `Основание: ${item.inputs.base} см, Высота: ${item.inputs.height} см`;
                    break;
                case 'circle':
                    description = `${shapeNames[item.shape]}`;
                    details = `Радиус: ${item.inputs.radius} см`;
                    break;
            }
            
            historyItem.innerHTML = `
                <div style="font-weight: 600; margin-bottom: 0.3rem; color: var(--accent-color);">${description}</div>
                <div style="font-size: 0.9rem; margin-bottom: 0.3rem; opacity: 0.8;">${details}</div>
                <div style="color: var(--accent-color); font-size: 1.1rem; font-weight: 700; margin-bottom: 0.2rem;">${item.result} см²</div>
                <div style="font-size: 0.7rem; opacity: 0.6;">${item.timestamp}</div>
            `;
            historyList.appendChild(historyItem);
        });
    }

    function clearAreaHistory() {
        areaHistory = [];
        updateAreaHistoryDisplay();
    }

    function updateSidebarInfo() {
        const formulaInfo = document.getElementById('formula-description');
        if (formulaInfo) {
            formulaInfo.textContent = formulaDescriptions[currentShape];
        }
    }

    shapeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const shape = this.dataset.shape;
            
            shapeButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            inputGroups.forEach(group => group.classList.remove('active'));
            document.querySelector(`.${shape}-inputs`).classList.add('active');
            
            updateSidebarInfo();
            
            areaResult.textContent = '0';
            
            currentShape = shape;
        });
    });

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
                calculateArea();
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

    const areaCalculators = {
        square: function() {
            const sideValue = document.getElementById('square-side').value;
            if (!sideValue) return null;
            
            const side = parseFloat(sideValue);
            if (!isNaN(side) && side > 0) {
                return {
                    area: side * side,
                    inputs: { side: side }
                };
            }
            return null;
        },
        
        rectangle: function() {
            const lengthValue = document.getElementById('rectangle-length').value;
            const widthValue = document.getElementById('rectangle-width').value;
            if (!lengthValue || !widthValue) return null;
            
            const length = parseFloat(lengthValue);
            const width = parseFloat(widthValue);
            if (!isNaN(length) && !isNaN(width) && length > 0 && width > 0) {
                return {
                    area: length * width,
                    inputs: { length: length, width: width }
                };
            }
            return null;
        },
        
        triangle: function() {
            const baseValue = document.getElementById('triangle-base').value;
            const heightValue = document.getElementById('triangle-height').value;
            if (!baseValue || !heightValue) return null;
            
            const base = parseFloat(baseValue);
            const height = parseFloat(heightValue);
            if (!isNaN(base) && !isNaN(height) && base > 0 && height > 0) {
                return {
                    area: (base * height) / 2,
                    inputs: { base: base, height: height }
                };
            }
            return null;
        },
        
        circle: function() {
            const radiusValue = document.getElementById('circle-radius').value;
            if (!radiusValue) return null;
            
            const radius = parseFloat(radiusValue);
            if (!isNaN(radius) && radius > 0) {
                return {
                    area: Math.PI * radius * radius,
                    inputs: { radius: radius }
                };
            }
            return null;
        }
    };

    function calculateArea() {
        if (!checkIfAreaCalculatorActive()) return;
        
        const result = areaCalculators[currentShape]();
        
        if (result !== null) {
            const roundedArea = Math.round(result.area * 100) / 100;
            areaResult.textContent = roundedArea;
            
            areaResult.style.transform = 'scale(1.1)';
            setTimeout(() => {
                areaResult.style.transform = 'scale(1)';
            }, 200);

            addToAreaHistory(currentShape, result.inputs, roundedArea);
        } else {
            areaResult.textContent = '0';
            showError('Пожалуйста, введите корректные положительные числа для всех полей.');
        }
    }

    function showError(message) {
        let errorElement = document.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            document.querySelector('.area-calculator').appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 3000);
    }

    calculateButton.addEventListener('click', calculateArea);

    shapeButtons.forEach(button => {
        button.addEventListener('click', function() {
            inputs.forEach(input => {
                input.value = '';
            });
            areaResult.textContent = '0';
        });
    });

    shapeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const shape = this.dataset.shape;
            const firstInput = document.querySelector(`.${shape}-inputs input`);
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        });
    });

    document.getElementById('clear-area-history')?.addEventListener('click', clearAreaHistory);

    updateSidebarInfo();
    updateAreaHistoryDisplay();
});