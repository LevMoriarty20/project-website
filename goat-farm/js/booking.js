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
  const payButton = document.getElementById('payBalance');
  const cancelButton = document.getElementById('cancelBooking');

  const updateActionButtons = (b) => {
    const isPending = b.status === 'Menunggu';
    const isDp = String(b.status).startsWith('DP');
    const isLunas = b.status === 'Lunas';
    const isBatal = b.status === 'Dibatalkan';
    const done = isLunas || isBatal;
    if (confirmButton) {
      confirmButton.disabled = done || !isPending;
      confirmButton.textContent = isPending ? 'Konfirmasi DP' : 'DP telah dikonfirmasi';
    }
    if (payButton) {
      payButton.disabled = done || !isDp;
      payButton.textContent = isDp ? 'Bayar Pelunasan' : 'Lunas';
    }
    if (cancelButton) {
      cancelButton.disabled = done;
      cancelButton.textContent = 'Batalkan Booking';
    }
  };

  const persist = (updated) => {
    const bookings = getBookings();
    const index = bookings.findIndex((item) => item.id === updated.id);
    if (index < 0) {
      showToast('Data booking tidak ditemukan.', 'error');
      return false;
    }
    bookings[index] = updated;
    try {
      writeStore(storageKeys.bookings, bookings);
      return true;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  };

  const restoreGoatAvailability = (b) => {
    const goats = getGoats();
    const goat = goats.find((item) => item.name === b.goat);
    if (goat && goat.status === 'Booked') {
      goat.status = 'Tersedia';
      writeStore(storageKeys.goats, goats);
    }
  };

  if (confirmButton) {
    confirmButton.addEventListener('click', () => {
      if (booking.status !== 'Menunggu') {
        showToast('Status booking ini sudah diperbarui.');
        return;
      }
      const updated = { ...booking, status: 'DP 30%' };
      if (persist(updated)) {
        Object.assign(booking, updated);
        renderBookingDetail(booking);
        showToast('Pembayaran DP berhasil dikonfirmasi.');
      }
    });
  }

  if (payButton) {
    payButton.addEventListener('click', () => {
      if (!String(booking.status).startsWith('DP')) {
        showToast('Pelunasan hanya tersedia setelah DP dikonfirmasi.');
        return;
      }
      const updated = { ...booking, status: 'Lunas' };
      if (persist(updated)) {
        Object.assign(booking, updated);
        renderBookingDetail(booking);
        showToast('Pembayaran pelunasan berhasil. Terima kasih.');
      }
    });
  }

  if (cancelButton) {
    cancelButton.addEventListener('click', () => {
      if (booking.status === 'Lunas' || booking.status === 'Dibatalkan') {
        showToast('Booking ini tidak dapat dibatalkan.');
        return;
      }
      if (!window.confirm(`Batalkan booking ${booking.id}?`)) return;
      const updated = { ...booking, status: 'Dibatalkan' };
      if (persist(updated)) {
        Object.assign(booking, updated);
        restoreGoatAvailability(booking);
        renderBookingDetail(booking);
        showToast('Booking berhasil dibatalkan.');
      }
    });
  }
};

initShared();
initBookingDetail();
