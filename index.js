// State Management
let transactions = JSON.parse(localStorage.getItem('restaurantTransactions')) || [];
let categoryChartInstance = null;
let comparisonChartInstance = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Set today's date in form
    document.getElementById('transactionDate').valueAsDate = new Date();
    
    // Set current month in filter
    const now = new Date();
    const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('monthFilter').value = monthStr;

    // Initial Render
    updateDashboard();
});

// Form Submission
document.getElementById('transactionForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const id = document.getElementById('editingId').value;
    const name = document.getElementById('transactionName').value;
    const type = document.getElementById('transactionType').value;
    const amount = parseFloat(document.getElementById('transactionAmount').value);
    const date = document.getElementById('transactionDate').value;
    const category = document.getElementById('transactionCategory').value;
    const payment = document.getElementById('transactionPayment').value;
    const description = document.getElementById('transactionDescription').value;

    if (id) {
        // Edit existing
        const index = transactions.findIndex(t => t.id == id);
        if (index > -1) {
            transactions[index] = { id, name, type, amount, date, category, payment, description };
            showNotification('Transaction updated successfully!', 'success');
        }
    } else {
        // Add new
        const newTransaction = {
            id: Date.now().toString(),
            name, type, amount, date, category, payment, description
        };
        transactions.push(newTransaction);
        showNotification('Transaction added successfully!', 'success');
    }

    saveAndRender();
    this.reset();
    document.getElementById('transactionDate').valueAsDate = new Date();
    cancelEdit(); // Reset buttons to default state
});

// Save to LocalStorage and Update UI
function saveAndRender() {
    localStorage.setItem('restaurantTransactions', JSON.stringify(transactions));
    updateDashboard();
}

// Master Update Function
function updateDashboard() {
    renderTable();
    updateSummaryCards();
    updateCharts();
}

// Render Table
function renderTable() {
    const tbody = document.getElementById('transactionTableBody');
    tbody.innerHTML = '';

    const filterType = document.getElementById('filterType').value;
    const filterCategory = document.getElementById('filterCategory').value;
    const filterMonth = document.getElementById('monthFilter').value;

    let filtered = transactions.filter(t => {
        const typeMatch = !filterType || t.type === filterType;
        const catMatch = !filterCategory || t.category === filterCategory;
        const monthMatch = !filterMonth || t.date.startsWith(filterMonth);
        return typeMatch && catMatch && monthMatch;
    });

    // Sort by date desc
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No transactions found</td></tr>';
        return;
    }

    filtered.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${t.date}</td>
            <td>${t.name}</td>
            <td style="text-transform: capitalize;">${t.category}</td>
            <td class="${t.type === 'save' ? 'transaction-income' : 'transaction-expense'}">
                ${t.type === 'save' ? 'Income' : 'Expense'}
            </td>
            <td style="text-transform: capitalize;">${t.payment}</td>
            <td>$${t.amount.toFixed(2)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editTransaction('${t.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteTransaction('${t.