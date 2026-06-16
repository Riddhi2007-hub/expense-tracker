/* ═══════════════════════════════════════════════════════
   APP.JS — Main Controller
   Navigation · Dashboard · Expense Modal · Settings · Toast
═══════════════════════════════════════════════════════ */

'use strict';

// ══════════════════════════════════════
// APP STATE
// ══════════════════════════════════════
let currentPage      = 'dashboard';
let currentUser      = null;          // session
let homeCurrency     = 'USD';
let expenseToDelete  = null;
let filteredExpenses = [];
let allExpenses      = [];
let datetimeInterval = null;

// ══════════════════════════════════════
// BOOT
// ══════════════════════════════════════
document.addEventListener('DOMContentLoaded', async () => {
  const session = getCurrentSession();
  if (session) {
    currentUser = session;
    await bootApp();
  } else {
    showAuthScreen();
  }
});

async function bootApp() {
  const profile = getCurrentUserProfile();
  if (!profile) { showAuthScreen(); return; }

  // Restore settings
  homeCurrency = profile.settings?.currency    || 'USD';
  const aurora = profile.settings?.auroraTheme || 'purple';
  const theme  = profile.settings?.darkMode === false ? 'light' : 'dark';

  applyAuroraTheme(aurora, false);
  applyTheme(theme, false);

  // Show app
  showAppScreen();
  updateUserUI(profile);
  populateCurrencyDropdowns();
  startDatetimeTicker();

  // Fetch rates
  await fetchAndUpdateRates();

  // Load data & render
  refreshAll();
}

// ══════════════════════════════════════
// SCREEN TRANSITIONS
// ══════════════════════════════════════
function showAuthScreen() {
  document.getElementById('auth-screen').classList.remove('hidden');
  document.getElementById('app-screen').classList.add('hidden');
  clearAuthErrors();
  if (datetimeInterval) { clearInterval(datetimeInterval); datetimeInterval = null; }
}

function showAppScreen() {
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-screen').classList.remove('hidden');
}

function onLoginSuccess(user) {
  currentUser = getCurrentSession();
  bootApp();
  showToast(`✨ Welcome back, ${user.name.split(' ')[0]}!`, 'success');
}

// ══════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════
function navigateTo(page) {
  if (currentPage === page) { closeSidebar(); return; }

  // Deactivate old page & nav items
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.bottom-nav-item').forEach(n => n.classList.remove('active'));

  // Activate new page
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  document.querySelectorAll(`[data-page="${page}"]`).forEach(el => el.classList.add('active'));

  // Update top bar title
  const titles = {
    dashboard: 'Dashboard',
    expenses:  'Expenses',
    analytics: 'Analytics',
    settings:  'Settings',
  };
  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = titles[page] || page;

  currentPage = page;
  closeSidebar();

  // Page-specific init
  if (page === 'dashboard') updateDashboard();
  if (page === 'expenses')  renderExpenseList();
  if (page === 'analytics') renderAnalytics();
  if (page === 'settings')  initSettingsPage();
}

// ══════════════════════════════════════
// SIDEBAR
// ══════════════════════════════════════
function toggleSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebar-overlay');
  const hamburger = document.getElementById('hamburger-btn');
  const isOpen   = sidebar.classList.contains('open');
  sidebar.classList.toggle('open', !isOpen);
  overlay.classList.toggle('show', !isOpen);
  hamburger.classList.toggle('open', !isOpen);
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('show');
  document.getElementById('hamburger-btn').classList.remove('open');
}

