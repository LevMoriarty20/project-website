// Stok pakan: lihat, tambah, kurangi, edit, hapus, dan riwayat pergerakan stok.
const LOW_STOCK_THRESHOLD = 10;

const renderFeedStock = () => {
  const tableBody = document.getElementById('feedStockTable');
  if (!tableBody) return;
  const stock = getFeedStock();
  const showLowOnly = document.getElementById('stockFilter')?.getAttribute('aria-pressed') === 'true';
  const lowStockItems = stock.filter((item) => Number(item.quantity) < LOW_STOCK_THRESHOLD);
  const visibleItems = showLowOnly ? lowStockItems : stock;
  tableBody.replaceChildren();
  visibleItems.forEach((item) => {
    const row = document.createElement('tr');
    const values = [item.name, item.type, `${item.quantity} ${item.unit}`, `${item.safeLevel} ${item.unit}`];
    values.forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });
    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    const isLow = Number(item.quantity) < LOW_STOCK_THRESHOLD;
    badge.className = `status-badge ${isLow ? 'pending' : 'available'}`;
    badge.textContent = isLow ? 'Stok menipis' : 'Aman';
    statusCell.append(badge);
    row.append(statusCell);

    const actionCell = document.createElement('td');
    const useButton = document.createElement('button');
    useButton.type = 'button';
    useButton.className = 'btn btn-secondary small';
    useButton.dataset.action = 'use';
    useButton.dataset.id = item.id;
    useButton.textContent = 'Pakai';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'btn btn-secondary small';
    editButton.dataset.action = 'edit';
    editButton.dataset.id = item.id;
    editButton.textContent = 'Edit';
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-secondary small';
    deleteButton.dataset.action = 'delete';
    deleteButton.dataset.id = item.id;
    deleteButton.textContent = 'Hapus';
    deleteButton.setAttribute('aria-label', `Hapus ${item.name}`);
    actionCell.append(useButton, editButton, deleteButton);
    row.append(actionCell);
    tableBody.append(row);
  });
  document.getElementById('stockItemCount').textContent = `${stock.length} jenis`;
  document.getElementById('stockLowCount').textContent = `${lowStockItems.length} item`;
  document.getElementById('stockEmptyState').hidden = visibleItems.length > 0;
  const noticeTitle = document.getElementById('stockNoticeTitle');
  const noticeMessage = document.getElementById('stockNoticeMessage');
  if (noticeTitle && noticeMessage) {
    if (lowStockItems.length) {
      noticeTitle.textContent = `⚠️ ${lowStockItems[0].name} perlu restock`;
      noticeMessage.textContent = `${lowStockItems.length} bahan berada di bawah ambang ${LOW_STOCK_THRESHOLD}. Tambahkan stok agar statusnya diperbarui.`;
    } else {
      noticeTitle.textContent = '✅ Stok bahan dalam level aman';
      noticeMessage.textContent = `Tidak ada bahan yang berada di bawah ambang stok menipis (${LOW_STOCK_THRESHOLD}).`;
    }
  }
};

const renderFeedHistory = () => {
  const tbody = document.getElementById('historyTableBody');
  if (!tbody) return;
  const activity = getFeedActivity();
  tbody.replaceChildren();
  if (!activity.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'Belum ada pergerakan stok.';
    cell.style.textAlign = 'center';
    cell.style.color = 'var(--text-muted, #94a3b8)';
    row.append(cell);
    tbody.append(row);
    return;
  }
  activity.slice().reverse().forEach((record) => {
    const row = document.createElement('tr');
    const date = new Date(record.createdAt);
    const dateText = date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const actionLabel = record.action === 'kurangi' ? 'Kurangi' : 'Tambah';
    const actionClass = record.action === 'kurangi' ? 'pending' : 'available';
    const values = [
      dateText,
      record.name,
      record.action === 'kurangi' ? `-${record.quantity}` : `+${record.quantity}`,
      record.afterQty ?? record.quantity
    ];
    [values[0], values[1], values[2], values[3]].forEach((value, index) => {
      const cell = document.createElement('td');
      if (index === 2) {
        const badge = document.createElement('span');
        badge.className = `status-badge ${actionClass}`;
        badge.textContent = actionLabel;
        cell.append(badge);
      } else {
        cell.textContent = value;
      }
      row.append(cell);
    });
    tbody.append(row);
  });
};

