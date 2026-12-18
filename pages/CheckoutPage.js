const { BasePage } = require('./BasePage');

/**
 * CheckoutPage — modal Place order (#orderModal) + halaman konfirmasi pembelian.
 * Field: #name #country #city #card #month #year ; tombol Purchase purchase()
 * Konfirmasi tampil sebagai .sweet-alert: "Thank you for your purchase!" + Id/Amount/Card/Date
 */
class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    this.orderModal = page.locator('#orderModal');
    this.nameInput = page.locator('#name');
    this.countryInput = page.locator('#country');
    this.cityInput = page.locator('#city');
    this.cardInput = page.locator('#card');
    this.monthInput = page.locator('#month');
    this.yearInput = page.locator('#year');
    this.purchaseButton = page.locator('#orderModal button[onclick*="purchase"]');
    this.confirmationBox = page.locator('.sweet-alert');
    this.confirmationTitle = page.locator('.sweet-alert h2');
    this.confirmationText = page.locator('.sweet-alert p');
    this.confirmButton = page.locator('.sweet-alert button.confirm');
  }

  async fillForm({ name = '', country = '', city = '', card = '', month = '', year = '' }) {
    await this.nameInput.fill(name);
    await this.countryInput.fill(country);
    await this.cityInput.fill(city);
    await this.cardInput.fill(card);
    await this.monthInput.fill(month);
    await this.yearInput.fill(year);
  }

  async purchase() {
    await this.purchaseButton.click();
    await this.confirmationBox.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    await this.page.waitForTimeout(800);
  }

  async isConfirmationVisible() {
    return this.confirmationBox.isVisible().catch(() => false);
  }

  async getConfirmationText() {
    const title = await this.confirmationTitle.innerText().catch(() => '');
    const body = await this.confirmationText.innerText().catch(() => '');
    return `${title}\n${body}`.trim();
  }

  async confirmPurchase() {
    await this.confirmButton.click();
    await this.page.waitForTimeout(1000);
  }
}

module.exports = { CheckoutPage };