// ══════════════════════════════════════
// USER UI
// ══════════════════════════════════════
function updateUserUI(profile) {
  const name   = profile?.name  || 'User';
  const email  = profile?.email || '';
  const letter = name.charAt(0).toUpperCase();

  setText('sidebar-name',   name);
  setText('sidebar-email',  email);
  setText('sidebar-avatar', letter);
  setText('top-avatar',     letter);
  setText('profile-avatar', letter);

  const greetingEl = document.getElementById('greeting-text');
  if (greetingEl) {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? '🌅 Good morning' : hour < 17 ? '☀️ Good afternoon' : '🌙 Good evening';
    greetingEl.textContent = `${greeting}, ${name.split(' ')[0]}!`;
  }

  // Settings page fields
  const nameInput = document.getElementById('settings-name');
  if (nameInput) nameInput.value = name;
  const emailInput = document.getElementById('settings-email');
  if (emailInput) emailInput.value = email;

  // Top currency
  setText('top-currency-flag', getCurrencyFlag(homeCurrency));
  setText('top-currency-code', homeCurrency);
}

function startDatetimeTicker() {
  const update = () => {
    const el = document.getElementById('current-datetime');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    }) + ' · ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };
  update();
  datetimeInterval = setInterval(update, 30000);
}

// ══════════════════════════════════════
// DATA REFRESH
// ══════════════════════════════════════
function refreshAll() {
  allExpenses = loadExpenses();
  filteredExpenses = [...allExpenses];
  if (currentPage === 'dashboard') updateDashboard();
  if (currentPage === 'expenses')  renderExpenseList();
  if (currentPage === 'analytics') renderAnalytics();
}

// ══════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════
function updateDashboard() {
  allExpenses = loadExpenses();
  const monthExp = getThisMonthExpenses(allExpenses);
  const topCat   = getTopCategory(monthExp);
  const catMeta  = topCat ? getCategoryMeta(topCat) : null;

  const total     = getTotalSpent(allExpenses);
  const monthTotal = getTotalSpent(monthExp);

  animateValue('total-spent',  total,      homeCurrency);
  animateValue('month-spent',  monthTotal, homeCurrency);

  setText('total-currency-label', homeCurrency);
  setText('month-currency-label', homeCurrency);

  setText('top-category', catMeta ? catMeta.label : 'None');
  setText('top-cat-icon', catMeta ? catMeta.icon  : '🏆');
  animateCount('tx-count', allExpenses.length);

  // Recent expenses (last 5)
  renderRecentExpenses(allExpenses.slice(0, 5));

  // Donut chart
  const donutData = buildDonutData(monthExp);
  const donutCount = document.getElementById('donut-total-val');
  if (donutCount) donutCount.textContent = monthExp.length;
  redrawDonut('donut-chart-main', donutData, 'donut-legend-main');

  // Spending rankings
  renderRankingList(allExpenses);
}

