import {
  getFeedActivity,
  getFeedStock,
  storageKeys,
  writeStore
} from './store.js';
import { initShared, showToast } from './ui.js';

export const renderFeedStock = () => {
  const tableBody = document.getElementById('feedStockTable');
  if (!tableBody) return;
  const stock = getFeedStock();
  const showLowOnly = document.getElementById('stockFilter')?.getAttribute('aria-pressed') === 'true';
  const lowStockItems = stock.filter((item) => Number(item.quantity) <= Number(item.safeLevel));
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
    const needsRestock = Number(item.quantity) <= Number(item.safeLevel);
    badge.className = `status-badge ${needsRestock ? 'pending' : 'available'}`;
    badge.textContent = needsRestock ? 'Perlu restock' : 'Aman';
    statusCell.append(badge);
    row.append(statusCell);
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
      noticeMessage.textContent = `${lowStockItems.length} bahan berada pada atau di bawah level aman. Tambahkan stok agar statusnya diperbarui.`;
    } else {
      noticeTitle.textContent = '✅ Stok bahan dalam level aman';
      noticeMessage.textContent = 'Tidak ada bahan yang berada pada atau di bawah level restock.';
    }
  }

  const activityList = document.getElementById('stockActivityList');
  const activity = getFeedActivity();
  activityList.replaceChildren();
  if (!activity.length) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const message = document.createElement('strong');
    label.textContent = 'Belum ada input';
    message.textContent = 'Penambahan stok akan dicatat di sini.';
    item.append(label, message);
    activityList.append(item);
  } else {
    activity.slice(0, 5).forEach((record) => {
      const item = document.createElement('li');
      const label = document.createElement('span');
      const message = document.createElement('strong');
      label.textContent = new Date(record.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      message.textContent = `${record.name} ditambah ${record.quantity} ${record.unit}`;
      item.append(label, message);
      activityList.append(item);
    });
  }

  const itemSelect = document.getElementById('stockItem');
  if (itemSelect) {
    const selected = itemSelect.value;
    itemSelect.replaceChildren();
    stock.forEach((entry) => {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = entry.name;
      itemSelect.append(option);
    });
    if (stock.some((entry) => entry.id === selected)) itemSelect.value = selected;
  }
};

export const initFeed = () => {
  renderFeedStock();

  document.getElementById('stockFilter')?.addEventListener('click', (event) => {
    const button = event.currentTarget;
    const showLowOnly = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(showLowOnly));
    button.textContent = showLowOnly ? 'Tampilkan semua' : 'Stok menipis';
    renderFeedStock();
  });

  const stockDialog = document.getElementById('stockDialog');
  document.getElementById('openStockModal')?.addEventListener('click', () => {
    renderFeedStock();
    stockDialog.showModal();
  });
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
      name: item.name,
      quantity,
      unit: item.unit,
      createdAt: new Date().toISOString()
    });
    try {
      writeStore(storageKeys.feedStock, stock);
      writeStore(storageKeys.feedActivity, activity);
      renderFeedStock();
      stockForm.reset();
      stockDialog.close();
      showToast(`${item.name} berhasil ditambahkan.`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });

  window.addEventListener('storage', (event) => {
    if (![storageKeys.feedStock, storageKeys.feedActivity].includes(event.key)) return;
    renderFeedStock();
  });
};

initShared();
initFeed();
