const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { ProductPage } = require('../pages/ProductPage');

test.describe('Product Catalog & Detail — TC-CTLG, TC-PD', () => {
  let home, product;
  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    product = new ProductPage(page);
    await home.open();
  });

  test('TC-CTLG-01: Kategori Phones hanya menampilkan telepon', async () => {
    await home.filterByCategory('Phones');
    const names = await home.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    // Semua produk Phones tidak boleh berisi laptop/monitor khas
    expect(names.join(' ').toLowerCase()).not.toContain('macbook');
    expect(names.join(' ').toLowerCase()).not.toContain('apple monitor');
  });

  test('TC-CTLG-02: Kategori Laptops menampilkan laptop', async () => {
    await home.filterByCategory('Laptops');
    const names = await home.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    expect(names.join(' ').toLowerCase()).toMatch(/macbook|sony|dell|lenovo|asus/);
  });

  test('TC-CTLG-03: Kategori Monitors menampilkan monitor', async () => {
    await home.filterByCategory('Monitors');
    const names = await home.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    expect(names.join(' ').toLowerCase()).toMatch(/monitor/);
  });

  test('TC-CTLG-04: Kategori All menampilkan kembali semua produk', async () => {
    await home.filterByCategory('Laptops');
    await home.filterByCategory('All');
    const names = await home.getProductNames();
    expect(names.length).toBeGreaterThanOrEqual(9);
  });

  test('TC-PD-01: Detail produk menampilkan nama dan harga', async () => {
    await home.openProductByIndex(0);
    await expect(product.productName).toBeVisible();
    await expect(product.productPrice).toBeVisible();
    const name = await product.getName();
    expect(name.length).toBeGreaterThan(0);
    expect(await product.getPriceText()).toMatch(/\$/);
  });

  test('TC-PD-02: Detail produk menampilkan deskripsi', async () => {
    await home.openProductByIndex(0);
    const desc = (await product.productDescription.innerText()).trim();
    expect(desc.length).toBeGreaterThan(10);
  });

  test('TC-PD-03: Buka produk dari daftar Laptops', async () => {
    await home.filterByCategory('Laptops');
    const names = await home.getProductNames();
    await home.openProductByName(names[0]);
    await expect(product.productName).toBeVisible();
    expect((await product.getName()).length).toBeGreaterThan(0);
  });
});
