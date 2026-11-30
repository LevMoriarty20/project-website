# Kambing Kamil

Proyek UTS Pemrograman Website: prototipe website peternakan kambing untuk menampilkan katalog dan mencatat proses booking serta operasional sederhana.

**Repository GitHub:** [LevMoriarty20/project-website](https://github.com/LevMoriarty20/project-website)

## Fitur

- Katalog kambing, detail produk, dan formulir booking.
- Katalog publik yang dihasilkan secara dinamis dari data kambing.
- Dashboard inventaris dengan pencarian, tambah, edit, hapus, dan ekspor data kambing.
- Guard login admin untuk mengakses halaman admin.
- Halaman kasir dengan keranjang, metode pembayaran, validasi pembayaran tunai, dan cetak struk.
- Pelunasan dan pembatalan booking dari halaman detail booking.
- Validasi formulir booking dan login.
- Pencatatan stok pakan, konfirmasi DP, serta ringkasan laporan penjualan.
- Tema terang/gelap dan tata letak responsif.

Nama kambing pada data yang sudah dibuat tidak dapat diubah melalui form edit agar tetap konsisten dengan katalog. Penghapusan diblokir jika kambing memiliki riwayat booking atau transaksi.

## Cara menjalankan

1. Clone atau unduh repository ini.
2. Buka folder `goat-farm` di VS Code.
3. Jalankan `index.html` dengan ekstensi Live Server, atau buka file tersebut di browser.
4. Untuk melihat dashboard admin, buka `login.html` dan gunakan akun demo berikut:
   - Email: `admin@kambingkamil.id`
   - Password: `admin123`

Proyek ini berupa frontend statis dan tidak memerlukan instalasi dependency atau server backend.

## Penyimpanan dan batasan demo

Data contoh dan perubahan disimpan di `localStorage` browser. Data hanya tersedia di browser/perangkat yang sama dan dapat hilang jika penyimpanan browser dihapus. Belum ada database, sinkronisasi antarperangkat, ataupun autentikasi server; akun demo tidak boleh digunakan untuk melindungi data nyata.

## Struktur

```text
.
├── docs/
│   ├── blueprint.html
│   └── screenshots/
│       ├── cara-pesan.png
│       ├── dashboard-admin.png
│       ├── form-booking.png
│       ├── kasir.png
│       ├── katalog-kambing.png
│       ├── landing-page.png
│       ├── laporan-keuangan.png
│       ├── login-admin.png
│       ├── stok-pakan.png
│       └── tambah-kambing.png
├── goat-farm/
│   ├── admin.html
│   ├── booking-detail.html
│   ├── detail.html
│   ├── index.html
│   ├── kasir.html
│   ├── laporan.html
│   ├── login.html
│   ├── stok-pakan.html
│   ├── tambah-kambing.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── admin.js
│       ├── auth.js
│       ├── booking.js
│       ├── catalog.js
│       ├── detail.js
│       ├── feed.js
│       ├── kasir.js
│       ├── login.js
│       ├── main.js
│       ├── report.js
│       ├── store.js
│       └── ui.js
├── .github/
│   └── workflows/
│       └── deploy.yml
└── README.md
```

## Screenshot aplikasi

Screenshot berikut diambil dari tampilan aktual aplikasi.

### Halaman utama

![Landing page Kambing Kamil](docs/screenshots/landing-page.png)

### Alur pemesanan dan katalog

**Cara pesan**

![Langkah pemesanan kambing](docs/screenshots/cara-pesan.png)

**Katalog kambing**

![Katalog pilihan kambing](docs/screenshots/katalog-kambing.png)

**Form booking**

![Form pengajuan booking](docs/screenshots/form-booking.png)

### Halaman admin dan operasional

**Login admin**

![Halaman login admin](docs/screenshots/login-admin.png)

**Dashboard admin**

![Dashboard inventaris dan booking](docs/screenshots/dashboard-admin.png)

**Form kambing**

![Form tambah kambing](docs/screenshots/tambah-kambing.png)

**Kasir**

![Halaman transaksi kasir](docs/screenshots/kasir.png)

**Stok pakan**

![Manajemen stok pakan](docs/screenshots/stok-pakan.png)

**Laporan keuangan**

![Laporan keuangan](docs/screenshots/laporan-keuangan.png)

## Deployment

Aplikasi ini di-deploy melalui GitHub Pages menggunakan GitHub Actions. Workflow berada di `.github/workflows/deploy.yml` dan akan mem-build serta mem-publish folder `goat-farm` ke GitHub Pages setiap kali push ke branch `main` (secara manual juga tersedia melalui `workflow_dispatch`).

Aktifkan GitHub Pages pada pengaturan repository dengan memilih source "GitHub Actions" agar deployment dapat berjalan.

Tautan deployment akan tersedia setelah workflow pertama kali berjalan.

## Catatan pengembangan

Agar progres pengerjaan terlihat, buat commit terpisah untuk perubahan yang bermakna (misalnya fitur, perbaikan bug, dan dokumentasi), bukan satu commit besar di akhir.
