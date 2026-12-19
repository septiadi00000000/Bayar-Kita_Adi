/**
 * utils.js - Fungsi Utilitas & Validasi untuk Aplikasi BayarKita
 */

/**
 * Format angka menjadi mata uang Rupiah (contoh: Rp245.000)
 */
function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return "Rp" + num.toLocaleString("id-ID");
}

/**
 * Format timestamp ISO menjadi tanggal & jam Indonesia yang rapi
 */
function formatDateTime(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }) + " WIB";
}

/**
 * Escape HTML untuk mencegah XSS saat merender input pengguna
 */
function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generator ID Transaksi unik
 */
function generateTrxId(prefix = "TRX") {
  const now = new Date();
  const ymd =
    now.getFullYear().toString().slice(-2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${ymd}-${rand}`;
}

/**
 * Generator nomor Virtual Account simulasi
 */
function generateVANumber(bankPrefix, customerRef) {
  const digits = String(customerRef || "12345678").replace(/\D/g, "");
  const suffix = digits.slice(-8).padStart(8, "0");
  return `${bankPrefix}${suffix}`;
}

/**
 * Generator kode pembayaran Teller / Kasir simulasi
 */
function generateCashierCode() {
  const part1 = Math.floor(1000 + Math.random() * 9000);
  const part2 = Math.floor(1000 + Math.random() * 9000);
  return `BYK-${part1}-${part2}`;
}

/**
 * Validasi nomor pelanggan tagihan umum
 * - PLN/PDAM/Internet: 8-12 digit angka
 * - Seminar: 8-16 karakter alfanumerik (boleh huruf, angka, tanda hubung)
 */
function validateBillNumber(value, categoryId) {
  const clean = String(value || "").trim();
  const cat = BILL_CATEGORIES[categoryId];
  if (!clean) {
    return { valid: false, message: "Nomor pelanggan / referensi wajib diisi." };
  }
  if (cat && cat.isAlphanumeric) {
    if (!/^[A-Za-z0-9-]{8,16}$/.test(clean)) {
      return {
        valid: false,
        message: "Kode booking seminar harus 8–16 karakter alfanumerik (huruf & angka)."
      };
    }
    return { valid: true, value: clean.toUpperCase() };
  }
  if (!/^\d{8,12}$/.test(clean)) {
    return {
      valid: false,
      message: "Nomor pelanggan harus terdiri dari 8–12 digit angka saja."
    };
  }
  return { valid: true, value: clean };
}

/**
 * Validasi NIM Mahasiswa (12 digit angka)
 */
function validateNim(value) {
  const clean = String(value || "").trim();
  if (!clean) {
    return { valid: false, message: "NIM mahasiswa wajib diisi." };
  }
  if (!/^\d{12}$/.test(clean)) {
    return { valid: false, message: "Format NIM tidak valid. Harus tepat 12 digit angka." };
  }
  return { valid: true, value: clean };
}

/**
 * Validasi Kode Tagihan Kuliah (8-18 digit angka)
 */
function validateBillCode(value) {
  const clean = String(value || "").trim();
  if (!clean) {
    return { valid: false, message: "Nomor / Kode tagihan wajib diisi." };
  }
  if (!/^\d{8,18}$/.test(clean)) {
    return { valid: false, message: "Kode tagihan harus berupa 8–18 digit angka." };
  }
  return { valid: true, value: clean };
}

/**
 * Validasi Nomor HP Indonesia (10-13 digit, dimulai dengan 08)
 */
function validatePhone(value) {
  const clean = String(value || "").trim();
  if (!clean) {
    return { valid: false, message: "Nomor handphone wajib diisi." };
  }
  if (!clean.startsWith("08")) {
    return { valid: false, message: "Nomor handphone harus diawali dengan 08." };
  }
  if (!/^08\d{8,11}$/.test(clean)) {
    return { valid: false, message: "Nomor handphone harus 10–13 digit angka (contoh: 081234567890)." };
  }
  return { valid: true, value: clean };
}

/**
 * Deteksi Provider berdasarkan prefix 4 digit awal nomor HP
 */
function detectProviderByPhone(phone) {
  const clean = String(phone || "").replace(/\D/g, "");
  if (clean.length < 4) return null;
  const prefix = clean.slice(0, 4);
  return PROVIDERS.find((p) => p.prefixes.includes(prefix)) || null;
}

/**
 * Tampilkan Toast Notification yang aksesibel
 */
function showToast(title, message = "", type = "info", duration = 3500) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");

  const icons = {
    success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    warning: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
  };

  toast.innerHTML = `
    <span style="flex-shrink:0;margin-top:2px;">${icons[type] || icons.info}</span>
    <div class="toast-content">
      <strong>${escapeHTML(title)}</strong>
      ${message ? `<span>${escapeHTML(message)}</span>` : ""}
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, duration);
}

