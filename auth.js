/* ═══════════════════════════════════════════════════════
   AUTH.JS — User Authentication (localStorage-based)
   Supports multiple users, hashed passwords via SubtleCrypto
═══════════════════════════════════════════════════════ */

'use strict';

const DB_USERS_KEY   = 'spendly_users';
const DB_SESSION_KEY = 'spendly_session';

// ── Hash password using SHA-256 (Web Crypto API) ──
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data    = encoder.encode(password + 'spendly_salt_2024');
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  const hashArr = Array.from(new Uint8Array(hashBuf));
  return hashArr.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Get all users from localStorage ──
function getAllUsers() {
  try {
    return JSON.parse(localStorage.getItem(DB_USERS_KEY) || '{}');
  } catch { return {}; }
}

// ── Save users to localStorage ──
function saveUsers(users) {
  localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
}

// ── Register a new user ──
async function registerUser(name, email, password) {
  const users = getAllUsers();
  const key   = email.toLowerCase().trim();

  if (!name || name.trim().length < 2)
    return { success: false, error: 'Name must be at least 2 characters.' };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { success: false, error: 'Please enter a valid email address.' };
  if (!password || password.length < 6)
    return { success: false, error: 'Password must be at least 6 characters.' };
  if (users[key])
    return { success: false, error: 'An account with this email already exists.' };

  const hash = await hashPassword(password);
  const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);

  users[key] = {
    id:           userId,
    name:         name.trim(),
    email:        key,
    passwordHash: hash,
    createdAt:    new Date().toISOString(),
    settings: {
      currency:    'USD',
      auroraTheme: 'purple',
      darkMode:    true,
    }
  };
  saveUsers(users);

  // Auto-login after register
  setSession({ id: userId, name: name.trim(), email: key });
  return { success: true, user: users[key] };
}

// ── Login existing user ──
async function loginUser(email, password) {
  const users = getAllUsers();
  const key   = email.toLowerCase().trim();

  if (!email || !password)
    return { success: false, error: 'Please fill in all fields.' };

  const user = users[key];
  if (!user)
    return { success: false, error: 'No account found with this email.' };

  const hash = await hashPassword(password);
  if (hash !== user.passwordHash)
    return { success: false, error: 'Incorrect password. Please try again.' };

  setSession({ id: user.id, name: user.name, email: key });
  return { success: true, user };
}

// ── Session management ──
function setSession(userInfo) {
  localStorage.setItem(DB_SESSION_KEY, JSON.stringify(userInfo));
}

function getCurrentSession() {
  try {
    return JSON.parse(localStorage.getItem(DB_SESSION_KEY) || 'null');
  } catch { return null; }
}

function clearSession() {
  localStorage.removeItem(DB_SESSION_KEY);
}

// ── Get full user profile from users DB by session ──
function getCurrentUserProfile() {
  const session = getCurrentSession();
  if (!session) return null;
  const users = getAllUsers();
  return users[session.email] || null;
}

// ── Update user profile ──
function updateUserProfile(updates) {
  const session = getCurrentSession();
  if (!session) return { success: false, error: 'Not logged in.' };
  const users = getAllUsers();
  const key   = session.email;
  if (!users[key]) return { success: false, error: 'User not found.' };

  users[key] = { ...users[key], ...updates };
  saveUsers(users);

  // Update session name if changed
  if (updates.name) {
    setSession({ ...session, name: updates.name });
  }
  return { success: true };
}

// ── Update user settings ──
function updateUserSettings(settings) {
  const session = getCurrentSession();
  if (!session) return;
  const users = getAllUsers();
  const key   = session.email;
  if (!users[key]) return;
  users[key].settings = { ...users[key].settings, ...settings };
  saveUsers(users);
}

// ── Logout ──
function logoutUser() {
  clearSession();
}

// ── Clear all user data (expenses) ──
function clearUserData() {
  const session = getCurrentSession();
  if (!session) return;
  localStorage.removeItem(`spendly_expenses_${session.id}`);
}

// ═══════════════════════════════════════
// UI HANDLERS (called from HTML)
// ═══════════════════════════════════════

function switchForm(target) {
  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  clearAuthErrors();

  if (target === 'register') {
    loginForm.classList.remove('active');
    registerForm.classList.add('active');
  } else {
    registerForm.classList.remove('active');
    loginForm.classList.add('active');
  }
}

function clearAuthErrors() {
  const loginErr = document.getElementById('login-error');
  const regErr   = document.getElementById('register-error');
  if (loginErr) loginErr.textContent = '';
  if (regErr)   regErr.textContent   = '';
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === 'password') {
    input.type  = 'text';
    btn.textContent = '🙈';
  } else {
    input.type  = 'password';
    btn.textContent = '👁️';
  }
}

async function handleLogin() {
  const btn      = document.getElementById('login-btn');
  const errEl    = document.getElementById('login-error');
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  errEl.textContent = '';
  btn.disabled      = true;
  btn.innerHTML     = '<span class="spinner"></span>';

  const result = await loginUser(email, password);

  btn.disabled  = false;
  btn.innerHTML = '<span>Sign In</span><span class="btn-arrow">→</span>';

  if (result.success) {
    onLoginSuccess(result.user);
  } else {
    errEl.textContent = result.error;
  }
}

async function handleRegister() {
  const btn      = document.getElementById('register-btn');
  const errEl    = document.getElementById('register-error');
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  errEl.textContent = '';
  btn.disabled      = true;
  btn.innerHTML     = '<span class="spinner"></span>';

  const result = await registerUser(name, email, password);

  btn.disabled  = false;
  btn.innerHTML = '<span>Create Account</span><span class="btn-arrow">✨</span>';

  if (result.success) {
    onLoginSuccess(result.user);
  } else {
    errEl.textContent = result.error;
  }
}

function handleLogout() {
  logoutUser();
  showAuthScreen();
  showToast('👋 Signed out successfully', 'info');
}

// Allow pressing Enter on password fields
document.addEventListener('DOMContentLoaded', () => {
  const loginPwd = document.getElementById('login-password');
  const regPwd   = document.getElementById('reg-password');
  if (loginPwd) loginPwd.addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });
  if (regPwd)   regPwd.addEventListener('keydown',   e => { if (e.key === 'Enter') handleRegister(); });

  const loginEmail = document.getElementById('login-email');
  if (loginEmail) loginEmail.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('login-password').focus(); });
});