function renderRecentExpenses(expenses) {
  const container = document.getElementById('recent-expenses');
  if (!container) return;

  if (!expenses.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎉</div>
        <p>No expenses yet!<br><span>Tap + to add your first one</span></p>
      </div>`;
    return;
  }

  container.innerHTML = expenses.map(e => buildExpenseItemHTML(e, false)).join('');
}

function renderRankingList(expenses) {
  const container = document.getElementById('ranking-list');
  if (!container) return;

  if (!expenses.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏆</div>
        <p>No rankings yet!<br><span>Add expenses to see where your money goes</span></p>
      </div>`;
    return;
  }

  const grouped = groupByCategory(expenses);
  const sorted = Object.entries(grouped)
    .map(([cat, data]) => ({
      category: cat,
      total: data.total,
      count: data.count
    }))
    .sort((a, b) => b.total - a.total);

  if (!sorted.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏆</div>
        <p>No rankings yet!<br><span>Add expenses to see where your money goes</span></p>
      </div>`;
    return;
  }

  const maxTotal = sorted[0].total || 1;

  container.innerHTML = sorted.map((item, index) => {
    const meta = getCategoryMeta(item.category);
    const rank = index + 1;
    const rankBadge = `<div class="rank-number-badge">${rank}</div>`;

    const percentage = Math.round((item.total / maxTotal) * 100);
    const formattedAmt = formatAmount(item.total, homeCurrency);
    const txLabel = item.count === 1 ? '1 transaction' : `${item.count} transactions`;
    const delay = (index * 0.08).toFixed(2);

    return `
      <div class="ranking-item" style="animation-delay: ${delay}s">
        <div class="rank-badge-wrap">
          ${rankBadge}
        </div>
        <div class="rank-category-icon cat-${item.category}">
          ${meta.icon}
        </div>
        <div class="rank-info">
          <span class="rank-name">${meta.label}</span>
          <span class="rank-count">${txLabel}</span>
        </div>
        <div class="rank-progress-container">
          <div class="rank-progress-bar">
            <div class="rank-progress-fill" style="width: ${percentage}%; background: ${meta.color || 'var(--accent-grad)'}"></div>
          </div>
        </div>
        <div class="rank-amount">
          ${formattedAmt}
        </div>
      </div>`;
  }).join('');
}

// ══════════════════════════════════════
// EXPENSE LIST
// ══════════════════════════════════════
function renderExpenseList() {
  allExpenses = loadExpenses();
  filterExpenses();
}

function filterExpenses() {
  allExpenses = loadExpenses();
  const query    = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
  const category = document.getElementById('filter-category')?.value || '';
  const sort     = document.getElementById('filter-sort')?.value || 'newest';
  const clearBtn = document.getElementById('clear-search-btn');

  if (clearBtn) clearBtn.classList.toggle('visible', query.length > 0);

  let results = [...allExpenses];

  // Filter
  if (query)    results = results.filter(e => e.description.toLowerCase().includes(query) || (e.note || '').toLowerCase().includes(query));
  if (category) results = results.filter(e => e.category === category);

  // Sort
  switch (sort) {
    case 'newest':  results.sort((a,b) => new Date(b.date) - new Date(a.date)); break;
    case 'oldest':  results.sort((a,b) => new Date(a.date) - new Date(b.date)); break;
    case 'highest': results.sort((a,b) => b.amountInHome - a.amountInHome);     break;
    case 'lowest':  results.sort((a,b) => a.amountInHome - b.amountInHome);     break;
  }

  filteredExpenses = results;
  renderExpenseListItems(results);
  renderActiveFilters(query, category);
}

function renderExpenseListItems(expenses) {
  const container = document.getElementById('expense-list');
  if (!container) return;

  if (!expenses.length) {
    container.innerHTML = `
      <div class="empty-state full-empty">
        <div class="empty-icon">💸</div>
        <p>No expenses found.<br><span>Try adjusting your filters or add a new expense!</span></p>
      </div>`;
    return;
  }

  container.innerHTML = expenses.map(e => buildExpenseItemHTML(e, true)).join('');
}

function buildExpenseItemHTML(expense, showActions) {
  const meta = getCategoryMeta(expense.category);
  const dateStr = new Date(expense.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const homeAmtStr = formatAmount(expense.amountInHome, homeCurrency);
  const isOriginal = expense.currency !== homeCurrency;
  const origStr = isOriginal ? `${formatAmount(expense.amount, expense.currency)}` : '';

  const actions = showActions ? `
    <div class="expense-actions">
      <button class="action-btn" onclick="openEditExpense('${expense.id}')" title="Edit">✏️</button>
      <button class="action-btn delete-btn" onclick="openDeleteModal('${expense.id}')" title="Delete">🗑️</button>
    </div>` : '';

  return `
    <div class="expense-item${showActions ? ' full-item' : ''}" role="listitem" onclick="${showActions ? '' : `openEditExpense('${expense.id}')`}">
      <div class="expense-cat-icon cat-${expense.category}" title="${meta.label}">${meta.icon}</div>
      <div class="expense-info">
        <div class="expense-title">${escapeHTML(expense.description)}</div>
        <div class="expense-meta">${meta.label} · ${dateStr}${expense.note ? ' · ' + escapeHTML(expense.note) : ''}</div>
      </div>
      <div class="expense-amount-col">
        <span class="expense-amount">${homeAmtStr}</span>
        ${origStr ? `<span class="expense-original">${origStr}</span>` : ''}
      </div>
      ${actions}
    </div>`;
}

function renderActiveFilters(query, category) {
  const el = document.getElementById('active-filters');
  if (!el) return;
  el.innerHTML = '';
  if (query) {
    el.innerHTML += `<span class="filter-tag">🔍 "${query}" <button onclick="clearSearch()">×</button></span>`;
  }
  if (category) {
    const meta = getCategoryMeta(category);
    el.innerHTML += `<span class="filter-tag">${meta.icon} ${meta.label} <button onclick="clearCategoryFilter()">×</button></span>`;
  }
}

function clearSearch() {
  const input = document.getElementById('search-input');
  if (input) { input.value = ''; filterExpenses(); }
}

function clearCategoryFilter() {
  const sel = document.getElementById('filter-category');
  if (sel) { sel.value = ''; filterExpenses(); }
}

// ══════════════════════════════════════
// ANALYTICS PAGE
// ══════════════════════════════════════
function renderAnalytics() {
  allExpenses = loadExpenses();

  // Monthly bar chart
  const monthly = getMonthlyTotals(allExpenses, 6);
  redrawBarChart('bar-chart', monthly, homeCurrency);

  // Donut (all time)
  const donutData = buildDonutData(allExpenses);
  const totalCount = document.getElementById('analytics-total-val');
  if (totalCount) totalCount.textContent = allExpenses.length;
  redrawDonut('donut-chart-analytics', donutData, 'donut-legend-analytics');

  // Quick stats
  updateQuickStats(allExpenses, monthly);
}

function updateQuickStats(expenses, monthly) {
  const nonZeroMonths = monthly.filter(m => m.total > 0);
  const avgMonth = nonZeroMonths.length ? getTotalSpent(expenses) / nonZeroMonths.length : 0;
  const maxExp   = expenses.length ? Math.max(...expenses.map(e => e.amountInHome)) : 0;
  const avgTx    = expenses.length ? getTotalSpent(expenses) / expenses.length : 0;

  setText('stat-avg',      formatAmount(avgMonth, homeCurrency));
  setText('stat-max',      formatAmount(maxExp,   homeCurrency));
  setText('stat-avg-tx',   formatAmount(avgTx,    homeCurrency));
  setText('stat-months',   nonZeroMonths.length.toString());
}

// ══════════════════════════════════════
// ADD / EDIT EXPENSE MODAL
// ══════════════════════════════════════
let selectedCategory = 'food';

function openAddExpense() {
  selectedCategory = 'food';
  const form = document.getElementById('expense-form');
  if (form) form.reset();

  setText('modal-title-text', 'Add Expense ✨');
  setText('expense-save-label', 'Save Expense ✨');
  setVal('expense-edit-id', '');

  // Default date = today
  setVal('exp-date', new Date().toISOString().split('T')[0]);

  // Reset category highlight
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === 'food');
  });

  // Default currency to home
  setVal('exp-currency', homeCurrency);
  updateExpCurrencySymbol(homeCurrency);

  clearEl('expense-form-error');
  clearConversionPreview();

  openModal('expense-modal');
}

function openEditExpense(id) {
  const expense = getExpenseById(id);
  if (!expense) return;

  selectedCategory = expense.category || 'food';

  setText('modal-title-text', 'Edit Expense ✏️');
  setText('expense-save-label', 'Update Expense ✨');
  setVal('expense-edit-id', id);
  setVal('exp-description', expense.description);
  setVal('exp-amount',      expense.amount);
  setVal('exp-currency',    expense.currency);
  setVal('exp-date',        expense.date);
  setVal('exp-note',        expense.note || '');
  clearEl('expense-form-error');

  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === expense.category);
  });

  updateExpCurrencySymbol(expense.currency);
  updateConversionPreview();
  openModal('expense-modal');
}

function closeExpenseModal() {
  closeModal('expense-modal');
}

async function saveExpense(event) {
  event.preventDefault();
  const errEl = document.getElementById('expense-form-error');
  clearEl('expense-form-error');

  const id          = document.getElementById('expense-edit-id').value;
  const description = document.getElementById('exp-description').value.trim();
  const amountStr   = document.getElementById('exp-amount').value;
  const currency    = document.getElementById('exp-currency').value;
  const date        = document.getElementById('exp-date').value;
  const note        = document.getElementById('exp-note').value.trim();

  // Validate
  if (!description) { errEl.textContent = 'Please enter a description.'; return; }
  const amount = parseFloat(amountStr);
  if (!amountStr || isNaN(amount) || amount <= 0) { errEl.textContent = 'Please enter a valid positive amount.'; return; }
  if (!date) { errEl.textContent = 'Please select a date.'; return; }

  const amountInHome = convertAmount(amount, currency, homeCurrency);

  const saveBtn = document.getElementById('expense-save-btn');
  saveBtn.disabled = true;
  setText('expense-save-label', '...');

  const data = { description, amount, currency, amountInHome, category: selectedCategory, date, note };

  if (id) {
    updateExpense(id, data);
    showToast('✏️ Expense updated!', 'success');
  } else {
    addExpense(data);
    showToast('✨ Expense added!', 'success');
  }

  saveBtn.disabled = false;
  setText('expense-save-label', id ? 'Update Expense ✨' : 'Save Expense ✨');
  closeExpenseModal();
  refreshAll();
}

function selectCategory(btn) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedCategory = btn.dataset.cat;
}

// ── Currency symbol in amount input ──
function onExpCurrencyChange() {
  const sel = document.getElementById('exp-currency');
  if (sel) updateExpCurrencySymbol(sel.value);
  updateConversionPreview();
}

function updateExpCurrencySymbol(code) {
  const el = document.getElementById('exp-currency-symbol');
  if (el) el.textContent = getCurrencySymbol(code);
}

function updateConversionPreview() {
  const amountInput  = document.getElementById('exp-amount');
  const currencyInput = document.getElementById('exp-currency');
  const previewEl    = document.getElementById('conversion-text');
  if (!amountInput || !currencyInput || !previewEl) return;

  const amount   = parseFloat(amountInput.value);
  const currency = currencyInput.value;

  if (!amount || isNaN(amount) || currency === homeCurrency) {
    previewEl.textContent = currency === homeCurrency
      ? `Same as your home currency (${homeCurrency})`
      : 'Enter an amount to see conversion';
    return;
  }

  const converted = convertAmount(amount, currency, homeCurrency);
  const fromStr   = formatAmount(amount, currency);
  const toStr     = formatAmount(converted, homeCurrency);
  previewEl.textContent = `${fromStr} = ${toStr}`;
}

function clearConversionPreview() {
  const el = document.getElementById('conversion-text');
  if (el) el.textContent = 'Enter an amount to see conversion';
}

// ══════════════════════════════════════
// DELETE MODAL
// ══════════════════════════════════════
function openDeleteModal(id) {
  expenseToDelete = id;
  openModal('delete-modal');
}

function closeDeleteModal() {
  expenseToDelete = null;
  closeModal('delete-modal');
}

function confirmDelete() {
  if (!expenseToDelete) return;
  deleteExpense(expenseToDelete);
  expenseToDelete = null;
  closeModal('delete-modal');
  refreshAll();
  showToast('🗑️ Expense deleted', 'info');
}

// ══════════════════════════════════════
// MODAL HELPERS
// ══════════════════════════════════════
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
}

// Close modal on overlay click
document.addEventListener('click', e => {
  ['expense-modal', 'delete-modal'].forEach(id => {
    const el = document.getElementById(id);
    if (el && e.target === el) closeModal(id);
  });
});

// Escape key closes modals
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal('expense-modal');
    closeModal('delete-modal');
  }
});

// ══════════════════════════════════════
// SETTINGS PAGE
// ══════════════════════════════════════
function initSettingsPage() {
  const profile = getCurrentUserProfile();
  if (!profile) return;
  updateUserUI(profile);

  // Restore aurora & theme buttons
  const aurora = profile.settings?.auroraTheme || 'purple';
  const isDark = profile.settings?.darkMode !== false;

  document.querySelectorAll('.aurora-opt').forEach(b => {
    b.classList.toggle('active', b.dataset.aurora === aurora);
  });
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) themeToggle.checked = !isDark; // checked = light mode

  // Currency display
  updateSelectedCurrencyDisplay(homeCurrency);
  updateRateInfo();
}

async function fetchAndUpdateRates() {
  const result = await fetchExchangeRates(homeCurrency);
  updateRateInfo();
  return result;
}

function updateRateInfo() {
  const el = document.getElementById('rate-last-updated');
  if (el) el.textContent = 'Rates: ' + getRatesLastUpdatedText();
}

async function refreshRates() {
  const btn = document.getElementById('refresh-btn');
  if (btn) btn.classList.add('spinning');

  // Clear cache for current currency
  localStorage.removeItem(`spendly_rates_${homeCurrency}`);
  localStorage.removeItem(`spendly_rates_ts_${homeCurrency}`);

  const result = await fetchExchangeRates(homeCurrency);
  if (btn) btn.classList.remove('spinning');

  if (result.success) {
    showToast('🔄 Rates refreshed!', 'success');
  } else {
    showToast('⚠️ Could not fetch rates. Using cached.', 'error');
  }
  updateRateInfo();
  refreshAll();
}

// ── Currency search in settings ──
let currencySearchOpen = false;

function filterCurrencies() {
  const input   = document.getElementById('currency-search');
  const dropdown = document.getElementById('currency-dropdown');
  if (!input || !dropdown) return;

  const query = input.value.toLowerCase().trim();
  const list  = getCurrencyList();
  const shown = query
    ? list.filter(c => c.code.toLowerCase().includes(query) || c.name.toLowerCase().includes(query))
    : list;

  dropdown.innerHTML = shown.slice(0, 40).map(c => `
    <div class="currency-option" onclick="selectHomeCurrency('${c.code}')">
      <span class="cur-flag">${c.flag}</span>
      <div class="cur-info">
        <span class="cur-code">${c.code}</span>
        <span class="cur-name">${c.name}</span>
      </div>
    </div>`).join('');

  dropdown.classList.toggle('hidden', shown.length === 0 && !query);
  if (query && shown.length === 0) {
    dropdown.innerHTML = '<div class="currency-option" style="cursor:default;opacity:0.5">No currencies found</div>';
    dropdown.classList.remove('hidden');
  }
}

document.addEventListener('click', e => {
  const search   = document.getElementById('currency-search');
  const dropdown = document.getElementById('currency-dropdown');
  if (!search || !dropdown) return;
  if (!search.contains(e.target) && !dropdown.contains(e.target)) {
    dropdown.classList.add('hidden');
    search.value = '';
  }
});

document.getElementById('currency-search')?.addEventListener('focus', () => {
  filterCurrencies();
});

async function selectHomeCurrency(code) {
  homeCurrency = code;
  updateSelectedCurrencyDisplay(code);

  // Dismiss dropdown
  const dropdown = document.getElementById('currency-dropdown');
  const search   = document.getElementById('currency-search');
  if (dropdown) dropdown.classList.add('hidden');
  if (search)   search.value = '';

  // Save preference
  updateUserSettings({ currency: code });

  // Fetch new rates
  const btn = document.getElementById('refresh-btn');
  if (btn) btn.classList.add('spinning');
  await fetchExchangeRates(code);
  if (btn) btn.classList.remove('spinning');

  // Recompute all amountInHome values
  recomputeAllAmountsInHome();

  // Update UI
  setText('top-currency-flag', getCurrencyFlag(code));
  setText('top-currency-code', code);
  updateRateInfo();
  refreshAll();
  showToast(`💱 Home currency set to ${code}`, 'success');
}

function recomputeAllAmountsInHome() {
  const expenses = loadExpenses();
  const updated  = expenses.map(e => ({
    ...e,
    amountInHome: convertAmount(e.amount, e.currency, homeCurrency),
  }));
  const key = getExpensesKey();
  if (key) localStorage.setItem(key, JSON.stringify(updated));
}

function updateSelectedCurrencyDisplay(code) {
  setText('sel-currency-flag', getCurrencyFlag(code));
  setText('sel-currency-code', code);
  setText('sel-currency-name', getCurrencyName(code));
}

// ── Profile save ──
function saveProfile() {
  const name = document.getElementById('settings-name')?.value.trim();
  if (!name || name.length < 2) {
    showToast('⚠️ Name must be at least 2 characters', 'error');
    return;
  }
  updateUserProfile({ name });
  currentUser = getCurrentSession();
  const profile = getCurrentUserProfile();
  updateUserUI(profile);
  showToast('✅ Profile saved!', 'success');
}

// ── Theme ──
function toggleTheme() {
  const toggle = document.getElementById('theme-toggle');
  const isDark = !toggle?.checked;
  applyTheme(isDark ? 'dark' : 'light', true);
}

function applyTheme(theme, save = true) {
  document.documentElement.setAttribute('data-theme', theme);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.checked = theme === 'light';
  if (save) updateUserSettings({ darkMode: theme === 'dark' });
  // Redraw charts for new colors
  setTimeout(() => { if (currentPage === 'analytics') renderAnalytics(); }, 50);
}

// ── Aurora theme ──
function setAuroraTheme(theme) {
  applyAuroraTheme(theme, true);
  document.querySelectorAll('.aurora-opt').forEach(b => {
    b.classList.toggle('active', b.dataset.aurora === theme);
  });
}

function applyAuroraTheme(theme, save = true) {
  document.documentElement.setAttribute('data-aurora', theme);
  if (save) updateUserSettings({ auroraTheme: theme });
}

// ── Clear all data ──
function confirmClearData() {
  if (confirm('⚠️ This will permanently delete ALL your expenses. This cannot be undone.\n\nAre you absolutely sure?')) {
    clearUserData();
    refreshAll();
    showToast('🗑️ All data cleared', 'info');
  }
}

// ══════════════════════════════════════
// CURRENCY DROPDOWNS (expense modal)
// ══════════════════════════════════════
function populateCurrencyDropdowns() {
  const select = document.getElementById('exp-currency');
  if (!select) return;

  const list = getCurrencyList();
  select.innerHTML = list.map(c =>
    `<option value="${c.code}"${c.code === homeCurrency ? ' selected' : ''}>${c.flag} ${c.code} — ${c.name}</option>`
  ).join('');
}

// ══════════════════════════════════════
// TOAST NOTIFICATIONS
// ══════════════════════════════════════
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 350);
  }, 3000);
}

// ══════════════════════════════════════
// NUMBER ANIMATION
// ══════════════════════════════════════
function animateValue(elId, targetValue, currency) {
  const el = document.getElementById(elId);
  if (!el) return;

  const sym    = getCurrencySymbol(currency);
  const start  = 0;
  const dur    = 900;
  const t0     = performance.now();

  function tick(now) {
    const progress = Math.min((now - t0) / dur, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    const current  = start + (targetValue - start) * ease;

    const noDecimal = ['JPY','KRW','VND','IDR','HUF','CLP'];
    const d = noDecimal.includes(currency) ? 0 : 2;
    el.textContent = sym + current.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function animateCount(elId, targetValue) {
  const el  = document.getElementById(elId);
  if (!el) return;
  const dur = 700;
  const t0  = performance.now();

  function tick(now) {
    const progress = Math.min((now - t0) / dur, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(targetValue * ease).toString();
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ══════════════════════════════════════
// UTILITY HELPERS
// ══════════════════════════════════════
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function setVal(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value;
}

function clearEl(id) {
  const el = document.getElementById(id);
  if (el) el.textContent = '';
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ══════════════════════════════════════
// WINDOW RESIZE — redraw charts
// ══════════════════════════════════════
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (currentPage === 'analytics') renderAnalytics();
    if (currentPage === 'dashboard') updateDashboard();
  }, 250);
});
