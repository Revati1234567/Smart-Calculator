
// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const currentOperandElement = document.getElementById("current-operand");
const previousOperandElement = document.getElementById("previous-operand");
const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history");

const themeButtons = document.querySelectorAll(".theme-btn");
const customColorInput = document.getElementById("custom-color");
const colorValue = document.getElementById("color-value");
const resetThemeButton = document.getElementById("reset-theme");


// ==========================================
// 2. CALCULATOR VARIABLES
// ==========================================

let currentOperand = "0";
let firstOperand = null;
let selectedOperator = null;
let waitingForSecondOperand = false;
let justCalculated = false;


// ==========================================
// 3. HISTORY STORAGE
// ==========================================

let calculationHistory = [];

try {
    calculationHistory = JSON.parse(
        localStorage.getItem("calculatorHistory") || "[]"
    );

    if (!Array.isArray(calculationHistory)) {
        calculationHistory = [];
    }
} catch {
    calculationHistory = [];
}


// ==========================================
// 4. DISPLAY
// ==========================================

function updateDisplay() {

    currentOperandElement.value = currentOperand;

    if (selectedOperator !== null && firstOperand !== null) {
        previousOperandElement.textContent =
            `${formatNumber(firstOperand)} ${selectedOperator}`;
    } else {
        previousOperandElement.textContent = "";
    }
}


// ==========================================
// 5. NUMBER FORMATTING
// ==========================================

function formatNumber(value) {

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return String(value);
    }

    return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 10
    }).format(number);
}


// ==========================================
// 6. HISTORY DISPLAY
// ==========================================

function updateHistory() {

    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {

        historyList.innerHTML = `
            <div class="empty-history">
                <span>◷</span>
                <p>No calculations yet</p>
                <small>Your calculations will appear here.</small>
            </div>
        `;

        return;
    }

    calculationHistory.forEach(item => {

        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        const expression = document.createElement("div");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("div");
        result.className = "history-result";
        result.textContent = "= " + item.result;

        historyItem.appendChild(expression);
        historyItem.appendChild(result);

        historyList.appendChild(historyItem);

    });
}


// ==========================================
// 7. SAVE HISTORY
// ==========================================

function saveHistory(expression, result) {

    calculationHistory.unshift({
        expression: expression,
        result: result
    });

    calculationHistory = calculationHistory.slice(0, 20);

    localStorage.setItem(
        "calculatorHistory",
        JSON.stringify(calculationHistory)
    );

    updateHistory();
}


// ==========================================
// 8. CLEAR CALCULATOR
// ==========================================

function clearCalculator() {

    currentOperand = "0";
    firstOperand = null;
    selectedOperator = null;

    waitingForSecondOperand = false;
    justCalculated = false;

    updateDisplay();
}


// ==========================================
// 9. INSERT NUMBER
// ==========================================

function appendNumber(number) {

    if (
        waitingForSecondOperand ||
        justCalculated ||
        currentOperand === "0" ||
        currentOperand === "Error"
    ) {

        currentOperand = number;

        waitingForSecondOperand = false;
        justCalculated = false;

        updateDisplay();

        currentOperandElement.focus();

        currentOperandElement.setSelectionRange(
            currentOperand.length,
            currentOperand.length
        );

        return;
    }

    const input = currentOperandElement;

    const start = input.selectionStart ?? currentOperand.length;
    const end = input.selectionEnd ?? start;

    const newValue =
        currentOperand.slice(0, start) +
        number +
        currentOperand.slice(end);

    if (!/^-?\d*\.?\d*$/.test(newValue)) {
        return;
    }

    currentOperand = newValue;

    updateDisplay();

    input.focus();

    input.setSelectionRange(
        start + number.length,
        start + number.length
    );
}


// ==========================================
// 10. DECIMAL
// ==========================================

function appendDecimal() {

    if (waitingForSecondOperand || justCalculated) {

        currentOperand = "0.";

        waitingForSecondOperand = false;
        justCalculated = false;

        updateDisplay();

        currentOperandElement.focus();
        currentOperandElement.setSelectionRange(2, 2);

        return;
    }

    const input = currentOperandElement;

    const start = input.selectionStart ?? currentOperand.length;
    const end = input.selectionEnd ?? start;

    const selectedText = currentOperand.slice(start, end);

    if (selectedText === "" && currentOperand.includes(".")) {
        return;
    }

    if (selectedText.includes(".")) {
        return;
    }

    const newValue =
        currentOperand.slice(0, start) +
        "." +
        currentOperand.slice(end);

    if (!/^-?\d*\.?\d*$/.test(newValue)) {
        return;
    }

    currentOperand = newValue;

    updateDisplay();

    input.focus();
    input.setSelectionRange(start + 1, start + 1);
}


// ==========================================
// 11. DELETE DIGIT
// ==========================================

