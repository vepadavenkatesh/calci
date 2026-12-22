const display = document.getElementById("display");
const expression = document.getElementById("expression");
const historyPanel = document.getElementById("history-panel");
const historyList = document.getElementById("history-list");
const emptyHistory = document.getElementById("empty-history");

let currentValue = "0";
let firstValue = null;
let operator = null;
let waitingForSecondValue = false;
let history = [];

function updateDisplay() {
  display.value = currentValue;
}

function enterNumber(number) {
  if (currentValue === "Error" || waitingForSecondValue) {
    currentValue = number;
    waitingForSecondValue = false;
  } else if (currentValue === "0") {
    currentValue = number;
  } else {
    currentValue += number;
  }
  updateDisplay();
}

function enterDecimal() {
  if (currentValue === "Error" || waitingForSecondValue) {
    currentValue = "0.";
    waitingForSecondValue = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  updateDisplay();
}

function chooseOperator(nextOperator) {
  const value = Number(currentValue);

  if (!Number.isFinite(value)) return;

  if (operator && !waitingForSecondValue) {
    calculate();
  } else {
    firstValue = value;
  }

  operator = nextOperator;
  waitingForSecondValue = true;
  expression.textContent = `${formatNumber(firstValue)} ${operatorSymbol(operator)}`;
}

// function calculate() {
//   if (operator === null || firstValue === null || waitingForSecondValue) return;

//   const secondValue = Number(currentValue);
//   let result;

//   switch (operator) {
//     case "+": result = firstValue + secondValue; break;
//     case "-": result = firstValue - secondValue; break;
//     case "*": result = firstValue * secondValue; break;
//     case "/":
//       if (secondValue === 0) {
//         currentValue = "Error";
//         expression.textContent = "Cannot divide by zero";
//         resetCalculation();
//         updateDisplay();
//         return;
//       }
//       result = firstValue / secondValue;
//       break;
//     default: return;
//   }

//   const calculation = `${formatNumber(firstValue)} ${operatorSymbol(operator)} ${formatNumber(secondValue)}`;
//   currentValue = String(Number(result.toPrecision(12)));
//   expression.textContent = `${calculation} =`;
//   addToHistory(calculation, currentValue);

//   firstValue = Number(currentValue);
//   operator = null;
//   waitingForSecondValue = true;
//   updateDisplay();
// }

function calculate() {
  if (operator === null || firstValue === null || waitingForSecondValue) return;

  const secondValue = Number(currentValue);

  try {
    let result;

    switch (operator) {
      case "+":
        result = firstValue + secondValue;
        break;
      case "-":
        result = firstValue - secondValue;
        break;
      case "*":
        result = firstValue * secondValue;
        break;
      case "/":
        if (secondValue === 0) {
          throw new Error("Cannot divide by zero");
        }
        result = firstValue / secondValue;
        break;
      default:
        return;
    }

    const calculation = `${formatNumber(firstValue)} ${operatorSymbol(operator)} ${formatNumber(secondValue)}`;
    currentValue = String(Number(result.toPrecision(12)));
    expression.textContent = `${calculation} =`;
    addToHistory(calculation, currentValue);

    firstValue = Number(currentValue);
    operator = null;
    waitingForSecondValue = true;
    updateDisplay();

  } catch (error) {
    currentValue = "Error";
    expression.textContent = error.message;
    resetCalculation();
    updateDisplay();
  }
}


function resetCalculation() {
  firstValue = null;
  operator = null;
  waitingForSecondValue = false;
}

function clearCalculator() {
  currentValue = "0";
  expression.textContent = "";
  resetCalculation();
  updateDisplay();
}

function backspace() {
  if (waitingForSecondValue || currentValue === "Error") {
    currentValue = "0";
    waitingForSecondValue = false;
  } else {
    currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
    if (currentValue === "-") currentValue = "0";
  }
  updateDisplay();
}

function applyPercent() {
  if (currentValue === "Error") return;
  currentValue = String(Number(currentValue) / 100);
  updateDisplay();
}

function changeSign() {
  if (currentValue === "0" || currentValue === "Error") return;
  currentValue = String(Number(currentValue) * -1);
  updateDisplay();
}

function applySquare() {
  if (currentValue === "Error") return;
  const oldValue = currentValue;
  currentValue = String(Number((Number(currentValue) ** 2).toPrecision(12)));
  expression.textContent = `${oldValue}² =`;
  addToHistory(`${oldValue}²`, currentValue);
  waitingForSecondValue = true;
  updateDisplay();
}

// function applySquareRoot() {
//   if (currentValue === "Error") return;
//   const oldValue = currentValue;
//   if (Number(oldValue) < 0) {
//     currentValue = "Error";
//     expression.textContent = "Invalid square root";
//   } else {
//     currentValue = String(Number(Math.sqrt(Number(oldValue)).toPrecision(12)));
//     expression.textContent = `√${oldValue} =`;
//     addToHistory(`√${oldValue}`, currentValue);
//   }
//   waitingForSecondValue = true;
//   updateDisplay();
// }

function applySquareRoot() {
  if (currentValue === "Error") return;
  const oldValue = currentValue;

  try {
    if (Number(oldValue) < 0) {
      throw new Error("Invalid square root");
    }
    currentValue = String(Number(Math.sqrt(Number(oldValue)).toPrecision(12)));
    expression.textContent = `√${oldValue} =`;
    addToHistory(`√${oldValue}`, currentValue);
  } catch (error) {
    currentValue = "Error";
    expression.textContent = error.message;
  } finally {
    waitingForSecondValue = true;
    updateDisplay();
  }
}


function operatorSymbol(value) {
  return value === "*" ? "×" : value === "/" ? "÷" : value;
}

function formatNumber(value) {
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: 10 });
}

function addToHistory(calculation, result) {
  history.unshift({ calculation, result });
  if (history.length > 10) history.pop();
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";

  history.forEach((item) => {
    const li = document.createElement("li");
    const calculationText = document.createElement("span");
    const resultText = document.createElement("span");

    calculationText.textContent = item.calculation;
    resultText.textContent = item.result;

    li.append(calculationText, resultText);
    historyList.appendChild(li);
  });

  emptyHistory.style.display = history.length === 0 ? "block" : "none";
}

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => enterNumber(button.dataset.number));
});

document.querySelectorAll("[data-operator]").forEach((button) => {
  button.addEventListener("click", () => chooseOperator(button.dataset.operator));
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    if (action === "clear") clearCalculator();
    if (action === "backspace") backspace();
    if (action === "decimal") enterDecimal();
    if (action === "equals") calculate();
    if (action === "percent") applyPercent();
    if (action === "sign") changeSign();
    if (action === "square") applySquare();
    if (action === "sqrt") applySquareRoot();
  });
});

document.getElementById("history-toggle").addEventListener("click", () => {
  historyPanel.classList.toggle("hidden");
});

document.getElementById("clear-history").addEventListener("click", () => {
  history = [];
  renderHistory();
});

// Keyboard support: numbers, operators, Enter, Backspace and Escape.
document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) enterNumber(event.key);
  if (event.key === ".") enterDecimal();
  if (["+", "-", "*", "/"].includes(event.key)) chooseOperator(event.key);
  if (event.key === "Enter" || event.key === "=") calculate();
  if (event.key === "Backspace") backspace();
  if (event.key === "Escape") clearCalculator();
  if (event.key === "%") applyPercent();
});

updateDisplay();
renderHistory();
