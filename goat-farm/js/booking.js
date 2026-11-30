import { getBookings, getGoats, storageKeys, writeStore } from './store.js';
import { formatCurrency, initShared, showToast, statusClass } from './ui.js';

const renderBookingDetail = (booking) => {
  const values = {
    bookingId: booking.id,
    bookingName: booking.name,
    bookingPhone: booking.phone || 'Belum dicantumkan',
    bookingGoat: booking.goat,
    bookingDate: booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '—',
    deliveryDate: booking.date ? new Date(`${booking.date}T00:00:00`).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });
  const status = document.getElementById('bookingStatus');
  if (status) {
    status.textContent = booking.status;
    status.className = `status-badge ${statusClass(booking.status)}`;
  }
  const goatRecord = getGoats().find((item) => item.name === booking.goat);
  const price = Number(goatRecord?.price || 0);
  const dp = String(booking.status).startsWith('DP') ? Math.round(price * 0.3) : booking.status === 'Lunas' ? price : 0;
  const totalEl = document.getElementById('bookingTotal');
  const dpEl = document.getElementById('bookingDP');
  const balanceEl = document.getElementById('bookingBalance');
  const paidDP = document.getElementById('bookingPaidDP');
  if (totalEl && price) totalEl.textContent = formatCurrency(price);
  if (dpEl && price) dpEl.textContent = formatCurrency(dp);
  if (balanceEl && price) balanceEl.textContent = formatCurrency(Math.max(0, price - dp));
  if (paidDP && price) paidDP.textContent = formatCurrency(dp);
  const timelineDP = document.getElementById('timelineDP');
  const timelineBalance = document.getElementById('timelineBalance');
  if (String(booking.status).startsWith('DP') || booking.status === 'Lunas') timelineDP?.classList.add('done');
  else timelineDP?.classList.remove('done');
  if (booking.status === 'Lunas') {
    timelineBalance?.classList.add('done');
    timelineBalance?.classList.remove('active');
    if (timelineBalance) timelineBalance.textContent = 'Lunas';
  } else {
    timelineBalance?.classList.remove('done');
    timelineBalance?.classList.add('active');
    if (timelineBalance) timelineBalance.textContent = 'Menunggu pelunasan';
  }
  const confirmButton = document.getElementById('confirmBooking');
  if (confirmButton) {
    confirmButton.disabled = booking.status !== 'Menunggu';
    if (confirmButton.disabled) confirmButton.textContent = 'DP telah dikonfirmasi';
  }
};

export const initBookingDetail = () => {
  const bookingDetail = document.getElementById('bookingDetail');
  if (!bookingDetail) return;

  const bookingId = new URLSearchParams(window.location.search).get('id') || 'BK-2026-018';
  const booking = getBookings().find((item) => item.id === bookingId) || getBookings()[0];
  if (!booking) return;
  renderBookingDetail(booking);

  document.getElementById('confirmBooking')?.addEventListener('click', () => {
    if (booking.status !== 'Menunggu') {
      showToast('Status booking ini sudah diperbarui.');
      return;
    }
    const bookings = getBookings();
    const target = bookings.find((item) => item.id === booking.id);
    if (!target) {
      showToast('Data booking tidak ditemukan.', 'error');
      return;
    }
    target.status = 'DP 30%';
    try {
      writeStore(storageKeys.bookings, bookings);
      renderBookingDetail(target);
      showToast('Pembayaran DP berhasil dikonfirmasi.');
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
};

initShared();
initBookingDetail();
