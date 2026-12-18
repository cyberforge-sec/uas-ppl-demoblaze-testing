const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { validOrder } = require('../data/testData');

test.describe('Checkout / Place Order — TC-CO', () => {
  let home, product, cart, checkout;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    product = new ProductPage(page);
    cart = new CartPage(page);
    checkout = new CheckoutPage(page);
    await home.open();
    await cart.open();
    let n = await cart.getRowCount();
    while (n > 0) {
      await cart.rows.first().locator('a[onclick*="deleteItem"]').click();
      await page.waitForTimeout(600);
      n = await cart.getRowCount();
    }
    await home.open();
    // Tambah 1 produk
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.goToCart();
  });

  test('TC-CO-01: Purchase dengan data valid menampilkan konfirmasi Thank you for your purchase!', async () => {
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    await expect(checkout.confirmationTitle).toBeVisible();
    await expect(checkout.confirmationTitle).toContainText('Thank you for your purchase');
  });

  test('TC-CO-02: Konfirmasi pembelian berisi Id, Amount, dan tanggal', async () => {
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    const text = await checkout.getConfirmationText();
    expect(text).toMatch(/Id:/);
    expect(text).toMatch(/Amount:/);
    expect(text).toMatch(/Date:/);
  });

  test('TC-CO-03: Nominal Amount pada konfirmasi sama dengan total cart', async () => {
    const total = await cart.getTotal();
    expect(total).toBeGreaterThan(0);
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    const text = await checkout.getConfirmationText();
    const amountMatch = text.match(/Amount:\s*\$?(\d+)/);
    expect(amountMatch).not.toBeNull();
    expect(parseInt(amountMatch[1], 10)).toBe(total);
  });

  test('TC-CO-04: Klik OK pada konfirmasi mengembalikan ke halaman utama', async ({ page }) => {
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    await checkout.confirmPurchase();
    await page.waitForTimeout(1200);
    const url = page.url();
    expect(url).toMatch(/index\.html|demoblaze\.com\/?$/);
  });

  test('TC-CO-05: Modal Place Order menampilkan semua field wajib', async ({ page }) => {
    await cart.clickPlaceOrder();
    for (const id of ['#name', '#country', '#city', '#card', '#month', '#year']) {
      await expect(page.locator(id)).toBeVisible();
    }
    await expect(checkout.purchaseButton).toBeVisible();
  });
});
