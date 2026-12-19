/**
 * data.js - Data Simulasi Realistis untuk Aplikasi BayarKita
 * Seluruh data tagihan, mahasiswa (SPP), kode tagihan, provider pulsa,
 * metode pembayaran, promo, dan FAQ disimpan secara lokal di sisi klien.
 */

const BILL_CATEGORIES = {
  pln: {
    id: "pln",
    label: "Listrik (PLN)",
    shortLabel: "PLN",
    inputLabel: "ID Pelanggan / Nomor Meter PLN",
    placeholder: "Contoh: 123456789012",
    ruleText: "Masukkan 8–12 digit angka ID Pelanggan PLN.",
    sampleIds: ["123456789012", "538901234567", "512345678901", "549012345678", "550011223344"],
    isAlphanumeric: false,
    adminFee: 2500
  },
  pdam: {
    id: "pdam",
    label: "Air Minum (PDAM)",
    shortLabel: "PDAM",
    inputLabel: "Nomor Pelanggan PDAM",
    placeholder: "Contoh: 3201009876",
    ruleText: "Masukkan 8–12 digit angka Nomor Pelanggan PDAM.",
    sampleIds: ["3201009876", "3201004512", "3175008899"],
    isAlphanumeric: false,
    adminFee: 2500
  },
  internet: {
    id: "internet",
    label: "Internet & TV Kabel",
    shortLabel: "Internet",
    inputLabel: "ID Pelanggan Internet (IndiHome / Biznet / FirstMedia)",
    placeholder: "Contoh: 122800451234",
    ruleText: "Masukkan 8–12 digit angka ID Pelanggan Internet.",
    sampleIds: ["122800451234", "144500987123", "131100778899"],
    isAlphanumeric: false,
    adminFee: 3000
  },
  seminar: {
    id: "seminar",
    label: "Seminar & Event",
    shortLabel: "Seminar",
    inputLabel: "Nomor Referensi / Kode Booking Event",
    placeholder: "Contoh: SEM2026TECH01",
    ruleText: "Masukkan 8–16 karakter alfanumerik (huruf & angka).",
    sampleIds: ["SEM2026TECH01", "CONF2026UX99", "WORKSHOPAI08"],
    isAlphanumeric: true,
    adminFee: 5000
  }
};

