import {
  getGoats,
  getBookings,
  getTransactions,
  storageKeys,
  writeStore
} from './store.js';
import { formatCurrency, showToast } from './ui.js';

const productModal = document.getElementById('productModal');
const modalTitle = document.getElementById('modalTitle');
const modalOrderButton = document.querySelector('.modal-order');

const closeProductModal = () => {
  if (!productModal) return;
  productModal.classList.add('hidden');
  productModal.setAttribute('aria-hidden', 'true');
};

const bindDetailButtons = () => {
  document.querySelectorAll('.btn-detail').forEach((button) => {
    button.addEventListener('click', () => {
      const params = new URLSearchParams({
        goat: button.dataset.goat || 'Kambing pilihan',
        price: button.dataset.price || 'Rp 0',
        desc: button.dataset.desc || ''
      });
      window.location.href = `detail.html?${params.toString()}`;
    });
  });
};

export const selectBookingGoat = (goat) => {
  const bookingSelect = document.querySelector('select[name="goat"]');
  if (!bookingSelect) return false;
  const option = Array.from(bookingSelect.options).find((item) => item.value === goat || item.textContent === goat);
  if (!option || option.disabled) return false;
  bookingSelect.value = option.value;
  bookingSelect.focus();
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
};

const bindOrderButtons = () => {
  document.querySelectorAll('.btn-order').forEach((button) => {
    button.addEventListener('click', () => {
      const goat = button.dataset.goat || 'Kambing pilihan';
      if (selectBookingGoat(goat)) showToast(`${goat} dipilih untuk booking.`);
      else showToast(`${goat} tidak tersedia untuk booking saat ini.`, 'error');
    });
  });
};

const initProductModal = () => {
  if (modalOrderButton) {
    modalOrderButton.addEventListener('click', () => {
      const goat = modalTitle?.textContent || 'Kambing pilihan';
      closeProductModal();
      if (selectBookingGoat(goat)) showToast(`${goat} berhasil dipilih.`);
      else showToast(`${goat} tidak tersedia untuk booking saat ini.`, 'error');
    });
  }

  if (!productModal) return;
  productModal.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.dataset.close === 'true') closeProductModal();
  });
  productModal.querySelector('.modal-close')?.addEventListener('click', closeProductModal);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !productModal.classList.contains('hidden')) closeProductModal();
  });
};

export const renderPublicCatalog = () => {
  if (!document.querySelector('.product-card')) return;
  const goats = getGoats();
  let availableCount = 0;
  document.querySelectorAll('.product-card').forEach((card) => {
    const name = card.querySelector('h3')?.textContent.trim();
    const goat = goats.find((item) => item.name === name);
    const button = card.querySelector('.btn-order');
    if (!button || !name) return;
    const isAvailable = goat?.status === 'Tersedia';
    card.hidden = !isAvailable;
    if (isAvailable) availableCount += 1;
    let availability = card.querySelector('.stock-indicator');
    if (!availability) {
      availability = document.createElement('span');
      availability.className = 'stock-indicator';
      card.querySelector('.product-meta')?.append(availability);
    }
    const status = goat?.status || 'Tidak terdaftar';
    availability.textContent = status;
    availability.className = `stock-indicator ${isAvailable ? 'available' : 'unavailable'}`;
    button.disabled = !isAvailable;
    button.textContent = button.disabled ? status : 'Pesan';
    if (goat) {
      button.dataset.goat = goat.name;
      const price = card.querySelector('.product-footer > strong');
      if (price) price.textContent = formatCurrency(Number(goat.price));
      const detailButton = card.querySelector('.btn-detail');
      if (detailButton) {
        detailButton.dataset.goat = goat.name;
        detailButton.dataset.price = formatCurrency(Number(goat.price));
      }
    }
  });
  const emptyState = document.getElementById('catalogEmptyState');
  if (emptyState) emptyState.hidden = availableCount > 0;
};

const initBookingForm = () => {
  const bookingForm = document.getElementById('bookingForm');
  if (!bookingForm) return;

  const goatSelect = bookingForm.querySelector('select[name="goat"]');
  const deliveryDate = bookingForm.querySelector('input[name="date"]');
  if (deliveryDate) {
    const today = new Date();
    deliveryDate.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  }
  if (goatSelect) {
    const placeholder = goatSelect.querySelector('option[value=""]');
    const availableGoats = getGoats().filter((goat) => goat.status === 'Tersedia');
    goatSelect.replaceChildren(placeholder || new Option('-- Pilih kambing --', ''));
    availableGoats.forEach((goat) => {
      const option = document.createElement('option');
      option.value = goat.name;
      option.textContent = `${goat.name} • ${formatCurrency(Number(goat.price))}`;
      goatSelect.append(option);
    });
    if (!availableGoats.length) {
      const option = document.createElement('option');
      option.disabled = true;
      option.value = '';
      option.textContent = 'Belum ada kambing tersedia';
      goatSelect.append(option);
    }
  }

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(bookingForm);
    const booking = {
      id: `BK-${Date.now()}`,
      name: String(formData.get('name') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      goat: String(formData.get('goat') || ''),
      date: String(formData.get('date') || ''),
      method: String(formData.get('method') || 'DP'),
      status: 'Menunggu',
      createdAt: new Date().toISOString()
    };
    try {
      const bookings = getBookings();
      const goats = getGoats();
      const selectedGoat = goats.find((goat) => goat.name === booking.goat);
      if (selectedGoat && selectedGoat.status !== 'Tersedia') {
        showToast(`${booking.goat} sudah tidak tersedia. Silakan pilih kambing lain.`, 'error');
        return;
      }
      bookings.unshift(booking);
      writeStore(storageKeys.bookings, bookings);
      if (selectedGoat && selectedGoat.status === 'Tersedia') {
        selectedGoat.status = 'Booked';
        writeStore(storageKeys.goats, goats);
      }
      renderPublicCatalog();
      bookingForm.reset();
      showToast(`Terima kasih, ${booking.name}! Booking ${booking.goat} berhasil disimpan di perangkat ini.`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
};

export const initCatalog = () => {
  renderPublicCatalog();
  bindDetailButtons();
  bindOrderButtons();
  initProductModal();
  initBookingForm();

  window.addEventListener('storage', (event) => {
    if (![storageKeys.goats, storageKeys.bookings, storageKeys.transactions].includes(event.key)) return;
    renderPublicCatalog();
    const goatSelect = document.querySelector('#bookingForm select[name="goat"]');
    if (goatSelect) {
      const placeholder = goatSelect.querySelector('option[value=""]');
      const selected = goatSelect.value;
      goatSelect.replaceChildren(placeholder || new Option('-- Pilih kambing --', ''));
      getGoats().filter((goat) => goat.status === 'Tersedia').forEach((goat) => {
        const option = new Option(`${goat.name} • ${formatCurrency(Number(goat.price))}`, goat.name);
        goatSelect.append(option);
      });
      if (Array.from(goatSelect.options).some((option) => option.value === selected)) goatSelect.value = selected;
    }
  });
};
