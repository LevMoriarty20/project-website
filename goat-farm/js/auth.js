import { storageKeys } from './store.js';

export const DEMO_ACCOUNT = {
  email: 'admin@kambingkamil.id',
  password: 'admin123'
};

const AUTH_FLAG = 'kambingKamilLogin';
const SESSION_KEYS = [storageKeys.auth, AUTH_FLAG];

const safeParse = (value) => {
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
};

const readSessionValue = (storage) => {
  try {
    const raw = storage.getItem(storageKeys.auth);
    return raw ? safeParse(raw) : null;
  } catch (error) {
    console.error('Sesi login tidak dapat dibaca.', error);
    return null;
  }
};

export const getSession = () => {
  if (typeof window === 'undefined') return null;
  const persistent = readSessionValue(window.localStorage);
  if (persistent) return persistent;
  return readSessionValue(window.sessionStorage);
};

export const isAuthenticated = () => {
  if (getSession()) return true;
  try {
    return window.localStorage.getItem(AUTH_FLAG) === 'true' || window.sessionStorage.getItem(AUTH_FLAG) === 'true';
  } catch (error) {
    return false;
  }
};

const clearSession = () => {
  try {
    SESSION_KEYS.forEach((key) => {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Sesi login tidak dapat dibersihkan.', error);
  }
};

export const signIn = (email, remember) => {
  const auth = { email, name: 'Admin', signedInAt: new Date().toISOString() };
  const target = remember ? window.localStorage : window.sessionStorage;
  const other = remember ? window.sessionStorage : window.localStorage;
  clearSession();
  target.setItem(storageKeys.auth, JSON.stringify(auth));
  target.setItem(AUTH_FLAG, 'true');
  other.removeItem(storageKeys.auth);
  other.removeItem(AUTH_FLAG);
  return auth;
};

export const signOut = () => {
  clearSession();
};

export const getSafeNextPage = (fallback = 'admin.html') => {
  const next = new URLSearchParams(window.location.search).get('next');
  if (!next) return fallback;
  if (/^[a-z][a-z0-9+.-]*:/i.test(next) || next.startsWith('//') || next.includes('..')) return fallback;
  return next;
};

export const requireAdmin = () => {
  if (isAuthenticated()) return true;
  const current = `${window.location.pathname.split('/').pop() || 'admin.html'}${window.location.search}`;
  window.location.replace(`login.html?next=${encodeURIComponent(current)}`);
  return false;
};

export const redirectIfAuthenticated = () => {
  if (isAuthenticated()) {
    window.location.replace(getSafeNextPage());
    return true;
  }
  return false;
};

export const initLoginForm = () => {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;
  if (redirectIfAuthenticated()) return;

  const emailInput = loginForm.elements.namedItem('email');
  const passwordInput = loginForm.elements.namedItem('password');
  const feedback = document.getElementById('loginFeedback');
  const submitButton = loginForm.querySelector('button[type="submit"]');

  const setFeedback = (message) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.hidden = !message;
  };

  const clearInvalidState = (input) => {
    input.removeAttribute('aria-invalid');
    setFeedback('');
  };

  emailInput?.addEventListener('input', () => clearInvalidState(emailInput));
  passwordInput?.addEventListener('input', () => clearInvalidState(passwordInput));

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailInput?.setAttribute('aria-invalid', 'true');
      emailInput?.focus();
      setFeedback('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      passwordInput?.setAttribute('aria-invalid', 'true');
      passwordInput?.focus();
      setFeedback('Password minimal 6 karakter.');
      return;
    }
    if (email !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
      setFeedback('Email atau password tidak sesuai. Periksa kembali lalu coba lagi.');
      if (submitButton) {
        submitButton.textContent = 'Login gagal';
        setTimeout(() => { submitButton.textContent = 'Masuk'; }, 1800);
      }
      return;
    }

    try {
      signIn(email, Boolean(formData.get('remember')));
      window.location.href = getSafeNextPage();
    } catch (error) {
      setFeedback('Sesi tidak dapat disimpan di browser ini. Aktifkan penyimpanan lalu coba lagi.');
      console.error('Sesi login gagal disimpan.', error);
    }
  });
};
