// Katalog publik (dirender dari data inventaris) dan form booking.
const BOOKING_PHONE_PATTERN = /^(?:\+62|62|0)8\d{8,12}$/;
const DP_RATE = 0.3;

const productGrid = document.querySelector('.product-grid');
const bookingForm = document.getElementById('bookingForm');

const todayISO = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const createGoatCard = (goat) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.name = goat.name;

  const image = document.createElement('img');
  image.src = goatImageFor(goat);
  image.alt = goat.name;
  image.loading = 'lazy';
  image.classList.toggle('goat-image-full', goat.type === 'Premium' || goat.type === 'Ekonomis');

  const meta = document.createElement('div');
  meta.className = 'product-meta';
  const tag = document.createElement('span');
  tag.className = 'tag tag-green';
  tag.textContent = goat.type;
  const stock = document.createElement('span');
  stock.className = 'stock-indicator available';
  stock.textContent = goat.status;
  meta.append(tag, stock);

  const title = document.createElement('h3');
  title.textContent = goat.name;
  const description = document.createElement('p');
  description.textContent = describeGoat(goat);

  const price = document.createElement('strong');
  price.textContent = formatCurrency(Number(goat.price));
  const detailButton = document.createElement('button');
  detailButton.className = 'btn-detail';
  detailButton.type = 'button';
  detailButton.dataset.goat = goat.name;
  detailButton.textContent = 'Detail';
  const orderButton = document.createElement('button');
  orderButton.className = 'btn-order';
  orderButton.type = 'button';
  orderButton.dataset.goat = goat.name;
  orderButton.textContent = 'Pesan';
  const actions = document.createElement('div');
  actions.className = 'product-actions';
  actions.append(detailButton, orderButton);
  const footer = document.createElement('div');
  footer.className = 'product-footer';
  footer.append(price, actions);

  const body = document.createElement('div');
  body.className = 'product-body';
  body.append(meta, title, description, footer);
  card.append(image, body);
  return card;
};

const refreshBookingGoatOptions = () => {
  const select = bookingForm?.querySelector('select[name="goat"]');
  if (!select) return;
  const selected = select.value;
  const available = getGoats().filter((goat) => goat.status === 'Tersedia');
  select.replaceChildren(new Option('-- Pilih kambing --', ''));
  available.forEach((goat) => {
    select.append(new Option(`${goat.name} • ${formatCurrency(Number(goat.price))}`, goat.name));
  });
  if (!available.length) {
    const option = new Option('Belum ada kambing tersedia', '');
    option.disabled = true;
    select.append(option);
  }
  if (available.some((goat) => goat.name === selected)) select.value = selected;
  updateBookingEstimate();
};

const renderPublicOverview = () => {
  if (!productGrid) return;
  const available = getGoats().filter((goat) => goat.status === 'Tersedia');
  productGrid.replaceChildren(...available.map(createGoatCard));
  const emptyState = document.getElementById('catalogEmptyState');
  if (emptyState) emptyState.hidden = available.length > 0;
  refreshBookingGoatOptions();
};

const selectBookingGoat = (name) => {
  const select = bookingForm?.querySelector('select[name="goat"]');
  const option = select && Array.from(select.options).find((item) => item.value === name);
  if (!option || option.disabled) return false;
  select.value = name;
  select.focus();
  updateBookingEstimate();
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
};

productGrid?.addEventListener('click', (event) => {
  const detailButton = event.target.closest('.btn-detail');
  const orderButton = event.target.closest('.btn-order');
  if (detailButton) {
    window.location.href = `detail.html?goat=${encodeURIComponent(detailButton.dataset.goat)}`;
  } else if (orderButton) {
    const name = orderButton.dataset.goat;
    if (selectBookingGoat(name)) showToast(`${name} dipilih untuk booking.`);
    else showToast(`${name} tidak tersedia untuk booking saat ini.`, 'error');
  }
});

// Estimasi pembayaran awal berdasarkan kambing dan metode yang dipilih.
function updateBookingEstimate() {
  const estimate = document.getElementById('bookingEstimate');
  if (!estimate || !bookingForm) return;
  const goat = getGoats().find((item) => item.name === bookingForm.elements.namedItem('goat').value);
  if (!goat) {
    estimate.textContent = 'Pilih kambing untuk melihat estimasi pembayaran.';
    return;
  }
  const isDp = bookingForm.elements.namedItem('method').value === 'DP';
  const amount = isDp ? Math.round(Number(goat.price) * DP_RATE) : Number(goat.price);
  estimate.textContent = `${isDp ? 'Estimasi DP 30%' : 'Total pelunasan'}: ${formatCurrency(amount)}`;
}

const validateBooking = (data) => {
  const errors = [];
  if (data.name.length < 3) errors.push('Nama minimal 3 karakter.');
  if (!BOOKING_PHONE_PATTERN.test(data.phone.replace(/[\s-]/g, ''))) {
    errors.push('Nomor WhatsApp tidak valid. Contoh: 081234567890.');
  }
  if (!data.goat) errors.push('Pilih kambing yang tersedia.');
  if (!data.date || data.date < todayISO()) errors.push('Tanggal pengiriman tidak boleh sebelum hari ini.');
  return errors;
};

if (bookingForm) {
  const errorBox = document.getElementById('bookingFormError');
  const deliveryDate = bookingForm.elements.namedItem('date');
  if (deliveryDate) deliveryDate.min = todayISO();
  bookingForm.addEventListener('input', () => {
    if (errorBox) errorBox.hidden = true;
    updateBookingEstimate();
  });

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
    const errors = validateBooking(booking);
    if (errors.length) {
      if (errorBox) {
        errorBox.textContent = errors.join(' ');
        errorBox.hidden = false;
      }
      return;
    }
    try {
      const goats = getGoats();
      const selectedGoat = goats.find((goat) => goat.name === booking.goat);
      if (!selectedGoat || selectedGoat.status !== 'Tersedia') {
        showToast(`${booking.goat} sudah tidak tersedia. Silakan pilih kambing lain.`, 'error');
        renderPublicOverview();
        return;
      }
      const bookings = getBookings();
      bookings.unshift(booking);
      writeStore(storageKeys.bookings, bookings);
      selectedGoat.status = 'Booked';
      writeStore(storageKeys.goats, goats);
      bookingForm.reset();
      renderPublicOverview();
      showToast(`Terima kasih, ${booking.name}! Booking ${booking.goat} berhasil disimpan di perangkat ini.`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}
