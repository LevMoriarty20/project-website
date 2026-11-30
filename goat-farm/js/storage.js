// Penyimpanan data (localStorage), data demo, dan helper format.
const storageKeys = {
  theme: 'kk.theme',
  goats: 'kk.goats',
  bookings: 'kk.bookings',
  transactions: 'kk.transactions',
  feedStock: 'kk.feedStock',
  feedActivity: 'kk.feedActivity',
  auth: 'kk.auth'
};

const demoGoats = [
  { code: 'K-204', name: 'Kambing Super A', type: 'Super A', weight: 38, age: 10, gender: 'Jantan', price: 8900000, status: 'Booked' },
  { code: 'K-188', name: 'Kambing Betina B', type: 'Betina B', weight: 31, age: 9, gender: 'Betina', price: 7400000, status: 'Booked' },
  { code: 'K-171', name: 'Kambing Standar C', type: 'Standar C', weight: 29, age: 8, gender: 'Jantan', price: 6100000, status: 'Terjual' },
  { code: 'K-222', name: 'Kambing Premium D', type: 'Premium', weight: 41, age: 12, gender: 'Jantan', price: 9500000, status: 'Tersedia' },
  { code: 'K-223', name: 'Kambing Ekonomis E', type: 'Ekonomis', weight: 33, age: 9, gender: 'Jantan', price: 7900000, status: 'Tersedia' }
];

const demoBookings = [
  { id: 'BK-2026-018', name: 'Ahmad R.', phone: '0812-3456-7890', goat: 'Kambing Super A', date: '2026-10-12', method: 'DP', status: 'DP 30%', createdAt: '2026-10-02T08:30:00.000Z' },
  { id: 'BK-2026-017', name: 'Siti N.', phone: '0813-4567-8901', goat: 'Kambing Betina B', date: '2026-10-15', method: 'DP', status: 'Menunggu', createdAt: '2026-10-01T11:15:00.000Z' },
  { id: 'BK-2026-016', name: 'Rahman', phone: '0811-2222-3333', goat: 'Kambing Standar C', date: '2026-10-18', method: 'Lunas', status: 'Lunas', createdAt: '2026-09-30T13:45:00.000Z' }
];

const demoFeedStock = [
  { id: 'feed-grass', name: 'Rumput gajah', type: 'Hijauan', quantity: 420, unit: 'kg', safeLevel: 300 },
  { id: 'feed-concentrate', name: 'Konsentrat', type: 'Pakan campur', quantity: 180, unit: 'kg', safeLevel: 200 },
  { id: 'feed-vitamin', name: 'Vitamin', type: 'Suplemen', quantity: 42, unit: 'botol', safeLevel: 35 },
  { id: 'feed-dewormer', name: 'Obat cacing', type: 'Obat', quantity: 18, unit: 'paket', safeLevel: 20 }
];

const readStore = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.error(`Tidak dapat membaca data ${key} dari penyimpanan browser.`, error);
    return fallback;
  }
};

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Tidak dapat menyimpan data ${key} di penyimpanan browser.`, error);
    throw new Error('Penyimpanan browser tidak tersedia. Coba buka melalui browser biasa dan periksa pengaturan penyimpanan.');
  }
};

const getGoats = () => {
  const goats = readStore(storageKeys.goats, null);
  if (Array.isArray(goats)) {
    const isPreviousDemoSeed = goats.length === 4 && ['K-204', 'K-188', 'K-171', 'K-222'].every((code) => goats.some((goat) => goat.code === code));
    if (isPreviousDemoSeed) {
      const updatedGoats = [...goats, demoGoats[4]];
      writeStore(storageKeys.goats, updatedGoats);
      return updatedGoats;
    }
    return goats;
  }
  writeStore(storageKeys.goats, demoGoats);
  return demoGoats.slice();
};

const getBookings = () => {
  const bookings = readStore(storageKeys.bookings, null);
  if (Array.isArray(bookings)) return bookings;
  writeStore(storageKeys.bookings, demoBookings);
  return demoBookings.slice();
};

const getTransactions = () => {
  const transactions = readStore(storageKeys.transactions, []);
  return Array.isArray(transactions) ? transactions : [];
};

const getFeedStock = () => {
  const stock = readStore(storageKeys.feedStock, null);
  if (Array.isArray(stock)) return stock;
  writeStore(storageKeys.feedStock, demoFeedStock);
  return demoFeedStock.map((item) => ({ ...item }));
};

const getFeedActivity = () => {
  const activity = readStore(storageKeys.feedActivity, []);
  return Array.isArray(activity) ? activity : [];
};

const synchronizeInventoryStatus = () => {
  const goats = getGoats();
  const bookings = getBookings();
  const transactions = getTransactions();
  let changed = false;
  const setStatus = (name, status) => {
    const goat = goats.find((item) => item.name === name);
    if (goat && goat.status !== status) {
      goat.status = status;
      changed = true;
    }
  };

  bookings.forEach((booking) => {
    if (booking.status === 'Lunas') setStatus(booking.goat, 'Terjual');
    else if (booking.status === 'Menunggu' || String(booking.status).startsWith('DP')) setStatus(booking.goat, 'Booked');
  });
  transactions.forEach((transaction) => {
    (transaction.items || []).forEach((item) => setStatus(item.name, 'Terjual'));
  });
  if (changed) writeStore(storageKeys.goats, goats);
};

const formatCurrency = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
}).format(value);

const GOAT_IMAGES = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Goat_of_Margarita.jpg/960px-Goat_of_Margarita.jpg'
];

const DEMO_DESCRIPTIONS = {
  'K-204': 'Bobot 38 kg, sehat, siap kurban, kualitas daging tebal dan lembut.',
  'K-188': 'Ukuran proporsional, kondisi prima, cocok untuk kebutuhan keluarga dan acara aqiqah.',
  'K-171': 'Harga terjangkau dengan kualitas sehat, ideal untuk kebutuhan kurban massal.',
  'K-222': 'Bobot 41 kg, kondisi prima, dan siap untuk kebutuhan kurban.',
  'K-223': 'Bobot 33 kg dengan harga bersahabat untuk pilihan kurban keluarga.'
};

// Pilih gambar secara konsisten berdasarkan kode kambing.
const goatImageFor = (goat) => {
  if (goat.image) return goat.image;
  if (goat.type === 'Premium') return 'assets/kambing-premium.jpeg';
  if (goat.type === 'Ekonomis') return 'assets/kambing-ekonomis.jpeg';
  const seed = Array.from(String(goat.code || goat.name)).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return GOAT_IMAGES[seed % GOAT_IMAGES.length];
};

const describeGoat = (goat) => goat.notes
  || DEMO_DESCRIPTIONS[goat.code]
  || `Bobot ${goat.weight} kg, usia ${goat.age} bulan, ${String(goat.gender).toLowerCase()}. Kondisi sehat dan siap dipesan.`;
