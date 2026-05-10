// ============================================
// STATE MANAGEMENT
// ============================================
let state = {
    user: {
        name: 'Sanskriti',
        email: 'sanskriti@email.com',
        photo: '',
        monthlyIncome: 0,
        currency: 'INR'
    },
    transactions: [],
    goals: []
};

// Category icons mapping
const categoryIcons = {
    food: '🍔',
    transport: '🚗',
    entertainment: '🎬',
    shopping: '🛍️',
    bills: '📄',
    other: '📦',
    income: '💰'
};

const categoryColors = {
    food: '#ef4444',
    transport: '#f59e0b',
    entertainment: '#8b5cf6',
    shopping: '#ec4899',
    bills: '#06b6d4',
    other: '#6b7280'
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    initializeApp();
    setupEventListeners();
    updateAllDisplays();
});

function initializeApp() {
    // Set current date
    const dateEl = document.getElementById('currentDate');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = new Date().toLocaleDateString('en-IN', options);
    
    // Set default date for transaction form
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transactionDate').value = today;
    
    // Set minimum date for goal deadline (today)
    document.getElementById('goalDeadline').setAttribute('min', today);
    
    // Load saved settings into form
    document.getElementById('monthlyIncomeInput').value = state.user.monthlyIncome || '';
    document.getElementById('userName').value = state.user.name;
    document.getElementById('userEmail').value = state.user.email;
    document.getElementById('currency').value = state.user.currency;
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => handleNavigation(item));
    });
    
    // Transaction Modal
    document.getElementById('addTransactionBtn').addEventListener('click', () => {
        openModal('transactionModal');
    });
    
    document.getElementById('closeTransactionModal').addEventListener('click', () => {
        closeModal('transactionModal');
    });
    
    // Goal Modal - Dashboard button
    document.getElementById('addGoalBtn').addEventListener('click', () => {
        openModal('goalModal');
    });
    
    // Goal Modal - Goals section button
    document.getElementById('addGoalBtnSection').addEventListener('click', () => {
        openModal('goalModal');
    });
    
    document.getElementById('closeGoalModal').addEventListener('click', () => {
        closeModal('goalModal');
    });
    
    // Add Savings Modal
    document.getElementById('closeAddSavingsModal').addEventListener('click', () => {
        closeModal('addSavingsModal');
    });
    
    // Close modal on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Form submissions
    document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);
    document.getElementById('goalForm').addEventListener('submit', handleGoalSubmit);
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsSubmit);
    document.getElementById('addSavingsForm').addEventListener('submit', handleAddSavingsSubmit);
    
    // Transaction type change - show/hide category
    document.getElementById('transactionType').addEventListener('change', (e) => {
        const categoryGroup = document.getElementById('categoryGroup');
        categoryGroup.style.display = e.target.value === 'income' ? 'none' : 'block';
    });
    
    // Profile photo change
    document.getElementById('changePhotoBtn').addEventListener('click', () => {
        document.getElementById('profilePhoto').click();
    });
    document.getElementById('profilePhoto').addEventListener('change', handleProfilePhotoChange);
    
    // Filters
    document.getElementById('filterPeriod').addEventListener('change', updateTransactionsTable);
    document.getElementById('filterCategory').addEventListener('change', updateTransactionsTable);
    
    // View all transactions
    document.getElementById('viewAllTransactions').addEventListener('click', () => {
        const transactionsNav = document.querySelector('[data-section="transactions"]');
        handleNavigation(transactionsNav);
    });
}

// ============================================
// NAVIGATION
// ============================================
function handleNavigation(item) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    item.classList.add('active');
    
    // Update sections
    const sectionId = item.dataset.section;
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    
    // Update page title
    document.querySelector('.page-title').textContent = 
        sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
}

// ============================================
// MODAL HANDLING
// ============================================
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = '';
    
    // Reset forms
    if (modalId === 'transactionModal') {
        document.getElementById('transactionForm').reset();
        document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('categoryGroup').style.display = 'block';
    }
    if (modalId === 'goalModal') {
        document.getElementById('goalForm').reset();
    }
    if (modalId === 'addSavingsModal') {
        document.getElementById('addSavingsForm').reset();
    }
}

