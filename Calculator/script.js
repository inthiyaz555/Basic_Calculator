// Simple Beginner-Friendly Calculator

// 1. Calculator state
let currentInput = "0";
let firstNumber = null;
let operator = null;
let shouldResetDisplay = false;

// 2. Helper: map operator keys to nice display symbols
const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

// 3. Do the basic math
function calculate(a, b, op) {
  let result;

  if (op === "+") {
    result = a + b;
  } else if (op === "-") {
    result = a - b;
  } else if (op === "*") {
    result = a * b;
  } else if (op === "/") {
    if (b === 0) {
      return "Error"; // Cannot divide by zero
    }
    result = a / b;
  } else {
    return b;
  }

  // Fix JavaScript decimal quirks like 0.1 + 0.2 = 0.30000000000000004
  return parseFloat(result.toPrecision(12));
}

// 4. Update the calculator screen
function updateDisplay(previousText = null) {
  const currentDisplay = document.getElementById("currentDisplay");
  const previousDisplay = document.getElementById("previousDisplay");

  currentDisplay.textContent = currentInput;

  if (previousText !== null) {
    previousDisplay.textContent = previousText || "\u00A0";
  } else if (firstNumber !== null && operator !== null) {
    previousDisplay.textContent = `${firstNumber} ${operatorSymbols[operator]}`;
  } else {
    previousDisplay.textContent = "\u00A0";
  }
}

// 5. Button actions
function appendNumber(num) {
  if (currentInput === "Error" || shouldResetDisplay) {
    currentInput = num;
    shouldResetDisplay = false;
  } else if (currentInput === "0") {
    currentInput = num;
  } else {
    currentInput += num;
  }
  updateDisplay();
}

function appendDecimal() {
  if (currentInput === "Error" || shouldResetDisplay) {
    currentInput = "0.";
    shouldResetDisplay = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
  updateDisplay();
}

function chooseOperator(nextOperator) {
  if (currentInput === "Error") return;

  const inputNumber = parseFloat(currentInput);

  if (firstNumber === null) {
    firstNumber = inputNumber;
  } else if (!shouldResetDisplay && operator !== null) {
    const result = calculate(firstNumber, inputNumber, operator);
    if (result === "Error") {
      currentInput = "Error";
      firstNumber = null;
      operator = null;
      shouldResetDisplay = true;
      updateDisplay("Cannot divide by 0");
      return;
    }
    firstNumber = result;
    currentInput = String(result);
  }

  operator = nextOperator;
  shouldResetDisplay = true;
  updateDisplay();
}

function handleEquals() {
  if (firstNumber === null || operator === null || currentInput === "Error") {
    return;
  }

  const secondNumber = parseFloat(currentInput);
  const expression = `${firstNumber} ${operatorSymbols[operator]} ${secondNumber} =`;
  const result = calculate(firstNumber, secondNumber, operator);

  if (result === "Error") {
    currentInput = "Error";
    updateDisplay("Cannot divide by 0");
  } else {
    currentInput = String(result);
    updateDisplay(expression);
  }

  firstNumber = null;
  operator = null;
  shouldResetDisplay = true;
}

function clearAll() {
  currentInput = "0";
  firstNumber = null;
  operator = null;
  shouldResetDisplay = false;
  updateDisplay("");
}

function deleteLastDigit() {
  if (currentInput === "Error" || shouldResetDisplay) {
    clearAll();
    return;
  }

  if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
    currentInput = "0";
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

function toggleSign() {
  if (currentInput === "0" || currentInput === "Error") return;

  if (currentInput.startsWith("-")) {
    currentInput = currentInput.slice(1);
  } else {
    currentInput = "-" + currentInput;
  }
  updateDisplay();
}

function applyPercent() {
  if (currentInput === "Error") return;

  const value = parseFloat(currentInput);
  currentInput = String(parseFloat((value / 100).toPrecision(12)));
  updateDisplay();
}

// 6. Connect button clicks, keyboard input, and theme toggle
function setupCalculator() {
  const keypad = document.getElementById("keypad");
  const themeToggle = document.getElementById("themeToggle");

  keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.number !== undefined) {
      appendNumber(button.dataset.number);
    } else if (button.dataset.operator !== undefined) {
      chooseOperator(button.dataset.operator);
    } else if (button.dataset.action === "decimal") {
      appendDecimal();
    } else if (button.dataset.action === "equals") {
      handleEquals();
    } else if (button.dataset.action === "clear") {
      clearAll();
    } else if (button.dataset.action === "backspace") {
      deleteLastDigit();
    } else if (button.dataset.action === "sign") {
      toggleSign();
    } else if (button.dataset.action === "percent") {
      applyPercent();
    }
  });

  // Keyboard support
  document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (key >= "0" && key <= "9") {
      appendNumber(key);
    } else if (key === ".") {
      appendDecimal();
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      event.preventDefault();
      chooseOperator(key);
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      handleEquals();
    } else if (key === "Backspace") {
      deleteLastDigit();
    } else if (key === "Escape") {
      clearAll();
    } else if (key === "%") {
      applyPercent();
    }
  });

  // Light / Dark theme toggle
  themeToggle.addEventListener("click", () => {
    const html = document.documentElement;
    const isDark = html.getAttribute("data-bs-theme") === "dark";
    html.setAttribute("data-bs-theme", isDark ? "light" : "dark");
    themeToggle.textContent = isDark ? "Dark" : "Light";
  });
}

// Export calculate() for quick testing in Node.js; run UI setup in the browser
if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculate };
} else {
  document.addEventListener("DOMContentLoaded", setupCalculator);
}
