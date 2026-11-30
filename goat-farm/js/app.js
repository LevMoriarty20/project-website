// Inisialisasi render awal dan API global untuk halaman kasir.
renderAdminDashboard();
renderPublicOverview();
renderFinancialReport();

window.addEventListener('storage', (event) => {
  if ([storageKeys.goats, storageKeys.bookings, storageKeys.transactions, storageKeys.feedStock, storageKeys.feedActivity].includes(event.key)) {
    renderAdminDashboard();
    renderPublicOverview();
    renderFinancialReport();
    renderFeedStock();
  }
});


window.KambingApp = {
  readGoats: getGoats,
  readBookings: getBookings,
  readTransactions: getTransactions,
  completeSale(transaction) {
    const goats = getGoats();
    const soldNames = new Set(transaction.items.map((item) => item.name));
    const unavailable = goats.find((goat) => soldNames.has(goat.name) && goat.status !== 'Tersedia');
    if (unavailable) throw new Error(`${unavailable.name} tidak lagi tersedia.`);
    goats.forEach((goat) => {
      if (soldNames.has(goat.name)) goat.status = 'Terjual';
    });
    writeStore(storageKeys.goats, goats);
    const transactions = getTransactions();
    transactions.unshift(transaction);
    writeStore(storageKeys.transactions, transactions);
  },
  showToast
};

