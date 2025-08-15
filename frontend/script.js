const display = document.getElementById('display');
const buttons = document.querySelectorAll('.buttons button');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

const apiUrl = 'http://localhost:3000';

let currentInput = '';
let operator = '';
let previousInput = '';

// Handle button clicks
buttons.forEach(button => {
    button.addEventListener('click', () => {
        const value = button.textContent;

        if (value === 'AC') {
            currentInput = '';
            operator = '';
            previousInput = '';
            display.textContent = '0';
        } else if (value === '=') {
            if (operator && previousInput !== '') {
                let result = calculate(previousInput, currentInput, operator);
                display.textContent = result;

                // Save to backend
                fetch(`${apiUrl}/calculate`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ expression: `${previousInput} ${operator} ${currentInput}`, result })
                }).then(() => loadHistory());

                operator = '';
                previousInput = '';
                currentInput = result.toString();
            }
        } else if (['+', '-', '×', '÷', '%'].includes(value)) {
            if (currentInput === '') return;
            operator = value;
            previousInput = currentInput;
            currentInput = '';
        } else {
            currentInput += value;
            display.textContent = currentInput;
        }
    });
});

// Calculation logic
function calculate(a, b, op) {
    a = parseFloat(a);
    b = parseFloat(b);
    switch(op) {
        case '+': return a + b;
        case '-': return a - b;
        case '×': return a * b;
        case '÷': return b === 0 ? 'Error' : a / b;
        case '%': return a % b;
        default: return b;
    }
}

// Load history
function loadHistory() {
    if (!historyList) return;
    fetch(`${apiUrl}/history`)
    .then(res => res.json())
    .then(data => {
        historyList.innerHTML = '';
        data.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.expression} = ${item.result}`;
            historyList.appendChild(li);
        });
    });
}

// Clear history
clearHistoryBtn.addEventListener('click', () => {
    fetch(`${apiUrl}/clear`, { method: 'POST' }).then(() => loadHistory());
});

// Initial load
loadHistory();
