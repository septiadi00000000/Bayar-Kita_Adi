/**
 * storage.js - Manajemen State Client-Side menggunakan LocalStorage
 * Menyimpan saldo simulasi, profil pengguna, riwayat transaksi,
 * status pelunasan tagihan/cicilan SPP, dan preferensi tema (Dark/Light).
 */

const STORAGE_KEYS = {
  STATE: "bayarkita_app_state_v1",
  THEME: "bayarkita_theme_v1"
};

function getDefaultState() {
  return {
    user: {
      name: "Adi Pratama",
      email: "adi.pratama@mahasiswa.ac.id",
      nim: "202310110001",
      loggedIn: true
    },
    balance: 15000000,
    paidBills: {},       // Format key: `${category}:${billId}` -> true
    paidSppItems: {},    // Format key: `${nim}:${installmentId}` -> true
    paidBillCodes: {},   // Format key: `${code}` -> true
    transactions: [
      {
        id: "TRX-261218-482910",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        category: "pln",
        categoryLabel: "Listrik PLN",
        targetId: "550011223344",
        title: "Hendra Wijaya",
        subtitle: "Tagihan PLN Desember 2026 (R1/1300 VA)",
        paymentMethod: "qris",
        paymentMethodLabel: "QRIS Instan",
        paymentRef: "QRIS-ID1020034981",
        subtotal: 312000,
        penalty: 0,
        adminFee: 2500,
        total: 314500,
        status: "SUCCESS"
      },
      {
        id: "TRX-261219-193842",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        category: "pulsa",
        categoryLabel: "Pulsa & Data",
        targetId: "081234567890",
        title: "Telkomsel - Combo Sakti 15 GB",
        subtitle: "Paket Data 15 GB / 30 Hari",
        paymentMethod: "va",
        paymentMethodLabel: "BCA Virtual Account",
        paymentRef: "8801434567890",
        subtotal: 52000,
        penalty: 0,
        adminFee: 0,
        total: 52000,
        status: "SUCCESS"
      }
    ]
  };
}

const StorageManager = {
  state: null,

  init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATE);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = getDefaultState();
        this.state = {
          user: { ...def.user, ...(parsed.user || {}) },
          balance: typeof parsed.balance === "number" ? parsed.balance : def.balance,
          paidBills: parsed.paidBills || {},
          paidSppItems: parsed.paidSppItems || {},
          paidBillCodes: parsed.paidBillCodes || {},
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : def.transactions
        };
      } else {
        this.state = getDefaultState();
        this.save();
      }
    } catch (e) {
      this.state = getDefaultState();
    }
    return this.state;
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(this.state));
    } catch (e) {
      console.warn("Gagal menyimpan ke localStorage:", e);
    }
  },

  getState() {
    if (!this.state) this.init();
    return this.state;
  },

  addTransaction(trx) {
    const state = this.getState();
    state.transactions.unshift(trx);
    state.balance = Math.max(0, state.balance - trx.total);
    this.save();
  },

  topUpBalance(amount) {
    const state = this.getState();
    state.balance += Number(amount) || 0;
    this.save();
  },

  markBillPaid(category, billId) {
    const state = this.getState();
    state.paidBills[`${category}:${billId}`] = true;
    this.save();
  },

  isBillPaid(category, billId, defaultStatus) {
    const state = this.getState();
    if (state.paidBills[`${category}:${billId}`]) return true;
    return defaultStatus === "paid";
  },

  markSppInstallmentsPaid(nim, itemIds) {
    const state = this.getState();
    itemIds.forEach((id) => {
      state.paidSppItems[`${nim}:${id}`] = true;
    });
    this.save();
  },

  isSppItemPaid(nim, itemId, defaultStatus) {
    const state = this.getState();
    if (state.paidSppItems[`${nim}:${itemId}`]) return true;
    return defaultStatus === "paid";
  },

  markBillCodePaid(code) {
    const state = this.getState();
    state.paidBillCodes[code] = true;
    this.save();
  },

  isBillCodePaid(code, defaultStatus) {
    const state = this.getState();
    if (state.paidBillCodes[code]) return true;
    return defaultStatus === "paid";
  },

  clearTransactions() {
    const state = this.getState();
    state.transactions = [];
    this.save();
  },

  updateUser(userUpdates) {
    const state = this.getState();
    state.user = { ...state.user, ...userUpdates };
    this.save();
  },

  resetAllDemoData() {
    this.state = getDefaultState();
    this.save();
    return this.state;
  },

  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "light";
  },

  setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }
};
