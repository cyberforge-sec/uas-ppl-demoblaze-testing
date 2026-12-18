const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { AuthPage } = require('../pages/AuthPage');
const { uniqueUser, validOrder } = require('../data/testData');

test.describe('End-to-End Flow — TC-E2E', () => {
  test('TC-E2E-01: Sign up -> Log in -> Tambah produk -> Checkout -> Konfirmasi -> Log out', async ({ page }) => {
    const home = new HomePage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);
    const auth = new AuthPage(page);
    const user = uniqueUser('qe2e');

    await home.open();
    // 1) Sign up
    await auth.openSignup();
    expect(await auth.signUp(user.username, user.password)).toContain('Sign up successful');
    // 2) Log in
    await auth.openLogin();
    await auth.logIn(user.username, user.password); // sukses tanpa alert; indikator = navbar
    await expect(auth.welcomeUser).toContainText(user.username);
    // 3) Tambah produk dari kategori Phones
    await home.filterByCategory('Phones');
    await home.openProductByIndex(0);
    const priceText = await product.getPriceText();
    expect(await product.addToCart()).toContain('Product added');
    // 4) Cart & total
    await home.goToCart();
    expect(await cart.getTotal()).toBeGreaterThan(0);
    expect(priceText).toMatch(String(await cart.getTotal()));
    // 5) Checkout valid
    await cart.clickPlaceOrder();
    await checkout.fillForm(validOrder);
    await checkout.purchase();
    await expect(checkout.confirmationTitle).toContainText('Thank you for your purchase');
    await checkout.confirmPurchase();
    // 6) Log out
    await home.open();
    if (await auth.isLoggedIn()) {
      await auth.logOut();
      await expect(auth.loginLink).toBeVisible();
    }
  });
});
