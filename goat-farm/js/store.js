export const storageKeys = {
  theme: 'kk.theme',
  goats: 'kk.goats',
  bookings: 'kk.bookings',
  transactions: 'kk.transactions',
  feedStock: 'kk.feedStock',
  feedActivity: 'kk.feedActivity',
  auth: 'kk.auth'
};

const GOAT_IMAGE_JANTAN = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg';
const GOAT_IMAGE_BETINA = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Goat_of_Margarita.jpg/960px-Goat_of_Margarita.jpg';

export const demoGoats = [
  { code: 'K-204', name: 'Kambing Super A', type: 'Super A', weight: 38, age: 10, gender: 'Jantan', price: 8900000, status: 'Booked', notes: 'Bobot 38 kg, sehat, siap kurban, kualitas daging tebal dan lembut.' },
  { code: 'K-188', name: 'Kambing Betina B', type: 'Betina B', weight: 31, age: 9, gender: 'Betina', price: 7400000, status: 'Booked', notes: 'Ukuran proporsional, kondisi prima, cocok untuk kebutuhan keluarga dan acara aqiqah.' },
  { code: 'K-171', name: 'Kambing Standar C', type: 'Standar C', weight: 29, age: 8, gender: 'Jantan', price: 6100000, status: 'Terjual', notes: 'Harga terjangkau dengan kualitas sehat, ideal untuk kebutuhan kurban massal.' },
  { code: 'K-222', name: 'Kambing Premium D', type: 'Premium', weight: 41, age: 12, gender: 'Jantan', price: 9500000, status: 'Tersedia', notes: 'Bobot 41 kg, kondisi prima, dan siap untuk kebutuhan kurban.' },
  { code: 'K-223', name: 'Kambing Ekonomis E', type: 'Ekonomis', weight: 33, age: 9, gender: 'Jantan', price: 7900000, status: 'Tersedia', notes: 'Bobot 33 kg dengan harga bersahabat untuk pilihan kurban keluarga.' }
];

export const demoBookings = [
  { id: 'BK-2026-018', name: 'Ahmad R.', phone: '0812-3456-7890', goat: 'Kambing Super A', date: '2026-10-12', method: 'DP', status: 'DP 30%', createdAt: '2026-10-02T08:30:00.000Z' },
  { id: 'BK-2026-017', name: 'Siti N.', phone: '0813-4567-8901', goat: 'Kambing Betina B', date: '2026-10-15', method: 'DP', status: 'Menunggu', createdAt: '2026-10-01T11:15:00.000Z' },
  { id: 'BK-2026-016', name: 'Rahman', phone: '0811-2222-3333', goat: 'Kambing Standar C', date: '2026-10-18', method: 'Lunas', status: 'Lunas', createdAt: '2026-09-30T13:45:00.000Z' }
];

export const demoFeedStock = [
  { id: 'feed-grass', name: 'Rumput gajah', type: 'Hijauan', quantity: 420, unit: 'kg', safeLevel: 300 },
  { id: 'feed-concentrate', name: 'Konsentrat', type: 'Pakan campur', quantity: 180, unit: 'kg', safeLevel: 200 },
  { id: 'feed-vitamin', name: 'Vitamin', type: 'Suplemen', quantity: 42, unit: 'botol', safeLevel: 35 },
  { id: 'feed-dewormer', name: 'Obat cacing', type: 'Obat', quantity: 18, unit: 'paket', safeLevel: 20 }
];

export const ACTIVE_BOOKING_STATUSES = ['Menunggu', 'Booked', 'Lunas'];

export const readStore = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.error(`Tidak dapat membaca data ${key} dari penyimpanan browser.`, error);
    return fallback;
  }
};

export const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Tidak dapat menyimpan data ${key} di penyimpanan browser.`, error);
    throw new Error('Penyimpanan browser tidak tersedia. Coba buka melalui browser biasa dan periksa pengaturan penyimpanan.');
  }
};

export const getGoats = () => {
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

export const getBookings = () => {
  const bookings = readStore(storageKeys.bookings, null);
  if (Array.isArray(bookings)) return bookings;
  writeStore(storageKeys.bookings, demoBookings);
  return demoBookings.slice();
};

export const getTransactions = () => {
  const transactions = readStore(storageKeys.transactions, []);
  return Array.isArray(transactions) ? transactions : [];
};

export const getFeedStock = () => {
  const stock = readStore(storageKeys.feedStock, null);
  if (Array.isArray(stock)) return stock;
  writeStore(storageKeys.feedStock, demoFeedStock);
  return demoFeedStock.map((item) => ({ ...item }));
};

export const getFeedActivity = () => {
  const activity = readStore(storageKeys.feedActivity, []);
  return Array.isArray(activity) ? activity : [];
};

export const getGoatImage = (goat) => {
  if (goat?.image) return goat.image;
  return goat?.gender === 'Betina' ? GOAT_IMAGE_BETINA : GOAT_IMAGE_JANTAN;
};

export const getGoatDescription = (goat) => {
  if (goat?.notes) return goat.notes;
  const weight = goat?.weight ? `Bobot ${goat.weight} kg` : 'Kambing pilihan';
  const type = goat?.type ? `jenis ${goat.type}` : 'kualitas peternakan';
  return `${weight}, ${type}, sehat, dan siap untuk kebutuhan kurban atau aqiqah.`;
};

export const synchronizeInventoryStatus = () => {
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

export const completeSale = (transaction) => {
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
};
