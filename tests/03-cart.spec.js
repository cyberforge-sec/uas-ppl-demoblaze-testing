const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');

test.describe('Shopping Cart — TC-CART', () => {
  let home, product, cart;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    product = new ProductPage(page);
    cart = new CartPage(page);
    await home.open();
    // Bersihkan cart dari test sebelumnya: buka cart & hapus semua baris
    await cart.open();
    let n = await cart.getRowCount();
    while (n > 0) {
      await cart.rows.first().locator('a[onclick*="deleteItem"]').click();
      await page.waitForTimeout(700);
      n = await cart.getRowCount();
    }
    await home.open();
  });

  async function addProductByIndex(index) {
    await home.openProductByIndex(index);
    const alertMsg = await product.addToCart();
    expect(alertMsg).toContain('Product added');
    await home.open();
  }

  test('TC-CART-01: Add to cart menampilkan alert Product added.', async () => {
    await home.openProductByIndex(0);
    const alertMsg = await product.addToCart();
    expect(alertMsg).toContain('Product added');
  });

  test('TC-CART-02: Produk yang ditambahkan muncul di halaman Cart', async () => {
    const names = await home.getProductNames();
    const first = names[0];
    await addProductByIndex(0);
    await home.goToCart();
    const titles = await cart.getTitles();
    expect(titles.join(' ')).toContain(first);
  });

  test('TC-CART-03: Total cart sama dengan jumlah harga item', async () => {
    await addProductByIndex(0);
    await addProductByIndex(1);
    await home.goToCart();
    const prices = await cart.getRowPrices();
    const total = await cart.getTotal();
    const sum = prices.reduce((a, b) => a + b, 0);
    expect(total).toBe(sum);
  });

  test('TC-CART-04: Delete menghapus item dan mengurangi total', async () => {
    await addProductByIndex(0);
    await addProductByIndex(1);
    await home.goToCart();
    const titlesBefore = await cart.getTitles();
    const totalBefore = await cart.getTotal();
    await cart.deleteItemByTitle(titlesBefore[0]);
    const titlesAfter = await cart.getTitles();
    expect(titlesAfter.length).toBe(titlesBefore.length - 1);
    expect(await cart.getTotal()).toBeLessThan(totalBefore);
  });

  test('TC-CART-05: Cart kosong setelah semua item dihapus, total 0', async () => {
    await addProductByIndex(0);
    await home.goToCart();
    const titles = await cart.getTitles();
    await cart.deleteItemByTitle(titles[0]);
    expect(await cart.getRowCount()).toBe(0);
    expect(await cart.getTotal()).toBe(0);
  });

  test('TC-CART-06: Place Order membuka modal order', async ({ page }) => {
    await addProductByIndex(0);
    await home.goToCart();
    await cart.clickPlaceOrder();
    await expect(page.locator('#orderModal')).toBeVisible();
    await expect(page.locator('#name')).toBeVisible();
    await expect(page.locator('#card')).toBeVisible();
  });
});
