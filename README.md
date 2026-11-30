# Kambing Kamil

Proyek UTS Pemrograman Website: prototipe website peternakan kambing untuk menampilkan katalog, menerima booking, dan mengelola operasional sederhana (inventaris, kasir, stok pakan, laporan).

**Demo:** https://levmoriarty20.github.io/project-website/
**Repository:** [LevMoriarty20/project-website](https://github.com/LevMoriarty20/project-website)

## Fitur

**Publik**
- Katalog kambing dirender dari data inventaris, jadi kambing baru dari admin langsung tampil.
- Halaman detail kambing, form booking dengan validasi (nama, nomor WhatsApp, tanggal) dan estimasi DP 30%.

**Admin** (wajib login)
- Dashboard inventaris: cari, tambah, edit, hapus, ekspor CSV.
- Detail booking: konfirmasi DP, konfirmasi pelunasan (otomatis tercatat ke laporan), pembatalan (kambing tersedia kembali).
- Kasir: keranjang, metode pembayaran, validasi uang tunai, cetak struk.
- Stok pakan: tambah, kurangi, edit nama/satuan, hapus pakan (dengan konfirmasi), dan tampilkan tabel riwayat pergerakan stok (tanggal, jenis pakan, aksi, jumlah, stok akhir). Penyimpanan di localStorage. Tandai stok menipis (bawah ambang 10) dengan badge warna. Terintegrasi dengan laporan keuangan.
- Tema terang/gelap dan tata letak responsif.

Aturan data: nama kambing tidak dapat diubah setelah dibuat, dan kambing dengan riwayat booking atau transaksi tidak dapat dihapus.

## Cara menjalankan

1. Clone atau unduh repository ini.
2. Buka folder `goat-farm` di VS Code, jalankan `index.html` dengan Live Server, atau buka langsung di browser.
3. Dashboard admin: buka `login.html`, akun demo:
   - Email: `admin@kambingkamil.id`
   - Password: `admin123`

Tidak perlu instalasi dependency atau server backend.

## Alur uji cepat

1. Login admin → **Tambah kambing** (kode format `K-301`) → kambing muncul di katalog.
2. Buka katalog → booking kambing tersebut → muncul di dashboard sebagai *Menunggu*.
3. Detail booking → **Konfirmasi DP** → **Konfirmasi pelunasan** → transaksi masuk ke **Laporan**.
4. Booking lain → **Batalkan booking** → kambing kembali *Tersedia*.
5. Akses `admin.html` tanpa login → otomatis diarahkan ke `login.html`.

## Struktur

```
.
├── .github/workflows/pages.yml   # deploy otomatis ke GitHub Pages
├── docs/
│   ├── blueprint.html            # dokumen perancangan
│   └── screenshots/              # gambar untuk README
└── goat-farm/
    ├── *.html                    # halaman publik dan admin
    ├── css/styles.css
    └── js/
        ├── auth.js               # login, logout, guard admin
        ├── storage.js            # localStorage, data demo, helper
        ├── ui.js                 # toast, tema, navigasi, helper tampilan
        ├── catalog.js            # katalog dan form booking
        ├── booking-detail.js     # DP, pelunasan, pembatalan
        ├── admin.js              # dashboard dan CRUD kambing
        ├── feed.js               # stok pakan
        ├── report.js             # laporan keuangan
        ├── kasir.js              # halaman kasir
        ├── detail.js             # detail kambing
        └── app.js                # render awal dan API global
```

## Penyimpanan dan batasan demo

Data disimpan di `localStorage` browser: hanya ada di perangkat yang sama dan hilang jika penyimpanan browser dihapus. Login dicek di sisi klien (tanpa server), jadi hanya untuk demo dan tidak boleh dipakai melindungi data nyata. Belum ada database atau sinkronisasi antarperangkat.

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

Situs dipublikasikan lewat GitHub Pages memakai workflow `.github/workflows/pages.yml` (folder `goat-farm` sebagai root situs).

Aktivasi sekali saja: **Settings → Pages → Source: GitHub Actions**, lalu push ke `main`. Alamat: https://levmoriarty20.github.io/project-website/

## Kredit

Desain landing page diadaptasi dari template aura.build ("Nexus Pro X"/hasil remix), dimodifikasi untuk proyek Kambing Kamil.