// ============================================
// TRANSACTION HANDLING
// ============================================
function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const type = document.getElementById('transactionType').value;
    const amount = parseFloat(document.getElementById('transactionAmount').value);
    const description = document.getElementById('transactionDescription').value.trim();
    const category = type === 'income' ? 'income' : document.getElementById('transactionCategory').value;
    const date = document.getElementById('transactionDate').value;
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    if (!description) {
        alert('Please enter a description');
        return;
    }
    
    const transaction = {
        id: Date.now(),
        type,
        amount,
        description,
        category,
        date
    };
    
    state.transactions.unshift(transaction);
    saveToStorage();
    updateAllDisplays();
    closeModal('transactionModal');
}

function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        state.transactions = state.transactions.filter(t => t.id !== id);
        saveToStorage();
        updateAllDisplays();
    }
}

// ============================================
// GOAL HANDLING
// ============================================
function handleGoalSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('goalName').value.trim();
    const icon = document.getElementById('goalIcon').value;
    const target = parseFloat(document.getElementById('goalTarget').value);
    const deadline = document.getElementById('goalDeadline').value;
    
    if (!name) {
        alert('Please enter a goal name');
        return;
    }
    
    if (!target || target <= 0) {
        alert('Please enter a valid target amount');
        return;
    }
    
    if (!deadline) {
        alert('Please select a target date');
        return;
    }
    
    const goal = {
        id: Date.now(),
        name,
        icon,
        target,
        saved: 0,
        deadline
    };
    
    state.goals.push(goal);
    saveToStorage();
    updateAllDisplays();
    closeModal('goalModal');
}

function openAddSavingsModal(goalId) {
    document.getElementById('savingsGoalId').value = goalId;
    const goal = state.goals.find(g => g.id === goalId);
    if (goal) {
        document.querySelector('#addSavingsModal .modal-header h3').textContent = `Add to "${goal.name}"`;
    }
    openModal('addSavingsModal');
}

function handleAddSavingsSubmit(e) {
    e.preventDefault();
    
    const goalId = parseInt(document.getElementById('savingsGoalId').value);
    const amount = parseFloat(document.getElementById('savingsAmount').value);
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    const goal = state.goals.find(g => g.id === goalId);
    if (goal) {
        goal.saved = Math.min(goal.saved + amount, goal.target);
        saveToStorage();
        updateAllDisplays();
        closeModal('addSavingsModal');
    }
}

function deleteGoal(id) {
    if (confirm('Are you sure you want to delete this goal?')) {
        state.goals = state.goals.filter(g => g.id !== id);
        saveToStorage();
        updateAllDisplays();
    }
}

// ============================================
// SETTINGS HANDLING
// ============================================
function handleSettingsSubmit(e) {
    e.preventDefault();
    
    state.user.name = document.getElementById('userName').value.trim();
    state.user.email = document.getElementById('userEmail').value.trim();
    state.user.monthlyIncome = parseFloat(document.getElementById('monthlyIncomeInput').value) || 0;
    state.user.currency = document.getElementById('currency').value;
    
    saveToStorage();
    updateAllDisplays();
    
    // Update sidebar user info
    document.querySelector('.user-name').textContent = state.user.name;
    document.querySelector('.user-email').textContent = state.user.email;
    
    alert('Settings saved successfully!');
}

function handleProfilePhotoChange(e) {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert('Image size should be less than 2MB');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            state.user.photo = e.target.result;
            updateProfilePhotos();
            saveToStorage();
        };
        reader.readAsDataURL(file);
    }
}

function updateProfilePhotos() {
    const photo = state.user.photo || 'data:image/svg+xml,<svg xmlns="[w3.org](http://www.w3.org/2000/svg)" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23667eea"/><text x="50" y="55" text-anchor="middle" fill="white" font-size="40">' + state.user.name.charAt(0).toUpperCase() + '</text></svg>';
    document.getElementById('profilePreview').src = photo;
    document.getElementById('sidebarAvatar').src = photo;
}