// Minimal 5 pelanggan PLN, 3 PDAM, 3 Internet, 3 Seminar
const BILL_DATA = {
  pln: {
    "123456789012": {
      id: "123456789012",
      name: "Budi Santoso",
      address: "Jl. Merdeka No. 45, Bandung",
      period: "Desember 2026",
      detailLabel: "Tarif / Daya",
      detailValue: "R1M / 1300 VA (Pascabayar)",
      amount: 245000,
      penalty: 0,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "538901234567": {
      id: "538901234567",
      name: "Siti Aminah",
      address: "Komp. Griya Asri Blok B4, Bekasi",
      period: "Desember 2026",
      detailLabel: "Tarif / Daya",
      detailValue: "R1 / 2200 VA (Pascabayar)",
      amount: 482500,
      penalty: 15000,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "512345678901": {
      id: "512345678901",
      name: "Ahmad Fauzi",
      address: "Jl. Sudirman No. 112, Jakarta Selatan",
      period: "Desember 2026",
      detailLabel: "Tarif / Daya",
      detailValue: "R2 / 3500 VA (Pascabayar)",
      amount: 785000,
      penalty: 0,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "549012345678": {
      id: "549012345678",
      name: "Rina Kartika",
      address: "Perum Permata Indah No. 18, Surabaya",
      period: "Desember 2026",
      detailLabel: "Tarif / Daya",
      detailValue: "R1 / 900 VA (Non-Subsidi)",
      amount: 164000,
      penalty: 5000,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "550011223344": {
      id: "550011223344",
      name: "Hendra Wijaya",
      address: "Jl. Diponegoro No. 88, Yogyakarta",
      period: "Desember 2026",
      detailLabel: "Tarif / Daya",
      detailValue: "R1 / 1300 VA (Pascabayar)",
      amount: 312000,
      penalty: 0,
      dueDate: "20 Desember 2026",
      status: "paid" // Contoh tagihan yang sudah lunas untuk testing edge case
    }
  },
  pdam: {
    "3201009876": {
      id: "3201009876",
      name: "Dewi Lestari",
      address: "PDAM Tirta Raharja - Cimahi Utara",
      period: "Desember 2026",
      detailLabel: "Pemakaian Air",
      detailValue: "24 m³ (Meter: 1420 - 1444)",
      amount: 118500,
      penalty: 0,
      dueDate: "25 Desember 2026",
      status: "unpaid"
    },
    "3201004512": {
      id: "3201004512",
      name: "Agus Pratama",
      address: "PDAM Surya Sembada - Gubeng, Surabaya",
      period: "Desember 2026",
      detailLabel: "Pemakaian Air",
      detailValue: "31 m³ (Meter: 0881 - 0912)",
      amount: 156000,
      penalty: 10000,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "3175008899": {
      id: "3175008899",
      name: "Nadia Kusuma",
      address: "PAM Jaya - Tebet, Jakarta Selatan",
      period: "Desember 2026",
      detailLabel: "Pemakaian Air",
      detailValue: "18 m³ (Meter: 2102 - 2120)",
      amount: 94000,
      penalty: 0,
      dueDate: "22 Desember 2026",
      status: "unpaid"
    }
  },
  internet: {
    "122800451234": {
      id: "122800451234",
      name: "Adi Nugroho",
      address: "IndiHome Fiber 50 Mbps + TV Interaktif",
      period: "Desember 2026",
      detailLabel: "Layanan",
      detailValue: "Paket Jitu 1P/2P - 50 Mbps",
      amount: 375000,
      penalty: 0,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "144500987123": {
      id: "144500987123",
      name: "PT Kreasi Digital Nusantara",
      address: "Biznet Home Internet 100 Mbps",
      period: "Desember 2026",
      detailLabel: "Layanan",
      detailValue: "Biznet Home 1D - 100 Mbps",
      amount: 575000,
      penalty: 25000,
      dueDate: "18 Desember 2026",
      status: "unpaid"
    },
    "131100778899": {
      id: "131100778899",
      name: "Rizky Ramadhan",
      address: "MyRepublic Nova 100 Mbps",
      period: "Desember 2026",
      detailLabel: "Layanan",
      detailValue: "MyRepublic Nova Unlimited",
      amount: 429000,
      penalty: 0,
      dueDate: "25 Desember 2026",
      status: "unpaid"
    }
  },
  seminar: {
    "SEM2026TECH01": {
      id: "SEM2026TECH01",
      name: "Adi Saputra",
      address: "National Web Engineering Summit 2026 - Balai Kartini Jakarta",
      period: "27 Desember 2026 (09:00 WIB)",
      detailLabel: "Kategori Tiket",
      detailValue: "Early Bird Developer Pass + Sertifikat",
      amount: 175000,
      penalty: 0,
      dueDate: "24 Desember 2026",
      status: "unpaid"
    },
    "CONF2026UX99": {
      id: "CONF2026UX99",
      name: "Clarissa Putri",
      address: "Indonesia Product & UI/UX Conference - ICE BSD",
      period: "10 Januari 2027 (08:30 WIB)",
      detailLabel: "Kategori Tiket",
      detailValue: "VIP All-Access + Workshop Kit",
      amount: 350000,
      penalty: 0,
      dueDate: "30 Desember 2026",
      status: "unpaid"
    },
    "WORKSHOPAI08": {
      id: "WORKSHOPAI08",
      name: "Fajar Maulana",
      address: "Hands-On AI & Cloud Bootcamp - Online Zoom",
      period: "28 Desember 2026 (13:00 WIB)",
      detailLabel: "Kategori Tiket",
      detailValue: "Student Ticket (Verifikasi KTM)",
      amount: 95000,
      penalty: 0,
      dueDate: "26 Desember 2026",
      status: "unpaid"
    }
  }
};

// Minimal 3 NIM (12 digit angka) dengan 6-8 item cicilan per semester
const SPP_STUDENTS = {
  "202310110001": {
    nim: "202310110001",
    name: "Adi Pratama Putra",
    faculty: "Fakultas Ilmu Komputer — Teknik Informatika",
    semester: "Semester Ganjil 2025/2026",
    installments: [
      { id: "SPP-01-1", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1 (Registrasi)", dueDate: "15 Agu 2025", amount: 1500000, status: "paid" },
      { id: "SPP-01-2", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", dueDate: "15 Sep 2025", amount: 1250000, status: "paid" },
      { id: "SPP-01-3", desc: "Praktikum Pemrograman Web & Basis Data", dueDate: "01 Okt 2025", amount: 450000, status: "unpaid" },
      { id: "SPP-01-4", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3 (Syarat UTS)", dueDate: "15 Okt 2025", amount: 1250000, status: "unpaid" },
      { id: "SPP-01-5", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", dueDate: "15 Nov 2025", amount: 1250000, status: "unpaid" },
      { id: "SPP-01-6", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-5 (Syarat UAS)", dueDate: "15 Des 2025", amount: 1250000, status: "unpaid" },
      { id: "SPP-01-7", desc: "Iuran Kemahasiswaan & Perpustakaan Digital", dueDate: "20 Des 2025", amount: 250000, status: "unpaid" }
    ]
  },
  "202310110002": {
    nim: "202310110002",
    name: "Nabila Azzahra",
    faculty: "Fakultas Ekonomi & Bisnis — Akuntansi",
    semester: "Semester Ganjil 2025/2026",
    installments: [
      { id: "SPP-02-1", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", dueDate: "15 Agu 2025", amount: 1400000, status: "paid" },
      { id: "SPP-02-2", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", dueDate: "15 Sep 2025", amount: 1100000, status: "paid" },
      { id: "SPP-02-3", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", dueDate: "15 Okt 2025", amount: 1100000, status: "paid" },
      { id: "SPP-02-4", desc: "Modul Laboratorium Akuntansi Keuangan", dueDate: "25 Okt 2025", amount: 350000, status: "unpaid" },
      { id: "SPP-02-5", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", dueDate: "15 Nov 2025", amount: 1100000, status: "unpaid" },
      { id: "SPP-02-6", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-5 (Syarat UAS)", dueDate: "15 Des 2025", amount: 1100000, status: "unpaid" }
    ]
  },
  "202310110003": {
    nim: "202310110003",
    name: "Bagas Mahendra",
    faculty: "Fakultas Teknik — Teknik Elektro",
    semester: "Semester Ganjil 2025/2026",
    installments: [
      { id: "SPP-03-1", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", dueDate: "15 Agu 2025", amount: 1600000, status: "paid" },
      { id: "SPP-03-2", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", dueDate: "15 Sep 2025", amount: 1350000, status: "unpaid" },
      { id: "SPP-03-3", desc: "Biaya Laboratorium Mikrokontroler & IoT", dueDate: "01 Okt 2025", amount: 550000, status: "unpaid" },
      { id: "SPP-03-4", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", dueDate: "15 Okt 2025", amount: 1350000, status: "unpaid" },
      { id: "SPP-03-5", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", dueDate: "15 Nov 2025", amount: 1350000, status: "unpaid" },
      { id: "SPP-03-6", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-5", dueDate: "15 Des 2025", amount: 1350000, status: "unpaid" },
      { id: "SPP-03-7", desc: "Asuransi Kesehatan Mahasiswa", dueDate: "20 Des 2025", amount: 150000, status: "paid" },
      { id: "SPP-03-8", desc: "Biaya Sertifikasi Kompetensi Teknik", dueDate: "28 Des 2025", amount: 600000, status: "unpaid" }
    ]
  }
};

// Kode Tagihan Langsung (termasuk contoh persis dari soal: 986248962486438)
const SPP_BILL_CODES = {
  "986248962486438": {
    code: "986248962486438",
    title: "Tagihan UTS",
    semester: "Semester 20252",
    nim: "202310110001",
    studentName: "Adi Pratama Putra",
    faculty: "Teknik Informatika",
    amount: 1250000,
    dueDate: "28 Desember 2026",
    status: "unpaid"
  },
  "986248962486439": {
    code: "986248962486439",
    title: "Tagihan UAS & Praktikum",
    semester: "Semester 20252",
    nim: "202310110002",
    studentName: "Nabila Azzahra",
    faculty: "Akuntansi",
    amount: 1450000,
    dueDate: "30 Desember 2026",
    status: "unpaid"
  },
  "986248962486440": {
    code: "986248962486440",
    title: "Tagihan Daftar Ulang",
    semester: "Semester 20251",
    nim: "202310110003",
    studentName: "Bagas Mahendra",
    faculty: "Teknik Elektro",
    amount: 1600000,
    dueDate: "15 Agustus 2025",
    status: "paid"
  }
};

// Provider Pulsa & Mapping Prefix Nomor HP Indonesia
const PROVIDERS = [
  {
    id: "telkomsel",
    name: "Telkomsel",
    short: "TSEL",
    color: "#e11d48",
    prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"],
    samplePhone: "081234567890"
  },
  {
    id: "xl",
    name: "XL Axiata",
    short: "XL",
    color: "#2563eb",
    prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"],
    samplePhone: "081798765432"
  },
  {
    id: "indosat",
    name: "Indosat Ooredoo",
    short: "IM3",
    color: "#eab308",
    prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"],
    samplePhone: "085612345678"
  },
  {
    id: "tri",
    name: "Tri (3)",
    short: "3",
    color: "#7c3aed",
    prefixes: ["0895", "0896", "0897", "0898", "0899"],
    samplePhone: "089611223344"
  },
  {
    id: "smartfren",
    name: "Smartfren",
    short: "SF",
    color: "#db2777",
    prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"],
    samplePhone: "088123456789"
  },
  {
    id: "axis",
    name: "Axis",
    short: "AXIS",
    color: "#9333ea",
    prefixes: ["0831", "0832", "0833", "0838"],
    samplePhone: "083812345678"
  }
];

const PULSA_NOMINALS = [
  { nominal: 10000, price: 11500, label: "Rp10.000" },
  { nominal: 25000, price: 26000, label: "Rp25.000" },
  { nominal: 50000, price: 50500, label: "Rp50.000" },
  { nominal: 100000, price: 99500, label: "Rp100.000" },
  { nominal: 200000, price: 198500, label: "Rp200.000" }
];

const DATA_PACKAGES = {
  telkomsel: [
    { id: "tsel-1", name: "Combo Sakti 15 GB", quota: "15 GB / 30 Hari", desc: "Kuota Nasional + 300 Menit Nelpon", price: 52000 },
    { id: "tsel-2", name: "Internet Sakti 32 GB", quota: "32 GB / 30 Hari", desc: "Full 24 Jam All Network", price: 88000 },
    { id: "tsel-3", name: "OMG! Nonton 55 GB", quota: "55 GB / 30 Hari", desc: "Bonus Prime Video & Disney+", price: 135000 },
    { id: "tsel-4", name: "Harian Hemat 5 GB", quota: "5 GB / 7 Hari", desc: "Cocok untuk kebutuhan darurat", price: 22000 }
  ],
  xl: [
    { id: "xl-1", name: "Xtra Combo Flex M", quota: "18 GB / 30 Hari", desc: "Bonus Kuota Lokal + WhatsApp", price: 49000 },
    { id: "xl-2", name: "Xtra Combo Flex XL", quota: "45 GB / 30 Hari", desc: "Rollover Kuota + Vidio Platinum", price: 98000 },
    { id: "xl-3", name: "Akrab Keluarga 65 GB", quota: "65 GB / 30 Hari", desc: "Bisa dibagi hingga 3 nomor", price: 125000 },
    { id: "xl-4", name: "Xtra On 4 GB", quota: "4 GB / Aktif Selamanya", desc: "Masa aktif mengikuti kartu", price: 28000 }
  ],
  indosat: [
    { id: "im3-1", name: "Freedom Internet 18 GB", quota: "18 GB / 30 Hari", desc: "100% Kuota Utama 24 Jam", price: 50000 },
    { id: "im3-2", name: "Freedom Internet 50 GB", quota: "50 GB / 30 Hari", desc: "Bebas khawatir pulsa terpotong", price: 100000 },
    { id: "im3-3", name: "Freedom U 10 GB", quota: "10 GB + Apps", desc: "Unlimited Sosmed & Streaming", price: 42000 },
    { id: "im3-4", name: "Sensasi Mingguan 7 GB", quota: "7 GB / 7 Hari", desc: "Aktif cepat 24 jam", price: 24000 }
  ],
  tri: [
    { id: "tri-1", name: "Happy 20 GB", quota: "20 GB / 30 Hari", desc: "Kuota Nasional 24 Jam", price: 46000 },
    { id: "tri-2", name: "Happy 42 GB", quota: "42 GB / 30 Hari", desc: "Streaming lancar tanpa batas jam", price: 79000 },
    { id: "tri-3", name: "AlwaysOn 12 GB", quota: "12 GB / Masa Aktif Kartu", desc: "Anti hangus sampai masa aktif habis", price: 55000 },
    { id: "tri-4", name: "Mini Happy 6 GB", quota: "6 GB / 7 Hari", desc: "Hemat untuk mingguan", price: 19000 }
  ],
  smartfren: [
    { id: "sf-1", name: "Unlimited Nonstop 20 GB", quota: "20 GB / 30 Hari", desc: "Akses tetap jalan setelah FUP", price: 55000 },
    { id: "sf-2", name: "Kuota 45 GB", quota: "45 GB / 30 Hari", desc: "Full 4G LTE Cepat", price: 85000 },
    { id: "sf-3", name: "Unlimited Harian 28 Hari", quota: "1.5 GB / Hari", desc: "Reset kuota setiap hari", price: 75000 },
    { id: "sf-4", name: "Gokil Max 12 GB", quota: "12 GB / 30 Hari", desc: "Kuota Nasional + Kuota Lokal", price: 36000 }
  ],
  axis: [
    { id: "axis-1", name: "BRONET 24 Jam 16 GB", quota: "16 GB / 30 Hari", desc: "Kuota utama + bonus weekend", price: 44000 },
    { id: "axis-2", name: "OWSEM 40 GB", quota: "40 GB / 30 Hari", desc: "Kuota Utama, Sosmed, Game & Musik", price: 78000 },
    { id: "axis-3", name: "BOOOST 10 GB", quota: "10 GB / 30 Hari", desc: "Anti boros kuota", price: 32000 },
    { id: "axis-4", name: "BRONET Mini 5 GB", quota: "5 GB / 7 Hari", desc: "Pas untuk kuliah online", price: 18500 }
  ]
};

// Bank Virtual Account & Lokasi Teller
const VA_BANKS = [
  { id: "bca", name: "BCA Virtual Account", prefix: "88014", steps: ["Buka aplikasi BCA Mobile / myBCA", "Pilih menu m-Transfer > BCA Virtual Account", "Masukkan nomor VA dan periksa detail tagihan", "Masukkan PIN m-BCA untuk menyelesaikan pembayaran"] },
  { id: "bni", name: "BNI Virtual Account", prefix: "82410", steps: ["Buka aplikasi BNI Mobile Banking", "Pilih Transfer > Virtual Account Billing", "Masukkan nomor VA dan konfirmasi nominal", "Masukkan Password Transaksi Anda"] },
  { id: "mandiri", name: "Mandiri Virtual Account", prefix: "89022", steps: ["Buka aplikasi Livin' by Mandiri", "Pilih menu Bayar > Multipayment > BayarKita", "Masukkan nomor Virtual Account", "Konfirmasi nominal dan masukkan PIN Livin'"] },
  { id: "bri", name: "BRI Virtual Account (BRIVA)", prefix: "88810", steps: ["Buka aplikasi BRImo", "Pilih menu Pembayaran > BRIVA", "Input nomor BRIVA di atas", "Periksa tagihan lalu masukkan PIN BRImo"] }
];

const TELLER_OUTLETS = [
  { name: "Indomaret / Ceriamart", address: "Seluruh gerai Indomaret terdekat (Buka 24 Jam)" },
  { name: "Alfamart / Alfamidi / Dan+Dan", address: "Seluruh gerai Alfamart di Indonesia" },
  { name: "Kantor Pos Indonesia", address: "Loket Pospay Kantor Cabang Utama & Pembantu" },
  { name: "Loket Mitra BayarKita Center", address: "Jl. Asia Afrika No. 102, Bandung & Ruko Sudirman Blok A3, Jakarta" }
];

const PROMO_BANNERS = [
  {
    tag: "Promo Mahasiswa",
    title: "Bebas Biaya Admin Bayar SPP & UTS!",
    desc: "Khusus pembayaran cicilan biaya kuliah via Virtual Account dan QRIS selama periode semester 2025/2026.",
    actionText: "Bayar SPP Sekarang",
    targetView: "spp"
  },
  {
    tag: "Cashback PLN",
    title: "Bayar Listrik PLN Lebih Awal, Hemat Rp10.000",
    desc: "Hindari denda keterlambatan PLN Pascabayar dengan cek tagihan rutin sebelum tanggal 20 setiap bulan.",
    actionText: "Cek Tagihan PLN",
    targetView: "tagihan"
  },
  {
    tag: "Flash Sale Kuota",
    title: "Paket Data & Pulsa All Operator Langsung Masuk",
    desc: "Deteksi otomatis provider dari nomor HP Anda dengan harga paling kompetitif.",
    actionText: "Isi Pulsa & Data",
    targetView: "pulsa"
  }
];

const FAQ_ITEMS = [
  {
    q: "Apakah transaksi di BayarKita menggunakan uang sungguhan?",
    a: "Tidak. BayarKita adalah aplikasi simulasi frontend (client-side) yang berjalan sepenuhnya di browser menggunakan JavaScript dan LocalStorage. Tidak ada pemotongan saldo bank nyata."
  },
  {
    q: "Bagaimana cara menguji fitur Tagihan Umum (PLN, PDAM, Internet, Seminar)?",
    a: "Masuk ke menu Bayar Tagihan, pilih kategori layanan, lalu klik salah satu chip 'Contoh Nomor' di bawah kolom input (misalnya 123456789012 untuk PLN) dan tekan tombol Cek Tagihan."
  },
  {
    q: "Bagaimana cara mencoba fitur unggulan Biaya Kuliah / SPP?",
    a: "Masuk ke menu Biaya Kuliah / SPP. Anda dapat memilih Mode NIM (contoh: 202310110001) untuk mencentang beberapa cicilan sekaligus, atau Mode Kode Tagihan (contoh: 986248962486438) untuk melihat tagihan UTS spesifik."
  },
  {
    q: "Di mana data riwayat transaksi dan status lunas disimpan?",
    a: "Seluruh riwayat transaksi, saldo simulasi, dan status pembayaran disimpan di LocalStorage browser Anda sehingga tetap aman saat halaman di-refresh. Anda dapat menghapus atau mereset data kapan saja."
  },
  {
    q: "Bagaimana cara mencetak atau menyimpan struk pembayaran ke PDF?",
    a: "Setelah pembayaran berhasil (atau melalui tombol 'Lihat Struk' di halaman Riwayat), klik 'Cetak Struk' untuk mencetak via dialog browser atau klik 'Unduh PDF' untuk menghasilkan file struk PDF."
  }
];
