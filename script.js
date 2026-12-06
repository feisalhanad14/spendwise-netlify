// SpendWise v2 - expense tracker with monthly budget
const STORAGE_KEY = "spendwise-transactions";
const BUDGET_KEY = "spendwise-budget";

const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const addBtn = document.getElementById("add-btn");
const clearBtn = document.getElementById("clear-btn");
const filterInput = document.getElementById("filter");
const errorEl = document.getElementById("error");
const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
const breakdownEl = document.getElementById("breakdown");
const budgetInput = document.getElementById("budget-input");
const budgetBtn = document.getElementById("budget-btn");
const budgetFill = document.getElementById("budget-fill");
const budgetText = document.getElementById("budget-text");

let transactions = loadTransactions();
let budget = loadBudget();

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function loadTransactions() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    // Upgrade older entries that stored the date as plain text
    return data.map(t => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t.date || "")) {
        t.date = new Date(t.id).toISOString().slice(0, 10);
      }
      return t;
    });
  } catch (e) {
    return [];
  }
}

function loadBudget() {
  try {
    return parseFloat(localStorage.getItem(BUDGET_KEY)) || 0;
  } catch (e) {
    return 0;
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.warn("Could not save transactions:", e);
  }
}

function saveBudget() {
  try {
    localStorage.setItem(BUDGET_KEY, String(budget));
  } catch (e) {
    console.warn("Could not save budget:", e);
  }
}

function money(n) {
  return "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function addTransaction() {
  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!description) {
    errorEl.textContent = "Enter a description.";
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Enter an amount greater than 0.";
    return;
  }
  errorEl.textContent = "";

  transactions.unshift({
    id: Date.now(),
    description,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value || todayISO()
  });

  transactions.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  saveTransactions();
  descInput.value = "";
  amountInput.value = "";
  descInput.focus();
  render();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  render();
}

function renderSummary() {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  document.getElementById("income").textContent = money(income);
  document.getElementById("expense").textContent = money(expense);
  const balanceEl = document.getElementById("balance");
  const balance = income - expense;
  balanceEl.textContent = (balance < 0 ? "-" : "") + money(Math.abs(balance));
  balanceEl.className = balance < 0 ? "neg" : "";
}

function renderBudget() {
  const month = todayISO().slice(0, 7);
  const spent = transactions
    .filter(t => t.type === "expense" && t.date.startsWith(month))
    .reduce((s, t) => s + t.amount, 0);

  if (budget <= 0) {
    budgetFill.style.width = "0%";
    budgetFill.classList.remove("over");
    budgetText.textContent = "Set a monthly budget to track your spending.";
    return;
  }

  const pct = Math.min(spent / budget * 100, 100);
  budgetFill.style.width = pct + "%";
  budgetFill.classList.toggle("over", spent > budget);

  if (spent > budget) {
    budgetText.textContent = "Over budget by " + money(spent - budget) + " this month.";
  } else {
    budgetText.textContent = money(spent) + " of " + money(budget) + " spent. " + money(budget - spent) + " left this month.";
  }
}

function renderBreakdown() {
  const expenses = transactions.filter(t => t.type === "expense");
  breakdownEl.innerHTML = "";

  if (expenses.length === 0) {
    breakdownEl.innerHTML = '<p class="empty">Expenses will be grouped by category here.</p>';
    return;
  }

  const totals = {};
  expenses.forEach(t => { totals[t.category] = (totals[t.category] || 0) + t.amount; });
  const max = Math.max(...Object.values(totals));

  Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, total]) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML =
        '<div class="bar-meta"><span></span><span></span></div>' +
        '<div class="bar-track"><div class="bar-fill"></div></div>';
      row.querySelectorAll(".bar-meta span")[0].textContent = cat;
      row.querySelectorAll(".bar-meta span")[1].textContent = money(total);
      row.querySelector(".bar-fill").style.width = (total / max * 100) + "%";
      breakdownEl.appendChild(row);
    });
}

function renderList() {
  const filter = filterInput.value;
  const shown = transactions.filter(t => filter === "all" || t.type === filter);

  listEl.innerHTML = "";
  emptyEl.hidden = shown.length > 0;
  clearBtn.hidden = transactions.length === 0;

  shown.forEach(t => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.className = "info";
    const name = document.createElement("div");
    name.className = "name";
    name.textContent = t.description;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = t.category + " - " + new Date(t.date + "T00:00:00").toLocaleDateString();
    info.append(name, meta);

    const amt = document.createElement("span");
    amt.className = "amt " + (t.type === "income" ? "pos" : "neg");
    amt.textContent = (t.type === "income" ? "+" : "-") + money(t.amount);

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + t.description);
    del.addEventListener("click", () => deleteTransaction(t.id));

    li.append(info, amt, del);
    listEl.appendChild(li);
  });
}

function render() {
  renderSummary();
  renderBudget();
  renderBreakdown();
  renderList();
}

addBtn.addEventListener("click", addTransaction);
[descInput, amountInput].forEach(el =>
  el.addEventListener("keydown", e => { if (e.key === "Enter") addTransaction(); })
);

budgetBtn.addEventListener("click", () => {
  const value = parseFloat(budgetInput.value);
  budget = isNaN(value) || value < 0 ? 0 : value;
  saveBudget();
  renderBudget();
});

filterInput.addEventListener("change", renderList);

clearBtn.addEventListener("click", () => {
  if (confirm("Delete all transactions?")) {
    transactions = [];
    saveTransactions();
    render();
  }
});

dateInput.value = todayISO();
if (budget > 0) budgetInput.value = budget;
document.getElementById("year").textContent = new Date().getFullYear();
render();