const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { ContactPage } = require('../pages/ContactPage');
const { validOrder } = require('../data/testData');

/**
 * NEGATIVE / BUG TESTS
 * Setiap test di file ini ditulis dengan ekspektasi yang BENAR menurut spesifikasi
 * wajar e-commerce. Test ditandai test.fail() karena Demoblaze terbukti melanggarnya
 * (verifikasi manual + probe). Playwright melaporkan test ini sebagai
 * "expected failure" — di laporan disebut FAIL dengan referensi ID bug.
 */

async function cleanCart(page, cart) {
  await cart.open();
  let n = await cart.getRowCount();
  while (n > 0) {
    await cart.rows.first().locator('a[onclick*="deleteItem"]').click();
    await page.waitForTimeout(600);
    n = await cart.getRowCount();
  }
}

test.describe('Bug Tests — ekspektasi benar, aplikasi melanggar', () => {
  let home, product, cart, checkout, contact;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    product = new ProductPage(page);
    cart = new CartPage(page);
    checkout = new CheckoutPage(page);
    contact = new ContactPage(page);
    await home.open();
    await cleanCart(page, cart);
    await home.open();
  });

  test('BUG-01 TC-CO-06: Country/City/Month/Year kosong HARUS ditolak (hanya Name+Card yang divalidasi)', async () => {
    // Hasil probe live: semua field kosong -> alert "Please fill out Name and Creditcard."
    // Artinya validasi HANYA memeriksa Name & Card. Country/City/Month/Year boleh kosong.
    test.fail(true, 'BUG-01: Country/City/Month/Year kosong diterima (validasi hanya Name+Card)');
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.goToCart();
    await cart.clickPlaceOrder();
    await checkout.fillForm({ name: 'Adiva', card: '1234567812345678' }); // country/city/month/year kosong
    await checkout.purchase();
    // Ekspektasi benar: TIDAK ada konfirmasi sukses
    await expect(checkout.confirmationBox).toBeHidden();
  });

  test('BUG-02 TC-CO-07: Checkout dengan cart kosong HARUS ditolak', async () => {
    test.fail(true, 'BUG-02: Purchase Amount $0 dari cart kosong berhasil');
    await home.goToCart();
    expect(await cart.getRowCount()).toBe(0);
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    await expect(checkout.confirmationBox).toBeHidden();
  });

  test('BUG-03 TC-CO-08: Nomor kartu non-numerik HARUS ditolak', async () => {
    test.fail(true, 'BUG-03: Card "abc-not-a-card" diterima');
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.goToCart();
    await cart.clickPlaceOrder();
    await checkout.fillForm({ ...validOrder, card: 'abc-not-a-card' });
    await checkout.purchase();
    await expect(checkout.confirmationBox).toBeHidden();
  });

  test('BUG-04 TC-CO-09: Bulan 13 dan tahun 99 HARUS ditolak', async () => {
    test.fail(true, 'BUG-04: Month=13, Year=99 diterima tanpa validasi');
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.goToCart();
    await cart.clickPlaceOrder();
    await checkout.fillForm({ ...validOrder, month: '13', year: '99' });
    await checkout.purchase();
    await expect(checkout.confirmationBox).toBeHidden();
  });

  test('BUG-05 TC-CM-03: Contact dengan semua field kosong HARUS ditolak', async () => {
    test.fail(true, 'BUG-05: Send message kosong membalas Thanks for the message!!');
    await contact.open();
    // Ekspektasi benar: tidak ada alert sukses. SendMessage menunggu alert;
    // bila aplikasi salah mengirim alert sukses, test ini gagal (sesuai maksud).
    const alertMsg = await contact.sendMessage({ email: '', name: '', message: '' });
    expect(alertMsg).not.toContain('Thanks for the message');
  });

  test('BUG-06 TC-CART-07: Produk sama ditambahkan 2x HARUS jadi 1 baris quantity 2', async () => {
    test.fail(true, 'BUG-06: Produk sama menjadi 2 baris duplikat, bukan 1 baris qty');
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.open();
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.goToCart();
    const titles = await cart.getTitles();
    expect(titles.length).toBe(1);
  });

  test('BUG-08 TC-CO-10: Konfirmasi HARUS menyamarkan nomor kartu (tidak menampilkan penuh)', async () => {
    test.fail(true, 'BUG-08: Konfirmasi menampilkan Card Number penuh (1111222233334444)');
    await home.openProductByIndex(0);
    await product.addToCart();
    await home.goToCart();
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    const text = await checkout.getConfirmationText();
    expect(text).not.toContain(validOrder.card);
  });

  test('BUG-07 TC-HM-06: Tombol Previous HARUS nonaktif di halaman pertama', async () => {
    test.fail(true, 'BUG-07: #prev2 enabled di halaman 1 (klik tidak berdampak)');
    await home.open();
    await expect(home.prevButton).toBeDisabled();
  });
});