renderFeedStock();
renderFeedHistory();

document.getElementById('stockFilter')?.addEventListener('click', (event) => {
  const button = event.currentTarget;
  const showLowOnly = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(showLowOnly));
  button.textContent = showLowOnly ? 'Tampilkan semua' : 'Stok menipis';
  renderFeedStock();
});

const stockDialog = document.getElementById('stockDialog');
document.getElementById('closeStockModal')?.addEventListener('click', () => stockDialog.close());
document.getElementById('cancelStockModal')?.addEventListener('click', () => stockDialog.close());
stockDialog?.addEventListener('click', (event) => {
  if (event.target === stockDialog) stockDialog.close();
});

const stockForm = document.getElementById('stockForm');
stockForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(stockForm);
  const quantity = Number(formData.get('quantity'));
  const stock = getFeedStock();
  const item = stock.find((entry) => entry.id === formData.get('item'));
  if (!item || !Number.isFinite(quantity) || quantity <= 0) {
    showToast('Pilih bahan dan masukkan jumlah stok yang valid.', 'error');
    return;
  }
  item.quantity = Number((Number(item.quantity) + quantity).toFixed(2));
  const activity = getFeedActivity();
  activity.unshift({
    id: `act-${Date.now()}`,
    name: item.name,
    unit: item.unit,
    quantity,
    action: 'tambah',
    afterQty: item.quantity,
    createdAt: new Date().toISOString()
  });
  try {
    writeStore(storageKeys.feedStock, stock);
    writeStore(storageKeys.feedActivity, activity);
    renderFeedStock();
    renderFeedHistory();
    renderFeedStockItemSelect();
    stockForm.reset();
    stockDialog.close();
    showToast(`${item.name} berhasil ditambahkan.`);
  } catch (error) {
    showToast(error.message, 'error');
  }
});

// --- Dialog kurangi stok ---
const useStockDialog = document.getElementById('useStockDialog');
const useStockForm = document.getElementById('useStockForm');
const useStockItem = document.getElementById('useStockItem');
const useStockQuantity = document.getElementById('useStockQuantity');
const useStockMaxHint = document.getElementById('useStockMaxHint');

const renderFeedStockItemSelect = (selectElement = null) => {
  const stock = getFeedStock();
  const targets = [];
  if (selectElement) targets.push(selectElement);
  if (useStockItem) targets.push(useStockItem);
  targets.forEach((select) => {
    const selected = select.value;
    select.replaceChildren();
    stock.forEach((entry) => {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = entry.name;
      select.append(option);
    });
    if (stock.some((entry) => entry.id === selected)) select.value = selected;
  });
  if (useStockItem && useStockQuantity) {
    updateUseStockHint();
  }
};

const updateUseStockHint = () => {
  if (!useStockItem || !useStockQuantity || !useStockMaxHint) return;
  const stock = getFeedStock();
  const item = stock.find((entry) => entry.id === useStockItem.value);
  if (!item) {
    useStockMaxHint.textContent = '';
    useStockQuantity.max = '';
    return;
  }
  useStockMaxHint.textContent = `Stok tersedia: ${item.quantity} ${item.unit}`;
  useStockQuantity.max = String(item.quantity);
};

useStockItem?.addEventListener('change', updateUseStockHint);
useStockQuantity?.addEventListener('input', updateUseStockHint);

document.getElementById('openStockModal')?.addEventListener('click', () => {
  renderFeedStock();
  renderFeedStockItemSelect();
  stockDialog.showModal();
});

// Dialog kurangi stok: buka via tombol Pakai di tabel (delegasi di bawah).
document.getElementById('closeUseStockModal')?.addEventListener('click', () => useStockDialog.close());
document.getElementById('cancelUseStockModal')?.addEventListener('click', () => useStockDialog.close());
useStockDialog?.addEventListener('click', (event) => {
  if (event.target === useStockDialog) useStockDialog.close();
});

useStockForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(useStockForm);
  const quantity = Number(formData.get('quantity'));
  const stock = getFeedStock();
  const item = stock.find((entry) => entry.id === formData.get('item'));
  if (!item || !Number.isFinite(quantity) || quantity <= 0) {
    showToast('Pilih bahan dan masukkan jumlah yang valid.', 'error');
    return;
  }
  if (quantity > item.quantity) {
    showToast('Jumlah pengurangan melebihi stok tersedia.', 'error');
    return;
  }
  item.quantity = Number((Number(item.quantity) - quantity).toFixed(2));
  const activity = getFeedActivity();
  activity.unshift({
    id: `act-${Date.now()}`,
    name: item.name,
    unit: item.unit,
    quantity,
    action: 'kurangi',
    afterQty: item.quantity,
    createdAt: new Date().toISOString()
  });
  try {
    writeStore(storageKeys.feedStock, stock);
    writeStore(storageKeys.feedActivity, activity);
    renderFeedStock();
    renderFeedHistory();
    renderFeedStockItemSelect();
    useStockForm.reset();
    updateUseStockHint();
    useStockDialog.close();
    showToast(`${item.name} berhasil dikurangi.`);
  } catch (error) {
    showToast(error.message, 'error');
  }
});

// --- Dialog edit bahan ---
const editStockDialog = document.getElementById('editStockDialog');
const editStockForm = document.getElementById('editStockForm');
const editIdInput = document.getElementById('editStockForm')?.elements.namedItem('id');
const editNameInput = document.getElementById('editStockForm')?.elements.namedItem('name');
const editUnitInput = document.getElementById('editStockForm')?.elements.namedItem('unit');

let editingItemId = null;

document.getElementById('closeEditStockModal')?.addEventListener('click', () => editStockDialog.close());
document.getElementById('cancelEditStockModal')?.addEventListener('click', () => editStockDialog.close());
editStockDialog?.addEventListener('click', (event) => {
  if (event.target === editStockDialog) editStockDialog.close();
});

editStockForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!editingItemId) {
    showToast('Data bahan yang akan diedit tidak ditemukan.', 'error');
    return;
  }
  const name = String(editNameInput.value || '').trim();
  const unit = String(editUnitInput.value || '').trim();
  if (!name) {
    showToast('Nama bahan tidak boleh kosong.', 'error');
    editNameInput?.focus();
    return;
  }
  if (!unit) {
    showToast('Satuan tidak boleh kosong.', 'error');
    editUnitInput?.focus();
    return;
  }
  const stock = getFeedStock();
  const duplicate = stock.find(
    (entry) => entry.id !== editingItemId && entry.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    showToast('Nama bahan sudah digunakan. Gunakan nama yang lain.', 'error');
    return;
  }
  const item = stock.find((entry) => entry.id === editingItemId);
  if (!item) {
    showToast('Bahan pakan tidak ditemukan.', 'error');
    return;
  }
  item.name = name;
  item.unit = unit;
  try {
    writeStore(storageKeys.feedStock, stock);
    renderFeedStock();
    renderFeedStockItemSelect();
    editStockForm.reset();
    editingItemId = null;
    editStockDialog.close();
    showToast(`${name} berhasil diperbarui.`);
  } catch (error) {
    showToast(error.message, 'error');
  }
});

// Delegasi tombol aksi di tabel stok (Pakai / Edit / Hapus).
document.getElementById('feedStockTable')?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  const stock = getFeedStock();
  const item = stock.find((entry) => entry.id === id);
  if (!item) {
    showToast('Bahan pakan tidak ditemukan.', 'error');
    return;
  }

  if (action === 'use') {
    useStockItem.value = id;
    updateUseStockHint();
    useStockQuantity.value = '';
    useStockDialog.showModal();
    return;
  }

  if (action === 'edit') {
    editingItemId = id;
    editNameInput.value = item.name;
    editUnitInput.value = item.unit;
    editStockDialog.showModal();
    return;
  }

  if (action === 'delete') {
    if (!window.confirm(`Hapus ${item.name} (${item.unit})?`)) return;
    const hasHistory = getFeedActivity().some((record) => record.name === item.name);
    if (hasHistory) {
      showToast(`${item.name} tidak dapat dihapus karena memiliki riwayat pergerakan stok.`, 'error');
      return;
    }
    try {
      writeStore(
        storageKeys.feedStock,
        stock.filter((entry) => entry.id !== id)
      );
      renderFeedStock();
      renderFeedHistory();
      renderFeedStockItemSelect();
      showToast(`${item.name} berhasil dihapus.`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  }
});