/**
 * Render QR Code ke dalam elemen target.
 * Menggunakan library qrcode.js (CDN) bila tersedia, dengan fallback Canvas deterministik.
 */
function renderQRCode(containerEl, payloadText) {
  if (!containerEl) return;
  containerEl.innerHTML = "";

  // Cek apakah QRCode dari qrcodejs CDN tersedia
  if (typeof window.QRCode === "function") {
    try {
      new window.QRCode(containerEl, {
        text: payloadText,
        width: 164,
        height: 164,
        colorDark: "#0f172a",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 0
      });
      return;
    } catch (err) {
      // Lanjut ke fallback canvas jika gagal
    }
  }

  // Fallback Canvas QR-like matrix (tetap rapi saat offline)
  const canvas = document.createElement("canvas");
  canvas.width = 164;
  canvas.height = 164;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 164, 164);

  const grid = 21;
  const cell = Math.floor(148 / grid);
  const offset = 8;
  ctx.fillStyle = "#0f172a";

  const drawFinder = (gx, gy) => {
    ctx.fillRect(offset + gx * cell, offset + gy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(offset + (gx + 1) * cell, offset + (gy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(offset + (gx + 2) * cell, offset + (gy + 2) * cell, 3 * cell, 3 * cell);
  };

  drawFinder(0, 0);
  drawFinder(grid - 7, 0);
  drawFinder(0, grid - 7);

  let seed = 0;
  for (let i = 0; i < payloadText.length; i++) {
    seed = (seed * 31 + payloadText.charCodeAt(i)) % 999983;
  }

  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const inFinder =
        (x < 8 && y < 8) ||
        (x >= grid - 8 && y < 8) ||
        (x < 8 && y >= grid - 8);
      if (inFinder) continue;
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      if (seed % 2 === 0) {
        ctx.fillRect(offset + x * cell, offset + y * cell, cell, cell);
      }
    }
  }
  containerEl.appendChild(canvas);
}

/**
 * Ekspor Struk Transaksi ke PDF menggunakan jsPDF (CDN) atau fallback window.print()
 */
function downloadReceiptPDF(trx) {
  if (!trx) return;

  if (window.jspdf && typeof window.jspdf.jsPDF === "function") {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "mm", format: "a5" });

      doc.setFillColor(14, 165, 233);
      doc.rect(0, 0, 148, 28, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("BayarKita", 14, 13);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("Bukti Pembayaran Resmi (Simulasi)", 14, 20);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("TRANSAKSI BERHASIL", 14, 40);

      doc.setDrawColor(203, 213, 225);
      doc.line(14, 44, 134, 44);

      const rows = [
        ["ID Transaksi", trx.id],
        ["Tanggal & Waktu", formatDateTime(trx.createdAt)],
        ["Kategori Layanan", trx.categoryLabel],
        ["Nomor / ID Tujuan", trx.targetId],
        ["Nama / Deskripsi", trx.title],
        ["Detail", trx.subtitle || "-"],
        ["Metode Pembayaran", trx.paymentMethodLabel],
        ["Referensi Bayar", trx.paymentRef || "-"],
        ["Nominal Pokok", formatRupiah(trx.subtotal)],
        ["Biaya Admin / Denda", formatRupiah((trx.adminFee || 0) + (trx.penalty || 0))]
      ];

      let y = 53;
      doc.setFontSize(9.5);
      rows.forEach(([label, val]) => {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139);
        doc.text(label, 14, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 23, 42);
        const lines = doc.splitTextToSize(String(val), 68);
        doc.text(lines, 134, y, { align: "right" });
        y += Math.max(7, lines.length * 5 + 2);
      });

      doc.line(14, y, 134, y);
      y += 9;
      doc.setFontSize(11);
      doc.text("TOTAL BAYAR", 14, y);
      doc.setTextColor(2, 132, 199);
      doc.setFontSize(13);
      doc.text(formatRupiah(trx.total), 134, y, { align: "right" });

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.setFont("helvetica", "normal");
      doc.text("Simpan struk ini sebagai bukti pembayaran yang sah (Simulasi BayarKita).", 74, 195, { align: "center" });

      doc.save(`Struk-${trx.id}.pdf`);
      showToast("PDF Berhasil Diunduh", `File Struk-${trx.id}.pdf telah disimpan.`, "success");
      return;
    } catch (e) {
      // Fallback ke window.print()
    }
  }

  showToast("Mode Cetak Browser", "Library PDF offline, membuka dialog cetak / Simpan sebagai PDF.", "info");
  window.print();
}
