const { BasePage } = require('./BasePage');

class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.productName = page.locator('h2.name, .product-content h2').first();
    this.productPrice = page.locator('h3.price-container').first();
    this.productDescription = page.locator('#more-information').first();
    this.addToCartButton = page.locator('a.btn-success[onclick*="addToCart"]');
    this.backToHomeLink = page.locator('a[href*="index.html"]').first();
  }

  async getName() { return (await this.productName.innerText()).trim(); }
  async getPriceText() { return (await this.productPrice.innerText()).trim(); }

  async addToCart() {
    const alertPromise = this.expectNextAlert();
    await this.addToCartButton.click();
    return alertPromise;
  }
}

module.exports = { ProductPage };
