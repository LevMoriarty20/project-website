// Halaman detail kambing: data dibaca dari inventaris, bukan di-hardcode.
const detailTitle = document.getElementById('detailTitle');
if (detailTitle) {
  const requestedName = new URLSearchParams(window.location.search).get('goat');
  const goats = window.KambingApp.readGoats();
  const goat = goats.find((item) => item.name === requestedName)
    || goats.find((item) => item.status === 'Tersedia')
    || goats[0];
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  if (!goat) {
    detailTitle.textContent = 'Kambing tidak ditemukan';
    setText('detailDescription', 'Data kambing belum tersedia. Kembali ke katalog untuk melihat pilihan lain.');
  } else {
    document.title = `${goat.name} | Kambing Kamil`;
    detailTitle.textContent = goat.name;
    setText('detailBadge', goat.type);
    setText('detailPrice', formatCurrency(Number(goat.price)));
    setText('detailDescription', describeGoat(goat));
    setText('specWeight', `${goat.weight} kg`);
    setText('specWeight2', `${goat.weight} kg`);
    setText('specAge', `${goat.age} bulan`);
    setText('specGender', goat.gender);
    setText('specStatus', goat.status === 'Tersedia' ? 'Siap jual' : goat.status);
    const image = document.getElementById('detailImage');
    if (image) {
      image.src = goatImageFor(goat);
      image.alt = goat.name;
      image.classList.toggle('goat-image-full', goat.type === 'Premium' || goat.type === 'Ekonomis');
    }
  }
}
