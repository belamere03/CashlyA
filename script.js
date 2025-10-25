// Categories for income and expenses
const categories = {
    income: ['Salary', 'Freelance', 'Investments', 'Business', 'Gift', 'Other'],
    expense: ['Food', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Other']
};

// Initialize app
let transactions = [];
let chart = null;

// Load transactions from localStorage
function loadTransactions() {
    const stored = localStorage.getItem('budgetTransactions');
    if (stored) {
        transactions = JSON.parse(stored);
    }
}

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem('budgetTransactions', JSON.stringify(transactions));
}

// Format currency
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// Update category dropdown based on type
function updateCategoryDropdown() {
    const typeSelect = document.getElementById('type');
    const categorySelect = document.getElementById('category');
    const type = typeSelect.value;
    
    categorySelect.innerHTML = '<option value="">Select category</option>';
    categories[type].forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
    });
}

// Calculate totals
function calculateTotals() {
    let totalIncome = 0;
    let totalExpense = 0;
    
    transactions.forEach(transaction => {
        if (transaction.type === 'income') {
            totalIncome += parseFloat(transaction.amount);
        } else {
            totalExpense += parseFloat(transaction.amount);
        }
    });
    
    const balance = totalIncome - totalExpense;
    
    document.getElementById('totalIncome').textContent = formatCurrency(totalIncome);
    document.getElementById('totalExpense').textContent = formatCurrency(totalExpense);
    document.getElementById('balance').textContent = formatCurrency(balance);
    
    // Update balance card color based on positive/negative
    const balanceCard = document.querySelector('.balance-card .amount');
    if (balance >= 0) {
        balanceCard.style.color = '#38a169';
    } else {
        balanceCard.style.color = '#e53e3e';
    }
}

// Get category breakdown
function getCategoryBreakdown() {
    const breakdown = {};
    
    transactions.forEach(transaction => {
        const key = `${transaction.type}-${transaction.category}`;
        if (!breakdown[key]) {
            breakdown[key] = {
                type: transaction.type,
                category: transaction.category,
                total: 0
            };
        }
        breakdown[key].total += parseFloat(transaction.amount);
    });
    
    return Object.values(breakdown);
}

// Display category breakdown
function displayCategoryBreakdown() {
    const categoryList = document.getElementById('categoryList');
    const breakdown = getCategoryBreakdown();
    
    if (breakdown.length === 0) {
        categoryList.innerHTML = '<p class="empty-message">No transactions yet</p>';
        return;
    }
    
    categoryList.innerHTML = '';
    breakdown.sort((a, b) => b.total - a.total).forEach(item => {
        const div = document.createElement('div');
        div.className = `category-item ${item.type}`;
        div.innerHTML = `
            <span class="category-name">${item.category}</span>
            <span class="category-amount">${formatCurrency(item.total)}</span>
        `;
        categoryList.appendChild(div);
    });
}

// Get monthly data for chart
function getMonthlyData(filterMonth = 'all') {
    const monthlyData = {};
    
    transactions.forEach(transaction => {
        const date = new Date(transaction.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (filterMonth !== 'all' && monthKey !== filterMonth) {
            return;
        }
        
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { income: 0, expense: 0 };
        }
        
        if (transaction.type === 'income') {
            monthlyData[monthKey].income += parseFloat(transaction.amount);
        } else {
            monthlyData[monthKey].expense += parseFloat(transaction.amount);
        }
    });
    
    return monthlyData;
}

// Update chart
function updateChart(filterMonth = 'all') {
    const monthlyData = getMonthlyData(filterMonth);
    const months = Object.keys(monthlyData).sort();
    
    const incomeData = months.map(month => monthlyData[month].income);
    const expenseData = months.map(month => monthlyData[month].expense);
    
    const labels = months.map(month => {
        const [year, monthNum] = month.split('-');
        const date = new Date(year, monthNum - 1);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    });
    
    if (chart) {
        chart.destroy();
    }
    
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels.length > 0 ? labels : ['No Data'],
            datasets: [
                {
                    label: 'Income',
                    data: incomeData.length > 0 ? incomeData : [0],
                    backgroundColor: 'rgba(126, 214, 176, 0.8)',
                    borderColor: 'rgba(126, 214, 176, 1)',
                    borderWidth: 2,
                    borderRadius: 8
                },
                {
                    label: 'Expenses',
                    data: expenseData.length > 0 ? expenseData : [0],
                    backgroundColor: 'rgba(255, 138, 148, 0.8)',
                    borderColor: 'rgba(255, 138, 148, 1)',
                    borderWidth: 2,
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Populate month filter
function populateMonthFilter() {
    const monthFilter = document.getElementById('monthFilter');
    const months = new Set();
    
    transactions.forEach(transaction => {
        const date = new Date(transaction.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthKey);
    });
    
    const sortedMonths = Array.from(months).sort().reverse();
    
    monthFilter.innerHTML = '<option value="all">All Time</option>';
    sortedMonths.forEach(month => {
        const [year, monthNum] = month.split('-');
        const date = new Date(year, monthNum - 1);
        const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        const option = document.createElement('option');
        option.value = month;
        option.textContent = label;
        monthFilter.appendChild(option);
    });
}

// Display transactions
function displayTransactions() {
    const transactionsList = document.getElementById('transactionsList');
    
    if (transactions.length === 0) {
        transactionsList.innerHTML = '<p class="empty-message">No transactions yet</p>';
        return;
    }
    
    transactionsList.innerHTML = '';
    
    // Sort by date (newest first)
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedTransactions.forEach((transaction, index) => {
        const div = document.createElement('div');
        div.className = 'transaction-item';
        
        const date = new Date(transaction.date);
        const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        
        div.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-description">${transaction.description}</div>
                <div class="transaction-meta">${transaction.category} • ${formattedDate}</div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </div>
            <div class="transaction-actions">
                <button class="btn btn-delete" onclick="deleteTransaction(${transactions.indexOf(transaction)})">Delete</button>
            </div>
        `;
        
        transactionsList.appendChild(div);
    });
}

// Delete transaction
function deleteTransaction(index) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions.splice(index, 1);
        saveTransactions();
        updateUI();
    }
}

// Update all UI elements
function updateUI() {
    calculateTotals();
    displayCategoryBreakdown();
    displayTransactions();
    populateMonthFilter();
    updateChart(document.getElementById('monthFilter').value);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value;
    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    
    const transaction = {
        id: Date.now(),
        type,
        description,
        amount: parseFloat(amount),
        category,
        date
    };
    
    transactions.push(transaction);
    saveTransactions();
    updateUI();
    
    // Reset form
    document.getElementById('transactionForm').reset();
    updateCategoryDropdown();
    
    // Show success feedback
    alert('Transaction added successfully!');
}

// Initialize app
function init() {
    // Set today's date as default
    document.getElementById('date').valueAsDate = new Date();
    
    // Load data
    loadTransactions();
    
    // Setup event listeners
    document.getElementById('type').addEventListener('change', updateCategoryDropdown);
    document.getElementById('transactionForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('monthFilter').addEventListener('change', (e) => {
        updateChart(e.target.value);
    });
    
    // Initialize UI
    updateCategoryDropdown();
    updateUI();
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
