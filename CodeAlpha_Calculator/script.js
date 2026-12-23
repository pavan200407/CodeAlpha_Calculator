// -------------------- Shared tabs --------------------
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.toggle("active", item === tab));
    panels.forEach(panel => panel.classList.toggle("active", panel.id === `${tab.dataset.tab}-panel`));
  });
});

// -------------------- Basic calculator --------------------
const display = document.getElementById("display");
const preview = document.getElementById("preview");
const calcButtons = document.querySelectorAll(".buttons button");
const HISTORY_KEY = "calculatorPlusHistory";

let expression = "";
let justCalculated = false;

function tokenize(input) {
  const tokens = input.match(/\d*\.?\d+|[+\-*/%()]|\s+/g);
  if (!tokens || tokens.join("").replace(/\s/g, "") !== input.replace(/\s/g, "")) {
    throw new Error("Invalid expression");
  }
  return tokens.filter(token => !/^\s+$/.test(token));
}

function evaluateExpression(input) {
  const tokens = tokenize(input);
  let position = 0;

  function parseExpression() {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const op = tokens[position++];
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    while (["*", "/", "%"].includes(tokens[position])) {
      const op = tokens[position++];
      const right = parseUnary();
      if ((op === "/" || op === "%") && right === 0) throw new Error("Cannot divide by zero");
      if (op === "*") value *= right;
      if (op === "/") value /= right;
      if (op === "%") value %= right;
    }
    return value;
  }

  function parseUnary() {
    if (tokens[position] === "+") { position++; return parseUnary(); }
    if (tokens[position] === "-") { position++; return -parseUnary(); }
    return parsePrimary();
  }

  function parsePrimary() {
    const token = tokens[position++];
    if (token === "(") {
      const value = parseExpression();
      if (tokens[position++] !== ")") throw new Error("Missing closing bracket");
      return value;
    }
    if (token === undefined || !/^\d*\.?\d+$/.test(token)) throw new Error("Incomplete expression");
    return Number(token);
  }

  const result = parseExpression();
  if (position !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid calculation");
  return result;
}

function formatResult(value) {
  return String(Number(value.toFixed(10)));
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
  catch { return []; }
}

function saveHistory(input, result) {
  const history = getHistory();
  history.unshift({
    expression: input,
    result,
    timestamp: new Date().toISOString()
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
  renderHistory();
}

function updatePreview() {
  preview.textContent = "";
  if (!expression || /[+\-*/%.]$/.test(expression)) return;
  try {
    preview.textContent = "= " + formatResult(evaluateExpression(expression));
  } catch { /* Incomplete expression: no preview yet. */ }
}

function updateDisplay() {
  display.value = expression || "0";
  updatePreview();
}

function appendValue(value) {
  if (justCalculated) {
    if (/^[0-9.]$/.test(value[0])) expression = "";
    justCalculated = false;
  }

  if (value === ".") {
    const currentNumber = expression.split(/[+\-*/%]/).pop();
    if (currentNumber.includes(".")) return;
    if (currentNumber === "") expression += "0";
  }

  if (["+", "-", "*", "/", "%"].includes(value)) {
    if (expression === "" && value !== "-") return;
    if (/[+\-*/%]$/.test(expression)) expression = expression.slice(0, -1);
  }

  expression += value;
  updateDisplay();
}

function calculate() {
  if (!expression) return;
  const originalExpression = expression;
  try {
    const result = formatResult(evaluateExpression(expression));
    expression = result;
    justCalculated = true;
    updateDisplay();
    saveHistory(originalExpression, result);
  } catch {
    display.value = "Error";
    preview.textContent = "";
    expression = "";
    justCalculated = false;
  }
}

function clearCalculator() {
  expression = "";
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

calcButtons.forEach(button => {
  button.addEventListener("click", () => {
    const { value, action } = button.dataset;
    if (action === "clear") return clearCalculator();
    if (action === "delete") return deleteLast();
    if (action === "calculate") return calculate();
    if (value !== undefined) appendValue(value);
  });
});

document.addEventListener("keydown", event => {
  if (/^[0-9.]$/.test(event.key) || ["+", "-", "*", "/", "%"].includes(event.key)) {
    event.preventDefault();
    appendValue(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    deleteLast();
  } else if (event.key === "Escape") {
    event.preventDefault();
    clearCalculator();
  }
});

// -------------------- Calculation history --------------------
const historyList = document.getElementById("history-list");

function renderHistory() {
  const history = getHistory();
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML = '<p class="empty-state">No calculations yet. Complete a calculation to see it here.</p>';
    return;
  }

  history.forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";

    const details = document.createElement("div");
    const expressionText = document.createElement("div");
    expressionText.className = "history-expression";
    expressionText.textContent = item.expression;

    const resultText = document.createElement("div");
    resultText.className = "history-answer";
    resultText.textContent = "= " + item.result;

    details.append(expressionText, resultText);

    const time = document.createElement("time");
    time.className = "history-time";
    time.dateTime = item.timestamp;
    time.textContent = new Date(item.timestamp).toLocaleString();

    row.append(details, time);
    historyList.appendChild(row);
  });
}

document.getElementById("clear-history").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

// -------------------- Age calculator --------------------
const birthDateInput = document.getElementById("birth-date");
const ageResult = document.getElementById("age-result");

const today = new Date();
birthDateInput.max = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

document.getElementById("age-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!birthDateInput.value) return;

  const birth = new Date(`${birthDateInput.value}T00:00:00`);
  const now = new Date();
  if (Number.isNaN(birth.getTime()) || birth > now) {
    ageResult.textContent = "Please choose a valid date of birth in the past.";
    return;
  }

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    const daysInPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += daysInPreviousMonth;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  ageResult.replaceChildren();
  const main = document.createElement("div");
  main.className = "result-main";
  main.textContent = `${years} years`;
  const detail = document.createElement("div");
  detail.textContent = `${months} months and ${days} days`;
  ageResult.append(main, detail);
});

// -------------------- Currency converter --------------------
const currencyForm = document.getElementById("currency-form");
const amountInput = document.getElementById("currency-amount");
const fromCurrency = document.getElementById("from-currency");
const toCurrency = document.getElementById("to-currency");
const currencyResult = document.getElementById("currency-result");
const rateNote = document.getElementById("rate-note");

currencyForm.addEventListener("submit", async event => {
  event.preventDefault();

  const amount = Number(amountInput.value);
  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (!Number.isFinite(amount) || amount < 0) {
    currencyResult.textContent = "Please enter a valid non-negative amount.";
    return;
  }

  currencyResult.textContent = "Getting the latest exchange rate…";
  rateNote.textContent = "";

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`);
    if (!response.ok) throw new Error("Rate service is unavailable.");
    const data = await response.json();
    if (data.result !== "success" || !data.rates || typeof data.rates[to] !== "number") {
      throw new Error("Exchange rate is not available for this currency.");
    }

    const rate = data.rates[to];
    const converted = amount * rate;
    currencyResult.replaceChildren();

    const main = document.createElement("div");
    main.className = "result-main";
    main.textContent = `${converted.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;

    const detail = document.createElement("div");
    detail.textContent = `${amount.toLocaleString()} ${from} = ${converted.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;

    currencyResult.append(main, detail);
    rateNote.textContent = `Rate: 1 ${from} = ${rate} ${to}. Rates provided by open.er-api.com; check the provider for its update time and terms.`;
  } catch (error) {
    currencyResult.textContent = `${error.message} Please check your internet connection and try again.`;
  }
});

document.getElementById("swap-currencies").addEventListener("click", () => {
  const previousFrom = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = previousFrom;
  currencyResult.textContent = "Currencies swapped. Select Convert currency to update the result.";
  rateNote.textContent = "";
});

updateDisplay();
renderHistory();
