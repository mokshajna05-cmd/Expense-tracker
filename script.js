// ===== Theme Toggle =====
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

// Load saved theme or default to dark
const savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', function () {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
});

// ===== Transactions =====
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

const form = document.getElementById('transactionForm');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const listEl = document.getElementById('transactionList');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const clearAllBtn = document.getElementById('clearAllBtn');
const negativeWarning = document.getElementById('negativeWarning');

// Set default date to today
dateInput.valueAsDate = new Date();

// Format currency
function formatCurrency(n) {
    return '₹' + Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Update totals
function updateSummary() {
    const income = transactions
        .filter(function (t) { return t.type === 'income'; })
        .reduce(function (sum, t) { return sum + t.amount; }, 0);

    const expense = transactions
        .filter(function (t) { return t.type === 'expense'; })
        .reduce(function (sum, t) { return sum + t.amount; }, 0);

    const balance = income - expense;

    balanceEl.textContent = (balance < 0 ? '-' : '') + formatCurrency(balance);
    incomeEl.textContent = formatCurrency(income);
    expenseEl.textContent = formatCurrency(expense);

    // Show/hide negative balance warning
    if (balance < 0) {
        negativeWarning.classList.remove('hidden');
    } else {
        negativeWarning.classList.add('hidden');
    }
}

// Render transactions
function renderList() {
    if (transactions.length === 0) {
        listEl.innerHTML =
            '<div class="empty-state">' +
                '<span class="empty-icon">📭</span>' +
                '<p>No transactions yet</p>' +
                '<p class="empty-sub">Add your first transaction to get started!</p>' +
            '</div>';
        return;
    }

    // Sort by date (newest first), then by id
    var sorted = transactions.slice().sort(function (a, b) {
        if (b.date !== a.date) return b.date > a.date ? 1 : -1;
        return b.id - a.id;
    });

    var html = '';
    for (var i = 0; i < sorted.length; i++) {
        var t = sorted[i];
        var icon = t.type === 'income' ? '📈' : '📉';
        var sign = t.type === 'income' ? '+' : '-';
        var dateStr = new Date(t.date + 'T00:00:00').toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        });

        html +=
            '<div class="transaction-item ' + t.type + '">' +
                '<div class="transaction-left">' +
                    '<div class="transaction-type-icon">' + icon + '</div>' +
                    '<div class="transaction-details">' +
                        '<div class="transaction-desc">' + escapeHTML(t.description) + '</div>' +
                        '<div class="transaction-date">' + dateStr + '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="transaction-right">' +
                    '<span class="transaction-amount">' + sign + formatCurrency(t.amount) + '</span>' +
                    '<button class="delete-btn" onclick="deleteTransaction(' + t.id + ')" title="Delete">✕</button>' +
                '</div>' +
            '</div>';
    }

    listEl.innerHTML = html;
}

// Escape HTML to prevent XSS
function escapeHTML(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Save to localStorage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Add transaction
form.addEventListener('submit', function (e) {
    e.preventDefault();

    var type = document.querySelector('input[name="type"]:checked');
    if (!type) {
        alert('Please select Income or Expense.');
        return;
    }

    var transaction = {
        id: Date.now(),
        description: descInput.value.trim(),
        amount: parseFloat(amountInput.value),
        type: type.value,
        date: dateInput.value
    };

    transactions.push(transaction);
    saveTransactions();
    updateSummary();
    renderList();

    // Reset form
    descInput.value = '';
    amountInput.value = '';
    document.querySelector('input[name="type"]:checked').checked = false;
    dateInput.valueAsDate = new Date();
    descInput.focus();
});

// Delete single transaction
function deleteTransaction(id) {
    transactions = transactions.filter(function (t) { return t.id !== id; });
    saveTransactions();
    updateSummary();
    renderList();
}

// Clear all transactions
clearAllBtn.addEventListener('click', function () {
    if (transactions.length === 0) return;
    if (confirm('Are you sure you want to delete all transactions?')) {
        transactions = [];
        saveTransactions();
        updateSummary();
        renderList();
    }
});

// ===== Initial Render =====
updateSummary();
renderList();
