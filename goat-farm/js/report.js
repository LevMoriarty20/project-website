import { getTransactions, storageKeys } from './store.js';
import { formatCurrency, initShared, renderSalesChart } from './ui.js';

export const renderFinancialReport = () => {
  const activityList = document.getElementById('reportActivityList');
  if (!activityList) return;
  const transactions = getTransactions();
  const subtotal = transactions.reduce((sum, transaction) => sum + Number(transaction.subtotal || 0), 0);
  const tax = transactions.reduce((sum, transaction) => sum + Number(transaction.tax || 0), 0);
  const total = transactions.reduce((sum, transaction) => sum + Number(transaction.total || 0), 0);
  const cash = transactions
    .filter((transaction) => transaction.paymentMethod === 'Tunai')
    .reduce((sum, transaction) => sum + Number(transaction.total || 0), 0);
  const nonCash = transactions
    .filter((transaction) => transaction.paymentMethod !== 'Tunai')
    .reduce((sum, transaction) => sum + Number(transaction.total || 0), 0);
  const cashCount = transactions.filter((transaction) => transaction.paymentMethod === 'Tunai').length;
  const nonCashCount = transactions.length - cashCount;
  document.getElementById('reportRevenue').textContent = formatCurrency(subtotal);
  document.getElementById('reportTransactionCount').textContent = `${transactions.length} transaksi tersimpan`;
  document.getElementById('reportTax').textContent = formatCurrency(tax);
  document.getElementById('reportCashReceived').textContent = formatCurrency(total);
  document.getElementById('reportPaymentMethods').textContent = `${cashCount} transaksi tunai • ${nonCashCount} non-tunai`;
  document.getElementById('statementSubtotal').textContent = formatCurrency(subtotal);
  document.getElementById('statementTax').textContent = formatCurrency(tax);
  document.getElementById('statementTotal').textContent = formatCurrency(total);
  document.getElementById('cashCash').textContent = formatCurrency(cash);
  document.getElementById('cashNonCash').textContent = formatCurrency(nonCash);
  document.getElementById('cashTotal').textContent = formatCurrency(total);

  activityList.replaceChildren();
  if (!transactions.length) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const message = document.createElement('strong');
    label.textContent = 'Belum ada transaksi';
    message.textContent = 'Transaksi kasir akan tampil di sini.';
    item.append(label, message);
    activityList.append(item);
  } else {
    transactions.slice(0, 4).forEach((transaction) => {
      const item = document.createElement('li');
      const date = document.createElement('span');
      date.textContent = new Date(transaction.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      const message = document.createElement('strong');
      const names = (transaction.items || []).map((entry) => entry.name).join(', ');
      message.textContent = `${names} • ${formatCurrency(Number(transaction.total || 0))}`;
      item.append(date, message);
      activityList.append(item);
    });
  }
  renderSalesChart(
    document.querySelector('.report-main .admin-bars'),
    document.getElementById('reportChartLabels'),
    document.getElementById('reportChartEmpty'),
    transactions
  );
};

export const initReport = () => {
  renderFinancialReport();
  document.getElementById('printReport')?.addEventListener('click', () => window.print());
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKeys.transactions) return;
    renderFinancialReport();
  });
};

initShared();
initReport();
