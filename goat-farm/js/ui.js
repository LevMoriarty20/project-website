// Komponen UI bersama: toast, tema, navigasi, animasi, helper tampilan.
const showToast = (message, type = 'success') => {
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
  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => toast.classList.remove('show'), 3000);
};

const setTheme = (theme) => {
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

const initializeTheme = () => {
  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(storageKeys.theme) || 'light';
  } catch (error) {
    console.error('Preferensi tema tidak dapat dibaca.', error);
  }
  setTheme(savedTheme === 'dark' ? 'dark' : 'light');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'themeToggle';
  toggle.className = 'theme-toggle';
  toggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.body.append(toggle);
  setTheme(savedTheme === 'dark' ? 'dark' : 'light');
};

initializeTheme();
synchronizeInventoryStatus();

const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

if (navToggle && navMenu) {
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
}

const revealElements = document.querySelectorAll('.reveal');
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


const statusClass = (status) => {
  if (status === 'Tersedia') return 'available';
  if (status === 'Terjual' || status === 'Lunas' || status === 'Dibatalkan') return 'sold';
  if (status === 'Booked' || status.startsWith('DP')) return 'booked';
  return 'pending';
};

const compactCurrency = (amount) => {
  if (amount >= 1000000) return `Rp ${(amount / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })}Jt`;
  return formatCurrency(amount);
};

const getDailySales = (transactions) => {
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

const renderSalesChart = (chart, labels, emptyState, transactions, caption) => {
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


// Gambar eksternal yang gagal dimuat diganti placeholder agar layout tidak rusak.
const IMAGE_PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="100%" height="100%" fill="#e5e7eb"/>' +
  '<text x="50%" y="50%" fill="#6b7280" font-family="sans-serif" font-size="24" text-anchor="middle">Foto belum tersedia</text></svg>'
);
document.addEventListener('error', (event) => {
  const image = event.target;
  if (image instanceof HTMLImageElement && !image.dataset.fallback) {
    image.dataset.fallback = 'true';
    image.src = IMAGE_PLACEHOLDER;
  }
}, true);
