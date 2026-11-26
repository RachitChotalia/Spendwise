// ─── Mock Categories ───────────────────────────────────────────────
export const mockCategories = [
  { id: 1, name: 'Food & Dining', icon: '🍕', color: '#f59e0b', type: 'EXPENSE', monthlyBudget: 12000 },
  { id: 2, name: 'Transportation', icon: '🚗', color: '#3b82f6', type: 'EXPENSE', monthlyBudget: 5000 },
  { id: 3, name: 'Shopping', icon: '🛍️', color: '#ec4899', type: 'EXPENSE', monthlyBudget: 8000 },
  { id: 4, name: 'Entertainment', icon: '🎬', color: '#8b5cf6', type: 'EXPENSE', monthlyBudget: 4000 },
  { id: 5, name: 'Bills & Utilities', icon: '💡', color: '#ef4444', type: 'EXPENSE', monthlyBudget: 6000 },
  { id: 6, name: 'Healthcare', icon: '🏥', color: '#14b8a6', type: 'EXPENSE', monthlyBudget: 3000 },
  { id: 7, name: 'Education', icon: '📚', color: '#6366f1', type: 'EXPENSE', monthlyBudget: 5000 },
  { id: 8, name: 'Groceries', icon: '🥑', color: '#22c55e', type: 'EXPENSE', monthlyBudget: 10000 },
  { id: 9, name: 'Rent', icon: '🏠', color: '#f97316', type: 'EXPENSE', monthlyBudget: 25000 },
  { id: 10, name: 'Salary', icon: '💰', color: '#10b981', type: 'INCOME', monthlyBudget: null },
  { id: 11, name: 'Freelance', icon: '💻', color: '#06b6d4', type: 'INCOME', monthlyBudget: null },
  { id: 12, name: 'Investments', icon: '📈', color: '#a855f7', type: 'INCOME', monthlyBudget: null },
];

// ─── Mock Accounts ─────────────────────────────────────────────────
export const mockAccounts = [
  { id: 1, name: 'HDFC Savings', type: 'SAVINGS', balance: 285000 },
  { id: 2, name: 'ICICI Credit Card', type: 'CREDIT_CARD', balance: -18500 },
  { id: 3, name: 'SBI Current', type: 'CURRENT', balance: 142000 },
  { id: 4, name: 'Cash', type: 'CASH', balance: 5200 },
  { id: 5, name: 'Paytm Wallet', type: 'WALLET', balance: 3800 },
];

// ─── Mock Transactions ─────────────────────────────────────────────
export const mockTransactions = [
  { id: 1, date: '2026-07-01', description: 'Monthly Salary - TCS', amount: 125000, type: 'INCOME', category: mockCategories[9], account: mockAccounts[0] },
  { id: 2, date: '2026-07-01', description: 'Rent Payment - June', amount: 25000, type: 'EXPENSE', category: mockCategories[8], account: mockAccounts[0] },
  { id: 3, date: '2026-06-30', description: 'Swiggy - Dinner Order', amount: 650, type: 'EXPENSE', category: mockCategories[0], account: mockAccounts[4] },
  { id: 4, date: '2026-06-30', description: 'Amazon - Wireless Earbuds', amount: 2499, type: 'EXPENSE', category: mockCategories[2], account: mockAccounts[1] },
  { id: 5, date: '2026-06-29', description: 'Uber - Office Commute', amount: 380, type: 'EXPENSE', category: mockCategories[1], account: mockAccounts[4] },
  { id: 6, date: '2026-06-29', description: 'Netflix Subscription', amount: 649, type: 'EXPENSE', category: mockCategories[3], account: mockAccounts[1] },
  { id: 7, date: '2026-06-28', description: 'Freelance - UI Design Project', amount: 35000, type: 'INCOME', category: mockCategories[10], account: mockAccounts[0] },
  { id: 8, date: '2026-06-28', description: 'Electricity Bill - June', amount: 2800, type: 'EXPENSE', category: mockCategories[4], account: mockAccounts[0] },
  { id: 9, date: '2026-06-27', description: 'BigBasket - Weekly Groceries', amount: 3200, type: 'EXPENSE', category: mockCategories[7], account: mockAccounts[0] },
  { id: 10, date: '2026-06-27', description: 'Apollo Pharmacy', amount: 1450, type: 'EXPENSE', category: mockCategories[5], account: mockAccounts[3] },
  { id: 11, date: '2026-06-26', description: 'Zomato - Lunch', amount: 420, type: 'EXPENSE', category: mockCategories[0], account: mockAccounts[4] },
  { id: 12, date: '2026-06-26', description: 'Mutual Fund Returns', amount: 8500, type: 'INCOME', category: mockCategories[11], account: mockAccounts[0] },
  { id: 13, date: '2026-06-25', description: 'Flipkart - Running Shoes', amount: 4299, type: 'EXPENSE', category: mockCategories[2], account: mockAccounts[1] },
  { id: 14, date: '2026-06-25', description: 'Ola - Airport Trip', amount: 1200, type: 'EXPENSE', category: mockCategories[1], account: mockAccounts[3] },
  { id: 15, date: '2026-06-24', description: 'Coursera Subscription', amount: 3499, type: 'EXPENSE', category: mockCategories[6], account: mockAccounts[1] },
  { id: 16, date: '2026-06-24', description: 'PVR Cinemas - Movie Night', amount: 1100, type: 'EXPENSE', category: mockCategories[3], account: mockAccounts[3] },
  { id: 17, date: '2026-06-23', description: 'Reliance Fresh - Groceries', amount: 2800, type: 'EXPENSE', category: mockCategories[7], account: mockAccounts[0] },
  { id: 18, date: '2026-06-23', description: 'Broadband Bill - Airtel', amount: 1499, type: 'EXPENSE', category: mockCategories[4], account: mockAccounts[0] },
  { id: 19, date: '2026-06-22', description: 'Dividends - HDFC Bank', amount: 4200, type: 'INCOME', category: mockCategories[11], account: mockAccounts[0] },
  { id: 20, date: '2026-06-22', description: 'Starbucks - Coffee', amount: 580, type: 'EXPENSE', category: mockCategories[0], account: mockAccounts[3] },
  { id: 21, date: '2026-06-21', description: 'Metro Card Recharge', amount: 500, type: 'EXPENSE', category: mockCategories[1], account: mockAccounts[4] },
  { id: 22, date: '2026-06-21', description: 'Myntra - T-Shirts', amount: 1899, type: 'EXPENSE', category: mockCategories[2], account: mockAccounts[1] },
  { id: 23, date: '2026-06-20', description: 'Gas Cylinder - Indane', amount: 1100, type: 'EXPENSE', category: mockCategories[4], account: mockAccounts[0] },
  { id: 24, date: '2026-06-20', description: 'Dr. Sharma - Consultation', amount: 800, type: 'EXPENSE', category: mockCategories[5], account: mockAccounts[3] },
  { id: 25, date: '2026-06-19', description: 'Freelance - Logo Design', amount: 15000, type: 'INCOME', category: mockCategories[10], account: mockAccounts[0] },
  { id: 26, date: '2026-06-18', description: 'Chai Point - Team Treat', amount: 750, type: 'EXPENSE', category: mockCategories[0], account: mockAccounts[4] },
  { id: 27, date: '2026-06-17', description: 'Udemy Course - React Advanced', amount: 499, type: 'EXPENSE', category: mockCategories[6], account: mockAccounts[1] },
  { id: 28, date: '2026-06-16', description: 'Rapido - Bike Ride', amount: 150, type: 'EXPENSE', category: mockCategories[1], account: mockAccounts[4] },
  { id: 29, date: '2026-06-15', description: 'Monthly Salary - TCS', amount: 125000, type: 'INCOME', category: mockCategories[9], account: mockAccounts[0] },
  { id: 30, date: '2026-06-14', description: 'Spotify Premium', amount: 119, type: 'EXPENSE', category: mockCategories[3], account: mockAccounts[1] },
];

