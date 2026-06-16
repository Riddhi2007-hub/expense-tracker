/* ═══════════════════════════════════════════════════════
   EXPENSES.JS — CRUD Operations for Expenses
═══════════════════════════════════════════════════════ */

'use strict';

// ── Get storage key for current user ──
function getExpensesKey() {
  const session = getCurrentSession();
  return session ? `spendly_expenses_${session.id}` : null;
}

// ── Load all expenses for current user ──
function loadExpenses() {
  const key = getExpensesKey();
  if (!key) return [];
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch { return []; }
}

// ── Save expenses array ──
function persistExpenses(expenses) {
  const key = getExpensesKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(expenses));
}

// ── Add a new expense ──
function addExpense(expenseData) {
  const expenses = loadExpenses();
  const expense = {
    id:          'exp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    description: expenseData.description,
    amount:      parseFloat(expenseData.amount),
    currency:    expenseData.currency || 'USD',
    amountInHome: parseFloat(expenseData.amountInHome || expenseData.amount),
    category:    expenseData.category || 'other',
    date:        expenseData.date,
    note:        expenseData.note || '',
    createdAt:   new Date().toISOString(),
  };
  expenses.unshift(expense); // newest first
  persistExpenses(expenses);
  return expense;
}

// ── Update an expense by ID ──
function updateExpense(id, updates) {
  const expenses = loadExpenses();
  const idx = expenses.findIndex(e => e.id === id);
  if (idx === -1) return null;

  expenses[idx] = {
    ...expenses[idx],
    ...updates,
    amount:      parseFloat(updates.amount),
    amountInHome: parseFloat(updates.amountInHome || updates.amount),
    updatedAt:   new Date().toISOString(),
  };
  persistExpenses(expenses);
  return expenses[idx];
}

// ── Delete an expense by ID ──
function deleteExpense(id) {
  const expenses = loadExpenses();
  const filtered = expenses.filter(e => e.id !== id);
  persistExpenses(filtered);
  return filtered;
}

// ── Get expense by ID ──
function getExpenseById(id) {
  return loadExpenses().find(e => e.id === id) || null;
}

// ══════════════════════════════════════════
// ANALYTICS HELPERS
// ══════════════════════════════════════════

// ── Total all expenses converted to home currency ──
function getTotalSpent(expenses) {
  return expenses.reduce((sum, e) => sum + (e.amountInHome || 0), 0);
}

// ── Expenses in current calendar month ──
function getThisMonthExpenses(expenses) {
  const now   = new Date();
  const year  = now.getFullYear();
  const month = now.getMonth();
  return expenses.filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

// ── Group expenses by category ──
function groupByCategory(expenses) {
  const groups = {};
  for (const e of expenses) {
    const cat = e.category || 'other';
    if (!groups[cat]) groups[cat] = { total: 0, count: 0 };
    groups[cat].total += e.amountInHome || 0;
    groups[cat].count++;
  }
  return groups;
}

// ── Get top category ──
function getTopCategory(expenses) {
  const groups = groupByCategory(expenses);
  let top = null, topAmt = 0;
  for (const [cat, data] of Object.entries(groups)) {
    if (data.total > topAmt) {
      topAmt = data.total;
      top    = cat;
    }
  }
  return top;
}

// ── Monthly totals for last N months ──
function getMonthlyTotals(expenses, monthsBack = 6) {
  const result = [];
  const now    = new Date();

  for (let i = monthsBack - 1; i >= 0; i--) {
    const d     = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year  = d.getFullYear();
    const month = d.getMonth();
    const label = d.toLocaleString('default', { month: 'short' }) + ' ' + (year !== now.getFullYear() ? year : '');

    const monthExps = expenses.filter(e => {
      const ed = new Date(e.date);
      return ed.getFullYear() === year && ed.getMonth() === month;
    });
    const total = monthExps.reduce((sum, e) => sum + (e.amountInHome || 0), 0);
    result.push({ label: label.trim(), total, count: monthExps.length });
  }
  return result;
}

// ── Category meta (icon + colour) ──
const CATEGORY_META = {
  food:          { icon: '🍕', label: 'Food',          color: '#f97316' },
  transport:     { icon: '🚗', label: 'Transport',     color: '#3b82f6' },
  entertainment: { icon: '🎮', label: 'Entertainment', color: '#a855f7' },
  health:        { icon: '🏥', label: 'Health',        color: '#10b981' },
  shopping:      { icon: '🛍️', label: 'Shopping',     color: '#ec4899' },
  education:     { icon: '📚', label: 'Education',     color: '#f59e0b' },
  housing:       { icon: '🏠', label: 'Housing',       color: '#6366f1' },
  travel:        { icon: '✈️', label: 'Travel',        color: '#06b6d4' },
  utilities:     { icon: '💡', label: 'Utilities',     color: '#eab308' },
  other:         { icon: '💰', label: 'Other',         color: '#6b7280' },
};

function getCategoryMeta(cat) {
  return CATEGORY_META[cat] || CATEGORY_META.other;
}
