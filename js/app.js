/**
 * app.js - Main Application Controller untuk BayarKita (SPA)
 * Mengatur navigasi SPA, validasi form real-time, simulasi API (setTimeout),
 * komponen 3 metode pembayaran (VA, QRIS + timer 5 menit, Teller),
 * fitur unggulan Biaya Kuliah/SPP, Pulsa & Data, Riwayat + Chart.js, dan Struk PDF/Print.
 */

const App = {
  currentView: "dashboard",
  activePromoIndex: 0,
  promoTimer: null,
  qrisIntervals: {},
  spendingChartInstance: null,
  confirmCallback: null,
  lastReceiptTrx: null,

  // State UI sementara per modul
  billState: {
    category: "pln",
    currentBill: null,
    selectedMethod: null,
    selectedBank: "bca",
    vaNumber: "",
    cashierCode: ""
  },

  sppState: {
    mode: "nim", // 'nim' | 'code'
    currentStudent: null,
    selectedItemIds: new Set(),
    currentBillCode: null,
    selectedMethod: null,
    selectedBank: "bca",
    vaNumber: "",
    cashierCode: ""
  },

  pulsaState: {
    providerId: "telkomsel",
    phone: "",
    tab: "pulsa", // 'pulsa' | 'paket'
    selectedNominal: 25000,
    customNominal: null,
    selectedPaketId: "tsel-1",
    selectedMethod: null,
    selectedBank: "bca",
    vaNumber: "",
    cashierCode: ""
  },

  init() {
    StorageManager.init();
    this.initTheme();
    this.bindGlobalEvents();
    this.initDashboard();
    this.initTagihanModule();
    this.initSppModule();
    this.initPulsaModule();
    this.initHistoryModule();
    this.initFaqModule();
    this.syncUIState();
    this.navigateTo("dashboard");
  },

  /* ========================================================================
     1. THEME, NAVIGATION & GLOBAL SYNC
     ======================================================================== */
  initTheme() {
    const savedTheme = StorageManager.getTheme();
    this.applyTheme(savedTheme);

    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      this.applyTheme(next);
      StorageManager.setTheme(next);
      if (this.currentView === "riwayat") {
        this.renderSpendingChart();
      }
    });
  },

  applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const sun = document.getElementById("themeIconSun");
    const moon = document.getElementById("themeIconMoon");
    if (theme === "dark") {
      sun.classList.remove("hidden");
      moon.classList.add("hidden");
    } else {
      sun.classList.add("hidden");
      moon.classList.remove("hidden");
    }
  },

  bindGlobalEvents() {
    // Sidebar nav items
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.navigateTo(btn.dataset.view);
        this.closeMobileSidebar();
      });
    });

    // Delegate data-nav & data-quick-tagihan clicks
    document.body.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        this.navigateTo(navBtn.dataset.nav);
      }
      const quickBillBtn = e.target.closest("[data-quick-tagihan]");
      if (quickBillBtn) {
        const cat = quickBillBtn.dataset.quickTagihan;
        this.navigateTo("tagihan");
        this.selectBillCategory(cat);
      }
    });

    // Mobile drawer
    document.getElementById("openSidebarBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarOverlay").classList.add("open");
    });
    document.getElementById("closeSidebarBtn").addEventListener("click", () => this.closeMobileSidebar());
    document.getElementById("sidebarOverlay").addEventListener("click", () => this.closeMobileSidebar());

    // Profile & Top-Up Modal
    const openProfile = () => this.openProfileModal();
    document.getElementById("openProfileBtn").addEventListener("click", openProfile);
    document.getElementById("topbarWalletBtn").addEventListener("click", openProfile);
    document.getElementById("dashTopUpBtn").addEventListener("click", openProfile);
    document.getElementById("closeProfileModalBtn").addEventListener("click", () => this.closeModal("profileModal"));

    document.getElementById("profileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("profileNameInput").value.trim();
      const email = document.getElementById("profileEmailInput").value.trim();
      const nim = document.getElementById("profileNimInput").value.trim();
      if (!name || !email) {
        showToast("Validasi Gagal", "Nama dan email tidak boleh kosong.", "error");
        return;
      }
      StorageManager.updateUser({ name, email, nim });
      this.syncUIState();
      this.closeModal("profileModal");
      showToast("Profil Diperbarui", `Selamat datang, ${name}!`, "success");
    });

    document.querySelectorAll("[data-topup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const amount = Number(btn.dataset.topup);
        StorageManager.topUpBalance(amount);
        this.syncUIState();
        showToast("Top-Up Berhasil", `Saldo simulasi bertambah ${formatRupiah(amount)}.`, "success");
      });
    });

    // Receipt Modal
    document.getElementById("closeReceiptModalBtn").addEventListener("click", () => this.closeModal("receiptModal"));
    document.getElementById("printReceiptBtn").addEventListener("click", () => window.print());
    document.getElementById("downloadPdfBtn").addEventListener("click", () => {
      if (this.lastReceiptTrx) downloadReceiptPDF(this.lastReceiptTrx);
    });

    // Confirm Modal
    document.getElementById("closeConfirmModalBtn").addEventListener("click", () => this.closeModal("confirmModal"));
    document.getElementById("confirmCancelBtn").addEventListener("click", () => this.closeModal("confirmModal"));
    document.getElementById("confirmProceedBtn").addEventListener("click", () => {
      if (typeof this.confirmCallback === "function") {
        this.confirmCallback();
      }
      this.closeModal("confirmModal");
    });

    // Close modal on backdrop click or Escape
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
        this.closeMobileSidebar();
      }
    });
  },

  closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  },

  navigateTo(viewId) {
    this.currentView = viewId;
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewId}`);
    });
    document.querySelectorAll(".nav-item[data-view]").forEach((nav) => {
      const active = nav.dataset.view === viewId;
      nav.classList.toggle("active", active);
      nav.setAttribute("aria-current", active ? "page" : "false");
    });

    const titles = {
      dashboard: ["Dashboard Utama", "Ringkasan saldo simulasi & akses cepat seluruh layanan"],
      tagihan: ["Bayar Tagihan", "Listrik PLN, Air PDAM, Internet & Registrasi Seminar"],
      spp: ["Biaya Kuliah / SPP", "Cek cicilan semester via NIM atau Kode Tagihan mahasiswa"],
      pulsa: ["Isi Pulsa & Paket Data", "Deteksi provider otomatis dengan harga real-time"],
      riwayat: ["Riwayat Transaksi", "Catatan transaksi tersimpan di LocalStorage & statistik pengeluaran"],
      bantuan: ["Bantuan & FAQ", "Panduan penggunaan dan data demo untuk pengujian"]
    };
    const [t, sub] = titles[viewId] || titles.dashboard;
    document.getElementById("topbarTitle").textContent = t;
    document.getElementById("topbarSubtitle").textContent = sub;

    if (viewId === "riwayat") {
      this.renderHistorySection();
    }
    if (viewId === "dashboard") {
      this.renderDashboardRecent();
    }
  },

  syncUIState() {
    const state = StorageManager.getState();
    const totalSpent = state.transactions.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
    const initials = state.user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "BK";

    document.getElementById("sidebarAvatar").textContent = initials;
    document.getElementById("sidebarUserName").textContent = state.user.name;
    document.getElementById("sidebarUserEmail").textContent = state.user.email;
    document.getElementById("topbarBalance").textContent = formatRupiah(state.balance);
    document.getElementById("dashBalanceAmount").textContent = formatRupiah(state.balance);
    document.getElementById("dashTotalSpent").textContent = formatRupiah(totalSpent);
    document.getElementById("dashTrxCount").textContent = `${state.transactions.length} Transaksi`;
    document.getElementById("historyCountBadge").textContent = state.transactions.length;

    this.renderDashboardRecent();
  },

  openProfileModal() {
    const { user } = StorageManager.getState();
    document.getElementById("profileNameInput").value = user.name;
    document.getElementById("profileEmailInput").value = user.email;
    document.getElementById("profileNimInput").value = user.nim || "";
    document.getElementById("profileModal").classList.add("open");
  },

  openConfirmModal(title, message, onConfirm) {
    document.getElementById("confirmModalTitle").textContent = title;
    document.getElementById("confirmModalMessage").textContent = message;
    this.confirmCallback = onConfirm;
    document.getElementById("confirmModal").classList.add("open");
  },

  closeModal(modalId) {
    document.getElementById(modalId).classList.remove("open");
  },

  /* ========================================================================
     2. DASHBOARD & PROMO CAROUSEL
     ======================================================================== */
  initDashboard() {
    this.renderPromoCarousel();
    document.getElementById("promoPrevBtn").addEventListener("click", () => {
      this.activePromoIndex = (this.activePromoIndex - 1 + PROMO_BANNERS.length) % PROMO_BANNERS.length;
      this.updatePromoSlide();
    });
    document.getElementById("promoNextBtn").addEventListener("click", () => {
      this.activePromoIndex = (this.activePromoIndex + 1) % PROMO_BANNERS.length;
      this.updatePromoSlide();
    });

    this.promoTimer = setInterval(() => {
      this.activePromoIndex = (this.activePromoIndex + 1) % PROMO_BANNERS.length;
      this.updatePromoSlide();
    }, 6500);
  },

  renderPromoCarousel() {
    const container = document.getElementById("promoSlidesContainer");
    const dots = document.getElementById("promoDots");

    container.innerHTML = PROMO_BANNERS.map(
      (p, idx) => `
      <div class="promo-slide ${idx === 0 ? "active" : ""}">
        <span class="promo-tag">${escapeHTML(p.tag)}</span>
        <h3 class="promo-title">${escapeHTML(p.title)}</h3>
        <p class="promo-desc">${escapeHTML(p.desc)}</p>
        <div style="margin-top:4px;">
          <button type="button" class="btn btn-primary btn-sm" data-nav="${escapeHTML(p.targetView)}">
            ${escapeHTML(p.actionText)} →
          </button>
        </div>
      </div>`
    ).join("");

    dots.innerHTML = PROMO_BANNERS.map(
      (_, idx) =>
        `<button type="button" class="promo-dot ${idx === 0 ? "active" : ""}" aria-label="Slide ${idx + 1}" data-promo-idx="${idx}"></button>`
    ).join("");

    dots.querySelectorAll(".promo-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        this.activePromoIndex = Number(dot.dataset.promoIdx);
        this.updatePromoSlide();
      });
    });
  },

  updatePromoSlide() {
    document.querySelectorAll(".promo-slide").forEach((s, idx) => {
      s.classList.toggle("active", idx === this.activePromoIndex);
    });
    document.querySelectorAll(".promo-dot").forEach((d, idx) => {
      d.classList.toggle("active", idx === this.activePromoIndex);
    });
  },

  renderDashboardRecent() {
    const container = document.getElementById("dashRecentList");
    const { transactions } = StorageManager.getState();

    if (!transactions.length) {
      container.innerHTML = `<div class="empty-state" style="padding:20px;">Belum ada riwayat transaksi. Mulai lakukan pembayaran pertama Anda!</div>`;
      return;
    }

    container.innerHTML = transactions
      .slice(0, 4)
      .map(
        (trx) => `
        <div class="bill-row" style="align-items:center;">
          <div>
            <strong style="font-size:0.9rem;display:block;">${escapeHTML(trx.categoryLabel)} — ${escapeHTML(trx.title)}</strong>
            <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHTML(trx.targetId)} • ${formatDateTime(trx.createdAt)}</span>
          </div>
          <div style="text-align:right;">
            <strong style="color:var(--primary);display:block;">${formatRupiah(trx.total)}</strong>
            <button type="button" class="btn btn-secondary btn-sm" style="margin-top:4px;padding:3px 9px;font-size:0.72rem;" data-open-receipt="${escapeHTML(trx.id)}">Struk</button>
          </div>
        </div>`
      )
      .join("");

    container.querySelectorAll("[data-open-receipt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const trx = StorageManager.getState().transactions.find((t) => t.id === btn.dataset.openReceipt);
        if (trx) this.openReceiptModal(trx);
      });
    });
  },

  /* ========================================================================
     3. SHARED 3-METHOD PAYMENT COMPONENT (VA, QRIS 5-Min Timer, Teller)
     ======================================================================== */
  clearQrisTimer(scopeKey) {
    if (this.qrisIntervals[scopeKey]) {
      clearInterval(this.qrisIntervals[scopeKey]);
      delete this.qrisIntervals[scopeKey];
    }
  },

  renderPaymentMethodsBlock({
    scopeKey,
    totalAmount,
    customerRef,
    stateObj,
    onUpdate,
    onPayClick,
    payBtnLabel = "Bayar Sekarang"
  }) {
    this.clearQrisTimer(scopeKey);
    const activeMethod = stateObj.selectedMethod;
    const bank = VA_BANKS.find((b) => b.id === stateObj.selectedBank) || VA_BANKS[0];
    if (!stateObj.vaNumber) {
      stateObj.vaNumber = generateVANumber(bank.prefix, customerRef);
    }
    if (!stateObj.cashierCode) {
      stateObj.cashierCode = generateCashierCode();
    }

    let detailHTML = "";
    if (activeMethod === "va") {
      detailHTML = `
        <div class="payment-instruction-box">
          <div class="form-group" style="margin-bottom:10px;">
            <label class="form-label" for="${scopeKey}-bankSelect">Pilih Bank Virtual Account</label>
            <select id="${scopeKey}-bankSelect" class="form-select">
              ${VA_BANKS.map((b) => `<option value="${b.id}" ${b.id === bank.id ? "selected" : ""}>${escapeHTML(b.name)}</option>`).join("")}
            </select>
          </div>
          <div style="font-size:0.82rem;color:var(--text-muted);">Nomor Virtual Account (${escapeHTML(bank.name)}):</div>
          <div class="va-number-box">
            <span id="${scopeKey}-vaText">${escapeHTML(stateObj.vaNumber)}</span>
            <button type="button" class="btn btn-outline btn-sm" id="${scopeKey}-copyVaBtn">Salin</button>
          </div>
          <ol style="margin:8px 0 0;padding-left:18px;font-size:0.8rem;color:var(--text-muted);">
            ${bank.steps.map((s) => `<li>${escapeHTML(s)}</li>`).join("")}
          </ol>
        </div>`;
    } else if (activeMethod === "qris") {
      detailHTML = `
        <div class="payment-instruction-box">
          <div class="qris-container">
            <div style="font-size:0.85rem;font-weight:700;">Scan QRIS BayarKita (NMID: ID102003498120)</div>
            <div class="qr-frame" id="${scopeKey}-qrContainer" aria-label="Kode QR QRIS Simulasi"></div>
            <div class="countdown-pill">
              <span>⏱ Berlaku:</span>
              <span id="${scopeKey}-qrisTimer">05:00</span>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);">
              Mendukung GoPay, OVO, DANA, ShopeePay, LinkAja, dan seluruh Mobile Banking berlogo QRIS.
            </div>
          </div>
        </div>`;
    } else if (activeMethod === "teller") {
      detailHTML = `
        <div class="payment-instruction-box">
          <div style="font-size:0.82rem;color:var(--text-muted);">Tunjukkan Kode Pembayaran berikut kepada kasir / teller:</div>
          <div class="va-number-box">
            <span>${escapeHTML(stateObj.cashierCode)}</span>
            <button type="button" class="btn btn-outline btn-sm" id="${scopeKey}-copyTellerBtn">Salin</button>
          </div>
          <div style="font-size:0.82rem;font-weight:700;margin-top:8px;">Lokasi Gerai & Kantor Mitra:</div>
          <ul class="teller-outlet-list">
            ${TELLER_OUTLETS.map((o) => `<li class="teller-outlet-item"><strong>${escapeHTML(o.name)}</strong><br><span style="color:var(--text-muted);">${escapeHTML(o.address)}</span></li>`).join("")}
          </ul>
        </div>`;
    } else {
      detailHTML = `
        <div class="payment-instruction-box" style="text-align:center;color:var(--text-muted);font-size:0.84rem;">
          Pilih salah satu metode pembayaran di atas (<strong>Virtual Account</strong>, <strong>QRIS</strong>, atau <strong>Teller / Kasir</strong>).
        </div>`;
    }

    const html = `
      <div>
        <div class="form-label" style="margin-bottom:8px;">Pilih Metode Pembayaran (Wajib)</div>
        <div class="payment-methods" role="radiogroup" aria-label="Metode pembayaran">
          <button type="button" class="payment-method-card ${activeMethod === "va" ? "active" : ""}" data-method="va">
            <span>🏦</span>
            <strong>Virtual Account</strong>
            <span>BCA / BNI / Mandiri / BRI</span>
          </button>
          <button type="button" class="payment-method-card ${activeMethod === "qris" ? "active" : ""}" data-method="qris">
            <span>📲</span>
            <strong>QRIS</strong>
            <span>Scan QR + Timer 5m</span>
          </button>
          <button type="button" class="payment-method-card ${activeMethod === "teller" ? "active" : ""}" data-method="teller">
            <span>🏪</span>
            <strong>Teller / Kasir</strong>
            <span>Indomaret / Kantor Pos</span>
          </button>
        </div>

        ${detailHTML}

        <button type="button" id="${scopeKey}-payBtn" class="btn btn-primary btn-lg btn-block">
          ${escapeHTML(payBtnLabel)} (${formatRupiah(totalAmount)})
        </button>
      </div>
    `;

    return {
      html,
      bindEvents: (rootEl) => {
        rootEl.querySelectorAll(".payment-method-card[data-method]").forEach((btn) => {
          btn.addEventListener("click", () => {
            stateObj.selectedMethod = btn.dataset.method;
            const activeBank = VA_BANKS.find((b) => b.id === stateObj.selectedBank) || VA_BANKS[0];
            stateObj.vaNumber = generateVANumber(activeBank.prefix, customerRef);
            stateObj.cashierCode = generateCashierCode();
            onUpdate();
          });
        });

        const bankSelect = rootEl.querySelector(`#${scopeKey}-bankSelect`);
        if (bankSelect) {
          bankSelect.addEventListener("change", () => {
            stateObj.selectedBank = bankSelect.value;
            const chosen = VA_BANKS.find((b) => b.id === stateObj.selectedBank) || VA_BANKS[0];
            stateObj.vaNumber = generateVANumber(chosen.prefix, customerRef);
            onUpdate();
          });
        }

        const copyVaBtn = rootEl.querySelector(`#${scopeKey}-copyVaBtn`);
        if (copyVaBtn) {
          copyVaBtn.addEventListener("click", () => {
            navigator.clipboard?.writeText(stateObj.vaNumber).catch(() => {});
            showToast("Nomor VA Disalin", stateObj.vaNumber, "info", 2200);
          });
        }

        const copyTellerBtn = rootEl.querySelector(`#${scopeKey}-copyTellerBtn`);
        if (copyTellerBtn) {
          copyTellerBtn.addEventListener("click", () => {
            navigator.clipboard?.writeText(stateObj.cashierCode).catch(() => {});
            showToast("Kode Pembayaran Disalin", stateObj.cashierCode, "info", 2200);
          });
        }

        if (activeMethod === "qris") {
          const qrTarget = rootEl.querySelector(`#${scopeKey}-qrContainer`);
          const timerTarget = rootEl.querySelector(`#${scopeKey}-qrisTimer`);
          const payload = `00020101021226580014ID.BAYARKITA.QRIS|REF:${customerRef}|AMT:${totalAmount}`;
          renderQRCode(qrTarget, payload);

          let secondsLeft = 300; // 5 menit
          this.qrisIntervals[scopeKey] = setInterval(() => {
            secondsLeft -= 1;
            if (!document.body.contains(timerTarget)) {
              this.clearQrisTimer(scopeKey);
              return;
            }
            if (secondsLeft <= 0) {
              timerTarget.textContent = "00:00 (Kedaluwarsa)";
              this.clearQrisTimer(scopeKey);
              return;
            }
            const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
            const ss = String(secondsLeft % 60).padStart(2, "0");
            timerTarget.textContent = `${mm}:${ss}`;
          }, 1000);
        }

        const payBtn = rootEl.querySelector(`#${scopeKey}-payBtn`);
        if (payBtn) {
          payBtn.addEventListener("click", () => {
            if (!stateObj.selectedMethod) {
              showToast("Metode Pembayaran Belum Dipilih", "Silakan pilih Virtual Account, QRIS, atau Teller terlebih dahulu.", "warning");
              return;
            }
            const balance = StorageManager.getState().balance;
            if (balance < totalAmount) {
              showToast("Saldo Simulasi Tidak Cukup", "Gunakan menu Isi Saldo di pojok kanan atas untuk menambah saldo simulasi.", "error");
              return;
            }
            onPayClick(payBtn);
          });
        }
      }
    };
  },

  executePaymentSimulation(payBtn, buildTransactionFn, onDoneFn) {
    const originalHTML = payBtn.innerHTML;
    payBtn.disabled = true;
    payBtn.innerHTML = `<span class="spinner"></span> <span>Memproses pembayaran...</span>`;

    setTimeout(() => {
      const trx = buildTransactionFn();
      StorageManager.addTransaction(trx);
      this.syncUIState();
      payBtn.disabled = false;
      payBtn.innerHTML = originalHTML;
      showToast("Pembayaran Berhasil!", `Transaksi ${trx.id} telah disimpan.`, "success");
      this.openReceiptModal(trx);
      if (typeof onDoneFn === "function") onDoneFn(trx);
    }, 1150);
  },

  getPaymentMeta(stateObj) {
    if (stateObj.selectedMethod === "va") {
      const bank = VA_BANKS.find((b) => b.id === stateObj.selectedBank) || VA_BANKS[0];
      return { method: "va", label: bank.name, ref: stateObj.vaNumber };
    }
    if (stateObj.selectedMethod === "qris") {
      return { method: "qris", label: "QRIS Instan", ref: `QRIS-${Math.floor(10000000 + Math.random() * 90000000)}` };
    }
    return { method: "teller", label: "Teller / Kasir Mitra", ref: stateObj.cashierCode };
  },

  openReceiptModal(trx) {
    this.lastReceiptTrx = trx;
    const body = document.getElementById("receiptBody");
    body.innerHTML = `
      <div class="bill-row"><span class="bill-row-label">ID Transaksi</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(trx.id)}</span></div>
      <div class="bill-row"><span class="bill-row-label">Waktu Transaksi</span><span class="bill-row-value">${escapeHTML(formatDateTime(trx.createdAt))}</span></div>
      <div class="bill-row"><span class="bill-row-label">Kategori</span><span class="bill-row-value">${escapeHTML(trx.categoryLabel)}</span></div>
      <div class="bill-row"><span class="bill-row-label">Nomor / ID Tujuan</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(trx.targetId)}</span></div>
      <div class="bill-row"><span class="bill-row-label">Nama / Deskripsi</span><span class="bill-row-value">${escapeHTML(trx.title)}</span></div>
      <div class="bill-row"><span class="bill-row-label">Keterangan</span><span class="bill-row-value">${escapeHTML(trx.subtitle || "-")}</span></div>
      <div class="bill-row"><span class="bill-row-label">Metode Pembayaran</span><span class="bill-row-value">${escapeHTML(trx.paymentMethodLabel)}</span></div>
      <div class="bill-row"><span class="bill-row-label">Ref. Pembayaran</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(trx.paymentRef || "-")}</span></div>
      <div class="bill-row"><span class="bill-row-label">Nominal Pokok</span><span class="bill-row-value">${formatRupiah(trx.subtotal)}</span></div>
      ${trx.penalty ? `<div class="bill-row"><span class="bill-row-label">Denda</span><span class="bill-row-value">${formatRupiah(trx.penalty)}</span></div>` : ""}
      <div class="bill-row"><span class="bill-row-label">Biaya Admin</span><span class="bill-row-value">${formatRupiah(trx.adminFee || 0)}</span></div>
      <div class="bill-total-row">
        <span>Total Dibayar</span>
        <span class="bill-total-amount">${formatRupiah(trx.total)}</span>
      </div>
    `;
    document.getElementById("receiptModal").classList.add("open");
  },

  /* ========================================================================
     4. MODUL BAYAR TAGIHAN (PLN, PDAM, INTERNET, SEMINAR)
     ======================================================================== */
  initTagihanModule() {
    document.querySelectorAll(".cat-tab[data-bill-cat]").forEach((tab) => {
      tab.addEventListener("click", () => this.selectBillCategory(tab.dataset.billCat));
    });

    const input = document.getElementById("billNumberInput");
    input.addEventListener("input", () => {
      this.validateBillInputUI(false);
    });

    document.getElementById("billLookupForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleBillLookup();
    });

    this.selectBillCategory("pln");
  },

  selectBillCategory(catId) {
    this.billState.category = catId;
    this.billState.currentBill = null;
    this.billState.selectedMethod = null;
    this.clearQrisTimer("bill");

    document.querySelectorAll(".cat-tab[data-bill-cat]").forEach((t) => {
      const active = t.dataset.billCat === catId;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });

    const meta = BILL_CATEGORIES[catId];
    document.getElementById("billFormTitle").textContent = `Cek Tagihan ${meta.label}`;
    document.getElementById("billFormSubtitle").textContent = meta.ruleText;
    document.getElementById("billInputLabel").textContent = meta.inputLabel;
    document.getElementById("billInputRule").textContent = meta.isAlphanumeric ? "8–16 alfanumerik" : "8–12 digit angka";

    const input = document.getElementById("billNumberInput");
    input.value = "";
    input.placeholder = meta.placeholder;
    input.classList.remove("is-invalid", "is-valid");
    document.getElementById("billNumberError").classList.remove("visible");

    const chips = document.getElementById("billDemoChips");
    chips.innerHTML = meta.sampleIds
      .map((id) => `<button type="button" class="demo-chip" data-fill-bill="${escapeHTML(id)}">${escapeHTML(id)}</button>`)
      .join("");

    chips.querySelectorAll("[data-fill-bill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.dataset.fillBill;
        this.validateBillInputUI(true);
      });
    });

    document.getElementById("billLookupResultContainer").innerHTML = "";
    this.renderBillPaymentPanel();
  },

  validateBillInputUI(showError) {
    const input = document.getElementById("billNumberInput");
    const errEl = document.getElementById("billNumberError");
    const res = validateBillNumber(input.value, this.billState.category);

    if (!input.value.trim() && !showError) {
      input.classList.remove("is-invalid", "is-valid");
      errEl.classList.remove("visible");
      return res;
    }

    if (res.valid) {
      input.classList.remove("is-invalid");
      input.classList.add("is-valid");
      errEl.classList.remove("visible");
    } else {
      input.classList.remove("is-valid");
      input.classList.add("is-invalid");
      errEl.textContent = res.message;
      errEl.classList.add("visible");
    }
    return res;
  },

  handleBillLookup() {
    const check = this.validateBillInputUI(true);
    if (!check.valid) {
      showToast("Input Tidak Valid", check.message, "error");
      return;
    }

    const catId = this.billState.category;
    const resultContainer = document.getElementById("billLookupResultContainer");
    const checkBtn = document.getElementById("checkBillBtn");

    checkBtn.disabled = true;
    checkBtn.innerHTML = `<span class="spinner"></span> <span>Mengecek tagihan...</span>`;
    resultContainer.innerHTML = `
      <div class="loading-box">
        <span class="spinner spinner-primary" style="width:28px;height:28px;"></span>
        <span>Menghubungi server ${escapeHTML(BILL_CATEGORIES[catId].shortLabel)}...</span>
      </div>`;

    setTimeout(() => {
      checkBtn.disabled = false;
      checkBtn.textContent = "Cek Tagihan";

      const bill = (BILL_DATA[catId] || {})[check.value];
      if (!bill) {
        this.billState.currentBill = null;
        resultContainer.innerHTML = `
          <div class="bill-detail-box" style="border-color:var(--danger);background:var(--danger-soft);">
            <strong style="color:var(--danger);">Data Tagihan Tidak Ditemukan</strong>
            <p style="margin:6px 0 0;font-size:0.85rem;">Nomor <strong>${escapeHTML(check.value)}</strong> tidak terdaftar pada layanan ${escapeHTML(BILL_CATEGORIES[catId].label)}. Silakan klik salah satu contoh nomor di atas untuk simulasi.</p>
          </div>`;
        this.renderBillPaymentPanel();
        showToast("Tagihan Tidak Ditemukan", `Nomor ${check.value} tidak terdaftar.`, "error");
        return;
      }

      const isPaid = StorageManager.isBillPaid(catId, bill.id, bill.status);
      const adminFee = BILL_CATEGORIES[catId].adminFee;
      const total = bill.amount + (bill.penalty || 0) + adminFee;

      this.billState.currentBill = { ...bill, isPaid, adminFee, total, categoryId: catId };
      this.billState.selectedMethod = null;
      this.billState.vaNumber = "";
      this.billState.cashierCode = "";

      this.renderBillResultCard();
      this.renderBillPaymentPanel();
      if (isPaid) {
        showToast("Tagihan Sudah Lunas", "Tagihan untuk nomor pelanggan ini sudah dibayar.", "info");
      } else {
        showToast("Tagihan Ditemukan", `${bill.name} — Total ${formatRupiah(total)}`, "success");
      }
    }, 900);
  },

  renderBillResultCard() {
    const resultContainer = document.getElementById("billLookupResultContainer");
    const bill = this.billState.currentBill;
    if (!bill) {
      resultContainer.innerHTML = "";
      return;
    }

    resultContainer.innerHTML = `
      <div class="bill-detail-box" style="margin-bottom:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:0.95rem;">Detail Tagihan Ditemukan</strong>
          <span class="badge ${bill.isPaid ? "badge-success" : "badge-warning"}">${bill.isPaid ? "✓ Sudah Lunas" : "Belum Lunas"}</span>
        </div>
        <div class="bill-row"><span class="bill-row-label">ID / No. Pelanggan</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(bill.id)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Nama Pelanggan</span><span class="bill-row-value">${escapeHTML(bill.name)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Alamat / Lokasi</span><span class="bill-row-value">${escapeHTML(bill.address)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Periode / Jadwal</span><span class="bill-row-value">${escapeHTML(bill.period)}</span></div>
        <div class="bill-row"><span class="bill-row-label">${escapeHTML(bill.detailLabel)}</span><span class="bill-row-value">${escapeHTML(bill.detailValue)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Jatuh Tempo</span><span class="bill-row-value">${escapeHTML(bill.dueDate)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Tagihan Pokok</span><span class="bill-row-value">${formatRupiah(bill.amount)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Denda Keterlambatan</span><span class="bill-row-value">${formatRupiah(bill.penalty || 0)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Biaya Admin</span><span class="bill-row-value">${formatRupiah(bill.adminFee)}</span></div>
        <div class="bill-total-row">
          <span>Total Tagihan</span>
          <span class="bill-total-amount">${formatRupiah(bill.total)}</span>
        </div>
      </div>`;
  },

  renderBillPaymentPanel() {
    const panel = document.getElementById("billPaymentPanel");
    const bill = this.billState.currentBill;

    if (!bill) {
      this.clearQrisTimer("bill");
      panel.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🧾</div>
          <strong>Belum ada tagihan dipilih</strong>
          <p style="font-size:0.84rem;margin:6px 0 0;">Masukkan nomor pelanggan lalu klik <strong>Cek Tagihan</strong> untuk menampilkan rincian dan memilih metode bayar.</p>
        </div>`;
      return;
    }

    if (bill.isPaid) {
      this.clearQrisTimer("bill");
      panel.innerHTML = `
        <div class="empty-state" style="padding:26px 16px;">
          <div class="empty-state-icon" style="background:var(--success-soft);color:var(--success);">✓</div>
          <strong style="color:var(--success);">Tagihan Sudah Lunas</strong>
          <p style="font-size:0.84rem;margin:8px 0 0;">Tagihan <strong>${escapeHTML(bill.name)}</strong> (${escapeHTML(bill.id)}) untuk periode ${escapeHTML(bill.period)} sudah lunas dan tidak dapat dibayar ulang.</p>
        </div>`;
      return;
    }

    const catMeta = BILL_CATEGORIES[bill.categoryId];
    const paymentUI = this.renderPaymentMethodsBlock({
      scopeKey: "bill",
      totalAmount: bill.total,
      customerRef: bill.id,
      stateObj: this.billState,
      onUpdate: () => this.renderBillPaymentPanel(),
      onPayClick: (payBtn) => {
        this.executePaymentSimulation(
          payBtn,
          () => {
            const pMeta = this.getPaymentMeta(this.billState);
            StorageManager.markBillPaid(bill.categoryId, bill.id);
            return {
              id: generateTrxId("TRX"),
              createdAt: new Date().toISOString(),
              category: bill.categoryId,
              categoryLabel: catMeta.label,
              targetId: bill.id,
              title: bill.name,
              subtitle: `${bill.period} • ${bill.detailValue}`,
              paymentMethod: pMeta.method,
              paymentMethodLabel: pMeta.label,
              paymentRef: pMeta.ref,
              subtotal: bill.amount,
              penalty: bill.penalty || 0,
              adminFee: bill.adminFee,
              total: bill.total,
              status: "SUCCESS"
            };
          },
          () => {
            this.billState.currentBill.isPaid = true;
            this.renderBillResultCard();
            this.renderBillPaymentPanel();
          }
        );
      }
    });

    panel.innerHTML = `
      <div class="bill-detail-box">
        <div class="bill-row"><span class="bill-row-label">Layanan</span><span class="bill-row-value">${escapeHTML(catMeta.label)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Pelanggan</span><span class="bill-row-value">${escapeHTML(bill.name)}</span></div>
        <div class="bill-total-row">
          <span>Total Bayar</span>
          <span class="bill-total-amount">${formatRupiah(bill.total)}</span>
        </div>
      </div>
      ${paymentUI.html}
    `;
    paymentUI.bindEvents(panel);
  },

  /* ========================================================================
     5. MODUL UNGGULAN: BIAYA KULIAH / SPP (NIM & KODE TAGIHAN)
     ======================================================================== */
  initSppModule() {
    const nimBtn = document.getElementById("sppModeNimBtn");
    const codeBtn = document.getElementById("sppModeCodeBtn");
    const nimForm = document.getElementById("sppNimForm");
    const codeForm = document.getElementById("sppCodeForm");

    const switchMode = (mode) => {
      this.sppState.mode = mode;
      this.sppState.selectedMethod = null;
      this.clearQrisTimer("spp");

      nimBtn.classList.toggle("active", mode === "nim");
      codeBtn.classList.toggle("active", mode === "code");
      nimForm.classList.toggle("hidden", mode !== "nim");
      codeForm.classList.toggle("hidden", mode !== "code");

      this.renderSppResultArea();
      this.renderSppPaymentPanel();
    };

    nimBtn.addEventListener("click", () => switchMode("nim"));
    codeBtn.addEventListener("click", () => switchMode("code"));

    // Demo chips
    document.querySelectorAll("[data-fill-nim]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const inp = document.getElementById("sppNimInput");
        inp.value = chip.dataset.fillNim;
        this.validateSppNimUI(true);
      });
    });

    document.querySelectorAll("[data-fill-code]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const inp = document.getElementById("sppCodeInput");
        inp.value = chip.dataset.fillCode;
        this.validateSppCodeUI(true);
      });
    });

    document.getElementById("sppNimInput").addEventListener("input", () => this.validateSppNimUI(false));
    document.getElementById("sppCodeInput").addEventListener("input", () => this.validateSppCodeUI(false));

    nimForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSppNimLookup();
    });

    codeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSppCodeLookup();
    });
  },

  validateSppNimUI(showError) {
    const input = document.getElementById("sppNimInput");
    const errEl = document.getElementById("sppNimError");
    const res = validateNim(input.value);
    if (!input.value.trim() && !showError) {
      input.classList.remove("is-invalid", "is-valid");
      errEl.classList.remove("visible");
      return res;
    }
    input.classList.toggle("is-invalid", !res.valid);
    input.classList.toggle("is-valid", res.valid);
    errEl.textContent = res.valid ? "" : res.message;
    errEl.classList.toggle("visible", !res.valid);
    return res;
  },

  validateSppCodeUI(showError) {
    const input = document.getElementById("sppCodeInput");
    const errEl = document.getElementById("sppCodeError");
    const res = validateBillCode(input.value);
    if (!input.value.trim() && !showError) {
      input.classList.remove("is-invalid", "is-valid");
      errEl.classList.remove("visible");
      return res;
    }
    input.classList.toggle("is-invalid", !res.valid);
    input.classList.toggle("is-valid", res.valid);
    errEl.textContent = res.valid ? "" : res.message;
    errEl.classList.toggle("visible", !res.valid);
    return res;
  },

  handleSppNimLookup() {
    const check = this.validateSppNimUI(true);
    if (!check.valid) {
      showToast("Format NIM Salah", check.message, "error");
      return;
    }

    const btn = document.getElementById("sppNimSubmitBtn");
    const area = document.getElementById("sppResultArea");
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> <span>Memuat...</span>`;
    area.innerHTML = `
      <div class="loading-box">
        <span class="spinner spinner-primary" style="width:28px;height:28px;"></span>
        <span>Mengambil data akademik NIM ${escapeHTML(check.value)}...</span>
      </div>`;

    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = "Lihat Tagihan Semester";

      const student = SPP_STUDENTS[check.value];
      if (!student) {
        this.sppState.currentStudent = null;
        this.sppState.selectedItemIds.clear();
        area.innerHTML = `
          <div class="bill-detail-box" style="border-color:var(--danger);background:var(--danger-soft);">
            <strong style="color:var(--danger);">NIM Tidak Terdaftar</strong>
            <p style="margin:6px 0 0;font-size:0.85rem;">NIM <strong>${escapeHTML(check.value)}</strong> tidak ditemukan di sistem akademik kampus. Gunakan salah satu contoh NIM di atas untuk simulasi.</p>
          </div>`;
        this.renderSppPaymentPanel();
        showToast("NIM Tidak Ditemukan", `NIM ${check.value} belum terdaftar.`, "error");
        return;
      }

      this.sppState.currentStudent = student;
      this.sppState.selectedItemIds.clear();
      this.sppState.selectedMethod = null;
      // Pilih otomatis cicilan pertama yang belum lunas agar nyaman
      const firstUnpaid = student.installments.find((it) => !StorageManager.isSppItemPaid(student.nim, it.id, it.status));
      if (firstUnpaid) this.sppState.selectedItemIds.add(firstUnpaid.id);

      this.renderSppResultArea();
      this.renderSppPaymentPanel();
      showToast("Data Mahasiswa Ditemukan", `${student.name} (${student.nim})`, "success");
    }, 950);
  },

  handleSppCodeLookup() {
    const check = this.validateSppCodeUI(true);
    if (!check.valid) {
      showToast("Kode Tagihan Tidak Valid", check.message, "error");
      return;
    }

    const btn = document.getElementById("sppCodeSubmitBtn");
    const area = document.getElementById("sppResultArea");
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> <span>Mencari...</span>`;
    area.innerHTML = `
      <div class="loading-box">
        <span class="spinner spinner-primary" style="width:28px;height:28px;"></span>
        <span>Memverifikasi kode tagihan ${escapeHTML(check.value)}...</span>
      </div>`;

    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = "Cari Kode Tagihan";

      const billCodeObj = SPP_BILL_CODES[check.value];
      if (!billCodeObj) {
        this.sppState.currentBillCode = null;
        area.innerHTML = `
          <div class="bill-detail-box" style="border-color:var(--danger);background:var(--danger-soft);">
            <strong style="color:var(--danger);">Kode Tagihan Tidak Ditemukan</strong>
            <p style="margin:6px 0 0;font-size:0.85rem;">Nomor tagihan <strong>${escapeHTML(check.value)}</strong> tidak ditemukan.</p>
          </div>`;
        this.renderSppPaymentPanel();
        showToast("Kode Tidak Ditemukan", "Periksa kembali nomor tagihan Anda.", "error");
        return;
      }

      this.sppState.currentBillCode = billCodeObj;
      this.sppState.selectedMethod = null;
      this.renderSppResultArea();
      this.renderSppPaymentPanel();
      showToast("Kode Tagihan Ditemukan", `${billCodeObj.code} | ${billCodeObj.title}`, "success");
    }, 850);
  },

  renderSppResultArea() {
    const area = document.getElementById("sppResultArea");

    if (this.sppState.mode === "code") {
      const item = this.sppState.currentBillCode;
      if (!item) {
        area.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🔖</div>
            <strong>Cari Nomor Tagihan Akademik</strong>
            <p style="font-size:0.84rem;margin:6px 0 0;">Masukkan kode tagihan seperti <code>986248962486438</code> untuk melihat detail Tagihan UTS/UAS.</p>
          </div>`;
        return;
      }

      const isPaid = StorageManager.isBillCodePaid(item.code, item.status);
      area.innerHTML = `
        <div class="student-banner">
          <div>
            <strong style="font-size:1rem;display:block;">${escapeHTML(item.code)} | ${escapeHTML(item.title)} | ${escapeHTML(item.semester)}</strong>
            <span style="font-size:0.84rem;color:var(--text-muted);">${escapeHTML(item.studentName)} (NIM: ${escapeHTML(item.nim)} • ${escapeHTML(item.faculty)})</span>
          </div>
          <span class="badge ${isPaid ? "badge-success" : "badge-warning"}">${isPaid ? "Lunas" : "Belum Lunas"}</span>
        </div>
        <div class="bill-detail-box" style="margin-bottom:0;">
          <div class="bill-row"><span class="bill-row-label">No. Tagihan</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(item.code)}</span></div>
          <div class="bill-row"><span class="bill-row-label">Deskripsi Tagihan</span><span class="bill-row-value">${escapeHTML(item.title)}</span></div>
          <div class="bill-row"><span class="bill-row-label">Semester</span><span class="bill-row-value">${escapeHTML(item.semester)}</span></div>
          <div class="bill-row"><span class="bill-row-label">Jatuh Tempo</span><span class="bill-row-value">${escapeHTML(item.dueDate)}</span></div>
          <div class="bill-total-row">
            <span>Nominal Tagihan</span>
            <span class="bill-total-amount">${formatRupiah(item.amount)}</span>
          </div>
        </div>`;
      return;
    }

    // Mode NIM
    const student = this.sppState.currentStudent;
    if (!student) {
      area.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎓</div>
          <strong>Masukkan NIM atau Kode Tagihan</strong>
          <p style="font-size:0.84rem;margin:6px 0 0;">Data mahasiswa beserta rincian 6–8 cicilan semester akan tampil di sini.</p>
        </div>`;
      return;
    }

    const unpaidItems = student.installments.filter((it) => !StorageManager.isSppItemPaid(student.nim, it.id, it.status));
    const allUnpaidChecked =
      unpaidItems.length > 0 && unpaidItems.every((it) => this.sppState.selectedItemIds.has(it.id));

    area.innerHTML = `
      <div class="student-banner">
        <div>
          <strong style="font-size:1.02rem;display:block;">${escapeHTML(student.name)} (${escapeHTML(student.nim)})</strong>
          <span style="font-size:0.84rem;color:var(--text-muted);">${escapeHTML(student.faculty)} • ${escapeHTML(student.semester)}</span>
        </div>
        <span class="badge ${unpaidItems.length === 0 ? "badge-success" : "badge-info"}">
          ${unpaidItems.length === 0 ? "Semua Cicilan Lunas" : `${unpaidItems.length} Item Belum Lunas`}
        </span>
      </div>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:44px;">No</th>
              <th>Deskripsi Tagihan</th>
              <th>Jatuh Tempo</th>
              <th>Jumlah</th>
              <th>Status</th>
              <th style="width:50px;text-align:center;">
                <input id="sppSelectAllCheck" class="custom-checkbox" type="checkbox" title="Pilih semua belum lunas" ${allUnpaidChecked ? "checked" : ""} ${unpaidItems.length === 0 ? "disabled" : ""} />
              </th>
            </tr>
          </thead>
          <tbody>
            ${student.installments
              .map((item, idx) => {
                const isPaid = StorageManager.isSppItemPaid(student.nim, item.id, item.status);
                const isChecked = !isPaid && this.sppState.selectedItemIds.has(item.id);
                return `
                  <tr class="${isPaid ? "row-paid" : ""}">
                    <td>${idx + 1}</td>
                    <td><strong>${escapeHTML(item.desc)}</strong></td>
                    <td>${escapeHTML(item.dueDate)}</td>
                    <td style="font-weight:700;">${formatRupiah(item.amount)}</td>
                    <td>
                      <span class="badge ${isPaid ? "badge-success" : "badge-warning"}">
                        ${isPaid ? "Lunas" : "Belum Lunas"}
                      </span>
                    </td>
                    <td style="text-align:center;">
                      <input
                        type="checkbox"
                        class="custom-checkbox spp-item-check"
                        data-item-id="${escapeHTML(item.id)}"
                        aria-label="Pilih ${escapeHTML(item.desc)}"
                        ${isChecked ? "checked" : ""}
                        ${isPaid ? "disabled" : ""}
                      />
                    </td>
                  </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    const selectAll = area.querySelector("#sppSelectAllCheck");
    if (selectAll) {
      selectAll.addEventListener("change", () => {
        if (selectAll.checked) {
          unpaidItems.forEach((it) => this.sppState.selectedItemIds.add(it.id));
        } else {
          this.sppState.selectedItemIds.clear();
        }
        this.renderSppResultArea();
        this.renderSppPaymentPanel();
      });
    }

    area.querySelectorAll(".spp-item-check").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.itemId;
        if (cb.checked) {
          this.sppState.selectedItemIds.add(id);
        } else {
          this.sppState.selectedItemIds.delete(id);
        }
        this.renderSppResultArea();
        this.renderSppPaymentPanel();
      });
    });
  },

  renderSppPaymentPanel() {
    const panel = document.getElementById("sppPaymentPanel");

    // Mode Kode Tagihan
    if (this.sppState.mode === "code") {
      const item = this.sppState.currentBillCode;
      if (!item) {
        this.clearQrisTimer("spp");
        panel.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">💳</div>
            <strong>Belum ada kode tagihan dicari</strong>
            <p style="font-size:0.84rem;margin:6px 0 0;">Cari nomor kode tagihan untuk melanjutkan pembayaran.</p>
          </div>`;
        return;
      }

      const isPaid = StorageManager.isBillCodePaid(item.code, item.status);
      if (isPaid) {
        this.clearQrisTimer("spp");
        panel.innerHTML = `
          <div class="empty-state" style="padding:26px 16px;">
            <div class="empty-state-icon" style="background:var(--success-soft);color:var(--success);">✓</div>
            <strong style="color:var(--success);">Kode Tagihan Sudah Lunas</strong>
            <p style="font-size:0.84rem;margin:8px 0 0;">${escapeHTML(item.code)} (${escapeHTML(item.title)}) sudah berstatus <strong>Lunas</strong>.</p>
          </div>`;
        return;
      }

      const paymentUI = this.renderPaymentMethodsBlock({
        scopeKey: "spp",
        totalAmount: item.amount,
        customerRef: item.code,
        stateObj: this.sppState,
        onUpdate: () => this.renderSppPaymentPanel(),
        onPayClick: (payBtn) => {
          this.executePaymentSimulation(
            payBtn,
            () => {
              const pMeta = this.getPaymentMeta(this.sppState);
              StorageManager.markBillCodePaid(item.code);
              return {
                id: generateTrxId("SPP"),
                createdAt: new Date().toISOString(),
                category: "spp",
                categoryLabel: "Biaya Kuliah / SPP",
                targetId: item.code,
                title: `${item.studentName} (${item.nim})`,
                subtitle: `${item.title} • ${item.semester}`,
                paymentMethod: pMeta.method,
                paymentMethodLabel: pMeta.label,
                paymentRef: pMeta.ref,
                subtotal: item.amount,
                penalty: 0,
                adminFee: 0,
                total: item.amount,
                status: "SUCCESS"
              };
            },
            () => {
              this.renderSppResultArea();
              this.renderSppPaymentPanel();
            }
          );
        }
      });

      panel.innerHTML = `
        <div class="bill-detail-box">
          <div class="bill-row"><span class="bill-row-label">Kode Tagihan</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(item.code)}</span></div>
          <div class="bill-row"><span class="bill-row-label">Mahasiswa</span><span class="bill-row-value">${escapeHTML(item.studentName)}</span></div>
          <div class="bill-row"><span class="bill-row-label">Admin Kampus</span><span class="bill-row-value" style="color:var(--success);">Gratis (Rp0)</span></div>
          <div class="bill-total-row">
            <span>Total Bayar</span>
            <span class="bill-total-amount">${formatRupiah(item.amount)}</span>
          </div>
        </div>
        ${paymentUI.html}
      `;
      paymentUI.bindEvents(panel);
      return;
    }

    // Mode NIM
    const student = this.sppState.currentStudent;
    const selectedItems = student
      ? student.installments.filter(
          (it) => this.sppState.selectedItemIds.has(it.id) && !StorageManager.isSppItemPaid(student.nim, it.id, it.status)
        )
      : [];

    if (!student || selectedItems.length === 0) {
      this.clearQrisTimer("spp");
      panel.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">💳</div>
          <strong>Belum ada cicilan dipilih</strong>
          <p style="font-size:0.84rem;margin:6px 0 0;">Centang minimal satu item berstatus <strong>Belum Lunas</strong> di tabel sebelah kiri.</p>
        </div>`;
      return;
    }

    const total = selectedItems.reduce((sum, it) => sum + it.amount, 0);
    const paymentUI = this.renderPaymentMethodsBlock({
      scopeKey: "spp",
      totalAmount: total,
      customerRef: student.nim,
      stateObj: this.sppState,
      onUpdate: () => this.renderSppPaymentPanel(),
      onPayClick: (payBtn) => {
        this.executePaymentSimulation(
          payBtn,
          () => {
            const pMeta = this.getPaymentMeta(this.sppState);
            const paidIds = selectedItems.map((i) => i.id);
            StorageManager.markSppInstallmentsPaid(student.nim, paidIds);
            this.sppState.selectedItemIds.clear();
            return {
              id: generateTrxId("SPP"),
              createdAt: new Date().toISOString(),
              category: "spp",
              categoryLabel: "Biaya Kuliah / SPP",
              targetId: student.nim,
              title: student.name,
              subtitle: `${selectedItems.length} item cicilan (${selectedItems.map((s) => s.desc.split(" - ")[1] || s.desc).join(", ")})`,
              paymentMethod: pMeta.method,
              paymentMethodLabel: pMeta.label,
              paymentRef: pMeta.ref,
              subtotal: total,
              penalty: 0,
              adminFee: 0,
              total: total,
              status: "SUCCESS"
            };
          },
          () => {
            this.renderSppResultArea();
            this.renderSppPaymentPanel();
          }
        );
      }
    });

    panel.innerHTML = `
      <div class="bill-detail-box">
        <div class="bill-row"><span class="bill-row-label">Mahasiswa</span><span class="bill-row-value">${escapeHTML(student.name)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Item Dipilih</span><span class="bill-row-value">${selectedItems.length} Cicilan</span></div>
        <div class="bill-row"><span class="bill-row-label">Biaya Admin</span><span class="bill-row-value" style="color:var(--success);">Gratis (Rp0)</span></div>
        <div class="bill-total-row">
          <span>Total Pembayaran</span>
          <span class="bill-total-amount">${formatRupiah(total)}</span>
        </div>
      </div>
      ${paymentUI.html}
    `;
    paymentUI.bindEvents(panel);
  },

  /* ========================================================================
     6. MODUL ISI PULSA & PAKET DATA
     ======================================================================== */
  initPulsaModule() {
    this.renderProviderGrid();
    this.renderNominalGrid();
    this.renderPaketGrid();

    const phoneInput = document.getElementById("phoneInput");
    phoneInput.addEventListener("input", () => {
      this.pulsaState.phone = phoneInput.value.trim();
      const detected = detectProviderByPhone(this.pulsaState.phone);
      const badge = document.getElementById("detectedProviderBadge");

      if (detected) {
        this.selectProvider(detected.id, false);
        badge.textContent = `Terdeteksi: ${detected.name}`;
        badge.style.color = "var(--primary)";
        badge.style.fontWeight = "700";
      } else {
        badge.textContent = "Otomatis dari prefix nomor HP";
        badge.style.color = "";
        badge.style.fontWeight = "";
      }
      this.validatePhoneUI(false);
      this.renderPulsaPaymentPanel();
    });

    document.querySelectorAll("[data-fill-phone]").forEach((chip) => {
      chip.addEventListener("click", () => {
        phoneInput.value = chip.dataset.fillPhone;
        phoneInput.dispatchEvent(new Event("input"));
        this.validatePhoneUI(true);
      });
    });

    const pulsaTabBtn = document.getElementById("pulsaTabBtn");
    const paketTabBtn = document.getElementById("paketTabBtn");
    const pulsaPanel = document.getElementById("pulsaProductsPanel");
    const paketPanel = document.getElementById("paketProductsPanel");

    pulsaTabBtn.addEventListener("click", () => {
      this.pulsaState.tab = "pulsa";
      pulsaTabBtn.classList.add("active");
      paketTabBtn.classList.remove("active");
      pulsaPanel.classList.remove("hidden");
      paketPanel.classList.add("hidden");
      this.renderPulsaPaymentPanel();
    });

    paketTabBtn.addEventListener("click", () => {
      this.pulsaState.tab = "paket";
      paketTabBtn.classList.add("active");
      pulsaTabBtn.classList.remove("active");
      paketPanel.classList.remove("hidden");
      pulsaPanel.classList.add("hidden");
      this.renderPaketGrid();
      this.renderPulsaPaymentPanel();
    });

    const customInput = document.getElementById("customPulsaInput");
    customInput.addEventListener("input", () => {
      const val = Number(customInput.value);
      const err = document.getElementById("customPulsaError");
      if (!customInput.value.trim()) {
        this.pulsaState.customNominal = null;
        customInput.classList.remove("is-invalid");
        err.classList.remove("visible");
        this.renderNominalGrid();
        this.renderPulsaPaymentPanel();
        return;
      }
      if (isNaN(val) || val < 5000 || val > 1000000) {
        this.pulsaState.customNominal = null;
        customInput.classList.add("is-invalid");
        err.textContent = "Nominal custom harus antara Rp5.000 hingga Rp1.000.000.";
        err.classList.add("visible");
      } else {
        this.pulsaState.customNominal = val;
        this.pulsaState.selectedNominal = null;
        customInput.classList.remove("is-invalid");
        err.classList.remove("visible");
        this.renderNominalGrid();
      }
      this.renderPulsaPaymentPanel();
    });

    this.renderPulsaPaymentPanel();
  },

  renderProviderGrid() {
    const grid = document.getElementById("providerGrid");
    grid.innerHTML = PROVIDERS.map(
      (p) => `
      <button type="button" class="provider-card ${p.id === this.pulsaState.providerId ? "active" : ""}" data-provider-id="${p.id}">
        <div class="provider-logo" style="background:${p.color};">${escapeHTML(p.short)}</div>
        <div>
          <strong style="font-size:0.84rem;display:block;">${escapeHTML(p.name)}</strong>
          <span style="font-size:0.7rem;color:var(--text-muted);">${escapeHTML(p.prefixes.slice(0, 3).join(", "))}</span>
        </div>
      </button>`
    ).join("");

    grid.querySelectorAll("[data-provider-id]").forEach((btn) => {
      btn.addEventListener("click", () => this.selectProvider(btn.dataset.providerId, true));
    });
  },

  selectProvider(providerId, refreshPaketSelection = true) {
    this.pulsaState.providerId = providerId;
    if (refreshPaketSelection) {
      const list = DATA_PACKAGES[providerId] || [];
      this.pulsaState.selectedPaketId = list[0]?.id || null;
    } else {
      const list = DATA_PACKAGES[providerId] || [];
      if (!list.some((pk) => pk.id === this.pulsaState.selectedPaketId)) {
        this.pulsaState.selectedPaketId = list[0]?.id || null;
      }
    }
    this.renderProviderGrid();
    this.renderPaketGrid();
    this.renderPulsaPaymentPanel();
  },

  renderNominalGrid() {
    const grid = document.getElementById("nominalGrid");
    grid.innerHTML = PULSA_NOMINALS.map(
      (n) => `
      <button type="button" class="nominal-btn ${!this.pulsaState.customNominal && this.pulsaState.selectedNominal === n.nominal ? "active" : ""}" data-nominal="${n.nominal}">
        <strong>${escapeHTML(n.label)}</strong>
        <span>Harga: ${formatRupiah(n.price)}</span>
      </button>`
    ).join("");

    grid.querySelectorAll("[data-nominal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.pulsaState.selectedNominal = Number(btn.dataset.nominal);
        this.pulsaState.customNominal = null;
        document.getElementById("customPulsaInput").value = "";
        document.getElementById("customPulsaError").classList.remove("visible");
        document.getElementById("customPulsaInput").classList.remove("is-invalid");
        this.renderNominalGrid();
        this.renderPulsaPaymentPanel();
      });
    });
  },

  renderPaketGrid() {
    const grid = document.getElementById("paketGrid");
    const list = DATA_PACKAGES[this.pulsaState.providerId] || [];
    grid.innerHTML = list
      .map(
        (pk) => `
        <button type="button" class="paket-card ${this.pulsaState.selectedPaketId === pk.id ? "active" : ""}" data-paket-id="${escapeHTML(pk.id)}">
          <div class="paket-card-top">
            <strong style="font-size:0.9rem;">${escapeHTML(pk.name)}</strong>
            <span class="paket-quota">${escapeHTML(pk.quota)}</span>
          </div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:8px;">${escapeHTML(pk.desc)}</div>
          <strong style="color:var(--primary);font-size:0.95rem;">${formatRupiah(pk.price)}</strong>
        </button>`
      )
      .join("");

    grid.querySelectorAll("[data-paket-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.pulsaState.selectedPaketId = btn.dataset.paketId;
        this.renderPaketGrid();
        this.renderPulsaPaymentPanel();
      });
    });
  },

  validatePhoneUI(showError) {
    const input = document.getElementById("phoneInput");
    const errEl = document.getElementById("phoneError");
    const res = validatePhone(input.value);
    if (!input.value.trim() && !showError) {
      input.classList.remove("is-invalid", "is-valid");
      errEl.classList.remove("visible");
      return res;
    }
    input.classList.toggle("is-invalid", !res.valid);
    input.classList.toggle("is-valid", res.valid);
    errEl.textContent = res.valid ? "" : res.message;
    errEl.classList.toggle("visible", !res.valid);
    return res;
  },

  renderPulsaPaymentPanel() {
    const panel = document.getElementById("pulsaPaymentPanel");
    const provider = PROVIDERS.find((p) => p.id === this.pulsaState.providerId) || PROVIDERS[0];
    const phoneCheck = validatePhone(this.pulsaState.phone);

    let productTitle = "";
    let productSubtitle = "";
    let basePrice = 0;

    if (this.pulsaState.tab === "pulsa") {
      if (this.pulsaState.customNominal) {
        productTitle = `Pulsa Custom ${formatRupiah(this.pulsaState.customNominal)}`;
        productSubtitle = "Pengisian Pulsa Reguler Custom";
        basePrice = this.pulsaState.customNominal + 1500;
      } else {
        const nom = PULSA_NOMINALS.find((n) => n.nominal === this.pulsaState.selectedNominal) || PULSA_NOMINALS[1];
        productTitle = `Pulsa ${nom.label}`;
        productSubtitle = "Pengisian Pulsa Reguler";
        basePrice = nom.price;
      }
    } else {
      const pk = (DATA_PACKAGES[provider.id] || []).find((x) => x.id === this.pulsaState.selectedPaketId);
      if (pk) {
        productTitle = pk.name;
        productSubtitle = `Paket Data ${pk.quota}`;
        basePrice = pk.price;
      }
    }

    if (!phoneCheck.valid) {
      this.clearQrisTimer("pulsa");
      panel.innerHTML = `
        <div class="bill-detail-box">
          <div class="bill-row"><span class="bill-row-label">Provider Dipilih</span><span class="bill-row-value">${escapeHTML(provider.name)}</span></div>
          <div class="bill-row"><span class="bill-row-label">Produk</span><span class="bill-row-value">${escapeHTML(productTitle)}</span></div>
          <div class="bill-total-row">
            <span>Estimasi Harga</span>
            <span class="bill-total-amount">${formatRupiah(basePrice)}</span>
          </div>
        </div>
        <div class="empty-state" style="padding:18px 10px;">
          <strong>Masukkan Nomor HP yang Valid</strong>
          <p style="font-size:0.82rem;margin:6px 0 0;">Isi nomor handphone (10–13 digit, awalan <code>08</code>) di sebelah kiri untuk membuka pilihan metode pembayaran.</p>
        </div>`;
      return;
    }

    const paymentUI = this.renderPaymentMethodsBlock({
      scopeKey: "pulsa",
      totalAmount: basePrice,
      customerRef: phoneCheck.value,
      stateObj: this.pulsaState,
      onUpdate: () => this.renderPulsaPaymentPanel(),
      onPayClick: (payBtn) => {
        if (!this.validatePhoneUI(true).valid) return;
        this.executePaymentSimulation(
          payBtn,
          () => {
            const pMeta = this.getPaymentMeta(this.pulsaState);
            return {
              id: generateTrxId("PLS"),
              createdAt: new Date().toISOString(),
              category: "pulsa",
              categoryLabel: "Pulsa & Data",
              targetId: phoneCheck.value,
              title: `${provider.name} - ${productTitle}`,
              subtitle: productSubtitle,
              paymentMethod: pMeta.method,
              paymentMethodLabel: pMeta.label,
              paymentRef: pMeta.ref,
              subtotal: basePrice,
              penalty: 0,
              adminFee: 0,
              total: basePrice,
              status: "SUCCESS"
            };
          },
          () => {
            this.pulsaState.selectedMethod = null;
            this.renderPulsaPaymentPanel();
          }
        );
      }
    });

    panel.innerHTML = `
      <div class="bill-detail-box">
        <div class="bill-row"><span class="bill-row-label">Nomor Tujuan</span><span class="bill-row-value" style="font-family:var(--font-mono);">${escapeHTML(phoneCheck.value)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Provider</span><span class="bill-row-value">${escapeHTML(provider.name)}</span></div>
        <div class="bill-row"><span class="bill-row-label">Produk</span><span class="bill-row-value">${escapeHTML(productTitle)}</span></div>
        <div class="bill-total-row">
          <span>Total Bayar</span>
          <span class="bill-total-amount">${formatRupiah(basePrice)}</span>
        </div>
      </div>
      ${paymentUI.html}
    `;
    paymentUI.bindEvents(panel);
  },

  /* ========================================================================
     7. MODUL RIWAYAT TRANSAKSI & CHART.JS STATISTIK
     ======================================================================== */
  initHistoryModule() {
    document.getElementById("historySearchInput").addEventListener("input", () => this.renderHistoryTable());
    document.getElementById("historyCategoryFilter").addEventListener("change", () => this.renderHistoryTable());
    document.getElementById("historyMethodFilter").addEventListener("change", () => this.renderHistoryTable());

    document.getElementById("clearHistoryBtn").addEventListener("click", () => {
      const { transactions } = StorageManager.getState();
      if (!transactions.length) {
        showToast("Riwayat Kosong", "Tidak ada data transaksi untuk dihapus.", "info");
        return;
      }
      this.openConfirmModal(
        "Hapus Semua Riwayat Transaksi?",
        "Tindakan ini akan menghapus seluruh daftar histori transaksi dari LocalStorage browser Anda.",
        () => {
          StorageManager.clearTransactions();
          this.syncUIState();
          this.renderHistorySection();
          showToast("Riwayat Dihapus", "Seluruh catatan transaksi telah dibersihkan.", "success");
        }
      );
    });
  },

  renderHistorySection() {
    const state = StorageManager.getState();
    const trxs = state.transactions;
    const totalAmount = trxs.reduce((sum, t) => sum + (Number(t.total) || 0), 0);

    document.getElementById("histTotalCount").textContent = `${trxs.length} Transaksi`;
    document.getElementById("histTotalAmount").textContent = formatRupiah(totalAmount);
    document.getElementById("histRemainingBalance").textContent = formatRupiah(state.balance);

    // Hitung metode terpopuler
    if (trxs.length) {
      const counts = {};
      trxs.forEach((t) => {
        counts[t.paymentMethodLabel] = (counts[t.paymentMethodLabel] || 0) + 1;
      });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      document.getElementById("histTopMethod").textContent = `${top[0]} (${top[1]}x)`;
    } else {
      document.getElementById("histTopMethod").textContent = "-";
    }

    this.renderSpendingChart();
    this.renderHistoryTable();
  },

  renderSpendingChart() {
    const canvas = document.getElementById("spendingChart");
    const fallback = document.getElementById("chartFallback");
    const trxs = StorageManager.getState().transactions;

    if (this.spendingChartInstance) {
      this.spendingChartInstance.destroy();
      this.spendingChartInstance = null;
    }

    if (!trxs.length || typeof window.Chart !== "function") {
      canvas.classList.add("hidden");
      fallback.classList.remove("hidden");
      if (trxs.length && typeof window.Chart !== "function") {
        fallback.textContent = "Grafik statistik memerlukan koneksi CDN Chart.js (tabel riwayat tetap aktif).";
      } else {
        fallback.textContent = "Belum ada data pengeluaran untuk ditampilkan.";
      }
      return;
    }

    canvas.classList.remove("hidden");
    fallback.classList.add("hidden");

    const grouped = {};
    trxs.forEach((t) => {
      grouped[t.categoryLabel] = (grouped[t.categoryLabel] || 0) + (Number(t.total) || 0);
    });

    const labels = Object.keys(grouped);
    const data = Object.values(grouped);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    this.spendingChartInstance = new window.Chart(canvas, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: ["#0ea5e9", "#38bdf8", "#2563eb", "#6366f1", "#f59e0b", "#ec4899"],
            borderWidth: 2,
            borderColor: isDark ? "#1e293b" : "#ffffff"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "right",
            labels: {
              color: isDark ? "#e2e8f0" : "#334155",
              font: { family: "Plus Jakarta Sans", size: 12 }
            }
          }
        }
      }
    });
  },

  renderHistoryTable() {
    const wrapper = document.getElementById("historyTableWrapper");
    const search = document.getElementById("historySearchInput").value.trim().toLowerCase();
    const catFilter = document.getElementById("historyCategoryFilter").value;
    const methodFilter = document.getElementById("historyMethodFilter").value;

    const trxs = StorageManager.getState().transactions.filter((t) => {
      const matchCat = catFilter === "all" || t.category === catFilter;
      const matchMethod = methodFilter === "all" || t.paymentMethod === methodFilter;
      const haystack = `${t.id} ${t.targetId} ${t.title} ${t.subtitle} ${t.categoryLabel}`.toLowerCase();
      const matchSearch = !search || haystack.includes(search);
      return matchCat && matchMethod && matchSearch;
    });

    if (!trxs.length) {
      wrapper.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📭</div>
          <strong>Tidak ada transaksi yang cocok</strong>
          <p style="font-size:0.84rem;margin:6px 0 0;">Ubah filter pencarian atau lakukan transaksi baru terlebih dahulu.</p>
        </div>`;
      return;
    }

    wrapper.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID & Waktu</th>
              <th>Kategori</th>
              <th>Tujuan / Pelanggan</th>
              <th>Metode</th>
              <th>Total</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${trxs
              .map(
                (t) => `
              <tr>
                <td>
                  <strong style="font-family:var(--font-mono);font-size:0.8rem;display:block;">${escapeHTML(t.id)}</strong>
                  <span style="font-size:0.75rem;color:var(--text-muted);">${escapeHTML(formatDateTime(t.createdAt))}</span>
                </td>
                <td><span class="badge badge-info">${escapeHTML(t.categoryLabel)}</span></td>
                <td>
                  <strong style="display:block;">${escapeHTML(t.title)}</strong>
                  <span style="font-size:0.76rem;color:var(--text-muted);">${escapeHTML(t.targetId)} • ${escapeHTML(t.subtitle || "")}</span>
                </td>
                <td>${escapeHTML(t.paymentMethodLabel)}</td>
                <td style="font-weight:800;color:var(--primary);">${formatRupiah(t.total)}</td>
                <td><span class="badge badge-success">Berhasil</span></td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm" data-view-receipt="${escapeHTML(t.id)}">
                    Lihat Struk
                  </button>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    wrapper.querySelectorAll("[data-view-receipt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const trx = StorageManager.getState().transactions.find((t) => t.id === btn.dataset.viewReceipt);
        if (trx) this.openReceiptModal(trx);
      });
    });
  },

  /* ========================================================================
     8. MODUL BANTUAN & FAQ
     ======================================================================== */
  initFaqModule() {
    const container = document.getElementById("faqListContainer");
    container.innerHTML = FAQ_ITEMS.map(
      (item, idx) => `
      <div class="faq-item ${idx === 0 ? "open" : ""}">
        <button type="button" class="faq-question" aria-expanded="${idx === 0 ? "true" : "false"}">
          <span>${escapeHTML(item.q)}</span>
          <span>▾</span>
        </button>
        <div class="faq-answer">${escapeHTML(item.a)}</div>
      </div>`
    ).join("");

    container.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });

    document.getElementById("resetAllDemoBtn").addEventListener("click", () => {
      this.openConfirmModal(
        "Reset Semua Data Simulasi?",
        "Saldo, status lunas tagihan, status cicilan SPP, dan riwayat transaksi akan dikembalikan ke kondisi awal demo.",
        () => {
          StorageManager.resetAllDemoData();
          this.syncUIState();
          this.selectBillCategory(this.billState.category);
          this.sppState.currentStudent = null;
          this.sppState.currentBillCode = null;
          this.sppState.selectedItemIds.clear();
          this.renderSppResultArea();
          this.renderSppPaymentPanel();
          this.renderHistorySection();
          showToast("Data Simulasi Direset", "Semua data kembali ke kondisi awal.", "success");
        }
      );
    });
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
