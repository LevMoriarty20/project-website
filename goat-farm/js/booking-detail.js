// Detail booking: konfirmasi DP, pelunasan (tercatat ke laporan), dan pembatalan.
const bookingDetail = document.getElementById('bookingDetail');
if (bookingDetail) {
  const requestedId = new URLSearchParams(window.location.search).get('id');
  const booking = getBookings().find((item) => item.id === requestedId) || getBookings()[0];
  const confirmButton = document.getElementById('confirmBooking');
  const settleButton = document.getElementById('settleBooking');
  const cancelButton = document.getElementById('cancelBooking');
  const dateFormat = { day: '2-digit', month: 'long', year: 'numeric' };

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  const renderBookingDetail = () => {
    const status = booking.status;
    const isDp = String(status).startsWith('DP');
    const isSettled = status === 'Lunas';
    const isCancelled = status === 'Dibatalkan';
    const goat = getGoats().find((item) => item.name === booking.goat);
    const price = Number(goat?.price || 0);
    const paid = isCancelled ? 0 : isSettled ? price : isDp ? Math.round(price * DP_RATE) : 0;

    setText('bookingId', booking.id);
    setText('bookingName', booking.name);
    setText('bookingPhone', booking.phone || 'Belum dicantumkan');
    setText('bookingGoat', booking.goat);
    setText('bookingDate', booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('id-ID', dateFormat) : '—');
    setText('deliveryDate', booking.date ? new Date(`${booking.date}T00:00:00`).toLocaleDateString('id-ID', dateFormat) : '—');
    setText('bookingTotal', formatCurrency(price));
    setText('bookingDP', formatCurrency(paid));
    setText('bookingPaidDP', formatCurrency(paid));
    setText('bookingBalance', formatCurrency(isCancelled ? 0 : Math.max(0, price - paid)));

    const badge = document.getElementById('bookingStatus');
    if (badge) {
      badge.textContent = status;
      badge.className = `status-badge ${statusClass(status)}`;
    }
    const timelineDP = document.getElementById('timelineDP');
    const timelineBalance = document.getElementById('timelineBalance');
    timelineDP?.classList.toggle('done', isDp || isSettled);
    timelineBalance?.classList.toggle('done', isSettled);
    timelineBalance?.classList.toggle('active', !isSettled && !isCancelled);
    if (timelineBalance) {
      timelineBalance.textContent = isSettled ? 'Lunas' : isCancelled ? 'Dibatalkan' : 'Menunggu pelunasan';
    }

    if (confirmButton) {
      confirmButton.disabled = status !== 'Menunggu';
      confirmButton.textContent = status === 'Menunggu' ? 'Konfirmasi DP' : 'DP telah dikonfirmasi';
      if (isCancelled) confirmButton.textContent = 'Booking dibatalkan';
    }
    if (settleButton) settleButton.disabled = isSettled || isCancelled;
    if (cancelButton) cancelButton.disabled = isSettled || isCancelled;
  };

  const saveStatus = (status, message, extraWrites) => {
    try {
      const bookings = getBookings();
      const target = bookings.find((item) => item.id === booking.id);
      if (!target) {
        showToast('Data booking tidak ditemukan.', 'error');
        return;
      }
      if (extraWrites) extraWrites();
      target.status = status;
      writeStore(storageKeys.bookings, bookings);
      booking.status = status;
      renderBookingDetail();
      showToast(message);
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const setGoatStatus = (status) => {
    const goats = getGoats();
    const goat = goats.find((item) => item.name === booking.goat);
    if (goat) {
      goat.status = status;
      writeStore(storageKeys.goats, goats);
    }
  };

  confirmButton?.addEventListener('click', () => {
    if (booking.status !== 'Menunggu') return;
    saveStatus('DP 30%', 'Pembayaran DP berhasil dikonfirmasi.');
  });

  settleButton?.addEventListener('click', () => {
    if (booking.status === 'Lunas' || booking.status === 'Dibatalkan') return;
    saveStatus('Lunas', 'Pelunasan dikonfirmasi dan masuk ke laporan keuangan.', () => {
      const goat = getGoats().find((item) => item.name === booking.goat);
      const price = Number(goat?.price || 0);
      const transactions = getTransactions();
      if (!transactions.some((item) => item.bookingId === booking.id)) {
        transactions.unshift({
          id: `TR-${booking.id}`,
          bookingId: booking.id,
          items: [{ name: booking.goat, price, qty: 1 }],
          subtotal: price,
          tax: 0,
          total: price,
          paymentMethod: 'Transfer',
          cashReceived: price,
          change: 0,
          createdAt: new Date().toISOString()
        });
        writeStore(storageKeys.transactions, transactions);
      }
      setGoatStatus('Terjual');
    });
  });

  cancelButton?.addEventListener('click', () => {
    if (booking.status === 'Lunas' || booking.status === 'Dibatalkan') return;
    if (!window.confirm(`Batalkan booking ${booking.id}? Kambing akan tersedia kembali.`)) return;
    saveStatus('Dibatalkan', 'Booking dibatalkan. Kambing tersedia kembali.', () => setGoatStatus('Tersedia'));
  });

  renderBookingDetail();
}
