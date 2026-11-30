import { completeSale, getGoats } from './store.js';
import { formatCurrency, initShared, showToast } from './ui.js';

export const initKasir = () => {
  const productList = document.getElementById('cashierProductList');
  if (!productList) return;

  const cart = [];
  const cartItemsContainer = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  const taxEl = document.getElementById('tax');
  const totalEl = document.getElementById('total');
  const changeEl = document.getElementById('cashChange');
  const paymentMethod = document.getElementById('paymentMethod');
  const cashInput = document.getElementById('cashInput');
  const cashLabel = cashInput.closest('label');
  const payButton = document.getElementById('payButton');
  const cartCountEl = document.querySelector('.cart-count');
  const searchInput = document.getElementById('cashierSearch');
  const emptyState = document.getElementById('cashierEmptyState');
  const goatImages = [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Goat_of_Margarita.jpg/960px-Goat_of_Margarita.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg'
  ];
  const taxRate = 0;
  const availableGoats = getGoats().filter((goat) => goat.status === 'Tersedia');

  const renderProducts = () => {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = availableGoats.filter((goat) => `${goat.code} ${goat.name} ${goat.type}`.toLowerCase().includes(query));
    productList.replaceChildren();
    filtered.forEach((goat, index) => {
      const article = document.createElement('article');
      article.className = 'cashier-product';
      article.dataset.name = goat.name;
      article.dataset.price = String(goat.price);
      const image = document.createElement('img');
      image.src = goat.image || goatImages[index % goatImages.length];
      image.alt = goat.name;
      const details = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = goat.name;
      const description = document.createElement('p');
      description.textContent = `${goat.code} • ${goat.weight} kg`;
      const price = document.createElement('strong');
      price.textContent = formatCurrency(Number(goat.price));
      details.append(title, description, price);
      const addButton = document.createElement('button');
      addButton.className = 'btn btn-primary small add-item';
      addButton.type = 'button';
      addButton.textContent = 'Tambah';
      addButton.addEventListener('click', () => {
        if (cart.some((item) => item.name === goat.name)) {
          showToast(`${goat.name} sudah ada di keranjang.`);
          return;
        }
        cart.push({ name: goat.name, price: Number(goat.price), qty: 1 });
        renderCart();
      });
      article.append(image, details, addButton);
      productList.append(article);
    });
    emptyState.hidden = filtered.length > 0;
  };

  const renderCart = () => {
    cartItemsContainer.replaceChildren();
    if (!cart.length) {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'empty-cart';
      emptyMessage.textContent = 'Belum ada item dipilih.';
      cartItemsContainer.append(emptyMessage);
    } else {
      cart.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        const details = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = item.name;
        const price = document.createElement('small');
        price.textContent = `${formatCurrency(item.price)} / ekor`;
        details.append(name, price);
        const actions = document.createElement('div');
        actions.className = 'cart-item-actions';
        const remove = document.createElement('button');
        remove.className = 'qty-btn';
        remove.type = 'button';
        remove.dataset.index = String(index);
        remove.setAttribute('aria-label', `Hapus ${item.name} dari keranjang`);
        remove.textContent = '×';
        const quantity = document.createElement('span');
        quantity.textContent = '1';
        actions.append(remove, quantity);
        row.append(details, actions);
        cartItemsContainer.append(row);
      });
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const tax = Math.round(subtotal * taxRate);
    const total = subtotal + tax;
    const cash = Number(cashInput.value || 0);
    subtotalEl.textContent = formatCurrency(subtotal);
    taxEl.textContent = formatCurrency(tax);
    totalEl.textContent = formatCurrency(total);
    changeEl.textContent = formatCurrency(Math.max(0, cash - total));
    cartCountEl.textContent = `${cart.length} ekor`;
    payButton.disabled = !cart.length;
  };

  searchInput.addEventListener('input', renderProducts);
  cashInput.addEventListener('input', renderCart);
  paymentMethod.addEventListener('change', () => {
    const isCash = paymentMethod.value === 'Tunai';
    cashLabel.hidden = !isCash;
    cashInput.required = isCash;
    if (!isCash) cashInput.value = '';
    renderCart();
  });

  cartItemsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('.qty-btn');
    if (!button) return;
    cart.splice(Number(button.dataset.index), 1);
    renderCart();
  });

  document.getElementById('clearCart').addEventListener('click', () => {
    cart.length = 0;
    cashInput.value = '';
    renderCart();
    showToast('Keranjang dikosongkan.');
  });

  document.getElementById('printReceipt').addEventListener('click', () => {
    if (!cart.length) {
      showToast('Tambahkan kambing sebelum mencetak struk.', 'error');
      return;
    }
    window.print();
  });

  payButton.addEventListener('click', () => {
    if (!cart.length) {
      showToast('Keranjang masih kosong.', 'error');
      return;
    }
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const tax = Math.round(subtotal * taxRate);
    const total = subtotal + tax;
    const cash = Number(cashInput.value || 0);
    if (paymentMethod.value === 'Tunai' && cash < total) {
      showToast(`Uang belum cukup. Total pembayaran ${formatCurrency(total)}.`, 'error');
      cashInput.focus();
      return;
    }
    try {
      completeSale({
        id: `TR-${Date.now()}`,
        items: cart.map((item) => ({ ...item })),
        subtotal,
        tax,
        total,
        paymentMethod: paymentMethod.value,
        cashReceived: paymentMethod.value === 'Tunai' ? cash : total,
        change: paymentMethod.value === 'Tunai' ? cash - total : 0,
        createdAt: new Date().toISOString()
      });
      cart.length = 0;
      cashInput.value = '';
      renderCart();
      showToast(`Transaksi berhasil. Total ${formatCurrency(total)}.`);
      setTimeout(() => window.location.reload(), 650);
    } catch (error) {
      showToast(error.message, 'error');
      availableGoats.splice(0, availableGoats.length, ...getGoats().filter((goat) => goat.status === 'Tersedia'));
      renderProducts();
    }
  });

  paymentMethod.dispatchEvent(new Event('change'));
  renderProducts();
  renderCart();
};

initShared();
initKasir();