function deleteNumber() {

    if (waitingForSecondOperand || justCalculated) {

        currentOperand = "0";

        waitingForSecondOperand = false;
        justCalculated = false;

        updateDisplay();
        return;
    }

    const input = currentOperandElement;

    const start = input.selectionStart ?? currentOperand.length;
    const end = input.selectionEnd ?? start;

    if (start !== end) {

        currentOperand =
            currentOperand.slice(0, start) +
            currentOperand.slice(end);

    } else if (start > 0) {

        currentOperand =
            currentOperand.slice(0, start - 1) +
            currentOperand.slice(end);

    } else {
        return;
    }

    if (currentOperand === "" || currentOperand === "-") {
        currentOperand = "0";
    }

    updateDisplay();

    const newPosition = Math.max(0, start - 1);

    input.focus();

    input.setSelectionRange(newPosition, newPosition);
}


// ==========================================
// 12. SIGN TOGGLE
// ==========================================

function toggleSign() {

    if (
        currentOperand === "0" ||
        currentOperand === "Error"
    ) {
        return;
    }

    currentOperand = currentOperand.startsWith("-")
        ? currentOperand.slice(1)
        : "-" + currentOperand;

    waitingForSecondOperand = false;
    justCalculated = false;

    updateDisplay();
}


// ==========================================
// 13. PERCENTAGE
// ==========================================

function percentage() {

    const number = parseFloat(currentOperand);

    if (!Number.isFinite(number)) {
        return;
    }

    currentOperand = String(number / 100);

    waitingForSecondOperand = false;
    justCalculated = false;

    updateDisplay();
}


// ==========================================
// 14. OPERATORS
// ==========================================

function chooseOperator(operator) {

    const inputNumber = parseFloat(currentOperand);

    if (!Number.isFinite(inputNumber)) {
        return;
    }

    if (selectedOperator && !waitingForSecondOperand) {
        calculate();
    }

    firstOperand = parseFloat(currentOperand);
    selectedOperator = operator;

    waitingForSecondOperand = true;
    justCalculated = false;

    updateDisplay();
}


// ==========================================
// 15. CALCULATIONS
// ==========================================

function calculate() {

    if (selectedOperator === null || firstOperand === null) {
        return;
    }

    const secondOperand = parseFloat(currentOperand);

    if (!Number.isFinite(secondOperand)) {
        return;
    }

    let result;

    switch (selectedOperator) {

        case "+":
            result = firstOperand + secondOperand;
            break;

        case "−":
        case "-":
            result = firstOperand - secondOperand;
            break;

        case "×":
        case "*":
            result = firstOperand * secondOperand;
            break;

        case "÷":
        case "/":

            if (secondOperand === 0) {

                currentOperand = "Error";

                firstOperand = null;
                selectedOperator = null;

                waitingForSecondOperand = false;
                justCalculated = true;

                updateDisplay();

                return;
            }

            result = firstOperand / secondOperand;
            break;

        default:
            return;
    }

    result = Number(result.toPrecision(12));

    const expression =
        `${formatNumber(firstOperand)} ${selectedOperator} ${formatNumber(secondOperand)}`;

    currentOperand = String(result);

    saveHistory(expression, formatNumber(result));

    firstOperand = null;
    selectedOperator = null;

    waitingForSecondOperand = false;
    justCalculated = true;

    updateDisplay();
}


// ==========================================
// 16. BUTTON ACTIONS
// ==========================================

function handleAction(action) {

    switch (action) {

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteNumber();
            break;

        case "percent":
            percentage();
            break;

        case "sign":
            toggleSign();
            break;

        case "decimal":
            appendDecimal();
            break;

        case "calculate":
            calculate();
            break;
    }
}


// ==========================================
// 17. NUMBER BUTTON EVENTS
// ==========================================

document.querySelectorAll("[data-number]").forEach(button => {

    button.addEventListener("click", () => {
        appendNumber(button.dataset.number);
    });

});


// ==========================================
// 18. OPERATOR BUTTON EVENTS
// ==========================================

document.querySelectorAll("[data-operator]").forEach(button => {

    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });

});


// ==========================================
// 19. ACTION BUTTON EVENTS
// ==========================================

document.querySelectorAll("[data-action]").forEach(button => {

    button.addEventListener("click", () => {
        handleAction(button.dataset.action);
    });

});


// ==========================================
// 20. EDITABLE DISPLAY
// ==========================================

currentOperandElement.addEventListener("input", () => {

    const value = currentOperandElement.value;

    if (!/^-?\d*\.?\d*$/.test(value)) {
        updateDisplay();
        return;
    }

    currentOperand = value;

    waitingForSecondOperand = false;
    justCalculated = false;

});


currentOperandElement.addEventListener("blur", () => {

    if (currentOperand === "" || currentOperand === "-") {

        currentOperand = "0";

        updateDisplay();
    }

});


// ==========================================
// 21. KEYBOARD SUPPORT
// ==========================================

document.addEventListener("keydown", event => {

    if (event.target === currentOperandElement) {
        return;
    }

    if (/^\d$/.test(event.key)) {

        appendNumber(event.key);

    } else if (event.key === ".") {

        appendDecimal();

    } else if (event.key === "Enter" || event.key === "=") {

        event.preventDefault();
        calculate();

    } else if (event.key === "Backspace") {

        deleteNumber();

    } else if (event.key === "Escape") {

        clearCalculator();

    } else if (event.key === "+") {

        chooseOperator("+");

    } else if (event.key === "-") {

        chooseOperator("−");

    } else if (event.key === "*") {

        chooseOperator("×");

    } else if (event.key === "/") {

        event.preventDefault();
        chooseOperator("÷");

    } else if (event.key === "%") {

        percentage();

    }

});


