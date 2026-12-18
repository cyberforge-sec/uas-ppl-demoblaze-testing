const { BasePage } = require('./BasePage');

/**
 * ProductPage — halaman detail produk (prod.html?id=...)
 * Berisi: nama, harga, deskripsi, tombol "Add to cart".
 */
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

  /** Klik Add to cart dan kembalikan teks alert-nya ("Product added.") */
  async addToCart() {
    const alertPromise = this.expectNextAlert();
    await this.addToCartButton.click();
    return alertPromise;
  }
}

module.exports = { ProductPage };
