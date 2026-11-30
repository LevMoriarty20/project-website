import {
  getGoats,
  getBookings,
  getTransactions,
  storageKeys,
  writeStore
} from './store.js';
import { compactCurrency, initShared, renderSalesChart, showToast, statusClass } from './ui.js';
import { requireAdmin } from './auth.js';

export const renderAdminDashboard = () => {
  const tableBody = document.getElementById('goatTableBody');
  if (!tableBody) return;

  const goats = getGoats();
  const bookings = getBookings();
  const transactions = getTransactions();
  const search = document.getElementById('goatSearch');
  const drawGoats = () => {
    const query = (search?.value || '').trim().toLowerCase();
    const filtered = goats.filter((goat) => `${goat.code} ${goat.name} ${goat.type}`.toLowerCase().includes(query));
    tableBody.replaceChildren();
    filtered.forEach((goat) => {
      const row = document.createElement('tr');
      [goat.code, goat.type, `${goat.weight} kg`].forEach((value) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      });
      const statusCell = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `status-badge ${statusClass(goat.status)}`;
      badge.textContent = goat.status;
      statusCell.append(badge);
      row.append(statusCell);
      const priceCell = document.createElement('td');
      priceCell.textContent = compactCurrency(Number(goat.price) || 0);
      row.append(priceCell);
      const actionCell = document.createElement('td');
      const editLink = document.createElement('a');
      editLink.className = 'btn btn-secondary small';
      editLink.href = `tambah-kambing.html?kode=${encodeURIComponent(goat.code)}`;
      editLink.textContent = 'Edit';
      const deleteButton = document.createElement('button');
      deleteButton.className = 'btn btn-secondary small';
      deleteButton.type = 'button';
      deleteButton.dataset.deleteGoat = goat.code;
      deleteButton.textContent = 'Hapus';
      deleteButton.setAttribute('aria-label', `Hapus ${goat.name}`);
      actionCell.append(editLink, deleteButton);
      row.append(actionCell);
      tableBody.append(row);
    });
    const emptyState = document.getElementById('goatEmptyState');
    if (emptyState) emptyState.hidden = filtered.length > 0;
  };
  drawGoats();
  search?.addEventListener('input', drawGoats);

  const bookingList = document.getElementById('dashboardBookingList');
  if (bookingList) {
    bookingList.replaceChildren();
    bookings.slice(0, 4).forEach((booking) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'booking-record';
      link.href = `booking-detail.html?id=${encodeURIComponent(booking.id)}`;
      const details = document.createElement('div');
      const name = document.createElement('strong');
      const goat = document.createElement('small');
      name.textContent = booking.name;
      goat.textContent = booking.goat;
      details.append(name, goat);
      const badge = document.createElement('span');
      badge.className = `status-badge ${statusClass(booking.status)}`;
      badge.textContent = booking.status;
      link.append(details);
      item.append(link, badge);
      bookingList.append(item);
    });
    const emptyState = document.getElementById('bookingEmptyState');
    if (emptyState) emptyState.hidden = bookings.length > 0;
  }

  const bookedCount = goats.filter((goat) => goat.status === 'Booked').length;
  const pendingCount = bookings.filter((booking) => booking.status === 'Menunggu').length;
  const revenue = transactions.reduce((sum, transaction) => sum + Number(transaction.subtotal || 0), 0);
  document.getElementById('dashboardGoatCount').textContent = String(goats.length);
  document.getElementById('dashboardBookedCount').textContent = String(bookedCount);
  document.getElementById('dashboardPendingText').textContent = `${pendingCount} menunggu konfirmasi`;
  document.getElementById('dashboardRevenue').textContent = compactCurrency(revenue);
  document.getElementById('dashboardRevenueCaption').textContent = transactions.length
    ? `${transactions.length} transaksi tersimpan`
    : 'Belum ada transaksi tersimpan';
  document.getElementById('sidebarBookingCount').textContent = `${bookings.length} booking`;
  document.getElementById('sidebarPendingCount').textContent = `${pendingCount} menunggu konfirmasi`;

  renderSalesChart(
    document.querySelector('.admin-bars'),
    document.getElementById('salesChartLabels'),
    document.getElementById('salesChartEmpty'),
    transactions,
    document.getElementById('salesChartCaption')
  );
};