// ============================================
// CALCULATIONS
// ============================================
function calculateStats() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Monthly transactions
    const monthlyTransactions = state.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    // Total spent this month
    const totalSpent = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    // Additional income this month
    const additionalIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalIncome = state.user.monthlyIncome + additionalIncome;
    const totalSavings = totalIncome - totalSpent;
    const spendingPercentage = totalIncome > 0 ? (totalSpent / totalIncome) * 100 : 0;
    
    // Calculate daily allowance
    const daysRemaining = getDaysRemainingInMonth();
    const budgetRemaining = totalIncome - totalSpent;
    const dailyAllowance = daysRemaining > 0 ? Math.max(0, budgetRemaining / daysRemaining) : 0;
    
    return {
        totalIncome,
        totalSpent,
        totalSavings,
        spendingPercentage,
        dailyAllowance,
        daysRemaining
    };
}

function getDaysRemainingInMonth() {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return lastDay.getDate() - now.getDate() + 1;
}

function calculateCategoryBreakdown() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthlyExpenses = state.transactions.filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' && 
               date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear;
    });
    
    const breakdown = {};
    monthlyExpenses.forEach(t => {
        breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
    });
    
    return breakdown;
}

function getDaysUntilDeadline(deadline) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function calculateDailySavingNeeded(goal) {
    const remaining = goal.target - goal.saved;
    const daysLeft = getDaysUntilDeadline(goal.deadline);
    return daysLeft > 0 ? remaining / daysLeft : remaining;
}

// ============================================
// UI UPDATES
// ============================================
function updateAllDisplays() {
    updateStatsCards();
    updateSpendingRatio();
    updateGoalsList();
    updateGoalsGrid();
    updateRecentTransactions();
    updateTransactionsTable();
    updateInsights();
    updateProfilePhotos();
}

function updateStatsCards() {
    const stats = calculateStats();
    
    document.getElementById('monthlyIncome').textContent = formatCurrency(stats.totalIncome);
    document.getElementById('totalSpent').textContent = formatCurrency(stats.totalSpent);
    document.getElementById('totalSavings').textContent = formatCurrency(stats.totalSavings);
    
    const dailyAllowanceEl = document.getElementById('dailyAllowance');
    if (dailyAllowanceEl) {
        dailyAllowanceEl.textContent = formatCurrency(stats.dailyAllowance);
    }
}

function updateSpendingRatio() {
    const stats = calculateStats();
    const percentage = Math.min(Math.round(stats.spendingPercentage), 100);
    
    document.getElementById('spendingPercentage').textContent = `${percentage}%`;
    
    const progressEl = document.getElementById('spendingProgress');
    const degrees = (percentage / 100) * 360;
    
    let color = '#10b981'; // green
    if (percentage > 80) color = '#ef4444'; // red
    else if (percentage > 50) color = '#f59e0b'; // yellow
    
    progressEl.style.background = `conic-gradient(
        ${color} 0deg,
        ${color} ${degrees}deg,
        #374151 ${degrees}deg,
        #374151 360deg
    )`;
}

