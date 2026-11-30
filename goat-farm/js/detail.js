import { initShared } from './ui.js';

const productMap = {
  'Kambing Super A': {
    badge: 'Premium',
    price: 'Rp 8.900.000',
    description: 'Kambing dengan bobot ideal, kondisi kesehatan prima, dan kualitas daging lembut yang sesuai untuk kebutuhan kurban atau aqiqah.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg',
    weight: '38 kg',
    age: '10 bulan',
    gender: 'Jantan',
    status: 'Siap jual'
  },
  'Kambing Betina B': {
    badge: 'Betina',
    price: 'Rp 7.400.000',
    description: 'Kambing betina dengan kondisi tubuh proporsional, sehat, dan cocok untuk kebutuhan keluarga serta acara aqiqah.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Goat_of_Margarita.jpg/960px-Goat_of_Margarita.jpg',
    weight: '31 kg',
    age: '9 bulan',
    gender: 'Betina',
    status: 'Siap jual'
  },
  'Kambing Standar C': {
    badge: 'Standar',
    price: 'Rp 6.100.000',
    description: 'Pilihan ekonomis dengan kualitas sehat dan ukuran ideal untuk kebutuhan kurban massal maupun keluarga.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg',
    weight: '29 kg',
    age: '8 bulan',
    gender: 'Jantan',
    status: 'Siap jual'
  },
  'Kambing Premium D': {
    badge: 'Premium',
    price: 'Rp 9.500.000',
    description: 'Kambing premium berbobot 41 kg dengan kondisi prima dan siap untuk kebutuhan kurban.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Goat_of_Margarita.jpg/960px-Goat_of_Margarita.jpg',
    weight: '41 kg',
    age: '12 bulan',
    gender: 'Jantan',
    status: 'Siap jual'
  },
  'Kambing Ekonomis E': {
    badge: 'Ekonomis',
    price: 'Rp 7.900.000',
    description: 'Kambing ekonomis berbobot 33 kg dengan harga bersahabat untuk pilihan kurban keluarga.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Capra_aegagrus_hircus_in_isla_Margarita.jpg/960px-Capra_aegagrus_hircus_in_isla_Margarita.jpg',
    weight: '33 kg',
    age: '9 bulan',
    gender: 'Jantan',
    status: 'Siap jual'
  }
};

const params = new URLSearchParams(window.location.search);
const goatName = params.get('goat') || 'Kambing Super A';
const item = productMap[goatName] || productMap['Kambing Super A'];

document.getElementById('detailBadge').textContent = item.badge;
document.getElementById('detailTitle').textContent = goatName;
document.getElementById('detailPrice').textContent = item.price;
document.getElementById('detailDescription').textContent = item.description;
document.getElementById('detailImage').src = item.image;
document.getElementById('detailImage').alt = goatName;
document.getElementById('specWeight').textContent = item.weight;
document.getElementById('specAge').textContent = item.age;
document.getElementById('specGender').textContent = item.gender;
document.getElementById('specStatus').textContent = item.status;
document.getElementById('specWeight2').textContent = item.weight;

initShared();