// ─── Monthly Spending Trend (Last 6 Months) ────────────────────────
export const mockSpendingTrend = [
  { month: 'Jan', income: 135000, expenses: 72000, savings: 63000 },
  { month: 'Feb', income: 128000, expenses: 68000, savings: 60000 },
  { month: 'Mar', income: 145000, expenses: 78000, savings: 67000 },
  { month: 'Apr', income: 132000, expenses: 82000, savings: 50000 },
  { month: 'May', income: 155000, expenses: 71000, savings: 84000 },
  { month: 'Jun', income: 168500, expenses: 76500, savings: 92000 },
];

// ─── Category-wise Spending Breakdown ──────────────────────────────
export const mockCategoryBreakdown = [
  { name: 'Rent', value: 25000, color: '#f97316', icon: '🏠' },
  { name: 'Groceries', value: 12000, color: '#22c55e', icon: '🥑' },
  { name: 'Food & Dining', value: 8500, color: '#f59e0b', icon: '🍕' },
  { name: 'Shopping', value: 8700, color: '#ec4899', icon: '🛍️' },
  { name: 'Transportation', value: 5200, color: '#3b82f6', icon: '🚗' },
  { name: 'Bills & Utilities', value: 5400, color: '#ef4444', icon: '💡' },
  { name: 'Education', value: 4000, color: '#6366f1', icon: '📚' },
  { name: 'Entertainment', value: 3800, color: '#8b5cf6', icon: '🎬' },
  { name: 'Healthcare', value: 2250, color: '#14b8a6', icon: '🏥' },
];

// ─── Income vs Expense Monthly Comparison ──────────────────────────
export const mockIncomeVsExpense = [
  { month: 'Jan', income: 135000, expense: 72000 },
  { month: 'Feb', income: 128000, expense: 68000 },
  { month: 'Mar', income: 145000, expense: 78000 },
  { month: 'Apr', income: 132000, expense: 82000 },
  { month: 'May', income: 155000, expense: 71000 },
  { month: 'Jun', income: 168500, expense: 76500 },
];

// ─── KPI Data ──────────────────────────────────────────────────────
export const mockKPIs = {
  totalBalance: 417500,
  monthlyIncome: 168500,
  monthlyExpenses: 76500,
  savingsRate: 54.6,
};

// ─── Mock User ─────────────────────────────────────────────────────
export const mockUser = {
  id: 1,
  name: 'Rachit Chotalia',
  email: 'rachit@spendwise.com',
  avatar: null,
};
