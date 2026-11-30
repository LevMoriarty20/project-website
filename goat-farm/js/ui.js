import { storageKeys, synchronizeInventoryStatus } from './store.js';
import { signOut } from './auth.js';

export const formatCurrency = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
}).format(value);

export const compactCurrency = (amount) => {
  if (amount >= 1000000) return `Rp ${(amount / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })}Jt`;
  return formatCurrency(amount);
};

export const statusClass = (status) => {
  if (status === 'Tersedia') return 'available';
  if (status === 'Terjual' || status === 'Lunas') return 'sold';
  if (status === 'Booked' || String(status).startsWith('DP')) return 'booked';
  if (status === 'Dibatalkan') return 'cancelled';
  return 'pending';
};

let toastTimeoutId;

export const showToast = (message, type = 'success') => {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add('show');
  clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => toast.classList.remove('show'), 3000);
};

export const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(storageKeys.theme, theme);
  } catch (error) {
    console.error('Preferensi tema tidak dapat disimpan.', error);
  }
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const isDark = theme === 'dark';
    themeToggle.textContent = isDark ? '☀️ Tema terang' : '🌙 Tema gelap';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap');
  }
};

export const initializeTheme = () => {
  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(storageKeys.theme) || 'light';
  } catch (error) {
    console.error('Preferensi tema tidak dapat dibaca.', error);
  }
  const theme = savedTheme === 'dark' ? 'dark' : 'light';
  setTheme(theme);

  if (document.getElementById('themeToggle')) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'themeToggle';
  toggle.className = 'theme-toggle';
  toggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.body.append(toggle);
  setTheme(theme);
};

export const initNavigation = () => {
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (!navToggle || !navMenu) return;

  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
};

export const initReveal = () => {
  const revealElements = document.querySelectorAll('.reveal:not(.is-visible)');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }
};

export const initLogout = () => {
  document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', () => {
      signOut();
      window.location.href = 'login.html';
    });
  });
};

export const initShared = () => {
  initializeTheme();
  synchronizeInventoryStatus();
  initNavigation();
  initReveal();
  initLogout();
};

export const getDailySales = (transactions) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const totals = Array(7).fill(0);
  transactions.forEach((transaction) => {
    const date = new Date(transaction.createdAt);
    if (Number.isNaN(date.getTime())) return;
    date.setHours(0, 0, 0, 0);
    const daysAgo = Math.round((today.getTime() - date.getTime()) / 86400000);
    if (daysAgo >= 0 && daysAgo < 7) totals[6 - daysAgo] += Number(transaction.subtotal || transaction.total || 0);
  });
  return { totals, today };
};

export const renderSalesChart = (chart, labels, emptyState, transactions, caption) => {
  if (!chart) return;
  const { totals, today } = getDailySales(transactions);
  const maxTotal = Math.max(...totals);
  const hasSales = totals.some((total) => total > 0);
  chart.classList.toggle('is-empty', !hasSales);
  chart.querySelectorAll('span').forEach((bar, index) => {
    const height = maxTotal ? Math.max(12, (totals[index] / maxTotal) * 100) : 0;
    bar.style.height = `${height}%`;
    bar.setAttribute('aria-label', formatCurrency(totals[index]));
  });
  if (labels) {
    labels.replaceChildren();
    totals.forEach((_total, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const label = document.createElement('span');
      label.textContent = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(date);
      labels.append(label);
    });
  }
  if (emptyState) emptyState.hidden = hasSales;
  if (caption) caption.textContent = hasSales ? '7 hari terakhir' : 'Belum ada penjualan';
};