// ==========================================
// 22. CLEAR HISTORY
// ==========================================

clearHistoryButton.addEventListener("click", () => {

    calculationHistory = [];

    localStorage.removeItem("calculatorHistory");

    updateHistory();

});


// ==========================================
// 23. THEME CUSTOMIZER
// ==========================================

const presetThemes = {
    midnight: {
        accent: "#28d9e8",
        secondary: "#9270ff",
        background: "#080b18",
        card: "rgba(19, 25, 48, 0.94)",
        border: "rgba(255, 255, 255, 0.08)",
        text: "#f4f5ff",
        muted: "#858da9",
        button: "#202945",
        display: "#151d38"
    },

    pink: {
        accent: "#ff79c6",
        secondary: "#b56bff",
        background: "#170e20",
        card: "rgba(43, 25, 54, 0.94)",
        border: "rgba(255, 121, 198, 0.15)",
        text: "#fff2fc",
        muted: "#c0a2c8",
        button: "#432a50",
        display: "#3a2148"
    },

    emerald: {
        accent: "#52e0a0",
        secondary: "#20bfa5",
        background: "#081a15",
        card: "rgba(17, 48, 37, 0.94)",
        border: "rgba(82, 224, 160, 0.14)",
        text: "#edfff5",
        muted: "#9bbEac",
        button: "#204b3d",
        display: "#193f30"
    },

    sunset: {
        accent: "#ffb347",
        secondary: "#ff7849",
        background: "#1d140d",
        card: "rgba(48, 35, 23, 0.94)",
        border: "rgba(255, 179, 71, 0.15)",
        text: "#fff7ea",
        muted: "#c5ad91",
        button: "#51402d",
        display: "#4b3524"
    }
};


function applyColors(colors) {

    const root = document.documentElement;

    root.style.setProperty("--accent", colors.accent);
    root.style.setProperty("--accent-secondary", colors.secondary);
    root.style.setProperty("--background", colors.background);
    root.style.setProperty("--card", colors.card);
    root.style.setProperty("--border", colors.border);
    root.style.setProperty("--text", colors.text);
    root.style.setProperty("--muted", colors.muted);
    root.style.setProperty("--button-bg", colors.button);
    root.style.setProperty("--display-bg", colors.display);

    document.body.style.background = colors.background;

    document.querySelector(".glow-one").style.background = colors.secondary;
    document.querySelector(".glow-two").style.background = colors.accent;
}


function setActiveTheme(theme) {

    themeButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.theme === theme
        );

    });
}


function applyPresetTheme(theme) {

    const colors = presetThemes[theme];

    if (!colors) {
        return;
    }

    document.body.dataset.theme = theme;

    applyColors(colors);

    setActiveTheme(theme);

    customColorInput.value = colors.accent;
    colorValue.textContent = colors.accent.toUpperCase();

    localStorage.setItem("calculatorTheme", theme);
    localStorage.removeItem("customCalculatorColor");
}


// Preset theme selection

themeButtons.forEach(button => {

    button.addEventListener("click", () => {

        applyPresetTheme(button.dataset.theme);

    });

});


// ==========================================
// 24. CUSTOM ACCENT COLOR
// ==========================================

function createCustomTheme(accent) {

    const colors = {
        accent: accent,
        secondary: accent,
        background: "#10131f",
        card: "rgba(27, 31, 49, 0.96)",
        border: "rgba(255, 255, 255, 0.10)",
        text: "#f4f5ff",
        muted: "#a0a8bd",
        button: "#272e45",
        display: "#1c2440"
    };

    applyColors(colors);

    setActiveTheme("");

    document.body.dataset.theme = "custom";

    colorValue.textContent = accent.toUpperCase();

    localStorage.setItem("customCalculatorColor", accent);
    localStorage.removeItem("calculatorTheme");
}


customColorInput.addEventListener("input", () => {

    createCustomTheme(customColorInput.value);

});


// ==========================================
// 25. RESET THEME
// ==========================================

resetThemeButton.addEventListener("click", () => {

    applyPresetTheme("midnight");

});


// ==========================================
// 26. LOAD SAVED THEME
// ==========================================

function loadSavedTheme() {

    const savedCustomColor =
        localStorage.getItem("customCalculatorColor");

    const savedTheme =
        localStorage.getItem("calculatorTheme") || "midnight";

    if (savedCustomColor && /^#[0-9a-f]{6}$/i.test(savedCustomColor)) {

        customColorInput.value = savedCustomColor;

        createCustomTheme(savedCustomColor);

    } else {

        applyPresetTheme(
            presetThemes[savedTheme] ? savedTheme : "midnight"
        );

    }
}


// ==========================================
// 27. INITIALIZE APPLICATION
// ==========================================

updateDisplay();

updateHistory();

loadSavedTheme();
