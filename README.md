<div align="center">

<img src="https://img.shields.io/badge/BK-BayarKita-0ea5e9?style=for-the-badge&labelColor=0369a1" alt="BayarKita Logo" height="42" />

# BayarKita — Aplikasi Web Pembayaran Tagihan Multi-Layanan & Pengisian Pulsa

**Aplikasi Web Fintech Client-Side Modern (SPA) untuk Simulasi Pembayaran Tagihan Rutin, Cicilan Biaya Kuliah / SPP Mahasiswa, dan Pengisian Pulsa & Paket Data dengan Penyimpanan `LocalStorage`.**

[![HTML5](https://img.shields.io/badge/HTML5-Semantic_UI-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#teknologi)
[![CSS3](https://img.shields.io/badge/CSS3-Design_Tokens_&_Dark_Mode-0284c7?style=for-the-badge&logo=css3&logoColor=white)](#teknologi)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+_SPA-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#teknologi)
[![Storage](https://img.shields.io/badge/Storage-LocalStorage-0ea5e9?style=for-the-badge)](#fitur-utama)
[![Chart.js](https://img.shields.io/badge/Chart.js-Analytics-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](#teknologi)

[Ringkasan Proyek](#-ringkasan-proyek) • [Fitur Utama](#-fitur-utama) • [Alur Pembayaran](#-alur--metode-pembayaran) • [Teknologi](#-teknologi) • [Struktur Proyek](#-struktur-proyek) • [Cara Menjalankan](#-cara-menjalankan) • [Data Demo](#-data-simulasi-demo)

</div>

---

## 📌 Ringkasan Proyek

**BayarKita** adalah aplikasi web frontend bertema **Sky Blue (Biru Muda)** yang dirancang untuk mensimulasikan pengalaman pembayaran tagihan digital secara realistis layaknya platform fintech modern (Tokopedia, DANA, PLN Mobile). Seluruh proses berjalan 100% di sisi klien (*client-side*) tanpa memerlukan server backend maupun database eksternal.

Aplikasi ini menekankan pada:
- **Antarmuka Desktop-First yang Rapi & Responsif** (Sidebar navigasi + *Split-Pane Checkout* untuk desktop, serta drawer responsif untuk tablet dan mobile).
- **Manajemen State Client-Side (`LocalStorage`)** yang menjaga saldo simulasi, status pelunasan tagihan, status cicilan SPP, profil pengguna, tema **Dark/Light Mode**, dan riwayat transaksi tetap persisten meski halaman di-refresh.
- **Validasi Ketat & Pengalaman Pengguna Lengkap** mulai dari input, validasi *real-time*, *loading state*, penanganan *edge case*, hingga cetak struk dan ekspor PDF.

---

## ✨ Fitur Utama

| Modul | Deskripsi Fitur |
| :--- | :--- |
| **🏠 Dashboard / Beranda** | Ringkasan saldo simulasi, fitur top-up saldo cepat, total pengeluaran, *promo banner carousel*, tombol akses cepat 6 layanan, transaksi terakhir, dan daftar nomor uji cepat. |
| **🧾 Bayar Tagihan Umum** | Pembayaran **Listrik (PLN)**, **Air Minum (PDAM)**, **Internet & TV Kabel**, serta **Seminar & Event** (mendukung kode referensi alfanumerik), lengkap dengan deteksi tagihan yang sudah lunas. |
| **🎓 Biaya Kuliah / SPP (Unggulan)** | **Mode NIM (12 Digit)**: menampilkan profil mahasiswa dan 6–8 cicilan semester dalam tabel interaktif ber-checkbox (bisa pilih banyak sekaligus & total otomatis terhitung).<br>**Mode Kode Tagihan**: pencarian kode spesifik seperti `986248962486438 \| Tagihan UTS \| Semester 20252 \| Belum Lunas`. |
| **📱 Isi Pulsa & Paket Data** | 6 provider (**Telkomsel, XL Axiata, Indosat Ooredoo, Tri, Smartfren, Axis**) dengan **auto-detect provider** dari prefix `08xx`, nominal pulsa (`Rp10rb–Rp200rb` + custom), serta paket data per operator. |
| **📊 Riwayat Transaksi & Statistik** | Grafik pengeluaran per kategori (**Chart.js**), filter pencarian teks/kategori/metode bayar, tombol **Lihat Struk** ulang, serta **Hapus Riwayat** dengan dialog konfirmasi. |
| **⚙️ Fitur Pendukung** | Toggle **Dark / Light Mode**, modal **Profil User** (edit nama, email, NIM & top-up saldo), halaman **Bantuan & FAQ**, serta tombol **Reset Data Simulasi**. |

---

## 💳 Alur & Metode Pembayaran

Setiap transaksi mengikuti alur lengkap: **`Input → Validasi Real-Time → Cek Tagihan / Preview → Pilih Metode Bayar → Loading State → Modal Struk Resmi`**.

Tersedia **3 metode pembayaran wajib** di seluruh modul:
1. **Virtual Account (VA)** — Mendukung BCA, BNI, Mandiri, dan BRI dengan generate nomor VA unik otomatis, tombol salin, dan panduan transfer langkah demi langkah.
2. **QRIS** — Menampilkan kode QR dinamis (`qrcode.js` dengan *fallback* Canvas offline) beserta **countdown timer 5 menit (`05:00`)**.
3. **Bayar di Teller / Kasir** — Menghasilkan kode pembayaran unik (`BYK-XXXX-XXXX`) disertai daftar alamat gerai mitra (Indomaret, Alfamart, Kantor Pos, Loket Mitra BayarKita).

Setelah pembayaran berhasil:
- Muncul **Modal Konfirmasi & Struk Pembayaran** yang dapat dicetak bersih menggunakan `window.print()` (`@media print`) atau diunduh sebagai file PDF melalui **jsPDF**.

---

## 🛠️ Teknologi

- **HTML5** — Struktur semantik (`<aside>`, `<header>`, `<main>`, `<section>`) dengan atribut aksesibilitas ARIA dan navigasi keyboard (`Escape` menutup modal).
- **CSS3** — Flexbox, CSS Grid, CSS Custom Properties (*Design Tokens*), tema Dark/Light Mode, transisi halus, dan `@media print`.
- **Vanilla JavaScript (ES6+)** — Arsitektur modular terpisah (`data.js`, `utils.js`, `storage.js`, `app.js`).
- **Library CDN**:
  - `qrcodejs` (Render QRIS)
  - `jsPDF` (Ekspor struk ke PDF)
  - `Chart.js` (Grafik statistik pengeluaran)

---

## 📂 Struktur Proyek

```text
Bayar-Kita_Adi/
├── css/
│   └── styles.css       # Design tokens (Sky Blue + Dark/Light Mode), layout desktop & responsif
├── js/
│   ├── data.js          # Data dummy realistis (PLN, PDAM, Internet, Seminar, SPP, Pulsa, FAQ)
│   ├── utils.js         # Formatter Rupiah/tanggal, validasi regex, toast, QR & PDF generator
│   ├── storage.js       # State management & persistensi LocalStorage
│   └── app.js           # Controller utama SPA, event handling & komponen 3 metode pembayaran
├── index.html           # Halaman utama SPA, modal struk, modal profil & konfirmasi
├── .gitignore           # Daftar file/folder sistem yang diabaikan Git
└── README.md            # Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan

Aplikasi ini **100% client-side** sehingga tidak memerlukan instalasi server atau database:

1. **Clone / Unduh** repositori ini:
   ```bash
   git clone https://github.com/septiadi00000000/Bayar-Kita_Adi.git
   ```
2. Buka folder proyek lalu klik ganda file **`index.html`** menggunakan browser modern (Google Chrome / Microsoft Edge / Firefox), atau jalankan melalui ekstensi **Live Server** di VS Code.

---

## 🧪 Data Simulasi (Demo)

Gunakan nomor berikut untuk menguji seluruh skenario normal maupun *edge case*:

| Kategori | Nomor / Kode Uji | Keterangan |
| :--- | :--- | :--- |
| **Listrik PLN** | `123456789012`, `538901234567`, `512345678901`, `549012345678` | Tagihan aktif (belum lunas, termasuk simulasi denda) |
| **Listrik PLN (Lunas)** | `550011223344` | Pengujian *edge case* tagihan sudah lunas |
| **Air PDAM** | `3201009876`, `3201004512`, `3175008899` | Tagihan air bulanan berbagai wilayah |
| **Internet & TV** | `122800451234`, `144500987123`, `131100778899` | IndiHome, Biznet Home, MyRepublic |
| **Seminar / Event** | `SEM2026TECH01`, `CONF2026UX99`, `WORKSHOPAI08` | Validasi alfanumerik 8–16 karakter |
| **NIM Kuliah (12 Digit)** | `202310110001`, `202310110002`, `202310110003` | Masing-masing berisi 6–8 item cicilan semester |
| **Kode Tagihan Kuliah** | `986248962486438`, `986248962486439`, `986248962486440` | Tagihan UTS, Tagihan UAS, Daftar Ulang (Lunas) |
| **No. HP (Pulsa/Data)** | `081234567890`, `081798765432`, `085612345678`, `089611223344` | Deteksi otomatis Telkomsel, XL, Indosat, Tri |

---

<div align="center">
  Dibuat untuk Proyek Frontend Development — <strong>BayarKita</strong>
</div>
