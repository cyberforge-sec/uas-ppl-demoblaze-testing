const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');

test.describe('Home & Navigation — TC-HM, TC-UI', () => {
  let home;
  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    await home.open();
  });

  test('TC-HM-01: Halaman utama termuat dengan judul STORE dan produk', async ({ page }) => {
    // Judul tab browser Demoblaze asli adalah "STORE" (heading H1: PRODUCT STORE)
    await expect(page).toHaveTitle(/STORE/i);
    await expect(home.productLinks.first()).toBeVisible();
    const count = await home.getProductCount();
    expect(count).toBeGreaterThanOrEqual(9);
  });

  test('TC-HM-02: Navbar menampilkan menu Home, Contact, About us, Cart, Log in, Sign up', async () => {
    await expect(home.homeLink).toBeVisible();
    await expect(home.contactLink).toBeVisible();
    await expect(home.aboutLink).toBeVisible();
    await expect(home.cartLink).toBeVisible();
    await expect(home.loginLink).toBeVisible();
    await expect(home.signupLink).toBeVisible();
  });

  test('TC-HM-03: Klik Cart mengarah ke cart.html', async ({ page }) => {
    await home.goToCart();
    await expect(page).toHaveURL(/cart\.html/);
  });

  test('TC-HM-04: Pagination Next menampilkan produk halaman berikutnya', async () => {
    const firstPage = await home.getProductNames();
    await home.goNextPage();
    const secondPage = await home.getProductNames();
    expect(secondPage.length).toBeGreaterThan(0);
    expect(secondPage.join('|')).not.toBe(firstPage.join('|'));
  });

  test('TC-HM-05: Pagination Prev kembali ke halaman sebelumnya', async () => {
    test.fail(true, 'BUG-09: Prev dari halaman 2 mengembalikan daftar bergeser (Nokia..Apple), bukan halaman 1');
    const firstPage = await home.getProductNames();
    await home.goNextPage();
    await home.goPrevPage();
    const back = await home.getProductNames();
    expect(back).toEqual(firstPage);
  });

  test('TC-UI-01: Modal About us dapat dibuka', async ({ page }) => {
    await home.openAbout();
    await expect(page.locator('#videoModal')).toBeVisible();
  });

  test('TC-UI-02: Footer menampilkan link sosial dan teks copyright', async ({ page }) => {
    await expect(page.locator('footer').first()).toBeVisible();
    const footerText = await page.locator('footer').first().innerText();
    expect(footerText).toMatch(/Copyright/i);
  });
});