const initGoatForm = () => {
  const goatForm = document.getElementById('goatForm');
  if (!goatForm) return;

  const params = new URLSearchParams(window.location.search);
  const editingCode = params.get('kode');
  const goats = getGoats();
  const existingGoat = editingCode ? goats.find((item) => item.code === editingCode) : null;
  const submitButton = document.getElementById('goatSubmitButton');
  const nameInput = goatForm.elements.namedItem('nama');
  const statusInput = goatForm.elements.namedItem('status');
  const editNote = document.getElementById('goatEditNote');

  if (editingCode && !existingGoat) {
    showToast('Data kambing yang akan diedit tidak ditemukan.', 'error');
    if (submitButton) submitButton.disabled = true;
  } else if (existingGoat) {
    const hasBooking = getBookings().some((booking) => booking.goat === existingGoat.name);
    const hasSale = getTransactions().some((transaction) =>
      (transaction.items || []).some((item) => item.name === existingGoat.name)
    );
    const hasHistory = hasBooking || hasSale;

    goatForm.elements.namedItem('kode').value = existingGoat.code;
    nameInput.value = existingGoat.name;
    goatForm.elements.namedItem('jenis').value = existingGoat.type;
    goatForm.elements.namedItem('berat').value = existingGoat.weight;
    goatForm.elements.namedItem('usia').value = existingGoat.age;
    goatForm.elements.namedItem('kelamin').value = existingGoat.gender;
    goatForm.elements.namedItem('harga').value = existingGoat.price;
    statusInput.value = existingGoat.status;
    goatForm.elements.namedItem('catatan').value = existingGoat.notes || '';
    document.getElementById('goatFormTitle').textContent = 'Edit data kambing';
    submitButton.textContent = 'Simpan perubahan';
    nameInput.readOnly = true;
    editNote.hidden = false;
    editNote.textContent = 'Nama kambing tidak dapat diubah agar tetap sesuai dengan katalog.';

    if (hasHistory) {
      statusInput.disabled = true;
      statusInput.title = 'Status ditentukan oleh riwayat booking atau transaksi.';
      editNote.textContent += ' Status juga dikunci karena kambing ini memiliki riwayat booking atau transaksi.';
    }
  }

  goatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(goatForm);
    const goat = {
      code: String(formData.get('kode') || '').trim().toUpperCase(),
      name: String(nameInput.value || '').trim(),
      type: String(formData.get('jenis') || ''),
      weight: Number(formData.get('berat')),
      age: Number(formData.get('usia')),
      gender: String(formData.get('kelamin') || ''),
      price: Number(formData.get('harga')),
      status: existingGoat && statusInput.disabled
        ? existingGoat.status
        : String(formData.get('status') || 'Tersedia'),
      notes: String(formData.get('catatan') || '').trim(),
      createdAt: existingGoat?.createdAt || new Date().toISOString()
    };
    try {
      const currentGoats = getGoats();
      if (currentGoats.some((item) =>
        item.code !== editingCode &&
        (item.code.toLowerCase() === goat.code.toLowerCase() || item.name.toLowerCase() === goat.name.toLowerCase())
      )) {
        showToast('Kode atau nama kambing sudah digunakan. Gunakan identitas yang unik.', 'error');
        return;
      }
      if (editingCode) {
        const index = currentGoats.findIndex((item) => item.code === editingCode);
        if (index < 0) {
          showToast('Data kambing tidak lagi tersedia. Muat ulang halaman lalu coba lagi.', 'error');
          return;
        }
        currentGoats[index] = goat;
      } else {
        currentGoats.unshift(goat);
      }
      writeStore(storageKeys.goats, currentGoats);
      showToast(editingCode ? `${goat.name} berhasil diperbarui.` : `${goat.name} berhasil disimpan.`);
      goatForm.reset();
      setTimeout(() => { window.location.href = 'admin.html'; }, 700);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
};

const initInventoryActions = () => {
  document.getElementById('goatTableBody')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-delete-goat]');
    if (!button) return;

    const code = button.dataset.deleteGoat;
    const goat = getGoats().find((item) => item.code === code);
    if (!goat) {
      showToast('Data kambing tidak ditemukan.', 'error');
      return;
    }
    if (!window.confirm(`Hapus ${goat.name} (${goat.code})?`)) return;

    const hasBooking = getBookings().some((booking) => booking.goat === goat.name);
    const hasSale = getTransactions().some((transaction) =>
      (transaction.items || []).some((item) => item.name === goat.name)
    );
    if (hasBooking || hasSale) {
      showToast('Kambing tidak dapat dihapus karena memiliki riwayat booking atau transaksi.', 'error');
      return;
    }

    try {
      writeStore(storageKeys.goats, getGoats().filter((item) => item.code !== code));
      renderAdminDashboard();
      showToast(`${goat.name} berhasil dihapus.`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });

  document.querySelector('[data-export-goats]')?.addEventListener('click', () => {
    const goats = getGoats();
    const rows = [['Kode', 'Nama', 'Jenis', 'Berat (kg)', 'Usia (bulan)', 'Kelamin', 'Harga', 'Status'], ...goats.map((goat) => [
      goat.code, goat.name, goat.type, goat.weight, goat.age, goat.gender, goat.price, goat.status
    ])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    link.download = 'inventaris-kambing.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    showToast('Data inventaris berhasil diekspor.');
  });
};

export const initAdmin = () => {
  renderAdminDashboard();
  initGoatForm();
  initInventoryActions();
  window.addEventListener('storage', (event) => {
    if (![storageKeys.goats, storageKeys.bookings, storageKeys.transactions, storageKeys.feedStock].includes(event.key)) return;
    renderAdminDashboard();
  });
};

initShared();
if (!requireAdmin()) return;
initAdmin();
