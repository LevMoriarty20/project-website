// Autentikasi admin (demo, sisi klien). Dimuat di <head> agar guard berjalan sebelum halaman tampil.
const AUTH_KEY = 'kk.auth';
const LEGACY_AUTH_KEY = 'kambingKamilLogin';
const ADMIN_ACCOUNT = { email: 'admin@kambingkamil.id', password: 'admin123' };

const readSession = () => {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
    const session = raw ? JSON.parse(raw) : null;
    return session && session.email === ADMIN_ACCOUNT.email ? session : null;
  } catch (error) {
    console.error('Sesi login tidak dapat dibaca.', error);
    return null;
  }
};

const isLoggedIn = () => readSession() !== null;

// Dipanggil di <head> halaman admin: tanpa sesi, pengunjung dialihkan ke login.
const requireAdmin = () => {
  if (isLoggedIn()) return;
  document.documentElement.style.visibility = 'hidden';
  window.location.replace('login.html');
};

const logout = () => {
  [localStorage, sessionStorage].forEach((storage) => {
    try {
      storage.removeItem(AUTH_KEY);
      storage.removeItem(LEGACY_AUTH_KEY);
    } catch (error) {
      console.error('Sesi tidak dapat dihapus.', error);
    }
  });
  window.location.replace('login.html');
};

const showLoginError = (message) => {
  const feedback = document.getElementById('loginFeedback');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.hidden = false;
};

const handleLoginSubmit = (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  if (email !== ADMIN_ACCOUNT.email || password !== ADMIN_ACCOUNT.password) {
    showLoginError('Email atau password tidak sesuai. Periksa kembali lalu coba lagi.');
    return;
  }
  const session = JSON.stringify({ email, name: 'Admin', signedInAt: new Date().toISOString() });
  try {
    const remember = Boolean(formData.get('remember'));
    const [keep, drop] = remember ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    keep.setItem(AUTH_KEY, session);
    drop.removeItem(AUTH_KEY);
    window.location.href = 'admin.html';
  } catch (error) {
    console.error('Sesi login gagal disimpan.', error);
    showLoginError('Sesi tidak dapat disimpan di browser ini. Aktifkan penyimpanan lalu coba lagi.');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    if (isLoggedIn()) window.location.replace('admin.html');
    loginForm.addEventListener('submit', handleLoginSubmit);
  }

  // Halaman admin tanpa tombol keluar mendapat tautan keluar di sidebar.
  if (document.body.hasAttribute('data-admin') && !document.querySelector('[data-logout]')) {
    const nav = document.querySelector('aside nav');
    if (nav) {
      const link = document.createElement('a');
      link.href = '#';
      link.dataset.logout = '';
      link.textContent = 'Keluar';
      nav.append(link);
    }
  }
  document.querySelectorAll('[data-logout]').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();
      logout();
    });
  });
});