function updateGoalsList() {
    const container = document.getElementById('goalsList');
    
    if (state.goals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎯</div>
                <h4>No goals yet</h4>
                <p>Create your first savings goal!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.goals.slice(0, 3).map(goal => {
        const progress = (goal.saved / goal.target) * 100;
        
        return `
            <div class="goal-item">
                <div class="goal-icon">${goal.icon}</div>
                <div class="goal-details">
                    <span class="goal-name">${goal.name}</span>
                    <div class="goal-progress-bar">
                        <div class="goal-progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                    </div>
                    <div class="goal-meta">
                        <span>${formatCurrency(goal.saved)} / ${formatCurrency(goal.target)}</span>
                        <span>${Math.round(progress)}%</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateGoalsGrid() {
    const container = document.getElementById('goalsGrid');
    
    if (state.goals.length === 0) {
        container.innerHTML = `
            <div class="card empty-goals-card">
                <div class="empty-state">
                    <div class="empty-state-icon">🎯</div>
                    <h4>No savings goals yet</h4>
                    <p>Click "Add New Goal" to create your first goal!</p>
                </div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.goals.map(goal => {
        const progress = (goal.saved / goal.target) * 100;
        const daysLeft = getDaysUntilDeadline(goal.deadline);
        const dailyNeeded = calculateDailySavingNeeded(goal);
        const isComplete = progress >= 100;
        
        return `
            <div class="goal-card ${isComplete ? 'complete' : ''}">
                <div class="goal-card-header">
                    <div class="goal-card-icon">${goal.icon}</div>
                    <h4 class="goal-card-title">${goal.name}</h4>
                    ${isComplete ? '<span class="goal-badge">✓ Complete</span>' : ''}
                </div>
                <div class="goal-card-progress">
                    <div class="goal-card-bar">
                        <div class="goal-card-fill" style="width: ${Math.min(progress, 100)}%"></div>
                    </div>
                    <div class="goal-card-stats">
                        <span class="goal-card-saved">${formatCurrency(goal.saved)}</span>
                        <span class="goal-card-target">of ${formatCurrency(goal.target)}</span>
                    </div>
                </div>
                <div class="goal-card-footer">
                    <span class="goal-deadline">${daysLeft > 0 ? `${daysLeft} days left` : (daysLeft === 0 ? 'Due today' : 'Overdue')}</span>
                    ${!isComplete ? `<span class="goal-daily">Save ${formatCurrency(dailyNeeded)}/day</span>` : ''}
                </div>
                <div class="goal-card-actions">
                    ${!isComplete ? `<button class="btn btn-primary" onclick="openAddSavingsModal(${goal.id})">Add Savings</button>` : ''}
                    <button class="btn btn-danger" onclick="deleteGoal(${goal.id})">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function updateRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    const recent = state.transactions.slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💳</div>
                <h4>No transactions yet</h4>
                <p>Add your first transaction to get started!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recent.map(t => `
        <div class="transaction-item">
            <div class="transaction-left">
                <div class="transaction-icon">${categoryIcons[t.category]}</div>
                <div class="transaction-info">
                    <span class="transaction-desc">${t.description}</span>
                    <span class="transaction-date">${formatDate(t.date)}</span>
                </div>
            </div>
            <span class="transaction-amount ${t.type}">
                ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
            </span>
        </div>
    `).join('');
}

function updateTransactionsTable() {
    const container = document.getElementById('allTransactions');
    const periodFilter = document.getElementById('filterPeriod').value;
    const categoryFilter = document.getElementById('filterCategory').value;
    
    let filtered = [...state.transactions];
    
    // Apply period filter
    if (periodFilter !== 'all') {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        
        filtered = filtered.filter(t => {
            const date = new Date(t.date);
            date.setHours(0, 0, 0, 0);
            
            if (periodFilter === 'today') {
                return date.getTime() === now.getTime();
            } else if (periodFilter === 'week') {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return date >= weekAgo;
            } else if (periodFilter === 'month') {
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            }
            return true;
        });
    }
    
    // Apply category filter
    if (categoryFilter !== 'all') {
        filtered = filtered.filter(t => t.category === categoryFilter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="5" class="empty-table-cell">
                    No transactions found
                </td>
            </tr>
        `;
        return;
    }
    
    container.innerHTML = filtered.map(t => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td>${t.description}</td>
            <td><span class="category-tag">${categoryIcons[t.category]} ${t.category}</span></td>
            <td class="transaction-amount ${t.type}">
                ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
            </td>
            <td>
                <button class="action-btn delete" onclick="deleteTransaction(${t.id})" title="Delete">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
}

function updateInsights() {
    const container = document.getElementById('insightsContent');
    const stats = calculateStats();
    const insights = [];
    
    if (state.user.monthlyIncome === 0) {
        container.innerHTML = '<p class="insight-hint">Set your monthly income in Settings to get personalized insights!</p>';
        return;
    }
    
    if (stats.dailyAllowance > 0) {
        insights.push({
            type: 'info',
            text: `You can spend up to <strong>${formatCurrency(stats.dailyAllowance)}</strong> today to stay on track with your budget.`
        });
    }
    
    if (stats.spendingPercentage > 80) {
        insights.push({
            type: 'danger',
            text: `⚠️ You've used <strong>${Math.round(stats.spendingPercentage)}%</strong> of your monthly budget. Consider reducing expenses.`
        });
    } else if (stats.spendingPercentage > 50) {
        insights.push({
            type: 'warning',
            text: `You've spent <strong>${Math.round(stats.spendingPercentage)}%</strong> of your budget with ${stats.daysRemaining} days remaining.`
        });
    } else if (stats.spendingPercentage > 0) {
        insights.push({
            type: 'success',
            text: `✅ Great job! You've only spent <strong>${Math.round(stats.spendingPercentage)}%</strong> of your budget this month.`
        });
    }
    
    // Goals insight
    state.goals.forEach(goal => {
        const progress = (goal.saved / goal.target) * 100;
        const daysLeft = getDaysUntilDeadline(goal.deadline);
        
        if (progress >= 100) {
            insights.push({
                type: 'success',
                text: `🎉 Congratulations! You've reached your <strong>${goal.name}</strong> goal!`
            });
        } else if (daysLeft <= 7 && daysLeft > 0 && progress < 90) {
            insights.push({
                type: 'warning',
                text: `⏰ Only ${daysLeft} days left for <strong>${goal.name}</strong>. Save ${formatCurrency(calculateDailySavingNeeded(goal))}/day to reach it.`
            });
        }
    });
    
    if (insights.length === 0) {
        container.innerHTML = '<p>Add transactions to see personalized insights about your spending!</p>';
        return;
    }
    
    container.innerHTML = insights.map(insight => `
        <div class="insight-item ${insight.type}">
            <p>${insight.text}</p>
        </div>
    `).join('');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function formatCurrency(amount) {
    const symbols = { INR: '₹', USD: '$', EUR: '€' };
    const symbol = symbols[state.user.currency] || '₹';
    return `${symbol}${Math.round(amount).toLocaleString('en-IN')}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
}

// ============================================
// STORAGE
// ============================================
function saveToStorage() {
    try {
        localStorage.setItem('smartspend_state', JSON.stringify(state));
    } catch (e) {
        console.error('Failed to save to localStorage:', e);
    }
}

function loadFromStorage() {
    try {
        const saved = localStorage.getItem('smartspend_state');
        if (saved) {
            const parsed = JSON.parse(saved);
            state = { ...state, ...parsed };
        }
    } catch (e) {
        console.error('Failed to load from localStorage:', e);
    }
    
    // Update UI with loaded data
    document.querySelector('.user-name').textContent = state.user.name;
    document.querySelector('.user-email').textContent = state.user.email;
}

// ============================================
// DEMO DATA (optional - remove in production)
// ============================================
function loadSampleData() {
    const today = new Date();
    const formatDateStr = (d) => d.toISOString().split('T')[0];
    
    state.user.monthlyIncome = 50000;
    
    state.transactions = [
        { id: 1, type: 'expense', amount: 250, description: 'Lunch at restaurant', category: 'food', date: formatDateStr(today) },
        { id: 2, type: 'expense', amount: 1500, description: 'Uber rides', category: 'transport', date: formatDateStr(new Date(today - 86400000)) },
        { id: 3, type: 'expense', amount: 500, description: 'Movie tickets', category: 'entertainment', date: formatDateStr(new Date(today - 172800000)) },
        { id: 4, type: 'expense', amount: 2000, description: 'New shoes', category: 'shopping', date: formatDateStr(new Date(today - 259200000)) },
        { id: 5, type: 'expense', amount: 1200, description: 'Electricity bill', category: 'bills', date: formatDateStr(new Date(today - 432000000)) },
        { id: 6, type: 'income', amount: 5000, description: 'Freelance project', category: 'income', date: formatDateStr(new Date(today - 604800000)) },
    ];
    
    state.goals = [
        { id: 1, name: 'Trip to Japan', icon: '✈️', target: 150000, saved: 45000, deadline: '2026-12-01' },
        { id: 2, name: 'New MacBook', icon: '💻', target: 120000, saved: 80000, deadline: '2026-06-01' },
        { id: 3, name: 'Emergency Fund', icon: '💰', target: 100000, saved: 25000, deadline: '2026-12-31' },
    ];
    
    saveToStorage();
    updateAllDisplays();
    alert('Sample data loaded!');
}
