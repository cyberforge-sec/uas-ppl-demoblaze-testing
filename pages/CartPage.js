const { BasePage } = require('./BasePage');

/**
 * CartPage — halaman cart.html
 * Baris item: tbody tr.success ; kolom: Pic | Title | Price | Delete
 * Total: #totalp ; tombol: Place Order (checkOut())
 */
class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.rows = page.locator('#tbodyid tr');
    this.totalPrice = page.locator('#totalp');
    this.placeOrderButton = page.locator('button[data-target="#orderModal"]');
    this.cartTable = page.locator('table.table');
  }

  async open() {
    await this.page.goto('/cart.html', { waitUntil: 'domcontentloaded' });
    // Cart dimuat via AJAX — tunggu jaringan stabil agar baris/total tidak terbaca kosong (race condition).
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(600);
  }

  async getRowCount() { return this.rows.count(); }

  async getTitles() {
    const titles = [];
    const count = await this.rows.count();
    for (let i = 0; i < count; i++) {
      titles.push((await this.rows.nth(i).locator('td').nth(1).innerText()).trim());
    }
    return titles;
  }

  async getTotal() {
    const txt = (await this.totalPrice.innerText()).trim();
    return parseInt(txt.replace(/[^0-9]/g, ''), 10) || 0;
  }

  async getRowPrices() {
    const prices = [];
    const count = await this.rows.count();
    for (let i = 0; i < count; i++) {
      const txt = await this.rows.nth(i).locator('td').nth(2).innerText();
      prices.push(parseInt(txt.replace(/[^0-9]/g, ''), 10) || 0);
    }
    return prices;
  }

  /** Hapus satu item berdasarkan judul produk. */
  async deleteItemByTitle(title) {
    const before = await this.rows.count();
    const row = this.rows.filter({ hasText: title }).first();
    await row.locator('a[onclick*="deleteItem"]').click();
    // Cart di-render ulang via AJAX — tunggu jumlah baris benar-benar berkurang 1,
    // jangan membaca tabel saat transisi kosong sesaat.
    await this.page.waitForFunction(
      (b) => document.querySelectorAll('#tbodyid tr').length === b - 1,
      before, { timeout: 10000 },
    ).catch(() => {});
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async clickPlaceOrder() {
    await this.placeOrderButton.click();
    await this.page.locator('#orderModal').waitFor({ state: 'visible', timeout: 10000 });
  }
}

module.exports = { CartPage };
