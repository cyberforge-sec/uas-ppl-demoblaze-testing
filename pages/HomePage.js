const { BasePage } = require('./BasePage');

/**
 * HomePage — halaman utama Demoblaze (index.html)
 * Berisi: navbar, kategori, katalog produk, pagination.
 * Selector memakai pola Demoblaze asli: .card-title a, a.list-group-item, #prev2/#next2
 */
class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.navBar = page.locator('#navbarExample');
    this.homeLink = page.locator('#navbarExample a.nav-link[href="index.html"]');
    // Temuan eksplorasi: link Contact/About memakai data-target, href-nya "#"
    this.contactLink = page.locator('#navbarExample a[data-target="#exampleModal"]');
    this.aboutLink = page.locator('#navbarExample a[data-target="#videoModal"]');
    this.cartLink = page.locator('#cartur');
    this.loginLink = page.locator('a[data-target="#logInModal"]');
    this.signupLink = page.locator('a[data-target="#signInModal"]');
    this.logoutLink = page.locator('#logout2');
    this.welcomeUser = page.locator('#nameofuser');

    this.productLinks = page.locator('.card-title a');
    this.productCards = page.locator('.card');
    this.prevButton = page.locator('#prev2');
    this.nextButton = page.locator('#next2');
    this.categoryAll = page.locator('a.list-group-item', { hasText: 'All' }).first();
    this.categoryPhones = page.locator('a.list-group-item', { hasText: 'Phones' }).first();
    this.categoryLaptops = page.locator('a.list-group-item', { hasText: 'Laptops' }).first();
    this.categoryMonitors = page.locator('a.list-group-item', { hasText: 'Monitors' }).first();
  }

  async open() { await this.gotoHome(); }

  async getProductNames() { return this.productLinks.allInnerTexts(); }
  async getProductCount() { return this.productLinks.count(); }

  async filterByCategory(category) {
    // Temuan eksplorasi: list-group hanya berisi Phones/Laptops/Monitors.
    // Kategori "All" di Demoblaze dicapai dengan klik menu Home (reload index).
    if (category === 'All') {
      await this.homeLink.click();
      await this.page.waitForSelector('.card-title a', { timeout: 15000 });
      await this.page.waitForTimeout(900);
      return;
    }
    const map = {
      Phones: this.categoryPhones,
      Laptops: this.categoryLaptops,
      Monitors: this.categoryMonitors,
    };
    await map[category].click();
    await this.page.waitForTimeout(900);
  }

  async _waitFirstProductChanged(prevFirst) {
    // Pagination me-render ulang daftar secara async. Tunggu produk pertama berubah,
    // jangan membaca daftar saat render belum selesai (race condition).
    await this.page.waitForFunction(
      (prev) => {
        const a = document.querySelector('.card-title a');
        return a && a.innerText.trim() !== prev;
      },
      prevFirst, { timeout: 10000 },
    ).catch(() => {});
    await this.page.waitForTimeout(500);
  }

  async goNextPage() {
    const prevFirst = (await this.productLinks.first().innerText().catch(() => '')).trim();
    await this.nextButton.click();
    await this._waitFirstProductChanged(prevFirst);
  }

  async goPrevPage() {
    const prevFirst = (await this.productLinks.first().innerText().catch(() => '')).trim();
    await this.prevButton.click();
    await this._waitFirstProductChanged(prevFirst);
  }

  /** Buka produk berdasarkan nama persis, mis. "Samsung galaxy s6" */
  async openProductByName(name) {
    await this.productLinks.filter({ hasText: name }).first().click();
    await this.page.waitForSelector('.product-content h2, h2.name', { timeout: 15000 }).catch(async () => {
      await this.page.waitForTimeout(1200);
    });
  }

  async openProductByIndex(index = 0) {
    await this.productLinks.nth(index).click();
    await this.page.waitForTimeout(1200);
  }

  async goToCart() {
    await this.cartLink.click();
    await this.page.waitForURL(/cart\.html/, { timeout: 15000 });
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(800);
  }

  async openAbout() {
    await this.aboutLink.click();
    await this.page.locator('#videoModal').waitFor({ state: 'visible', timeout: 10000 });
  }
}

module.exports = { HomePage };
